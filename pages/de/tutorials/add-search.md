---
layout: pages/tutorial.pug
title: Clientseitige Suche hinzufügen
slug: add-search
lang: de
description: Verdrahte plugin-search, um einen Index und ein funktionierendes Suchfeld zu generieren.
keywords: nera Suche, Static-Site-Suche, clientseitige Suche
tags: plugins, search
pagination_order: 4
createdAt: 2026-07-18
---
`@nera-static/plugin-search` baut zur Render-Zeit einen JSON-Index und liefert ein kleines
Client-Skript — kein Server erforderlich.

## 1. Installieren

```bash
npx nera add search
```

`nera add` installiert das Paket, kopiert seine Standardkonfiguration
`config/search.yaml` in deine Website und veröffentlicht das Suchfeld nach
`theme/views/vendor/plugin-search/`. Das Client-Skript wird nicht in deine
Website kopiert: Jeder Build schreibt das Skript des installierten Plugins nach
`public/_nera/search.js`, wo das Template es lädt, also erreicht es ein
Plugin-Update mit einem einfachen `npm update`.

Das Template gehört ab dann dir. Ein erneutes `npx nera add search` oder der
plugin-eigene Befehl `npx nera-search` überspringt es, sobald der Ordner
`vendor/plugin-search/` existiert — es verwirft also nie deine Änderungen, bringt
aber auch eine Template-Änderung aus einem neuen Release nicht von selbst auf
deine Website. Zum Auffrischen nach einem Update führst du
`npx nera-search --force` aus, aber nur, wenn du die Kopie nie bearbeitet hast:
Es überschreibt sie. Hast du sie angepasst, vergleiche sie mit dem Paket und
übernimm die Änderungen von Hand (der Abschnitt *Template Publishing* in der
README des Plugins erklärt, wie).

## 2. Konfigurieren

`config/search.yaml`, die Datei, die `nera add` kopiert hat, steuert, welche
Felder indexiert werden. Ihre Werte sind die Standardwerte, sie ändert also
nichts, bis du sie bearbeitest:

```yaml
fields:
    - title
    - excerpt
    - content
    - href
strip_html: true
output_filename: search-index.json
group_by_lang: false
show_title: true
include_script: true
```

`show_title` und `group_by_lang` kommen in den Schritten 3 und 4 dran.
`include_script` spielt nur eine Rolle, wenn deine Website oder dein Theme den
Client selbst lädt, etwa über den Seam `scripts-extra` eines Themes: Setze
es auf `false`, dann lässt das Template sein `script`-Tag für `/_nera/search.js` weg,
und die Seite lädt das Skript nicht zweimal.

`fields` ersetzt die Standardliste, statt sie zu erweitern — behalte also
`content` (den Seiteninhalt) und `href` (den Link des Treffers). Jeder andere
Frontmatter-Schlüssel funktioniert, sofern deine Seiten ihn setzen: Die
Startseite, die `nera new` anlegt, hat ein Feld `description`, aber kein `excerpt`.
Nimm `description` also in die Liste auf, wenn es indexiert werden soll; fehlt
ein Feld auf einer Seite, bleibt es in ihrem Eintrag einfach weg.

Um einen Teil einer Seite aus dem Index herauszuhalten, markiere ihn mit
`data-search-ignore`: Das Element fällt samt Inhalt aus `content` heraus.
`@nera-static/plugin-code-blocks` (ab 1.1.0) markiert so die Leiste seiner
Codeblöcke, damit Dateinamen und der Kopieren-Button nicht in deinen Treffern
landen. In Markdown schreibst du das Attribut an rohes HTML:

```html
<aside data-search-ignore>Not part of the index.</aside>
```

## 3. Eine Suchseite hinzufügen

Das Suchfeld ist Pug und gehört deshalb in eine View, nicht ins Markdown. Lege
`theme/views/pages/search.pug` auf Basis des Layouts an, das `nera new` erzeugt:

