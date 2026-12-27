---
layout: pages/tutorial.pug
title: Externe Links in einem neuen Tab öffnen
slug: external-links-new-tab
lang: de
description: Verwende plugin-link-attributes, um target und rel automatisch zu ausgehenden Links hinzuzufügen.
keywords: nera externe Links, plugin-link-attributes, target blank, noopener
tags: plugins, links
pagination_order: 6
createdAt: 2026-07-16
---
`@nera-static/plugin-link-attributes` verarbeitet dein gerendertes HTML nach und fügt
ausgehenden Links Attribute hinzu — sodass jeder externe Link sicher in einem neuen Tab öffnet,
ohne dass du das Markdown anfassen musst.

## 1. Installieren

```bash
npx nera add link-attributes
```

`nera add` installiert das Paket und kopiert seine Standardkonfiguration
`config/link-attributes.yaml` in deine Website. Es gibt kein Template zum
Veröffentlichen — dieses Plugin transformiert nur Inhalt, und seine
Einstellungen stehen in dieser Datei.

## 2. Konfigurieren

`config/link-attributes.yaml`, die Datei, die `nera add` kopiert hat, enthält die
hinzuzufügenden Attribute und einen Hinweis für Links, die in einem neuen Tab öffnen:

```yaml
attributes:
  - target="_blank"
  - rel="noopener noreferrer"
# Read out by screen readers at the end of every link that opens in a new tab,
# in the page's language. A language without an entry gets no hint.
new_tab_hint:
  en: "(opens in new tab)"
  de: "(öffnet in neuem Tab)"
```

Diese Standardwerte sind genau das, was dieses Tutorial will — du kannst die Datei
also lassen, wie sie ist. Ein erneuter Aufruf von `nera add` behält deine Änderungen;
um die Standardwerte zurückzubekommen, kopierst du die Datei des Plugins über deine:
`cp node_modules/@nera-static/plugin-link-attributes/config/link-attributes.yaml config/`.

Ohne diese Datei lässt das Plugin deine Seiten unverändert — keine Datei, keine neuen Tabs.

Das Plugin zielt nur auf Links, deren `href` mit `http` oder `www` beginnt, sodass deine
internen Links (`/docs/...`) unberührt bleiben, und ein Attribut, das ein Link schon hat,
wird nie überschrieben. Das `rel="noopener noreferrer"` ist es wert, beibehalten zu werden —
es schließt die tab-nabbing-Lücke, die ein bloßes `target="_blank"` öffnet.

### Sag, dass ein neuer Tab aufgeht

In einem neuen Tab funktioniert der Zurück-Button nicht mehr, und wer einen Screenreader
verwendet, merkt vielleicht nicht, warum. `new_tab_hint` (seit Version 3.2.0) sagt es, bevor
jemand dem Link folgt, wie es die
[WCAG-Technik G201](https://www.w3.org/WAI/WCAG22/Techniques/general/G201) empfiehlt: Jeder
externe Link mit `target="_blank"` endet mit diesem Text, der unsichtbar ist, aber von
Screenreadern vorgelesen wird. CSS brauchst du dafür nicht.

Der Hinweis richtet sich nach der Sprache der Seite, und eine Sprache ohne Eintrag bekommt
keinen. Füge für jede weitere Sprache deiner Website eine Zeile hinzu, zum Beispiel für
Spanisch: `es: "(se abre en una pestaña nueva)"`. Ist deine Konfigurationsdatei älter als der
Hinweis, trägst du den ganzen Schlüssel selbst ein.

Für alle, die die Seite sehen, ergänzt du im CSS deiner Website einen Pfeil:

```css
a[target="_blank"]::after {
    content: '↗';
    content: '↗' / '';
    margin-inline-start: 0.2em;
}
```

Der leere Text nach dem `/` verhindert, dass Screenreader auch noch den Pfeil vorlesen.
Browser, die diese Schreibweise nicht kennen, verwenden die Zeile darüber.

## 3. Der eine Haken: Layout-Links

Das Plugin schreibt Links innerhalb deines **Markdown-Inhalts** um, nicht Links, die du
direkt in Pug-Layouts schreibst (ein "GitHub"-Button im Header, ein Footer-Link). Füge dieselben
Attribute bei diesen von Hand hinzu:

```pug
a.site-header__cta(href=app.repo_url, target="_blank", rel="noopener noreferrer") GitHub
```

Rendere, und jeder ausgehende Link — im Inhalt und in deinem Layout — öffnet in einem neuen
Tab. Diese Website macht genau das; probiere einen beliebigen GitHub-Link aus.

Auch der Hinweis erreicht Layout-Links nicht. Schreibe ihn selbst in diese Links, als
sichtbaren Text oder in ein Element, das dein CSS nur optisch ausblendet.
