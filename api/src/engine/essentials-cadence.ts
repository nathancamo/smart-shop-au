export interface EssentialCadenceItem {
  id: string;
  productId: string;
  label: string;
  cadenceDays: number;
  lastBoughtAt: string; // YYYY-MM-DD
  isPetEssential: boolean;
  estimatedRemainingPct: number;
}

export interface CheckinPrompt {
  id: string;
  productId: string;
  promptText: string;
  daysSinceLastBought: number;
  cadenceDays: number;
  nonNegotiable: boolean;
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const fromMs = Date.parse(`${fromIso}T00:00:00Z`);
  const toMs = Date.parse(`${toIso}T00:00:00Z`);
  if (Number.isNaN(fromMs) || Number.isNaN(toMs)) {
    throw new Error(`Invalid ISO date: ${fromIso} / ${toIso}`);
  }
  return Math.floor((toMs - fromMs) / 86_400_000);
}

export function isDueForCheckin(item: EssentialCadenceItem, asOfIso: string): boolean {
  const elapsed = daysBetweenIso(item.lastBoughtAt, asOfIso);
  // Why: Trigger check-in at 85% of cadence or <= 20% remaining stock so essentials never run dry mid-fortnight.
  return elapsed >= Math.floor(item.cadenceDays * 0.85) || item.estimatedRemainingPct <= 20;
}

export function generateCheckinPrompts(
  items: readonly EssentialCadenceItem[],
  asOfIso: string,
): { duePrompts: CheckinPrompt[]; lockedPetPrompts: CheckinPrompt[] } {
  const duePrompts: CheckinPrompt[] = [];
  const lockedPetPrompts: CheckinPrompt[] = [];

  for (const item of items) {
    if (!isDueForCheckin(item, asOfIso)) continue;
    const daysSinceLastBought = daysBetweenIso(item.lastBoughtAt, asOfIso);
    const prompt: CheckinPrompt = {
      id: item.id,
      productId: item.productId,
      promptText: item.isPetEssential
        ? `2-Cat Essential Check: Running low on ${item.label}? (Non-negotiable lock)`
        : `Running low on ${item.label}? (${daysSinceLastBought}d since last shop)`,
      daysSinceLastBought,
      cadenceDays: item.cadenceDays,
      nonNegotiable: item.isPetEssential,
    };
    if (item.isPetEssential) {
      lockedPetPrompts.push(prompt);
    } else {
      duePrompts.push(prompt);
    }
  }

  return { duePrompts, lockedPetPrompts };
}
