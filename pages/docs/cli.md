---
layout: pages/docs.pug
title: CLI reference
slug: cli
lang: en
description: The nera CLI — scaffold, build, preview, update, validate and check a site.
pagination_order: 7
---

# CLI reference

## The `nera` CLI (`@nera-static/nera`)

One command scaffolds, builds, previews, updates and validates a site. Scaffold
a new one with:

```bash
npx @nera-static/nera new <project-name>
```

`nera new .` scaffolds into the current, empty folder instead, and
`--theme <name>` starts the site from a theme. `--starter <name>` starts it
from a ready-to-edit starter kit instead (`ansitz`, `blank`, `blog`,
`business`, `portfolio`, `stack` or `umwege`; not together with `--theme`),
and `--name "<site name>"` and `--lang <code>` set `name` and `lang` in
`config/app.yaml`:

```bash
npx @nera-static/nera new my-blog --starter blog --name "My Blog" --lang de
```

`--variant <id>` picks one look of a starter that has several, such as
`--starter business --variant werkbank`; it needs `--starter`.
`--no-install` skips the `npm install` at the end; run it yourself later.

On a terminal, without `--starter` or `--yes`, `nera new` asks what you are
building, the site name and the language; with `--yes`, or without a terminal,
it never asks. [Starter kits](#starter-kits) below has the details.

A scaffolded site depends on `@nera-static/nera`, so run these from inside it
with `npx`, e.g. `npx nera validate`. The scaffold also wires `build`, `dev` and
`serve` to npm scripts, e.g. `npm run dev`:

| Command | What it does |
| --- | --- |
| `nera build` | Build `pages/` → `public/`; with `--check`, check the result too |
| `nera dev` | Build + live-reload preview on `:3000` |
| `nera serve` | Serve `public/` without rebuilding |
| `nera add <plugin>` | Add an official plugin: install it, copy its default config and publish its templates |
| `nera update` | Update the site's Nera packages (`npm update`) and raise their `^` ranges in `package.json` to the installed versions, then create or refresh `AGENTS.md` and `CLAUDE.md` |
| `nera validate` | Check layouts, includes and YAML before publishing |
| `nera check` | Check the built `public/` for broken links and for accessibility, privacy and legal-notice problems; with `--external`, request the links to other sites too |
| `nera publish` | Publish the site on GitHub Pages or Netlify: sign in with GitHub, create the repository, push and print the live URL |

**Publishing with `nera publish`.** `nera publish` takes a site from its
folder to a live URL through GitHub: it signs you in with the "Nera Static"
GitHub App, creates the repository (or reuses the one in
`config/publish.yaml`), generates `.github/workflows/deploy.yml`, pushes and
follows the Actions run. The host is GitHub Pages (`--target github-pages`,
the default): it switches Pages on with the GitHub Actions build type, sets
`base_path` in `config/app.yaml` for a project page (`/<repo>`; none for a
`<user>.github.io` repository or a custom domain) and prints the live URL.
`--domain <host>` sets a custom domain in the Pages settings, checks its DNS
and prints the records to set when they are missing or wrong. The other flags
are `--repo <name>` (default: the folder name), `--private` (GitHub Pages
serves a private repository only on a paid GitHub plan), `--yes`, `--json`
and `--sign-out` (removes the stored GitHub and Netlify sign-ins).

**Netlify** (`--target netlify`) is the host for a business site, since
Netlify's terms allow commercial sites on the free plan. GitHub Actions still
builds the site, and Netlify's own build never runs. `nera publish` signs you
in to Netlify in the browser (the page offers sign-up when you have no
account), creates the Netlify site (or reuses the one in
`config/publish.yaml`), stores `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` as
encrypted repository secrets, removes `base_path` and prints the
`<name>.netlify.app` address. `--domain <host>` sets the custom domain on the
Netlify site and checks its DNS the same way: an `A` record `75.2.60.5` for
an apex domain, a `CNAME` to `<name>.netlify.app` for a subdomain. Netlify's
free plan has 300 credits a month and a production deploy costs 15, so about
20 deploys a month; `nera publish` warns from 80 % of that budget. Every push
to `main` deploys, so batch your changes. To host somewhere else,
build the site and upload the contents of `public/` to any static host, as
[Deployment](/docs/deployment.html) describes.

**Choosing and changing the host.** On a terminal, without `--target` and
without a target in `config/publish.yaml`, `nera publish` asks "Is this a site
for a business?": yes recommends Netlify, no (or Enter) recommends GitHub
Pages, and you can pick either. With `--yes`, `--json` or without a terminal
nothing is asked and GitHub Pages is the default. The choice is kept in
`config/publish.yaml`. `nera publish --target <other>` later moves the site:
it sets up the new host and swaps the workflow's deploy job, but leaves the
old host untouched and prints how to remove the site there (and the unused
Netlify secrets). A custom domain still points at the old host until you run
with `--domain <host>` and change its DNS records. `--json` reports the old
host as `movedFrom`.

### Adding a plugin

`nera add <plugin>` adds one official plugin to the site. It needs
`@nera-static/nera` 1.26.0 or later; on an older site, run `npx nera update`
first.

```bash
npx nera add sitemap
```

It takes one plugin per call, written as `<name>`, `plugin-<name>` or
`@nera-static/plugin-<name>`, and:

1. runs `npm install @nera-static/plugin-<name>`;
2. copies the plugin's default `config/<name>.yaml` into the site's `config/`
   when the site has none. An existing file is kept as it is. The summary
   says which: `copied`, `kept`, or `none` when the plugin ships no default;
3. runs the plugin's [publish command](#plugin-publish-commands) when it ships
   templates, which copies them into `theme/views/vendor/plugin-<name>/`.

Before npm runs, `nera add` refuses another scope, a version (`sitemap@1`), a
path and `plugin-utils` (a library, not a plugin), and it refuses a folder
that is not a Nera site. In an older cloned site, run `nera update --migrate`
first. Running it again for a plugin you already added keeps your config file
and your published templates.

With `--json` it prints one object on stdout; the output of npm and of the
publish command goes to stderr:

```json
{
    "ok": true,
    "plugin": "@nera-static/plugin-sitemap",
    "config": { "file": "config/sitemap.yaml", "status": "copied" },
    "templates": "none"
}
```

`status` is `copied`, `kept` or `none`, and `templates` is `published` or
`none`. A failure prints `{ "ok": false, "error": "…" }`.

### Starter kits

A starter kit is a whole ready-to-edit site: sample pages, config, optional
site-level `theme/` overrides, assets and the theme and plugins it depends on.
`nera new --starter` copies its `pages/`, `config/`, `theme/`, `assets/`,
`plugins/` and `.neraignore` over the base template, adds its `dependencies`
to the site's `package.json`, applies `--name` and `--lang`, installs, and
prints the `## First steps` section of the starter's README (nothing, when it
has none). After that the site owns the files: a starter has no update path,
though the theme it depends on still updates through npm.

