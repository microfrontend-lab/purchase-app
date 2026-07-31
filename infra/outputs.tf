output "bucket_url" {
  value = "https://storage.googleapis.com/${google_storage_bucket.app.name}/remoteEntry.js"
}

output "payments_api_url" {
  value = google_cloudfunctions2_function.payments.url
}
