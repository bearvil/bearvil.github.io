# Design system

The Bearvil site is built on a **token-driven design system**: one config file
defines every color, type step and scale, and everything else inherits from it.
This page documents the idea, the palette, and how to change the theme.

**Live reference:** [`/styleguide.html`](../styleguide.html) renders tokens and
components from the real stylesheets, in the active theme.

## The idea: the page is a globe

The hero shows a bear drawn with one line. It stands in the sea in front of the sun,
and the rest of the page follows from that picture. The logo (`assets/logo.svg`) is
the same bear as a solid mark: an orange head joined to a turquoise letter B.

- **Sea and sun.** Turquoise carries the page. Orange is the sun: one small point
  per view (the sun behind the bear, the arrow of the main button, the dot on the
  page frame that sinks as you scroll).
- **Earth lines.** Two vertical lines (meridians) run down every page and sections
  start on horizontal ones (parallels). On page tops and in the footer the same
  lines bend, as on a globe. They are one grid: see [styling.md](styling.md#the-page-frame).
- **Glass.** The few cards that matter (the comparison, the email address, the
  principles) are translucent with a lit edge. Everything else sits on the page.
- **One hue per project.** Each project keeps its own field color everywhere it
  appears (`.hue-*`). The four principles on About borrow the same four hues.

Two themes: **light** is the beach by day (pale paper, deep teal ink); **dark** is
the same sea at night, close to black. How the active theme is picked and how to
give a token a dark value: [theming.md](theming.md).

Typography is **Nunito**, one variable family for everything. A heading may color
its second half with a `<span>`; that is the only accent inside a heading.

## Single source of truth

All tokens live in [`assets/css/tokens.css`](../assets/css/tokens.css) as CSS custom
properties. **Editing one value there changes the entire site**, the 3D bear
included. No raw hex or `rgba()` values live outside this file.

The file has four color layers, then the theme-independent scales:

1. **Primitive palette** (`:root`): raw scales `--turquoise-50…900`,
   `--orange-50…800`, `--paper`, `--sand-300`, `--ink-600/700/900`, the dark neutrals
   `--abyss-600…950` and `--mist-100/300`, and `--green-*`, `--amber-*`,
   `--coral-*` (300 / 500 / 700). Only the bear line, the 3D bear and the art behind
   the devices use primitives directly, because they look the same in both themes.
2. **Semantic tokens, light** (`:root`): what components use.
3. **Dark theme** (`:root[data-theme="dark"]`): re-points **only** semantic tokens.
4. **Scoped tokens**: set by a class and read by everything inside it: project hues
   (`.hue-*`) and device mockups (`.device-dark`, `.device-light`).

Sections 5–9 hold type, frame, radius, motion and z-index.

## Palette (semantic tokens)

| Role | Token | Light | Dark |
|---|---|---|---|
| Page background | `--color-bg` | `--paper` `#fbfcfa` | `--abyss-950` `#02090b` |
| Raised surface (menus) | `--color-surface` | `--white` | `--abyss-850` `#071519` |
| Behind the devices on Home | `--color-stage` | `#eef7f7` | `#040f12` |
| Tint under the pointer | `--color-hover` | turquoise @ 8% | turquoise @ 6% |
| Header once scrolled | `--color-frost` | page @ 84% | page @ 82% |
| Soft light behind glass | `--color-glow` | turquoise @ 34% | turquoise @ 30% |
| Dims a covered panel | `--color-veil`, `--veil-strength` | `--turquoise-900`, 0.65 | `--abyss-950`, 1 |
| Meridians, parallels, dividers | `--color-line` | deep teal @ 15% | pale turquoise @ 13% |
| Text | `--color-text` | `--ink-900` `#143a40` | `--mist-100` `#eef7f7` |
| Muted text | `--color-text-muted` | `--ink-600` `#416268` | `--mist-300` `#9cb7ba` |
| Second half of a heading | `--color-text-accent` | `--turquoise-700` | `--turquoise-300` |
| Links | `--color-link` | `--turquoise-800` | `--turquoise-300` |
| Progress, ticks, active edges | `--color-primary` | `--turquoise-600` | `--turquoise-400` |
| The sun | `--color-accent` | `--orange-400` `#ff9e5c` | same |
| Focus ring | `--color-focus` | `--turquoise-500` | `--turquoise-400` |
| "Available" status | `--color-success-text` | `--green-700` | `--green-300` |

Other groups:

| Tokens | Used by |
|---|---|
| `--glass-fill`, `--glass-edge`, `--glass-shine` | `.card--glass`, `.btn--glass`, `.tile`, `.lit` cells |
| `--btn-main-*` | `.btn--main`: ink by day, white by night, the sun inside |
| `--hero-still`, `--hero-text` | Sky, sea and beach before the scene is drawn or without WebGL; the text over it |
| `--footer-*` | `<site-footer>`: always a sea, so it brings its own line, glass and text |
| `--shadow-menu`, `--shadow-card`, `--shadow-panel` | The three things that float |
| `--hue-field/-stage/-shape/-sun/-panel/-text` | One project's colors: device background, glow, art, panel, readable text |
| `--device-*` | Phone, tablet and browser mockups; they keep their own look in both themes |

## Accessibility

- All text meets WCAG AA (4.5:1, large text 3:1) in both themes, measured on the
  rendered page, including text over the sea and over glass.
- **Text and fill are different tokens.** Orange and light turquoise are never text
  on a light background: use `--color-text-accent`, `--color-link` or `--hue-text`.
  Text on orange is dark ink.
- Color is never the only sign: ticks and crosses, words and `aria-current` carry
  the meaning too.
- Motion stops with `prefers-reduced-motion`: entrances are off and the bear is a
  still picture.

## Scales

- **Type**: `--text-sm` 15.2px, `--text-base` 17px, `--text-lg` 18px, `--text-xl`
  22px, and three fluid steps `--text-intro`, `--text-h2`, `--text-h1`. Weights
  `--font-weight-normal/semibold/heading/bold` (400 / 650 / 680 / 720).
- **Frame**: `--frame` (page width), `--frame-edge`, `--gutter` (text inset from a
  line), `--section-gap`, `--topnav-h`.
- **Radius**: `--radius-bar` 12px, `--radius-panel` 18px, `--radius-cell` 24px,
  `--radius-card` 28px, `--radius-pill`, `--radius-icon` (22.5%, the app-icon corner).
- **Motion**: `--ease-out-expo`. **Z-index**: `--z-frame/top/topnav/skip`.

## How to change the theme

- **Tweak a hue:** edit a primitive scale (e.g. shift `--turquoise-*` to make the sea
  greener). Both themes, the bear and the style guide update.
- **Remap a role:** point a semantic token at another primitive in section 2 (light)
  and/or section 3 (dark).
- **Add a token:** give it a value in both sections, step by step in
  [theming.md](theming.md#adding-a-token).
- **Add a project hue:** add a `.hue-<name>` line and its dark panel and text values
  in section 4.
- **Add a component:** style it with semantic tokens only, check it in both themes,
  and add it to `styleguide.html`.

The social image `assets/og-image.png` is a 1200×630 screenshot of the Home hero.
Take a new one when the hero or its title changes.
