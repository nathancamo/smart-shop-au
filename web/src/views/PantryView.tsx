import { daysBetweenIso, isDueForCheckin } from '../engine/essentials-cadence.ts';
import { formatCents } from '../providers/unit-normalizer.ts';
import { addMissing, markBought } from '../state.ts';
import type { ViewProps } from './shared.ts';

export function PantryView({ state, update, today }: ViewProps) {
  const items = [...state.essentials].sort(
    (a, b) =>
      Number(isDueForCheckin(b, today)) - Number(isDueForCheckin(a, today)) ||
      Number(b.isPetEssential) - Number(a.isPetEssential),
  );
  const edit = (id: string, patch: { cadenceDays?: number; estimatedRemainingPct?: number }) =>
    update((s) => ({
      ...s,
      essentials: s.essentials.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));

  return (
    <>
      <section className="card">
        <h2>Cats & essentials</h2>
        <ul className="list">
          {items.map((e) => {
            const due = isDueForCheckin(e, today);
            const days = daysBetweenIso(e.lastBoughtAt, today);
            return (
              <li key={e.id} className="essential">
                <div className="row spread">
                  <strong>
                    {e.isPetEssential ? '🐈 ' : ''}
                    {e.label}
                  </strong>
                  <span className={due ? 'tag bad' : 'tag'}>{due ? 'running low' : 'ok'}</span>
                </div>
                <p className="muted">
                  Bought {days} day{days === 1 ? '' : 's'} ago · restock every {e.cadenceDays} days
                </p>
                <label className="row">
                  <span>Left: {e.estimatedRemainingPct}%</span>
                  <input
                    className="grow"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={e.estimatedRemainingPct}
                    onChange={(ev) =>
                      edit(e.id, { estimatedRemainingPct: Number(ev.target.value) })
                    }
                  />
                </label>
                <div className="row">
                  <button onClick={() => update((s) => markBought(s, [e.productId], today))}>
                    Bought it
                  </button>
                  <button
                    className="ghost"
                    onClick={() => update((s) => addMissing(s, [e.productId]))}
                  >
                    {state.list.some((l) => l.productId === e.productId)
                      ? 'On your list ✓'
                      : 'Add to list'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card">
        <h2>Past shops</h2>
        {state.history.length === 0 ? (
          <p className="muted">Tick items off and press “Finish shop” to start tracking spend.</p>
        ) : (
          <ul className="list">
            {state.history.map((h, i) => (
              <li key={`${h.date}-${i}`} className="row spread">
                <span>
                  {h.date} · {h.itemCount} items ticked
                </span>
                <strong className={h.totalCents > state.ceilingCents ? 'money over' : 'money'}>
                  {formatCents(h.totalCents)}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
