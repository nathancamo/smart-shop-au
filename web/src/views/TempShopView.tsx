import { useMemo, useState } from 'react';
import {
  APP_NAMES,
  DEFAULT_APP_FEES,
  DELIVERY_APPS,
  TEMP_STORES,
  analyseTempShop,
  matchProduct,
  offerKey,
  parseShoppingList,
  type AppFees,
  type DeliveryApp,
  type OfferTotal,
  type TempItem,
} from '../engine/temp-shop.ts';
import { formatCents } from '../providers/unit-normalizer.ts';
import { STORE_NAMES, allProducts } from '../state.ts';
import { dollarsToCents, type ViewProps } from './shared.ts';

const STORAGE_KEY = 'smartshop-au:tempshop:v1';

interface TempShopState {
  items: TempItem[];
  fees: Record<DeliveryApp, AppFees>;
}

function load(): TempShopState {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as TempShopState | null;
    if (d && Array.isArray(d.items) && d.fees?.doordash && d.fees?.ubereats) return d;
  } catch {
    /* fall through to defaults */
  }
  return { items: [], fees: DEFAULT_APP_FEES };
}

const label = (o: Pick<OfferTotal, 'store' | 'app'>) =>
  `${STORE_NAMES[o.store]} via ${APP_NAMES[o.app]}`;
const centsToText = (c: number) => (c / 100).toFixed(2);

