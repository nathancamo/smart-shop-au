import { buildApp } from './app.ts';
import { createDb } from './db.ts';

const port = Number.parseInt(process.env['PORT'] ?? '3001', 10);
const dbPath = process.env['DB_PATH'] ?? './smart-shop.db';

const db = createDb(dbPath);
const app = buildApp(db);

const shutdown = async () => {
  await app.close();
  db.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

app.listen({ port, host: '127.0.0.1' }).catch((err) => {
  console.error(err);
  process.exit(1);
});
