import type Database from 'better-sqlite3';
import type { FastifyInstance } from 'fastify';

export function registerHealthRoutes(app: FastifyInstance, db: Database.Database): void {
  app.get('/health', async () => {
    db.prepare('SELECT 1').get();
    return { ok: true, db: 'sqlite-wal', localOnly: true };
  });
}