`--name "<site name>"` and `--lang <code>` set `name:` and `lang:` in
`config/app.yaml`, with or without a starter. A new language gets a copy of
the current language's `translations:` entry, ready to translate, so no page
shows a raw translation key.

`--starter` takes:

- a starter name: `ansitz`, `blank`, `blog`, `business`, `portfolio`, `stack`
  or `umwege`, short for `@nera-static/starter-ansitz` and so on;
- a package name: `@acme/starter-shop`, or unscoped `nera-starter-shop`;
- a GitHub URL: `https://github.com/owner/repo` (optionally `.git`, `#ref`),
  or `github:owner/repo#ref`;
- a local path: `./my-starter`, `../my-starter` or an absolute path.

Packages and GitHub repositories are downloaded with
`npm pack --ignore-scripts`, so no script of the starter runs. A starter is a
package whose `package.json` has a `nera.starter` field
(`{ "label": "…", "description": "…" }`, plus `variants` and `default`
for a starter with several looks, see below); anything else is refused before
anything is written. A starter that sets `theme:` in its `config/app.yaml`
leaves out the scaffold's starter templates, as `--theme` does.

Run `nera new my-site` on a terminal and it asks instead:

```text
What are you building?
  1) Empty — the base template, no starter
  2) …
Choose 1–2 [1]:
Site name [My Nera Site]:
Language [en]:
```

