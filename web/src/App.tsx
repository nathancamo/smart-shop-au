import { useEffect, useState } from 'react';
import { generateCheckinPrompts } from './engine/essentials-cadence.ts';
import { DEFAULT_DELIVERY_SCHEDULES, optimizeBasket } from './engine/optimizer.ts';
import { formatCents } from './providers/unit-normalizer.ts';
import { basketOf, loadState, saveState, todayIso } from './state.ts';
import type { SectionId } from './views/shared.ts';
import { CompareView } from './views/CompareView.tsx';
import { DashboardView } from './views/DashboardView.tsx';
import { HistoryView } from './views/HistoryView.tsx';
import { MealsView } from './views/MealsView.tsx';
import { PantryView } from './views/PantryView.tsx';
import { ProductsView } from './views/ProductsView.tsx';
import { TempShopView } from './views/TempShopView.tsx';
import { SettingsView } from './views/SettingsView.tsx';
import { ShopView } from './views/ShopView.tsx';

const TABS = [
  { id: 'dashboard', label: 'Overview', mobileLabel: 'Overview', icon: '⌂', View: DashboardView },
  { id: 'shop', label: 'Shopping list', mobileLabel: 'Shop', icon: '▤', View: ShopView },
  { id: 'compare', label: 'Compare prices', mobileLabel: 'Compare', icon: '⇄', View: CompareView },
  { id: 'tempshop', label: 'Temp shop', mobileLabel: 'Temp', icon: '✎', View: TempShopView },
  { id: 'pantry', label: 'Cats & pantry', mobileLabel: 'Pantry', icon: '♡', View: PantryView },
  { id: 'meals', label: 'Meals', mobileLabel: 'Meals', icon: '◉', View: MealsView },
  { id: 'products', label: 'Products', mobileLabel: 'Products', icon: '▦', View: ProductsView },
  { id: 'history', label: 'History', mobileLabel: 'History', icon: '↗', View: HistoryView },
  { id: 'settings', label: 'Settings', mobileLabel: 'Settings', icon: '⚙', View: SettingsView },
] as const;

const MOBILE_TABS = TABS.filter(
  (item) => item.id !== 'dashboard' && item.id !== 'products' && item.id !== 'history',
);

const sectionTitles: Record<SectionId, string> = {
  dashboard: 'Overview',
  shop: 'Shopping list',
  compare: 'Compare prices',
  tempshop: 'Temp shop',
  pantry: 'Cats & pantry',
  meals: 'Meals & nutrition',
  products: 'Product insights',
  history: 'Spending history',
  settings: 'Settings',
};

export function App() {
  const [unlocked, setUnlocked] = useState(false);

  if (!unlocked) return <AccessGate onUnlock={() => setUnlocked(true)} />;

  return <ShopApp />;
}

function AccessGate({ onUnlock }: { onUnlock: () => void }) {
  const [answer, setAnswer] = useState('');

  return (
    <main className="access-gate">
      <div className="access-gate__panel">
        <div className="access-gate__mark" aria-hidden="true">
          SS
        </div>
        <p className="access-gate__title">SmartShop AU</p>
        <p className="access-gate__hint">Enter your access code to continue</p>
        <form className="access-gate__form" onSubmit={(event) => event.preventDefault()}>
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
      </div>
    </main>
  );
}

