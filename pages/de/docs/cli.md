---
layout: pages/docs.pug
title: CLI-Referenz
slug: cli
lang: de
description: Die nera-CLI — eine Website erstellen, bauen, in der Vorschau ansehen, aktualisieren und prüfen, auch die gebaute Ausgabe.
pagination_order: 7
---

# CLI-Referenz

## Die `nera`-CLI (`@nera-static/nera`)

Ein Befehl erstellt, baut, zeigt in der Vorschau, aktualisiert und prüft eine
Website. Eine neue Website erstellst du mit:

```bash
npx @nera-static/nera new <project-name>
```

`nera new .` erstellt die Website stattdessen im aktuellen, leeren Ordner, und
`--theme <name>` startet sie mit einem Theme. `--starter <name>` startet sie
stattdessen mit einem fertigen Starter-Kit zum Anpassen (`ansitz`, `blank`,
`blog`, `business`, `portfolio`, `stack` oder `umwege`; nicht zusammen mit
`--theme`), und
`--name "<site name>"` und `--lang <code>` setzen `name` und `lang` in
`config/app.yaml`:

```bash
npx @nera-static/nera new my-blog --starter blog --name "Mein Blog" --lang de
```

`--variant <id>` wählt einen Look eines Starters, der mehrere hat, etwa
`--starter business --variant werkbank`; es braucht `--starter`.
`--no-install` lässt das `npm install` am Ende weg; führe es später selbst aus.