```pug
extends ../layouts/layout

block content
    main
        article!= content
        include /vendor/plugin-search/search.pug
```

Der führende Schrägstrich löst das Include ab `theme/views/` auf. Dann verweist
du eine Seite auf die View — eine Seite ohne `layout` wird weder gerendert noch
indexiert:

```markdown
---
title: Suche
layout: pages/search.pug
---

# Suche

Durchsuche die Dokumentation.
```

Diese Seite bringt ihre eigene Überschrift `# Suche` mit. Schalte deshalb das
`h1` des Templates in `config/search.yaml` ab, sonst warnt
`nera build --check` mit `a11y-h1` vor zwei davon — setze es auf `false`:

```yaml
show_title: false
```

Hat deine Seite keine eigene Überschrift, behalte `show_title: true` — dann ist
das `h1` des Templates die Überschrift der Seite.

Die Texte des Templates laufen über `t()`: `search_title` (die Überschrift,
Standard `Search`), `search_placeholder` (Standard `Search...`),
`search_label`, der zugängliche Name des Eingabefelds (Standard `Search`), und
`search_no_results`, die Meldung, die in einem `p.search__empty` unter den
Treffern erscheint, wenn eine Suche nichts findet (Standard `No results`).
Übersetze sie unter `translations` in `config/app.yaml`, zum Beispiel für
Deutsch:

```yaml
translations:
    de:
        search_title: Suche
        search_placeholder: Suchen…
        search_label: Suche
        search_no_results: Keine Treffer
```

Stelle zum Schluss sicher, dass die Suche **zuletzt** in
`config/plugin-order.yaml` läuft, damit sie die finalen Seitendaten indexiert —
auch Seiten, die andere Plugins erzeugen:

```yaml
plugin-order:
    - end:
          - plugin-search
```

## 4. Suche je Sprache (optional)

Standardmäßig landet jede Seite im selben Index — die Suche auf einer deutschen
Seite liefert damit auch englische und spanische Treffer. Mit `group_by_lang`
bekommt jede Sprache ihren eigenen Index — setze es auf `true`:

```yaml
group_by_lang: true
```

Die Seiten werden nach `meta.lang` gruppiert, und der Sprachcode wird vor die
Endung von `output_filename` gesetzt. Die Standardsprache behält den
unveränderten Dateinamen:

```
/search-index.json       # Standardsprache
/search-index.de.json    # nur deutsche Seiten
/search-index.es.json    # nur spanische Seiten
```

Seiten ohne `meta.lang` fallen in die Standardsprache — `lang` in
`config/app.yaml` — eine einsprachige Website ändert sich also nicht.

Jede Seite trägt dann `meta.searchIndexPath`, den Index ihrer eigenen Sprache.
Das veröffentlichte `search.pug` gibt ihn als `data-search-index` an den Client
weiter, und `/_nera/search.js` lädt genau diese URL — dein eigenes Markup bleibt
unberührt. Ein Detail dabei: `app.searchIndexPath` existiert weiterhin, zeigt bei
aktiver Gruppierung aber auf den Index der *Standardsprache*. Baust du das
Attribut daraus, durchsucht eine deutsche Seite den englischen Index.
`app.searchIndexPaths` enthält alle Sprachen nach Code, und jeder Eintrag im
Index trägt sein `lang`.

Weil die Suche zuletzt läuft (Schritt 3), landen auch von anderen Plugins
erzeugte Seiten in der richtigen Sprache — die Tag-Seiten aus `plugin-tags`
zum Beispiel.

Rendere, und du hast eine funktionierende Suche. Die [Suchseite](/de/search.html)
dieser Website ist aus denselben Teilen gebaut, mit zwei Unterschieden: Ihr
Markdown hat keine Überschrift, also behält sie das `h1` des Templates, übersetzt
über die vier Schlüssel in Englisch, Deutsch und Spanisch; und sie setzt
`group_by_lang: true`, sodass das Suchfeld nur Seiten in der Sprache liefert, die
du gerade liest.
