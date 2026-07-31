terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.4"
    }
  }
}

provider "google" {
  project = var.project_id
}

data "google_project" "current" {
  project_id = var.project_id
}

# --- Static bucket (SCAFFOLD.md pattern, same as every other app) ---

resource "google_storage_bucket" "app" {
  name                        = "mf-purchase-app"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = true

  website {
    main_page_suffix = "index.html"
    not_found_page   = "index.html"
  }

  cors {
    origin          = var.allowed_origins
    method          = ["GET", "HEAD", "OPTIONS"]
    response_header = ["Content-Type", "Range"]
    max_age_seconds = 3600
  }
}

resource "google_storage_bucket_iam_member" "public_read" {
  bucket = google_storage_bucket.app.name
  role   = "roles/storage.objectViewer"
  member = "allUsers"
}

# --- Payments Cloud Function (ARCHITECTURE.md §11.3 exception) ---
#
# Test-mode Stripe checkout — creates sessions, reads status, verifies
# webhooks. See ../payments-api/index.js. Secrets are never in Terraform
# state; their values are added out-of-band (see infra/README.md).

resource "google_secret_manager_secret" "stripe_secret_key" {
  secret_id = "purchase-app-stripe-secret-key"

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "stripe_webhook_secret" {
  secret_id = "purchase-app-stripe-webhook-secret"

  replication {
    auto {}
  }
}

# Cloud Functions Gen2 runs as the default Compute Engine service account
# unless overridden — grant it access to just these two secrets.
resource "google_secret_manager_secret_iam_member" "function_stripe_secret_key_access" {
  secret_id = google_secret_manager_secret.stripe_secret_key.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${data.google_project.current.number}-compute@developer.gserviceaccount.com"
}

resource "google_secret_manager_secret_iam_member" "function_stripe_webhook_secret_access" {
  secret_id = google_secret_manager_secret.stripe_webhook_secret.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${data.google_project.current.number}-compute@developer.gserviceaccount.com"
}

# Cloud Functions Gen2 resolves `version = "latest"` at deploy time, so the
# function below fails to create if a secret has zero versions — an empty
# shell alone isn't enough, unlike a plain Secret Manager reference read at
# runtime. These placeholder versions exist only so `tofu apply` can stand
# the function up before real keys are known; see infra/README.md for
# replacing them with `gcloud secrets versions add` (which creates a new
# version and becomes the new "latest" automatically — Terraform only ever
# tracks the placeholder version it created here, so that later out-of-band
# add doesn't conflict with this resource on the next `tofu plan`).
resource "google_secret_manager_secret_version" "stripe_secret_key_placeholder" {
  secret      = google_secret_manager_secret.stripe_secret_key.id
  secret_data = "REPLACE_ME"
}

resource "google_secret_manager_secret_version" "stripe_webhook_secret_placeholder" {
  secret      = google_secret_manager_secret.stripe_webhook_secret.id
  secret_data = "REPLACE_ME"
}

resource "google_storage_bucket" "function_source" {
  name                        = "mf-purchase-app-payments-src"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = true
}

data "archive_file" "payments_source" {
  type        = "zip"
  source_dir  = "${path.module}/../payments-api"
  output_path = "${path.module}/.payments-source.zip"
  excludes    = ["node_modules", "package-lock.json"]
}

resource "google_storage_bucket_object" "payments_source" {
  # Content-addressed name — a changed hash (i.e. edited payments-api/*.js)
  # forces a new object and a new function deployment on the next apply.
  name   = "payments-${data.archive_file.payments_source.output_md5}.zip"
  bucket = google_storage_bucket.function_source.name
  source = data.archive_file.payments_source.output_path
}

resource "google_cloudfunctions2_function" "payments" {
  name     = "purchase-payments-api"
  location = var.region

  build_config {
    runtime     = "nodejs22"
    entry_point = "payments"
    source {
      storage_source {
        bucket = google_storage_bucket.function_source.name
        object = google_storage_bucket_object.payments_source.name
      }
    }
  }

  service_config {
    max_instance_count = 5
    available_memory   = "256Mi"
    timeout_seconds    = 30

    environment_variables = {
      ALLOWED_ORIGINS = join(",", var.allowed_origins)
    }

    secret_environment_variables {
      key        = "STRIPE_SECRET_KEY"
      project_id = var.project_id
      secret     = google_secret_manager_secret.stripe_secret_key.secret_id
      version    = "latest"
    }

    secret_environment_variables {
      key        = "STRIPE_WEBHOOK_SECRET"
      project_id = var.project_id
      secret     = google_secret_manager_secret.stripe_webhook_secret.secret_id
      version    = "latest"
    }
  }

  depends_on = [
    google_secret_manager_secret_iam_member.function_stripe_secret_key_access,
    google_secret_manager_secret_iam_member.function_stripe_webhook_secret_access,
    google_secret_manager_secret_version.stripe_secret_key_placeholder,
    google_secret_manager_secret_version.stripe_webhook_secret_placeholder,
  ]
}

# Gen2 functions are Cloud Run services under the hood — public HTTP
# invocation needs run.invoker on the underlying service, not just a
# Cloud Functions-level role. The browser and Stripe's webhook both call
# this anonymously; the origin allowlist and signature verification inside
# the function are what actually gate access, not IAM.
resource "google_cloud_run_service_iam_member" "payments_invoker" {
  location = google_cloudfunctions2_function.payments.location
  service  = google_cloudfunctions2_function.payments.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
