# Guide: Adding a privacy policy

Privacy-policy pages are **the exception** to the site's conventions. Each is a
**standalone, self-contained file** with its own app branding, structure, and styles.
They do **not** use the shared components or shared CSS — they are loaded directly
when selected from the menu.

## Steps

1. **Create the file** at `privacy-policies/<app-name>-pp.html`. It owns everything
   it needs: its own `<head>`, its own styles (inline or its own stylesheet under
   `privacy-policies/`), and its own markup. Do **not** add `<top-nav>`
   or link the site's `assets/css/*` files.

2. **Register the project** by adding an entry to `PROJECTS` in
   [`assets/components.js`](../../assets/components.js):

   ```js
   const PROJECTS = [
     { name: 'Touchy Fingies', href: '/work#touchy-fingies', policy: '/privacy-policies/touchy-fingies-pp' },
     { name: '<App Name>',     href: '/work#<app-name>',     policy: '/privacy-policies/<app-name>-pp' },
   ];
   ```

   The privacy menu and both footer lists (projects and policies) update on every
   page. Policy links open in a new tab.

3. **Add it where projects are written by hand:**
   - `about.html`: the "Where can I find your privacy policies?" answer
     (`data-i18n="about.a6"`). Its links live inside the translated HTML, so also
     update `about.a6` in all six dictionaries (see [i18n.md](../i18n.md));
   - `work.html`: a cell in the index and a `.panel` with an anchor that matches
     `href` above, the privacy facts and the policy link;
   - `index.html`: a project in the list and a cell in "What each app sends over the
     network", if it should appear on Home;
   - `assets/apps/`: its icon, 256×256 PNG; `tokens.css`: a `.hue-<name>` line.

4. **Test locally** with `python3 serve.py`, then open
   `http://localhost:8000/privacy-policies/<app-name>-pp` (the dev server resolves
   extensionless URLs like GitHub Pages does).

## Why standalone?

Each policy mirrors the branding of the app it belongs to, so it intentionally has
its own look and structure independent of the main site. Keep these files
self-contained — don't wire them into the shared component or CSS system.