export function TempShopView({ state }: ViewProps) {
  const [data, setData] = useState<TempShopState>(load);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const products = useMemo(() => allProducts(state), [state]);
  const result = useMemo(
    () => analyseTempShop(data.items, state.quotes, data.fees),
    [data, state.quotes],
  );

  const commit = (next: TempShopState) => {
    setData(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };
  const patchItem = (id: string, patch: Partial<TempItem>) =>
    commit({ ...data, items: data.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });

  const addList = (source: string) => {
    const lines = parseShoppingList(source);
    if (!lines.length) {
      setMessage('No items found in that list.');
      return;
    }
    const base = Date.now().toString(36);
    const added: TempItem[] = lines.map((l, n) => ({
      ...l,
      id: `${base}-${data.items.length + n}`,
      productId: matchProduct(l.name, products)?.id ?? null,
      prices: {},
    }));
    commit({ ...data, items: [...data.items, ...added] });
    setText('');
    const unmatched = added.filter((i) => !i.productId).length;
    setMessage(
      `Added ${added.length} items.${unmatched ? ` ${unmatched} had no catalogue match, so type prices in for them.` : ''}`,
    );
  };

  const onFile = async (file: File | undefined) => {
    if (file) addList(await file.text());
  };

  const setAppPrice = (
    item: TempItem,
    store: (typeof TEMP_STORES)[number],
    app: DeliveryApp,
    value: string,
  ) => {
    const key = offerKey(store, app);
    const prices = { ...item.prices };
    const cents = dollarsToCents(value);
    if (cents === null) delete prices[key];
    else prices[key] = cents;
    patchItem(item.id, { prices });
  };

  const setFee = (
    app: DeliveryApp,
    field: keyof AppFees,
    value: string,
    kind: 'pct' | 'dollars',
  ) => {
    const n = Number(value);
    if (value.trim() === '' || !Number.isFinite(n) || n < 0) return;
    const v = kind === 'pct' ? n / 100 : Math.round(n * 100);
    commit({ ...data, fees: { ...data.fees, [app]: { ...data.fees[app], [field]: v } } });
  };

  const best = result.cheapestSingle;
  const nameOf = (id: string) => data.items.find((i) => i.id === id)?.name ?? id;
  const unmatchedCount = data.items.filter((i) => !i.productId).length;

  return (
    <>
      <section className="card">
        <h2>Temp shop</h2>
        <p className="muted">
          Paste or upload any shopping list. Type in the prices you see on DoorDash and Uber Eats;
          anything you leave blank is estimated from in-store prices plus the app markup below.
          Prices are never fetched live.
        </p>
        <textarea
          aria-label="Paste your list"
          rows={5}
          placeholder={'2x milk 2L\neggs\nbeef mince\n3 tuna'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row">
          <button type="button" onClick={() => addList(text)} disabled={!text.trim()}>
            Add list
          </button>
          <label className="file-btn">
            Upload .txt / .csv
            <input
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              aria-label="Upload shopping list"
              onChange={(e) => {
                void onFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
          {data.items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                commit({ ...data, items: [] });
                setMessage('Temp shop cleared.');
              }}
            >
              Clear list
            </button>
          )}
        </div>
        {message && <p role="status">{message}</p>}
      </section>

      <section className="card">
        <h2>Cheapest options</h2>
        {!best ? (
          <p className="muted">Add a list and some prices to see the cheapest options.</p>
        ) : (
          <>
            <p>
              Cheapest single order: <strong>{label(best)}</strong> at{' '}
              <strong className="money">{formatCents(best.totalCents)}</strong>
              <span className="muted">
                {' '}
                ({formatCents(best.itemsCents)} items + {formatCents(best.serviceFeeCents)} service
                + {formatCents(best.deliveryFeeCents)} delivery)
              </span>
            </p>
            {result.split && result.splitSavesCents > 0 ? (
              <>
                <p>
                  Splitting the list saves <strong>{formatCents(result.splitSavesCents)}</strong>{' '}
                  (total {formatCents(result.split.totalCents)}):
                </p>
                <ul>
                  {result.split.groups.map((g) => (
                    <li key={g.key}>
                      <strong>{label(g)}</strong> {formatCents(g.totalCents)}:{' '}
                      {g.itemIds.map(nameOf).join(', ')}
                      {!g.meetsMinSpend && (
                        <span className="tag bad">
                          {formatCents(g.shortfallCents)} under minimum
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="muted">Splitting across several orders would not save money here.</p>
            )}
            {!best.meetsMinSpend && (
              <p className="muted">
                Heads up: this is {formatCents(best.shortfallCents)} under {APP_NAMES[best.app]}'s
                minimum spend, so add items or pick an order that meets it.
              </p>
            )}
            {best.missingCount > 0 && (
              <p className="muted">
                {best.missingCount} item{best.missingCount === 1 ? ' has' : 's have'} no price and{' '}
                {best.missingCount === 1 ? 'is' : 'are'} left out of these totals.
              </p>
            )}
            <h3>All six options</h3>
            <ul className="list">
              {result.offers.map((o) => (
                <li key={o.key} className="row spread">
                  <span>
                    {label(o)}
                    {o.estimatedCount > 0 && (
                      <span className="tag warn">{o.estimatedCount} estimated</span>
                    )}
                    {o.missingCount > 0 && (
                      <span className="tag warn">{o.missingCount} no price</span>
                    )}
                    {!o.meetsMinSpend && o.pricedCount > 0 && (
                      <span className="tag bad">{formatCents(o.shortfallCents)} under minimum</span>
                    )}
                  </span>
                  <strong className="money">{formatCents(o.totalCents)}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card">
        <h2>Your list{data.items.length > 0 && ` (${data.items.length})`}</h2>
        {unmatchedCount > 0 && (
          <p className="muted">
            {unmatchedCount} item{unmatchedCount === 1 ? '' : 's'} not matched to the catalogue:
            pick a match, or type prices in directly.
          </p>
        )}
        {data.items.length === 0 && <p className="muted">Nothing here yet.</p>}
        <ul className="list">
          {result.rows.map(({ item, cells, cheapest }) => (
            <li key={item.id} className="temp-item">
              <div className="row spread">
                <strong>{item.name}</strong>
                <span className="row">
                  <label className="sr-only" htmlFor={`qty-${item.id}`}>
                    Quantity for {item.name}
                  </label>
                  <input
                    id={`qty-${item.id}`}
                    type="number"
                    min={1}
                    max={99}
                    value={item.quantity}
                    onChange={(e) =>
                      patchItem(item.id, {
                        quantity: Math.min(
                          99,
                          Math.max(1, Math.round(Number(e.target.value)) || 1),
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() =>
                      commit({ ...data, items: data.items.filter((i) => i.id !== item.id) })
                    }
                  >
                    ×
                  </button>
                </span>
              </div>
              <select
                aria-label={`Catalogue match for ${item.name}`}
                value={item.productId ?? ''}
                onChange={(e) => patchItem(item.id, { productId: e.target.value || null })}
              >
                <option value="">No match: use typed prices only</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <table className="temp-prices">
                <thead>
                  <tr>
                    <th scope="col">Store</th>
                    {DELIVERY_APPS.map((a) => (
                      <th key={a} scope="col">
                        {APP_NAMES[a]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TEMP_STORES.map((store) => (
                    <tr key={store}>
                      <th scope="row">{STORE_NAMES[store]}</th>
                      {DELIVERY_APPS.map((app) => {
                        const key = offerKey(store, app);
                        const cell = cells[key];
                        return (
                          <td key={key} className={cheapest === key ? 'is-cheapest' : undefined}>
                            <input
                              inputMode="decimal"
                              aria-label={`${item.name} price at ${STORE_NAMES[store]} on ${APP_NAMES[app]}`}
                              placeholder={
                                cell.basis === 'estimate' ? `~${centsToText(cell.cents!)}` : 'price'
                              }
                              defaultValue={
                                item.prices[key] !== undefined ? centsToText(item.prices[key]!) : ''
                              }
                              key={`${key}-${item.prices[key] ?? ''}`}
                              onBlur={(e) => setAppPrice(item, store, app, e.target.value)}
                            />
                            {cheapest === key && <span className="tag">cheapest</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </li>
          ))}
        </ul>
        <p className="muted small">
          Grey “~” prices are estimates. Type a price and tap away to replace one with what you saw
          in the app.
        </p>
      </section>

      <section className="card">
        <h2>App fees &amp; markup</h2>
        <p className="muted">
          Used for estimates and totals. Adjust to match what the apps charge you.
        </p>
        {DELIVERY_APPS.map((app) => {
          const f = data.fees[app];
          return (
            <fieldset key={app} className="temp-fees">
              <legend>{APP_NAMES[app]}</legend>
              {(
                [
                  ['markupRate', 'Item markup %', 'pct', f.markupRate * 100],
                  ['serviceFeeRate', 'Service fee %', 'pct', f.serviceFeeRate * 100],
                  [
                    'serviceFeeCapCents',
                    'Service fee cap $',
                    'dollars',
                    f.serviceFeeCapCents / 100,
                  ],
                  ['deliveryFeeCents', 'Delivery fee $', 'dollars', f.deliveryFeeCents / 100],
                  ['minSpendCents', 'Minimum spend $', 'dollars', f.minSpendCents / 100],
                ] as const
              ).map(([field, name, kind, value]) => (
                <label key={field}>
                  {name}
                  <input
                    type="number"
                    min={0}
                    step="any"
                    aria-label={`${APP_NAMES[app]} ${name}`}
                    defaultValue={Number(value.toFixed(2))}
                    onBlur={(e) => setFee(app, field, e.target.value, kind)}
                  />
                </label>
              ))}
            </fieldset>
          );
        })}
      </section>
    </>
  );
}
