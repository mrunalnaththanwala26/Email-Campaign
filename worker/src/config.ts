import dotenv from 'dotenv';

dotenv.config();

function env(name: string, fallback?: string): string {
  return process.env[name] ?? fallback ?? '';
}

export const config = {
  nodeEnv: env('NODE_ENV', 'development'),
  dbUri: env('DB_URI', 'mongodb://127.0.0.1:27017/email_saas'),
  rabbitmqUrl: env('RABBITMQ_URL', 'amqp://guest:guest@127.0.0.1:5672'),
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? '587'),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    secure: process.env.SMTP_SECURE === 'true',
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  maxRetries: Number(process.env.MAX_EMAIL_RETRIES ?? '5'),
  prefetch: Number(process.env.WORKER_PREFETCH ?? '10'),
  rateLimitMs: Number(process.env.RATE_LIMIT_MS ?? '100'),
  encryptionKey: env('ENCRYPTION_KEY', '0'.repeat(64)),
};
