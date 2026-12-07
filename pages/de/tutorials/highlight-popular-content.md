---
layout: pages/tutorial.pug
title: Hebe deine beliebtesten Inhalte hervor
slug: highlight-popular-content
lang: de
description: Markiere Seiten in ihrem Frontmatter und lass plugin-popular-content sie zu handverlesenen, sortierten Listen wie "Beliebte Beiträge" oder "Hier anfangen" sammeln.
keywords: nera beliebte Inhalte, plugin-popular-content, beliebte Beiträge, empfohlene Beiträge, hier anfangen, Teaser auf der Startseite
tags: plugins, blog
pagination_order: 17
createdAt: 2026-12-07
---
Ein Kasten "Beliebte Beiträge" oder eine Reihe "Hier anfangen" auf der
Startseite ist eine Liste, die du von Hand zusammenstellst. Steht sie in einem
Template, ist sie veraltet, sobald du einen Beitrag umbenennst.
`@nera-static/plugin-popular-content` dreht das um: Du markierst die Seiten
selbst in ihrem Frontmatter, und das Plugin sammelt sie beim Build zu
sortierten Listen. Dieses Tutorial beginnt mit einer Website aus `nera new`;
jedes Snippet und jede Ausgabe unten stammt aus so einer Website.

## 1. Installieren

```bash
npx nera add popular-content
```

`nera add` installiert das Paket, kopiert seine Standard-Konfiguration
`config/popular-content.yaml` in deine Website und veröffentlicht zwei
Templates nach `theme/views/vendor/plugin-popular-content/`. Nera findet das
Plugin von selbst über deine `package.json`.

Die Konfigurationsdatei ist das, was Listen entstehen lässt. Das Plugin baut
eine Liste pro Eintrag unter `properties`, und nur diese: Ohne
`config/popular-content.yaml` sammelt es nichts und sagt nichts. Eine von Hand
installierte Website (`npm install @nera-static/plugin-popular-content`)
braucht die Datei also auch.

## 2. Eine Liste

Angenommen, du hast ein paar Beiträge in `pages/posts/` und willst die
beliebtesten auf der Startseite zeigen. Wähle einen Frontmatter-Schlüssel,
`popular`, und setze ihn bei den Beiträgen, die in die Liste gehören. Der Wert
bestimmt die Reihenfolge:

```markdown:pages/posts/why-static-sites.md
---
layout: pages/default.pug
title: Why static sites
description: Speed, security, simplicity.
date: 2026-09-12
popular: 3
---
```

Gib `pages/posts/first-steps.md` ein `popular: 2` und
`pages/posts/writing-in-markdown.md` ein `popular: 1`. Ein Beitrag ohne den
Schlüssel bleibt draußen. Dann nenne den Schlüssel in
`config/popular-content.yaml` und ersetze damit die mitgelieferten Einträge:

```yaml:config/popular-content.yaml
properties:
    - meta_property_name: popular
      order: desc
```

`meta_property_name` ist der Frontmatter-Schlüssel und zugleich der Name der
Liste: `app.popularContent.popular`. `order: desc` stellt den höchsten Wert an
den Anfang, also führt `popular: 3`; `order: asc`, der Standard, stellt den
niedrigsten an den Anfang. Jedes Template sieht die Liste, du kannst sie also
rendern, wo du willst. Die Startseite einer Website aus `nera new` nutzt
`pages/default.pug`; gib ihr ein eigenes Layout,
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

und stelle `pages/index.md` mit `layout: pages/home.pug` darauf um. Die
Absicherung in der zweiten Zeile ist wichtig: `app.popularContent` ist immer
da, aber eine Liste gibt es nur für einen Schlüssel, den die Konfiguration
nennt. Ohne die Absicherung bricht der Build, wenn du den Eintrag in der
Konfiguration löschst oder umbenennst; mit ihr verschwindet nur die
Überschrift. Nach `npm run build` listet `public/index.html` die drei Beiträge,
den höchsten Wert zuerst:

