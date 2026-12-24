---
layout: pages/tutorial.pug
title: Deine Website in Nera Pro leicht bearbeitbar machen
slug: make-your-site-easy-to-edit
lang: de
description: Schreibe eine config/cms.yaml, die den Feldern deiner Website klare Beschriftungen, Hilfetexte und die richtigen Eingaben in Nera Pro gibt, dem gehosteten Editor für Nera-Websites.
keywords: nera pro, cms.yaml, nera Editor, Feldbeschriftungen, Kundenwebsite, Inhalte bearbeiten, CMS für statische Websites
tags: blog, advanced
pagination_order: 18
createdAt: 2026-12-24
---
Du hast einen Blog gebaut, und jemand anderes wird die Beiträge schreiben. Diese
Person öffnet keine Markdown-Dateien; sie benutzt
[Nera Pro](https://nera-pro.app), den gehosteten Editor, in dem man eine
Nera-Website im Browser ändert. Von Haus aus bildet er die Beschriftungen aus
deinen Frontmatter-Schlüsseln: „Series part“, „Is post“. Mit einer Datei,
`config/cms.yaml`, bestimmst du, was deine Autoren stattdessen lesen.

Die Datei zählt nur in Nera Pro. **Nera selbst ignoriert sie:** Deine Website
baut mit und ohne sie dasselbe `public/`. Wenn niemand deine Website in Nera Pro
bearbeitet, kannst du dieses Tutorial überspringen.

Der Editor von Nera Pro ist auf Englisch. Seine Buttons und Beschriftungen stehen
hier deshalb so, wie du sie dort siehst.

## 1. Ein Blog zum Üben

Du brauchst eine Nera-Website in einem GitHub-Repository, das mit Nera Pro
verbunden ist. Um mit denselben Beiträgen mitzumachen, erstelle eine aus dem
Blog-Starter:

```bash
npx @nera-static/nera@latest new my-blog --starter blog
```

Der Starter bringt eine vollständige `config/cms.yaml` mit. Verschiebe sie aus der
Website heraus, damit du deine von Grund auf schreiben und beide am Ende
vergleichen kannst:

```bash
cd my-blog
mv config/cms.yaml ../cms.starter.yaml
```

Pushe die Website in ein Repository auf GitHub. Melde dich dann auf
[sites.nera-pro.app](https://sites.nera-pro.app) an, wähle **Connect a
repository** (hast du noch keine Website, heißt der Button **Connect an existing
repository**), dann **GitHub**, und gib der Nera-Pro-App Zugriff auf dieses
Repository. Nera Pro verbindet jedes Repository, auf das die App Zugriff hat;
wähle also nur die aus, die du dort bearbeiten willst.

## 2. Was Nera Pro selbst herausfindet

Öffne die Website in Nera Pro und dann den Beitrag „Series, facts and the home
page“. Neben dem Text listet **Page settings** sein Frontmatter auf. Nera Pro hat
deine Seiten und Templates gelesen und passende Eingaben ausgesucht: eine
Datumsauswahl für „Date“, Chips für „Tags“, ein Zahlenfeld für „Series part“,
einen Schalter für „Is post“, eine Gruppe von Eingabefeldern für jeden der
„Facts“.

Bearbeiten lässt sich die Website also schon. Es fehlt, was nur du weißt:

- Die Beschriftungen sind deine Schlüssel, in der Reihenfolge der Seitendatei,
  mit „Slug“ weit oben.
- Nirgends steht, wofür ein Feld da ist.
- **New page** schlägt den Ordner `pages/` vor, nicht den für Beiträge.

Welcher Schlüssel zu welcher Eingabe gehört, siehst du nach einem Klick auf
**Field types** am Ende der Seiteneinstellungen. Unter jedem Feld zeigt „Name in
the page file“ den Schlüssel, den du für den nächsten Schritt brauchst.

## 3. Den Seitentyp und seine Felder benennen

Erstelle die Datei mit einem Seitentyp, dem Blogbeitrag:

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Blogbeitrag
        folder: posts
        fields:
            title: { label: Titel }
            description: { label: Zusammenfassung, help: Ein oder zwei Sätze für Suchergebnisse und die Beitragsliste }
            date: { label: Veröffentlicht am }
```

`pages/post.pug` ist das `layout` im Frontmatter der Beiträge: Daran erkennt Nera
Pro, welche Seiten du meinst. `folder` ist der Ordner für neue Beiträge, innerhalb
von `pages/`.

Committe und pushe. Öffne den Beitrag ein paar Sekunden später noch einmal:

- „Titel“, „Zusammenfassung“ und „Veröffentlicht am“ stehen zuerst, in der
  Reihenfolge deiner Datei. Die Felder, die du nicht benannt hast, folgen
  unverändert.
- „Zusammenfassung“ hat deinen Hilfetext unter der Beschriftung.
- In **New page** ist „pages/posts/ · Blogbeitrag“ schon ausgewählt.

Du musst nicht jedes Feld benennen. Fang mit denen an, die deine Autoren
ausfüllen.

## 4. Einen Typ setzen, wo Nera Pro nicht sicher sein kann

Nera Pro leitet einen Typ aus den Werten deiner Seiten ab. Bei einem Feld, das
nur wenige Seiten haben oder noch keine, gib ihn selbst an. Füge unter `fields`
zwei Zeilen hinzu:

```yaml:config/cms.yaml
            updated: { label: Aktualisiert am, type: date, help: Nur nach einer späteren Änderung am Beitrag ausfüllen }
            tags: { label: Schlagwörter, type: list, help: Ein Wort pro Schlagwort }
```

Nach dem Push zeigt der Beitrag eine leere Datumsauswahl „Aktualisiert am“, obwohl
seine Datei kein `updated` hat. Nera Pro schreibt den Schlüssel erst, wenn jemand
ein Datum auswählt; ein Feld zu deklarieren ändert also keine deiner Seiten.

Lass `type` weg, wo die Eingabe schon stimmt. Bei `tags` bestätigt er nur die
Chips, die die Beiträge schon haben. Die
[Referenz](/de/docs/cms-yaml.html#typen) nennt alle sechs Typen und sagt, welcher
zählt, wenn deine Datei, deine Seiten und eine Auswahl in Nera Pro sich
widersprechen.

## 5. Die Eingaben einer Liste benennen

Die `facts` der Beiträge sind eine Liste, in der jeder Eintrag ein `label` und
einen `value` hat. Genau das sehen deine Autoren: „Label“ und „Value“, ohne
Hinweis, was wohin gehört. `entries` benennt sie. Die vollständige Datei lautet
jetzt:

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Blogbeitrag
        folder: posts
        fields:
            title: { label: Titel }
            description: { label: Zusammenfassung, help: Ein oder zwei Sätze für Suchergebnisse und die Beitragsliste }
            date: { label: Veröffentlicht am }
            updated: { label: Aktualisiert am, type: date, help: Nur nach einer späteren Änderung am Beitrag ausfüllen }
            tags: { label: Schlagwörter, type: list, help: Ein Wort pro Schlagwort }
            facts:
                label: Kennzahlen
                type: list_of_objects
                help: "Stehen neben dem Beitrag, höchstens vier"
                entries:
                    label: { label: Was gezählt wird }
                    value: { label: Zahl, help: "Mit Einheit, z. B. 5 Minuten" }
```

Achte auf die Anführungszeichen um „Mit Einheit, z. B. 5 Minuten“: Innerhalb von
`{ … }` beendet ein Komma den Text, ein Text mit Komma braucht sie also.

Nach dem Push fragt jeder Eintrag der „Kennzahlen“ nach „Was gezählt wird“ und
„Zahl“, mit dem Beispiel unter der Beschriftung.

## 6. Einen Beitrag schreiben wie deine Autoren

Klicke auf **New page**. Der Ordner steht schon fest, gib also einen Titel ein,
etwa „Ein Probebeitrag“; der Dateiname füllt sich von selbst aus. **Create** öffnet
den Editor mit deinen Feldern zuerst, alle leer bis auf den Titel. Auch das Layout
ist gesetzt: Eine neue Seite übernimmt das, das alle Seiten in ihrem Ordner
gemeinsam haben.

Gespeichert wird erst, wenn du auf **Publish** klickst. Das committet die neue
Seite in dein Repository, hier nur mit ausgefülltem Titel:

```markdown:pages/posts/ein-probebeitrag.md
---
title: Ein Probebeitrag
layout: pages/post.pug
description:
date:
updated:
tags: []
facts: []
author:
image:
image_alt:
is_post:
series:
series_part:
slug:
---
```

Eine neue Seite bekommt jedes Feld ihres Seitentyps, auch die leer gelassenen.
Lies das Formular noch einmal wie jemand, der deine Website nie gesehen hat: Wo du
zögerst, fehlt ein Hilfetext.

## 7. Einen Fehler finden

Ein Fehler in `cms.yaml` sperrt deine Autoren nie aus. Probier es aus: Ändere den
Typ von `updated` in `datetime`, das es nicht gibt, und pushe. Auf der Seite der
Website in Nera Pro, die ihre Seiten auflistet, steht jetzt über dem Suchfeld:

```text
config/cms.yaml line 11: page type "pages/post.pug", field "updated": unknown type "datetime", ignored (known: string, boolean, date, number, list, list_of_objects)
```

Ignoriert wird nur der Typ; Beschriftung und Hilfetext gelten weiter. Ändere ihn
zurück in `date`, pushe, und die Zeile ist weg.

Um einen Fehler zu finden, musst du nicht pushen. Führ nach jeder Änderung an der
Datei das hier im Ordner deiner Website aus:

```bash
npx nera validate
```

Es warnt vor denselben Fehlern und außerdem vor einem Seitentyp, dessen Name zu
keinem Template passt, etwa `pages/pots.pug`. Dafür brauchst du
`@nera-static/validate` 1.15.0; wenn es zu `datetime` nichts sagt, führ zuerst
`npm update` aus. Was Nera Pro mit welcher Art von Fehler macht, steht in der
[Referenz](/de/docs/cms-yaml.html#fehler-und-warnungen).

## 8. Der Rest der Website

Gib jedem `layout`, das deine Autoren bearbeiten, einen eigenen Eintrag unter
`page_types`: der Startseite, dem Archiv, den einfachen Seiten. Die Datei des
Starters, die du in Schritt 1 beiseitegelegt hast, macht das für den ganzen Blog.
Vergleiche sie mit deiner, oder verschiebe sie zurück und ersetze damit deine:

```bash
mv ../cms.starter.yaml config/cms.yaml
```

Auch die anderen Starter bringen eine mit, außer `blank`. Bei Seiten ohne Layout,
etwa den Einträgen einer Sammlung, heißt der Seitentyp nach ihrem Ordner; siehe
[Seitentypen](/de/docs/cms-yaml.html#seitentypen).

## Wie es weitergeht

[Die cms.yaml-Referenz](/de/docs/cms-yaml.html) enthält jeden Schlüssel und jede
Regel. Wenn du noch keinen Blog hast, macht
[Einen Blog mit Nera bauen](/de/tutorials/build-a-blog.html) einen aus einer
leeren Website.