The list comes from the npm registry (packages with the keyword
`nera-starter`, official `@nera-static/` ones first), or from a short list
bundled with the CLI when the registry cannot be reached. Enter accepts the
default. Every question has a flag (`--starter`, `--name`, `--lang`); with
`--yes`, or without a terminal (scripts, CI, AI agents), nothing is asked and
`nera new` scaffolds the base template.

`--starter blog` on a terminal asks one question, which blog:

```text
Which blog?
  1) Blog (blog)
  2) Blog for developers (stack)
  3) Photo blog (ansitz)
  4) Travel blog (umwege)
Choose 1–4 [1]:
```

Enter takes the plain blog, `@nera-static/starter-blog`; a number or a name
picks another. With `--yes`, or without a terminal, `--starter blog` is the
plain blog without asking. `--starter stack`, `ansitz` or `umwege` chooses
one of the other three directly.

A starter can carry several looks, its **variants**
(`nera.starter.variants` in its `package.json`): shared sample pages, and
each look's own theme, config and pictures. `nera new` copies the shared
files, then the chosen look's over them, adds the shared dependencies plus
the chosen look's (another look's theme stays out of the site), and prints
the look's own `## First steps` when it has one, else the starter's.
`--variant <id>` picks the look:

```bash
npx @nera-static/nera new shop --starter business --variant werkbank
```

On a terminal, without `--yes` or `--variant`, `nera new` asks after
downloading the starter (in the full picker, after the site name and
language):

```text
Which look?
  1) Plain — Shops and studios (plain)
  2) Werkbank — Trades (werkbank)
  3) Sprechzeit — Practices and consultancies (sprechzeit)
  4) Tresen — Cafés and restaurants (tresen)
Choose 1–4 [1]:
```

The starter's default look comes first and Enter takes it; a number or an id
picks another, and Ctrl-C creates nothing. With `--yes`, or without a
terminal, the default look is used and nothing is asked. `--variant` needs
`--starter`. An id the starter does not declare fails with the ones it does
(`Choose one of: plain, werkbank, sprechzeit, tresen.`), and a starter
without variants refuses `--variant`; both fail before anything is written.

The official starters:

| Starter | What you get | Demo |
| --- | --- | --- |
| `ansitz` | A photo blog on `@nera-static/theme-ansitz` with photographs, a series, tags, an archive, search, an Atom feed and a sitemap | [Ansitz](/themes/blog/ansitz/) |
| `blank` | One accessible layout, no theme | — |
| `blog` | A blog on `@nera-static/theme-blog` 2.x with a series, tags, an archive by year, search, an Atom feed and a sitemap | [Plain](/themes/blog/plain/) |
| `business` | A small-business site with services, opening hours and a contact form, in four looks: `plain` (the default, `@nera-static/theme-business`) for shops and studios, `werkbank` (`@nera-static/theme-werkbank`) for trades, `sprechzeit` (`@nera-static/theme-sprechzeit`) for practices and consultancies, `tresen` (`@nera-static/theme-tresen`) for cafés and restaurants | — |
| `portfolio` | A designer's portfolio on `@nera-static/theme-business` with projects in image galleries, an about page and a contact form | — |
| `stack` | A blog for developers on `@nera-static/theme-stack` with two series, highlighted code, tags, an archive, search, an Atom feed and a sitemap | [Stack](/themes/blog/stack/) |
| `umwege` | A travel blog on `@nera-static/theme-umwege` with trip facts, places, a series, photographs, tags, an archive, search, an Atom feed and a sitemap | [Umwege](/themes/blog/umwege/) |

