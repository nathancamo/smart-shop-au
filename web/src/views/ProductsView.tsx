import { useState } from 'react';
import { formatCents, normalizeUnitPrice } from '../providers/unit-normalizer.ts';
import type { ProductRecord, StorePriceQuote } from '../providers/types.ts';
import { addToList, allProducts, STORE_NAMES } from '../state.ts';
import type { ViewProps } from './shared.ts';

const CATEGORIES: Array<[ProductRecord['category'], string]> = [
  ['pet', 'Cats'],
  ['produce', 'Fruit & veg'],
  ['protein', 'Protein'],
  ['dairy', 'Dairy'],
  ['pantry', 'Pantry'],
  ['hydration', 'Stock & drinks'],
  ['household', 'Household'],
  ['vitamin', 'Vitamins'],
];

type ProductPrice = {
  quote: StorePriceQuote;
  cents: number;
  normalizedCents: number;
  unitLabel: string;
};

function bestPrice(product: ProductRecord, quotes: StorePriceQuote[]): ProductPrice | null {
  const quote = quotes
    .filter((item) => item.productId === product.id)
    .reduce<StorePriceQuote | null>((best, item) => {
      const current = item.promoPriceCents && item.promoPriceCents < item.priceCents
        ? item.promoPriceCents
        : item.priceCents;
      const bestCents = best
        ? best.promoPriceCents && best.promoPriceCents < best.priceCents
          ? best.promoPriceCents
          : best.priceCents
        : Infinity;
      return current < bestCents ? item : best;
    }, null);

  if (!quote) return null;
  const normalized = normalizeUnitPrice(
    quote.priceCents,
    product.packSize,
    product.unitKind,
    quote.promoPriceCents,
  );
  return {
    quote,
    cents: normalized.effectivePriceCents,
    normalizedCents: normalized.normalizedCents,
    unitLabel: normalized.unitLabel,
  };
}

function priceSourceLabel(quote: StorePriceQuote): string {
  if (quote.source === 'local_seed') return 'starter estimate';
  if (quote.source === 'manual_override') return 'your price';
  if (quote.source === 'csv_import') return `imported ${quote.observedAt}`;
  return `checked ${quote.observedAt}`;
}

export function ProductsView({ state, update }: ViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<'name' | 'price'>('name');
  const products = allProducts(state);
  const prices = new Map(
    products.map((product) => [product.id, bestPrice(product, state.quotes)]),
  );
  const queryText = query.trim().toLocaleLowerCase();
  const filtered = products
    .filter((product) => category === 'all' || product.category === category)
    .filter((product) => product.name.toLocaleLowerCase().includes(queryText))
    .sort((a, b) => {
      if (sort === 'price') {
        const aPrice = prices.get(a.id)?.cents ?? Infinity;
        const bPrice = prices.get(b.id)?.cents ?? Infinity;
        return aPrice - bPrice || a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });
  const pricedCount = products.filter((product) => prices.get(product.id)).length;

  return (
    <>
      <section className="card product-controls">
        <div className="product-controls__intro">
          <h2>Product price book</h2>
          <p className="muted">
            {pricedCount} of {products.length} products have a known price. These are saved quotes, not live retailer prices.
          </p>
        </div>
        <label className="product-search">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            placeholder="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="product-filter">
          <span className="sr-only">Filter by category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
          </select>
        </label>
        <label className="product-sort">
          <span className="sr-only">Sort products</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value === 'price' ? 'price' : 'name')}
          >
            <option value="name">Name A–Z</option>
            <option value="price">Lowest price first</option>
          </select>
        </label>
      </section>

      <section className="card product-catalog">
        <div className="section-heading">
          <h2>{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</h2>
          <span className="muted">Best saved price · unit cost</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Category</th>
                <th scope="col">Best saved price</th>
                <th scope="col">Unit price</th>
                <th scope="col">List</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const price = prices.get(product.id);
                const onList = state.list.some((item) => item.productId === product.id);
                return (
                  <tr key={product.id}>
                    <td className="product-name">
                      <strong>{product.name}</strong>
                      {product.nonNegotiable && <span className="tag">essential</span>}
                    </td>
                    <td>{CATEGORIES.find(([id]) => id === product.category)?.[1] ?? product.category}</td>
                    <td>
                      {price ? (
                        <>
                          <strong className="money">{formatCents(price.cents)}</strong>
                          <small className="table-note">{STORE_NAMES[price.quote.store]}</small>
                          <small className="table-note">{priceSourceLabel(price.quote)}</small>
                        </>
                      ) : <span className="tag warn">No price</span>}
                    </td>
                    <td>
                      {price ? (
                        <><span className="money">{formatCents(price.normalizedCents)}</span><small className="table-note">{price.unitLabel}</small></>
                      ) : <span className="muted">—</span>}
                    </td>
                    <td>
                      <button
                        className={onList ? 'ghost product-add is-listed' : 'ghost product-add'}
                        disabled={onList}
                        onClick={() => update((current) => addToList(current, product.id))}
                      >
                        {onList ? 'On list' : 'Add'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="empty-note">No products match those filters. Try another name or category.</p>
          )}
        </div>
      </section>
    </>
  );
}
