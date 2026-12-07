---
layout: pages/tutorial.pug
title: Strukturierte Daten für Suchmaschinen
slug: structured-data
lang: de
description: Schreibe mit plugin-structured-data schema.org-JSON-LD in jede Seite, für dein Unternehmen, deine Blogbeiträge, Veranstaltungen und Breadcrumbs, und prüfe es vor dem Deployment.
keywords: nera strukturierte Daten, schema.org, JSON-LD, plugin-structured-data, Rich Results, Local SEO, BlogPosting
tags: seo, plugins
pagination_order: 16
createdAt: 2026-12-07
---
Strukturierte Daten sagen Suchmaschinen und KI-Assistenten in einem festen
Vokabular, worum es auf einer Seite geht: wer die Website betreibt, wo das
Unternehmen sitzt und wann es geöffnet hat, wann ein Beitrag erschienen ist,
wann eine Veranstaltung beginnt. `@nera-static/plugin-structured-data`
schreibt sie beim Build als einen [schema.org](https://schema.org)-JSON-LD-Block
in den `<head>` jeder Seite. Für deine Besucher ändert sich auf der Seite
nichts. Dieses Tutorial beginnt mit einer Website aus `nera new`; jedes Snippet
und jede Ausgabe unten stammt aus so einer Website.

## 1. Installieren

```bash
npx nera add structured-data
```

`nera add` installiert das Paket, kopiert seine kommentierte
Standard-`config/structured-data.yaml` in deine Website und veröffentlicht die
View nach `theme/views/vendor/plugin-structured-data/index.pug`. Nera findet
das Plugin von selbst in deiner `package.json`.

## 2. Den Origin setzen

Jede URL in strukturierten Daten ist absolut, also braucht das Plugin den
Origin deiner Website. Baust du direkt nach der Installation, sagt es dir das:

```text
⚠️ plugin-structured-data: no site origin, so no structured data was emitted. Set `origin` in config/app.yaml (or `app_origin` in config/canonical-links.yaml).
```

Setze ihn einmal in `config/app.yaml`:

```yaml
origin: https://example.com
```

Eine Website, die schon `@nera-static/plugin-canonical-links` mit `app_origin`
in `config/canonical-links.yaml` nutzt, kann ihn dort lassen: Das Plugin liest
ihn, wenn `app.yaml` keinen `origin` hat. [Canonical-Links für SEO
hinzufügen](/de/tutorials/canonical-links-seo.html) erklärt beides. Wird deine
Website aus einem Unterverzeichnis ausgeliefert, ist `base_path` aus
`config/app.yaml` Teil jeder URL und jeder ID.

## 3. In den `<head>` einbinden

Das Plugin berechnet die Daten, die veröffentlichte View gibt sie aus. Binde
die View im `<head>` deines Layouts ein, in `theme/views/layouts/layout.pug`:

```pug
head
    meta(charset='UTF-8')
    //- … the other head lines …
    include /vendor/plugin-structured-data/index
```

Der führende Schrägstrich wird gegen `theme/views/` aufgelöst, egal wo die
einbindende Datei liegt. Baue noch einmal, und jede Seite trägt einen Block
wie diesen:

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

Zwei Knoten, auf jeder Seite: die Entität der Website (wer sie betreibt) und
die `WebSite`. Beide heißen wie `name` in `config/app.yaml`, bis du etwas
anderes angibst. Die Knoten verweisen über ihre `@id` aufeinander, die sich nie
ändert, also löst `publisher` immer auf.

### Mit einem Theme oder einem Starter

Jedes Nera-Theme beendet seinen `<head>` mit einem leeren Seam,
`partials/head-extra.pug`. Schreibe das Include statt in ein Layout in dein
eigenes `theme/views/partials/head-extra.pug`:

```pug:theme/views/partials/head-extra.pug
include /vendor/plugin-structured-data/index
```

Deine Datei ersetzt das ganze Partial des Themes. Bindest du dort schon andere
Views ein, etwa die Canonical-Links, behalte sie und ergänze die Zeile. Die
Starter `business`, `portfolio`, `blog`, `stack`, `ansitz` und `umwege`
bringen das Plugin so eingerichtet mit, samt einer
`config/structured-data.yaml` mit Platzhaltern: Ersetze sie vor dem
Deployment durch deine eigenen Angaben (Abschnitt 5).

## 4. Plugin-Reihenfolge

Das Plugin gibt den Seiten strukturierte Daten, die existieren, wenn es läuft.
Plugins laufen alphabetisch, also kommt ein Plugin, das Seiten hinzufügt und
danach einsortiert ist, zu spät. Füge `@nera-static/plugin-tags` hinzu
(`npx nera add tags`) und tagge einen Beitrag, und seine Tag-Seiten
`public/tags/<tag>.html` haben überhaupt kein JSON-LD. Führe das Plugin
zuletzt auf, in `config/plugin-order.yaml`:

```yaml:config/plugin-order.yaml
plugin-order:
    - end:
          - plugin-structured-data
```

Mit dem nächsten Build tragen auch die Tag-Seiten die Entität und die
`WebSite`. Steht unter `end:` schon ein Plugin, etwa `plugin-canonical-links`
oder `plugin-feed`, ergänze es in derselben Liste; die Reihenfolge unter ihnen
spielt keine Rolle. Läuft es zuletzt, kann es außerdem das Open-Graph-Bild
lesen, das `@nera-static/plugin-images` für einen Beitrag erzeugt.

## 5. Beschreiben, wer die Website betreibt

`config/structured-data.yaml` beschreibt die Entität der Website. `type` ist
ein beliebiger schema.org-Typ: `Organization` (der Standard) für eine Firma
oder einen Verein, `LocalBusiness` oder einer seiner Untertypen
(`ProfessionalService`, `Restaurant`, `Dentist`, …) für ein Unternehmen mit
einem Ort, den Kunden besuchen oder anrufen können, und `Person` für eine
persönliche Website. Ein Webdesign-Studio in Berlin:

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

Jeder Schlüssel ist optional. Ohne `name` heißt die Entität wie `name` in
`config/app.yaml`. Ein Pfad wie `/img/logo.png` wird gegen deinen Origin
absolut gemacht. `address` nimmt die Eigenschaftsnamen von schema.org oder eine
Zeile Text. `opening_hours` folgt der Schreibweise von schema.org: die Tage
`Mo Tu We Th Fr Sa Su` als Bereich (`Mo-Fr`) oder Liste (`Mo,We,Fr`), dann die
Zeiten (`09:00-12:00,13:00-17:00`); eine Liste solcher Einträge geht auch.
`same_as` führt deine Profile anderswo auf, und `properties` wird unverändert
in den Knoten übernommen, für alles, was die anderen Schlüssel nicht abdecken,
hier `priceRange`. Setze eine Telefonnummer in Anführungszeichen, sonst liest
YAML sie womöglich als Zahl. Die gebaute Entität:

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

Für ein `LocalBusiness` verlangt Googles Rich Results Test ein `image` und eine
`priceRange`; ohne sie meldet er Warnungen, die das Rich Result nicht
verhindern. Ein falsch geschriebener Schlüssel lässt den Build nicht scheitern,
er warnt und wird ignoriert:

```text
⚠️ plugin-structured-data: config/structured-data.yaml: ignoring unknown key entity."nmae"
```

## 6. Blogbeiträge

Eine Seite wird zum Beitrag, wenn ihr Frontmatter `is_blog_<lang>` auf `true`
setzt: `is_blog_en` auf einer englischen Seite, `is_blog_de` auf einer
deutschen. Markiere einen Beitrag, `pages/posts/hello-world.md`:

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

Die Seite bekommt einen dritten Knoten, ein `BlogPosting`:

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

Datumsangaben werden in UTC mit Uhrzeit geschrieben, weil Googles Rich Results
Test ein Datum ohne Zeitzone bemängelt: Ein Tag allein wird zu Mitternacht
UTC, und `09:30:00+02:00` wird zu `07:30:00Z`, demselben Moment. Eine Uhrzeit
ohne Offset gilt als UTC. `datePublished` kommt aus `date`, `datePublished`
oder `published`, `dateModified` aus `updated`, `updatedAt`, `lastmod` oder
`dateModified`, sonst gleicht es `datePublished`.

**Gib jedem Beitrag ein `date:`.** Das Plugin liest `createdAt` nie: Nera füllt
es aus dem Erstellungszeitpunkt der Datei, wenn das Frontmatter keins hat, und
auf einem CI-Build-Server entstehen alle Dateien im Moment des Builds. Ein
Beitrag mit nur `createdAt:` — wie in [Einen Blog mit Nera
bauen](/de/tutorials/build-a-blog.html) — bekommt ein `BlogPosting` ganz ohne
Datum, und der Build sagt nichts. Ein Wert, der kein Datum ist, warnt und wird
übersprungen:

```text
⚠️ plugin-structured-data: /posts/bad-date.html: ignoring date "1.10.2026", expected a date like 2026-10-01 or 2026-10-01T09:30:00Z
```

Deine Beiträge tragen schon ein anderes Kennzeichen? Setze es als `key`, wie
es der Blog-Starter mit `is_post` tut; `{lang}` im Schlüssel steht für die
Sprache der Seite. `type` wählt eine andere Art von Artikel:

```yaml:config/structured-data.yaml
articles:
    key: is_post
    type: Article
```

## 7. Veranstaltungen

Eine Seite, die eine Veranstaltung ankündigt, bekommt einen `Event`-Knoten,
wenn ihr Frontmatter eine `event:`-Zuordnung mit mindestens einem `startDate`
hat. `pages/events/meetup.md`:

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

Anders als die Daten eines Beitrags werden die Daten einer Veranstaltung so
geschrieben, wie du sie angibst: Die Startzeit ist die Ortszeit am
Veranstaltungsort. Setze ein Datum mit Uhrzeit in Anführungszeichen, wie oben;
ohne macht YAML daraus einen Zeitpunkt, der in UTC ohne deinen Offset
geschrieben wird. `name` und `description` kommen von der Seite, sofern die
Zuordnung sie nicht setzt, und jeder andere Schlüssel, etwa `eventStatus` oder
`offers`, wird unverändert übernommen. Für ein Rich Result verlangt Google
einen `name`, ein `startDate` und eine `location` mit einer postalischen
`address`.

## 8. Breadcrumbs

Eine Breadcrumb-Leiste zeigt Suchmaschinen, wo eine Seite in deiner Website
liegt. Schalte sie in `config/structured-data.yaml` ein:

```yaml:config/structured-data.yaml
breadcrumbs: true
```

Die Leiste besteht aus der Index-Seite jedes Ordners über der Seite, von oben
nach unten, dann der Seite selbst, jeweils benannt nach ihrem `title`. Mit
einer `pages/posts/index.md` mit dem Titel "Blog" bekommt der Beitrag:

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

Ein Ordner ohne Index-Seite, oder mit einer ohne `layout` oder `title`, wird
übersprungen. Eine Leiste mit weniger als zwei Einträgen, etwa die der
Startseite, fällt weg, weil Google mindestens zwei verlangt.

## 9. Eine einzelne Seite ändern

Das Frontmatter einer Seite kann mit `structured_data` ihren eigenen Knoten
ändern. Auf einem Beitrag werden die Schlüssel über das `BlogPosting`
gelegt, und `null` entfernt einen:

```yaml
structured_data:
    '@type': TechArticle
    keywords: [nera, json-ld]
    image: null
```

Der Beitrag ist dann ein `TechArticle` mit `"keywords": ["nera", "json-ld"]`
und ohne `image`. Auf einer Seite, die kein Beitrag ist, fügt derselbe
Schlüssel einen Knoten hinzu, der einen eigenen `@type` braucht:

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

Und `structured_data: false` entfernt den Block der Seite ganz, Entität und
`WebSite` eingeschlossen, zum Beispiel auf der Datenschutzseite.

## 10. Mehrsprachige Websites

Jeder Knoten trägt die Sprache der Seite: ihr `lang`, sonst `lang` aus
`config/app.yaml`. Ein deutscher Beitrag setzt `lang: de` und
`is_blog_de: true`, und seine `WebSite` und sein `BlogPosting` sagen
`"inLanguage": "de"`. Die Texte der Entität (`name`, `description`, `url`,
`logo`, `image`, `email`, `telephone`, jeder Wert von `address`, jeder Eintrag
von `area_served`) und `website.name` dürfen eine Zuordnung nach Sprache sein:

```yaml:config/structured-data.yaml
entity:
    description:
        en: Web design in Berlin.
        de: Webdesign in Berlin.
```

Eine deutsche Seite trägt dann `"description": "Webdesign in Berlin."`. Eine
Sprache, die in der Zuordnung fehlt, fällt auf das `lang` der Website zurück.
Die Breadcrumb-Leiste einer deutschen Seite beginnt bei `/de/index.html`, nie
bei der englischen Startseite.

## 11. Das Ergebnis prüfen

`nera build --check` (oder `npm run check` auf einer Website aus `nera new`)
lässt die Ausgaberegel `seo-jsonld` über die gebauten Seiten laufen. Sie findet
einen Block, der leer ist, kein gültiges JSON ist oder keinen `@context` hat;
Suchmaschinen ignorieren so einen Block ganz. Der Block des Plugins besteht
immer; die Regel ist für einen Block da, den du von Hand in ein Layout
schreibst, etwa diesen ohne `@context`:

```pug
script(type='application/ld+json').
    { "@type": "Organization", "name": "Example Studio" }
```

```text
public/contact.html
  :72   warning  `<script type="application/ld+json">` has no `@context` — search engines cannot tell which vocabulary its types come from and ignore the block; add `"@context": "https://schema.org"` in the layout, or in the page's `structured_data` frontmatter (on 12 pages, e.g. public/contact.html, public/de/index.html, public/de/posts/hallo-welt.html, …)  seo-jsonld
```

Die Regel prüft nicht, ob die Typen und Eigenschaften gültiges schema.org sind
oder ob eine Seite für ein Rich Result infrage kommt. Dafür teste eine
veröffentlichte Seite oder füge ihr JSON-LD ein:

- Der [Schema Markup Validator](https://validator.schema.org) prüft das
  schema.org-Vokabular: unbekannte Typen, falsch geschriebene Eigenschaften.
- Googles [Rich Results Test](https://search.google.com/test/rich-results)
  zeigt, für welche Rich Results eine Seite infrage kommt und welche
  erforderlichen oder empfohlenen Felder fehlen.

Das sind strukturierte Daten für die ganze Website. Als Nächstes lesen die
Canonical-Links und die Sitemap denselben `origin` und `base_path`: siehe
[Canonical-Links für SEO hinzufügen](/de/tutorials/canonical-links-seo.html).