```html
<h2>Popular posts</h2>
<ul>
  <li><a href="/posts/why-static-sites.html">Why static sites</a></li>
  <li><a href="/posts/first-steps.html">First steps with Nera</a></li>
  <li><a href="/posts/writing-in-markdown.html">Writing in Markdown</a></li>
</ul>
```

Mit `order: asc` kommen dieselben Beiträge umgekehrt, `popular: 1` zuerst.
Jedes `item` ist das ganze Frontmatter der Seite plus `href` und ihr
gerenderter `content`, also sind auch `item.description` oder `item.date` da.

## 3. Zwei Listen

Neue Leser brauchen eine andere Liste als Stammleser: nicht die meistgelesenen
Beiträge, sondern die, die man zuerst lesen sollte, in Lesereihenfolge. Füge
einen zweiten Eintrag mit eigenem Schlüssel und eigener Reihenfolge hinzu:

```yaml:config/popular-content.yaml
properties:
    - meta_property_name: popular
      order: desc
    - meta_property_name: start_here
      order: asc
```

und markiere die Beiträge dafür. Ein Beitrag kann in beiden Listen stehen:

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

Mit `start_here: 2` bei "Writing in Markdown" und `start_here: 3` bei "Why
static sites" enthält `app.popularContent.start_here` die drei Beiträge in
Lesereihenfolge, den niedrigsten zuerst, während `app.popularContent.popular`
seine eigene Reihenfolge behält. Leg so viele Listen an, wie du willst; jeder
Eintrag unter `properties` ist eine.

## 4. Die veröffentlichten Templates nutzen

Statt das Markup selbst zu schreiben, binde die beiden Templates ein, die
`nera add` veröffentlicht hat: `popular-content.pug`, eine Liste mit Titel,
Beschreibung und Datum, und `teaser.pug`, ein Raster aus Karten. Sie rendern
die Schlüssel der mitgelieferten Konfiguration, `is_popular` und
`is_home_teaser`; für deine eigenen Schlüsselnamen setze `popularContentKey`
und `homeTeaserKey` vor dem `include`:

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

Der Build schreibt die Hier-anfangen-Beiträge als Karten und die beliebten
Beiträge als Liste (gekürzt, Zeilenumbrüche wie in `public/index.html`):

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

Eine Beschreibung erscheint nur bei einer Seite, die eine hat, und eine leere
Liste rendert nichts, nicht einmal die `<section>`.

**Gestalte sie über ihre BEM-Klassen.** `.popular-content`, `__title`,
`__list`, `__item`, `__link`, `__description`, `__date`, und `.home-teasers`,
`__title`, `__grid`, `__card`, `__header`, `__card-title`, `__content`,
`__description`, `__footer`, `__link`. Das Plugin behandelt diese Namen als
Vertrag: Nur ein Major-Release darf einen davon umbenennen. Zum Beispiel in
`theme/assets/css/main.css`, im `head` deines Layouts eingebunden mit
`link(rel='stylesheet', href='/css/main.css')`:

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

**Für alles andere bearbeite die Kopien.** Die veröffentlichten Templates sind
deine Dateien. Die Überschriften "Popular Content" und "Featured Content"
stehen fest darin, also änderst du sie dort. Das Datum ist das `createdAt` der
Seite, geschrieben mit `toLocaleString()`: Sein Text hängt von Sprache und
Zeitzone der Maschine ab, die baut, `12.9.2026, 02:00:00` auf einem deutschen
Laptop in Berlin und `9/12/2026, 12:00:00 AM` auf einem CI-Runner in UTC. Für
überall denselben Text ersetze die letzten beiden Zeilen von
`popular-content.pug`:

```pug:theme/views/vendor/plugin-popular-content/popular-content.pug
if item.createdAt
    span.popular-content__date= new Date(item.createdAt).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
```

und jede Maschine schreibt `September 12, 2026`.

**Nach einem Upgrade neu veröffentlichen.** Das Veröffentlichen überspringt
einen Ordner `vendor/plugin-popular-content/`, der schon existiert. Deine
Änderungen sind also sicher, und ein Upgrade des Plugins ändert sie nie:

