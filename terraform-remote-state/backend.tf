terraform {
  backend "s3" {
    bucket = "uchefada-cloud-lab-2026"
    key    = "portfolio/terraform.tfstate"
    region = "eu-north-1"
  }
}
