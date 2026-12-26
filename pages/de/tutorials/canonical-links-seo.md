---
layout: pages/tutorial.pug
title: Canonical-Links für SEO hinzufügen
slug: canonical-links-seo
lang: de
description: Verwende plugin-canonical-links, um korrekte canonical- und alternate-language-Link-Tags auszugeben, auch auf Websites in einem Unterverzeichnis und auf generierten Seiten.
keywords: nera SEO, plugin-canonical-links, canonical URL, hreflang, alternate Links, base_path
tags: plugins, seo
pagination_order: 7
createdAt: 2026-07-15
---
Suchmaschinen wollen eine einzige canonical URL pro Seite, und auf einer
mehrsprachigen Website wollen sie wissen, welche Seiten Übersetzungen voneinander
sind. `@nera-static/plugin-canonical-links` gibt auf jeder Seite das
`<link rel="canonical">`-Tag aus und zwischen Übersetzungen `hreflang`-Alternate-Tags.
Sind sie falsch, geht nichts sichtbar kaputt — die Seite rendert ganz normal, und
der Fehler fällt erst Wochen später in einer Search Console auf. Prüfe also die
Ausgabe, so wie dieses Tutorial es bei jedem Schritt tut.

## 1. Template installieren und veröffentlichen

```bash
npx nera add canonical-links
```

`nera add` installiert das Paket, kopiert seine Standardkonfiguration
`config/canonical-links.yaml` in deine Website und veröffentlicht `index.pug` und
seine `partials/` nach `theme/views/vendor/plugin-canonical-links/`. Existiert der
Ordner schon, wird kein Template kopiert — deine Änderungen bleiben also erhalten;
nach einem Upgrade überschreibt `npx nera-canonical-links --force` sie mit den
mitgelieferten Templates.

## 2. Deinen Origin setzen

Canonical URLs sind absolut, also braucht das Plugin den Origin deiner Website.
Setze ihn einmal in `config/app.yaml`:

```yaml
origin: https://example.com
```

Mehr Konfiguration braucht eine einsprachige Website nicht — **die
`config/canonical-links.yaml`, die `nera add` kopiert hat, kann bleiben, wie sie
ist**. Ihre drei Schlüssel stehen auf ihren Standardwerten:
`page_identifier: slug`, ein leeres `app_origin` und `available_languages: []`.
`app_origin` dient als Fallback, wenn `app.yaml` kein `origin` hat; sind beide
gesetzt, gewinnt `origin` aus `app.yaml`. Ein abschließender Schrägstrich wird in
beiden Fällen entfernt. Eine Datei, die vor plugin-canonical-links 2.2.4 kopiert
wurde, setzte `app_origin: https://example.com` und `available_languages` als
aktive Beispiele: Lösche diese beiden Schlüssel oder setze sie auf deine eigenen
Werte.

Ganz ohne Origin gibt das Plugin weder canonical- noch Alternate-Links aus und
schreibt beim Build eine einzige Warnung:

```text
⚠️ plugin-canonical-links: no origin configured, so no canonical links were generated. Set `origin` in config/app.yaml, or `app_origin` in config/canonical-links.yaml.
```

`@nera-static/plugin-feed` liest denselben Origin (`origin`, sonst `app_origin`),
eine Einstellung reicht also für beide: siehe
[Einen RSS- oder Atom-Feed hinzufügen](/de/tutorials/add-a-feed.html).
`@nera-static/plugin-structured-data` liest ihn ebenfalls, für die absoluten
URLs in seinem JSON-LD: siehe
[Strukturierte Daten für Suchmaschinen](/de/tutorials/structured-data.html).

Wird deine Website aus einem Unterverzeichnis ausgeliefert, gehört auch
`base_path` aus `config/app.yaml` zur URL. Canonical- und Alternate-URLs setzen
sich aus Origin + Basispfad + Seitenpfad zusammen:

```yaml
origin: https://example.com
base_path: /docs/
```

```html
<link href="https://example.com/docs/getting-started.html" rel="canonical" />
```

Ohne `base_path` ändert sich an der Ausgabe nichts. Versionen vor 2.2.3 ließen den
Basispfad weg und schickten Suchmaschinen zu einer URL, die es nicht gibt. Seit 2.3.0
wird der Seitenpfad prozentkodiert, `pages/über uns.md` erhält also
`https://example.com/%C3%BCber%20uns.html`, dieselbe URL wie in der Sitemap.

## 3. Die Tags ausgeben

Das Plugin setzt auf jeder Seite `meta.canonicalLink`. Binde das veröffentlichte
Template im `<head>` deines Layouts ein:

```pug
head
  include /vendor/plugin-canonical-links/index
```

