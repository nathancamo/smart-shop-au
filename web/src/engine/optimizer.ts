import type { ProductRecord, StoreId, StorePriceQuote } from '../providers/types.ts';

export type DeliveryChannelId =
  | 'woolworths_instore'
  | 'woolworths_click_collect'
  | 'woolworths_midweek_delivery'
  | 'woolworths_standard_delivery'
  | 'coles_instore'
  | 'coles_click_collect'
  | 'coles_standard_delivery'
  | 'aldi_instore'
  | 'aldi_doordash'
  | 'coles_ubereats'
  | 'woolworths_milkrun';

export interface DeliverySchedule {
  id: DeliveryChannelId;
  store: StoreId;
  label: string;
  isThirdParty: boolean;
  /** Percentage markup applied to item prices (e.g. 0.13 for 13% Uber Eats/DoorDash Coles markup). */
  itemMarkupRate: number;
  /** Percentage service fee applied on marked-up subtotal. */
  serviceFeeRate: number;
  serviceFeeCapCents: number;
  baseDeliveryFeeCents: number;
  bagFeeCents: number;
  minSpendCents: number;
  freeDeliveryThresholdCents?: number;
  belowMinPenaltyNote?: string;
}

export interface BasketItem {
  product: ProductRecord;
  quantity: number;
}

export interface ChannelCostBreakdown {
  channelId: DeliveryChannelId;
  label: string;
  store: StoreId;
  isThirdParty: boolean;
  itemSubtotalCents: number;
  markupCents: number;
  serviceFeeCents: number;
  deliveryFeeCents: number;
  bagFeeCents: number;
  totalLandedCents: number;
  meetsMinSpend: boolean;
  minSpendShortfallCents: number;
  missingProductIds: string[];
}

export interface SplitStorePlan {
  stores: StoreId[];
  itemAssignments: Array<{ productId: string; store: StoreId; lineCents: number }>;
  totalLandedCents: number;
  savingsVsBestSingleStoreCents: number;
}

export interface SwapSuggestion {
  fromProductId: string;
  fromName: string;
  toProductId: string;
  toName: string;
  savingsCents: number;
  reason: string;
}

export interface OptimizationResult {
  cheapestSingleStore: ChannelCostBreakdown;
  cheapestSplitStore: SplitStorePlan;
  splitWorthIt: boolean;
  allChannelComparisons: ChannelCostBreakdown[];
  swapsToHitTarget: SwapSuggestion[];
  swapsToHitCeiling: SwapSuggestion[];
  warnings: string[];
}

/**
 * AU supermarket & third-party delivery fee schedules (verified 2026-12-07).
 */
export const DEFAULT_DELIVERY_SCHEDULES: readonly DeliverySchedule[] = [
  {
    id: 'aldi_instore',
    store: 'aldi',
    label: 'ALDI In-Store (BYO Bags)',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 0,
    bagFeeCents: 0,
    minSpendCents: 0,
  },
  {
    id: 'woolworths_instore',
    store: 'woolworths',
    label: 'Woolworths In-Store',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 0,
    bagFeeCents: 0,
    minSpendCents: 0,
  },
  {
    id: 'coles_instore',
    store: 'coles',
    label: 'Coles In-Store',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 0,
    bagFeeCents: 0,
    minSpendCents: 0,
  },
  {
    id: 'woolworths_click_collect',
    store: 'woolworths',
    label: 'Woolworths Click & Collect ($50 min)',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 0,
    bagFeeCents: 200,
    minSpendCents: 5000,
  },
  {
    id: 'coles_click_collect',
    store: 'coles',
    label: 'Coles Click & Collect ($50 min)',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 0,
    bagFeeCents: 200,
    minSpendCents: 5000,
  },
  {
    id: 'woolworths_midweek_delivery',
    store: 'woolworths',
    label: 'Woolworths Midweek Saver Delivery (Tue-Thu)',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 200,
    bagFeeCents: 200,
    minSpendCents: 5000,
  },
  {
    id: 'woolworths_standard_delivery',
    store: 'woolworths',
    label: 'Woolworths Standard Delivery',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 1500,
    bagFeeCents: 200,
    minSpendCents: 5000,
  },
  {
    id: 'coles_standard_delivery',
    store: 'coles',
    label: 'Coles Standard Delivery (free >=$250)',
    isThirdParty: false,
    itemMarkupRate: 0,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 1200,
    bagFeeCents: 200,
    minSpendCents: 5000,
    freeDeliveryThresholdCents: 25000,
  },
  {
    id: 'woolworths_milkrun',
    store: 'woolworths',
    label: 'MILKRUN (Woolworths Express)',
    isThirdParty: true,
    itemMarkupRate: 0.08,
    serviceFeeRate: 0,
    serviceFeeCapCents: 0,
    baseDeliveryFeeCents: 599,
    bagFeeCents: 0,
    minSpendCents: 0,
  },
  {
    id: 'aldi_doordash',
    store: 'aldi',
    label: 'ALDI via DoorDash (~7% markup + fees)',
    isThirdParty: true,
    itemMarkupRate: 0.07,
    serviceFeeRate: 0.08,
    serviceFeeCapCents: 800,
    baseDeliveryFeeCents: 699,
    bagFeeCents: 0,
    minSpendCents: 3000,
  },
  {
    id: 'coles_ubereats',
    store: 'coles',
    label: 'Coles via Uber Eats (~13% markup + fees)',
    isThirdParty: true,
    itemMarkupRate: 0.13,
    serviceFeeRate: 0.1,
    serviceFeeCapCents: 1000,
    baseDeliveryFeeCents: 799,
    bagFeeCents: 0,
    minSpendCents: 2500,
  },
];

