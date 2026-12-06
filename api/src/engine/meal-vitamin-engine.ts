export interface MealTemplate {
  id: string;
  name: string;
  prepMinutes: number;
  proteinGramsPerServe: number;
  sugarGramsPerServe: number;
  bariatricSafe: boolean;
  lowAppetiteSafe: boolean;
  antiTakeawayBackup: boolean;
  ingredientProductIds: readonly string[];
  estimatedCostPerServeCents: number;
}

export interface SupplementItem {
  id: string;
  name: string;
  packPriceCents: number;
  packSource: 'chemist_warehouse_half_price' | 'supermarket_own_brand';
  servesPerPack: number;
  servesPerFortnight: number;
  separationNote?: string;
}

export const POST_RYGB_2YR_SURVEILLANCE_NOTE =
  '2+ years post-gastric bypass (RYGB): annual fasting blood panel recommended (FBC, iron studies, B12, folate, Vitamin D, calcium, PTH, electrolytes) + 30-minute fluid separation around meals.';

export const MEDICAL_BOUNDARY_DISCLAIMER =
  'Nutrition & cost tracker only — does not prescribe medical dosages. Confirm all post-bariatric and recovery vitamin/supplement choices and blood-test schedules with your GP, Accredited Practising Dietitian (APD), or AOD clinician. In an emergency, call 000.';

export function filterMeals(
  meals: readonly MealTemplate[],
  options: { bariatricOnly?: boolean; lowAppetiteOnly?: boolean; maxPrepMinutes?: number },
): MealTemplate[] {
  return meals.filter((m) => {
    if (options.bariatricOnly && !m.bariatricSafe) return false;
    if (options.lowAppetiteOnly && !m.lowAppetiteSafe) return false;
    if (options.maxPrepMinutes !== undefined && m.prepMinutes > options.maxPrepMinutes) {
      return false;
    }
    return true;
  });
}

export function calculateSupplementFortnightlyCostCents(items: readonly SupplementItem[]): number {
  let total = 0;
  for (const item of items) {
    if (item.servesPerPack <= 0) continue;
    const perServe = item.packPriceCents / item.servesPerPack;
    total += Math.round(perServe * item.servesPerFortnight);
  }
  return total;
}

/**
 * Checks whether Calcium Citrate and Iron are both active and returns the mandatory >= 2-hour separation reminder.
 */
export function getSupplementInteractionWarnings(items: readonly SupplementItem[]): string[] {
  const names = items.map((i) => i.name.toLowerCase());
  const hasIron = names.some((n) => n.includes('iron'));
  const hasCalcium = names.some((n) => n.includes('calcium'));
  const warnings: string[] = [];

  if (hasIron && hasCalcium) {
    warnings.push(
      'Take Iron and Calcium Citrate at least 2 hours apart — calcium inhibits iron absorption.',
    );
  }
  return warnings;
}