The [themes page](/themes/index.html) shows every theme these starters use,
with a screenshot, its starters and a link to its README.

### Checking the built site

`nera validate` reads your sources. `nera check` reads what the build produced —
the page a visitor gets, with its layout, navigation, footer, scripts,
stylesheets and fonts — and looks for problems a parser can find there:

```bash
nera build --check   # build, then check — the one command for CI
nera check           # check an existing public/ without rebuilding
nera check --external   # also request the links to other sites
```

Run `nera build` first; without `public/`, `nera check` stops with "run
`nera build` first". A problem in a template is reported once, with the number
of pages it appears on.

Every finding is a **warning** by default, so the command exits `0`. It exits
`1` only when a rule you promoted to `error` fires — that is how you make it a
CI gate.

**These are hints, not legal advice.** A clean run is not proof of compliance:
automated checks find only part of the accessibility problems (about a third
of WCAG failures). Colour contrast, visible focus and whether a law applies to
your site are not checked. Every report ends with that reminder.

| rule | default | basis |
| --- | --- | --- |
| `a11y-html-lang` | warning | WCAG 3.1.1 |
| `a11y-title` | warning | WCAG 2.4.2 |
| `a11y-h1` | warning | WCAG 1.3.1 |
| `a11y-heading-skip` | warning | WCAG 1.3.1 |
| `a11y-img-alt` | warning | WCAG 1.1.1 |
| `a11y-form-label` | warning | WCAG 1.3.1, 4.1.2 |
| `a11y-link-name` | warning | WCAG 2.4.4, 4.1.2 |
| `a11y-main` | warning | WCAG 1.3.1 |
| `a11y-skip-link` | warning | WCAG 2.4.1 |
| `a11y-nav-name` | warning | WCAG 1.3.1 |
| `a11y-duplicate-id` | warning | WCAG 4.1.2 |
| `a11y-viewport-zoom` | warning | WCAG 1.4.4 |
| `a11y-link-lang` | off (opt-in) | WCAG 3.1.2 |
| `a11y-target-blank` | off (opt-in) | WCAG 3.2.5 (AAA) |
| `a11y-reduced-motion` | off (opt-in) | WCAG 2.3.3 (AAA) |
| `privacy-third-party` | warning | Art. 6 DSGVO |
| `privacy-consent-leak` | warning | § 25 TDDDG |
| `privacy-insecure` | warning | Art. 32 DSGVO |
| `privacy-storage` | off (opt-in) | § 25 TDDDG |
| `legal-imprint-link` | warning | § 5 DDG |
| `legal-privacy-link` | warning | Art. 13 DSGVO |
| `legal-outdated-law` | warning | DDG, TDDDG, MStV |
| `link-broken` | warning | — |
| `link-anchor` | warning | — |
| `link-image` | warning | — |
| `link-language` | warning | — |

Configure the checks in `config/validate.yaml` (optional — without it the
defaults above apply):

```yaml
rules:
  a11y-img-alt: error         # promote: the check fails
  a11y-target-blank: warning  # enable an opt-in rule
  a11y-skip-link: off         # disable
legal:
  imprint:                    # per language, the page every page links to
    de: /de/impressum.html
    en: /en/imprint.html
  privacy:
    de: /de/datenschutz.html
    en: /en/privacy.html
privacy:
  allowed_hosts:              # third-party hosts you have accounted for
    - cdn.example.org
links:
  allowed_paths:              # paths your host adds after the build
    - /demo
```

To silence a rule on one page, list it in the page's frontmatter as
`validate_ignore: [a11y-h1]`.

To silence a rule on whole files or folders, list them under `ignore`. This
works for `nera validate` too — for example for `layout-missing` on content
fragments that another page pulls in, or on drafts, which have no `layout` on
purpose:

```yaml
ignore:
  layout-missing:
    - pages/*/references      # a folder covers everything below it
    - pages/de/blog/drafts    # * stands for one folder name
```