```text
⚠️ Templates already exist at …/theme/views/vendor/plugin-popular-content. Skipping.
    Re-run with --force to overwrite (this will discard your edits).
```

`npx nera-popular-content --force` überschreibt beide Dateien mit den
mitgelieferten Templates; nimm deine Änderungen danach erneut vor.

## 5. Welche Seiten zählen

-   **Jede Seite, die den Schlüssel setzt, egal mit welchem Wert.**
    `popular: false` und ein leeres `popular:` zählen auch: `false` wird wie
    `0` sortiert, landet mit `order: desc` also am Ende der Liste. Um eine
    Seite herauszunehmen, entferne den Schlüssel.
-   **Gleiche Werte: die älteste zuerst.** Zwei Beiträge mit `popular: 2`
    werden nach ihrem `date` sortiert (oder `datePublished`, `published`,
    sonst `createdAt`), der ältere zuerst, in beiden Richtungen; danach nach
    URL. Gib Beiträgen ein `date:`: Ohne eines ist `createdAt` die
    Erstellungszeit der Datei, und die ist bei einem CI-Build für jede Datei
    gleich.
-   **Alle Sprachen in einer Liste.** Die Listen werden nicht nach Sprache
    getrennt: Ein deutscher Beitrag `pages/de/posts/hallo.md` mit `lang: de`
    und `popular: 5` landet ganz oben in der Liste der englischen Startseite.
    Auf einer mehrsprachigen Website filtere in deinem Template nach der
    Sprache der Seite:

    ```pug
    - var lang = meta.lang || app.lang
    - var popular = ((app.popularContent && app.popularContent.popular) || []).filter((item) => (item.lang || app.lang) === lang)
    ```

    Die mitgelieferten Templates filtern nicht. Nimm dort also dein eigenes
    Markup, oder füge das `.filter(…)` in deine Kopie des Templates ein.
-   **Auch Seiten ohne Layout.** Eine Seite mit dem Schlüssel, aber ohne
    `layout` steht in der Liste, obwohl Nera keine Datei für sie baut; ihr Link
    führt also ins Leere. Markiere keinen
    [Stack](/de/tutorials/reusable-content-blocks.html) und keine andere nicht
    gebaute Seite für eine Liste, die du verlinkst.
-   **Nur Seiten, die existieren, wenn es läuft.** Plugins laufen in
    alphabetischer Reihenfolge, und Seiten, die ein anderes Plugin später
    hinzufügt, etwa die Tag-Seiten von `@nera-static/plugin-tags`, sieht es
    nicht. Um sie einzuschließen, lass dieses Plugin in
    `config/plugin-order.yaml` als letztes laufen:

    ```yaml:config/plugin-order.yaml
    plugin-order:
        - end:
              - plugin-popular-content
    ```

## 6. Beliebte Inhalte, Seitenlisten oder Stacks?

Drei Plugins machen Listen aus Inhalten; wähle danach, woher die Liste kommt.
`@nera-static/plugin-popular-content` nimmt die Seiten, die du markierst, von
überall auf der Website, in der Reihenfolge, die du ihnen gibst.
`@nera-static/plugin-simple-page-list` listet jede Seite eines Ordners, etwa
alle Beiträge unter `/posts`, ohne dass du eine davon markierst
([Einen Blog mit Nera bauen](/de/tutorials/build-a-blog.html) nutzt es).
`@nera-static/plugin-stacks` platziert Inhaltsblöcke, die keine eigenen Seiten
sind, etwa einen Newsletter-Kasten
([Wiederverwendbare Inhaltsblöcke](/de/tutorials/reusable-content-blocks.html)).
Ein Blog kann alle drei nutzen: die Ordnerliste fürs Archiv, beliebte Inhalte
für die Startseite, einen Stack für den Anmeldekasten.

## Weiter

[Einen Blog mit Nera bauen](/de/tutorials/build-a-blog.html) listet jeden
Beitrag, den neuesten zuerst, neben denen, die du hier ausgewählt hast. Um
Beiträge nach Thema zu gruppieren, statt sie auszuwählen, siehe
[Tagge deine Inhalte](/de/tutorials/tag-your-content.html).
