import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PROJECT_ROOT = fs.existsSync(path.resolve(__dirname, '..', 'package.json'))
  ? path.resolve(__dirname, '..')
  : path.resolve(__dirname, '..', '..');

export const CONFIG = {
  port: Number(process.env.PORT || 4000),
  isProduction: process.env.NODE_ENV === 'production',
  dbPath: process.env.DB_PATH || path.join(PROJECT_ROOT, 'server', 'data', 'hhl.db'),
  uploadsDir: process.env.UPLOADS_DIR || path.join(PROJECT_ROOT, 'server', 'uploads'),
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev_hhl_secret_change_this_before_production_deployment_2026',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@humanhealthlabs.in').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'HHLAdmin@2026',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  whatsappApiUrl: process.env.WHATSAPP_API_URL || '',
  whatsappApiToken: process.env.WHATSAPP_API_TOKEN || '',
};
