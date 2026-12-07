import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('SmartShop AU App', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  const open = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
  const unlock = () =>
    fireEvent.change(screen.getByLabelText('Secret answer'), {
      target: { value: '28' },
    });

  it('keeps the app hidden until the exact secret answer is entered', () => {
    render(<App />);
    expect(screen.queryByRole('heading', { name: /SmartShop AU/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Secret answer'), {
      target: { value: '27' },
    });
    expect(screen.queryByRole('heading', { name: /SmartShop AU/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Secret answer'), {
      target: { value: '28' },
    });
    expect(screen.getByRole('heading', { name: /SmartShop AU/i })).toBeInTheDocument();
  });

  it('renders the heading, and the medical disclaimer under Meals', () => {
    render(<App />);
    unlock();
    expect(
      screen.getByRole('heading', { name: /SmartShop AU — Fortnight Budget Optimizer/i }),
    ).toBeInTheDocument();
    open(/Meals/);
    expect(screen.getByText(/does not prescribe medical dosages/i)).toBeInTheDocument();
  });

  it('updates the total from the list and remembers it', () => {
    const first = render(<App />);
    unlock();
    open(/More Rolled Oats/);
    expect(screen.getByText('$101.29')).toBeInTheDocument();
    first.unmount();
    render(<App />);
    unlock();
    expect(screen.getByText('$101.29')).toBeInTheDocument();
  });

  it('opens every section', () => {
    render(<App />);
    unlock();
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
