import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  port: parseInt(process.env['PORT'] ?? '3001', 10),
  corsOrigins: (process.env['CORS_ORIGINS'] ?? 'http://localhost:3000').split(','),
  apiUrl: process.env['API_URL'] ?? 'http://localhost:3001',
  webUrl: process.env['WEB_URL'] ?? 'http://localhost:3000',

  jwt: {
    accessSecret: process.env['JWT_ACCESS_SECRET']!,
    refreshSecret: process.env['JWT_REFRESH_SECRET']!,
    accessExpiresIn: process.env['JWT_ACCESS_EXPIRES_IN'] ?? '15m',
    refreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] ?? '30d',
  },

  database: {
    url: process.env['DATABASE_URL']!,
  },

  supabase: {
    url: process.env['SUPABASE_URL']!,
    anonKey: process.env['SUPABASE_ANON_KEY']!,
    serviceRoleKey: process.env['SUPABASE_SERVICE_ROLE_KEY']!,
    dbUrl: process.env['SUPABASE_DB_URL'],
  },

  redis: {
    url: process.env['REDIS_URL']!,
  },

  storage: {
    endpoint: process.env['STORAGE_ENDPOINT']!,
    accessKey: process.env['STORAGE_ACCESS_KEY']!,
    secretKey: process.env['STORAGE_SECRET_KEY']!,
    bucket: process.env['STORAGE_BUCKET'] ?? 'vortex',
    publicUrl: process.env['STORAGE_PUBLIC_URL']!,
  },

  stripe: {
    secretKey: process.env['STRIPE_SECRET_KEY']!,
    webhookSecret: process.env['STRIPE_WEBHOOK_SECRET']!,
    priceIds: {
      plusMonthly:  process.env['STRIPE_PLUS_MONTHLY_PRICE_ID']!,
      plusYearly:   process.env['STRIPE_PLUS_YEARLY_PRICE_ID']!,
      ultraMonthly: process.env['STRIPE_ULTRA_MONTHLY_PRICE_ID']!,
      ultraYearly:  process.env['STRIPE_ULTRA_YEARLY_PRICE_ID']!,
    },
  },

  smtp: {
    host: process.env['SMTP_HOST'],
    port: parseInt(process.env['SMTP_PORT'] ?? '587', 10),
    user: process.env['SMTP_USER'],
    pass: process.env['SMTP_PASS'],
    from: process.env['EMAIL_FROM'] ?? 'Vortex <noreply@vortex.app>',
  },

  vapid: {
    publicKey:  process.env['VAPID_PUBLIC_KEY'],
    privateKey: process.env['VAPID_PRIVATE_KEY'],
  },
}));
