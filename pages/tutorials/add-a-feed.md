---
layout: pages/tutorial.pug
title: Add an RSS or Atom feed
slug: add-a-feed
lang: en
description: Use plugin-feed to write an Atom or RSS feed of your posts, one per language, and link it from every page.
keywords: nera feed, rss feed, atom feed, plugin-feed, blog feed, static site feed
tags: blog, plugins
pagination_order: 15
createdAt: 2026-12-07
verified_on: 2026-12-11
verified_with:
    nera: 1.37.0
    plugin-feed: 1.1.0
---
A feed lets readers follow your blog in a feed reader without visiting the site.
`@nera-static/plugin-feed` writes it at build time: an Atom feed by default,
RSS 2.0 on request, one feed per language. A small partial links it from every
page, so browsers and feed readers find it. This tutorial starts from a site
created with `nera new`; every snippet and output below comes from such a site.

## 1. Install

```bash
npx nera add feed
```

`nera add` installs the package, copies its default `config/feed.yaml` into your
site and publishes the partial to
`theme/views/vendor/plugin-feed/feed-link.pug`. Nera picks the plugin up from
your `package.json` on its own. Publishing skips a `vendor/plugin-feed/` folder
that already exists, so your edits are safe; `npx nera-feed --force` overwrites
it with the shipped partial after an upgrade.

## 2. Set your origin

Every URL in a feed is absolute, so the plugin needs your site's origin. Build
right after installing and it tells you so:

```text
⚠️ plugin-feed: no site origin, so no feed was written. Set `origin` in config/app.yaml (or `app_origin` in config/canonical-links.yaml).
```

Set it once in `config/app.yaml`:

```yaml
origin: https://example.com
```

A site that already uses `@nera-static/plugin-canonical-links` with
`app_origin` in `config/canonical-links.yaml` can keep it there: the feed reads
it when `app.yaml` has no `origin`. [Add canonical links for
SEO](/tutorials/canonical-links-seo.html) explains both.

## 3. Write posts the feed picks up

Build again, and the next warning appears:

```text
⚠️ plugin-feed: no page is a feed entry, so no feed was written. Entries are pages whose layout is one of "pages/post.pug"; set `layouts` (or `include`) in config/feed.yaml to match your posts.
```

A post is a page whose `layout` is one of `layouts` in `config/feed.yaml`,
`pages/post.pug` by default: the post layout of `@nera-static/theme-blog` and
the other blog themes. A site from `nera new` has no such template, so create
`theme/views/pages/post.pug`:

```pug
extends ../layouts/layout

block content
    main#main
        article !{ content }
```

Then a post, `pages/posts/hello-world.md`:

```markdown
---
layout: pages/post.pug
title: Hello world
description: My first post.
date: 2026-10-01
---

# Hello world

Welcome to my new blog. Read [about me](/about.html).
```

**Give every post a `date:`.** The feed reads the published date from `date`,
`datePublished` or `published` and the updated date from `updated`, `updatedAt`,
`lastmod` or `dateModified` (else the published date). It never reads
`createdAt`: Nera fills that from the file's creation time when the frontmatter
has no date, and on a CI build server every file is created at the same moment.
A post with only `createdAt:` — as in [Build a blog](/tutorials/build-a-blog.html)
— is left out:

```text
⚠️ plugin-feed: left out of the feed, because they have no valid date: /posts/second-post.html. Set `date:` in their frontmatter (e.g. `date: 2026-10-14`).
```

Write a date as `2026-10-01` or `2026-10-01T09:30:00Z`; a date without a time
zone counts as UTC. Any other form is ignored with a warning of its own:

```text
⚠️ plugin-feed: /posts/bad-date.html: ignoring date "1.10.2026", expected a date like 2026-10-01 or 2026-10-01T09:30:00Z
```

Some pages with the post layout should stay out of the feed. A page is left
out when its frontmatter sets `feed: false`, or when its `robots` value contains
`noindex` (without `robots` in the frontmatter, `robots` from `config/app.yaml`
counts):

```markdown
---
layout: pages/post.pug
title: Draft
date: 2026-10-09
feed: false
---
```

## 4. Build and read the feed

```bash
npm run build
```

`public/feed.xml` now holds the post, newest first, with its HTML as entry
content and every link in it made absolute:

```xml:public/feed.xml
<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
    <title>My Nera Site</title>
    <subtitle>A static site built with Nera</subtitle>
    <link rel="self" type="application/atom+xml" href="https://example.com/feed.xml"/>
    <link rel="alternate" type="text/html" href="https://example.com/index.html"/>
    <id>https://example.com/feed.xml</id>
    <updated>2026-10-01T00:00:00Z</updated>
    <author>
        <name>My Nera Site</name>
    </author>
    <entry>
        <title>Hello world</title>
        <link rel="alternate" type="text/html" href="https://example.com/posts/hello-world.html"/>
        <id>https://example.com/posts/hello-world.html</id>
        <published>2026-10-01T00:00:00Z</published>
        <updated>2026-10-01T00:00:00Z</updated>
        <summary type="text">My first post.</summary>
        <content type="html">&lt;h1&gt;Hello world&lt;/h1&gt;
&lt;p&gt;Welcome to my new blog. Read &lt;a href=&quot;https://example.com/about.html&quot;&gt;about me&lt;/a&gt;.&lt;/p&gt;
</content>
    </entry>
</feed>
```

