import { describe, expect, it } from 'vitest';
import {
  calculateSupplementFortnightlyCostCents,
  filterMeals,
  getSupplementInteractionWarnings,
} from '../../src/engine/meal-vitamin-engine.ts';
import { DEFAULT_DELIVERY_SCHEDULES, optimizeBasket } from '../../src/engine/optimizer.ts';
import {
  SAMPLE_100_BASKET,
  SAMPLE_150_BASKET,
  SAMPLE_MEALS,
  SAMPLE_STORE_QUOTES,
  SAMPLE_SUPPLEMENTS,
} from '../../src/engine/sample-fortnight-data.ts';

describe('Sample Fortnight Math Proof ($100 & $150 Tiers)', () => {
  it('closes $100 tier basket at $99.60 <= $100.00 with 2-cat essentials locked', () => {
    const res = optimizeBasket(
      SAMPLE_100_BASKET,
      SAMPLE_STORE_QUOTES,
      DEFAULT_DELIVERY_SCHEDULES,
      10000,
      15000,
    );
    expect(res.cheapestSingleStore.totalLandedCents).toBe(9960);
    expect(res.cheapestSingleStore.totalLandedCents).toBeLessThanOrEqual(10000);
  });

  it('closes $150 tier basket at $149.43 <= $150.00 including vitamin amortisation', () => {
    const res = optimizeBasket(
      SAMPLE_150_BASKET,
      SAMPLE_STORE_QUOTES,
      DEFAULT_DELIVERY_SCHEDULES,
      10000,
      15000,
    );
    expect(res.cheapestSingleStore.totalLandedCents).toBe(14943);
    expect(res.cheapestSingleStore.totalLandedCents).toBeLessThanOrEqual(15000);
  });

  it('computes fortnightly Chemist Warehouse half-price vitamin cost and Iron/Calcium separation', () => {
    const cost = calculateSupplementFortnightlyCostCents(SAMPLE_SUPPLEMENTS);
    expect(cost).toBe(1453); // $14.53/fortnight full 6-item stack
    const warnings = getSupplementInteractionWarnings(SAMPLE_SUPPLEMENTS);
    expect(warnings.some((w) => w.includes('2 hours apart'))).toBe(true);
  });

  it('filters low-appetite bariatric-safe quick meals', () => {
    const quick = filterMeals(SAMPLE_MEALS, {
      bariatricOnly: true,
      lowAppetiteOnly: true,
      maxPrepMinutes: 10,
    });
    expect(quick.length).toBe(2);
  });
});
