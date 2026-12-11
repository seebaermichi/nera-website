---
layout: pages/tutorial.pug
title: Highlight your popular content
slug: highlight-popular-content
lang: en
description: Mark pages in their frontmatter and let plugin-popular-content collect them into hand-picked, ordered lists such as "Popular posts" or "Start here".
keywords: nera popular content, plugin-popular-content, popular posts, featured posts, start here, homepage teasers
tags: plugins, blog
pagination_order: 17
createdAt: 2026-12-07
verified_on: 2026-12-11
verified_with:
    nera: 1.37.0
    plugin-popular-content: 3.3.0
---
A "Popular posts" box or a "Start here" row on the home page is a list you
pick by hand. Kept in a template, it goes stale the moment you rename a post.
`@nera-static/plugin-popular-content` turns it around: you mark the pages
themselves in their frontmatter, and the plugin collects them into ordered
lists at build time. This tutorial starts from a site created with `nera new`;
every snippet and output below comes from such a site.

## 1. Install

```bash
npx nera add popular-content
```

`nera add` installs the package, copies its default
`config/popular-content.yaml` into your site and publishes two templates to
`theme/views/vendor/plugin-popular-content/`. Nera picks the plugin up from
your `package.json` on its own.

The config file is what makes lists. The plugin builds one list per entry
under `properties`, and only those: without `config/popular-content.yaml` it
collects nothing and says nothing, so a site installed by hand
(`npm install @nera-static/plugin-popular-content`) needs the file too.

## 2. One list

Say you have a few posts in `pages/posts/` and want the most popular ones on
the home page. Pick a frontmatter key, `popular`, and set it on the posts that
belong in the list. The value orders them:

```markdown:pages/posts/why-static-sites.md
---
layout: pages/default.pug
title: Why static sites
description: Speed, security, simplicity.
date: 2026-09-12
popular: 3
---
```

Give `pages/posts/first-steps.md` a `popular: 2` and
`pages/posts/writing-in-markdown.md` a `popular: 1`. A post without the key
stays out. Then name the key in `config/popular-content.yaml`, replacing the
shipped entries:

```yaml:config/popular-content.yaml
properties:
    - meta_property_name: popular
      order: desc
```

`meta_property_name` is the frontmatter key, and the name of the list:
`app.popularContent.popular`. `order: desc` puts the highest value first, so
`popular: 3` leads; `order: asc`, the default, puts the lowest first. Every
template sees the list, so render it wherever you like. The home page of a
`nera new` site uses `pages/default.pug`; give it a layout of its own,
`theme/views/pages/home.pug`:

```pug:theme/views/pages/home.pug
extends ../layouts/layout

block content
    main#main
        | !{ content }
        - var popular = (app.popularContent && app.popularContent.popular) || []
        if popular.length
            h2 Popular posts
            ul
                each item in popular
                    li
                        a(href=item.href)= item.title
```

and switch `pages/index.md` to it with `layout: pages/home.pug`. The guard in
the second line matters: `app.popularContent` is always there, but a list only
exists for a key the config names. Without the guard, deleting or renaming the
entry in the config breaks the build; with it, the heading just disappears.
After `npm run build`, `public/index.html` lists the three posts, highest value
first:

```html
<h2>Popular posts</h2>
<ul>
  <li><a href="/posts/why-static-sites.html">Why static sites</a></li>
  <li><a href="/posts/first-steps.html">First steps with Nera</a></li>
  <li><a href="/posts/writing-in-markdown.html">Writing in Markdown</a></li>
</ul>
```

With `order: asc` the same posts come in reverse, `popular: 1` first. Each
`item` is the page's whole frontmatter plus `href` and its rendered `content`,
so `item.description` or `item.date` are there too.

## 3. Two lists

Newcomers need a different list than regulars: not the most read posts, but
the ones to read first, in reading order. Add a second entry with its own key
and order:

```yaml:config/popular-content.yaml
properties:
    - meta_property_name: popular
      order: desc
    - meta_property_name: start_here
      order: asc
```

and mark the posts for it. A post can be in both lists:

```markdown:pages/posts/first-steps.md
---
layout: pages/default.pug
title: First steps with Nera
description: From nera new to a live site.
date: 2026-10-01
popular: 2
start_here: 1
---
```

With `start_here: 2` on "Writing in Markdown" and `start_here: 3` on "Why
static sites", `app.popularContent.start_here` holds the three posts in reading
order, lowest first, while `app.popularContent.popular` keeps its own order.
Add as many lists as you like; each entry under `properties` is one.

## 4. Use the published templates

Instead of writing the markup yourself, include the two templates `nera add`
published: `popular-content.pug`, a list with title, description and date, and
`teaser.pug`, a grid of cards. They render the keys of the shipped config,
`is_popular` and `is_home_teaser`; for your own key names set
`popularContentKey` and `homeTeaserKey` before the include:

```pug:theme/views/pages/home.pug
extends ../layouts/layout

block content
    main#main
        | !{ content }
        - var homeTeaserKey = 'start_here'
        include /vendor/plugin-popular-content/teaser
        - var popularContentKey = 'popular'
        include /vendor/plugin-popular-content/popular-content
```

The build writes the start-here posts as cards and the popular posts as a list
(shortened, line breaks as in `public/index.html`):

