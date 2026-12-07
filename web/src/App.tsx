import { useEffect, useState } from 'react';
import { generateCheckinPrompts } from './engine/essentials-cadence.ts';
import { DEFAULT_DELIVERY_SCHEDULES, optimizeBasket } from './engine/optimizer.ts';
import { formatCents } from './providers/unit-normalizer.ts';
import { basketOf, loadState, saveState, todayIso } from './state.ts';
import { CompareView } from './views/CompareView.tsx';
import { MealsView } from './views/MealsView.tsx';
import { PantryView } from './views/PantryView.tsx';
import { SettingsView } from './views/SettingsView.tsx';
import { ShopView } from './views/ShopView.tsx';

const TABS = [
  { id: 'shop', label: 'Shop', icon: '🛒', View: ShopView },
  { id: 'compare', label: 'Compare', icon: '⚖️', View: CompareView },
  { id: 'pantry', label: 'Cats & pantry', icon: '🐈', View: PantryView },
  { id: 'meals', label: 'Meals', icon: '🍲', View: MealsView },
  { id: 'settings', label: 'Settings', icon: '⚙️', View: SettingsView },
] as const;

export function App() {
  const [unlocked, setUnlocked] = useState(false);

  if (!unlocked) return <AccessGate onUnlock={() => setUnlocked(true)} />;

  return <ShopApp />;
}

function AccessGate({ onUnlock }: { onUnlock: () => void }) {
  const [answer, setAnswer] = useState('');

  return (
    <main className="access-gate">
      <form
        className={`access-gate__form${answer ? ' is-filled' : ''}`}
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="sr-only" htmlFor="access-answer">
          Secret answer
        </label>
        <input
          id="access-answer"
          className="access-gate__input"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            if (event.target.value === '28') onUnlock();
          }}
        />
      </form>
      <span className="access-gate__cursor" aria-hidden="true">
        |
      </span>
    </main>
  );
}

function ShopApp() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('shop');
  const today = todayIso();

  useEffect(() => saveState(state), [state]);
  useEffect(() => {
    if (state.theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  const result = optimizeBasket(
    basketOf(state),
    state.quotes,
    DEFAULT_DELIVERY_SCHEDULES,
    state.targetCents,
    state.ceilingCents,
  );
  const best = result.cheapestSingleStore;
  const total = state.list.length ? best.totalLandedCents : 0;
  const status = total > state.ceilingCents ? 'over' : total > state.targetCents ? 'near' : 'under';
  const { duePrompts, lockedPetPrompts } = generateCheckinPrompts(state.essentials, today);
  const due = [...lockedPetPrompts, ...duePrompts];
  const View = TABS.find((t) => t.id === tab)!.View;

  return (
    <>
      <main className="container">
        <header className={`hero ${status}`}>
          <h1>
            SmartShop AU <span className="sr-only">— Fortnight Budget Optimizer</span>
          </h1>
          <p>3 adults + 2 cats · this fortnight</p>
          <div className="total">{formatCents(total)}</div>
          <p>
            {status === 'over'
              ? `${formatCents(total - state.ceilingCents)} over your ceiling`
              : status === 'near'
                ? `${formatCents(total - state.targetCents)} over target, within ceiling`
                : `${formatCents(state.targetCents - total)} under target`}
            {state.list.length > 0 && ` · ${best.label}`}
            {best.missingProductIds.length > 0 && ' (part estimated)'}
          </p>
          <meter
            min={0}
            max={state.ceilingCents}
            value={Math.min(total, state.ceilingCents)}
            aria-label="Budget used"
          />
          <div className="row spread small">
            <span>Target {formatCents(state.targetCents)}</span>
            <span>Ceiling {formatCents(state.ceilingCents)}</span>
          </div>
        </header>

        {due.length > 0 && tab === 'shop' && (
          <button className="banner" onClick={() => setTab('pantry')}>
            <strong>Running low:</strong>{' '}
            {due.map((d) => state.essentials.find((e) => e.id === d.id)?.label).join(', ')} →
          </button>
        )}

        <View state={state} update={setState} result={result} today={today} />
      </main>
      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => {
              setTab(t.id);
              window.scrollTo?.(0, 0);
            }}
          >
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </>
  );
}
