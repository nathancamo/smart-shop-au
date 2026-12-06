import { describe, expect, it } from 'vitest';
import { optimizeBasket } from './engine/optimizer.ts';
import {
  addToList,
  allProducts,
  basketOf,
  defaultState,
  finishShop,
  parseBackup,
  setPrice,
  setQuantity,
} from './state.ts';

describe('app state', () => {
  it('starts with the $99.60 plan', () => {
    const s = defaultState('2026-12-07');
    expect(optimizeBasket(basketOf(s), s.quotes).cheapestSingleStore.totalLandedCents).toBe(9960);
  });

  it('never drops a cat essential from the list', () => {
    const s = setQuantity(defaultState('2026-12-07'), 'cat-litter-10kg', 0);
    expect(s.list.find((l) => l.productId === 'cat-litter-10kg')?.quantity).toBe(1);
  });

  it('adds and removes ordinary items', () => {
    let s = addToList(defaultState('2026-12-07'), 'tofu-450g');
    expect(s.list.some((l) => l.productId === 'tofu-450g')).toBe(true);
    s = setQuantity(s, 'tofu-450g', 0);
    expect(s.list.some((l) => l.productId === 'tofu-450g')).toBe(false);
  });

  it('replaces a store price with a manual one', () => {
    const s = setPrice(defaultState('2026-12-07'), 'eggs-12pk', 'aldi', 500);
    const found = s.quotes.filter((q) => q.productId === 'eggs-12pk' && q.store === 'aldi');
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ priceCents: 500, source: 'manual_override' });
  });

  it('finishing a shop records spend, restocks ticked essentials and clears ticks', () => {
    const s0 = { ...defaultState('2026-12-07'), checked: ['cat-litter-10kg'] };
    const s = finishShop(s0, '2026-12-08', 9960);
    expect(s.history).toEqual([{ date: '2026-12-08', totalCents: 9960, itemCount: 1 }]);
    expect(s.checked).toEqual([]);
    expect(s.essentials.find((e) => e.productId === 'cat-litter-10kg')).toMatchObject({
      lastBoughtAt: '2026-12-08',
      estimatedRemainingPct: 100,
    });
  });

  it('round-trips a backup and rejects junk', () => {
    const s = defaultState('2026-12-07');
    expect(parseBackup(JSON.stringify(s))).toEqual(s);
    expect(parseBackup('{"list":3}')).toBeNull();
    expect(parseBackup('nope')).toBeNull();
    expect(allProducts(s).length).toBeGreaterThan(20);
  });
});
