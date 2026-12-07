---
name: "SmartShop AU"
description: "A kitchen stocktake sheet for planning and completing a local fortnightly household shop."
colors:
  page: "#e6e9e3"
  paper: "#f5f4ec"
  paper-bright: "#fffefa"
  ink: "#171b21"
  muted: "#586163"
  rule: "#cbd1cb"
  lime: "#b8e63e"
  lime-deep: "#88ba20"
  blue: "#3a68cb"
  warn: "#815c00"
  bad: "#a53b2c"
  warning-surface: "#f2cf66"
  over-surface: "#f2a299"
  warning-border: "#b18829"
  warning-ink: "#49401f"
  page-dark: "#171b21"
  paper-dark: "#20262c"
  paper-bright-dark: "#282f35"
  ink-dark: "#f5f4ec"
  muted-dark: "#b2b8b3"
  rule-dark: "#424a49"
  lime-deep-dark: "#d3f780"
  blue-dark: "#91aef7"
  warn-dark: "#f2cf66"
  bad-dark: "#ff9a8b"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(2.2rem, 4vw, 3.4rem)"
    fontWeight: 850
    lineHeight: 1
    letterSpacing: "-0.07em"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.4rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.18rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "0.62rem"
    fontWeight: 800
    lineHeight: 1.5
    letterSpacing: "0.12em"
rounded:
  field: "3px"
  tag: "2px"
  circular: "50%"
  square: "0px"
spacing:
  xs: "0.55rem"
  sm: "0.85rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.5rem 0.85rem"
  button-primary-hover:
    backgroundColor: "{colors.lime-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
  input:
    backgroundColor: "{colors.paper-bright}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.55rem 0.7rem"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "1.2rem"
---

# Design System: SmartShop AU

## Overview

**Creative North Star: "The Kitchen Stocktake Sheet"**

SmartShop AU presents planning and shopping work as a practical household ledger: graphitic ink, pale stock-sheet surfaces, fluorescent-lime tally marks, and cobalt-pencil price notes. The desktop shell makes the budget and workspace visible at once; mobile narrows to the shopping workflow and a fixed five-section dock.

**Key Characteristics:**
- Ledger-like rows, ruled boundaries, and tabular prices
- Lime for active totals and primary actions
- Cobalt links and focus rings for secondary affordances
- Flat, functional surfaces rather than decorative elevation

## Colors

The palette pairs a warm, neutral stock-sheet field with graphite text and sparse operational accents.

### Primary
- **Fluorescent Lime** (`#b8e63e`): Budget hero, primary buttons, active mobile navigation, and progress accents.
- **Graphite Ink** (`#171b21`): Primary text and the dark desktop sidebar.

### Secondary
- **Cobalt Pencil** (`#3a68cb`): Focus rings and text actions.
- **Tally Green** (`#88ba20`): Hover lime, checked progress, and positive status bars.

### Neutral
- **Stock Page** (`#e6e9e3`): App canvas.
- **Clipboard Paper** (`#f5f4ec`): Cards and light surfaces.
- **Bright Paper** (`#fffefa`): Inputs and product/grid cards.
- **Pencil Grey** (`#586163`): Secondary text.
- **Ledger Rule** (`#cbd1cb`): Dividers and quiet borders.

### Named Rules
**The Lime-Only-For-Action Rule.** Lime marks the live budget, primary action, or active navigation; it does not become a general card tint.

**The Estimate-Always-Visible Rule.** Missing or starter prices use the warm warning tag or copy rather than being represented as confirmed live pricing.

## Typography

