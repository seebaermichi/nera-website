---
layout: pages/tutorial.pug
title: Vor-/Zurück-Links zwischen Seiten hinzufügen
slug: prev-next-pagination
lang: de
description: Verwende plugin-page-pagination, um Geschwisterseiten in Lesereihenfolge zu verknüpfen.
keywords: nera Pagination, plugin-page-pagination, Vor Zurück Links, Docs-Navigation
tags: plugins, pagination
pagination_order: 5
createdAt: 2026-07-17
---
`@nera-static/plugin-page-pagination` verknüpft jede Seite mit ihrer vorherigen und nächsten
**Geschwisterseite** — Seiten im selben Verzeichnis — in einer von dir kontrollierten Reihenfolge. Perfekt für
Docs und mehrteilige Tutorials.

## 1. Template installieren und veröffentlichen

```bash
npx nera add page-pagination
```

`nera add` installiert das Paket, kopiert seine `config/page-pagination.yaml` in
deine Website und veröffentlicht das Template nach
`theme/views/vendor/plugin-page-pagination/`. Der eine Schlüssel der Datei,
`order_property`, steht auf seinem Standardwert, sie ändert also nichts, bis du
sie bearbeitest.

## 2. Die Seiten ordnen

Standardmäßig liest das Plugin eine `pagination_order`-Zahl aus jeder Seite:

```markdown
---
title: Getting started
pagination_order: 2
---
```

Seiten werden zuerst nach `pagination_order` geordnet, dann nach Datum, dann nach
Pfad — sodass eine Seite ohne explizite Reihenfolge trotzdem an einer stabilen
Position landet, auf jedem Rechner derselben. Das Datum ist das `date` der Seite
(oder `datePublished`, `published`), sonst ihr Erstellungsdatum; schreib es als
`2026-10-01`, denn ein Datum in einer anderen Form wird mit einer Warnung
übersprungen.

> Die Ordnung kann bei `0` beginnen, wenn du das möchtest: Das Plugin behandelt `0` als echten Wert,
> nicht als "fehlend". Soll es einen anderen Schlüssel lesen, trage dessen Namen
> in `config/page-pagination.yaml` als `order_property` ein.

## 3. Die Links rendern

Das Plugin fügt `meta.pagePagination` mit `.previous` und `.next` hinzu. Binde das
veröffentlichte Template ein, abgesichert, sodass es ausgeblendet wird, wenn es kein Ziel gibt:

```pug
if meta.pagePagination && (meta.pagePagination.previous || meta.pagePagination.next)
  include ../vendor/plugin-page-pagination/page-pagination
```

## Warum "nur Geschwister" wichtig ist

Die Pagination ist pro Verzeichnis begrenzt, sodass `pages/docs/*.md` untereinander paginieren
und `pages/tutorials/*.md` untereinander — sie vermischen sich nie. Lege eine Sequenz
in einen eigenen Ordner und es funktioniert einfach. Die Docs dieser Website nutzen genau das.
