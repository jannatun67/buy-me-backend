export interface AppConfiguration {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;
  corsOrigins: string[];
}

export default (): AppConfiguration => {
  const jwtSecret = process.env.JWT_SECRET ?? '';
  const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:5000';

  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3000),
    mongoUri: process.env.MONGO_URI ?? '',
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? jwtSecret,
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
    corsOrigins: rawOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
};
