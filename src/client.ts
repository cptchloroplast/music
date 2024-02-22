export type TokenResponse = {
  access_token: string
  token_type: "Bearer"
  scope: string
  expires_in: number
  refresh_token: string
}

export type OAuthClientInit = {
  ClientId: string
  ClientSecret: string
  BaseUrl: string
  RedirectUrl: string
}

export const Constants = {
  State: "state",
  Code: "code",
  Error: "error",
  AccessToken: "access_token",
  RefreshToken: "refresh_token",
  AuthorizationCode: "authorization_code",
}

export function OAuthClient({
  ClientId,
  ClientSecret,
  BaseUrl,
  RedirectUrl,
}: OAuthClientInit) {
  return {
    login(state: string, scope: string, path = "/authorize") {
      return Response.redirect(`${BaseUrl}${path}?${new URLSearchParams({
        client_id: ClientId,
        client_secret: ClientSecret,
        redirect_uri: RedirectUrl,
        response_type: Constants.Code,
        scope,
        state,
      }).toString()}`)
    },
    token(code: string, path = "/api/token") {
      return fetch(`${BaseUrl}${path}`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${btoa(`${ClientId}:${ClientSecret}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: Constants.AuthorizationCode,
          redirect_uri: RedirectUrl,
          code,
        }),
      })
    },
    async refresh(refreshToken: string, path = "/api/token") {
      return fetch(`${BaseUrl}${path}`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${btoa(`${ClientId}:${ClientSecret}`)}`,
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
