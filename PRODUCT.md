# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary users are this household: three adults and two cats, planning fortnightly groceries and essentials.

## Product Purpose

SmartShop AU helps the household build a grocery plan, compare its estimated cost across Australian retailers and delivery options, and keep the shop within a fortnightly budget.

## Positioning

It combines basket-level landed-cost optimization with pantry cadence reminders and household-specific meal guidance, including non-negotiable cat essentials.

## Operating Context

The household plans a fortnightly shop, checks items off while shopping, and records completed shops to track spending. Prices can be edited or imported from CSV. App state is saved in the current browser and can be backed up or restored as a JSON file.

## Capabilities and Constraints

- Preserve the existing shopping, comparison, pantry, meal, product-price, history, and settings workflows.
- Keep budget and delivery-cost calculations, price estimates, and missing-price uncertainty visible.
- Cat essentials remain non-negotiable in the shopping workflow.
- Preserve the medical disclaimer and existing safety boundaries in meal and supplement guidance.
- Product and price data are based on the app's local catalogue, entered prices, and imports; do not imply live retailer pricing.
- State remains browser-local with the existing backup and restore workflow.
- Desktop layout adapts to a wide viewport; narrow screens retain the existing mobile workflow.
- The app remains access-gated.

## Brand Commitments

Keep the product name “SmartShop AU” and the Australian household and retailer context.

## Evidence on Hand

- Existing feature implementation in `web/src/views/`.
- Basket, quote, and household essentials data in `web/src/engine/sample-fortnight-data.ts`.
- Local persistence and backup parsing in `web/src/state.ts`.
- No live retailer data feed is established by the current product implementation.

## Product Principles

- Make a complete fortnightly shop easy to plan and finish.
- Show estimates and price coverage honestly.
- Protect essential household and pet needs.
- Keep personal planning data in the user's browser.
