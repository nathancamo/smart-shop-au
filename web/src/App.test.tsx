import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('SmartShop AU App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = () => {};
    window.innerWidth = 1024;
  });
  afterEach(cleanup);

  const open = (name: RegExp) =>
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Desktop sections' })).getByRole('button', {
        name,
      }),
    );
  const clickButton = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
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
    open(/Shopping list/);
    clickButton(/More Rolled Oats/);
    expect(screen.getAllByText('$101.29').length).toBeGreaterThan(0);
    first.unmount();
    render(<App />);
    unlock();
    expect(screen.getAllByText('$101.29').length).toBeGreaterThan(0);
  });

  it('opens every section', () => {
    render(<App />);
    unlock();
    for (const [tab, heading] of [
      [/Overview/, 'This fortnight’s stocktake'],
      [/Shopping list/, 'Shopping list'],
      [/Compare/, 'Price book'],
      [/Cats & pantry/, 'Past shops'],
      [/Meals/, /Vitamins/],
      [/Products/, 'Product price book'],
      [/History/, 'No completed shops yet'],
      [/Settings/, 'Your data'],
    ] as const) {
      open(tab);
      expect(screen.getAllByRole('heading', { name: heading }).length).toBeGreaterThan(0);
    }
  });

  it('keeps the shopping list as the mobile starting view', () => {
    window.innerWidth = 500;
    render(<App />);
    unlock();
    expect(screen.getAllByRole('heading', { name: 'Shopping list' }).length).toBeGreaterThan(0);
    const mobileNav = within(screen.getByRole('navigation', { name: 'Mobile sections' }));
    expect(mobileNav.getByRole('button', { name: 'Shopping list' })).toBeInTheDocument();
    expect(mobileNav.queryByRole('button', { name: 'Products' })).not.toBeInTheDocument();
  });

  it('filters the product catalogue by product name', () => {
    render(<App />);
    unlock();
    open(/Products/);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), {
      target: { value: 'oats' },
    });
    expect(screen.getByRole('row', { name: /Rolled Oats/ })).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /Tuna/ })).not.toBeInTheDocument();
  });
  it('compares a pasted temp shop list across stores and delivery apps', () => {
    render(<App />);
    unlock();
    open(/Temp shop/);

    fireEvent.change(screen.getByLabelText('Paste your list'), {
      target: { value: '2x milk\nunicorn tears' },
    });
    clickButton(/Add list/);

    expect(screen.getByText(/Added 2 items/)).toBeInTheDocument();
    expect(screen.getByText(/1 had no catalogue match/)).toBeInTheDocument();
    expect(screen.getByText(/Cheapest single order/)).toBeInTheDocument();
    expect(screen.getAllByText(/under minimum|estimated|no price/).length).toBeGreaterThan(0);

    const price = screen.getByLabelText('unicorn tears price at ALDI on DoorDash');
    fireEvent.change(price, { target: { value: '9.50' } });
    fireEvent.blur(price);
    expect(screen.getByLabelText('unicorn tears price at ALDI on DoorDash')).toHaveValue('9.50');

    clickButton(/Clear list/);
    expect(screen.getByText(/Nothing here yet/)).toBeInTheDocument();
  });
});
