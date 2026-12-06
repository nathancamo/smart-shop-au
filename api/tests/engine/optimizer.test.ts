import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DELIVERY_SCHEDULES,
  buildSwapSuggestions,
  calculateLandedCost,
  optimizeBasket,
} from '../../src/engine/optimizer.ts';
import {
  SAMPLE_100_BASKET,
  SAMPLE_PRODUCTS,
  SAMPLE_STORE_QUOTES,
} from '../../src/engine/sample-fortnight-data.ts';

describe('Total-Landed-Cost Optimizer', () => {
  it('ranks ALDI in-store cheapest and surfaces third-party markup penalties', () => {
    const result = optimizeBasket(
      SAMPLE_100_BASKET,
      SAMPLE_STORE_QUOTES,
      DEFAULT_DELIVERY_SCHEDULES,
      10000,
      15000,
    );

    expect(result.cheapestSingleStore.channelId).toBe('aldi_instore');
    expect(result.cheapestSingleStore.totalLandedCents).toBe(9960);

    const uberEats = result.allChannelComparisons.find(
      (c) => c.channelId === 'coles_ubereats',
    );
    expect(uberEats).toBeDefined();
    expect(uberEats!.markupCents).toBeGreaterThan(0);
    expect(uberEats!.serviceFeeCents).toBeGreaterThan(0);
    expect(uberEats!.totalLandedCents).toBeGreaterThan(result.cheapestSingleStore.totalLandedCents);
  });

  it('flags minimum-spend shortfall on Click & Collect when basket is under $50', () => {
    const smallBasket = SAMPLE_100_BASKET.slice(0, 2);
    const wolliesCc = DEFAULT_DELIVERY_SCHEDULES.find(
      (s) => s.id === 'woolworths_click_collect',
    )!;
    const breakdown = calculateLandedCost(smallBasket, SAMPLE_STORE_QUOTES, wolliesCc);
    expect(breakdown.meetsMinSpend).toBe(false);
    expect(breakdown.minSpendShortfallCents).toBeGreaterThan(0);
  });

  it('never suggests swapping non-negotiable 2-cat essentials', () => {
    const catFood = SAMPLE_PRODUCTS.find((p) => p.id === 'cat-food-wet-12pk')!;
    const swaps = buildSwapSuggestions(
      [{ product: catFood, quantity: 2 }],
      SAMPLE_STORE_QUOTES,
      'aldi',
      500,
      [
        {
          fromProductId: 'cat-food-wet-12pk',
          toProduct: SAMPLE_PRODUCTS.find((p) => p.id === 'oats-1kg')!,
          reason: 'Should never be suggested',
        },
      ],
    );
    expect(swaps).toHaveLength(0);
  });
});
