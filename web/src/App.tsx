import { useState } from 'react';
import { DEFAULT_DELIVERY_SCHEDULES, optimizeBasket } from './engine/optimizer.ts';
import { generateCheckinPrompts } from './engine/essentials-cadence.ts';
import {
  MEDICAL_BOUNDARY_DISCLAIMER,
  POST_RYGB_2YR_SURVEILLANCE_NOTE,
  calculateSupplementFortnightlyCostCents,
  filterMeals,
  getSupplementInteractionWarnings,
} from './engine/meal-vitamin-engine.ts';
import {
  SAMPLE_100_BASKET,
  SAMPLE_150_BASKET,
  SAMPLE_ESSENTIALS_CADENCE,
  SAMPLE_MEALS,
  SAMPLE_STORE_QUOTES,
  SAMPLE_SUPPLEMENTS,
} from './engine/sample-fortnight-data.ts';
import { formatCents } from './providers/unit-normalizer.ts';

export function App() {
  const [tier, setTier] = useState<'100' | '150'>('100');
  const [lowAppetiteOnly, setLowAppetiteOnly] = useState(false);
  const [showFoodRelief, setShowFoodRelief] = useState(false);

  const basket = tier === '150' ? SAMPLE_150_BASKET : SAMPLE_100_BASKET;
  const optimization = optimizeBasket(
    basket,
    SAMPLE_STORE_QUOTES,
    DEFAULT_DELIVERY_SCHEDULES,
    10000,
    15000,
  );
  const checkin = generateCheckinPrompts(SAMPLE_ESSENTIALS_CADENCE, '2026-12-07');
  const meals = filterMeals(SAMPLE_MEALS, { bariatricOnly: true, lowAppetiteOnly });
  const vitaminFortnightCents = calculateSupplementFortnightlyCostCents(SAMPLE_SUPPLEMENTS);
  const interactionWarnings = getSupplementInteractionWarnings(SAMPLE_SUPPLEMENTS);

  return (
    <main className="container">
      <header className="card">
        <h1>SmartShop AU — Fortnight Budget Optimizer</h1>
        <p>
          <span className="badge">100% Local-First ($0/mo)</span>{' '}
          <strong>3 Adults + 2 Cats</strong> | Target: $100/fn | Ceiling: $150/fn
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button onClick={() => setTier('100')} className={tier === '100' ? '' : 'secondary'}>
            $100 Bare-Bones Plan ($99.60)
          </button>
          <button onClick={() => setTier('150')} className={tier === '150' ? '' : 'secondary'}>
            $150 Balanced + Vitamins ($149.43)
          </button>
          <button onClick={() => setShowFoodRelief((v) => !v)} className="secondary">
            {showFoodRelief ? 'Hide' : 'Show'} AU Food Relief Directory
          </button>
        </div>
      </header>

      <section className="card">
        <h2>Best Landed Cost: {optimization.cheapestSingleStore.label}</h2>
        <p>
          Total: <strong>{formatCents(optimization.cheapestSingleStore.totalLandedCents)}</strong>{' '}
          (Items {formatCents(optimization.cheapestSingleStore.itemSubtotalCents)} + Delivery{' '}
          {formatCents(optimization.cheapestSingleStore.deliveryFeeCents)} + Bags{' '}
          {formatCents(optimization.cheapestSingleStore.bagFeeCents)})
        </p>
        {optimization.warnings.map((w) => (
          <div key={w} className="warn-banner">
            {w}
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Pre-Shop Bare-Essentials & 2-Cat Check-In</h2>
        <ul>
          {checkin.lockedPetPrompts.map((p) => (
            <li key={p.id}>
              <strong>[LOCKED]</strong> {p.promptText}
            </li>
          ))}
          {checkin.duePrompts.map((p) => (
            <li key={p.id}>{p.promptText}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Bariatric & Recovery Meal Templates</h2>
        <label>
          <input
            type="checkbox"
            checked={lowAppetiteOnly}
            onChange={(e) => setLowAppetiteOnly(e.target.checked)}
          />{' '}
          Low-appetite / gentle day mode (smoothies, broths, soft protein)
        </label>
        <ul>
          {meals.map((m) => (
            <li key={m.id}>
              <strong>{m.name}</strong> — {m.proteinGramsPerServe}g protein, {m.sugarGramsPerServe}g
              sugar, {m.prepMinutes} min (~{formatCents(m.estimatedCostPerServeCents)}/serve)
            </li>
          ))}
        </ul>
        <p>
          Full 6-item Chemist Warehouse half-price vitamin share:{' '}
          <strong>{formatCents(vitaminFortnightCents)}/fortnight</strong>
        </p>
        {interactionWarnings.map((w) => (
          <p key={w}>
            <strong>Timing Note:</strong> {w}
          </p>
        ))}
        <p>
          <strong>Post-RYGB Surveillance:</strong> {POST_RYGB_2YR_SURVEILLANCE_NOTE}
        </p>
        <p className="disclaimer">{MEDICAL_BOUNDARY_DISCLAIMER}</p>
      </section>

      {showFoodRelief && (
        <section className="card">
          <h2>AU Community Food Relief & Support (Optional)</h2>
          <ul>
            <li>Ask Izzy (askizzy.org.au) — anonymous local free food, meals, housing & AOD help</li>
            <li>Foodbank Australia & OzHarvest Markets — free surplus groceries & pantry staples</li>
            <li>DirectLine / ADIS (24/7 confidential AOD support) — Emergency: 000</li>
          </ul>
        </section>
      )}
    </main>
  );
}
