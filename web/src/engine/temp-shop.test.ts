import { describe, expect, it } from 'vitest';
import type { StorePriceQuote } from '../providers/types.ts';
import { SAMPLE_PRODUCTS } from './sample-fortnight-data.ts';
import {
  DEFAULT_APP_FEES,
  analyseTempShop,
  matchProduct,
  parseShoppingList,
  type TempItem,
} from './temp-shop.ts';

const q = (productId: string, store: StorePriceQuote['store'], priceCents: number) =>
  ({ productId, store, priceCents, source: 'local_seed', observedAt: '2026-01-01' }) as const;

describe('parseShoppingList', () => {
  it('reads quantities in common formats and strips bullets', () => {
    const lines = parseShoppingList('- 2x milk 2L\n[ ] eggs x3\n4 tuna\n• bananas\n\n3. rice');
    expect(lines.map((l) => [l.name, l.quantity])).toEqual([
      ['milk 2L', 2],
      ['eggs', 3],
      ['tuna', 4],
      ['bananas', 1],
      ['rice', 1],
    ]);
  });

  it('treats a bare leading number up to 20 as the quantity, never a size', () => {
    expect(parseShoppingList('12 eggs')[0]).toMatchObject({ name: 'eggs', quantity: 12 });
    expect(parseShoppingList('2L milk')[0]).toMatchObject({ name: '2L milk', quantity: 1 });
    expect(parseShoppingList('500 something')[0]).toMatchObject({ quantity: 1 });
  });

  it('reads "item,qty" CSV rows and skips a header', () => {
    const lines = parseShoppingList('item,qty\nmilk,2\npasta,1');
    expect(lines.map((l) => [l.name, l.quantity])).toEqual([
      ['milk', 2],
      ['pasta', 1],
    ]);
  });

  it('splits a single comma separated line', () => {
    expect(parseShoppingList('milk, eggs; bread').map((l) => l.name)).toEqual([
      'milk',
      'eggs',
      'bread',
    ]);
  });

  it('returns nothing for blank input', () => {
    expect(parseShoppingList('  \n \n')).toEqual([]);
  });
});

describe('matchProduct', () => {
  it('matches loose wording to catalogue products', () => {
    const id = (name: string) => matchProduct(name, SAMPLE_PRODUCTS)?.id;
    expect(id('milk')).toBe('milk-full-2l');
    expect(id('beef mince')).toBe(SAMPLE_PRODUCTS.find((p) => /Beef Mince/.test(p.name))?.id);
    expect(id('toilet paper')).toBe(SAMPLE_PRODUCTS.find((p) => /Toilet Paper/.test(p.name))?.id);
    expect(id('bananas')).toBe(SAMPLE_PRODUCTS.find((p) => /Bananas/.test(p.name))?.id);
  });

  it('returns null rather than guessing for unknown items', () => {
    expect(matchProduct('dragonfruit sorbet', SAMPLE_PRODUCTS)).toBeNull();
    expect(matchProduct('', SAMPLE_PRODUCTS)).toBeNull();
  });
});

const item = (over: Partial<TempItem>): TempItem => ({
  id: 'a',
  raw: 'x',
  name: 'x',
  quantity: 1,
  productId: null,
  prices: {},
  ...over,
});

const flatFees = {
  doordash: {
    ...DEFAULT_APP_FEES.doordash,
    markupRate: 0,
    serviceFeeRate: 0,
    deliveryFeeCents: 0,
    minSpendCents: 0,
  },
  ubereats: {
    ...DEFAULT_APP_FEES.ubereats,
    markupRate: 0.1,
    serviceFeeRate: 0,
    deliveryFeeCents: 0,
    minSpendCents: 0,
  },
};

describe('analyseTempShop', () => {
  const quotes = [q('p1', 'coles', 500), q('p1', 'aldi', 400), q('p1', 'woolworths', 450)];

  it('estimates app prices from in-store quotes plus app markup, and prefers entered prices', () => {
    const r = analyseTempShop(
      [item({ productId: 'p1', quantity: 2, prices: { 'coles:ubereats': 520 } })],
      quotes,
      flatFees,
    );
    const cells = r.rows[0]!.cells;
    expect(cells['aldi:doordash']).toEqual({ cents: 400, basis: 'estimate' });
    expect(cells['woolworths:ubereats']).toEqual({ cents: 495, basis: 'estimate' });
    expect(cells['coles:ubereats']).toEqual({ cents: 520, basis: 'entered' });
    expect(r.rows[0]!.cheapest).toBe('aldi:doordash');
    expect(r.cheapestSingle).toMatchObject({ store: 'aldi', app: 'doordash', itemsCents: 800 });
  });

  it('marks unmatched items with no typed price as missing and counts them', () => {
    const r = analyseTempShop([item({ id: 'u' })], quotes, flatFees);
    expect(r.rows[0]!.cells['coles:doordash']).toEqual({ cents: null, basis: 'missing' });
    expect(r.rows[0]!.cheapest).toBeNull();
    expect(r.offers.every((o) => o.missingCount === 1)).toBe(true);
    expect(r.cheapestSingle).toBeNull();
  });

  it('adds service and delivery fees and flags a basket under the minimum spend', () => {
    const fees = {
      ...flatFees,
      doordash: {
        markupRate: 0,
        serviceFeeRate: 0.1,
        serviceFeeCapCents: 50,
        deliveryFeeCents: 699,
        minSpendCents: 3000,
      },
    };
    const r = analyseTempShop([item({ productId: 'p1', quantity: 2 })], quotes, fees);
    const aldi = r.offers.find((o) => o.store === 'aldi' && o.app === 'doordash')!;
    expect(aldi).toMatchObject({
      itemsCents: 800,
      serviceFeeCents: 50,
      deliveryFeeCents: 699,
      totalCents: 1549,
      meetsMinSpend: false,
      shortfallCents: 2200,
    });
  });

  it('only recommends a split when it beats the best single offer', () => {
    const two = [
      item({ id: 'a', productId: 'p1', prices: { 'coles:doordash': 100 } }),
      item({ id: 'b', productId: 'p2', prices: { 'aldi:doordash': 100 } }),
    ];
    const split = analyseTempShop(two, [q('p2', 'coles', 900), q('p1', 'aldi', 900)], flatFees);
    expect(split.split?.totalCents).toBe(200);
    expect(split.split?.groups.map((g) => g.store).sort()).toEqual(['aldi', 'coles']);
    expect(split.splitSavesCents).toBeGreaterThan(0);

    const same = analyseTempShop([item({ productId: 'p1' })], quotes, flatFees);
    expect(same.splitSavesCents).toBe(0);
  });

  it('handles an empty list', () => {
    const r = analyseTempShop([], quotes, flatFees);
    expect(r.rows).toEqual([]);
    expect(r.cheapestSingle).toBeNull();
    expect(r.split).toBeNull();
  });
});
