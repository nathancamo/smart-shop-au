export type StoreId = 'woolworths' | 'coles' | 'aldi' | 'chemist_warehouse';

export type UnitKind = 'g' | 'ml' | 'sheet' | 'wash' | 'serve' | 'unit';

export type NormalizedUnitLabel = '$/100g' | '$/100mL' | '$/sheet' | '$/wash' | '$/serve' | '$/unit';

export type PriceSource =
  | 'local_seed'
  | 'public_catalogue'
  | 'csv_import'
  | 'manual_override';

export interface ProductRecord {
  id: string;
  name: string;
  category:
    | 'protein'
    | 'produce'
    | 'pantry'
    | 'dairy'
    | 'pet'
    | 'household'
    | 'vitamin'
    | 'hydration';
  unitKind: UnitKind;
  packSize: number;
  bariatricFriendly: boolean;
  lowAppetiteFriendly: boolean;
  lowSugar: boolean;
  nonNegotiable: boolean;
}

export interface StorePriceQuote {
  productId: string;
  store: StoreId;
  priceCents: number;
  promoPriceCents?: number;
  promoEndsAt?: string;
  source: PriceSource;
  observedAt: string;
}

export interface NormalizedUnitPrice {
  effectivePriceCents: number;
  normalizedCents: number;
  unitLabel: NormalizedUnitLabel;
}

export interface PriceProviderResult {
  quotes: StorePriceQuote[];
  providerName: string;
  status: 'ok' | 'rate_limited_fallback' | 'blocked_fallback';
  message?: string;
}

export interface PriceProvider {
  readonly name: string;
  fetchQuotes(productIds: readonly string[]): Promise<PriceProviderResult>;
}