Der führende Schrägstrich macht den Pfad root-absolut: Er wird gegen
`theme/views/` aufgelöst, egal wo die einbindende Datei liegt. Die relative Form
`include ../vendor/plugin-canonical-links/index` leistet dasselbe, aber nur aus
einem Layout in `theme/views/layouts/` — nutze sie mit Nera core 4.1–4.2, wo die
root-absolute Form noch nicht verfügbar ist. Ein nacktes `include vendor/…` (ohne
Schrägstrich, ohne `../`) sucht in `theme/views/layouts/vendor/` und lässt den
Build scheitern.

Baue die Website und sieh dir den Quelltext von `pages/getting-started.md` an — du
siehst:

```html
<link href="https://example.com/getting-started.html" rel="canonical" />
```

## 4. Übersetzungen mit hreflang verknüpfen

Alternate-Language-Links brauchen drei Dinge. Erstens: Setze
`available_languages` in `config/canonical-links.yaml` auf deine Sprachen:

```yaml
page_identifier: slug
available_languages:
    - en
    - de
```

`page_identifier` nennt den Frontmatter-Schlüssel, der zwei Seiten als
Übersetzungen voneinander kennzeichnet; `slug` ist der Standard, und die kopierte
Datei setzt ihn schon. Zweitens: Jede Seite hat eine Sprache, ihr eigenes `lang`
oder sonst das `lang` der Website aus `config/app.yaml`. Drittens: Übersetzungen
teilen sich einen identischen `slug`:

```markdown
---
title: Getting started
slug: getting-started
lang: en
---
```

```markdown
---
title: Erste Schritte
slug: getting-started
lang: de
---
```

Liegt die englische Seite unter `pages/getting-started.md` und die deutsche unter
`pages/de/getting-started.md`, erhält die englische Seite beim Build:

```html
<link href="https://example.com/getting-started.html" rel="canonical" />
<link href="https://example.com/de/getting-started.html" hreflang="de" rel="alternate" />
```

und die deutsche Seite:

```html
<link href="https://example.com/de/getting-started.html" rel="canonical" />
<link href="https://example.com/getting-started.html" hreflang="en" rel="alternate" />
```

Jede Seite verweist auf ihre Übersetzungen, nicht auf sich selbst. Und all das
scheitert lautlos:

- Ohne `available_languages` bekommst du nur canonical-Links, und
  `meta.alternateLinks` ist ein leeres Array.
- Eine Seite ohne `lang` zählt als `lang` der Website; auf einer Website ohne
  `lang` erhält sie ihren canonical-Link, aber keine Alternates.
- Eine Übersetzung ohne `layout` wird nie gerendert und ist daher kein Alternate-Ziel.
- Eine Seite ohne `slug` wird nie einer anderen zugeordnet.

Schreibst du statt des veröffentlichten ein eigenes Template, lies
`meta.alternateLinks` — eine Liste aus `{ href, hreflang, rel }` — und fange ab,
dass beide Schlüssel fehlen, wenn kein Origin gesetzt ist.

## 5. Seiten anderer Plugins abdecken

Manche Plugins erzeugen Seiten, während sie laufen — `@nera-static/plugin-tags`
baut so seine Tag-Übersichtsseiten (siehe
[Tagge deine Inhalte](/de/tutorials/tag-your-content.html)). Plugins laufen in
alphabetischer Reihenfolge, und `plugin-canonical-links` kommt vor `plugin-tags` —
die Tag-Seiten entstehen also erst, wenn es schon fertig ist, und bekommen **keinen
canonical-Link**. Verschiebe es in `config/plugin-order.yaml` ans Ende (Nera core
4.2.0 oder neuer):

```yaml
plugin-order:
    - end:
          - plugin-canonical-links
```

Jetzt trägt jede Tag-Seite einen:

```html
<link href="https://example.com/tags/seo.html" rel="canonical" />
```

Generierte Seiten haben keinen `slug`, sie erhalten also einen canonical-Link und
keine Alternates.

Das Sitemap-Plugin, [`@nera-static/plugin-sitemap`](https://www.npmjs.com/package/@nera-static/plugin-sitemap),
liest denselben Origin (`origin` aus `app.yaml`, sonst `app_origin`) und denselben
`base_path` — die URLs in deiner Sitemap und deine canonical-Links stimmen also
überein, auf einer Website mit `base_path` ab plugin-canonical-links 2.2.3. Du
fügst es genauso hinzu:

```bash
npx nera add sitemap
```

Auch diese Website nutzt das Plugin, eingerichtet wie in diesem Tutorial:
`origin: https://nera.js.org` in `config/app.yaml`, das root-absolute Include im Layout und
`plugin-canonical-links` unter `end:` in `config/plugin-order.yaml`. Ihre
`config/canonical-links.yaml` führt `en`, `de` und `es` als Sprachen, daher verweist
jede Seite mit `slug` auf ihre beiden Übersetzungen, und die englischen und deutschen
tragen ein `hreflang="es"`-Alternate. Der Quelltext dieser Seite zeigt das Ergebnis.
