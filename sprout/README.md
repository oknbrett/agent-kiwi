# 🌱 Sprout — Calorie & nutrition tracker

A polished, mobile-first clone of a calorie & macro tracking app (in the style of
Virtuagym's *Calories and nutrition tracker*), built with React + TypeScript + Vite.
Everything runs client-side; your diary is persisted to `localStorage` and never
leaves the device.

## Features

- **Diary** — daily calorie budget card ("You can still eat X calories"), progress
  bar, calories-burned pill, and three animated macro rings (carbs / protein / fat)
  with gram goals. Meal sections (breakfast, lunch, dinner, snacks) with per-meal
  totals, plus a dismissible rotating *Tip of the day*.
- **Log food** — searchable product catalogue (40+ seeded Dutch supermarket products
  and meals), tabs for *All products / Meals / Favorites / Created by me*, recents
  ordering, and a bottom pill bar (AI scan / Search / Barcode).
- **Food detail** — live-updating stat chips (calories, carbs, protein, fat),
  amount + portion picker (bottom sheet, including "Add a new portion"),
  "Eaten for" meal selector, collapsible nutrition info (sugars, kJ, fiber,
  saturated fat, salt), and a "How to burn X calories" card (walk / bike / run).
- **Workouts** — log activities from the burned-calories pill; burned calories
  extend the daily budget.
- **Groceries** — a checklist you can add to from any product page.
- **Me** — profile, day streak / weekly average / days-logged tiles, a 7-day
  overview, and editable calorie & macro goals.
- **Custom products** — create your own foods with nutrition per 100 g and a
  default portion.
- Light & dark theme, Dutch-style number formatting (`2.504 kcal`), diary
  date navigation, full persistence.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The build is a **single self-contained HTML file** (`dist/index.html`, via
`vite-plugin-singlefile`) — open it anywhere, no server needed.
