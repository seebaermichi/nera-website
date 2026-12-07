---
layout: pages/tutorial.pug
title: Einen RSS- oder Atom-Feed hinzufügen
slug: add-a-feed
lang: de
description: Schreibe mit plugin-feed einen Atom- oder RSS-Feed deiner Beiträge, einen pro Sprache, und verlinke ihn von jeder Seite.
keywords: nera Feed, RSS-Feed, Atom-Feed, plugin-feed, Blog-Feed, Feed für statische Websites
tags: blog, plugins
pagination_order: 15
createdAt: 2026-12-07
---
Mit einem Feed folgen Leser deinem Blog in einem Feedreader, ohne die Website
zu besuchen. `@nera-static/plugin-feed` schreibt ihn beim Build: standardmäßig
einen Atom-Feed, auf Wunsch RSS 2.0, einen Feed pro Sprache. Ein kleines
Partial verlinkt ihn von jeder Seite, damit Browser und Feedreader ihn finden.
Dieses Tutorial beginnt mit einer Website aus `nera new`; jedes Snippet und
jede Ausgabe unten stammt aus so einer Website.

## 1. Installieren

```bash
npx nera add feed
```

`nera add` installiert das Paket, kopiert seine Standard-`config/feed.yaml` in
deine Website und veröffentlicht das Partial nach
`theme/views/vendor/plugin-feed/feed-link.pug`. Nera findet das Plugin von
selbst in deiner `package.json`. Das Veröffentlichen überspringt einen
vorhandenen Ordner `vendor/plugin-feed/`, deine Änderungen sind also sicher;
`npx nera-feed --force` überschreibt ihn nach einem Upgrade mit dem
mitgelieferten Partial.

## 2. Den Origin setzen

Jede URL in einem Feed ist absolut, also braucht das Plugin den Origin deiner
Website. Baust du direkt nach der Installation, sagt es dir das:

```text
⚠️ plugin-feed: no site origin, so no feed was written. Set `origin` in config/app.yaml (or `app_origin` in config/canonical-links.yaml).
```

Setze ihn einmal in `config/app.yaml`:

```yaml
origin: https://example.com
```

Eine Website, die schon `@nera-static/plugin-canonical-links` mit `app_origin`
in `config/canonical-links.yaml` nutzt, kann ihn dort lassen: Der Feed liest
ihn, wenn `app.yaml` kein `origin` hat. [Canonical-Links für SEO
hinzufügen](/de/tutorials/canonical-links-seo.html) erklärt beides.

## 3. Beiträge schreiben, die der Feed aufnimmt

Baue noch einmal, und die nächste Warnung erscheint:

```text
⚠️ plugin-feed: no page is a feed entry, so no feed was written. Entries are pages whose layout is one of "pages/post.pug"; set `layouts` (or `include`) in config/feed.yaml to match your posts.
```

Ein Beitrag ist eine Seite, deren `layout` eines der `layouts` in
`config/feed.yaml` ist, standardmäßig `pages/post.pug`: das Beitragslayout von
`@nera-static/theme-blog` und den anderen Blog-Themes. Eine Website aus
`nera new` hat kein solches Template, also lege
`theme/views/pages/post.pug` an:

```pug
extends ../layouts/layout

block content
    main#main
        article !{ content }
```

Dann einen Beitrag, `pages/posts/hello-world.md`:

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

**Gib jedem Beitrag ein `date:`.** Der Feed liest das Veröffentlichungsdatum
aus `date`, `datePublished` oder `published` und das Änderungsdatum aus
`updated`, `updatedAt`, `lastmod` oder `dateModified` (sonst das
Veröffentlichungsdatum). `createdAt` liest er nie: Nera füllt es aus dem
Erstellungszeitpunkt der Datei, wenn das Frontmatter kein Datum hat, und auf
einem CI-Build-Server entstehen alle Dateien im selben Moment. Ein Beitrag mit
nur `createdAt:` — wie in [Einen Blog mit Nera bauen](/de/tutorials/build-a-blog.html)
— bleibt draußen:

