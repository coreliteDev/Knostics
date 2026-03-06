import { sqliteDb } from './index.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function bootstrap() {
  const migrationPath = path.join(__dirname, '../migrations/0000_initial.sql');
  const sqlContent = fs.readFileSync(migrationPath, 'utf-8');
  sqliteDb.exec(sqlContent);
}
