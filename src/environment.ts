import type { KVNamespace } from "@cloudflare/workers-types"

export type Environment = {
  SPOTIFY_CLIENT_ID: string
  SPOTIFY_CLIENT_SECRET: string
  SPOTIFY_SCOPE: string
  KV: KVNamespace
}

export const Constants = {
  State: "state",
  Code: "code",
  Error: "error",
  AccessToken: "access_token",
  RefreshToken: "refresh_token",
  AuthorizationCode: "authorization_code",
}