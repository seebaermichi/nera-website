---
layout: pages/tutorial.pug
title: Open external links in a new tab
slug: external-links-new-tab
lang: en
description: Use plugin-link-attributes to add target and rel to outbound links automatically.
keywords: nera external links, plugin-link-attributes, target blank, noopener
tags: plugins, links
pagination_order: 6
createdAt: 2026-07-16
verified_on: 2026-12-27
verified_with:
    nera: 1.39.0
    plugin-link-attributes: 3.2.0
    core: 4.24.0
---
`@nera-static/plugin-link-attributes` post-processes your rendered HTML and adds
attributes to outbound links — so every external link opens in a new tab, safely,
without you touching the Markdown.

## 1. Install

```bash
npx nera add link-attributes
```

`nera add` installs the package and copies its default `config/link-attributes.yaml`
into your site. There is no template to publish — this plugin only transforms
content, and its settings live in that file.

## 2. Configure

`config/link-attributes.yaml`, the file `nera add` copied, holds the attributes
to add and a hint for links that open in a new tab:

```yaml
attributes:
  - target="_blank"
  - rel="noopener noreferrer"
# Read out by screen readers at the end of every link that opens in a new tab,
# in the page's language. A language without an entry gets no hint.
new_tab_hint:
  en: "(opens in new tab)"
  de: "(öffnet in neuem Tab)"
```

These defaults are what this tutorial wants, so you can keep the file as it is.
Running `nera add` again keeps your edits; to get the defaults back, copy the
plugin's file over yours:
`cp node_modules/@nera-static/plugin-link-attributes/config/link-attributes.yaml config/`.

Without that file the plugin leaves your pages unchanged — no file, no new tabs.

The plugin targets only links whose `href` starts with `http` or `www`, so your
internal links (`/docs/...`) are left alone, and an attribute a link already has
is never overwritten. The `rel="noopener noreferrer"` is worth keeping — it closes
the tab-nabbing hole that bare `target="_blank"` opens.

### Say that a new tab opens

A new tab takes away the Back button, and someone who uses a screen reader may not
notice why. `new_tab_hint` (since version 3.2.0) says so before the link is
followed, as [WCAG technique G201](https://www.w3.org/WAI/WCAG22/Techniques/general/G201)
advises: every external link with `target="_blank"` ends with the text, hidden from
view but read out by screen readers. You need no CSS for it.

The hint follows the page's language, and a language without an entry gets none. Add
one line for each further language of your site, for example Spanish:
`es: "(se abre en una pestaña nueva)"`. If your config file is older than the hint,
add the whole key yourself.

For everyone who sees the page, add an arrow in your site's CSS:

```css
a[target="_blank"]::after {
    content: '↗';
    content: '↗' / '';
    margin-inline-start: 0.2em;
}
```

The empty text after the `/` keeps screen readers from reading the arrow out as well.
Browsers that do not know this form use the line above it.

## 3. The one gotcha: layout links

The plugin rewrites links inside your **Markdown content**, not links you write
directly in Pug layouts (a header "GitHub" button, a footer link). Add the same
attributes to those by hand:

```pug
a.site-header__cta(href=app.repo_url, target="_blank", rel="noopener noreferrer") GitHub
```

Render, and every outbound link — in content and in your layout — opens in a new
tab. This site does exactly this; try any GitHub link.

The hint does not reach layout links either. Write the notice into those links
yourself, as visible text or in an element that your CSS hides from view only.
