import type { FastifyInstance } from 'fastify';
import {
  DEFAULT_DELIVERY_SCHEDULES,
  optimizeBasket,
} from '../engine/optimizer.ts';
import {
  SAMPLE_100_BASKET,
  SAMPLE_150_BASKET,
  SAMPLE_STORE_QUOTES,
} from '../engine/sample-fortnight-data.ts';

export function registerOptimizeRoutes(app: FastifyInstance): void {
  app.get('/api/sample-fortnight', async (req) => {
    const query = req.query as Record<string, string | undefined>;
    const tier = query['tier'] === '150' ? '150' : '100';
    const basket = tier === '150' ? SAMPLE_150_BASKET : SAMPLE_100_BASKET;
    const optimization = optimizeBasket(
      basket,
      SAMPLE_STORE_QUOTES,
      DEFAULT_DELIVERY_SCHEDULES,
      10000,
      15000,
    );
    return { tier, basketCount: basket.length, optimization };
  });
}
