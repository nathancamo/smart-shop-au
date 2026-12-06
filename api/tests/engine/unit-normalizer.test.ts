import { describe, expect, it } from 'vitest';
import { formatCents, normalizeUnitPrice } from '../../src/providers/unit-normalizer.ts';

describe('Unit Price Normalizer (ACCC Unit Pricing Code)', () => {
  it('normalizes grams to $/100g and applies promo price when lower', () => {
    const norm = normalizeUnitPrice(899, 1000, 'g', 699);
    expect(norm.effectivePriceCents).toBe(699);
    expect(norm.normalizedCents).toBe(69.9);
    expect(norm.unitLabel).toBe('$/100g');
  });

  it('normalizes sheets and washes per single unit', () => {
    const tp = normalizeUnitPrice(549, 2160, 'sheet');
    expect(tp.unitLabel).toBe('$/sheet');
    expect(tp.normalizedCents).toBeCloseTo(0.25, 2);

    const wash = normalizeUnitPrice(499, 40, 'wash');
    expect(wash.unitLabel).toBe('$/wash');
    expect(wash.normalizedCents).toBeCloseTo(12.48, 2);
  });

  it('formats cents cleanly as AUD dollars', () => {
    expect(formatCents(9960)).toBe('$99.60');
    expect(formatCents(14943)).toBe('$149.43');
  });
});
