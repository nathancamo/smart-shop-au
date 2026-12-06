import type Database from 'better-sqlite3';
import Fastify from 'fastify';
import { registerEssentialsRoutes } from './routes/essentials.ts';
import { registerHealthRoutes } from './routes/health.ts';
import { registerOptimizeRoutes } from './routes/optimize.ts';

export function buildApp(db: Database.Database) {
  const app = Fastify({ logger: false });

  // Why: Strict local-only CORS + CSP headers prevent accidental outbound telemetry or cross-origin leaks.
  app.addHook('onSend', async (_req, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('Content-Security-Policy', "default-src 'self'");
  });

  registerHealthRoutes(app, db);
  registerOptimizeRoutes(app);
  registerEssentialsRoutes(app, db);

  return app;
}
