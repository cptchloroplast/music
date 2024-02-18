import { Environment } from "../environment"
import type { ExecutionContext } from "@cloudflare/workers-types"

export async function Callback(request: Request, environment: Environment, _context: ExecutionContext){
  const { searchParams, origin } = new URL(request.url)
  const state = searchParams.get("state")
  // TODO: check state against KV
  const code = searchParams.get("code")
  if (!code) {
    const error = searchParams.get("error")
    return new Response(error)
  }
  const authorization = btoa(`${environment.SPOTIFY_CLIENT_ID}:${environment.SPOTIFY_CLIENT_SECRET}`)
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    redirect_uri: `${origin}/callback`,
    code,
  })
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${authorization}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  })
  const text = await response.text()
  // TODO: save tokens to KV
  return new Response(text)
}