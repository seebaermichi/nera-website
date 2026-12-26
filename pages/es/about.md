---
layout: pages/default.pug
title: Acerca de
slug: about
lang: es
description: Qué es Nera, su filosofía y cómo participar.
keywords: acerca de nera, filosofía del generador de sitios estáticos
---

# Acerca de Nera

Nera es un generador de sitios estáticos de código abierto con una superficie
deliberadamente pequeña. Todo el pipeline (cargar, renderizar, aplicar plugins,
escribir) cabe en un puñado de archivos que puedes leer de una sentada.

## Filosofía

- **Transparencia en lugar de magia.** Sin convenciones ocultas; una página se
  renderiza porque su frontmatter así lo indica.
- **Componible en lugar de monolítico.** Las funciones viven en pequeños paquetes
  `@nera-static/plugin-*` que tú decides añadir.
- **Tuyo de verdad.** Las plantillas se publican en tu proyecto para que puedas
  darles estilo y editarlas directamente.

## Participar

Nera y sus plugins se desarrollan de forma abierta en
[GitHub](https://github.com/seebaermichi/nera). Los issues, las ideas y los pull
requests son bienvenidos. Consulta el catálogo de plugins en la página
[Plugins](/es/plugins/index.html).

## Este sitio

Este sitio también está construido con Nera, con `plugin-navigation`,
`plugin-tags`, `plugin-search`, `plugin-page-pagination` y
`plugin-canonical-links`, más un pequeño plugin local para la lista de
tutoriales. Su código fuente está en
[GitHub](https://github.com/seebaermichi/nera-website).
