import { useState } from 'react';
import type { ProductRecord, StoreId } from '../providers/types.ts';
import { formatCents } from '../providers/unit-normalizer.ts';
import {
  STORE_NAMES,
  addCustomProduct,
  addToList,
  allProducts,
  basketOf,
  finishShop,
  loadPlan,
  setQuantity,
  toggleChecked,
} from '../state.ts';
import { dollarsToCents, type ViewProps } from './shared.ts';

const AISLES: Array<[ProductRecord['category'], string]> = [
  ['pet', '🐈 Cats'],
  ['produce', '🥕 Fruit & veg'],
  ['protein', '🍗 Protein'],
  ['dairy', '🥛 Dairy'],
  ['pantry', '🥫 Pantry'],
  ['hydration', '🍲 Stock & drinks'],
  ['household', '🧻 Household'],
  ['vitamin', '💊 Vitamins'],
];

export function ShopView({ state, update, result, today }: ViewProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const store = result.cheapestSingleStore.store;
  const basket = basketOf(state);
  const unlisted = allProducts(state).filter((p) => !state.list.some((l) => l.productId === p.id));
  const done = basket.filter((i) => state.checked.includes(i.product.id)).length;
  const customCents = dollarsToCents(price);

  /** Same fallback as the optimiser: this store's price, else the cheapest known one. */
  const unitPrice = (id: string) => {
    const quotes = state.quotes.filter((q) => q.productId === id);
    const own = quotes.find((q) => q.store === store);
    const effective = (q: (typeof quotes)[number]) =>
      q.promoPriceCents && q.promoPriceCents < q.priceCents ? q.promoPriceCents : q.priceCents;
    if (own) return { cents: effective(own), estimated: false };
    return quotes.length
      ? { cents: Math.min(...quotes.map(effective)), estimated: true }
      : { cents: 0, estimated: true };
  };

  return (
    <>
      <section className="card">
        <div className="row spread">
          <h2>Shopping list</h2>
          <div className="row">
            <button className="ghost" onClick={() => update((s) => loadPlan(s, '100'))}>
              Load $100 plan
            </button>
            <button className="ghost" onClick={() => update((s) => loadPlan(s, '150'))}>
              Load $150 plan
            </button>
          </div>
        </div>
        <p className="muted">
          {done} of {basket.length} in the trolley · prices for {STORE_NAMES[store]}
        </p>
        <progress value={done} max={basket.length || 1} aria-label="Items in trolley" />

        {AISLES.map(([category, label]) => {
          const items = basket.filter((i) => i.product.category === category);
          if (!items.length) return null;
          return (
            <div key={category}>
              <h3>{label}</h3>
              <ul className="list">
                {items.map(({ product, quantity }) => {
                  const { cents, estimated } = unitPrice(product.id);
                  const checked = state.checked.includes(product.id);
                  return (
                    <li key={product.id} className={checked ? 'item done' : 'item'}>
                      <label className="tick">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => update((s) => toggleChecked(s, product.id))}
                        />
                        <span>
                          {product.name}
                          {product.nonNegotiable && <span className="tag">locked</span>}
                          {estimated && <span className="tag warn">estimate</span>}
                        </span>
                      </label>
                      <div className="stepper">
                        <button
                          className="ghost"
                          aria-label={`Less ${product.name}`}
                          disabled={product.nonNegotiable && quantity <= 1}
                          onClick={() => update((s) => setQuantity(s, product.id, quantity - 1))}
                        >
                          −
                        </button>
                        <span>{quantity}</span>
                        <button
                          className="ghost"
                          aria-label={`More ${product.name}`}
                          onClick={() => update((s) => setQuantity(s, product.id, quantity + 1))}
                        >
                          +
                        </button>
                      </div>
                      <span className="money">{formatCents(cents * quantity)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        {!basket.length && <p>Your list is empty. Load a plan or add items below.</p>}

        <button
          className="wide"
          disabled={!done}
          onClick={() => {
            const total = result.cheapestSingleStore.totalLandedCents;
            if (window.confirm(`Finish this shop and record ${formatCents(total)}?`)) {
              update((s) => finishShop(s, today, total));
            }
          }}
        >
          Finish shop
        </button>
      </section>

      <section className="card">
        <h2>Add something</h2>
        <select
          aria-label="Add a known item"
          value=""
          onChange={(e) => {
            const id = e.target.value;
            if (id) update((s) => addToList(s, id));
          }}
        >
          <option value="">Pick a known item…</option>
          {unlisted.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || customCents === null) return;
            const at: StoreId = store;
            update((s) => addCustomProduct(s, name.trim(), at, customCents));
            setName('');
            setPrice('');
          }}
        >
          <input
            className="grow"
            aria-label="New item name"
            placeholder="Something else"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="short"
            aria-label="New item price in dollars"
            inputMode="decimal"
            placeholder="$"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <button disabled={!name.trim() || customCents === null}>Add</button>
        </form>
      </section>
    </>
  );
}
