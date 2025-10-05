export interface JwtPayload {
  jti: string;
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface RequestWithCookies extends Request {
  cookies: { [key: string]: string };
}
