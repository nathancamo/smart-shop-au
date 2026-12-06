-- SmartShop AU Local SQLite Schema
-- 100% on-device storage; WAL mode enabled in db.ts for concurrent reads & crash safety.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'protein' | 'produce' | 'pantry' | 'dairy' | 'pet' | 'household' | 'vitamin' | 'hydration'
  unit_kind TEXT NOT NULL, -- 'g' | 'ml' | 'sheet' | 'wash' | 'serve' | 'unit'
  pack_size REAL NOT NULL,
  bariatric_friendly INTEGER NOT NULL DEFAULT 0, -- 0 or 1
  low_appetite_friendly INTEGER NOT NULL DEFAULT 0, -- 0 or 1
  low_sugar INTEGER NOT NULL DEFAULT 1, -- 0 or 1
  non_negotiable INTEGER NOT NULL DEFAULT 0, -- 1 for 2-cat essentials
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS store_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  store TEXT NOT NULL, -- 'woolworths' | 'coles' | 'aldi' | 'chemist_warehouse'
  price_cents INTEGER NOT NULL,
  promo_price_cents INTEGER,
  promo_ends_at TEXT, -- ISO date (Wednesday-Tuesday cycle)
  source TEXT NOT NULL, -- 'local_seed' | 'public_catalogue' | 'csv_import' | 'manual_override'
  observed_at TEXT NOT NULL,
  UNIQUE(product_id, store)
);

CREATE TABLE IF NOT EXISTS essentials_cadence (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  cadence_days INTEGER NOT NULL,
  last_bought_at TEXT NOT NULL,
  is_pet_essential INTEGER NOT NULL DEFAULT 0,
  estimated_remaining_pct INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS pantry_inventory (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  quantity_on_hand REAL NOT NULL DEFAULT 0,
  unit_label TEXT NOT NULL,
  expires_at TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS supplement_schedule (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  pack_price_cents INTEGER NOT NULL,
  pack_source TEXT NOT NULL, -- 'chemist_warehouse_half_price' | 'supermarket_own_brand'
  serves_per_pack INTEGER NOT NULL,
  serves_per_fortnight INTEGER NOT NULL,
  separation_note TEXT, -- e.g. 'Take >= 2h apart from Iron'
  stock_remaining_serves INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS household_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
