import { generateCheckinPrompts } from '../engine/essentials-cadence.ts';
import { formatCents } from '../providers/unit-normalizer.ts';
import { basketOf, STORE_NAMES } from '../state.ts';
import type { ViewProps } from './shared.ts';

export function DashboardView({ state, result, today, navigate }: ViewProps) {
  const basket = basketOf(state);
  const due = generateCheckinPrompts(state.essentials, today);
  const dueItems = [...due.lockedPetPrompts, ...due.duePrompts];
  const total = state.list.length ? result.cheapestSingleStore.totalLandedCents : 0;
  const remaining = Math.max(state.targetCents - total, 0);
  const checkedCount = basket.filter((item) => state.checked.includes(item.product.id)).length;
  const latestShops = state.history.slice(0, 3);

  return (
    <>
      <section className="card dashboard-stocktake">
        <div className="section-heading">
          <div>
            <h2>This fortnight’s stocktake</h2>
            <p className="muted">
              {checkedCount} of {basket.length} items checked off · best option at{' '}
              {STORE_NAMES[result.cheapestSingleStore.store]}
            </p>
          </div>
          <button onClick={() => navigate('shop')}>Open shopping list <span aria-hidden="true">→</span></button>
        </div>
        <div className="stocktake-grid">
          <div className="stocktake-cell">
            <span className="stocktake-cell__label">Items on the list</span>
            <strong>{basket.length}</strong>
            <span className="stocktake-cell__note">across {new Set(basket.map((item) => item.product.category)).size} categories</span>
          </div>
          <div className="stocktake-cell">
            <span className="stocktake-cell__label">Prices to verify</span>
            <strong>{result.cheapestSingleStore.missingProductIds.length}</strong>
            <span className="stocktake-cell__note">
              {result.cheapestSingleStore.missingProductIds.length
                ? 'not quoted at the selected store'
                : 'all items have a store price'}
            </span>
          </div>
          <div className={`stocktake-cell${dueItems.length ? ' stocktake-cell--alert' : ''}`}>
            <span className="stocktake-cell__label">Essentials running low</span>
            <strong>{dueItems.length}</strong>
            <span className="stocktake-cell__note">
              {dueItems.length ? dueItems.slice(0, 2).map((item) => item.promptText.split('?')[0]).join(' · ') : 'pantry is on track'}
            </span>
          </div>
        </div>
        {dueItems.length > 0 && (
          <button className="text-action" onClick={() => navigate('pantry')}>
            Review essentials <span aria-hidden="true">→</span>
          </button>
        )}
      </section>

      <section className="card budget-check">
        <div className="section-heading">
          <div>
            <h2>Budget check</h2>
            <p className="muted">Against the fortnight target, before you shop.</p>
          </div>
          <button className="ghost" onClick={() => navigate('settings')}>Adjust budget</button>
        </div>
        <div className="budget-check__figures">
          <div>
            <span className="stocktake-cell__label">{total > state.targetCents ? 'Over target by' : 'Target remaining'}</span>
            <strong>{formatCents(total > state.targetCents ? total - state.targetCents : remaining)}</strong>
          </div>
          <div>
            <span className="stocktake-cell__label">{total > state.ceilingCents ? 'Over ceiling by' : 'Ceiling remaining'}</span>
            <strong>{formatCents(Math.abs(state.ceilingCents - total))}</strong>
          </div>
        </div>
        <div className="budget-track" aria-hidden="true">
          <span style={{ width: `${Math.min((total / state.ceilingCents) * 100, 100)}%` }} />
        </div>
        <p className="small spread-line">
          <span>Estimated shop {formatCents(total)}</span>
          <span>Ceiling {formatCents(state.ceilingCents)}</span>
        </p>
      </section>

      <section className="card dashboard-shortcuts">
        <h2>Next steps</h2>
        <div className="shortcut-list">
          <button className="shortcut-row" onClick={() => navigate('compare')}>
            <span><strong>Compare store totals</strong><small>Check delivery, pickup, and in-store costs</small></span>
            <span aria-hidden="true">→</span>
          </button>
          <button className="shortcut-row" onClick={() => navigate('products')}>
            <span><strong>Browse product prices</strong><small>Search the catalogue and compare unit prices</small></span>
            <span aria-hidden="true">→</span>
          </button>
          <button className="shortcut-row" onClick={() => navigate('meals')}>
            <span><strong>Plan meals</strong><small>Build a list from the meal ideas</small></span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section className="card recent-shops">
        <div className="section-heading">
          <div>
            <h2>Recent shops</h2>
            <p className="muted">Completed shops recorded in this browser.</p>
          </div>
          <button className="ghost" onClick={() => navigate('history')}>View history</button>
        </div>
        {latestShops.length ? (
          <ul className="list">
            {latestShops.map((shop, index) => (
              <li className="row spread history-row" key={`${shop.date}-${index}`}>
                <span>{shop.date} <small>{shop.itemCount} items</small></span>
                <strong className="money">{formatCents(shop.totalCents)}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-note">Finished shops will appear here once you record your first one.</p>
        )}
      </section>
    </>
  );
}
