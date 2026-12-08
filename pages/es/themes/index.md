---
layout: pages/themes.pug
title: Temas
slug: themes
lang: es
description: Los temas oficiales de @nera-static — cuatro temas de blog y cuatro temas de empresa, cada grupo con un contrato común, cada tema con una demo en vivo.
keywords: nera temas, nera-static, temas de generador de sitios estáticos, tema de blog, tema de empresa
page_data: themes
---

Un tema es un paquete npm con vistas y recursos que los archivos propios de tu
sitio sobrescriben uno a uno. Plain, Stack, Ansitz y Umwege están hechos para
blogs y comparten un contrato: un blog pasa de uno a otro cambiando `theme:` en
`config/app.yaml`. Cada starter de abajo crea un sitio sobre su tema con páginas
de ejemplo. `@nera-static/theme-example` es el modelo para un tema propio; el
tutorial [Usar y personalizar un tema](/es/tutorials/use-a-theme.html) muestra
cómo funcionan los temas.

Plain, Werkbank, Sprechzeit y Tresen están hechos para sitios de empresa y
comparten el contrato de `@nera-static/theme-business`, así que un sitio de
empresa pasa de uno a otro cambiando solo `theme:`. El starter de empresa crea
un sitio sobre cualquiera de los cuatro: `--variant` elige el aspecto, desde
una panadería en Plain hasta una carpintería en Werkbank, una consulta de
fisioterapia en Sprechzeit y una cafetería en Tresen. En los dos grupos, el
aspecto sencillo se llama Plain.