```text
⚠️ plugin-feed: left out of the feed, because they have no valid date: /posts/second-post.html. Set `date:` in their frontmatter (e.g. `date: 2026-10-14`).
```

Schreibe ein Datum als `2026-10-01` oder `2026-10-01T09:30:00Z`; ein Datum
ohne Zeitzone gilt als UTC. Jede andere Form wird mit einer eigenen Warnung
ignoriert:

```text
⚠️ plugin-feed: /posts/bad-date.html: ignoring date "1.10.2026", expected a date like 2026-10-01 or 2026-10-01T09:30:00Z
```

Manche Seiten mit dem Beitragslayout sollen nicht in den Feed. Eine Seite
bleibt draußen, wenn ihr Frontmatter `feed: false` setzt oder ihr
`robots`-Wert `noindex` enthält (ohne `robots` im Frontmatter zählt `robots`
aus `config/app.yaml`):

```markdown
---
layout: pages/post.pug
title: Draft
date: 2026-10-09
feed: false
---
```

## 4. Bauen und den Feed lesen

```bash
npm run build
```

`public/feed.xml` enthält jetzt den Beitrag, den neuesten zuerst, mit seinem
HTML als Inhalt des Eintrags und jedem Link darin absolut gemacht:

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

Titel und Autor sind `name` aus `config/app.yaml`, der Untertitel ist die
Übersetzung `app_description`. Das `<updated>` des Feeds ist das Datum des
neuesten Eintrags, nie die Build-Zeit, sodass ein erneuter Build einer
unveränderten Website dieselbe Datei ergibt.

## 5. Konfigurieren

`config/feed.yaml`, die Datei, die `nera add` kopiert hat, enthält die
Standardwerte und ändert also nichts, bis du sie bearbeitest. Jeder Schlüssel
ist optional:

| Schlüssel | Standard | Was er tut |
| --- | --- | --- |
| `format` | `atom` | `atom` schreibt `feed.xml`, `rss` schreibt `rss.xml` (RSS 2.0), `both` schreibt beide |
| `layouts` | `[pages/post.pug]` | Seiten mit einem dieser Layouts sind Beiträge |
| `include` | `[]` | weitere Seiten, per URL-Muster |
| `exclude` | `[]` | auszulassende Seiten, per URL-Muster |
| `limit` | `20` | Einträge pro Feed, die neuesten zuerst |
| `content` | `full` | `full`: das HTML des Beitrags; `summary`: nur `description` (sonst `lead`) |
| `title` | `name` aus `app.yaml` | ein String oder einer pro Sprache |
| `subtitle` | die Übersetzung `app_description` | ein String oder einer pro Sprache |
| `author` | `name` aus `app.yaml` | der Autor des Feeds |

`include` und `exclude` vergleichen die URL einer Seite von Anfang bis Ende,
ohne `base_path`; `*` steht für beliebige Zeichen, `/` eingeschlossen. Zum
Beispiel:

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

nimmt jede Seite unter `pages/notes/` in den Feed auf, egal mit welchem Layout,
und schreibt `public/rss.xml` neben `public/feed.xml`. So kommen auch Beiträge
mit einem anderen Layout in den Feed: Die Beiträge aus
[Einen Blog mit Nera bauen](/de/tutorials/build-a-blog.html) nutzen
`pages/default.pug`, also nimmt `include: ['/posts/*']` sie auf. Ein Eintrag
in RSS:

```xml:public/rss.xml
<item>
    <title>My second post</title>
    <link>https://example.com/posts/second-post.html</link>
    <guid isPermaLink="true">https://example.com/posts/second-post.html</guid>
    <pubDate>Thu, 08 Oct 2026 00:00:00 GMT</pubDate>
    <description>What I learned this week.</description>
</item>
```

Mit `content: full` trägt ein RSS-Item das HTML zusätzlich in
`<content:encoded>`. Ein falsch geschriebener Schlüssel lässt den Build nicht
scheitern, er wird mit einer Warnung ignoriert:

```text
⚠️ plugin-feed: config/feed.yaml: ignoring unknown key "formats"
```

## 6. Den Feed von jeder Seite verlinken

