# Shared components

Reusable building blocks for the main site pages, defined as vanilla
[Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components)
in [`assets/components.js`](../assets/components.js), plus the scripts that bring the
pages to life. No build step, no library.

> Looking for buttons, cards or section blocks? Those are CSS classes: see
> [styling.md](styling.md) and the live [`/styleguide.html`](../styleguide.html).

Every main page loads:

```html
<script src="/assets/theme.js"></script>        <!-- sync, before the stylesheets -->
<script src="/assets/i18n/boot.js"></script>    <!-- sync, right after theme.js -->
…stylesheets…
<script src="/assets/components.js" defer></script>
<script src="/assets/i18n/i18n.js" defer></script>   <!-- after components.js -->
<script src="/assets/page.js" type="module"></script>
<script src="/assets/home.js" type="module"></script>   <!-- Home only; Projects loads work.js -->
```

> Privacy-policy pages do **not** use any of this: they are standalone.

## `<top-nav>`

Skip link and fixed header: logo, links, a **Privacy policies** dropdown, the
language menu, the theme toggle and a "Get in touch" button.

```html
<top-nav></top-nav>
```

- Links are defined **once** in `NAV_LINKS` and `PROJECTS` at the top of
  `components.js`; the header, the mobile menu and the footer all read them. The logo
  is the Home link. The link of the current page gets `aria-current="page"`.
- Transparent over the page top, frosted (`.is-on`) once the page is scrolled.
- The privacy dropdown and `<lang-switch>` share `bindDropdown()`: click toggles;
  `Escape`, a click elsewhere and leaving with the keyboard close it.
- Below 900px a button opens a fullscreen menu. The page behind it is `inert`, `Escape`
  closes it and returns focus. The privacy links are always open there, so their
  button is disabled and acts as a label.
- `<lang-switch>` is defined in `assets/i18n/i18n.js`: [i18n.md](i18n.md).
- The skip link targets `#content`, so every page needs
  `<main id="content" tabindex="-1">`.

To add a menu item, add an entry to `NAV_LINKS` with an English `label` and a
translation `key`, then add that key to every dictionary
([i18n.md](i18n.md#adding-a-translatable-string)). To add a project, add an entry to
`PROJECTS`:

```js
{ name: 'Dicty', href: '/work#dicty', policy: '/privacy-policies/dicty-pp' },
```

The `/work` page is labelled **Projects** (the URL and the `nav.work` key stay
`work`): it lists every kind of Bearvil software, not only apps.

## `<mail-card>`

The email address on a glass card; a click copies it. The contact page and the footer
use the same component, so contact looks and works the same everywhere.

```html
<mail-card><a class="link" href="mailto:bearvil.info@gmail.com">bearvil.info@gmail.com</a></mail-card>
```

What is inside the element is the fallback without JavaScript. The address is the
`EMAIL` constant in `components.js`.

## `<site-footer>`

The southern half of the globe, always a sea: contact, links and the bear standing
behind the glass panel.

```html
<site-footer></site-footer>
<site-footer compact></site-footer>   <!-- without the contact part -->
```

- Use `compact` on pages that already are about contact or have nothing to scroll
  (Contact, 404).
- Site links come from `NAV_LINKS`, project and policy links from `PROJECTS`.
  Policies open in a new tab. The style guide is intentionally not linked.
- The year is filled in at runtime.

## Theme helpers

`applyTheme`, `syncThemeToggle`, `syncThemeColor` and `initTheme` in `components.js`
switch the theme at runtime: [theming.md](theming.md).

## `data-copy-email`

```html
<a data-copy-email href="mailto:…">
  …
  <span role="status" data-copy-hint data-copied-label="Copied to clipboard">Click to copy</span>
</a>
```

A click copies the address and shows `data-copied-label` in the nearest
`[data-copy-hint]` for a moment. Without the Clipboard API the `mailto:` link simply
works. `<mail-card>` uses this.

## Page behavior: `page.js`

One module for every main page. It works through markup hooks:

| Hook | Effect |
|---|---|
| `data-split` | The words of a heading rise one after another (Chinese and Japanese headings rise whole). |
| `data-rise` | The block rises as one piece. |
| `data-seen` | Gets the class `.in` when it scrolls into view, for list animations in CSS. |
| `data-lit` | Glass catches light under the pointer (`--mx`, `--my`). |
| `data-art="calm"` | Adds the cropped logo and a sun, in the colors of the element's `.hue-*` class. The crops are listed in `assets/art.js`. |
| `<svg class="globe" data-globe>` | Draws the curved grid; `data-globe="south"` turns it upside down. |
| `.rails__sun` | The sun on the frame follows the scroll. |

Use entrances sparingly: a title and one block per section at most. Each plays once.
They exist only under `html.anim`, so without JavaScript or with reduced motion
everything is simply visible. Headings are split again after a language change.

### `stylesReady`

[`assets/styles-ready.js`](../assets/styles-ready.js) exports a promise that resolves
once the stylesheets are applied. Safari may run module scripts earlier, and code that
reads a token or measures the page would get nothing. Any module that does so starts
with:

```js
import { stylesReady } from './styles-ready.js';
await stylesReady;
```

## Project demos: `demos.js`

Small interactive previews on Home and Projects:

```html
<div class="stage hue-frend" data-demo="frend"><img class="app-icon" …></div>
<div class="panel__art" data-demo="frend" data-art><img class="app-icon" …></div>
```

| `data-demo` | What it shows |
|---|---|
| `frend` | Pick a provider; the message goes straight to it. |
| `touchy` | Tap anywhere and a shape or letter pops up. |
| `dicty` | Follow linked words through a small dictionary. |
| `btt` | Rename a bookmark and watch the tab title change. |

`data-art` adds the cropped logo and the sun behind the device
(`assets/art.js`). The app icon
inside is what shows without JavaScript. Demos hold sample content only: nothing typed
or tapped is stored or sent. Their texts use `demo.*` keys and are drawn again after a
language change. Start them with `initDemos()` from the page's module.

## The bear: `assets/bear/`

The logo as a solid 3D mark in two parts, the orange head and the turquoise B, drawn with
plain WebGL2. On the Home page the B rises out of the sea first, then the head joins it.

| File | Role |
|---|---|
| `mark.js` | The two shapes of the logo as SVG paths. The art (`art.js`) uses them too. |
| `mesh.js` | Turns the paths into a solid: thickness, rounded edges (`edge` per part), triangles. |
| `gl.js` | Loads the mesh; a small program helper, the mark colors and the token-to-color reader. |
| `shaders.js` | The shaders. |
| `hero.js` | The Home hero: sky, sun, sea with reflection, beach. |
| `footer.js` | The bear behind the footer panel. |

- Colors come from the tokens, so the bear follows `tokens.css`; in the hero it also
  follows the theme.
- It draws only while visible. A slow device gets fewer pixels first, then a still
  picture; reduced motion always gets a still picture.
- Without WebGL2 (or if the context is lost) `html.no-gl` shows
  `assets/logo.svg` over a CSS sky, sea and beach. The same picture shows
  without JavaScript.
