---
layout: pages/themes.pug
title: Themes
slug: themes
lang: de
description: Die offiziellen @nera-static-Themes — vier Blog-Themes und vier Business-Themes, jede Gruppe mit einem gemeinsamen Vertrag, jedes mit Live-Demo.
keywords: nera themes, nera-static, Static-Site-Generator-Themes, Blog-Theme, Business-Theme
page_data: themes
---

Ein Theme ist ein npm-Paket mit Views und Assets, die die eigenen Dateien deiner
Website einzeln überschreiben. Plain, Stack, Ansitz und Umwege sind für Blogs
gemacht und teilen einen Vertrag: Ein Blog wechselt zwischen ihnen, indem du
`theme:` in `config/app.yaml` änderst. Jeder Starter unten legt eine Website auf
seinem Theme mit Beispielseiten an. `@nera-static/theme-example` ist die Vorlage
für ein eigenes Theme; das Tutorial
[Ein Theme verwenden und anpassen](/de/tutorials/use-a-theme.html) zeigt, wie
Themes funktionieren.

Plain, Werkbank, Sprechzeit und Tresen sind für Firmenwebsites gemacht und
teilen den Vertrag von `@nera-static/theme-business`, eine Firmenwebsite
wechselt also allein über `theme:` zwischen ihnen. Der Business-Starter legt
eine Website auf jedem der vier an: `--variant` wählt den Look, von der
Bäckerei auf Plain über die Tischlerei auf Werkbank und die
Physiotherapiepraxis auf Sprechzeit bis zum Café auf Tresen. In beiden
Gruppen heißt der schlichte Look Plain.