Der Feed existiert, aber noch zeigt nichts auf ihn. Binde das veröffentlichte
Partial im `<head>` deines Layouts ein, in `theme/views/layouts/layout.pug`:

```pug
head
    meta(charset='UTF-8')
    //- … the other head lines …
    include /vendor/plugin-feed/feed-link
```

Jede Seite trägt dann einen Link auf den Feed ihrer eigenen Sprache:

```html
<link rel="alternate" type="application/atom+xml" href="/feed.xml" title="My Nera Site" />
```

Bei einem Blog-Theme kommt das Include stattdessen in den leeren Seam des
Themes: Schreibe `include /vendor/plugin-feed/feed-link` in deine eigene
`theme/views/partials/feed-link.pug`, wie es die Blog-Starter tun. Das Partial
liest `app.feeds`: pro Sprache eine Liste der Feeds mit `format`, `type`,
`href` (mit `base_path`), der absoluten `url` und `title`. Nutze sie für einen
sichtbaren Link, zum Beispiel in deinem Footer:

```pug
each feed in (app.feeds || {})[meta.lang || app.lang] || []
    a(href=feed.href)= feed.format === 'rss' ? 'RSS' : 'Atom feed'
```

## 7. Mehrsprachige Websites

Feeds werden nie über Sprachen hinweg gemischt. Die Sprache einer Seite ist ihr
`lang`, sonst `lang` aus `config/app.yaml`. Die Sprache der Website bekommt
`/feed.xml`, jede andere Sprache mit Beiträgen `/<lang>/feed.xml`. Füge einen
deutschen Beitrag hinzu, `pages/de/posts/hallo-welt.md` mit `lang: de`, und der
Build schreibt `public/de/feed.xml` neben `public/feed.xml`. Gib jeder Sprache
ihren eigenen Feed-Titel:

```yaml:config/feed.yaml
title:
    en: My Blog
    de: Mein Blog
```

Eine deutsche Seite verlinkt dann `/de/feed.xml`, eine englische `/feed.xml`:

```html
<link rel="alternate" type="application/atom+xml" href="/de/feed.xml" title="Mein Blog" />
```

Der deutsche Feed hat nur dann einen Untertitel, wenn `config/app.yaml` eine
Übersetzung `app_description` für `de` hat oder `subtitle` einen setzt. Eine
Sprache ohne Beiträge bekommt keinen Feed und ihre Seiten keinen Link.

Wird deine Website aus einem Unterverzeichnis ausgeliefert, setze wie gewohnt
`base_path` in `config/app.yaml`. Mit `base_path: /blog/` enthält jede URL im
Feed ihn, auch die Links im Inhalt der Einträge
(`https://example.com/blog/about.html`), und das Partial verlinkt
`/blog/feed.xml`. Nera selbst schreibt `base_path` nur in HTML, CSS und JSON
um, also schreibt das Plugin ihn für dich ins XML.

## 8. Plugin-Reihenfolge

Das Plugin entscheidet, welche Sprachen einen Link bekommen, bevor die
Seitenliste feststeht, und schreibt die Feeds danach. Fügt ein Plugin, das nach
ihm läuft, Beiträge hinzu oder entfernt welche, passen Link und Feed nicht
zusammen, und der Build sagt es:

```text
⚠️ plugin-feed: pages link a feed for de, but it has no entries, so no feed was written. A plugin running after plugin-feed changed the posts; list plugin-feed under `end:` in config/plugin-order.yaml.
```

Plugins laufen in alphabetischer Reihenfolge, also setze den Feed in
`config/plugin-order.yaml` an den Schluss:

```yaml:config/plugin-order.yaml
plugin-order:
    - end:
          - plugin-feed
```

Plugins, die nur Seiten hinzufügen, die keine Beiträge sind, etwa die
Tag-Übersichtsseiten von `@nera-static/plugin-tags`, brauchen das nicht.

Das ist ein vollständiger Feed. Als Nächstes liest eine Sitemap denselben
`origin` und `base_path`: siehe [Canonical-Links für SEO
hinzufügen](/de/tutorials/canonical-links-seo.html).
