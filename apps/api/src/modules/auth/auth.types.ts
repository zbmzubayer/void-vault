export interface AuthRequestContext {
  userAgent?: string | null;
  ipAddress?: string | null;
}

export interface JWTClaims {
  sub: string;
  jti: string;
  iss: string;
  aud: string | string[];
}
export interface AccessTokenPayload extends JWTClaims {
  typ: "ACCESS";
  sid: string;
  email: string;
}

export interface RefreshTokenPayload extends JWTClaims {
  typ: "REFRESH";
  sid: string;
}

export interface AuthSessionUser {
  id: string;
  sid: string;
  email: string;
}
