---
layout: pages/tutorial.pug
title: How this website is built
slug: how-this-site-is-built
lang: en
description: A case study of the Nera site itself — the plugins, the ordering, the local plugins, and how it is checked and deployed.
keywords: nera case study, static site example, nera website, dogfooding
tags: case-study, plugins, advanced
pagination_order: 13
createdAt: 2026-07-13
verified_on: 2026-12-27
verified_with:
    nera: 1.40.0
    plugin-canonical-links: 2.4.0
    plugin-code-blocks: 2.0.0
    plugin-link-attributes: 3.2.0
    plugin-navigation: 3.2.0
    plugin-page-data: 1.1.0
    plugin-page-pagination: 2.5.0
    plugin-search: 3.0.0
    plugin-stacks: 2.5.0
    plugin-tags: 3.5.0
---
This whole site is built with Nera. Nothing here is special-cased — it's the same
generator and the same public plugins you'd install. Here's the full recipe.

## Scaffolded like any site

It started with the nera CLI, which scaffolds a site whose one Nera dependency is
`@nera-static/nera` (it brings the `@nera-static/core` engine):

```bash
npx @nera-static/nera new nera-website
```

## Fourteen plugins, each doing one thing

| Plugin | Job | Config |
| --- | --- | --- |
| `plugin-navigation` | Header + footer menus with active states | `config/navigation.yaml` |
| `plugin-tags` | Tutorial tags + per-language `/tutorials/tags/*` pages | `config/tags.yaml` |
| `plugin-search` | Per-language client-side search index + box | `config/search.yaml` |
| `plugin-page-pagination` | Prev/next in docs and tutorials | `config/page-pagination.yaml` |
| `plugin-canonical-links` | Canonical `<link>` tags for SEO | `config/canonical-links.yaml` |
| `plugin-link-attributes` | External links open in a new tab | `config/link-attributes.yaml` |
| `plugin-code-blocks` | Build-time syntax highlighting with a copy button | `config/code-blocks.yaml` |
| `plugin-page-data` | The [plugin](/plugins/index.html) and [theme](/themes/index.html) catalogs, read from `data/plugins.yaml` and `data/themes.yaml` | — |
| `plugin-stacks` | The homepage feature grid, one Markdown file per feature in `pages/stacks/home-features/` (see [Reusable content blocks](/tutorials/reusable-content-blocks.html)) | — |
| `tutorials-list` (local) | Builds `app.tutorials` for the index | — |
| `llms-txt` (local) | `llms.txt`, `llms-full.txt` and a `.md` per page for AI assistants | `config/llms-txt.yaml` |
| `skill-zip` (local) | [The Nera skill](/docs/using-ai.html) as a zip for claude.ai and Claude Desktop | — |
| `heading-ids` (local) | An `id` on every h2–h4, so sections can be linked | — |
| `table-scroll` (local) | Wraps every Markdown table in a `.table-scroll` box, so wide tables scroll on phones | — |

The five local plugins — `tutorials-list`, `llms-txt`, `skill-zip`,
`heading-ids` and `table-scroll` — live in `plugins/`, set with `folders.plugins` in `config/app.yaml`. `llms-txt` and
`skill-zip` write files rather than data, and hand them to the build through the
`getAssets` hook (see [Write your own local plugin](/tutorials/write-a-local-plugin.html)).
`skill-zip` reads the skill from the installed `@nera-static/nera`, so the
download always matches the CLI the site builds with. Most of the others have
their own tutorial in this section, if you want the details.

## Order matters — canonical links and search run last

Search builds its index from the final state of every page, so it has to run after
everything else. Canonical links have to come after `plugin-tags` too, or the tag
pages it generates get no canonical link — and alphabetically, `canonical-links`
would run before `tags`. `config/plugin-order.yaml` says so:

```yaml
plugin-order:
    - start:
          - plugin-page-data
    - end:
          - plugin-canonical-links
          - plugin-search
```

`plugin-page-data` runs first for the opposite reason: the local `llms-txt`
reads the plugin and theme catalogs it builds, and alphabetically `llms-txt`
would run before it. Everything else runs alphabetically in between. These
two lists are the only places plugin ordering is load-bearing on this site.

## Templates we own

Plugins that ship views were published into `theme/views/vendor/` with commands like
`npx nera-navigation`. Today `npx nera add <name>` runs that command for you, in the
same step as the install and the copy of the plugin's default config. We keep
those copies exactly as the installed plugins ship them and style their BEM
classes from our own CSS; markup of our own goes into our own views (the tag
pages render through `theme/views/pages/tag-overview.pug`). Nothing important is
hidden inside `node_modules`.

## Content is just Markdown

Every page you're reading is a Markdown file under `pages/` with a `layout` in its
frontmatter. The docs are `pages/docs/*.md`; this tutorial is
`pages/tutorials/how-this-site-is-built.md`. Folders become URLs; no routing config
exists.

## Build

```bash
npm run build   # pages/ -> public/
```

## Checks and deploy

Every push to `main` and every pull request against it runs
[`.github/workflows/test.yml`](https://github.com/seebaermichi/nera-website/blob/main/.github/workflows/test.yml) on Node 22 and 24 — the same commands you can run
locally:

```bash
npm ci
npm run lint              # nera-stan: code, CSS, Pug and structure
npm test                  # vitest on the local plugins' and scripts' tests
npm run validate          # nera validate: layouts, includes, frontmatter
npm run build -- --check  # nera build --check
```

`--check` looks at the built `public/` for broken links and for
accessibility, privacy and legal-notice problems and reports what it finds. Findings are warnings, so they
fail the run only for a rule that `config/validate.yaml` promotes to an error.

A push to `main` then runs [`.github/workflows/deploy.yml`](https://github.com/seebaermichi/nera-website/blob/main/.github/workflows/deploy.yml): `npm ci`,
`npm run build`, then `npm run build:demos` and `npm run check:demos`, which build
and check the demos of the [blog and business themes](/themes/index.html) under
`/themes/blog/` and `/themes/business/` from the starters' latest
releases. `public/` is then published to GitHub Pages — the site you are reading at
nera.js.org.

That's the entire stack: Markdown in, static HTML out, plugins for the rest. If
you've read the other tutorials in this section, you've now seen every piece of it
in isolation — this is just all of them together.