Paths are relative to the site root. Requires `@nera-static/validate` 1.3.0,
which `npm update` brings into an existing site.

**Links inside your site.** The `link-*` rules need no network. `link-broken`
finds a link to a page or file that is not in `public/`, `link-anchor` a `#id`
the target page does not have, and `link-image` a missing image. On a site with
several languages, `link-language` finds a link from a page in one language to a
page in another; a link with `hreflang`, as in a language switch, announces the
change and is not reported. If your host adds pages after the build, such as
redirects, list their paths under `links.allowed_paths`; each covers everything
below it.

**Links to other sites.** `nera check --external` requests every external link
once and prints a second report. *Broken* means the server answered 404 or 410,
or the host does not exist. *Not confirmed* means anything else that went wrong,
such as a 403 or a timeout: many sites refuse automated requests, so open those
links in a browser before you change them. This report never changes the exit
code. With `--json` it is in the field `external`. Without the option, nothing is
requested. Both need `@nera-static/nera` 1.39.0.

**Your own host.** To tell your resources from third-party ones,
`privacy-third-party` reads `origin` from `config/app.yaml`, else `app_origin`
from `config/canonical-links.yaml` (with and without `www.`). With neither set,
only relative URLs count as your own.

**Consent-gated resources.** A script or embed in the markup of
`@nera-static/plugin-consent` (`type="text/plain"` with `data-src`, or
`data-consent-src` instead of `src`) loads nothing on page view, so
`privacy-third-party` does not report it. An element marked `data-consent`
that still loads is what `privacy-consent-leak` reports. The tutorial
[Add a consent banner — or none](/tutorials/consent-banner.html) shows both.

**Imprint and privacy links in German and English only.** Without `legal`
config, the links are found by their text — *Impressum*, *Imprint*, *Legal
notice*, *Datenschutz*, *Privacy*, *Data protection* — and only on German and
English pages. For any other language, name the pages under
`legal.imprint.<lang>` and `legal.privacy.<lang>`.

The full rule descriptions are in the
[`@nera-static/validate` README](https://github.com/seebaermichi/nera-validate#checking-the-built-output).

### Instructions for AI assistants

Every scaffolded site carries an `AGENTS.md` — the file Codex, Cursor, Copilot
and other assistants read first — and a `CLAUDE.md` holding the single line
`@AGENTS.md`, so Claude Code loads the same text. `AGENTS.md` ends with a
**Notes for this site** section for your own instructions, below the marker
line `<!-- nera:site-notes … -->`. Keep that line in place: the part above it
is Nera's, the part below it is yours.

From `@nera-static/nera` 1.7.0 on, `nera update` keeps both files current, with
no extra flag. After updating the packages (and after `nera update --migrate`)
it:

- creates `AGENTS.md` and `CLAUDE.md` when they are missing, so an older site
  gets them too;
- replaces only the part of `AGENTS.md` above the marker line with the text from
  the installed `@nera-static/nera`; the marker line and your notes below it
  stay exactly as they are;
- leaves an `AGENTS.md` without the marker line alone and prints a hint — copy
  the marker line from the template directly above your own notes to opt in;
- never touches an existing `CLAUDE.md`.

A file is written only when its content changes, so running `nera update` again
changes nothing.

### Migrating an older (cloned) site

Sites created before the CLI were git clones that vendored the engine under
`src/`. Inside such a site, run `nera update --migrate` — it adds the
`@nera-static/nera` dependency, rewrites the scripts, removes the vendored
`src/` engine, and installs, leaving your `pages/`, `config/` and `theme/`
untouched.

## Plugin publish commands

Each template-shipping plugin exposes a bin that copies its Pug into
`theme/views/vendor/plugin-<name>/`. `nera add` runs it for you. Run it
yourself after a plain `npm install`, or to pull in template updates:
publishing skips a folder that already exists, and `--force` overwrites it,
discarding your edits to the published copies. `nera add` has no `--force`.

```bash
npx nera-navigation
npx nera-tags
npx nera-search --force   # overwrite existing published templates
```
