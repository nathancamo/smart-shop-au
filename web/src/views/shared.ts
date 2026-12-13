import type { OptimizationResult } from '../engine/optimizer.ts';
import type { AppState } from '../state.ts';

export type SectionId =
  | 'dashboard'
  | 'shop'
  | 'compare'
  | 'tempshop'
  | 'pantry'
  | 'meals'
  | 'products'
  | 'history'
  | 'settings';

export type Update = (fn: (s: AppState) => AppState) => void;

export interface ViewProps {
  state: AppState;
  update: Update;
  result: OptimizationResult;
  today: string;
  navigate: (section: SectionId) => void;
}

export function dollarsToCents(text: string): number | null {
  const n = Number(text.replace(/[$\s]/g, ''));
  return text.trim() !== '' && Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}
