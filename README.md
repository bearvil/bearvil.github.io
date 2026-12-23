<div align="center">

<img src="assets/Bearvil-logo-transparent.png" width="160" height="160" alt="Bearvil logo">

# Bearvil

**Calm, private software from an independent studio.**

The source of the official Bearvil website: the studio's projects, an about page, contact details and the privacy policies of the published apps. A plain static site on GitHub Pages, with no build step.

[![Website](https://img.shields.io/badge/website-bearvil.github.io-0B4F58)](https://bearvil.github.io)
![GitHub Pages](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-5EEAD4)
![No build step](https://img.shields.io/badge/build-none-FB8742)
![Languages](https://img.shields.io/badge/languages-7-0B4F58)

Light and dark theme · Seven languages · No tracking

</div>

## What's here

- **Home, Projects, About and Contact** pages sharing one header, footer, theme and language menu.
- **Standalone privacy policy pages** for each published project.
- **A token-driven design system** with a living style guide at [`/styleguide`](https://bearvil.github.io/styleguide) (internal, `noindex`, not linked from the navigation).
- **Plain HTML, CSS and JavaScript.** No framework, no bundler, no dependencies beyond Google Fonts.

## Features

- **Light and dark theme.** Follows the system setting by default; the navigation toggle stores an explicit choice. The theme is set before the first paint, so there is no flash. See [theming](docs/theming.md).
- **Seven languages.** English, Croatian, German, Spanish, Italian, Chinese and Japanese, picked from the browser languages or the navigation menu and translated client-side with no English flash. Only English is indexed by search engines. See [i18n](docs/i18n.md).
- **One idea.** The bear from the logo stands in the sea in front of the sun, drawn live in WebGL without a library. Thin lines run down and across every page like the lines on a globe.
- **Token-driven design.** A "Caribbean / beach" palette (turquoise sea and an orange sun on pale paper, or on a near-black night sea in dark) and Nunito type. Every colour and scale is a CSS custom property in `assets/css/tokens.css`; the 3D bear reads its colours from there too.
- **Projects you can try.** Small interactive previews of Frend AI, Touchy Fingies, Dicty and Bookmark-Tab Title on Home and on the Projects page, with store status, privacy facts and a privacy policy link for each.
- **Click-to-copy email** that falls back to a regular `mailto:` link when the Clipboard API is unavailable.
- **Social previews.** Open Graph and `summary_large_image` Twitter cards with a shared 1200×630 image on the public pages.
- **Accessibility.** Keyboard-friendly navigation with visible focus styles and ARIA attributes; separate text and fill tokens keep contrast in both themes; `prefers-reduced-motion` turns the entrances off and the bear into a still picture; content is visible without JavaScript or WebGL.
- **Performance.** Text shows at once in a system font until Nunito loads (`font-display: swap`), a tiny synchronous theme script, explicit image dimensions, and a scene that draws only while visible and lowers its own resolution on slow devices.
- **Security.** A Content-Security-Policy meta tag (Google Fonts is the only external origin; `script-src 'self'`, no inline scripts), a strict referrer policy and no third-party scripts.

## Pages

| URL | File | Notes |
|---|---|---|
| [`/`](https://bearvil.github.io/) | `index.html` | Home: the bear in the sea, projects to try, what each app sends |
| [`/work`](https://bearvil.github.io/work) | `work.html` | Projects: an index and one panel per project |
| [`/about`](https://bearvil.github.io/about) | `about.html` | Studio story, principles, FAQ |
| [`/contact`](https://bearvil.github.io/contact) | `contact.html` | Click-to-copy email |
| `/styleguide` | `styleguide.html` | Internal, `noindex`, not linked from the navigation or footer |
| any missing path | `404.html` | Custom 404 page |

GitHub Pages serves extensionless URLs (`/work` resolves to `work.html`) and uses the root `404.html` for any missing path.

## Privacy policies

Each policy is a standalone page with its own branding, published under `/privacy-policies/`.

| Project | Policy |
|---|---|
| Frend AI | [bearvil.github.io/privacy-policies/frend-ai-pp](https://bearvil.github.io/privacy-policies/frend-ai-pp) |
| Touchy Fingies | [bearvil.github.io/privacy-policies/touchy-fingies-pp](https://bearvil.github.io/privacy-policies/touchy-fingies-pp) |
| Dicty | [bearvil.github.io/privacy-policies/dicty-pp](https://bearvil.github.io/privacy-policies/dicty-pp) |
| Bookmark-Tab Title ([Chrome Web Store](https://chromewebstore.google.com/detail/bookmark-tab-title/foeboopceefdfpdllkoaknoemkfjecpa), [source](https://github.com/bearvil/bookmark-tab-title)) | [bearvil.github.io/privacy-policies/bookmark-tab-title-pp](https://bearvil.github.io/privacy-policies/bookmark-tab-title-pp) |

To add one, follow [docs/guides/adding-a-privacy-policy.md](docs/guides/adding-a-privacy-policy.md): create `privacy-policies/<name>-pp.html` and add the project to `PROJECTS` in `assets/components.js`, so the header and the footer update on every page.

## Structure

```
.
├── index.html, work.html, about.html, contact.html, 404.html, styleguide.html
├── assets/
│   ├── theme.js           # Sets the light/dark theme before first paint (sync, in <head>)
│   ├── components.js      # Shared Web Components (header, email card, footer) and theme helpers
│   ├── page.js            # Entrances, curved lines, the sun on the page frame
│   ├── home.js, work.js   # Page modules for Home and Projects
│   ├── demos.js           # Interactive project previews
│   ├── art.js             # The cropped bear line behind devices and cards
│   ├── styles-ready.js    # Waits for the stylesheets (Safari)
│   ├── bear/              # The 3D bear: line, mesh, shaders, hero, footer
│   ├── bear-line.svg      # Flat bear: fallback for the 3D bear
│   ├── logo.svg           # The logo mark, used in the header
│   ├── i18n/              # boot.js, i18n.js and the hr, de, es, it, zh, ja dictionaries
│   ├── apps/              # Project icons, 256×256 PNG
│   ├── css/               # tokens, base, components, ui, patterns, demos and per-page styles
│   ├── og-image.png       # Social preview image, 1200×630
│   ├── favicon.svg/.png   # Favicon (vector, and 256×256 PNG)
│   ├── apple-touch-icon.png  # Home screen icon, 180×180
│   └── Bearvil-logo*.png  # Logo assets
├── privacy-policies/      # One standalone HTML page per project, plus its icon
├── docs/                  # Detailed documentation
├── favicon.ico            # Favicon for browsers that ask for /favicon.ico
└── serve.py               # Dev-only local preview (not part of the deployed site)
```

English is the HTML itself; the dictionaries in `assets/i18n/` translate it client-side.

## Shared components

All main pages (Home, Projects, About, Contact, 404, style guide) share the theme, language, header, footer and behaviours through `assets/theme.js`, `assets/i18n/`, `assets/components.js` and `assets/page.js`: vanilla [Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components), no build step. Privacy policy pages are intentionally standalone and use none of them.

```html
<script src="/assets/theme.js"></script>                 <!-- sync, before the stylesheets -->
<script src="/assets/i18n/boot.js"></script>             <!-- sync, right after theme.js -->
<link rel="stylesheet" href="/assets/css/tokens.css" />  <!-- then base, components, ui, patterns, [demos], [page] -->
<script src="/assets/components.js" defer></script>
<script src="/assets/i18n/i18n.js" defer></script>       <!-- after components.js -->
<script src="/assets/page.js" type="module"></script>
```

| Usage | What it does |
|---|---|
| `<top-nav>` | Skip link and fixed header: logo, links, a Privacy policies dropdown, the language menu, a theme toggle, and a fullscreen menu on small screens. Links are defined once in `NAV_LINKS` and `PROJECTS` in `components.js`. |
| `<mail-card>` | The email address on a glass card; a click copies it, with `mailto:` as the fallback. |
| `<site-footer>` | Contact, links and the bear at the bottom of every page; `compact` leaves the contact part out. |
| `data-split`, `data-rise`, `data-seen`, `data-lit`, `data-globe` | Hooks read by `page.js`: entrances, light on glass, curved lines. |
| `data-demo="frend"` | An interactive project preview (`demos.js`). |

All colours and scales are tokens in `tokens.css` (with a dark-theme block); no raw colours live anywhere else. Every page shares one frame (`.wrap`, `.rails`, `.line` in `base.css`), so lines meet from the header to the footer.

## Documentation

This README is the overview. The "how it works / how to do X" documentation lives in [`docs/`](docs/README.md):

- [Architecture](docs/architecture.md): structure, GitHub Pages, page composition, routing, SEO, security.
- [Design system](docs/design-system.md): the idea, palette (light and dark), scales, accessibility. Live: [`/styleguide`](https://bearvil.github.io/styleguide).
- [Theming](docs/theming.md): how the light/dark theme works and how to add a theme-aware token.
- [Languages (i18n)](docs/i18n.md): the language selector, translating new text, adding a language.
- [Shared components](docs/components.md): header, email card, footer, page behaviour, demos, the bear.
- [Styling](docs/styling.md): where styles live, the cascade, the page frame, shared classes.
- Guides: [adding a page](docs/guides/adding-a-page.md) · [adding a privacy policy](docs/guides/adding-a-privacy-policy.md)

## Local preview

No tooling is required. Open `index.html` in a browser, or serve it locally:

```sh
python3 serve.py            # http://localhost:8000 (recommended)
```

`serve.py` mimics GitHub Pages routing: it resolves extensionless URLs to their `.html` file (`/contact` serves `contact.html`) and serves the custom `404.html` for missing paths, so the navigation links and the 404 page behave as in production.

`python3 -m http.server 8000` also works, but extensionless URLs return 404 and the custom 404 page is not served (both are GitHub Pages features).

## Deployment

Push to the default branch and GitHub Pages publishes the site automatically. Everything must keep working as a plain static site, with no server and no build step.

## Contact

bearvil.info@gmail.com
