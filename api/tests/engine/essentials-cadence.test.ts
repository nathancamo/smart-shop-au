import { describe, expect, it } from 'vitest';
import { generateCheckinPrompts, isDueForCheckin } from '../../src/engine/essentials-cadence.ts';
import { SAMPLE_ESSENTIALS_CADENCE } from '../../src/engine/sample-fortnight-data.ts';

describe('Bare-Essentials & 2-Cat Cadence Tracker', () => {
  it('marks overdue items and low-remaining items as due', () => {
    const due = isDueForCheckin(SAMPLE_ESSENTIALS_CADENCE[0]!, '2026-12-07');
    expect(due).toBe(true);
  });

  it('separates locked 2-cat essentials from household consumables', () => {
    const { duePrompts, lockedPetPrompts } = generateCheckinPrompts(
      SAMPLE_ESSENTIALS_CADENCE,
      '2026-12-07',
    );
    expect(lockedPetPrompts.length).toBe(2);
    expect(lockedPetPrompts.every((p) => p.nonNegotiable)).toBe(true);
    expect(duePrompts.length).toBe(2);
  });
});
