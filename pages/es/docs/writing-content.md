---
layout: pages/docs.pug
title: Escribir contenido
slug: writing-content
lang: es
description: Archivos Markdown, frontmatter y los valores meta derivados.
pagination_order: 4
---

# Escribir contenido

## Un archivo de contenido

Cada página es un archivo Markdown en `pages/` con un bloque de frontmatter YAML:

```markdown
---
layout: pages/default.pug
title: About
description: What this page is about.
---

# About

Your content goes here.
```

## Quién escribe el título

`title` es un dato, no parte de la salida. Que llegue a la página depende del layout, así que
compruébalo antes de repetirlo en el cuerpo:

- Si el propio layout renderiza `meta.title`, **omite el encabezado en el Markdown**:
  escribir además `# About` pone el título dos veces en la página.
- Si no lo hace, el encabezado `#` del cuerpo es el único título de la página,
  como en el ejemplo anterior.

En este sitio `pages/default.pug` y `pages/docs.pug` no renderizan título, por eso
esas páginas empiezan con un encabezado. Los layouts de los tutoriales, del índice de
tutoriales, de los plugins y del resumen de etiquetas sí lo renderizan, así que su
Markdown empieza directamente con el texto.

## El frontmatter son datos

Todo lo que hay en el frontmatter llega a `meta`. Úsalo para títulos, descripciones, etiquetas,
orden y cualquier otra cosa que un layout o un plugin deba leer.

> Los tipos de YAML se conservan: los números siguen siendo números, los booleanos siguen siendo booleanos. Comprueba con
> `meta.x != null`, no con `if (meta.x)`, para que un `0` o un `false` legítimos no se pierdan.

## Valores meta derivados

Nera añade estos automáticamente:

| Clave | Significado |
| --- | --- |
| `meta.href` | Ruta URL del archivo HTML generado |
| `meta.dirname` | Carpeta en la que está la página |
| `meta.filename` | Nombre del archivo de origen |
| `meta.createdAt` | `createdAt` o `date` del frontmatter; si faltan, la fecha de creación del archivo |

Pon `createdAt` (o `date`) en el frontmatter de todo lo que se ordene por
fecha, como las entradas de un blog. Un checkout nuevo en CI da a todos los
archivos la misma fecha de creación, así que sin ese valor el orden se pierde en
el servidor de compilación.

## Las carpetas se convierten en URL

`pages/docs/getting-started.md` → `/docs/getting-started.html`. Anidar carpetas
anida las URL, sin necesidad de configurar rutas.
