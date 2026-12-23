# Theming (light / dark)

The main site has a **light** and a **dark** theme, both driven by the tokens in
[`assets/css/tokens.css`](../assets/css/tokens.css). This page explains how the theme
is chosen, how it switches at runtime, and how to add a token that works in both.

For the palette and the token roles, see [design-system.md](design-system.md).
Privacy-policy pages are standalone and are **not** themed by this system.

## How the active theme is chosen

The theme is a single attribute on the root element:

```html
<html data-theme="light">   <!-- or "dark" -->
```

It is set by [`assets/theme.js`](../assets/theme.js), a tiny script that runs
**before the first paint**, so the page never flashes the wrong theme. Order of
precedence:

1. the visitor's stored choice: `localStorage` key `bearvil-theme`
   (`"light"` or `"dark"`, written by the header toggle);
2. the system preference: `prefers-color-scheme: dark`;
3. otherwise `light`.

`theme.js` must be loaded **synchronously** (no `defer`/`async`) in `<head>`,
**before the stylesheets**:

```html
<meta name="color-scheme" content="light dark" />
<meta name="theme-color" content="#fbfcfa" />
…
<!-- Theme + language: set <html data-theme> / <html lang> before first paint (sync, first) -->
<script src="/assets/theme.js"></script>
<script src="/assets/i18n/boot.js"></script>
…
<link rel="stylesheet" href="/assets/css/tokens.css" />
```

It also adds two classes to `<html>`: `js` (JavaScript runs, so static fallbacks step
aside) and `anim` (motion is welcome, so entrances may start hidden).

**Without JavaScript** no attribute or class is set: the site renders the light
theme with everything visible.

## Switching at runtime

The rest of the theme logic lives in [`assets/components.js`](../assets/components.js):

| Piece | What it does |
|---|---|
| Theme toggle in `<top-nav>` | `.theme-toggle`: a moon in light theme, a sun in dark theme, i.e. the theme you would switch **to**. Its `aria-label`/`title` say so in the current language. |
| `applyTheme(theme, persist)` | Sets `data-theme`, stores the choice when `persist` is true (the toggle), updates the toggle's label and the `theme-color` meta. |
| `syncThemeColor()` | Copies the computed `--color-bg` into `<meta name="theme-color">`, so the mobile browser chrome matches the page. |
| `initTheme()` | Runs on load: syncs `theme-color`, then follows system changes **only while there is no stored choice**. |

While swapping, `applyTheme` adds `.theme-switching` to `<html>` for two animation
frames. A rule in `base.css` disables all transitions under it, so every surface
changes color at once.

The hero watches `data-theme`: it blends from the day to the night colors and lowers
the sun. The footer is a sea at dusk in both themes, so its bear does not change.

The toggle has no "reset to system" option. To follow the system setting again,
remove the `bearvil-theme` key from the browser's local storage.

## How `tokens.css` is organised

```
:root {
  1. Primitive palette     raw scales
  2. Semantic tokens       LIGHT theme values, the default
}
:root[data-theme="dark"] {
  3. Dark theme            re-points ONLY semantic tokens
}
.hue-* / .device-* {
  4. Scoped tokens         project hues (with dark values), device mockups
}
:root {
  5–9. Type, frame, radius, motion, z-index: theme-independent
}
```

Rules:

- Components and pages use **semantic or scoped tokens**, not primitives.
- **No raw hex or `rgba()` values outside `tokens.css`.** If a color is missing, add a
  token for it.
- The dark block re-points semantic tokens and nothing else.

## Adding a token

1. **Need a new hue?** Add it to the primitive palette if no existing scale fits.
2. **Add the semantic token** to section 2, named for its role, not its color:

   ```css
   --color-highlight: var(--orange-100);
   ```

3. **Give it a dark value** in section 3:

   ```css
   :root[data-theme="dark"] {
     --color-highlight: rgba(255, 158, 92, 0.14);
   }
   ```

   If the light value also works on the dark background, leave it out of section 3
   (this is how `--color-accent` stays the same sun). Only skip it after checking.

4. **Use it**: `background: var(--color-highlight);`
5. **Check both themes** and, if it is part of the visible palette, add it to
   [`styleguide.html`](../styleguide.html) and to the table in
   [design-system.md](design-system.md).

Tips:

- **Tints in dark mode** usually work best as a low-alpha version of the hue
  (6–18%), so they sit naturally on the background.
- **Gradients** (hero, footer, glass) have their own stops in both blocks: one that
  reads well on paper is too bright at night.
- **Always-dark areas** such as the footer re-point the ordinary tokens for everything
  inside them (see `.site-footer` in `components.css`), so shared components work
  there unchanged.
- **Colors read by JavaScript** go through `reader()` in `assets/bear/gl.js`, which
  resolves a token to numbers. Wait for `stylesReady` first
  ([components.md](components.md#stylesready)).

## Testing both themes

- Use the toggle, then reload: the choice must persist and the page must not flash
  the other theme.
- Clear the `bearvil-theme` key, then switch the system theme (or emulate it in
  DevTools): the page should follow it live.
- Open [`/styleguide`](../styleguide.html) in both themes.
- Check text over the hero, over glass, over the project panels and in the footer.
