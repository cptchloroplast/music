import { OAuthClient, Constants } from "../client"
import { Environment } from "../environment"
import type { ExecutionContext } from "@cloudflare/workers-types"

export async function Login(request: Request, environment: Environment, _context: ExecutionContext){
  const state = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(8)), x => ("00" + x.toString(16)).slice(-2)).join("")
  const oauth = OAuthClient({
    ClientId: environment.SPOTIFY_CLIENT_ID,
    ClientSecret: environment.SPOTIFY_CLIENT_SECRET,
    BaseUrl: environment.SPOTIFY_OAUTH_URL,
    RedirectUrl: `${new URL(request.url).origin}/callback`
  })
  await environment.KV.put(Constants.State, state, { expirationTtl: 60 })
  return oauth.login(state, environment.SPOTIFY_SCOPE)
}