function effectiveQuoteCents(quote: StorePriceQuote): number {
  if (
    quote.promoPriceCents !== undefined &&
    quote.promoPriceCents > 0 &&
    quote.promoPriceCents < quote.priceCents
  ) {
    return quote.promoPriceCents;
  }
  return quote.priceCents;
}

function buildQuoteLookup(quotes: readonly StorePriceQuote[]): Map<string, StorePriceQuote> {
  const map = new Map<string, StorePriceQuote>();
  for (const q of quotes) {
    map.set(`${q.productId}::${q.store}`, q);
  }
  return map;
}

/**
 * Computes exact landed cost for a basket on a single delivery/pickup channel.
 * Falls back to cheapest available quote across stores if a store lacks an exact item quote,
 * while recording missingProductIds for transparency.
 */
export function calculateLandedCost(
  basket: readonly BasketItem[],
  quotes: readonly StorePriceQuote[],
  schedule: DeliverySchedule,
): ChannelCostBreakdown {
  const lookup = buildQuoteLookup(quotes);
  let itemSubtotalCents = 0;
  const missingProductIds: string[] = [];

  for (const item of basket) {
    const storeQuote = lookup.get(`${item.product.id}::${schedule.store}`);
    if (storeQuote) {
      itemSubtotalCents += effectiveQuoteCents(storeQuote) * item.quantity;
    } else {
      missingProductIds.push(item.product.id);
      const fallback = quotes
        .filter((q) => q.productId === item.product.id)
        .sort((a, b) => effectiveQuoteCents(a) - effectiveQuoteCents(b))[0];
      if (fallback) {
        itemSubtotalCents += effectiveQuoteCents(fallback) * item.quantity;
      }
    }
  }

  const markupCents = Math.round(itemSubtotalCents * schedule.itemMarkupRate);
  const markedUpSubtotal = itemSubtotalCents + markupCents;
  const rawServiceFee = Math.round(markedUpSubtotal * schedule.serviceFeeRate);
  const serviceFeeCents =
    schedule.serviceFeeCapCents > 0
      ? Math.min(rawServiceFee, schedule.serviceFeeCapCents)
      : rawServiceFee;

  const freeThreshold = schedule.freeDeliveryThresholdCents;
  const deliveryFeeCents =
    freeThreshold !== undefined && itemSubtotalCents >= freeThreshold
      ? 0
      : schedule.baseDeliveryFeeCents;

  const totalLandedCents =
    markedUpSubtotal + serviceFeeCents + deliveryFeeCents + schedule.bagFeeCents;
  const meetsMinSpend = itemSubtotalCents >= schedule.minSpendCents;
  const minSpendShortfallCents = meetsMinSpend ? 0 : schedule.minSpendCents - itemSubtotalCents;

  return {
    channelId: schedule.id,
    label: schedule.label,
    store: schedule.store,
    isThirdParty: schedule.isThirdParty,
    itemSubtotalCents,
    markupCents,
    serviceFeeCents,
    deliveryFeeCents,
    bagFeeCents: schedule.bagFeeCents,
    totalLandedCents,
    meetsMinSpend,
    minSpendShortfallCents,
    missingProductIds,
  };
}

function computeSplitStorePlan(
  basket: readonly BasketItem[],
  quotes: readonly StorePriceQuote[],
  bestSingleStoreCents: number,
  splitTravelPenaltyCents = 400,
): { plan: SplitStorePlan; worthIt: boolean } {
  const assignments: Array<{ productId: string; store: StoreId; lineCents: number }> = [];
  const usedStores = new Set<StoreId>();
  let itemTotal = 0;

  for (const item of basket) {
    const candidates = quotes
      .filter((q) => q.productId === item.product.id && q.store !== 'chemist_warehouse')
      .sort((a, b) => effectiveQuoteCents(a) - effectiveQuoteCents(b));
    const best = candidates[0];
    if (best) {
      const lineCents = effectiveQuoteCents(best) * item.quantity;
      assignments.push({ productId: item.product.id, store: best.store, lineCents });
      usedStores.add(best.store);
      itemTotal += lineCents;
    }
  }

  // Why: Splitting across multiple physical stores costs extra time/transit; require >= $4.00 savings to recommend.
  const stores = Array.from(usedStores);
  const totalLandedCents = itemTotal;
  const savingsVsBestSingleStoreCents = bestSingleStoreCents - totalLandedCents;
  const worthIt = stores.length > 1 && savingsVsBestSingleStoreCents >= splitTravelPenaltyCents;

  return {
    plan: {
      stores,
      itemAssignments: assignments,
      totalLandedCents,
      savingsVsBestSingleStoreCents,
    },
    worthIt,
  };
}

