---
layout: pages/tutorial.pug
title: Cómo está construido este sitio web
slug: how-this-site-is-built
lang: es
description: Un caso de estudio del propio sitio de Nera, con los plugins, su orden, los plugins locales y cómo se comprueba y se despliega.
keywords: nera caso de estudio, ejemplo de sitio estático, nera website, dogfooding
tags: case-study, plugins, advanced
pagination_order: 13
createdAt: 2026-07-13
---
Todo este sitio está construido con Nera. Aquí nada recibe un trato especial: es el
mismo generador y son los mismos plugins públicos que instalarías tú. Esta es la receta
completa.

## Creado como cualquier sitio

Empezó con la CLI de Nera, que crea un sitio cuya única dependencia de Nera es
`@nera-static/nera` (que trae el motor `@nera-static/core`):

```bash
npx @nera-static/nera new nera-website
```

## Catorce plugins, cada uno haciendo una cosa

| Plugin | Tarea | Configuración |
| --- | --- | --- |
| `plugin-navigation` | Menús de cabecera y de pie con estados activos | `config/navigation.yaml` |
| `plugin-tags` | Etiquetas de los tutoriales y páginas `/tutorials/tags/*` por idioma | `config/tags.yaml` |
| `plugin-search` | Índice de búsqueda del lado del cliente y campo de búsqueda, por idioma | `config/search.yaml` |
| `plugin-page-pagination` | Anterior/siguiente en la documentación y los tutoriales | `config/page-pagination.yaml` |
| `plugin-canonical-links` | Etiquetas `<link>` canónicas para SEO | `config/canonical-links.yaml` |
| `plugin-link-attributes` | Los enlaces externos se abren en una pestaña nueva | `config/link-attributes.yaml` |
| `plugin-code-blocks` | Resaltado de sintaxis en la compilación, con botón de copiar | `config/code-blocks.yaml` |
| `plugin-page-data` | Los catálogos de [plugins](/es/plugins/index.html) y [temas](/es/themes/index.html), leídos de `data/plugins.yaml` y `data/themes.yaml` | — |
| `plugin-stacks` | La cuadrícula de funciones de la página de inicio, un archivo Markdown por función en `pages/es/stacks/home-features/` (consulta [Bloques de contenido reutilizables](/es/tutorials/reusable-content-blocks.html)) | — |
| `tutorials-list` (local) | Crea `app.tutorials` para el índice | — |
| `llms-txt` (local) | `llms.txt`, `llms-full.txt` y un `.md` por página para asistentes de IA | `config/llms-txt.yaml` |
| `skill-zip` (local) | [La skill de Nera](/es/docs/using-ai.html) como zip para claude.ai y Claude Desktop | — |
| `heading-ids` (local) | Un `id` en cada h2–h4, para poder enlazar las secciones | — |
| `table-scroll` (local) | Envuelve cada tabla Markdown en una caja `.table-scroll`, para que las tablas anchas se desplacen en el teléfono | — |

Los cinco plugins locales (`tutorials-list`, `llms-txt`, `skill-zip`,
`heading-ids` y `table-scroll`) están en `plugins/`, la carpeta que indica `folders.plugins` en `config/app.yaml`. `llms-txt` y
`skill-zip` generan archivos en lugar de datos y se los entregan a la compilación
mediante el hook `getAssets` (consulta
[Escribir tu propio plugin local](/es/tutorials/write-a-local-plugin.html)).
`skill-zip` lee la skill del `@nera-static/nera` instalado, así que la descarga
siempre coincide con la CLI con la que se compila el sitio. La mayoría de los
demás tienen su propio tutorial en esta sección, si quieres los detalles.

## El orden importa: los enlaces canónicos y la búsqueda se ejecutan al final

La búsqueda crea su índice a partir del estado final de cada página, así que
tiene que ejecutarse después de todo lo demás. Los enlaces canónicos también
deben ir después de `plugin-tags`, o las páginas de etiquetas que este genera se quedan
sin enlace canónico; y por orden alfabético `canonical-links` se ejecutaría antes
que `tags`. `config/plugin-order.yaml` así lo indica:

```yaml
plugin-order:
    - start:
          - plugin-page-data
    - end:
          - plugin-canonical-links
          - plugin-search
```

`plugin-page-data` se ejecuta primero por la razón contraria: el plugin local
`llms-txt` lee los catálogos de plugins y temas que aquel crea, y por orden
alfabético `llms-txt` se ejecutaría antes que él. Todo lo demás se ejecuta
entre ambos, por orden alfabético. Estas dos listas son los únicos lugares donde el orden
de los plugins es determinante en este sitio.

## Plantillas que son nuestras

Las vistas que traen algunos plugins se publicaron en `theme/views/vendor/` con comandos como
`npx nera-navigation`. Hoy `npx nera add <name>` ejecuta ese comando por ti, en el
mismo paso que la instalación y la copia de la configuración por defecto del
plugin. Mantenemos esas copias tal como las traen los plugins instalados y damos
estilo a sus clases BEM desde nuestro propio CSS; el marcado propio va en nuestras
propias vistas (las páginas de etiquetas se renderizan con
`theme/views/pages/tag-overview.pug`). Nada importante está oculto dentro de
`node_modules`.

## El contenido es solo Markdown

Cada página que estás leyendo es un archivo Markdown bajo `pages/` con un `layout`
en su frontmatter. La documentación es `pages/docs/*.md`; este tutorial es
`pages/tutorials/how-this-site-is-built.md`. Las carpetas se convierten en URL; no
existe ninguna configuración de rutas.

## Compilar

```bash
npm run build   # pages/ -> public/
```

## Comprobar y desplegar

Cada push a `main` y cada pull request contra esa rama ejecutan
[`.github/workflows/test.yml`](https://github.com/seebaermichi/nera-website/blob/main/.github/workflows/test.yml) en Node 22 y 24, con los mismos comandos que puedes
ejecutar en tu equipo:

```bash
npm ci
npm run lint              # nera-stan: código, CSS, Pug y estructura
npm test                  # vitest con los tests de los plugins locales y los scripts
npm run validate          # nera validate: layouts, includes, frontmatter
npm run build -- --check  # nera build --check
```

`--check` revisa el `public/` compilado en busca de enlaces rotos y de problemas de
accesibilidad, privacidad y aviso legal, e informa de lo que encuentra. Los hallazgos son
avisos, así que solo hacen fallar la ejecución cuando son de una regla que
`config/validate.yaml` eleva a error.

Después, un push a `main` ejecuta [`.github/workflows/deploy.yml`](https://github.com/seebaermichi/nera-website/blob/main/.github/workflows/deploy.yml): `npm ci`,
`npm run build`, y después `npm run build:demos` y `npm run check:demos`, que
compilan y comprueban las demos de los [temas de blog y de
negocio](/es/themes/index.html) en `/themes/blog/` y `/themes/business/` a partir
de las últimas versiones de los starters. Luego `public/` se publica en GitHub
Pages: es el sitio que estás leyendo en nera.js.org.

Eso es todo: entra Markdown, sale HTML estático, y los plugins se ocupan del resto. Si
has leído los otros tutoriales de esta sección, ya has visto cada una de las piezas por
separado; aquí están, sencillamente, todas juntas.
