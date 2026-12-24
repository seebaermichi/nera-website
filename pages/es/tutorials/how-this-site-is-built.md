---
layout: pages/tutorial.pug
title: Cómo está construido este sitio web
slug: how-this-site-is-built
lang: es
description: Un caso de estudio del propio sitio Nera — los plugins, el orden, los plugins locales y cómo se comprueba y se despliega.
keywords: nera caso de estudio, ejemplo de sitio estático, nera website, dogfooding
tags: case-study, plugins, advanced
pagination_order: 13
createdAt: 2026-07-13
---
Todo este sitio está construido con Nera. Nada aquí es un caso especial — es el
mismo generador y los mismos plugins públicos que instalarías. Aquí está la receta
completa.

## Andamiado como cualquier sitio

Comenzó con la CLI de nera, que crea un sitio cuya única dependencia de Nera es
`@nera-static/nera` (que trae el motor `@nera-static/core`):

```bash
npx @nera-static/nera new nera-website
```

## Catorce plugins, cada uno haciendo una cosa

| Plugin | Trabajo | Configuración |
| --- | --- | --- |
| `plugin-navigation` | Menús de cabecera + pie con estados activos | `config/navigation.yaml` |
| `plugin-tags` | Etiquetas de tutoriales + páginas `/tutorials/tags/*` por idioma | `config/tags.yaml` |
| `plugin-search` | Índice de búsqueda del lado del cliente + caja, por idioma | `config/search.yaml` |
| `plugin-page-pagination` | Anterior/siguiente en docs y tutoriales | `config/page-pagination.yaml` |
| `plugin-canonical-links` | Etiquetas `<link>` canónicas para SEO | `config/canonical-links.yaml` |
| `plugin-link-attributes` | Los enlaces externos se abren en una pestaña nueva | `config/link-attributes.yaml` |
| `plugin-code-blocks` | Resaltado de sintaxis en la compilación, con botón de copiar | `config/code-blocks.yaml` |
| `plugin-page-data` | Los catálogos de [plugins](/es/plugins/index.html) y [temas](/es/themes/index.html), leídos de `data/plugins.yaml` y `data/themes.yaml` | — |
| `plugin-stacks` | La cuadrícula de funciones de la portada, un archivo Markdown por función en `pages/es/stacks/home-features/` (ver [Bloques de contenido reutilizables](/es/tutorials/reusable-content-blocks.html)) | — |
| `tutorials-list` (local) | Construye `app.tutorials` para el índice | — |
| `llms-txt` (local) | `llms.txt`, `llms-full.txt` y un `.md` por página para asistentes de IA | `config/llms-txt.yaml` |
| `skill-zip` (local) | [La skill de Nera](/es/docs/using-ai.html) como zip para claude.ai y Claude Desktop | — |
| `heading-ids` (local) | Un `id` en cada h2–h4, para poder enlazar las secciones | — |
| `table-scroll` (local) | Envuelve cada tabla Markdown en una caja `.table-scroll`, para que las tablas anchas se desplacen en el móvil | — |

Los cinco plugins locales — `tutorials-list`, `llms-txt`, `skill-zip`,
`heading-ids` y `table-scroll` — viven en `plugins/`, indicado con `folders.plugins` en `config/app.yaml`. `llms-txt` y
`skill-zip` generan archivos en lugar de datos y se los entregan a la compilación
mediante el hook `getAssets` (consulta
[Escribe tu propio plugin local](/es/tutorials/write-a-local-plugin.html)).
`skill-zip` lee la skill del `@nera-static/nera` instalado, así que la descarga
siempre coincide con la CLI con la que se compila el sitio. La mayoría de los
demás tiene su propio tutorial en esta sección, si quieres los detalles.

## El orden importa — los enlaces canónicos y la búsqueda se ejecutan al final

La búsqueda construye su índice a partir del estado final de cada página, así que
tiene que ejecutarse después de todo lo demás. Los enlaces canónicos también
deben ir después de `plugin-tags`, o las páginas de etiquetas que genera se quedan
sin enlace canónico — y por orden alfabético `canonical-links` se ejecutaría antes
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
`llms-txt` lee los catálogos de plugins y temas que construye, y por orden
alfabético `llms-txt` se ejecutaría antes. Todo lo demás se ejecuta
alfabéticamente en medio. Estas dos listas son los únicos lugares donde el orden
de los plugins es determinante en este sitio.

## Plantillas que nos pertenecen

Los plugins que incluyen vistas se publicaron en `theme/views/vendor/` con comandos como
`npx nera-navigation`. Hoy `npx nera add <name>` ejecuta ese comando por ti, en el
mismo paso que la instalación y la copia de la configuración predeterminada del
plugin. Mantenemos esas copias tal como las entregan los plugins instalados y damos
estilo a sus clases BEM desde nuestro propio CSS; el marcado propio va en nuestras
propias vistas (las páginas de etiquetas se renderizan con
`theme/views/pages/tag-overview.pug`). Nada importante está oculto dentro de
`node_modules`.

## El contenido es solo Markdown

Cada página que estás leyendo es un archivo Markdown bajo `pages/` con un `layout`
en su frontmatter. Los docs son `pages/docs/*.md`; este tutorial es
`pages/tutorials/how-this-site-is-built.md`. Las carpetas se convierten en URLs; no
existe ninguna configuración de enrutamiento.

## Compilar

```bash
npm run build   # pages/ -> public/
```

## Comprobar y desplegar

Cada push a `main` y cada pull request contra esa rama ejecutan
[`.github/workflows/test.yml`](https://github.com/seebaermichi/nera-website/blob/main/.github/workflows/test.yml) en Node 22 y 24, con los mismos comandos que puedes
ejecutar en local:

```bash
npm ci
npm run lint              # nera-stan: código, CSS, Pug y estructura
npm test                  # vitest con los tests de los plugins locales y los scripts
npm run validate          # nera validate: layouts, includes, frontmatter
npm run build -- --check  # nera build --check
```

`--check` revisa el `public/` compilado en busca de problemas de accesibilidad,
privacidad y aviso legal, e informa de lo que encuentra. Los hallazgos son
advertencias: solo hacen fallar la ejecución con una regla que
`config/validate.yaml` eleve a error.

Después, un push a `main` ejecuta [`.github/workflows/deploy.yml`](https://github.com/seebaermichi/nera-website/blob/main/.github/workflows/deploy.yml): `npm ci`,
`npm run build`, y después `npm run build:demos` y `npm run check:demos`, que
construyen y comprueban las demos de los [temas de blog y de
negocio](/es/themes/index.html) en `/themes/blog/` y `/themes/business/` a partir
de las últimas versiones de los starters. Luego `public/` se publica en GitHub
Pages — el sitio que estás leyendo en nera.js.org.

Ese es todo el stack: Markdown entra, HTML estático sale, plugins para el resto. Si
has leído los otros tutoriales de esta sección, ahora has visto cada pieza de él por
separado — esto es simplemente todas juntas.
