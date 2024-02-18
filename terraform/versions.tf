terraform {
  backend "remote" {
    organization = "okkema"
    workspaces {
      name = "music"
    }
  }
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.10"
    }
  }
}
