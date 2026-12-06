import { useState } from 'react';
import {
  MEDICAL_BOUNDARY_DISCLAIMER,
  POST_RYGB_2YR_SURVEILLANCE_NOTE,
  calculateSupplementFortnightlyCostCents,
  filterMeals,
  getSupplementInteractionWarnings,
} from '../engine/meal-vitamin-engine.ts';
import { SAMPLE_MEALS, SAMPLE_SUPPLEMENTS } from '../engine/sample-fortnight-data.ts';
import { formatCents } from '../providers/unit-normalizer.ts';
import { addMissing } from '../state.ts';
import type { ViewProps } from './shared.ts';

export function MealsView({ state, update }: ViewProps) {
  const [gentle, setGentle] = useState(false);
  const meals = filterMeals(SAMPLE_MEALS, { bariatricOnly: true, lowAppetiteOnly: gentle });

  return (
    <>
      <label className="card tick">
        <input type="checkbox" checked={gentle} onChange={(e) => setGentle(e.target.checked)} />
        <span>Low-appetite / gentle day (smoothies, broths, soft protein)</span>
      </label>
      <div className="grid">
        {meals.map((m) => {
          const missing = m.ingredientProductIds.filter(
            (id) => !state.list.some((l) => l.productId === id),
          );
          return (
            <section key={m.id} className="card">
              <h3>{m.name}</h3>
              <p className="chips">
                <span className="tag">{m.proteinGramsPerServe}g protein</span>
                <span className="tag">{m.sugarGramsPerServe}g sugar</span>
                <span className="tag">{m.prepMinutes} min</span>
                <span className="tag">~{formatCents(m.estimatedCostPerServeCents)}/serve</span>
              </p>
              <button
                className="ghost"
                disabled={!missing.length}
                onClick={() => update((s) => addMissing(s, m.ingredientProductIds))}
              >
                {missing.length ? `Add ${missing.length} ingredients` : 'All on your list ✓'}
              </button>
            </section>
          );
        })}
      </div>
      <section className="card">
        <h2>Vitamins</h2>
        <p>
          Full {SAMPLE_SUPPLEMENTS.length}-item Chemist Warehouse half-price share:{' '}
          <strong>
            {formatCents(calculateSupplementFortnightlyCostCents(SAMPLE_SUPPLEMENTS))}/fortnight
          </strong>
        </p>
        <ul>
          {SAMPLE_SUPPLEMENTS.map((s) => (
            <li key={s.id}>{s.name}</li>
          ))}
        </ul>
        {getSupplementInteractionWarnings(SAMPLE_SUPPLEMENTS).map((w) => (
          <p key={w} className="banner">
            {w}
          </p>
        ))}
        <p>{POST_RYGB_2YR_SURVEILLANCE_NOTE}</p>
        <p className="muted">{MEDICAL_BOUNDARY_DISCLAIMER}</p>
      </section>
    </>
  );
}
