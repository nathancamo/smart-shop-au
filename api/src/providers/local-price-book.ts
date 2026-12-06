import type { PriceProvider, PriceProviderResult, StorePriceQuote } from './types.ts';

/**
 * Local in-memory / SQLite-backed price book seeded with realistic AU baseline prices (Dec 2026).
 * Guarantees 100% offline Day-1 reliability with zero external network dependency.
 */
export class LocalPriceBookProvider implements PriceProvider {
  readonly name = 'local-price-book';
  private readonly quotesByProduct = new Map<string, StorePriceQuote[]>();

  constructor(initialQuotes: readonly StorePriceQuote[]) {
    for (const quote of initialQuotes) {
      this.upsertQuote(quote);
    }
  }

  upsertQuote(quote: StorePriceQuote): void {
    const existing = this.quotesByProduct.get(quote.productId) ?? [];
    const filtered = existing.filter((q) => q.store !== quote.store);
    filtered.push(quote);
    this.quotesByProduct.set(quote.productId, filtered);
  }

  async fetchQuotes(productIds: readonly string[]): Promise<PriceProviderResult> {
    const quotes: StorePriceQuote[] = [];
    for (const id of productIds) {
      const found = this.quotesByProduct.get(id);
      if (found) {
        quotes.push(...found);
      }
    }
    return {
      quotes,
      providerName: this.name,
      status: 'ok',
    };
  }
}
