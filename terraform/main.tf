locals {
  secrets = {
    "TF_API_TOKEN" : var.TF_API_TOKEN,
    "ACTIONS_GITHUB_TOKEN" : var.ACTIONS_GITHUB_TOKEN
  }
}

module "secrets" {
  for_each = local.secrets

  source  = "app.terraform.io/okkema/secret/github"
  version = "~> 0.2"

  repository = var.github_repository
  key        = each.key
  value      = each.value
}

module "worker" {
  source  = "app.terraform.io/okkema/worker/cloudflare"
  version = "~> 0.8"

  account_id = var.cloudflare_account_id
  zone_id    = var.cloudflare_zone_id
  name       = var.github_repository
  content    = file(abspath("${path.module}/../dist/index.js"))
  hostnames  = [var.github_repository]
  secrets = [
    { name = "SPOTIFY_CLIENT_ID", value = var.SPOTIFY_CLIENT_ID },
    { name = "SPOTIFY_CLIENT_SECRET", value = var.SPOTIFY_CLIENT_SECRET },
    { name = "SPOTIFY_SCOPE", value = var.SPOTIFY_SCOPE },
    { name = "SPOTIFY_OAUTH_URL", value = var.SPOTIFY_OAUTH_URL },
  ]
  kv = [
    { binding = "KV", id = module.kv.id }
  ]
}


module "application" {
  source  = "app.terraform.io/okkema/application/cloudflare"
  version = "~> 0.5"

  zone_id      = var.cloudflare_zone_id
  name         = var.github_repository
}

module "kv" {
  source = "app.terraform.io/okkema/kv/cloudflare"
  version = "~> 0.1"

  account_id = var.cloudflare_account_id
  title = var.github_repository
}
