import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('SmartShop AU App', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  const open = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));

  it('renders the heading, and the medical disclaimer under Meals', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /SmartShop AU — Fortnight Budget Optimizer/i }),
    ).toBeInTheDocument();
    open(/Meals/);
    expect(screen.getByText(/does not prescribe medical dosages/i)).toBeInTheDocument();
  });

  it('updates the total from the list and remembers it', () => {
    const first = render(<App />);
    open(/More Rolled Oats/);
    expect(screen.getByText('$101.29')).toBeInTheDocument();
    first.unmount();
    render(<App />);
    expect(screen.getByText('$101.29')).toBeInTheDocument();
  });

  it('opens every section', () => {
    render(<App />);
    for (const [tab, heading] of [
      [/Compare/, 'Price book'],
      [/Cats & pantry/, 'Past shops'],
      [/Settings/, 'Your data'],
    ] as const) {
      open(tab);
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    }
  });
});
