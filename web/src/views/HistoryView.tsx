import { formatCents } from '../providers/unit-normalizer.ts';
import type { ViewProps } from './shared.ts';

export function HistoryView({ state, navigate }: ViewProps) {
  const shops = state.history;
  const latestShop = shops[0];
  const average = shops.length
    ? Math.round(shops.reduce((sum, shop) => sum + shop.totalCents, 0) / shops.length)
    : 0;
  const maximum = Math.max(...shops.map((shop) => shop.totalCents), 1);
  const exportHistory = () => {
    const rows = [
      ['date', 'total_cents', 'item_count'],
      ...shops.map((shop) => [shop.date, String(shop.totalCents), String(shop.itemCount)]),
    ];
    const csv = rows.map((row) => row.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smartshop-spending-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!latestShop) {
    return (
      <section className="card empty-state">
        <span className="empty-state__mark" aria-hidden="true">—</span>
        <h2>No completed shops yet</h2>
        <p className="muted">Record a shop to start building your spending history. Past shops stay in this browser.</p>
        <button onClick={() => navigate('shop')}>Go to shopping list <span aria-hidden="true">→</span></button>
      </section>
    );
  }

  return (
    <>
      <section className="card history-summary">
        <div>
          <span className="stocktake-cell__label">Recorded shops</span>
          <strong>{shops.length}</strong>
        </div>
        <div>
          <span className="stocktake-cell__label">Average spend</span>
          <strong>{formatCents(average)}</strong>
        </div>
        <div>
          <span className="stocktake-cell__label">Latest shop</span>
          <strong>{formatCents(latestShop.totalCents)}</strong>
          <span className="stocktake-cell__note">{latestShop.date}</span>
        </div>
        <button className="ghost" onClick={exportHistory}>Download CSV</button>
      </section>

      <section className="card history-chart">
        <div className="section-heading">
          <div>
            <h2>Shop totals</h2>
            <p className="muted">Most recent first · recorded totals only</p>
          </div>
        </div>
        <ol className="history-bars">
          {shops.slice(0, 12).map((shop, index) => (
            <li className="history-bars__row" key={`${shop.date}-${index}`}>
              <span className="history-bars__date">{shop.date}</span>
              <div
                className="history-bars__track"
                role="img"
                aria-label={`${shop.date}: ${formatCents(shop.totalCents)}`}
              >
                <span style={{ width: `${Math.max((shop.totalCents / maximum) * 100, 2)}%` }} />
              </div>
              <strong className="money">{formatCents(shop.totalCents)}</strong>
              <span className="history-bars__items">{shop.itemCount} items</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card history-ledger">
        <div className="section-heading">
          <div>
            <h2>Shop ledger</h2>
            <p className="muted">A simple record of completed shops.</p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th scope="col">Date</th><th scope="col">Items checked</th><th scope="col">Total</th></tr>
            </thead>
            <tbody>
              {shops.map((shop, index) => (
                <tr key={`${shop.date}-${index}`}>
                  <td>{shop.date}</td>
                  <td>{shop.itemCount}</td>
                  <td className="money">{formatCents(shop.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
