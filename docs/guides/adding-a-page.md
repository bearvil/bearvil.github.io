# Guide: Adding a page

How to add a new **main site page** (one that shares the theme, header and
footer). For policy pages, see [adding a privacy policy](adding-a-privacy-policy.md)
instead. The example below adds a hypothetical `press.html`.

## Steps

1. **Create the HTML file** at the repo root, e.g. `press.html`. Copy the whole
   `<head>` of an existing page (`about.html` is a good base) so you
   inherit the CSP, the `color-scheme` / `theme-color` metas, the favicon, the
   theme and language scripts, the fonts, and the component includes. Update:
   - `<title>` (pattern: `Press — Bearvil`) and `<meta name="description">`
   - `<link rel="canonical">` and the `og:` / `twitter:` tags (`og:url`,
     `og:title`, `og:description`; keep `og:image` pointing at
     `https://bearvil.github.io/assets/og-image.png`)
   - For an internal page, add `<meta name="robots" content="noindex" />` and
     drop the social tags (like `404.html` and `styleguide.html`).

2. **Keep the order in `<head>`.** `theme.js` and `i18n/boot.js` stay synchronous and
   before the stylesheets, or the page flashes the wrong theme or language. A page
   stylesheet is optional and always last:

   ```html
   <script src="/assets/theme.js"></script>
   <script src="/assets/i18n/boot.js"></script>
   …fonts…
   <link rel="stylesheet" href="/assets/css/tokens.css" />
   <link rel="stylesheet" href="/assets/css/base.css" />
   <link rel="stylesheet" href="/assets/css/components.css" />
   <link rel="stylesheet" href="/assets/css/ui.css" />
   <link rel="stylesheet" href="/assets/css/patterns.css" />
   <link rel="stylesheet" href="/assets/css/press.css" />   <!-- only if needed -->

   <script src="/assets/components.js" defer></script>
   <script src="/assets/i18n/i18n.js" defer></script>       <!-- after components.js -->
   <script src="/assets/page.js" type="module"></script>
   ```

3. **Write the page on the frame:**

   ```html
   <body>

     <top-nav></top-nav>

     <main id="content" tabindex="-1">
       <div class="rails" aria-hidden="true"><i class="rails__sun"></i></div>
       <header class="page-top">
         <svg class="globe" data-globe aria-hidden="true"></svg>
         <div class="wrap">
           <h1 data-split data-i18n="press.title">News <span>about Bearvil.</span></h1>
           <p class="intro" data-rise data-i18n="press.sub">…</p>
         </div>
       </header>

       <section class="wrap line" aria-labelledby="press-news">
         <div class="head"><h2 id="press-news" data-split data-i18n="press.newsTitle">…</h2></div>
         …
       </section>
     </main>

     <site-footer></site-footer>
   </body>
   ```

   `id="content"` is where the skip link goes. Each section is a `.wrap.line`, so its
   top line crosses the whole window and its columns meet the frame.

4. **Build from the shared classes** (`.head`, `.split`, `.cells`, `.card`, `.btn`,
   `.facts`, …): see [styling.md](../styling.md). Create `assets/css/press.css` only
   for a genuine one-off style.

5. **Make the text translatable.** Write the English text in the HTML and give each
   visible string a `data-i18n` key (`press.*`; reuse `common.*` for shared texts).
   Translate the head too: `<title data-i18n="press.metaTitle">` and
   `<meta name="description" … data-i18n-attr="content:press.metaDesc">`. Then add
   every key to **all six** dictionaries, with the same HTML tags:
   [i18n.md](../i18n.md#adding-a-translatable-string).

6. **Use tokens only.** No raw hex or `rgba()` values. A new color needs a light and a
   dark value: [theming.md](../theming.md#adding-a-token).

7. **Add it to the menu** (if it should appear there) by adding an entry to
   `NAV_LINKS` in [`assets/components.js`](../../assets/components.js), with a
   translation key:

   ```js
   const NAV_LINKS = [
     { href: '/',        label: 'Home',    key: 'nav.home' },
     { href: '/work',    label: 'Projects', key: 'nav.work' },
     { href: '/about',   label: 'About',   key: 'nav.about' },
     { href: '/contact', label: 'Contact', key: 'nav.contact' },
     { href: '/press',   label: 'Press',   key: 'nav.press' },
   ];
   ```

   Add `nav.press` to all six dictionaries. The header, the mobile menu and
   the footer pick the new link up.

8. **Preview locally** with the dev server, which mimics GitHub Pages routing
    (extensionless URLs and the custom 404):

    ```sh
    python3 serve.py   # http://localhost:8000/press
    ```

    Check the page in **both themes**, in German plus Chinese or Japanese, from 320px
    to a wide window, in Safari as well as Chrome, with reduced motion, and with
    JavaScript disabled.

9. **Update the docs.** Add the new page to the file layout in
    [architecture.md](../architecture.md), to the *Structure* and *Pages* tables in
    the [README](../../README.md).
