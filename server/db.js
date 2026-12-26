import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const dataDir = path.join(root, 'data');
export const uploadDir = path.join(root, 'uploads');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadDir, { recursive: true });

let query, exec;
if (process.env.DATABASE_URL) {
  const { default: pg } = await import('pg');
  pg.types.setTypeParser(1082, (v) => v); // keep DATE as 'YYYY-MM-DD'
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  query = async (sql, params) => (await pool.query(sql, params)).rows;
  exec = (sql) => pool.query(sql);
} else {
  const { PGlite } = await import('@electric-sql/pglite');
  const lite = new PGlite(path.join(dataDir, 'pg'), { parsers: { 1082: (v) => v } });
  query = async (sql, params) => (await lite.query(sql, params)).rows;
  exec = (sql) => lite.exec(sql);
}
export { query, exec };
export const one = async (sql, params) => (await query(sql, params))[0];

export const tz = process.env.APP_TZ || 'Asia/Kolkata';
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date());
