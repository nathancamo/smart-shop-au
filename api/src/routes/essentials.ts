import type Database from 'better-sqlite3';
import type { FastifyInstance } from 'fastify';
import { generateCheckinPrompts } from '../engine/essentials-cadence.ts';
import { SAMPLE_ESSENTIALS_CADENCE } from '../engine/sample-fortnight-data.ts';

export function registerEssentialsRoutes(app: FastifyInstance, db: Database.Database): void {
  app.get('/api/essentials/checkin', async (req) => {
    const query = req.query as Record<string, string | undefined>;
    const asOf = query['asOf'] ?? new Date().toISOString().slice(0, 10);
    const rows = db.prepare('SELECT * FROM essentials_cadence').all() as Array<{
      id: string;
      product_id: string;
      label: string;
      cadence_days: number;
      last_bought_at: string;
      is_pet_essential: number;
      estimated_remaining_pct: number;
    }>;

    const items =
      rows.length > 0
        ? rows.map((r) => ({
            id: r.id,
            productId: r.product_id,
            label: r.label,
            cadenceDays: r.cadence_days,
            lastBoughtAt: r.last_bought_at,
            isPetEssential: r.is_pet_essential === 1,
            estimatedRemainingPct: r.estimated_remaining_pct,
          }))
        : SAMPLE_ESSENTIALS_CADENCE;

    return generateCheckinPrompts(items, asOf);
  });
}