/**
 * Generates deterministic swap suggestions to bring a basket under budget,
 * never touching non-negotiable 2-cat essentials.
 */
export function buildSwapSuggestions(
  basket: readonly BasketItem[],
  quotes: readonly StorePriceQuote[],
  store: StoreId,
  excessCents: number,
  availableSwaps: ReadonlyArray<{
    fromProductId: string;
    toProduct: ProductRecord;
    reason: string;
  }>,
): SwapSuggestion[] {
  if (excessCents <= 0) return [];
  const lookup = buildQuoteLookup(quotes);
  const suggestions: SwapSuggestion[] = [];
  let remainingExcess = excessCents;

  for (const item of basket) {
    if (remainingExcess <= 0) break;
    if (item.product.nonNegotiable) continue;

    const swap = availableSwaps.find((s) => s.fromProductId === item.product.id);
    if (!swap) continue;

    const fromQuote = lookup.get(`${item.product.id}::${store}`);
    const toQuote = lookup.get(`${swap.toProduct.id}::${store}`);
    if (!fromQuote || !toQuote) continue;

    const savingsCents =
      (effectiveQuoteCents(fromQuote) - effectiveQuoteCents(toQuote)) * item.quantity;
    if (savingsCents <= 0) continue;

    suggestions.push({
      fromProductId: item.product.id,
      fromName: item.product.name,
      toProductId: swap.toProduct.id,
      toName: swap.toProduct.name,
      savingsCents,
      reason: swap.reason,
    });
    remainingExcess -= savingsCents;
  }

  return suggestions;
}

export function optimizeBasket(
  basket: readonly BasketItem[],
  quotes: readonly StorePriceQuote[],
  schedules: readonly DeliverySchedule[] = DEFAULT_DELIVERY_SCHEDULES,
  budgetTargetCents = 10000,
  budgetCeilingCents = 15000,
  availableSwaps: ReadonlyArray<{
    fromProductId: string;
    toProduct: ProductRecord;
    reason: string;
  }> = [],
): OptimizationResult {
  const comparisons = schedules
    .map((s) => calculateLandedCost(basket, quotes, s))
    .sort((a, b) => a.totalLandedCents - b.totalLandedCents);

  const cheapestSingleStore = comparisons[0];
  if (!cheapestSingleStore) {
    throw new Error('At least one delivery schedule is required');
  }

  const { plan: cheapestSplitStore, worthIt: splitWorthIt } = computeSplitStorePlan(
    basket,
    quotes,
    cheapestSingleStore.totalLandedCents,
  );

  const targetExcess = cheapestSingleStore.totalLandedCents - budgetTargetCents;
  const ceilingExcess = cheapestSingleStore.totalLandedCents - budgetCeilingCents;

  const swapsToHitTarget = buildSwapSuggestions(
    basket,
    quotes,
    cheapestSingleStore.store,
    targetExcess,
    availableSwaps,
  );
  const swapsToHitCeiling = buildSwapSuggestions(
    basket,
    quotes,
    cheapestSingleStore.store,
    ceilingExcess,
    availableSwaps,
  );

  const warnings: string[] = [];
  if (cheapestSingleStore.totalLandedCents > budgetCeilingCents) {
    warnings.push(
      `Cheapest single-store total ($${(cheapestSingleStore.totalLandedCents / 100).toFixed(2)}) exceeds $${(budgetCeilingCents / 100).toFixed(2)} hard ceiling.`,
    );
  }
  const worstThirdParty = comparisons.find((c) => c.isThirdParty);
  if (worstThirdParty) {
    const penalty = worstThirdParty.totalLandedCents - cheapestSingleStore.totalLandedCents;
    if (penalty > 0) {
      warnings.push(
        `Third-party delivery (${worstThirdParty.label}) adds +$${(penalty / 100).toFixed(2)} in markups & fees vs ${cheapestSingleStore.label}.`,
      );
    }
  }

  return {
    cheapestSingleStore,
    cheapestSplitStore,
    splitWorthIt,
    allChannelComparisons: comparisons,
    swapsToHitTarget,
    swapsToHitCeiling,
    warnings,
  };
}
