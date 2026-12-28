---
layout: pages/docs.pug
title: Die cms.yaml-Referenz
slug: cms-yaml
lang: de
description: Alle Schlüssel von config/cms.yaml, der Datei, die den Feldern einer Website in Nera Pro Beschriftungen, Hilfetexte, Typen und Vorgabewerte gibt.
pagination_order: 9
---

# Die cms.yaml-Referenz

`config/cms.yaml` beschreibt, wie die Seiten einer Website in
[Nera Pro](https://nera-pro.app) bearbeitet werden, dem gehosteten Editor, in
dem man eine Nera-Website im Browser ändert statt in Markdown-Dateien. Die Datei
gibt Feldern eine Beschriftung, einen Hilfetext, einen Typ und einen Vorgabewert
und sagt Nera Pro, wohin neue Seiten gehören.

**Nera selbst ignoriert die Datei.** Eine Website baut mit und ohne sie dasselbe
`public/`; nur `nera validate` liest sie, um vor
[Fehlern](#fehler-und-warnungen) zu warnen. Wenn niemand deine Website in Nera Pro
bearbeitet, brauchst du sie nicht.

Auch in Nera Pro ist die Datei optional. Ohne sie lernt Nera Pro die Felder aus
deinen Seiten; `cms.yaml` verfeinert, was es gelernt hat. Schritt für Schritt
schreibst du eine in
[Deine Website in Nera Pro leicht bearbeitbar machen](/de/tutorials/make-your-site-easy-to-edit.html).

Der Editor von Nera Pro ist auf Englisch. Diese Seite nennt seine Beschriftungen
deshalb so, wie sie dort stehen, zum Beispiel „New page“ für eine neue Seite.

## Ein vollständiges Beispiel

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Blogbeitrag
        folder: posts
        fields:
            title: { label: Titel }
            date: { label: Veröffentlicht am, type: date }
            tags: { label: Schlagwörter, type: list, help: Ein Wort pro Schlagwort }
            draft: { label: Im Blog verbergen, type: boolean, default: true }
            facts:
                label: Fakten
                type: list_of_objects
                help: "Stehen neben dem Beitrag, höchstens vier"
                entries:
                    label: { label: Bezeichnung, help: Was die Zahl angibt }
                    value: { label: Wert, help: "Die Zahl mit ihrer Einheit, z. B. 5 Minuten" }

    folder:pages/news:
        label: Meldung
        folder: news
        fields:
            title: { label: Überschrift }
            until: { label: Anzeigen bis, type: date }
```

Name und Ort sind fest: `config/cms.yaml`, auch bei einer Website, die ihren
config-Ordner umbenennt. Nera Pro liest die Datei nur und schreibt sie nie. Es
liest sie, wenn du die Website verbindest, und danach nach jedem Push, der sie
ändert.

## Oberste Ebene

| Schlüssel | Wert |
| --- | --- |
| `version` | Die Version des Formats, `1`. Optional: Ohne sie wird die Datei als Version 1 gelesen. |
| `page_types` | Ein Eintrag pro Seitentyp, siehe unten. |

## Seitentypen

Ein Seitentyp ist eine Gruppe von Seiten mit denselben Feldern. Sein Schlüssel
ist eins von beiden:

- **Das `layout` seiner Seiten**, genau so geschrieben wie in ihrem Frontmatter,
  etwa `pages/post.pug`.
- **`folder:` und der Ordner**, für Seiten ohne `layout`, etwa die Einträge einer
  Sammlung. Der Ordner beginnt im Hauptordner der Website, enthält also
  `pages/`: `folder:pages/news`, oder `folder:pages` für Seiten direkt in
  `pages/`.

Übersetzungen teilen sich den Seitentyp der Standardsprache. Bei einer Website
mit deutschen Seiten in `pages/de/` gilt `folder:pages/news` auch für
`pages/de/news/`.

Jeder Seitentyp kennt drei Schlüssel, alle optional:

| Schlüssel | Wert |
| --- | --- |
| `label` | Der Name des Seitentyps. „New page“ zeigt ihn neben dem Ordner; ohne `label` steht dort der Schlüssel. |
| `folder` | Wohin neue Seiten dieses Typs kommen, relativ zu `pages/`: `posts` oder `blog/2026`. |
| `fields` | Ein Eintrag pro Frontmatter-Feld, siehe unten. |

> Die beiden Ordner werden unterschiedlich geschrieben. Im Schlüssel heißt es
> `folder:pages/news`, im Wert `folder: news`.

**Was `folder` bewirkt.** „New page“ bietet den Ordner auch an, wenn es ihn noch
nicht gibt; die erste Seite legt ihn an. Nennt die Datei nur einen Ordner, ist er
schon ausgewählt; nennt sie mehrere und nur einer davon existiert, ist es dieser.
Ist der Schlüssel des Seitentyps ein Layout, bekommt eine neue Seite dort dieses
`layout`, außer die Seiten des Ordners haben schon ein gemeinsames oder sind alle
als Stacks markiert (`type: stack`). Nennen zwei Seitentypen denselben Ordner,
zählt der erste.

## Felder

Der Schlüssel ist der Name des Felds im Frontmatter. Alle fünf Schlüssel darunter
sind optional:

| Schlüssel | Wert |
| --- | --- |
| `label` | Der Name über dem Eingabefeld. Ohne ihn bildet Nera Pro einen aus dem Schlüssel: Aus `file_alt` wird „File alt“. |
| `help` | Ein kurzer Text, der beim Feld steht. |
| `type` | Einer der sechs Typen unten. |
| `default` | Der Wert, mit dem eine neue Seite beginnt, siehe [Vorgabewerte](#vorgabewerte). |
| `entries` | Die Schlüssel eines Eintrags, für eine `list_of_objects`. |

Ein Feld, das du nur benennen willst, braucht keinen `type`. Setze ihn dort, wo
der Wert falsch gedeutet werden könnte oder noch keine Seite das Feld hat.

`layout` und `lang` lassen sich nicht deklarieren: Sie gehören Nera selbst, und
Nera Pro zeigt sie schreibgeschützt an. `type` und Namen mit einem Punkt wie
`og.title` werden angenommen, aber Nera Pro bietet sie auf einer Seite, der sie
fehlen, nicht an. Ein Name mit Punkt ist immer schreibgeschützt.

### Typen

| Typ | Name in Nera Pro | Eingabe |
| --- | --- | --- |
| `string` | Text | Textfeld, größer bei langen Texten |
| `boolean` | Yes / no | Schalter |
| `date` | Date | Datumsauswahl, für Daten in der Form `2026-12-24` |
| `number` | Number | Zahlenfeld |
| `list` | List | Ein Chip pro Eintrag |
| `list_of_objects` | List of objects | Eine Gruppe von Eingabefeldern pro Eintrag, mit Buttons zum Hinzufügen, Verschieben und Entfernen |

Ein Typ ändert die Eingabe, nie den Wert in der Datei. Passt der Wert einer Seite
nicht zum Typ, wird ein einzelner Wert als Text bearbeitet, eine Liste oder ein
Mapping wird schreibgeschützt angezeigt. `tags: news, garden` zum Beispiel ist in
YAML ein einziger Text und bleibt deshalb auch mit `type: list` ein Textfeld;
schreib `tags: [news, garden]`, um Chips zu bekommen. Eine leere Liste muss
`tags: []` heißen: `tags:` ohne etwas dahinter wird als Text bearbeitet.

### Einträge

`entries` benennt die Schlüssel innerhalb einer `list_of_objects`. Jeder kennt
`label` und `help`, sonst nichts: Der Schlüssel eines Eintrags hat keinen eigenen
Typ.

Die Eingabefelder eines Eintrags folgen der Reihenfolge, in der du sie
deklarierst. Hat weder die Seite noch eine andere Seite ihres Typs einen Eintrag,
von dem sich die Schlüssel übernehmen lassen, bekommt ein neuer Eintrag die
deklarierten.

### Vorgabewerte

`default` ist der Wert, den ein Feld auf einer neuen Seite hat. Im Beispiel oben
beginnt ein neuer Beitrag mit `draft: true` und bleibt verborgen, bis sein Autor
den Schalter ausschaltet.

Der Vorgabewert muss zum `type` des Felds passen:

| Typ | Vorgabewert |
| --- | --- |
| `string` | Text. Was YAML anders liest, gehört in Anführungszeichen: `"2026"`, `"true"`. |
| `boolean` | `true` oder `false`, ohne Anführungszeichen; `yes` und `no` sind Text. |
| `date` | Ein Tag, den es gibt, in der Form `2026-12-24`. |
| `number` | Eine Zahl ohne Anführungszeichen, etwa `0` oder `1.5`. |
| `list` | Eine Liste einfacher Werte, etwa `[news, garden]`, oder `[]`. |
| `list_of_objects` | Keiner, auch nicht für die Schlüssel in `entries`. |

Ein Feld ohne `type` kann jeden einfachen Wert oder eine Liste einfacher Werte
als Vorgabe haben.

Ein Vorgabewert ändert nie eine Seite, die es schon gibt. Fehlt ihr das Feld,
erscheint die Eingabe leer, nicht mit dem Vorgabewert. Bei `title`, bei `type`
und bei Namen mit einem Punkt bewirkt er nichts: Der Titel ist der in „New page“
eingegebene, und die anderen werden dort nicht angeboten.

Nera Pro verwendet einen Vorgabewert nur, wenn er zu dem Typ passt, der
[für das Feld zählt](#welcher-typ-zahlt); sonst beginnt das Feld leer, etwa wenn
jemand dort einen anderen Typ ausgewählt hat.

`default` braucht `@nera-static/validate` 1.18.0; ältere Versionen von
`nera validate` melden es als unbekannten Schlüssel.

## Welcher Typ zählt

Nennen mehrere Quellen einen Typ für ein Feld, gewinnt die erste aus dieser
Liste:

1. der Typ, den jemand in Nera Pro für das Feld ausgewählt hat;
2. der `type` in `cms.yaml`;
3. der Typ, den Nera Pro aus den Werten deiner Seiten oder aus deinen Templates
   abgeleitet hat;
4. ein von Claude vorgeschlagener Typ, für ein Feld, das sich nicht ableiten
   ließ;
5. nichts davon: Die Eingabe richtet sich nach dem Wert auf der Seite, und ein
   leeres Feld wird als Text bearbeitet.

## Was beim Bearbeiten zu sehen ist

- **Reihenfolge.** Zuerst kommen die deklarierten Felder in der Reihenfolge von
  `cms.yaml`, dann die übrigen Felder der Seite. Die Reihenfolge in der
  Seitendatei ändert sich nicht.
- **Felder, die einer Seite fehlen.** Auf einer bestehenden Seite erscheinen sie
  leer. Nera Pro schreibt sie erst, wenn jemand sie ausfüllt; ein Schalter, der
  aus bleibt, schreibt nichts.
- **Neue Seiten.** Eine neue Seite beginnt mit ihrem Titel und allen anderen
  Feldern ihres Seitentyps, jedes mit seinem [Vorgabewert](#vorgabewerte) oder
  leer. Sie stehen auch dann in der neuen Datei, wenn niemand sie ausfüllt, etwa
  als `date:` oder `tags: []`.
- **Felder, die du nicht deklarierst**, bleiben bearbeitbar, mit dem abgeleiteten
  Typ.

## Fehler und Warnungen

Ein Fehler verhindert das Bearbeiten nie. Nera Pro lässt den Teil weg, den es
nicht verwenden kann, liest den Rest und führt auf der Seite der Website in Nera
Pro eine Warnung mit der Zeilennummer auf. Diese Datei hat zwei Fehler:

```yaml:config/cms.yaml
page_types: # Warnung
    pages/post.pug:
        folder: /posts
        fields:
            date: { label: Veröffentlicht am, type: datetime }
```

Der zweite wird so gemeldet; der Wortlaut kann sich ändern:

```text
config/cms.yaml line 5: page type "pages/post.pug", field "date": unknown type "datetime", ignored (known: string, boolean, date, number, list, list_of_objects)
```

Das Feld behält seine Beschriftung, und sein Typ wird abgeleitet.

`nera validate` nennt dieselben Fehler schon vor dem Push, ebenfalls als
Warnungen. Es findet noch einen mehr: einen Seitentyp, dessen Schlüssel kein
Template deiner Website oder ihres Themes nennt, etwa `pages/pots.pug`. Nera Pro
kann nicht erkennen, dass das ein Tippfehler ist. Dafür brauchst du
`@nera-static/validate` 1.15.0, das `npm update` in eine bestehende Website holt.

**Die ganze Datei wird ignoriert**, mit einer einzigen Warnung, wenn

- sie kein gültiges YAML ist, auch weil derselbe Schlüssel an einer Stelle
  zweimal vorkommt;
- ihre oberste Ebene kein Mapping ist, sondern zum Beispiel eine Liste;
- sie ein symbolischer Link ist oder `config/` auf einen Ort außerhalb der
  Website verweist.

**Alles andere lässt nur den betroffenen Teil weg:**

- **Ein unbekannter Schlüssel**, etwa `titel:` oder ein `type` in `entries`: Der
  Schlüssel wird ignoriert.
- **Ein unbekannter Typ**, etwa `datetime`: Der Typ wird ignoriert; Beschriftung
  und Hilfetext bleiben.
- **Eine andere `version` als die einfache Zahl `1`**, etwa `2` oder `"1"`: Die
  Datei wird als Version 1 gelesen.
- **`layout` oder `lang` als Feld**: Das Feld wird ignoriert.
- **Eine Zahl, `true` oder `false` als Beschriftung oder Hilfetext**, etwa
  `label: 2024`: Der Text wird ignoriert. Setz ihn in Anführungszeichen:
  `"2024"`.
- **Eine Zahl als Name** eines Seitentyps, Felds oder Eintragsschlüssels: Sie
  wird mit allem darunter ignoriert. Setz den Namen in Anführungszeichen.
- **Ein `folder`**, der eine Zahl ist, mit `/` beginnt, `\` oder `//` enthält oder
  einen Teil hat, der mit einem Punkt beginnt, etwa `.drafts` oder `..`: Der
  Ordner wird ignoriert; der Seitentyp bleibt.
- **`entries` bei einem Feld mit einem anderen `type`**: Die Einträge werden
  ignoriert.
- **Ein `default`, das nicht zum `type` passt**, etwa `"true"` bei einem
  `boolean`, oder eines bei einer Liste von Objekten: Der Vorgabewert wird
  ignoriert, und das Feld ist auf einer neuen Seite leer.
- **Ein Alias ohne seinen Anker**, etwa `label: *titl`, wenn der Anker `&titel`
  heißt oder erst weiter unten steht: Der Wert zählt als nicht gesetzt.
- **Text oder eine Liste, wo ein Mapping hingehört**, etwa `title: Titel` statt
  `title: { label: Titel }`: Dieser Teil wird ignoriert.

Ein Schlüssel ohne Wert, etwa `help:`, gilt als nicht gesetzt und löst keine
Warnung aus.

Setz einen Text in Anführungszeichen, wenn er einen Doppelpunkt mit Leerzeichen
dahinter enthält. Innerhalb von `{ … }` gilt das auch für einen Text mit Komma:
`{ help: Eins, zwei }` wird als Hilfetext „Eins“ und unbekannter Schlüssel `zwei`
gelesen.

## Kompatibilität

Version 1 wächst nur so, dass bestehende Dateien gültig bleiben: Neue Schlüssel
und neue Typen können dazukommen, und was deine Datei heute sagt, behält seine
Bedeutung. Eine Änderung, die das bricht, wäre `version: 2`.
