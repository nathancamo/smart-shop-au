import { useState } from 'react';
import { defaultState, parseBackup, type AppState } from '../state.ts';
import { dollarsToCents, type ViewProps } from './shared.ts';

export function SettingsView({ state, update, today }: ViewProps) {
  const [message, setMessage] = useState('');

  const budget = (key: 'targetCents' | 'ceilingCents', label: string) => (
    <label className="row">
      <span className="grow">{label} ($ per fortnight)</span>
      <input
        key={state[key]}
        className="short"
        inputMode="decimal"
        defaultValue={(state[key] / 100).toFixed(2)}
        onBlur={(e) => {
          const cents = dollarsToCents(e.target.value);
          if (cents !== null) update((s) => ({ ...s, [key]: cents }));
        }}
      />
    </label>
  );

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartshop-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section className="card">
        <h2>Budget</h2>
        {budget('targetCents', 'Target')}
        {budget('ceilingCents', 'Hard ceiling')}
      </section>
      <section className="card">
        <h2>Appearance</h2>
        <select
          aria-label="Theme"
          value={state.theme}
          onChange={(e) => update((s) => ({ ...s, theme: e.target.value as AppState['theme'] }))}
        >
          <option value="system">Match my device</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </section>
      <section className="card">
        <h2>Your data</h2>
        <p className="muted">
          Saved only in this browser. A backup file also moves your list to another device.
        </p>
        <button onClick={download}>Download backup</button>
        <label>
          Restore from a backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) =>
              void e.target.files?.[0]?.text().then((text) => {
                const restored = parseBackup(text);
                if (restored) update(() => restored);
                setMessage(restored ? 'Backup restored.' : 'That file is not a SmartShop backup.');
              })
            }
          />
        </label>
        <button
          className="danger"
          onClick={() => {
            if (window.confirm('Reset everything back to the starter data?')) {
              update(() => defaultState(today));
            }
          }}
        >
          Reset to starter data
        </button>
        <p role="status">{message}</p>
      </section>
      <section className="card">
        <h2>Free food & support</h2>
        <ul>
          <li>Ask Izzy (askizzy.org.au) — anonymous local free food, meals, housing & AOD help</li>
          <li>Foodbank Australia & OzHarvest Markets — free surplus groceries & pantry staples</li>
          <li>DirectLine / ADIS (24/7 confidential AOD support) — Emergency: 000</li>
        </ul>
      </section>
    </>
  );
}
