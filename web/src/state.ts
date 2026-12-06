import type { EssentialCadenceItem } from './engine/essentials-cadence.ts';
import type { BasketItem } from './engine/optimizer.ts';
import {
  SAMPLE_100_BASKET,
  SAMPLE_150_BASKET,
  SAMPLE_ESSENTIALS_CADENCE,
  SAMPLE_PRODUCTS,
  SAMPLE_STORE_QUOTES,
} from './engine/sample-fortnight-data.ts';
import type { ProductRecord, StoreId, StorePriceQuote } from './providers/types.ts';

export interface ShopRecord {
  date: string;
  totalCents: number;
  itemCount: number;
}

export interface AppState {
  version: 1;
  list: Array<{ productId: string; quantity: number }>;
  checked: string[];
  customProducts: ProductRecord[];
  quotes: StorePriceQuote[];
  essentials: EssentialCadenceItem[];
  targetCents: number;
  ceilingCents: number;
  history: ShopRecord[];
  theme: 'system' | 'light' | 'dark';
}

const STORAGE_KEY = 'smartshop-au:v1';

export const STORE_NAMES: Record<StoreId, string> = {
  aldi: 'ALDI',
  woolworths: 'Woolworths',
  coles: 'Coles',
  chemist_warehouse: 'Chemist Warehouse',
};

export function todayIso(now = new Date()): string {
  // Local calendar date: toISOString() would give yesterday for Australian mornings.
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const toList = (basket: readonly BasketItem[]) =>
  basket.map((i) => ({ productId: i.product.id, quantity: i.quantity }));

export function defaultState(today: string): AppState {
  return {
    version: 1,
    list: toList(SAMPLE_100_BASKET),
    checked: [],
    customProducts: [],
    quotes: [...SAMPLE_STORE_QUOTES],
    essentials: SAMPLE_ESSENTIALS_CADENCE.map((e) => ({
      ...e,
      lastBoughtAt: e.lastBoughtAt || today,
    })),
    targetCents: 10000,
    ceilingCents: 15000,
    history: [],
    theme: 'system',
  };
}

export function allProducts(s: AppState): ProductRecord[] {
  return [...SAMPLE_PRODUCTS, ...s.customProducts];
}

export function basketOf(s: AppState): BasketItem[] {
  const byId = new Map(allProducts(s).map((p) => [p.id, p]));
  return s.list.flatMap((l) => {
    const product = byId.get(l.productId);
    return product ? [{ product, quantity: l.quantity }] : [];
  });
}

export function loadPlan(s: AppState, tier: '100' | '150'): AppState {
  return {
    ...s,
    list: toList(tier === '150' ? SAMPLE_150_BASKET : SAMPLE_100_BASKET),
    checked: [],
  };
}

const isLocked = (s: AppState, id: string) =>
  allProducts(s).some((p) => p.id === id && p.nonNegotiable);

export function setQuantity(s: AppState, productId: string, quantity: number): AppState {
  const q = Math.min(99, Math.max(isLocked(s, productId) ? 1 : 0, Math.round(quantity)));
  if (q === 0) {
    return {
      ...s,
      list: s.list.filter((l) => l.productId !== productId),
      checked: s.checked.filter((c) => c !== productId),
    };
  }
  return { ...s, list: s.list.map((l) => (l.productId === productId ? { ...l, quantity: q } : l)) };
}

export function addToList(s: AppState, productId: string): AppState {
  const found = s.list.find((l) => l.productId === productId);
  if (found) return setQuantity(s, productId, found.quantity + 1);
  return { ...s, list: [...s.list, { productId, quantity: 1 }] };
}

/** Adds only what is not on the list yet, so adding two meals never doubles a pack. */
export function addMissing(s: AppState, productIds: readonly string[]): AppState {
  return productIds.reduce(
    (acc, id) => (acc.list.some((l) => l.productId === id) ? acc : addToList(acc, id)),
    s,
  );
}

export function toggleChecked(s: AppState, productId: string): AppState {
  const checked = s.checked.includes(productId)
    ? s.checked.filter((c) => c !== productId)
    : [...s.checked, productId];
  return { ...s, checked };
}

export function upsertQuotes(s: AppState, incoming: readonly StorePriceQuote[]): AppState {
  const key = (q: StorePriceQuote) => `${q.productId}::${q.store}`;
  const merged = new Map(s.quotes.map((q) => [key(q), q]));
  for (const q of incoming) merged.set(key(q), q);
  return { ...s, quotes: [...merged.values()] };
}

export function setPrice(
  s: AppState,
  productId: string,
  store: StoreId,
  priceCents: number,
  observedAt = todayIso(),
): AppState {
  return upsertQuotes(s, [{ productId, store, priceCents, source: 'manual_override', observedAt }]);
}

export function addCustomProduct(
  s: AppState,
  name: string,
  store: StoreId,
  priceCents: number,
): AppState {
  const id = `custom-${Date.now().toString(36)}-${s.customProducts.length}`;
  const product: ProductRecord = {
    id,
    name,
    category: 'pantry',
    unitKind: 'unit',
    packSize: 1,
    bariatricFriendly: false,
    lowAppetiteFriendly: false,
    lowSugar: false,
    nonNegotiable: false,
  };
  const withProduct = { ...s, customProducts: [...s.customProducts, product] };
  return addToList(setPrice(withProduct, id, store, priceCents), id);
}

export function markBought(s: AppState, productIds: readonly string[], date: string): AppState {
  return {
    ...s,
    essentials: s.essentials.map((e) =>
      productIds.includes(e.productId)
        ? { ...e, lastBoughtAt: date, estimatedRemainingPct: 100 }
        : e,
    ),
  };
}

export function finishShop(s: AppState, date: string, totalCents: number): AppState {
  const record = { date, totalCents, itemCount: s.checked.length };
  return {
    ...markBought(s, s.checked, date),
    checked: [],
    history: [record, ...s.history].slice(0, 26),
  };
}

export function parseBackup(text: string): AppState | null {
  try {
    const d = JSON.parse(text) as Partial<AppState> | null;
    const arrays = [d?.list, d?.checked, d?.customProducts, d?.quotes, d?.essentials, d?.history];
    if (d?.version !== 1 || !arrays.every(Array.isArray)) return null;
    if (!Number.isFinite(d.targetCents) || !Number.isFinite(d.ceilingCents)) return null;
    return d as AppState;
  } catch {
    return null;
  }
}

export function loadState(): AppState {
  const saved = localStorage.getItem(STORAGE_KEY);
  return (saved && parseBackup(saved)) || defaultState(todayIso());
}

export function saveState(s: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}
