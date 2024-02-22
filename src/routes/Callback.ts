import { OAuthClient, Constants, type TokenResponse } from "../client"
import type { Environment } from "../environment"
import type { ExecutionContext } from "@cloudflare/workers-types"

export async function Callback(request: Request, environment: Environment, _context: ExecutionContext){
  const { searchParams, origin } = new URL(request.url)
  const state = searchParams.get(Constants.State)
  const saved = await environment.KV.get(Constants.State)
  if (!state || !saved || state !== saved) return new Response("Invalid state")
  await environment.KV.delete(Constants.State)
  const code = searchParams.get(Constants.Code)
  if (!code) {
    const error = searchParams.get(Constants.Error)
    return new Response(error)
  }
  const oauth = OAuthClient({
    ClientId: environment.SPOTIFY_CLIENT_ID,
    ClientSecret: environment.SPOTIFY_CLIENT_SECRET,
    BaseUrl: environment.SPOTIFY_OAUTH_URL,
    RedirectUrl: `${origin}/callback`
  })
  const response = await oauth.token(code)
  const { access_token, refresh_token, expires_in } = await response.json<TokenResponse>()
  await environment.KV.put(Constants.AccessToken, access_token, { expirationTtl: expires_in - 10 })
  await environment.KV.put(Constants.RefreshToken, refresh_token)
  return new Response("success")
}