The title and author are `name` from `config/app.yaml`, the subtitle is the
`app_description` translation. The feed's `<updated>` is the newest entry's
date, never the build time, so rebuilding an unchanged site gives the same file.

## 5. Configure

`config/feed.yaml`, the file `nera add` copied, holds the defaults, so it
changes nothing until you edit it. Every key is optional:

| Key | Default | What it does |
| --- | --- | --- |
| `format` | `atom` | `atom` writes `feed.xml`, `rss` writes `rss.xml` (RSS 2.0), `both` writes both |
| `layouts` | `[pages/post.pug]` | pages with one of these layouts are posts |
| `include` | `[]` | more pages, by URL pattern |
| `exclude` | `[]` | pages to leave out, by URL pattern |
| `limit` | `20` | entries per feed, newest first |
| `content` | `full` | `full`: the post's HTML; `summary`: `description` (else `lead`) only |
| `title` | `name` from `app.yaml` | a string, or one per language |
| `subtitle` | the `app_description` translation | a string, or one per language |
| `author` | `name` from `app.yaml` | the feed's author |

`include` and `exclude` match a page's URL from start to end, without
`base_path`; `*` matches any characters, `/` included. For example:

```yaml:config/feed.yaml
format: both
include:
    - /notes/*
limit: 10
content: summary
title: My Blog
subtitle: Notes on building things
author: Jane Doe
```

adds every page under `pages/notes/` to the feed, whatever its layout, and
writes `public/rss.xml` next to `public/feed.xml`. That is also how posts with
another layout join the feed: the posts of [Build a blog](/tutorials/build-a-blog.html)
use `pages/default.pug`, so `include: ['/posts/*']` picks them up. An entry in
RSS:

```xml:public/rss.xml
<item>
    <title>My second post</title>
    <link>https://example.com/posts/second-post.html</link>
    <guid isPermaLink="true">https://example.com/posts/second-post.html</guid>
    <pubDate>Thu, 08 Oct 2026 00:00:00 GMT</pubDate>
    <description>What I learned this week.</description>
</item>
```

With `content: full`, an RSS item carries the HTML in `<content:encoded>` as
well. A misspelt key does not fail the build, it warns and is ignored:

```text
⚠️ plugin-feed: config/feed.yaml: ignoring unknown key "formats"
```

## 6. Link the feed from every page

The feed exists, but nothing points to it yet. Include the published partial
in your layout's `<head>`, in `theme/views/layouts/layout.pug`:

```pug
head
    meta(charset='UTF-8')
    //- … the other head lines …
    include /vendor/plugin-feed/feed-link
```

Every page then carries a link to the feed of its own language:

```html
<link rel="alternate" type="application/atom+xml" href="/feed.xml" title="My Nera Site" />
```

On a blog theme the include goes into the theme's empty seam instead: put
`include /vendor/plugin-feed/feed-link` into your own
`theme/views/partials/feed-link.pug`, as the blog starters do. The partial reads
`app.feeds`: per language, a list of the feeds with `format`, `type`, `href`
(with `base_path`), the absolute `url` and `title`. Use it for a visible link,
for example in your footer:

```pug
each feed in (app.feeds || {})[meta.lang || app.lang] || []
    a(href=feed.href)= feed.format === 'rss' ? 'RSS' : 'Atom feed'
```

## 7. Multilingual sites

Feeds are never mixed across languages. A page's language is its `lang`, else
`lang` from `config/app.yaml`. The site's language gets `/feed.xml`, every other
language with posts `/<lang>/feed.xml`. Add a German post,
`pages/de/posts/hallo-welt.md` with `lang: de`, and the build writes
`public/de/feed.xml` beside `public/feed.xml`. Give each language its own feed
title:

```yaml:config/feed.yaml
title:
    en: My Blog
    de: Mein Blog
```

A German page then links `/de/feed.xml`, an English one `/feed.xml`:

```html
<link rel="alternate" type="application/atom+xml" href="/de/feed.xml" title="Mein Blog" />
```

The German feed has a subtitle only if `config/app.yaml` has an `app_description`
translation for `de`, or `subtitle` sets one. A language without posts gets no
feed, and its pages no link.

If your site is served from a subdirectory, set `base_path` in
`config/app.yaml` as usual. With `base_path: /blog/`, every URL in the feed
includes it, the links inside entry content too
(`https://example.com/blog/about.html`), and the partial links
`/blog/feed.xml`. Nera itself rewrites `base_path` only in HTML, CSS and JSON,
so the plugin writes it into the XML for you.

## 8. Plugin order

The plugin decides which languages get a link before the page list is final,
and writes the feeds afterwards. If a plugin that runs after it adds or removes
posts, link and feed disagree, and the build says so:

```text
⚠️ plugin-feed: pages link a feed for de, but it has no entries, so no feed was written. A plugin running after plugin-feed changed the posts; list plugin-feed under `end:` in config/plugin-order.yaml.
```

Plugins run in alphabetical order, so list the feed last in
`config/plugin-order.yaml`:

```yaml:config/plugin-order.yaml
plugin-order:
    - end:
          - plugin-feed
```

Plugins that only add pages which are not posts, such as the tag overview pages
of `@nera-static/plugin-tags`, do not need this.

That is a complete feed. Next, a sitemap reads the same `origin` and
`base_path`: see [Add canonical links for SEO](/tutorials/canonical-links-seo.html).
