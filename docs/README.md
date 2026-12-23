# Bearvil — Documentation

Detailed documentation for the Bearvil site. The top-level [README](../README.md)
is the overview and quick start; everything here goes deeper into **how the site
is built** and **how to extend it**.

## Contents

| Doc | What it covers |
|---|---|
| [Architecture](architecture.md) | How the site is structured: static, GitHub Pages, no build step, file layout, the CSS layering model, routing. |
| [Design system](design-system.md) | The idea behind the look, the token palette (light and dark values), type and other scales, accessibility, and how to retheme from one config file. Live reference: [`/styleguide.html`](../styleguide.html). |
| [Theming](theming.md) | Light/dark theme: how `theme.js` picks the theme, the nav toggle and runtime helpers, how `tokens.css` is organised, and how to add a token and give it a dark value. |
| [Languages (i18n)](i18n.md) | The seven-language selector: how `boot.js` picks the language, how `i18n.js` applies `data-i18n` keys, the `<lang-switch>` menu, how to add a translatable string or a language, and SEO limits. |
| [Shared components](components.md) | Reference for the Web Components in `assets/components.js` (`<top-nav>`, `<mail-card>`, `<site-footer>`), the page behavior hooks, the project demos and the 3D bear. |
| [Styling](styling.md) | Where styles live, the CSS cascade order, the page frame that every line follows, the shared classes, breakpoints, and the no-build (plain CSS) rule. |

### Guides (how to do X)

- [Adding a page](guides/adding-a-page.md)
- [Adding a privacy policy](guides/adding-a-privacy-policy.md)

## Conventions

> Keep this index updated: when you add a new doc, add a row above and link it.
