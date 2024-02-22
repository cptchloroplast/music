import { Constants, Environment } from "../environment"
import type { ExecutionContext } from "@cloudflare/workers-types"

export async function Login(request: Request, environment: Environment, _context: ExecutionContext){
  const random = crypto.getRandomValues(new Uint8Array(8))
  const state = Array.prototype.map.call(random, x => ("00" + x.toString(16)).slice(-2)).join("")
  const origin = new URL(request.url).origin
  const query = new URLSearchParams({
    client_id: environment.SPOTIFY_CLIENT_ID,
    client_secret: environment.SPOTIFY_CLIENT_SECRET,
    redirect_uri: `${origin}/callback`,
    response_type: Constants.Code,
    scope: environment.SPOTIFY_SCOPE,
    state,
  })
  const url = `https://accounts.spotify.com/authorize?${query.toString()}`
  await environment.KV.put(Constants.State, state, { expirationTtl: 60 })
  return Response.redirect(url)
}