**Display Font:** Inter (with the project's sans-serif system fallbacks)
**Body Font:** Inter (with the project's sans-serif system fallbacks)
**Label Font:** Same sans-serif stack, uppercase with tracked labels where used

**Character:** Compact, highly legible, and task-forward. Headings use tight letter spacing and tabular numerals keep budget values aligned.

### Hierarchy
- **Display** (850, `clamp(2.2rem, 4vw, 3.4rem)`, line-height 1): Hero budget amount.
- **Headline** (800, `1.4rem`, line-height 1.2): Desktop topbar title.
- **Title** (700, `1.18rem`, line-height 1.25): Section and card headings.
- **Body** (default root size, line-height 1.5): Operational copy and forms.
- **Label** (800, `0.62rem`, letter-spacing `0.12em`): Tracked navigation and column labels.

### Named Rules
**The Tabular-Amount Rule.** Money totals and budget figures use tabular numerals; large totals use tight negative tracking.

## Layout

Desktop uses a fixed `15.5rem` sidebar (`13.5rem` at widths below `1051px`) and an offset app body. The main container is centered to `1500px`, with `1.25rem`–`2.75rem` responsive horizontal padding and a two-column `view-layout` grid. Dashboard stocktake and recent-shop regions span the full grid.

Below `761px`, the sidebar and desktop title meta disappear, the page becomes a one-column stack, and the five mobile tabs stay fixed at the bottom. The mobile dock retains Shop, Compare, Pantry, Meals, and Settings only; desktop navigation also exposes Overview, Products, and History. The stocktake grid collapses from three columns to one on mobile.

## Elevation & Depth

The system is flat by default: no shadow vocabulary is implemented. Depth comes from page/paper contrast, ruled borders, and a short list of filled status surfaces.

## Shapes

Controls use a `3px` corner; tags use `2px`. Cards, stocktake grids, and ledger regions are square. Circular forms are reserved for status dots and nav counts.

## Components

### Buttons
- **Shape:** `3px` radius; `0.5rem 0.85rem` primary padding; minimum height `2.7rem`.
- **Primary:** Fluorescent lime background, graphite text, ink border.
- **Hover / Focus:** Lime deepens to `#88ba20` or `#d3f780` in dark theme; focus uses a `3px` cobalt ring with `3px` offset.
- **Ghost:** Transparent with a ledger-rule border; hover restores a bright paper/bright-dark surface.
- **Danger:** Transparent background with the bad/red text and border.

### Inputs
- **Style:** Bright paper background, ledger-rule border, `3px` radius, `0.55rem 0.7rem` padding.
- **Focus:** Ink border plus the global cobalt focus ring.
- **Disabled:** `0.55` opacity and default cursor.

### Navigation
- **Desktop:** Dark graphite fixed sidebar with tracked labels; active item has a lime fill and graphite text.
- **Mobile:** Fixed bottom dock, compact icon plus label; active item uses the lime surface.

### Chips / Tags
- **Style:** `2px` radius, quiet rule border, muted text.
- **Warning:** Warm yellow fill or warning border/text for running-low and estimated prices.
- **Bad:** Red/bad text and border for shortages or over-budget states.

### Cards / Containers
- **Corner Style:** Square (`0px`).
- **Background:** Clipboard paper, with bright paper for grid/catalog sub-cards.
- **Border:** `1px solid` ledger rule.
- **Internal Padding:** `1.2rem` (`1rem` on mobile).

### Stocktake Grid
- A ruled, three-column desktop grid: item count, price coverage, and running-low essentials.
- The low-essentials cell may use the warm warning fill; the grid becomes one column on mobile.

## Do's and Don'ts

### Do:
- **Do** lead budget screens with the real estimated total and keep target/ceiling limits visible.
- **Do** use lime for active, completed, or primary actions rather than decorative emphasis.
- **Do** show missing prices, starter estimates, and browser-local records explicitly.
- **Do** preserve tabular column treatment and ruled boundaries in desktop data surfaces.
- **Do** retain the fixed five-tab mobile workflow and core mobile functionality.

### Don't:
- **Don't** imply that catalogue or comparison prices are live retailer data.
- **Don't** use shadows or elevated cards as the default depth system.
- **Don't** replace the mobile workflow with desktop-only overview, product, or history views.
- **Don't** hide the medical disclaimer or safety guidance in the meals and vitamins experience.
