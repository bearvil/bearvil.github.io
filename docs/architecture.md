# Architecture

How the Bearvil site is put together.

## Overview

A **static website** (plain HTML, CSS and JavaScript) hosted on **GitHub Pages** at
`https://bearvil.github.io`. There is **no build step**, no framework, and no
dependency beyond Google Fonts. Every file is served exactly as it sits in the repo.

This is a deliberate constraint: anything added must keep working as a plain static
site that GitHub Pages can serve as-is.

## File layout

```
index.html            # Home: hero, projects with demos, comparison, studio
work.html             # Projects: index and one full panel per project
about.html            # About: studio story, principles, FAQ
contact.html          # Contact: the address, click to copy
404.html              # Not-found page (served for any missing path)
styleguide.html       # Living style guide (internal, noindex)
assets/
  theme.js            # Sets <html data-theme> before first paint (sync, in <head>)
  components.js       # Web Components, theme helpers, copy-email
  page.js             # Entrances, curved grid, sun on the frame, footer bear (module)
  home.js  work.js    # Page modules for Home and Projects
  demos.js            # Interactive project demos
  art.js              # The cropped bear line behind devices and cards
  styles-ready.js     # Promise: the stylesheets are applied
  bear/               # The 3D bear: line, mesh, shaders, hero, footer
  bear-line.svg       # Flat bear: the fallback picture for the 3D bear
  logo.svg            # The logo mark: header (works on light and dark)
  i18n/
    boot.js           # Picks the language, sets <html lang> (sync, after theme.js)
    i18n.js           # Applies translations, <lang-switch> (defer, after components.js)
    hr.js de.js es.js it.js zh.js ja.js   # Dictionaries (English = the HTML itself)
  css/                # tokens, base, components, ui, patterns, demos, page styles
  apps/               # Project icons (256×256 PNG)
  og-image.png        # Social preview image (1200×630)
  favicon.svg         # Favicon (vector); favicon.png is the 256×256 fallback
  apple-touch-icon.png  # Home screen icon (180×180)
  Bearvil-logo*.png   # Logo assets
privacy-policies/     # Standalone policy pages (see the exception below)
docs/                 # This documentation
favicon.ico           # Favicon for browsers that ask for /favicon.ico
serve.py              # Dev-only local preview server (not deployed)
```

## Two kinds of page

1. **Main site pages** (the HTML files in the root). They share the theme, language,
   header, footer, styles and behavior. These are the pages the site conventions
   apply to.
2. **Privacy-policy pages** (`privacy-policies/*.html`). **The exception.** Each is a
   standalone file with its own app branding, structure and styles, and uses none of
   the shared code. See [adding a privacy policy](guides/adding-a-privacy-policy.md).

## How a main page is composed

```
<head>
  …meta (CSP, color-scheme "light dark", theme-color), SEO/social tags…
  theme.js, i18n/boot.js (sync: theme and language before first paint)
  fonts
  tokens → base → components → ui → patterns → [demos] → [<page>.css]
  components.js, i18n/i18n.js (deferred)
  page.js, [home.js | work.js] (modules)
</head>
<body>
  <top-nav></top-nav>                    ← skip link and fixed header
  <main id="content" tabindex="-1">
    <div class="rails">…</div>           ← the page frame lines
    <header class="page-top">…</header>  ← title over the curved grid (Home: .hero)
    <section class="wrap line">…</section>
  </main>
  <site-footer></site-footer>            ← contact, links, the bear
</body>
```

Every page has the same frame, so lines run from the header to the footer without a
break: [styling.md](styling.md#the-page-frame). The components and page scripts are
described in [components.md](components.md), the theme in [theming.md](theming.md),
translations in [i18n.md](i18n.md).

## What works without what

| Missing | Result |
|---|---|
| JavaScript | Light theme, English, all content, links inside the text, a `mailto:` link, the flat bear and app icons. The header and footer are not shown. |
| WebGL2 | The flat bear over a CSS sky, sea and beach. |
| Motion (`prefers-reduced-motion`) | No entrances; the bear is a still picture. |
| Google Fonts | System font. |

## Routing (GitHub Pages)

- **Extensionless URLs** resolve to the matching `.html` (`/work` → `work.html`).
- The root **`404.html`** is served automatically for any missing path.
- Use **root-relative paths** (`/assets/...`) so links resolve from any depth.
- **Anchors other sites may link to:** `/work#frend-ai`, `#touchy-fingies`, `#dicty`,
  `#bookmark-tab-title`, `#mobile-apps`, `#browser-extensions` and
  `/about#about-faq`. Keep them.

`serve.py` reproduces the first two locally.

## SEO and social previews

- Public pages carry `og:*` and `twitter:*` tags with `/assets/og-image.png`
  (1200×630) and a large-image card. Image URLs are absolute
  (`https://bearvil.github.io/…`), as social crawlers require.
- `404.html` and `styleguide.html` are `noindex` and have no social tags.
- Every main page declares `<meta name="color-scheme" content="light dark">`; the
  static `theme-color` (`#fbfcfa`) is updated at runtime to the active `--color-bg`.
- Translation is client-side, so **only the English version is indexed**. See
  [i18n.md](i18n.md#seo-and-limitations).

## Security

Each main page ships a strict **Content-Security-Policy** meta tag: `script-src 'self'`
(no third-party or inline scripts), Google Fonts as the only external origin, and a
strict referrer policy. Keep scripts in external files and don't weaken the CSP
without a concrete reason. `'unsafe-inline'` in `style-src` allows `style` attributes
only on style-guide swatches and in generated demo markup. Shaders are plain strings
in a same-origin module, so they need no exception.
