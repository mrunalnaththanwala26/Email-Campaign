import dotenv from 'dotenv';

dotenv.config();

const requiredInProd = ['JWT_SECRET', 'DB_URI'];

function env(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (v === undefined || v === '') {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing env: ${name}`);
    }
    return fallback ?? '';
  }
  return v;
}

export const config = {
  nodeEnv: env('NODE_ENV', 'development'),
  port: Number(env('PORT', '4000')),
  apiPrefix: env('API_PREFIX', '/api/v1'),

  dbUri: env('DB_URI', 'mongodb://127.0.0.1:27017/email_saas'),

  jwtSecret: env('JWT_SECRET', 'dev-access-secret-change-me'),
  jwtRefreshSecret: env('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-me'),
  jwtAccessExpires: env('JWT_ACCESS_EXPIRES', '15m'),
  jwtRefreshExpires: env('JWT_REFRESH_EXPIRES', '7d'),

  openaiApiKey: process.env.OPENAI_API_KEY,

  googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  oauthRedirectUri:
    process.env.OAUTH_REDIRECT_URI ?? 'http://localhost:4000/api/v1/email-accounts/oauth/google/callback',

  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? '587'),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    secure: process.env.SMTP_SECURE === 'true',
  },

  rabbitmqUrl: env('RABBITMQ_URL', 'amqp://guest:guest@127.0.0.1:5672'),

  /** When unset, Redis locking is skipped (fine for single-node dev; set in Docker Compose). */
  redisUrl: process.env.REDIS_URL?.trim() || undefined,
  cronSchedulerEnabled: process.env.CRON_SCHEDULER_ENABLED !== 'false',

  encryptionKey: env('ENCRYPTION_KEY', '0'.repeat(64)),

  corsOrigin: env('CORS_ORIGIN', 'http://localhost:5173'),

  uploadDir: env('UPLOAD_DIR', './uploads'),
  maxUploadMb: Number(env('MAX_UPLOAD_MB', '10')),

  rateLimitWindowMs: Number(env('RATE_LIMIT_WINDOW_MS', `${15 * 60 * 1000}`)),
  rateLimitMax: Number(env('RATE_LIMIT_MAX', '200')),

  trackingPublicUrl: env('TRACKING_PUBLIC_URL', `http://localhost:${env('PORT', '4000')}`),
};

export function validateConfig(): void {
  if (config.nodeEnv === 'production') {
    for (const key of requiredInProd) {
      if (!process.env[key]) throw new Error(`Missing ${key} in production`);
    }
    if (config.encryptionKey.length < 64) {
      throw new Error('ENCRYPTION_KEY must be a 64-char hex string in production');
    }
  }
}
