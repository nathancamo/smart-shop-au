import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createDb } from '../src/db.ts';

describe('API Health & Core Endpoints', () => {
  const closers: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (closers.length > 0) {
      const close = closers.pop();
      if (close) await close();
    }
  });

  it('GET /health returns { ok: true, db: sqlite-wal, localOnly: true }', async () => {
    const db = createDb(':memory:');
    const app = buildApp(db);
    closers.push(async () => {
      await app.close();
      db.close();
    });

    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true, db: 'sqlite-wal', localOnly: true });
  });

  it('GET /api/sample-fortnight?tier=100 returns $99.60 ALDI basket', async () => {
    const db = createDb(':memory:');
    const app = buildApp(db);
    closers.push(async () => {
      await app.close();
      db.close();
    });

    const res = await app.inject({ method: 'GET', url: '/api/sample-fortnight?tier=100' });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      tier: string;
      optimization: { cheapestSingleStore: { totalLandedCents: number } };
    };
    expect(body.tier).toBe('100');
    expect(body.optimization.cheapestSingleStore.totalLandedCents).toBe(9960);
  });
});
