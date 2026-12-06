import type { NormalizedUnitLabel, NormalizedUnitPrice, UnitKind } from './types.ts';

const UNIT_LABELS: Record<UnitKind, NormalizedUnitLabel> = {
  g: '$/100g',
  ml: '$/100mL',
  sheet: '$/sheet',
  wash: '$/wash',
  serve: '$/serve',
  unit: '$/unit',
};

/**
 * Normalizes a pack price to AU Unit Pricing Code comparators ($/100g, $/100mL, $/sheet, $/wash, $/serve).
 */
export function normalizeUnitPrice(
  priceCents: number,
  packSize: number,
  unitKind: UnitKind,
  promoPriceCents?: number,
): NormalizedUnitPrice {
  if (packSize <= 0) {
    throw new Error(`Invalid packSize ${packSize}: must be greater than 0`);
  }
  const effectivePriceCents =
    promoPriceCents !== undefined && promoPriceCents > 0 && promoPriceCents < priceCents
      ? promoPriceCents
      : priceCents;

  // Why: ACCC Unit Pricing Code compares groceries per 100g or 100mL, while consumables compare per single sheet/wash/serve.
  const multiplier = unitKind === 'g' || unitKind === 'ml' ? 100 : 1;
  const normalizedCents = Math.round(((effectivePriceCents * multiplier) / packSize) * 100) / 100;

  return {
    effectivePriceCents,
    normalizedCents,
    unitLabel: UNIT_LABELS[unitKind],
  };
}

export function formatCents(cents: number): string {
  const dollars = (cents / 100).toFixed(2);
  return `$${dollars}`;
}
