import type { ProductRecord, StoreId, StorePriceQuote } from '../providers/types.ts';

/** Stores covered by Temp Shop. */
export type TempStore = Extract<StoreId, 'coles' | 'woolworths' | 'aldi'>;
export type DeliveryApp = 'doordash' | 'ubereats';
export type OfferKey = `${TempStore}:${DeliveryApp}`;

export const TEMP_STORES: readonly TempStore[] = ['coles', 'woolworths', 'aldi'];
export const DELIVERY_APPS: readonly DeliveryApp[] = ['doordash', 'ubereats'];
export const APP_NAMES: Record<DeliveryApp, string> = {
  doordash: 'DoorDash',
  ubereats: 'Uber Eats',
};

export const offerKey = (store: TempStore, app: DeliveryApp): OfferKey => `${store}:${app}`;

export interface AppFees {
  /** Markup on in-store prices, used only to estimate a price nobody has typed in. */
  markupRate: number;
  serviceFeeRate: number;
  serviceFeeCapCents: number;
  deliveryFeeCents: number;
  minSpendCents: number;
}

/** Starting points matching the app's existing delivery schedules; editable in the view. */
export const DEFAULT_APP_FEES: Record<DeliveryApp, AppFees> = {
  doordash: {
    markupRate: 0.07,
    serviceFeeRate: 0.08,
    serviceFeeCapCents: 800,
    deliveryFeeCents: 699,
    minSpendCents: 3000,
  },
  ubereats: {
    markupRate: 0.13,
    serviceFeeRate: 0.1,
    serviceFeeCapCents: 1000,
    deliveryFeeCents: 799,
    minSpendCents: 2500,
  },
};

export interface ParsedLine {
  raw: string;
  name: string;
  quantity: number;
}

export interface TempItem extends ParsedLine {
  id: string;
  /** Catalogue product used for estimates; null when nothing matched. */
  productId: string | null;
  /** Unit prices (cents) the user typed in from DoorDash / Uber Eats. */
  prices: Partial<Record<OfferKey, number>>;
}

const clampQty = (n: number) => Math.min(99, Math.max(1, Math.round(n)));

export function parseShoppingList(text: string): ParsedLine[] {
  let lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 1 && /[,;]/.test(lines[0]!) && !/,\s*\d+$/.test(lines[0]!)) {
    lines = lines[0]!
      .split(/[,;]/)
      .map((l) => l.trim())
      .filter(Boolean);
  }
  if (lines[0] && /^(item|name|product)s?\s*,\s*(qty|quantity)/i.test(lines[0])) lines.shift();

  const out: ParsedLine[] = [];
  for (const raw of lines) {
    let s = raw.replace(/^(?:[-*•–]|\[[ xX]?\]|\d+[.)])\s+/, '').trim();
    let quantity = 1;
    let m: RegExpMatchArray | null;
    if ((m = s.match(/^(\d{1,2})\s*[x×]\s+(.+)$/i))) {
      quantity = Number(m[1]);
      s = m[2]!;
    } else if ((m = s.match(/^(.+?)\s+[x×]\s*(\d{1,2})$/i))) {
      s = m[1]!;
      quantity = Number(m[2]);
    } else if ((m = s.match(/^(.+?)\s*,\s*(\d{1,2})$/))) {
      s = m[1]!;
      quantity = Number(m[2]);
    } else if ((m = s.match(/^(\d{1,2})\s+(.+)$/)) && Number(m[1]) <= 20) {
      quantity = Number(m[1]);
      s = m[2]!;
    }
    s = s.trim();
    if (!/[a-z0-9]/i.test(s)) continue;
    out.push({ raw, name: s, quantity: clampQty(quantity) });
  }
  return out;
}

const STOPWORDS = new Set(['of', 'the', 'a', 'an', 'and', 'pack', 'pk', 'x', 'for', 'some']);
const SIZE_TOKEN = /^\d+(\.\d+)?(l|ml|g|kg|pk|pack|x\d+)?$/;
/** Everyday wording → catalogue wording. Any listed alternative counts as a match. */
const SYNONYMS: Record<string, string[]> = {
  tp: ['toilet', 'paper'],
  loo: ['toilet'],
  yogurt: ['yoghurt'],
  chook: ['chicken'],
  pasta: ['spaghetti', 'penne'],
  porridge: ['oat'],
  oats: ['oat'],
  dishwash: ['dishwashing'],
  detergent: ['dishwashing', 'laundry'],
  veg: ['vegetable'],
  veggies: ['vegetable'],
  mince: ['mince'],
  tinned: ['tinned'],
  canned: ['tinned'],
  kitty: ['cat'],
};

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((t) =>
      t.length > 3 && t.endsWith('ies')
        ? `${t.slice(0, -3)}y`
        : t.length > 3 && t.endsWith('s')
          ? t.slice(0, -1)
          : t,
    );
}

export function matchProduct(
  name: string,
  products: readonly ProductRecord[],
): ProductRecord | null {
  const all = tokens(name).filter((t) => !STOPWORDS.has(t));
  const words = all.filter((t) => !SIZE_TOKEN.test(t));
  const sizes = all.filter((t) => SIZE_TOKEN.test(t));
  if (words.length === 0) return null;

  let best: { product: ProductRecord; score: number; tie: number } | null = null;
  for (const product of products) {
    const pTokens = new Set(tokens(product.name));
    const matched = words.filter(
      (w) => pTokens.has(w) || (SYNONYMS[w] ?? []).some((a) => pTokens.has(a)),
    ).length;
    const score = matched / words.length;
    if (score < 0.6) continue;
    const sizeBonus = sizes.filter((s) => pTokens.has(s)).length;
    const tie = sizeBonus + matched / pTokens.size;
    if (!best || score > best.score || (score === best.score && tie > best.tie)) {
      best = { product, score, tie };
    }
  }
  return best?.product ?? null;
}

