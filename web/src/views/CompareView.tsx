import { useState } from 'react';
import { parsePriceCsv } from '../providers/csv-import-adapter.ts';
import type { StoreId } from '../providers/types.ts';
import { formatCents, normalizeUnitPrice } from '../providers/unit-normalizer.ts';
import { STORE_NAMES, allProducts, basketOf, setPrice, upsertQuotes } from '../state.ts';
import { dollarsToCents, type ViewProps } from './shared.ts';

const STORES: StoreId[] = ['aldi', 'woolworths', 'coles', 'chemist_warehouse'];

export function CompareView({ state, update, result, today }: ViewProps) {
  const [productId, setProductId] = useState('');
  const [csv, setCsv] = useState('');
  const [message, setMessage] = useState('');
  const basket = basketOf(state);
  const products = allProducts(state);
  const product = products.find((p) => p.id === productId) ?? basket[0]?.product ?? products[0]!;
  const max = Math.max(...result.allChannelComparisons.map((c) => c.totalLandedCents), 1);
  const split = result.cheapestSplitStore;
  const nameOf = (id: string) => products.find((p) => p.id === id)?.name ?? id;

  const importCsv = () => {
    const known = new Set(products.map((p) => p.id));
    const quotes = parsePriceCsv(csv, today).filter((q) => known.has(q.productId));
    if (quotes.length) {
      update((s) => upsertQuotes(s, quotes));
      setCsv('');
    }
    setMessage(
      quotes.length ? `Imported ${quotes.length} prices.` : 'No usable rows found in that text.',
    );
  };

  return (
    <>
      <section className="card">
        <h2>Ways to get this shop</h2>
        <p className="muted">
          “Estimated” means that store has no price for some items, so the cheapest known price
          elsewhere was used. Don’t rely on those totals.
        </p>
        <ul className="list">
          {result.allChannelComparisons.map((c) => (
            <li key={c.channelId} className="channel">
              <div className="row spread">
                <span>
                  {c.label}
                  {c.missingProductIds.length > 0 && (
                    <span className="tag warn">
                      {c.missingProductIds.length} of {basket.length} estimated
                    </span>
                  )}
                  {!c.meetsMinSpend && (
                    <span className="tag bad">
                      {formatCents(c.minSpendShortfallCents)} under minimum
                    </span>
                  )}
                </span>
                <strong className="money">{formatCents(c.totalLandedCents)}</strong>
              </div>
              <div className="bar">
                <i style={{ width: `${(c.totalLandedCents / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Splitting across stores</h2>
        {result.splitWorthIt ? (
          <p>
            Visiting {split.stores.map((s) => STORE_NAMES[s]).join(' and ')} saves{' '}
            <strong>{formatCents(split.savingsVsBestSingleStoreCents)}</strong>.
          </p>
        ) : (
          <p>Not worth it right now: one store is within $4 of the best split.</p>
        )}
        {result.splitWorthIt &&
          split.stores.map((s) => (
            <details key={s}>
              <summary>{STORE_NAMES[s]} list</summary>
              <ul>
                {split.itemAssignments
                  .filter((a) => a.store === s)
                  .map((a) => (
                    <li key={a.productId}>
                      {nameOf(a.productId)} — {formatCents(a.lineCents)}
                    </li>
                  ))}
              </ul>
            </details>
          ))}
      </section>

      <section className="card">
        <h2>Price book</h2>
        <select
          aria-label="Item to price"
          value={product.id}
          onChange={(e) => setProductId(e.target.value)}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <p className="muted">Type a shelf price and press Enter or tap away to save it.</p>
        {STORES.map((store) => {
          const q = state.quotes.find((x) => x.productId === product.id && x.store === store);
          const unit =
            q &&
            normalizeUnitPrice(q.priceCents, product.packSize, product.unitKind, q.promoPriceCents);
          return (
            <form
              key={`${product.id}-${store}-${q?.priceCents}`}
              className="row price"
              onSubmit={(e) => {
                e.preventDefault();
                (e.currentTarget.elements[0] as HTMLInputElement).blur();
              }}
            >
              <input
                className="short"
                inputMode="decimal"
                aria-label={`${STORE_NAMES[store]} price`}
                placeholder="—"
                defaultValue={q ? (q.priceCents / 100).toFixed(2) : ''}
                onBlur={(e) => {
                  const cents = dollarsToCents(e.target.value);
                  if (cents !== null && cents !== q?.priceCents) {
                    update((s) => setPrice(s, product.id, store, cents, today));
                  }
                }}
              />
              <span className="grow">{STORE_NAMES[store]}</span>
              <span className="muted">
                {q && unit
                  ? `${(unit.normalizedCents / 100).toFixed(unit.normalizedCents < 10 ? 3 : 2)} ${unit.unitLabel} · ${
                      q.source === 'local_seed' ? 'starter estimate' : `checked ${q.observedAt}`
                    }`
                  : 'no price'}
              </span>
            </form>
          );
        })}
      </section>

      <section className="card">
        <h2>Import prices</h2>
        <p className="muted">
          One per line: <code>productId,store,priceCents,promoPriceCents,promoEndsAt</code> — for
          example <code>eggs-12pk,coles,650</code>
        </p>
        <textarea
          rows={4}
          aria-label="Price CSV"
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
        />
        <input
          type="file"
          accept=".csv,text/csv"
          aria-label="Price CSV file"
          onChange={(e) => void e.target.files?.[0]?.text().then(setCsv)}
        />
        <button disabled={!csv.trim()} onClick={importCsv}>
          Import
        </button>
        <p role="status">{message}</p>
      </section>
    </>
  );
}