function ShopApp() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState<SectionId>(() => (window.innerWidth > 760 ? 'dashboard' : 'shop'));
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
  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];
  const View = activeTab.View;

  const navigate = (section: SectionId) => {
    setTab(section);
    window.scrollTo?.(0, 0);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => navigate('dashboard')}
          aria-label="SmartShop AU home"
        >
          <span className="brand__mark" aria-hidden="true">
            SS
          </span>
          <span>
            <strong>SmartShop</strong>
            <small>HOUSEHOLD PLANNER</small>
          </span>
        </button>

        <p className="nav-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Desktop sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              className="side-nav__item"
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => navigate(item.id)}
            >
              <span className="side-nav__icon" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
              {item.id === 'pantry' && due.length > 0 && (
                <span className="nav-count">{due.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar__footer">
          <span className="sidebar__caption">FORTNIGHTLY BUDGET</span>
          <strong>{formatCents(total)}</strong>
          <div
            className="budget-track budget-track--sidebar"
            role="progressbar"
            aria-label="Budget used"
            aria-valuemin={0}
            aria-valuemax={state.ceilingCents}
            aria-valuenow={Math.min(total, state.ceilingCents)}
          >
            <span style={{ width: `${Math.min((total / state.ceilingCents) * 100, 100)}%` }} />
          </div>
          <span className="sidebar__caption">of {formatCents(state.ceilingCents)} ceiling</span>
        </div>
      </aside>

      <div className="app-body">
        <header className="topbar">
          <div>
            <span className="topbar__crumb">SMARTSHOP AU&nbsp; / &nbsp;FORTNIGHT PLANNER</span>
            <h1 className="sr-only">SmartShop AU — Fortnight Budget Optimizer</h1>
            <h2 className="topbar__title">{sectionTitles[tab]}</h2>
          </div>
          <div className="topbar__meta">
            <span className="status-dot" aria-hidden="true" />
            <span>Saved on this device</span>
            <span className="topbar__date">
              {new Intl.DateTimeFormat('en-AU', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              }).format(new Date(`${today}T12:00:00`))}
            </span>
          </div>
        </header>

        <main className={`container page-${tab}`}>
          <header className={`hero ${status}`}>
            <div className="hero__copy">
              <h2>Fortnight budget</h2>
              <p className="hero__household">3 adults + 2 cats · this fortnight</p>
              <p>
                {status === 'over'
                  ? `${formatCents(total - state.ceilingCents)} over your ceiling`
                  : status === 'near'
                    ? `${formatCents(total - state.targetCents)} over target, within ceiling`
                    : `${formatCents(state.targetCents - total)} under target`}
                {state.list.length > 0 && ` · Best option: ${best.label}`}
                {best.missingProductIds.length > 0 && ' · some prices are missing or estimated'}
              </p>
            </div>
            <div className="hero__budget">
              <div className="hero__amount">{formatCents(total)}</div>
              <div
                className="budget-track"
                role="progressbar"
                aria-label="Budget used"
                aria-valuemin={0}
                aria-valuemax={state.ceilingCents}
                aria-valuenow={Math.min(total, state.ceilingCents)}
              >
                <span style={{ width: `${Math.min((total / state.ceilingCents) * 100, 100)}%` }} />
              </div>
              <div className="hero__limits">
                <span>
                  Target <strong>{formatCents(state.targetCents)}</strong>
                </span>
                <span>
                  Ceiling <strong>{formatCents(state.ceilingCents)}</strong>
                </span>
              </div>
            </div>
          </header>

          {due.length > 0 && tab === 'shop' && (
            <button className="banner" onClick={() => navigate('pantry')}>
              <span className="banner__icon" aria-hidden="true">
                !
              </span>
              <span>
                <strong>Running low:</strong>{' '}
                {due
                  .map((prompt) => state.essentials.find((item) => item.id === prompt.id)?.label)
                  .join(', ')}
              </span>
              <span className="banner__arrow" aria-hidden="true">
                →
              </span>
            </button>
          )}

          <div className={`view-layout view-layout--${tab}`}>
            <View
              state={state}
              update={setState}
              result={result}
              today={today}
              navigate={navigate}
            />
          </div>
        </main>
      </div>

      <nav className="tabs" aria-label="Mobile sections">
        {MOBILE_TABS.map((item) => (
          <button
            key={item.id}
            aria-current={tab === item.id ? 'page' : undefined}
            aria-label={item.label}
            onClick={() => navigate(item.id)}
          >
            <span aria-hidden="true">{item.icon}</span>
            <small>{item.mobileLabel}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}
