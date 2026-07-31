terraform {
  backend "gcs" {
    bucket = "module-federation-lab-tfstate"
    prefix = "purchase-app"
  }
}
