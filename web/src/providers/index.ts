import type { PriceProvider, StorePriceQuote } from './types.ts';

export * from './types.ts';
export * from './unit-normalizer.ts';
export * from './local-price-book.ts';
export * from './public-catalogue-adapter.ts';
export * from './csv-import-adapter.ts';

/**
 * Resolves quotes across an ordered provider chain (Manual/Local -> Public Catalogue)
 * keeping the most authoritative/freshest quote per (productId, store).
 */
export async function resolveBestQuotes(
  productIds: readonly string[],
  providers: readonly PriceProvider[],
): Promise<{ quotes: StorePriceQuote[]; warnings: string[] }> {
  const merged = new Map<string, StorePriceQuote>();
  const warnings: string[] = [];

  for (const provider of providers) {
    const result = await provider.fetchQuotes(productIds);
    if (result.status !== 'ok' && result.message) {
      warnings.push(result.message);
    }
    for (const quote of result.quotes) {
      const key = `${quote.productId}::${quote.store}`;
      const existing = merged.get(key);
      // Why: Manual overrides and CSV imports always take precedence over seeded or scraped prices.
      if (
        !existing ||
        quote.source === 'manual_override' ||
        (existing.source === 'local_seed' && quote.source === 'public_catalogue')
      ) {
        merged.set(key, quote);
      }
    }
  }

  return {
    quotes: Array.from(merged.values()),
    warnings,
  };
}
