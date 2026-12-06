import type { ProductRecord, StorePriceQuote } from '../providers/types.ts';
import type { BasketItem } from './optimizer.ts';
import type { MealTemplate, SupplementItem } from './meal-vitamin-engine.ts';
import type { EssentialCadenceItem } from './essentials-cadence.ts';

const OBS = '2026-12-07';

export const SAMPLE_PRODUCTS: readonly ProductRecord[] = [
  { id: 'cat-food-wet-12pk', name: 'Wet Cat Food 12x85g', category: 'pet', unitKind: 'g', packSize: 1020, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: true },
  { id: 'cat-litter-10kg', name: 'Cat Litter 10kg', category: 'pet', unitKind: 'g', packSize: 10000, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: true },
  { id: 'cat-dry-2kg', name: 'Dry Cat Kibble 2kg', category: 'pet', unitKind: 'g', packSize: 2000, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: true },
  { id: 'tp-12pk', name: 'Toilet Paper 12-Pack (2160 sheets)', category: 'household', unitKind: 'sheet', packSize: 2160, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'dish-liquid-500ml', name: 'Dishwashing Liquid 500mL', category: 'household', unitKind: 'ml', packSize: 500, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'laundry-liquid-2l', name: 'Laundry Liquid 2L (40 washes)', category: 'household', unitKind: 'wash', packSize: 40, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'eggs-12pk', name: 'Free Range Eggs 12pk (700g)', category: 'protein', unitKind: 'g', packSize: 700, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'milk-full-2l', name: 'Full Cream Milk 2L', category: 'dairy', unitKind: 'ml', packSize: 2000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'greek-yoghurt-1kg', name: 'Natural Greek Yoghurt 1kg', category: 'dairy', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'cottage-cheese-500g', name: 'Cottage Cheese 500g', category: 'dairy', unitKind: 'g', packSize: 500, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'chicken-breast-1kg', name: 'Chicken Breast Fillets 1kg', category: 'protein', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'chicken-thigh-1kg', name: 'Chicken Drumsticks/Thigh 1kg', category: 'protein', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'beef-mince-1kg', name: 'Regular Beef Mince 1kg', category: 'protein', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'tuna-95g', name: 'Tinned Tuna in Springwater 95g', category: 'protein', unitKind: 'g', packSize: 95, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'tofu-450g', name: 'Firm Tofu 450g', category: 'protein', unitKind: 'g', packSize: 450, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'lentils-400g', name: 'Tinned Brown Lentils 400g', category: 'pantry', unitKind: 'g', packSize: 400, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'oats-1kg', name: 'Rolled Oats 1kg', category: 'pantry', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'rice-1kg', name: 'Long Grain White Rice 1kg', category: 'pantry', unitKind: 'g', packSize: 1000, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'pasta-500g', name: 'Spaghetti/Penne 500g', category: 'pantry', unitKind: 'g', packSize: 500, bariatricFriendly: false, lowAppetiteFriendly: false, lowSugar: true, nonNegotiable: false },
  { id: 'passata-700g', name: 'Tomato Passata 700g', category: 'pantry', unitKind: 'g', packSize: 700, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'frozen-veg-1kg', name: 'Frozen Mixed Vegetables 1kg', category: 'produce', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'onions-1kg', name: 'Brown Onions 1kg', category: 'produce', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'carrots-1kg', name: 'Carrots 1kg', category: 'produce', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'frozen-berries-500g', name: 'Frozen Mixed Berries 500g', category: 'produce', unitKind: 'g', packSize: 500, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'bananas-1kg', name: 'Bananas 1kg', category: 'produce', unitKind: 'g', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'stock-1l', name: 'Liquid Chicken/Veg Stock 1L', category: 'hydration', unitKind: 'ml', packSize: 1000, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
  { id: 'vitamin-fortnight-share', name: 'Bariatric & Recovery Vitamin Share (14d)', category: 'vitamin', unitKind: 'serve', packSize: 14, bariatricFriendly: true, lowAppetiteFriendly: true, lowSugar: true, nonNegotiable: false },
];

function productById(id: string): ProductRecord {
  const found = SAMPLE_PRODUCTS.find((p) => p.id === id);
  if (!found) throw new Error(`Missing sample product: ${id}`);
  return found;
}

export const SAMPLE_STORE_QUOTES: readonly StorePriceQuote[] = [
  // ALDI baseline
  { productId: 'cat-food-wet-12pk', store: 'aldi', priceCents: 550, source: 'local_seed', observedAt: OBS },
  { productId: 'cat-litter-10kg', store: 'aldi', priceCents: 499, source: 'local_seed', observedAt: OBS },
  { productId: 'cat-dry-2kg', store: 'aldi', priceCents: 549, source: 'local_seed', observedAt: OBS },
  { productId: 'tp-12pk', store: 'aldi', priceCents: 549, source: 'local_seed', observedAt: OBS },
  { productId: 'dish-liquid-500ml', store: 'aldi', priceCents: 169, source: 'local_seed', observedAt: OBS },
  { productId: 'laundry-liquid-2l', store: 'aldi', priceCents: 499, source: 'local_seed', observedAt: OBS },
  { productId: 'eggs-12pk', store: 'aldi', priceCents: 619, source: 'local_seed', observedAt: OBS },
  { productId: 'milk-full-2l', store: 'aldi', priceCents: 339, source: 'local_seed', observedAt: OBS },
  { productId: 'greek-yoghurt-1kg', store: 'aldi', priceCents: 429, source: 'local_seed', observedAt: OBS },
  { productId: 'cottage-cheese-500g', store: 'aldi', priceCents: 429, source: 'local_seed', observedAt: OBS },
  { productId: 'chicken-breast-1kg', store: 'aldi', priceCents: 899, source: 'local_seed', observedAt: OBS },
  { productId: 'chicken-thigh-1kg', store: 'aldi', priceCents: 699, source: 'local_seed', observedAt: OBS },
  { productId: 'beef-mince-1kg', store: 'aldi', priceCents: 1099, source: 'local_seed', observedAt: OBS },
  { productId: 'tuna-95g', store: 'aldi', priceCents: 110, source: 'local_seed', observedAt: OBS },
  { productId: 'tofu-450g', store: 'aldi', priceCents: 299, source: 'local_seed', observedAt: OBS },
  { productId: 'lentils-400g', store: 'aldi', priceCents: 95, source: 'local_seed', observedAt: OBS },
  { productId: 'oats-1kg', store: 'aldi', priceCents: 169, source: 'local_seed', observedAt: OBS },
  { productId: 'rice-1kg', store: 'aldi', priceCents: 180, source: 'local_seed', observedAt: OBS },
  { productId: 'pasta-500g', store: 'aldi', priceCents: 89, source: 'local_seed', observedAt: OBS },
  { productId: 'passata-700g', store: 'aldi', priceCents: 159, source: 'local_seed', observedAt: OBS },
  { productId: 'frozen-veg-1kg', store: 'aldi', priceCents: 249, source: 'local_seed', observedAt: OBS },
  { productId: 'onions-1kg', store: 'aldi', priceCents: 229, source: 'local_seed', observedAt: OBS },
  { productId: 'carrots-1kg', store: 'aldi', priceCents: 179, source: 'local_seed', observedAt: OBS },
  { productId: 'frozen-berries-500g', store: 'aldi', priceCents: 449, source: 'local_seed', observedAt: OBS },
  { productId: 'bananas-1kg', store: 'aldi', priceCents: 349, source: 'local_seed', observedAt: OBS },
  { productId: 'stock-1l', store: 'aldi', priceCents: 200, source: 'local_seed', observedAt: OBS },
  { productId: 'vitamin-fortnight-share', store: 'aldi', priceCents: 792, source: 'local_seed', observedAt: OBS },

  // Woolworths baseline (selected comparisons)
  { productId: 'cat-food-wet-12pk', store: 'woolworths', priceCents: 650, source: 'local_seed', observedAt: OBS },
  { productId: 'cat-litter-10kg', store: 'woolworths', priceCents: 600, source: 'local_seed', observedAt: OBS },
  { productId: 'cat-dry-2kg', store: 'woolworths', priceCents: 650, source: 'local_seed', observedAt: OBS },
  { productId: 'tp-12pk', store: 'woolworths', priceCents: 600, source: 'local_seed', observedAt: OBS },
  { productId: 'eggs-12pk', store: 'woolworths', priceCents: 650, source: 'local_seed', observedAt: OBS },
  { productId: 'milk-full-2l', store: 'woolworths', priceCents: 340, source: 'local_seed', observedAt: OBS },
  { productId: 'chicken-breast-1kg', store: 'woolworths', priceCents: 1000, source: 'local_seed', observedAt: OBS },
  { productId: 'beef-mince-1kg', store: 'woolworths', priceCents: 1200, source: 'local_seed', observedAt: OBS },
  { productId: 'pasta-500g', store: 'woolworths', priceCents: 90, source: 'local_seed', observedAt: OBS },
  { productId: 'rice-1kg', store: 'woolworths', priceCents: 210, source: 'local_seed', observedAt: OBS },

  // Coles baseline (selected comparisons)
  { productId: 'cat-food-wet-12pk', store: 'coles', priceCents: 650, source: 'local_seed', observedAt: OBS },
  { productId: 'eggs-12pk', store: 'coles', priceCents: 665, source: 'local_seed', observedAt: OBS },
  { productId: 'milk-full-2l', store: 'coles', priceCents: 340, source: 'local_seed', observedAt: OBS },
  { productId: 'chicken-breast-1kg', store: 'coles', priceCents: 1100, source: 'local_seed', observedAt: OBS },
  { productId: 'beef-mince-1kg', store: 'coles', priceCents: 1250, source: 'local_seed', observedAt: OBS },
  { productId: 'pasta-500g', store: 'coles', priceCents: 100, source: 'local_seed', observedAt: OBS },
];

/**
 * $100 Target Fortnight Basket = $99.60 (9960 cents) at ALDI In-Store.
 */
export const SAMPLE_100_BASKET: readonly BasketItem[] = [
  { product: productById('cat-food-wet-12pk'), quantity: 2 },
  { product: productById('cat-litter-10kg'), quantity: 1 },
  { product: productById('cat-dry-2kg'), quantity: 1 },
  { product: productById('tp-12pk'), quantity: 1 },
  { product: productById('dish-liquid-500ml'), quantity: 1 },
  { product: productById('eggs-12pk'), quantity: 2 },
  { product: productById('milk-full-2l'), quantity: 2 },
  { product: productById('greek-yoghurt-1kg'), quantity: 2 },
  { product: productById('chicken-breast-1kg'), quantity: 1 },
  { product: productById('beef-mince-1kg'), quantity: 1 },
  { product: productById('tuna-95g'), quantity: 4 },
  { product: productById('lentils-400g'), quantity: 4 },
  { product: productById('oats-1kg'), quantity: 1 },
  { product: productById('rice-1kg'), quantity: 1 },
  { product: productById('pasta-500g'), quantity: 2 },
  { product: productById('passata-700g'), quantity: 2 },
  { product: productById('frozen-veg-1kg'), quantity: 1 },
  { product: productById('onions-1kg'), quantity: 1 },
  { product: productById('carrots-1kg'), quantity: 1 },
];

/**
 * $150 Ceiling Fortnight Basket = $149.43 (14943 cents) at ALDI In-Store + Chemist Warehouse Vitamin Share.
 */
export const SAMPLE_150_BASKET: readonly BasketItem[] = [
  ...SAMPLE_100_BASKET.map((item) =>
    item.product.id === 'milk-full-2l' ? { ...item, quantity: 3 } : item,
  ),
  { product: productById('cottage-cheese-500g'), quantity: 2 },
  { product: productById('frozen-berries-500g'), quantity: 1 },
  { product: productById('bananas-1kg'), quantity: 1 },
  { product: productById('chicken-thigh-1kg'), quantity: 1 },
  { product: productById('tofu-450g'), quantity: 2 },
  { product: productById('stock-1l'), quantity: 2 },
  { product: productById('laundry-liquid-2l'), quantity: 1 },
  { product: productById('vitamin-fortnight-share'), quantity: 1 },
];

export const SAMPLE_SUPPLEMENTS: readonly SupplementItem[] = [
  { id: 'supp-b12', name: 'Vitamin B12 (Sublingual)', packPriceCents: 1200, packSource: 'chemist_warehouse_half_price', servesPerPack: 100, servesPerFortnight: 14 },
  { id: 'supp-iron', name: 'Iron + Vitamin C', packPriceCents: 1100, packSource: 'chemist_warehouse_half_price', servesPerPack: 60, servesPerFortnight: 14, separationNote: 'Take >= 2h apart from Calcium Citrate' },
  { id: 'supp-calcium', name: 'Calcium Citrate + Vit D', packPriceCents: 1400, packSource: 'chemist_warehouse_half_price', servesPerPack: 90, servesPerFortnight: 28, separationNote: 'Split doses; >= 2h apart from Iron' },
  { id: 'supp-b1', name: 'Thiamine (Vitamin B1)', packPriceCents: 900, packSource: 'chemist_warehouse_half_price', servesPerPack: 100, servesPerFortnight: 14 },
  { id: 'supp-multi', name: 'Daily Multivitamin', packPriceCents: 1500, packSource: 'chemist_warehouse_half_price', servesPerPack: 90, servesPerFortnight: 14 },
  { id: 'supp-mag', name: 'Magnesium + Electrolytes', packPriceCents: 1000, packSource: 'chemist_warehouse_half_price', servesPerPack: 60, servesPerFortnight: 14 },
];

export const SAMPLE_MEALS: readonly MealTemplate[] = [
  {
    id: 'meal-scrambled-eggs-cottage',
    name: 'Soft Scrambled Eggs & Cottage Cheese (10-min)',
    prepMinutes: 8,
    proteinGramsPerServe: 26,
    sugarGramsPerServe: 2,
    bariatricSafe: true,
    lowAppetiteSafe: true,
    antiTakeawayBackup: true,
    ingredientProductIds: ['eggs-12pk', 'cottage-cheese-500g', 'milk-full-2l'],
    estimatedCostPerServeCents: 185,
  },
  {
    id: 'meal-yoghurt-berry-smoothie',
    name: 'Greek Yoghurt, Oat & Berry Recovery Smoothie (5-min)',
    prepMinutes: 5,
    proteinGramsPerServe: 22,
    sugarGramsPerServe: 8,
    bariatricSafe: true,
    lowAppetiteSafe: true,
    antiTakeawayBackup: true,
    ingredientProductIds: ['greek-yoghurt-1kg', 'milk-full-2l', 'oats-1kg', 'frozen-berries-500g', 'bananas-1kg'],
    estimatedCostPerServeCents: 165,
  },
  {
    id: 'meal-lentil-beef-bolognese',
    name: 'Slow-Simmered Beef & Lentil Ragu (High-Yield)',
    prepMinutes: 25,
    proteinGramsPerServe: 32,
    sugarGramsPerServe: 5,
    bariatricSafe: true,
    lowAppetiteSafe: false,
    antiTakeawayBackup: false,
    ingredientProductIds: ['beef-mince-1kg', 'lentils-400g', 'passata-700g', 'onions-1kg', 'carrots-1kg', 'pasta-500g'],
    estimatedCostPerServeCents: 210,
  },
  {
    id: 'meal-chicken-broth-soup',
    name: 'Gentle Chicken, Veg & Tofu Broth Soup',
    prepMinutes: 15,
    proteinGramsPerServe: 28,
    sugarGramsPerServe: 3,
    bariatricSafe: true,
    lowAppetiteSafe: true,
    antiTakeawayBackup: true,
    ingredientProductIds: ['chicken-thigh-1kg', 'tofu-450g', 'stock-1l', 'frozen-veg-1kg', 'carrots-1kg'],
    estimatedCostPerServeCents: 195,
  },
];

export const SAMPLE_ESSENTIALS_CADENCE: readonly EssentialCadenceItem[] = [
  { id: 'cad-cat-wet', productId: 'cat-food-wet-12pk', label: 'Wet Cat Food (2 cats)', cadenceDays: 14, lastBoughtAt: '2026-11-23', isPetEssential: true, estimatedRemainingPct: 15 },
  { id: 'cad-cat-litter', productId: 'cat-litter-10kg', label: 'Cat Litter 10kg', cadenceDays: 14, lastBoughtAt: '2026-11-23', isPetEssential: true, estimatedRemainingPct: 10 },
  { id: 'cad-tp', productId: 'tp-12pk', label: 'Toilet Paper 12pk', cadenceDays: 14, lastBoughtAt: '2026-11-24', isPetEssential: false, estimatedRemainingPct: 20 },
  { id: 'cad-dish', productId: 'dish-liquid-500ml', label: 'Dishwashing Liquid', cadenceDays: 28, lastBoughtAt: '2026-11-05', isPetEssential: false, estimatedRemainingPct: 15 },
];
