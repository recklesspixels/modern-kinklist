# Modern Kinklist

A kink/interest rating list web app. Based on [kinklist-v2](https://github.com/Goctionni/kinklist-v2) with updated categories, rating scales, and image export options. Modernized from Vue 2 + TypeScript (class components) to Vue 3 + TypeScript (Composition API) with Vite.

## Tech Stack

- Vue 3 with `<script setup lang="ts">` and Composition API
- TypeScript 5.8
- Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite` plugin, `@theme` tokens in [src/app.css](src/app.css))
- Inter Variable font via `@fontsource-variable/inter`

## Prerequisites

- Node.js 20+
- npm

## Getting Started

```sh
npm install
npm run dev
```

The dev server prints a local URL — open it in your browser.

## Scripts

- `npm run dev` — start the Vite dev server with hot reload
- `npm run build` — type-check (`vue-tsc`) and build for production into `dist/`
- `npm run preview` — serve the production build locally for smoke testing

## Deployment

Pushes to `main` are built and deployed to GitHub Pages via [.github/workflows/deploy.yml](.github/workflows/deploy.yml). To enable, set **Settings → Pages → Source** to **GitHub Actions** in the repo.

The app is fully client-side (state persists in `localStorage`), so any static host works.

## Presets

**Rating Presets** (defined in [src/data/default.ts](src/data/default.ts)):

Modern (Default):

| Rating | Color |
|--------|---------|
| Hell Yes | `#00bacf` |
| Into It | `#00cf30` |
| Ask Me First | `#000000` |
| Rather Not | `#fcc400` |
| Hard Limit | `#ca0001` |

Classic:

| Rating | Color |
|--------|---------|
| No Preference | `#000000` |
| Favorite | `#6db5fe` |
| Like | `#23fd22` |
| Okay | `#fdfd6b` |
| Maybe | `#db6c00` |
| No | `#920000` |

Simple:

| Rating | Color |
|--------|---------|
| Yes | `#00cf30` |
| Ask Me First | `#000000` |
| No | `#ca0001` |

**Category Presets:** `Full` (default) and `Standard`. Selectable via the Edit Structure dialog.

## CSS Conventions

- **Tailwind utility-first.** No `<style>` blocks in Vue components. All styling is inline utilities (e.g. `class="text-base font-medium text-text-primary"`).
- **Theme tokens.** Colors/spacing/font sizes come from the `@theme` block in [src/app.css](src/app.css) — reference them via semantic names (`bg-surface-card`, `text-text-primary`, `border-border`) rather than raw Tailwind palette (`bg-white`, `text-gray-900`).
- **Dark mode.** Activated by adding `class="dark"` to `<html>`. Dark overrides live in the `.dark { ... }` block in [src/app.css](src/app.css). `@custom-variant dark` is defined there; use `dark:` prefix in Vue templates.
- **No `!important`** — ever.
- **Global CSS in [src/app.css](src/app.css)** is limited to: base reset, `.sr-only`, and the tooltip system (shown via `button:hover > .tooltip`).

## Component Conventions

- **Buttons:** Same `font-weight` on all buttons (500). Differentiate primary vs secondary with color only, never weight.
- **Dialogs:** No X close button. All dialogs dismiss via Cancel/OK footer buttons. Optional left-aligned red Delete button for existing items. Dialog system uses `showDialog()` composable + `<Teleport to="body">` in [src/App.vue](src/App.vue).
- **Icons:** [src/components/Icon.vue](src/components/Icon.vue) renders inline SVGs with `fill="currentColor"` — no CSS background-image data URIs. Icons: add, edit, close, chat_bubble_filled, check_small, settings. All from Material Symbols (filled, weight 400).
- **Method naming:** Method names match UI button labels (`downloadJson` not `saveData`, `loadJson` not `loadData`, `exportImage` not `downloadImage`).

## Image Export

Two layout styles for exported images:

- **Modern (default):** For 2-subcategory categories, circles flank the kink name left/right. Single-subcategory categories render as classic. Column width is dynamic, computed from the longest kink name.
- **Classic:** Subcategory circles left of kink name, comma-separated subcategory subtitle.

Setting: Modern / Classic / Ask Each Time. "Ask" shows a dialog before each export.

## Settings Persistence

Settings (`darkMode`, `splitImages`, `imageStyle`) are stored in `localStorage` under `kinklist-settings` and included in JSON save/load under the `settings` key.

## JSON Export Filename

Format: `kinklist-[<username-slug>-]<ratingPreset>-ratings-<categoryPreset>-categories-<timestamp>.json`

- `<username-slug>` is included only when a username is set; it's lowercased and hyphenated.
- `<ratingPreset>` is the matched rating preset name lowercased (e.g. `modern`, `classic`, `simple`) or `custom` for unrecognized scales.
- `<categoryPreset>` is the matched category preset name lowercased (e.g. `full`, `standard`) or `custom`.
- `<timestamp>` is `YYYYMMDDHHMMSS`.
