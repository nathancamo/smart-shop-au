import type { PriceProvider, PriceProviderResult, StoreId, StorePriceQuote } from './types.ts';

export interface PublicCatalogueEndpoint {
  store: StoreId;
  url: string;
  enabled: boolean;
}

/**
 * Polite, read-only public catalogue adapter.
 * Why: Never bypasses CAPTCHAs, Cloudflare/Akamai challenges, or logins; immediately backs off on 403/429
 * so the caller falls back cleanly to LocalPriceBookProvider.
 */
export class PublicCatalogueAdapter implements PriceProvider {
  readonly name = 'public-catalogue-adapter';
  private readonly endpoints: readonly PublicCatalogueEndpoint[];
  private readonly fetchImpl: typeof fetch;

  constructor(endpoints: readonly PublicCatalogueEndpoint[], fetchImpl: typeof fetch = fetch) {
    this.endpoints = endpoints;
    this.fetchImpl = fetchImpl;
  }

  async fetchQuotes(productIds: readonly string[]): Promise<PriceProviderResult> {
    const enabled = this.endpoints.filter((e) => e.enabled);
    if (enabled.length === 0) {
      return {
        quotes: [],
        providerName: this.name,
        status: 'ok',
        message: 'Public catalogue polling disabled; using local price book.',
      };
    }

    const quotes: StorePriceQuote[] = [];
    for (const endpoint of enabled) {
      try {
        const res = await this.fetchImpl(endpoint.url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'User-Agent': 'SmartShopAU/1.0 (local-personal-budget-helper)',
          },
          signal: AbortSignal.timeout(4000),
        });

        if (res.status === 403 || res.status === 429) {
          return {
            quotes,
            providerName: this.name,
            status: res.status === 429 ? 'rate_limited_fallback' : 'blocked_fallback',
            message: `${endpoint.store} returned HTTP ${res.status}; backed off respectfully to local cache.`,
          };
        }

        if (!res.ok) {
          continue;
        }

        const payload = (await res.json()) as unknown;
        if (Array.isArray(payload)) {
          for (const item of payload) {
            if (isValidQuote(item) && productIds.includes(item.productId)) {
              quotes.push({ ...item, source: 'public_catalogue' });
            }
          }
        }
      } catch {
        return {
          quotes,
          providerName: this.name,
          status: 'rate_limited_fallback',
          message: `Network timeout or offline for ${endpoint.store}; using local cache.`,
        };
      }
    }

    return { quotes, providerName: this.name, status: 'ok' };
  }
}

function isValidQuote(value: unknown): value is StorePriceQuote {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj['productId'] === 'string' &&
    typeof obj['store'] === 'string' &&
    typeof obj['priceCents'] === 'number' &&
    typeof obj['observedAt'] === 'string'
  );
}
