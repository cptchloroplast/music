import { Environment } from "../environment"
import type { ExecutionContext } from "@cloudflare/workers-types"

export async function Callback(request: Request, environment: Environment, _context: ExecutionContext){
  const { searchParams, origin } = new URL(request.url)
  const state = searchParams.get("state")
  const saved = await environment.KV.get("state")
  if (!state || !saved || state !== saved) return new Response("Invalid state")
  await environment.KV.delete("state")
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
  const { access_token, refresh_token, expires_in } = await response.json<{ 
    access_token: string,
    refresh_token: string,
    expires_in: number
  }>()
  await environment.KV.put("access_token", access_token, { expirationTtl: expires_in - 10 })
  await environment.KV.put("refresh_token", refresh_token)
  return new Response("success")
}