export interface PriceCell {
  cents: number | null;
  basis: 'entered' | 'estimate' | 'missing';
}

export interface OfferTotal {
  key: OfferKey;
  store: TempStore;
  app: DeliveryApp;
  pricedCount: number;
  missingCount: number;
  estimatedCount: number;
  itemsCents: number;
  serviceFeeCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  meetsMinSpend: boolean;
  shortfallCents: number;
}

export interface TempRow {
  item: TempItem;
  cells: Record<OfferKey, PriceCell>;
  cheapest: OfferKey | null;
}

export interface SplitGroup extends OfferTotal {
  itemIds: string[];
}

export interface TempShopResult {
  rows: TempRow[];
  /** All six store/app pairs, best first: fewest unpriced items, then meets minimum spend, then price. */
  offers: OfferTotal[];
  cheapestSingle: OfferTotal | null;
  split: { groups: SplitGroup[]; totalCents: number; missingCount: number } | null;
  splitSavesCents: number;
}

function effectiveCents(q: StorePriceQuote): number {
  return q.promoPriceCents ?? q.priceCents;
}

function offerTotal(
  key: OfferKey,
  lines: ReadonlyArray<{ cents: number | null; basis: PriceCell['basis']; quantity: number }>,
  fees: AppFees,
): OfferTotal {
  const [store, app] = key.split(':') as [TempStore, DeliveryApp];
  let itemsCents = 0;
  let pricedCount = 0;
  let estimatedCount = 0;
  for (const l of lines) {
    if (l.cents === null) continue;
    itemsCents += l.cents * l.quantity;
    pricedCount += 1;
    if (l.basis === 'estimate') estimatedCount += 1;
  }
  const rawService = Math.round(itemsCents * fees.serviceFeeRate);
  const serviceFeeCents =
    pricedCount === 0
      ? 0
      : fees.serviceFeeCapCents > 0
        ? Math.min(rawService, fees.serviceFeeCapCents)
        : rawService;
  const deliveryFeeCents = pricedCount === 0 ? 0 : fees.deliveryFeeCents;
  const meetsMinSpend = itemsCents >= fees.minSpendCents;
  return {
    key,
    store,
    app,
    pricedCount,
    missingCount: lines.length - pricedCount,
    estimatedCount,
    itemsCents,
    serviceFeeCents,
    deliveryFeeCents,
    totalCents: itemsCents + serviceFeeCents + deliveryFeeCents,
    meetsMinSpend,
    shortfallCents: meetsMinSpend ? 0 : fees.minSpendCents - itemsCents,
  };
}

export function analyseTempShop(
  items: readonly TempItem[],
  quotes: readonly StorePriceQuote[],
  fees: Record<DeliveryApp, AppFees>,
): TempShopResult {
  const inStore = new Map(quotes.map((q) => [`${q.productId}::${q.store}`, effectiveCents(q)]));
  const keys = TEMP_STORES.flatMap((s) => DELIVERY_APPS.map((a) => offerKey(s, a)));

  const rows: TempRow[] = items.map((item) => {
    const cells = {} as Record<OfferKey, PriceCell>;
    let cheapest: OfferKey | null = null;
    for (const key of keys) {
      const [store, app] = key.split(':') as [TempStore, DeliveryApp];
      const entered = item.prices[key];
      const base = item.productId ? inStore.get(`${item.productId}::${store}`) : undefined;
      cells[key] =
        entered !== undefined
          ? { cents: entered, basis: 'entered' }
          : base !== undefined
            ? { cents: Math.round(base * (1 + fees[app].markupRate)), basis: 'estimate' }
            : { cents: null, basis: 'missing' };
      const c = cells[key].cents;
      if (c !== null && (cheapest === null || c < cells[cheapest].cents!)) cheapest = key;
    }
    return { item, cells, cheapest };
  });

  const offers = keys
    .map((key) =>
      offerTotal(
        key,
        rows.map((r) => ({ ...r.cells[key], quantity: r.item.quantity })),
        fees[key.split(':')[1] as DeliveryApp],
      ),
    )
    .sort(
      (a, b) =>
        a.missingCount - b.missingCount ||
        Number(b.meetsMinSpend) - Number(a.meetsMinSpend) ||
        a.totalCents - b.totalCents,
    );
  const cheapestSingle = offers[0] && offers[0].pricedCount > 0 ? offers[0] : null;

  const byOffer = new Map<OfferKey, TempRow[]>();
  for (const r of rows)
    if (r.cheapest) byOffer.set(r.cheapest, [...(byOffer.get(r.cheapest) ?? []), r]);
  const groups: SplitGroup[] = [...byOffer.entries()].map(([key, rs]) => ({
    ...offerTotal(
      key,
      rs.map((r) => ({ ...r.cells[key], quantity: r.item.quantity })),
      fees[key.split(':')[1] as DeliveryApp],
    ),
    itemIds: rs.map((r) => r.item.id),
  }));
  const split = groups.length
    ? {
        groups: groups.sort((a, b) => b.totalCents - a.totalCents),
        totalCents: groups.reduce((n, g) => n + g.totalCents, 0),
        missingCount: rows.filter((r) => !r.cheapest).length,
      }
    : null;

  const splitSavesCents =
    cheapestSingle && split && split.missingCount <= cheapestSingle.missingCount
      ? Math.max(0, cheapestSingle.totalCents - split.totalCents)
      : 0;

  return { rows, offers, cheapestSingle, split, splitSavesCents };
}
