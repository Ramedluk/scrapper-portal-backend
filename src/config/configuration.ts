import { AppConfig } from './config.interface';

const configuration: AppConfig = {
  server: {
    origin: process.env.SERVER_ORIGIN || 'http://localhost:3000',
    port: Number(process.env.PORT) || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',
  },
  database: {
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/scraper-db',
  },
  cookie: {
    httpOnly: true,
    // sameSite: 'strict',
    // temporarily set to none for demo with ngrok
    sameSite: 'none',
    maxAge: Number(process.env.COOKIE_MAX_AGE) || 4 * 60 * 60 * 1000,
    // secure: process.env.NODE_ENV === 'production',
    // temporarily set to true for demo with ngrok
    // secure must be true when sameSite is 'none'
    secure: true,
  },
  jwt: {
    accessSecret:
      process.env.JWT_ACCESS_SECRET || 'yourSuperSecretAccessKeyHere',
    refreshSecret:
      process.env.JWT_REFRESH_SECRET || 'yourSuperSecretRefreshKeyHere',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '4h',
    refreshMaxAge:
      Number(process.env.JWT_REFRESH_MAX_AGE) || 4 * 60 * 60 * 1000,
  },
  bcrypt: {
    passwordSaltRounds: Number(process.env.BCRYPT_PASSWORD_SALT_ROUNDS) || 12,
    tokenSaltRounds: Number(process.env.BCRYPT_TOKEN_SALT_ROUNDS) || 10,
  },
  admin: {
    email: process.env.ADMIN_EMAIL || '',
    password: process.env.ADMIN_PASSWORD || '',
  },
};

export default () => configuration;
