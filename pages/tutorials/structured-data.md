---
layout: pages/tutorial.pug
title: Structured data for search engines
slug: structured-data
lang: en
description: Use plugin-structured-data to put schema.org JSON-LD into every page, for your business, your blog posts, events and breadcrumbs, and check it before you deploy.
keywords: nera structured data, schema.org, json-ld, plugin-structured-data, rich results, local business seo, blogposting
tags: seo, plugins
pagination_order: 16
createdAt: 2026-12-07
verified_on: 2026-12-07
verified_with:
    nera: 1.33.0
    plugin-structured-data: 2.0.0
    validate: 1.13.0
---
Structured data tells search engines and AI assistants in a fixed vocabulary
what a page is about: who runs the site, where the business is and when it
opens, when a post was published, when an event starts.
`@nera-static/plugin-structured-data` writes it at build time as one
[schema.org](https://schema.org) JSON-LD block in the `<head>` of every page.
Nothing on the page changes for your visitors. This tutorial starts from a
site created with `nera new`; every snippet and output below comes from such
a site.

## 1. Install

```bash
npx nera add structured-data
```

`nera add` installs the package, copies its annotated default
`config/structured-data.yaml` into your site and publishes the view to
`theme/views/vendor/plugin-structured-data/index.pug`. Nera picks the plugin up
from your `package.json` on its own.

## 2. Set your origin

Every URL in structured data is absolute, so the plugin needs your site's
origin. Build right after installing and it tells you so:

```text
⚠️ plugin-structured-data: no site origin, so no structured data was emitted. Set `origin` in config/app.yaml (or `app_origin` in config/canonical-links.yaml).
```

Set it once in `config/app.yaml`:

```yaml
origin: https://example.com
```

A site that already uses `@nera-static/plugin-canonical-links` with
`app_origin` in `config/canonical-links.yaml` can keep it there: the plugin
reads it when `app.yaml` has no `origin`. [Add canonical links for
SEO](/tutorials/canonical-links-seo.html) explains both. If your site is served
from a subdirectory, `base_path` from `config/app.yaml` is part of every URL
and id.

## 3. Include it in the `<head>`

The plugin computes the data, the published view prints it. Include the view
in your layout's `<head>`, in `theme/views/layouts/layout.pug`:

```pug
head
    meta(charset='UTF-8')
    //- … the other head lines …
    include /vendor/plugin-structured-data/index
```

The leading slash resolves against `theme/views/`, wherever the including file
sits. Build again, and every page carries a block like this one:

```html:public/index.html
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [{
      "@id": "https://example.com/#entity",
      "@type": "Organization",
      "name": "My Nera Site",
      "url": "https://example.com/"
    }, {
      "@id": "https://example.com/#website",
      "@type": "WebSite",
      "inLanguage": "en",
      "name": "My Nera Site",
      "publisher": {
        "@id": "https://example.com/#entity"
      },
      "url": "https://example.com/"
    }]
  }
</script>
```

Two nodes, on every page: the site entity (who runs the site) and the
`WebSite`. Both are named after `name` in `config/app.yaml` until you say
otherwise. The nodes point to each other by their `@id`, which never changes,
so `publisher` always resolves.

### On a theme, or a starter

Every Nera theme ends its `<head>` with an empty seam,
`partials/head-extra.pug`. Put the include into your own
`theme/views/partials/head-extra.pug` instead of a layout:

```pug:theme/views/partials/head-extra.pug
include /vendor/plugin-structured-data/index
```

Your file replaces the theme's whole partial, so if you already include other
views there, such as the canonical links, keep them and add the line. The
starters `business`, `portfolio`, `blog`, `stack`, `ansitz` and `umwege` ship
the plugin set up this way, with a `config/structured-data.yaml` of
placeholders: replace them with your own details (section 5) before you deploy.

## 4. Plugin order

The plugin gives structured data to the pages that exist when it runs. Plugins
run in alphabetical order, so a plugin that adds pages and sorts after it
comes too late. Add `@nera-static/plugin-tags` (`npx nera add tags`) and tag a
post, and its tag pages `public/tags/<tag>.html` have no JSON-LD at all. List
the plugin last, in `config/plugin-order.yaml`:

```yaml:config/plugin-order.yaml
plugin-order:
    - end:
          - plugin-structured-data
```

With the next build the tag pages carry the entity and the `WebSite` too. If
`end:` already lists plugins, such as `plugin-canonical-links` or
`plugin-feed`, add it to the same list; the order among them does not matter.
Running last also lets it read the Open Graph image that
`@nera-static/plugin-images` creates for a post.

## 5. Describe who runs the site

`config/structured-data.yaml` describes the site entity. `type` is any
schema.org type: `Organization` (the default) for a company or a club,
`LocalBusiness` or one of its subtypes (`ProfessionalService`, `Restaurant`,
`Dentist`, …) for a business with a place customers can visit or call, and
`Person` for a personal site. A web design studio in Berlin:

```yaml:config/structured-data.yaml
entity:
    type: ProfessionalService
    name: Example Studio
    logo: /img/logo.png
    image: /img/office.jpg
    description: Web design in Berlin.
    email: hello@example.com
    telephone: '+49 30 1234567'
    address:
        streetAddress: Example Street 1
        postalCode: '10115'
        addressLocality: Berlin
        addressCountry: DE
    opening_hours: Mo-Fr 09:00-17:00
    same_as:
        - https://github.com/example
    properties:
        priceRange: €€

website:
    name: Example Studio
```

Every key is optional. Without `name`, the entity is named after `name` in
`config/app.yaml`. A path such as `/img/logo.png` is made absolute against your
origin. `address` takes schema.org's property names, or one line of text.
`opening_hours` uses schema.org's notation: days `Mo Tu We Th Fr Sa Su` as a
range (`Mo-Fr`) or a list (`Mo,We,Fr`), then times (`09:00-12:00,13:00-17:00`);
a list of such entries works too. `same_as` lists your profiles elsewhere, and
`properties` is copied into the node as it is, for anything the other keys do
not cover, here `priceRange`. Quote a telephone number, or YAML may read it as
a number. The built entity:

```json:public/index.html
"@id": "https://example.com/#entity",
"@type": "ProfessionalService",
"address": {
  "@type": "PostalAddress",
  "addressCountry": "DE",
  "addressLocality": "Berlin",
  "postalCode": "10115",
  "streetAddress": "Example Street 1"
},
"description": "Web design in Berlin.",
"email": "hello@example.com",
"image": "https://example.com/img/office.jpg",
"logo": "https://example.com/img/logo.png",
"name": "Example Studio",
"openingHoursSpecification": [{
  "@type": "OpeningHoursSpecification",
  "closes": "17:00:00",
  "dayOfWeek": ["https://schema.org/Monday", "https://schema.org/Tuesday", "https://schema.org/Wednesday", "https://schema.org/Thursday", "https://schema.org/Friday"],
  "opens": "09:00:00"
}],
"priceRange": "€€",
"sameAs": ["https://github.com/example"],
"telephone": "+49 30 1234567",
"url": "https://example.com/"
```

For a `LocalBusiness`, Google's Rich Results Test asks for an `image` and a
`priceRange`; without them it reports warnings, which do not block the rich
result. A misspelt key does not fail the build, it warns and is ignored:

```text
⚠️ plugin-structured-data: config/structured-data.yaml: ignoring unknown key entity."nmae"
```

## 6. Blog posts

A page becomes a post when its frontmatter sets `is_blog_<lang>` to `true`:
`is_blog_en` on an English page, `is_blog_de` on a German one. Mark a post,
`pages/posts/hello-world.md`:

```markdown
---
layout: pages/default.pug
title: Hello world
description: My first post.
is_blog_en: true
date: 2026-10-01
updated: 2026-10-08T09:30:00+02:00
image: /img/hello.jpg
---

# Hello world

Welcome to my new blog.
```

The page gets a third node, a `BlogPosting`:

```json:public/posts/hello-world.html
"@id": "https://example.com/posts/hello-world.html#page",
"@type": "BlogPosting",
"author": {
  "@id": "https://example.com/#entity"
},
"dateModified": "2026-10-08T07:30:00Z",
"datePublished": "2026-10-01T00:00:00Z",
"description": "My first post.",
"headline": "Hello world",
"image": "https://example.com/img/hello.jpg",
"inLanguage": "en",
"mainEntityOfPage": "https://example.com/posts/hello-world.html",
"publisher": {
  "@id": "https://example.com/#entity"
},
"url": "https://example.com/posts/hello-world.html"
```

Dates are written in UTC with a time, because Google's Rich Results Test flags
a date without a time zone: a day alone becomes midnight UTC, and
`09:30:00+02:00` becomes `07:30:00Z`, the same moment. A time without an
offset counts as UTC. `datePublished` comes from `date`, `datePublished` or
`published`, `dateModified` from `updated`, `updatedAt`, `lastmod` or
`dateModified`, else it equals `datePublished`.

**Give every post a `date:`.** The plugin never reads `createdAt`: Nera fills
that from the file's creation time when the frontmatter has none, and on a CI
build server every file is created at the moment of the build. A post with
only `createdAt:` — as in [Build a blog](/tutorials/build-a-blog.html) — gets a
`BlogPosting` without any date, and the build says nothing. A value that is
not a date warns and is skipped:

```text
⚠️ plugin-structured-data: /posts/bad-date.html: ignoring date "1.10.2026", expected a date like 2026-10-01 or 2026-10-01T09:30:00Z
```

Your posts already carry another flag? Set it as the key, as the blog starter
does with `is_post`; `{lang}` in the key stands for the page's language.
`type` picks another kind of article:

```yaml:config/structured-data.yaml
articles:
    key: is_post
    type: Article
```

## 7. Events

A page that announces an event gets an `Event` node when its frontmatter has
an `event:` mapping with at least a `startDate`. `pages/events/meetup.md`:

```markdown
---
layout: pages/default.pug
title: Nera meetup
description: An evening about static sites.
event:
    startDate: '2026-12-03T19:00:00+01:00'
    endDate: '2026-12-03T22:00:00+01:00'
    location:
        name: Example Hall
        address:
            streetAddress: Example Street 1
            postalCode: '10115'
            addressLocality: Berlin
            addressCountry: DE
    eventStatus: https://schema.org/EventScheduled
---
```

```json:public/events/meetup.html
"@id": "https://example.com/events/meetup.html#event",
"@type": "Event",
"description": "An evening about static sites.",
"endDate": "2026-12-03T22:00:00+01:00",
"eventStatus": "https://schema.org/EventScheduled",
"inLanguage": "en",
"location": {
  "@type": "Place",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "DE",
    "addressLocality": "Berlin",
    "postalCode": "10115",
    "streetAddress": "Example Street 1"
  },
  "name": "Example Hall"
},
"name": "Nera meetup",
"organizer": {
  "@id": "https://example.com/#entity"
},
"startDate": "2026-12-03T19:00:00+01:00",
"url": "https://example.com/events/meetup.html"
```

Unlike a post's dates, event dates are written as you wrote them: the start
time is the venue's local time. Quote a date with a time, as above; unquoted,
YAML turns it into a point in time, which is written in UTC without your
offset. `name` and `description` come from the page unless the mapping sets
them, and every other key, such as `eventStatus` or `offers`, is copied as it
is. For a rich result, Google requires a `name`, a `startDate` and a
`location` with a postal `address`.

## 8. Breadcrumbs

A breadcrumb trail shows search engines where a page sits in your site. Switch
it on in `config/structured-data.yaml`:

```yaml:config/structured-data.yaml
breadcrumbs: true
```

The trail is the index page of each folder above the page, from the top down,
then the page itself, each named by its `title`. With a `pages/posts/index.md`
titled "Blog", the post gets:

```json:public/posts/hello-world.html
"@id": "https://example.com/posts/hello-world.html#breadcrumbs",
"@type": "BreadcrumbList",
"itemListElement": [{
  "@type": "ListItem",
  "item": "https://example.com/index.html",
  "name": "Home",
  "position": 1
}, {
  "@type": "ListItem",
  "item": "https://example.com/posts/index.html",
  "name": "Blog",
  "position": 2
}, {
  "@type": "ListItem",
  "item": "https://example.com/posts/hello-world.html",
  "name": "Hello world",
  "position": 3
}]
```

A folder without an index page, or one without `layout` or
`title`, is skipped. A trail of fewer than two items, such as the home
page's, is left out, as Google requires at least two.

## 9. Change a single page

A page's frontmatter can change its own node with `structured_data`. On a
post, the keys are merged over the `BlogPosting`, and `null` removes one:

```yaml
structured_data:
    '@type': TechArticle
    keywords: [nera, json-ld]
    image: null
```

The post is then a `TechArticle` with `"keywords": ["nera", "json-ld"]` and no
`image`. On a page that is not a post, the same key adds a node, which needs
its own `@type`:

```yaml
structured_data:
    '@type': ContactPage
    name: Contact
```

```json:public/contact.html
"@id": "https://example.com/contact.html#page",
"@type": "ContactPage",
"inLanguage": "en",
"name": "Contact",
"url": "https://example.com/contact.html"
```

And `structured_data: false` drops the page's block entirely, entity and
`WebSite` included, for example on the privacy page.

## 10. Multilingual sites

Every node carries the page's language: its `lang`, else `lang` from
`config/app.yaml`. A German post sets `lang: de` and `is_blog_de: true`, and its
`WebSite` and `BlogPosting` say `"inLanguage": "de"`. The entity's texts
(`name`, `description`, `url`, `logo`, `image`, `email`, `telephone`, each
`address` value, each `area_served` entry) and `website.name` may be a map by
language:

```yaml:config/structured-data.yaml
entity:
    description:
        en: Web design in Berlin.
        de: Webdesign in Berlin.
```

A German page then carries `"description": "Webdesign in Berlin."`. A language
missing from the map falls back to the site's `lang`. The breadcrumb trail of
a German page starts at `/de/index.html`, never at the English home page.

## 11. Check the result

`nera build --check` (or `npm run check` on a site from `nera new`) runs the
output rule `seo-jsonld` over the built pages. It catches a block that is
empty, not valid JSON, or has no `@context`; search engines ignore such a block
whole. The plugin's own block always passes; the rule is there for a block
you write by hand into a layout, such as this one without `@context`:

```pug
script(type='application/ld+json').
    { "@type": "Organization", "name": "Example Studio" }
```

```text
public/contact.html
  :72   warning  `<script type="application/ld+json">` has no `@context` — search engines cannot tell which vocabulary its types come from and ignore the block; add `"@context": "https://schema.org"` in the layout, or in the page's `structured_data` frontmatter (on 12 pages, e.g. public/contact.html, public/de/index.html, public/de/posts/hallo-welt.html, …)  seo-jsonld
```

The rule does not check whether the types and properties are valid
schema.org, or whether a page qualifies for a rich result. For that, test a
deployed page, or paste its JSON-LD:

- The [Schema Markup Validator](https://validator.schema.org) checks the
  schema.org vocabulary: unknown types, misspelt properties.
- Google's [Rich Results Test](https://search.google.com/test/rich-results)
  shows which rich results a page qualifies for, and which required or
  recommended fields are missing.

That is structured data for the whole site. Next, the canonical links and the
sitemap read the same `origin` and `base_path`: see [Add canonical links for
SEO](/tutorials/canonical-links-seo.html).
