variable "github_repository" {}
variable "cloudflare_account_id" {}
variable "cloudflare_zone_id" {}
variable "cloudflare_zone" {}

# GitHub Actions Secrets
variable "TF_API_TOKEN" {
  sensitive = true
}
variable "ACTIONS_GITHUB_TOKEN" {
  sensitive = true
}

# Environment Variables
variable "SPOTIFY_CLIENT_ID" {
  sensitive = true
}
variable "SPOTIFY_CLIENT_SECRET" {
  sensitive = true
}
variable "SPOTIFY_SCOPE" {}
variable "SPOTIFY_OAUTH_URL" {}
