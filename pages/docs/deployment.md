---
layout: pages/docs.pug
title: Deployment
slug: deployment
lang: en
description: Building the site and hosting the public/ folder.
pagination_order: 6
---

# Deployment

Nera outputs a plain `public/` folder — deploy it anywhere that serves static
files.

## Build

```bash
npm run build
```

## Host it

- **Netlify / Vercel** — build command `npm run build`, publish directory
  `public`.
- **GitHub Pages** — build in GitHub Actions and deploy `public/` with
  `actions/upload-pages-artifact` and `actions/deploy-pages`, as this site does.
- **Any static host / CDN** — upload the contents of `public/`.

## Cache busting

Browsers cache stylesheets, scripts and fonts, so after a deploy visitors may
keep seeing the old CSS or JS until they force a reload. Turn on content hashing
in `config/app.yaml` (requires `@nera-static/core` 4.11 or newer):

```yaml
asset_hashing: true
```

On every build Nera appends `?v=<hash>` to each local asset URL — stylesheets,
scripts, images, `srcset`, the search index and `url(…)` references inside CSS
such as fonts. The hash comes from the file's content, so a URL changes exactly
when its file does and stays cacheable otherwise. Your templates keep plain
paths like `/css/main.css`; never add `?v=` by hand.

Page links, external URLs and URLs that already have a query string are left
alone, and it works together with `base_path`. Without the key the build output
is unchanged.

## Short URLs for index pages

Nera announces every page under the path of its file, so the home page is
`https://example.com/index.html`. To announce index pages under their folder
instead, set one key in `config/app.yaml`, next to `origin`:

```yaml
origin: https://example.com
short_index_urls: true
```

| Page | Default | `short_index_urls: true` |
| --- | --- | --- |
| `pages/index.md` | `https://example.com/index.html` | `https://example.com/` |
| `pages/de/index.md` | `https://example.com/de/index.html` | `https://example.com/de/` |
| `pages/blog/post.md` | `https://example.com/blog/post.html` | unchanged |

The key changes the URL in everything that tells search engines and readers
where a page lives:

- the canonical link and the `hreflang` alternates
  (`@nera-static/plugin-canonical-links` 2.4.0 or later)
- `<loc>` and the alternates in the sitemap (`@nera-static/plugin-sitemap` 1.3.0
  or later)
- page URLs, breadcrumbs and ids in the structured data
  (`@nera-static/plugin-structured-data` 2.1.0 or later)
- the links to the home page and to posts in feeds (`@nera-static/plugin-feed`
  1.2.0 or later); the ids of feed entries stay as they are, so no feed reader
  shows an old post as new

Update these plugins together: an older one keeps writing `/index.html` and the
site then names two URLs for one page.

It does not change the links inside your pages, the files in `public/` or any
page that is not an `index.html`, and it sets up no redirect. Your host has to
answer `/de/` with `de/index.html`, as GitHub Pages, Netlify and nearly every
other static host do. Only `true` turns the key on.

## Before you launch

- Set `origin` in `config/app.yaml` to your real domain so canonical URLs are
  correct (see [Canonical links for SEO](/tutorials/canonical-links-seo.html)).
- Add an `.neraignore` at the project root to keep source-only assets out of the
  build.

> Every build replaces `public/` and removes what it did not produce — never edit
> it by hand, and never commit it as source.
