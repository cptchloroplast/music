import type { KVNamespace } from "@cloudflare/workers-types"

export type Environment = {
  SPOTIFY_CLIENT_ID: string
  SPOTIFY_CLIENT_SECRET: string
  SPOTIFY_SCOPE: string
  SPOTIFY_OAUTH_URL: string
  KV: KVNamespace
}