In einem Terminal, ohne `--starter` oder `--yes`, fragt `nera new`, was du
baust, wie die Website heißt und in welcher Sprache sie ist; mit `--yes` oder ohne
Terminal fragt es nie. Die Details stehen unten unter
[Starter-Kits](#starter-kits).

Eine erstellte Website hängt von `@nera-static/nera` ab, führe diese Befehle also
in ihr mit `npx` aus, z. B. `npx nera validate`. Der Scaffold verknüpft
außerdem `build`, `dev` und `serve` mit npm-Skripten, z. B. `npm run dev`:

| Befehl | Was er macht |
| --- | --- |
| `nera build` | `pages/` → `public/` bauen; mit `--check` danach auch das Ergebnis prüfen |
| `nera dev` | Bauen + Live-Reload-Vorschau auf `:3000` |
| `nera serve` | `public/` ausliefern, ohne neu zu bauen |
| `nera add <plugin>` | Ein offizielles Plugin hinzufügen: installieren, seine Standardkonfiguration kopieren und seine Templates veröffentlichen |
| `nera update` | Die Nera-Pakete der Website aktualisieren (`npm update`) und ihre `^`-Versionsbereiche in `package.json` auf die installierten Versionen anheben, dann `AGENTS.md` und `CLAUDE.md` anlegen oder auffrischen |
| `nera validate` | Layouts, Includes und YAML vor dem Veröffentlichen prüfen |
| `nera check` | Das gebaute `public/` auf kaputte Links und auf Probleme bei Barrierefreiheit, Datenschutz und Impressum prüfen; mit `--external` auch die Links zu anderen Websites abrufen |
| `nera publish` | Die Website auf GitHub Pages oder Netlify veröffentlichen: mit GitHub anmelden, Repository anlegen, pushen und die Live-URL ausgeben |

**Veröffentlichen mit `nera publish`.** `nera publish` bringt eine Website
aus ihrem Ordner über GitHub zu einer erreichbaren URL: Es meldet dich über die
GitHub-App „Nera Static“ an, legt das Repository an (oder verwendet das aus
`config/publish.yaml` weiter), erzeugt `.github/workflows/deploy.yml`, pusht
und verfolgt den Actions-Lauf. Der Hoster ist GitHub Pages
(`--target github-pages`, die Voreinstellung): Es schaltet Pages mit dem
Build-Typ GitHub Actions ein, setzt `base_path` in `config/app.yaml` für eine Projektseite
(`/<repo>`; keinen für ein `<user>.github.io`-Repository oder eine eigene
Domain) und gibt die Live-URL aus. `--domain <host>` setzt eine eigene Domain
in den Pages-Einstellungen, prüft ihr DNS und gibt die einzutragenden Records
aus, wenn sie fehlen oder falsch sind. Die weiteren Optionen sind
`--repo <name>` (Voreinstellung: der Ordnername), `--private` (GitHub Pages
veröffentlicht ein privates Repository nur mit einem kostenpflichtigen
GitHub-Plan), `--yes`, `--json` und `--sign-out` (entfernt die gespeicherten
Anmeldungen bei GitHub und Netlify).

**Netlify** (`--target netlify`) ist der Hoster für eine geschäftliche Website,
denn Netlifys Bedingungen erlauben kommerzielle Websites im kostenlosen Plan.
GitHub Actions baut die Website weiterhin, Netlifys eigener Build läuft nie.
`nera publish` meldet dich im Browser bei Netlify an (die Seite bietet die
Registrierung an, wenn du noch kein Konto hast), legt die Netlify-Website an
(oder verwendet die aus `config/publish.yaml` weiter), speichert
`NETLIFY_AUTH_TOKEN` und `NETLIFY_SITE_ID` als verschlüsselte
Repository-Secrets, entfernt `base_path` und gibt die Adresse
`<name>.netlify.app` aus. `--domain <host>` setzt die eigene Domain an der
Netlify-Website und prüft ihr DNS genauso: ein `A`-Record `75.2.60.5` für eine
Apex-Domain, ein `CNAME` auf `<name>.netlify.app` für eine Subdomain. Netlifys
kostenloser Plan hat 300 Credits im Monat, ein Produktions-Deploy kostet 15,
also etwa 20 Deploys im Monat; `nera publish` warnt ab 80 % dieses Budgets.
Jeder Push auf `main` deployt, also bündle deine Änderungen. Für einen anderen Hoster baust du die Website und lädst den
Inhalt von `public/` zu einem beliebigen statischen Hoster hoch, wie
[Deployment](/de/docs/deployment.html) beschreibt.

**Den Hoster wählen und wechseln.** Im Terminal, ohne `--target` und ohne
Ziel in `config/publish.yaml`, fragt `nera publish` „Is this a site for a
business?“: Ja empfiehlt Netlify, Nein (oder Enter) empfiehlt GitHub Pages,
und du kannst beides wählen. Mit `--yes`, `--json` oder ohne Terminal wird
nichts gefragt, und GitHub Pages ist der Standard. Die Wahl steht danach in
`config/publish.yaml`. `nera publish --target <anderes>` zieht die Website
später um: Es richtet den neuen Hoster ein und tauscht den Deploy-Job des
Workflows, lässt den alten Hoster aber unangetastet und zeigt, wie du die
Website dort entfernst (und die nicht mehr genutzten Netlify-Secrets). Eine
eigene Domain zeigt weiter auf den alten Hoster, bis du mit `--domain <host>`
veröffentlichst und ihre DNS-Records änderst. `--json` meldet den alten
Hoster als `movedFrom`.

### Ein Plugin hinzufügen

`nera add <plugin>` fügt der Website ein offizielles Plugin hinzu. Dafür
braucht es `@nera-static/nera` 1.26.0 oder neuer; führe auf einer älteren
Website zuerst `npx nera update` aus.

```bash
npx nera add sitemap
```

Es nimmt ein Plugin pro Aufruf, geschrieben als `<name>`, `plugin-<name>` oder
`@nera-static/plugin-<name>`, und:

1. führt `npm install @nera-static/plugin-<name>` aus;
2. kopiert die Standardkonfiguration `config/<name>.yaml` des Plugins in das
   `config/` der Website, wenn die Website keine hat. Eine vorhandene Datei
   bleibt, wie sie ist. Die Zusammenfassung sagt, was passiert ist: `copied`,
   `kept` oder `none`, wenn das Plugin keine Standardkonfiguration mitbringt;
3. führt den [Publish-Befehl](#plugin-publish-befehle) des Plugins aus, wenn
   es Templates mitliefert; der kopiert sie nach
   `theme/views/vendor/plugin-<name>/`.

Bevor npm läuft, lehnt `nera add` einen anderen Scope, eine Version
(`sitemap@1`), einen Pfad und `plugin-utils` (eine Bibliothek, kein Plugin) ab,
und ebenso einen Ordner, der keine Nera-Website ist. Führe in einer älteren,
geklonten Website zuerst `nera update --migrate` aus. Ein erneuter Aufruf für
ein Plugin, das du schon hinzugefügt hast, behält deine Konfigurationsdatei und
deine veröffentlichten Templates.

Mit `--json` gibt es ein Objekt auf stdout aus; die Ausgabe von npm und dem
Publish-Befehl geht nach stderr:

```json
{
    "ok": true,
    "plugin": "@nera-static/plugin-sitemap",
    "config": { "file": "config/sitemap.yaml", "status": "copied" },
    "templates": "none"
}
```

`status` ist `copied`, `kept` oder `none`, `templates` ist `published` oder
`none`. Ein Fehler gibt `{ "ok": false, "error": "…" }` aus.

### Starter-Kits

Ein Starter-Kit ist eine ganze Website zum Anpassen: Beispielseiten, Config,
optionale `theme/`-Overrides auf Website-Ebene, Assets und das Theme und die
Plugins, von denen es abhängt. `nera new --starter` kopiert seine `pages/`,
`config/`, `theme/`, `assets/`, `plugins/` und `.neraignore` über das
Basis-Template, ergänzt seine `dependencies` in der `package.json` der Website,
wendet `--name` und `--lang` an, installiert und gibt den Abschnitt
`## First steps` aus der README des Starters aus (nichts, wenn er keinen hat).
Danach gehören die Dateien der Website: Ein Starter hat keinen Update-Weg, das
Theme, von dem er abhängt, wird aber weiter über npm aktualisiert.

`--name "<site name>"` und `--lang <code>` setzen `name:` und `lang:` in
`config/app.yaml`, mit oder ohne Starter. Eine neue Sprache bekommt eine Kopie
des `translations:`-Eintrags der bisherigen Sprache, bereit zum Übersetzen,
sodass keine Seite einen rohen Übersetzungsschlüssel zeigt.

`--starter` nimmt:

- einen Starter-Namen: `ansitz`, `blank`, `blog`, `business`, `portfolio`,
  `stack` oder `umwege`, kurz für `@nera-static/starter-ansitz` usw.;
- einen Paketnamen: `@acme/starter-shop` oder ohne Scope `nera-starter-shop`;
- eine GitHub-URL: `https://github.com/owner/repo` (optional mit `.git`,
  `#ref`) oder `github:owner/repo#ref`;
- einen lokalen Pfad: `./my-starter`, `../my-starter` oder einen absoluten Pfad.

Pakete und GitHub-Repositories werden mit `npm pack --ignore-scripts`
heruntergeladen, es läuft also kein Skript des Starters. Ein Starter ist ein
Paket, dessen `package.json` ein Feld `nera.starter` hat
(`{ "label": "…", "description": "…" }`, dazu `variants` und `default` bei
einem Starter mit mehreren Looks, siehe unten); alles andere wird abgelehnt,
bevor irgendetwas geschrieben wird. Ein Starter, der in seiner `config/app.yaml`
`theme:` setzt, lässt die Starter-Templates des Scaffolds weg, wie `--theme`.

Führst du `nera new my-site` in einem Terminal aus, fragt es stattdessen:

```text
What are you building?
  1) Empty — the base template, no starter
  2) …
Choose 1–2 [1]:
Site name [My Nera Site]:
Language [en]:
```

Die Liste kommt aus der npm-Registry (Pakete mit dem Keyword `nera-starter`,
offizielle `@nera-static/`-Pakete zuerst) oder aus einer kurzen Liste, die
die CLI mitbringt, wenn die Registry nicht erreichbar ist. Enter übernimmt den
Standardwert. Jede Frage hat ein Flag (`--starter`, `--name`, `--lang`); mit
`--yes` oder ohne Terminal (Skripte, CI, KI-Agenten) wird nichts gefragt, und
`nera new` erstellt das Basis-Template.

`--starter blog` stellt in einem Terminal eine Frage, nämlich welcher Blog:

```text
Which blog?
  1) Blog (blog)
  2) Blog for developers (stack)
  3) Photo blog (ansitz)
  4) Travel blog (umwege)
Choose 1–4 [1]:
```

Enter nimmt den schlichten Blog, `@nera-static/starter-blog`; eine Nummer oder
ein Name wählt einen anderen. Mit `--yes` oder ohne Terminal ist
`--starter blog` ohne Nachfrage der schlichte Blog. `--starter stack`, `ansitz`
oder `umwege` wählt direkt einen der anderen drei.

Ein Starter kann mehrere Looks mitbringen, seine **Varianten**
(`nera.starter.variants` in seiner `package.json`): gemeinsame Beispielseiten
und für jeden Look sein eigenes Theme, seine Config und seine Bilder.
`nera new` kopiert die gemeinsamen Dateien, dann die des gewählten Looks
darüber, ergänzt die gemeinsamen Abhängigkeiten und die des gewählten Looks
(das Theme eines anderen Looks bleibt draußen) und gibt die eigenen
`## First steps` des Looks aus, wenn er welche hat, sonst die des Starters.
`--variant <id>` wählt den Look:

```bash
npx @nera-static/nera new shop --starter business --variant werkbank
```

In einem Terminal ohne `--yes` oder `--variant` fragt `nera new` nach dem
Download des Starters (in der vollen Auswahl nach Name und Sprache der
Website):

```text
Which look?
  1) Plain — Shops and studios (plain)
  2) Werkbank — Trades (werkbank)
  3) Sprechzeit — Practices and consultancies (sprechzeit)
  4) Tresen — Cafés and restaurants (tresen)
Choose 1–4 [1]:
```

Der Standard-Look des Starters steht zuerst, und Enter nimmt ihn; eine Nummer
oder eine ID wählt einen anderen, und Strg-C erstellt nichts. Mit `--yes`
oder ohne Terminal gilt der Standard-Look, und es wird nichts gefragt.
`--variant` braucht `--starter`. Eine ID, die der Starter nicht deklariert,
scheitert mit den IDs, die er hat
(`Choose one of: plain, werkbank, sprechzeit, tresen.`), und ein Starter ohne
Varianten lehnt `--variant` ab; beides scheitert, bevor irgendetwas
geschrieben wird.

Die offiziellen Starter:

| Starter | Was du bekommst | Demo |
| --- | --- | --- |
| `ansitz` | Ein Fotoblog auf `@nera-static/theme-ansitz` mit Fotografien, einer Serie, Tags, einem Archiv, Suche, einem Atom-Feed und einer Sitemap | [Ansitz](/themes/blog/ansitz/) |
| `blank` | Ein barrierefreies Layout, kein Theme | — |
| `blog` | Ein Blog auf `@nera-static/theme-blog` 2.x mit einer Serie, Tags, einem Archiv nach Jahren, Suche, einem Atom-Feed und einer Sitemap | [Plain](/themes/blog/plain/) |
| `business` | Eine Website für ein kleines Unternehmen mit Leistungen, Öffnungszeiten und einem Kontaktformular, in vier Looks: `plain` (der Standard, `@nera-static/theme-business`) für Läden und Studios, `werkbank` (`@nera-static/theme-werkbank`) für Handwerksbetriebe, `sprechzeit` (`@nera-static/theme-sprechzeit`) für Praxen und Beratungen, `tresen` (`@nera-static/theme-tresen`) für Cafés und Restaurants | — |
| `portfolio` | Ein Designer-Portfolio auf `@nera-static/theme-business` mit Projekten in Bildergalerien, einer Über-mich-Seite und einem Kontaktformular | — |
| `stack` | Ein Blog für Entwickler auf `@nera-static/theme-stack` mit zwei Serien, hervorgehobenem Code, Tags, einem Archiv, Suche, einem Atom-Feed und einer Sitemap | [Stack](/themes/blog/stack/) |
| `umwege` | Ein Reiseblog auf `@nera-static/theme-umwege` mit Reisedaten, Orten, einer Serie, Fotografien, Tags, einem Archiv, Suche, einem Atom-Feed und einer Sitemap | [Umwege](/themes/blog/umwege/) |

Die [Themes-Seite](/de/themes/index.html) zeigt jedes Theme dieser Starter,
mit Screenshot, seinen Startern und einem Link zu seiner README.

### Die gebaute Website prüfen

`nera validate` liest deine Quellen. `nera check` liest, was der Build erzeugt
hat — die Seite, die Besucher bekommen, mit Layout, Navigation, Footer,
Skripten, Stylesheets und Schriften — und sucht dort nach Problemen, die ein
Parser finden kann:

```bash
nera build --check   # bauen, dann prüfen — der eine Befehl für CI
nera check           # ein vorhandenes public/ prüfen, ohne neu zu bauen
nera check --external   # auch die Links zu anderen Websites abrufen
```

Führe zuerst `nera build` aus; ohne `public/` bricht `nera check` mit „run
`nera build` first“ ab. Ein Problem in einem Template wird einmal gemeldet, mit
der Zahl der Seiten, auf denen es auftritt.

Jeder Befund ist standardmäßig eine **Warnung**, der Befehl endet also mit
`0`. Mit `1` endet er nur, wenn eine Regel anschlägt, die du auf `error`
hochgestuft hast — so wird daraus eine Schranke in der CI.

**Das sind Hinweise, keine Rechtsberatung.** Ein sauberer Lauf ist kein
Nachweis von Konformität: Automatische Tests finden nur einen Teil der
Barrierefreiheitsprobleme (etwa ein Drittel der WCAG-Verstöße). Farbkontrast,
sichtbarer Fokus und die Frage, ob ein Gesetz für deine Website überhaupt gilt,
werden nicht geprüft. Jeder Bericht endet mit diesem Hinweis.

| Regel | Standard | Grundlage |
| --- | --- | --- |
| `a11y-html-lang` | Warnung | WCAG 3.1.1 |
| `a11y-title` | Warnung | WCAG 2.4.2 |
| `a11y-h1` | Warnung | WCAG 1.3.1 |
| `a11y-heading-skip` | Warnung | WCAG 1.3.1 |
| `a11y-img-alt` | Warnung | WCAG 1.1.1 |
| `a11y-form-label` | Warnung | WCAG 1.3.1, 4.1.2 |
| `a11y-link-name` | Warnung | WCAG 2.4.4, 4.1.2 |
| `a11y-main` | Warnung | WCAG 1.3.1 |
| `a11y-skip-link` | Warnung | WCAG 2.4.1 |
| `a11y-nav-name` | Warnung | WCAG 1.3.1 |
| `a11y-duplicate-id` | Warnung | WCAG 4.1.2 |
| `a11y-viewport-zoom` | Warnung | WCAG 1.4.4 |
| `a11y-link-lang` | aus (opt-in) | WCAG 3.1.2 |
| `a11y-target-blank` | aus (opt-in) | WCAG 3.2.5 (AAA) |
| `a11y-reduced-motion` | aus (opt-in) | WCAG 2.3.3 (AAA) |
| `privacy-third-party` | Warnung | Art. 6 DSGVO |
| `privacy-consent-leak` | Warnung | § 25 TDDDG |
| `privacy-insecure` | Warnung | Art. 32 DSGVO |
| `privacy-storage` | aus (opt-in) | § 25 TDDDG |
| `legal-imprint-link` | Warnung | § 5 DDG |
| `legal-privacy-link` | Warnung | Art. 13 DSGVO |
| `legal-outdated-law` | Warnung | DDG, TDDDG, MStV |
| `link-broken` | Warnung | — |
| `link-anchor` | Warnung | — |
| `link-image` | Warnung | — |
| `link-language` | Warnung | — |

Die Prüfungen konfigurierst du in `config/validate.yaml` (optional — ohne die
Datei gelten die Standards oben):

```yaml
rules:
  a11y-img-alt: error         # hochstufen: die Prüfung schlägt fehl
  a11y-target-blank: warning  # eine Opt-in-Regel einschalten
  a11y-skip-link: off         # abschalten
legal:
  imprint:                    # je Sprache die Seite, auf die jede Seite verlinkt
    de: /de/impressum.html
    en: /en/imprint.html
  privacy:
    de: /de/datenschutz.html
    en: /en/privacy.html
privacy:
  allowed_hosts:              # Drittanbieter-Hosts, die du berücksichtigt hast
    - cdn.example.org
links:
  allowed_paths:              # Pfade, die dein Host nach dem Build ergänzt
    - /demo
```

Um eine Regel auf einer einzelnen Seite stummzuschalten, trage sie im
Frontmatter der Seite ein: `validate_ignore: [a11y-h1]`.

Um eine Regel für ganze Dateien oder Ordner stummzuschalten, liste sie unter
`ignore` auf. Das wirkt auch bei `nera validate` — etwa für `layout-missing`
bei Inhaltsbausteinen, die eine andere Seite einbindet, oder bei Entwürfen, die
absichtlich kein `layout` haben:

```yaml
ignore:
  layout-missing:
    - pages/*/references      # ein Ordner umfasst alles darunter
    - pages/de/blog/drafts    # * steht für einen Ordnernamen
```

Die Pfade sind relativ zum Wurzelordner der Website. Das braucht
`@nera-static/validate` 1.3.0, das `npm update` in eine bestehende Website holt.

**Links innerhalb deiner Website.** Die `link-*`-Regeln brauchen kein Netzwerk.
`link-broken` findet einen Link auf eine Seite oder Datei, die nicht in `public/`
liegt, `link-anchor` eine `#id`, die es auf der Zielseite nicht gibt, und
`link-image` ein fehlendes Bild. Auf einer mehrsprachigen Website findet
`link-language` einen Link von einer Seite auf eine Seite in einer anderen
Sprache; ein Link mit `hreflang`, wie in der Sprachumschaltung, kündigt den
Wechsel an und wird nicht gemeldet. Ergänzt dein Host nach dem Build noch Seiten,
etwa Weiterleitungen, trage ihre Pfade unter `links.allowed_paths` ein; jeder
umfasst alles darunter.

**Links zu anderen Websites.** `nera check --external` ruft jeden externen Link
einmal ab und gibt einen zweiten Bericht aus. *Broken* heißt: Der Server
antwortet mit 404 oder 410, oder den Host gibt es nicht. *Not confirmed* heißt:
Etwas anderes ging schief, etwa ein 403 oder eine Zeitüberschreitung. Viele
Websites lehnen automatische Abrufe ab; öffne solche Links also im Browser, bevor
du sie änderst. Dieser Bericht ändert den Exit-Code nie. Mit `--json` steht er im
Feld `external`. Ohne die Option wird nichts abgerufen. Beides braucht
`@nera-static/nera` 1.39.0.

**Dein eigener Host.** Um deine Ressourcen von denen Dritter zu unterscheiden,
liest `privacy-third-party` `origin` aus `config/app.yaml`, sonst `app_origin`
aus `config/canonical-links.yaml` (mit und ohne `www.`). Ist beides nicht
gesetzt, gelten nur relative URLs als deine eigenen.

**Ressourcen hinter einer Einwilligung.** Ein Skript oder eine Einbettung im
Markup von `@nera-static/plugin-consent` (`type="text/plain"` mit `data-src`,
oder `data-consent-src` statt `src`) lädt beim Seitenaufruf nichts, also meldet
`privacy-third-party` es nicht. Ein Element mit `data-consent`, das trotzdem
lädt, meldet `privacy-consent-leak`. Das Tutorial
[Einen Consent-Banner einbauen — oder keinen](/de/tutorials/consent-banner.html)
zeigt beides.

**Links zu Impressum und Datenschutz nur auf Deutsch und Englisch.** Ohne
`legal`-Konfiguration werden die Links an ihrem Text erkannt — *Impressum*,
*Imprint*, *Legal notice*, *Datenschutz*, *Privacy*, *Data protection* — und
nur auf deutschen und englischen Seiten. Für jede andere Sprache nennst du die
Seiten unter `legal.imprint.<lang>` und `legal.privacy.<lang>`.

Die vollständigen Regelbeschreibungen stehen in der
[README von `@nera-static/validate`](https://github.com/seebaermichi/nera-validate#checking-the-built-output).

### Anweisungen für KI-Assistenten

Jede neu angelegte Website enthält eine `AGENTS.md` – die Datei, die Codex,
Cursor, Copilot und andere Assistenten zuerst lesen – und eine `CLAUDE.md` mit
der einzigen Zeile `@AGENTS.md`, damit Claude Code denselben Text lädt.
`AGENTS.md` endet mit einem Abschnitt **Notes for this site** für deine eigenen
Anweisungen, unterhalb der Markierungszeile `<!-- nera:site-notes … -->`. Lass
diese Zeile stehen: Der Teil darüber gehört Nera, der Teil darunter dir.

Ab `@nera-static/nera` 1.7.0 hält `nera update` beide Dateien aktuell, ohne
zusätzliche Option. Nach dem Aktualisieren der Pakete (und nach
`nera update --migrate`)

- legt es `AGENTS.md` und `CLAUDE.md` an, wenn sie fehlen, sodass auch eine
  ältere Website sie bekommt;
- ersetzt es nur den Teil von `AGENTS.md` oberhalb der Markierungszeile durch
  den Text aus dem installierten `@nera-static/nera`; die Markierungszeile und
  deine Notizen darunter bleiben genau, wie sie sind;
- lässt es eine `AGENTS.md` ohne Markierungszeile unverändert und gibt einen
  Hinweis aus – kopiere die Markierungszeile aus der Vorlage direkt über deine
  eigenen Notizen, um mitzumachen;
- fasst es eine vorhandene `CLAUDE.md` nie an.

Eine Datei wird nur geschrieben, wenn sich ihr Inhalt ändert; ein erneutes
`nera update` ändert also nichts.

### Eine ältere (geklonte) Website migrieren

Vor der CLI erstellte Websites waren Git-Klone, die die Engine unter `src/`
mitführten. Führe in einer solchen Website `nera update --migrate` aus — das fügt
die Abhängigkeit `@nera-static/nera` hinzu, schreibt die Skripte um, entfernt die
mitgeführte `src/`-Engine und installiert, während deine `pages/`, `config/` und
`theme/` unangetastet bleiben.

## Plugin-Publish-Befehle

Jedes Template-ausliefernde Plugin stellt ein Bin bereit, das sein Pug nach
`theme/views/vendor/plugin-<name>/` kopiert. `nera add` führt es für dich aus.
Führe es selbst aus nach einem einfachen `npm install` oder um
Template-Updates einzuspielen: Das Veröffentlichen überspringt einen Ordner,
der schon existiert, und `--force` überschreibt ihn, wobei deine Änderungen an
den veröffentlichten Kopien verloren gehen. `nera add` hat kein `--force`.

```bash
npx nera-navigation
npx nera-tags
npx nera-search --force   # overwrite existing published templates
```
