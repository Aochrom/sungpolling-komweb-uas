import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, '../..');
const rootDir = path.resolve(serverDir, '..');

// Load server/.env first (if present), then fall back to root .env.local written by `neon deploy`.
dotenv.config({ path: path.join(serverDir, '.env') });
dotenv.config({ path: path.join(rootDir, '.env.local') });

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('Environment variable DATABASE_URL wajib diisi.');
}

function resolveSslConfig(connectionString) {
  const isProduction = process.env.NODE_ENV === 'production';
  try {
    const url = new URL(connectionString);
    const sslMode = url.searchParams.get('sslmode');
    if (sslMode === 'disable') {
      return false;
    }
    if (sslMode || url.hostname.endsWith('.neon.tech')) {
      return { rejectUnauthorized: true };
    }
  } catch {
    // Fall back to NODE_ENV check if DATABASE_URL cannot be parsed by URL.
  }
  return isProduction ? { rejectUnauthorized: false } : false;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: resolveSslConfig(process.env.DATABASE_URL),
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

export default pool;