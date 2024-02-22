import { Constants } from "./environment"

export type TokenResponse = {
  access_token: string
  token_type: "Bearer"
  scope: string
  expires_in: number
  refresh_token: string
}

export function OAuthClient(clientId: string, clientSecret: string, tokenUrl: string) {
  return {
    token(code: string, redirectUri: string) {
      return fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: Constants.AuthorizationCode,
          redirect_uri: redirectUri,
          code,
        }),
      })
    },
    async refresh(refreshToken: string) {
      return fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: Constants.RefreshToken,
          refresh_token: refreshToken,
        }),
      })
    },
  }
}
