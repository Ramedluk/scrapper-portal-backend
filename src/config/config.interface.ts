export interface ServerConfig {
  origin: string;
  port: number;
  nodeEnv: string;
}

export interface DatabaseConfig {
  url: string;
}

export interface CookieConfig {
  httpOnly: boolean;
  sameSite: 'strict' | 'lax' | 'none';
  maxAge: number;
  secure: boolean;
}

export interface JwtConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
  refreshMaxAge: number;
}

export interface BcryptConfig {
  passwordSaltRounds: number;
  tokenSaltRounds: number;
}

export interface AdminConfig {
  email: string;
  password: string;
}

export interface AppConfig {
  server: ServerConfig;
  database: DatabaseConfig;
  cookie: CookieConfig;
  jwt: JwtConfig;
  bcrypt: BcryptConfig;
  admin: AdminConfig;
}
