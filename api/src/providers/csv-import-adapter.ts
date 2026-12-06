import type { PriceSource, StoreId, StorePriceQuote } from './types.ts';

const VALID_STORES = new Set<StoreId>(['woolworths', 'coles', 'aldi', 'chemist_warehouse']);

/**
 * Parses user-exported CSV or receipt quick-entry lines into StorePriceQuote records.
 * Expected CSV header: productId,store,priceCents,promoPriceCents,promoEndsAt
 */
export function parsePriceCsv(csvText: string, observedAt: string): StorePriceQuote[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const quotes: StorePriceQuote[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    if (i === 0 && line.toLowerCase().startsWith('productid,')) continue;

    const parts = line.split(',').map((p) => p.trim());
    const productId = parts[0];
    const storeRaw = parts[1];
    const priceRaw = parts[2];
    if (!productId || !storeRaw || !priceRaw) continue;
    if (!VALID_STORES.has(storeRaw as StoreId)) continue;

    const priceCents = Number.parseInt(priceRaw, 10);
    if (!Number.isFinite(priceCents) || priceCents <= 0) continue;

    const promoRaw = parts[3];
    const promoPriceCents =
      promoRaw && promoRaw.length > 0 ? Number.parseInt(promoRaw, 10) : undefined;
    const promoEndsAt = parts[4] && parts[4].length > 0 ? parts[4] : undefined;
    const source: PriceSource = 'csv_import';

    quotes.push({
      productId,
      store: storeRaw as StoreId,
      priceCents,
      promoPriceCents:
        promoPriceCents !== undefined && Number.isFinite(promoPriceCents)
          ? promoPriceCents
          : undefined,
      promoEndsAt,
      source,
      observedAt,
    });
  }

  return quotes;
}