```html
<section class="home-teasers">
  <h2 class="home-teasers__title">Featured Content</h2>
  <div class="home-teasers__grid">
    <article class="home-teasers__card">
      <header class="home-teasers__header">
        <h3 class="home-teasers__card-title">First steps with Nera</h3>
      </header>
      <div class="home-teasers__content">
        <p class="home-teasers__description">From nera new to a live site.</p>
      </div>
      <footer class="home-teasers__footer"><a class="home-teasers__link" href="/posts/first-steps.html">Read more</a></footer>
    </article>
    <!-- … "Writing in Markdown", "Why static sites" … -->
  </div>
</section>
<section class="popular-content">
  <h2 class="popular-content__title">Popular Content</h2>
  <ul class="popular-content__list">
    <li class="popular-content__item"><a class="popular-content__link" href="/posts/why-static-sites.html">Why static sites</a>
      <p class="popular-content__description">Speed, security, simplicity.</p><span class="popular-content__date">9/12/2026, 12:00:00 AM</span>
    </li>
    <!-- … "First steps with Nera", "Writing in Markdown" … -->
  </ul>
</section>
```

A description appears only for a page that has one, and an empty list renders
nothing, not even the `<section>`.

**Style them by their BEM classes.** `.popular-content`, `__title`, `__list`,
`__item`, `__link`, `__description`, `__date`, and `.home-teasers`, `__title`,
`__grid`, `__card`, `__header`, `__card-title`, `__content`, `__description`,
`__footer`, `__link`. The plugin treats these names as a contract: only a
major release may rename one. For example, in `theme/assets/css/main.css`,
linked from your layout's `head` with `link(rel='stylesheet', href='/css/main.css')`:

```css:theme/assets/css/main.css
.home-teasers__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 1rem;
}

.home-teasers__card {
    border: 1px solid #ddd;
    border-radius: 0.5rem;
    padding: 1rem;
}

.popular-content__date {
    color: #666;
    font-size: 0.875rem;
}
```

**Edit the copies for everything else.** The published templates are your
files. The headings "Popular Content" and "Featured Content" are written into
them, so change them there. The date is the page's `createdAt`, written with
`toLocaleString()`: its text depends on the language and time zone of the
machine that builds, `12.9.2026, 02:00:00` on a German laptop in Berlin and
`9/12/2026, 12:00:00 AM` on a CI runner in UTC. To get the same text
everywhere, replace the last two lines of `popular-content.pug`:

```pug:theme/views/vendor/plugin-popular-content/popular-content.pug
if item.createdAt
    span.popular-content__date= new Date(item.createdAt).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
```

and every machine writes `September 12, 2026`.

**Republish after an upgrade.** Publishing skips a
`vendor/plugin-popular-content/` folder that already exists, so your edits are
safe, and an upgrade of the plugin never changes them:

```text
⚠️ Templates already exist at …/theme/views/vendor/plugin-popular-content. Skipping.
    Re-run with --force to overwrite (this will discard your edits).
```

`npx nera-popular-content --force` overwrites both files with the shipped
templates; make your edits again afterwards.

## 5. Which pages count

-   **Every page that sets the key, whatever the value.** `popular: false` and
    an empty `popular:` count too: `false` sorts like `0`, so with `order: desc`
    it lands at the end of the list. To take a page out, remove the key.
-   **Equal values: the oldest first.** Two posts with `popular: 2` are ordered
    by their `date` (or `datePublished`, `published`, else `createdAt`), the
    older first, in both directions; then by URL. Give posts a `date:`: without
    one, `createdAt` is the file's creation time, which is the same for every
    file on a CI build.
-   **All languages in one list.** The lists are not split by language: a
    German post `pages/de/posts/hallo.md` with `lang: de` and `popular: 5` lands
    at the top of the English home page's list. On a multilingual site, filter
    by the page's language in your template:

    ```pug
    - var lang = meta.lang || app.lang
    - var popular = ((app.popularContent && app.popularContent.popular) || []).filter((item) => (item.lang || app.lang) === lang)
    ```

    The shipped templates do not filter, so use your own markup there, or add
    the `.filter(…)` to your copy of the template.
-   **Pages without a layout too.** A page with the key but no `layout` is in
    the list, although Nera builds no file for it, so its link leads nowhere.
    Do not mark a [stack](/tutorials/reusable-content-blocks.html) or another
    unbuilt page for a list you link.
-   **Only pages that exist when it runs.** Plugins run in alphabetical order,
    and pages another plugin adds later, such as the tag pages of
    `@nera-static/plugin-tags`, are not seen. To include them, run this plugin
    last in `config/plugin-order.yaml`:

    ```yaml:config/plugin-order.yaml
    plugin-order:
        - end:
              - plugin-popular-content
    ```

## 6. Popular content, page lists or stacks?

Three plugins make lists of content; pick by where the list comes from.
`@nera-static/plugin-popular-content` takes the pages you mark, from anywhere
on the site, in the order you give them. `@nera-static/plugin-simple-page-list`
lists every page of a folder, such as all posts under `/posts`, without
marking any of them ([Build a blog](/tutorials/build-a-blog.html) uses it).
`@nera-static/plugin-stacks` places blocks of content that are no pages of
their own, such as a newsletter box ([Reusable content
blocks](/tutorials/reusable-content-blocks.html)). A blog can use all three:
the folder list for the archive, popular content for the home page, a stack
for the sign-up box.

## Next

[Build a blog](/tutorials/build-a-blog.html) lists every post newest-first
next to the ones you picked here. To group posts by topic instead of picking
them, see [Tag your content](/tutorials/tag-your-content.html).
