import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('SmartShop AU App', () => {
  it('renders the main heading and medical boundary disclaimer', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /SmartShop AU — Fortnight Budget Optimizer/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/does not prescribe medical dosages/i)).toBeInTheDocument();
  });
});
