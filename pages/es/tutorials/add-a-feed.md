---
layout: pages/tutorial.pug
title: Añadir un feed RSS o Atom
slug: add-a-feed
lang: es
description: Usa plugin-feed para escribir un feed Atom o RSS de tus entradas, uno por idioma, y enlázalo desde cada página.
keywords: nera feed, feed RSS, feed Atom, plugin-feed, feed de blog, feed de sitio estático
tags: blog, plugins
pagination_order: 15
createdAt: 2026-12-07
---
Un feed permite a los lectores seguir tu blog en un lector de feeds sin visitar
el sitio. `@nera-static/plugin-feed` lo escribe al compilar: un feed Atom por
defecto, RSS 2.0 si lo pides, un feed por idioma. Un pequeño partial lo enlaza
desde cada página, para que navegadores y lectores de feeds lo encuentren. Este
tutorial parte de un sitio creado con `nera new`; cada fragmento y cada salida
de abajo provienen de un sitio así.

## 1. Instalar

```bash
npx nera add feed
```

`nera add` instala el paquete, copia su `config/feed.yaml` por defecto en tu
sitio y publica el partial en `theme/views/vendor/plugin-feed/feed-link.pug`.
Nera detecta el plugin por sí solo en tu `package.json`. La publicación omite
una carpeta `vendor/plugin-feed/` que ya exista, así que tus cambios están a
salvo; `npx nera-feed --force` la sobrescribe con el partial del paquete tras una
actualización.

## 2. Configurar tu origen

Cada URL de un feed es absoluta, así que el plugin necesita el origen de tu
sitio. Compila justo después de instalarlo y te lo dice:

```text
⚠️ plugin-feed: no site origin, so no feed was written. Set `origin` in config/app.yaml (or `app_origin` in config/canonical-links.yaml).
```

Defínelo una vez en `config/app.yaml`:

```yaml
origin: https://example.com
```

Un sitio que ya usa `@nera-static/plugin-canonical-links` con `app_origin` en
`config/canonical-links.yaml` puede dejarlo allí: el feed lo lee cuando
`app.yaml` no tiene `origin`. [Añadir enlaces canónicos para
SEO](/es/tutorials/canonical-links-seo.html) explica ambos.

## 3. Escribir entradas que el feed recoja

Compila de nuevo y aparece el siguiente aviso:

```text
⚠️ plugin-feed: no page is a feed entry, so no feed was written. Entries are pages whose layout is one of "pages/post.pug"; set `layouts` (or `include`) in config/feed.yaml to match your posts.
```

Una entrada es una página cuyo `layout` es uno de los `layouts` de
`config/feed.yaml`, `pages/post.pug` por defecto: el layout de entrada de
`@nera-static/theme-blog` y de los demás temas de blog. Un sitio de `nera new`
no tiene esa plantilla, así que crea `theme/views/pages/post.pug`:

```pug
extends ../layouts/layout

block content
    main#main
        article !{ content }
```

Después, una entrada, `pages/posts/hello-world.md`:

```markdown
---
layout: pages/post.pug
title: Hello world
description: My first post.
date: 2026-10-01
---

# Hello world

Welcome to my new blog. Read [about me](/about.html).
```

**Dale a cada entrada un `date:`.** El feed lee la fecha de publicación de
`date`, `datePublished` o `published` y la fecha de actualización de `updated`,
`updatedAt`, `lastmod` o `dateModified` (si no, la fecha de publicación). Nunca
lee `createdAt`: Nera lo rellena con la fecha de creación del archivo cuando el
frontmatter no tiene fecha, y en un servidor de compilación de CI todos los
archivos se crean en el mismo instante. Una entrada con solo `createdAt:`
—como en [Crear un blog con Nera](/es/tutorials/build-a-blog.html)— queda
fuera:

```text
⚠️ plugin-feed: left out of the feed, because they have no valid date: /posts/second-post.html. Set `date:` in their frontmatter (e.g. `date: 2026-10-14`).
```

Escribe una fecha como `2026-10-01` o `2026-10-01T09:30:00Z`; una fecha sin
zona horaria cuenta como UTC. Cualquier otra forma se ignora con un
aviso propio:

```text
⚠️ plugin-feed: /posts/bad-date.html: ignoring date "1.10.2026", expected a date like 2026-10-01 or 2026-10-01T09:30:00Z
```

Algunas páginas con el layout de entrada no deben ir al feed. Una página queda
fuera cuando su frontmatter define `feed: false`, o cuando su valor `robots`
contiene `noindex` (sin `robots` en el frontmatter, cuenta `robots` de
`config/app.yaml`):

```markdown
---
layout: pages/post.pug
title: Draft
date: 2026-10-09
feed: false
---
```

## 4. Compilar y leer el feed

```bash
npm run build
```

`public/feed.xml` contiene ahora la entrada, la más reciente primero, con su
HTML como contenido de la entrada y cada enlace dentro convertido en absoluto:

```xml:public/feed.xml
<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
    <title>My Nera Site</title>
    <subtitle>A static site built with Nera</subtitle>
    <link rel="self" type="application/atom+xml" href="https://example.com/feed.xml"/>
    <link rel="alternate" type="text/html" href="https://example.com/index.html"/>
    <id>https://example.com/feed.xml</id>
    <updated>2026-10-01T00:00:00Z</updated>
    <author>
        <name>My Nera Site</name>
    </author>
    <entry>
        <title>Hello world</title>
        <link rel="alternate" type="text/html" href="https://example.com/posts/hello-world.html"/>
        <id>https://example.com/posts/hello-world.html</id>
        <published>2026-10-01T00:00:00Z</published>
        <updated>2026-10-01T00:00:00Z</updated>
        <summary type="text">My first post.</summary>
        <content type="html">&lt;h1&gt;Hello world&lt;/h1&gt;
&lt;p&gt;Welcome to my new blog. Read &lt;a href=&quot;https://example.com/about.html&quot;&gt;about me&lt;/a&gt;.&lt;/p&gt;
</content>
    </entry>
</feed>
```

El título y el autor son `name` de `config/app.yaml`, el subtítulo es la
traducción `app_description`. El `<updated>` del feed es la fecha de la entrada
más reciente, nunca el momento de la compilación, así que volver a compilar un sitio sin
cambios da el mismo archivo.

## 5. Configurar

`config/feed.yaml`, el archivo que copió `nera add`, contiene los valores por
defecto, así que no cambia nada hasta que lo edites. Todas las claves son
opcionales:

| Clave | Por defecto | Qué hace |
| --- | --- | --- |
| `format` | `atom` | `atom` escribe `feed.xml`, `rss` escribe `rss.xml` (RSS 2.0), `both` escribe ambos |
| `layouts` | `[pages/post.pug]` | las páginas con uno de estos layouts son entradas |
| `include` | `[]` | más páginas, por patrón de URL |
| `exclude` | `[]` | páginas que dejar fuera, por patrón de URL |
| `limit` | `20` | entradas por feed, las más recientes primero |
| `content` | `full` | `full`: el HTML de la entrada; `summary`: solo `description` (si no, `lead`) |
| `title` | `name` de `app.yaml` | una cadena, o una por idioma |
| `subtitle` | la traducción `app_description` | una cadena, o una por idioma |
| `author` | `name` de `app.yaml` | el autor del feed |

`include` y `exclude` comparan la URL de una página de principio a fin, sin
`base_path`; `*` coincide con cualquier secuencia de caracteres, `/` incluida. Por ejemplo:

```yaml:config/feed.yaml
format: both
include:
    - /notes/*
limit: 10
content: summary
title: My Blog
subtitle: Notes on building things
author: Jane Doe
```

añade al feed cada página bajo `pages/notes/`, sea cual sea su layout, y
escribe `public/rss.xml` junto a `public/feed.xml`. Así es también como entran
al feed las entradas con otro layout: las entradas de
[Crear un blog con Nera](/es/tutorials/build-a-blog.html) usan
`pages/default.pug`, así que `include: ['/posts/*']` las recoge. Una entrada en
RSS:

```xml:public/rss.xml
<item>
    <title>My second post</title>
    <link>https://example.com/posts/second-post.html</link>
    <guid isPermaLink="true">https://example.com/posts/second-post.html</guid>
    <pubDate>Thu, 08 Oct 2026 00:00:00 GMT</pubDate>
    <description>What I learned this week.</description>
</item>
```

Con `content: full`, un ítem de RSS lleva además el HTML en `<content:encoded>`.
Una clave mal escrita no hace fallar la compilación; se ignora con un
aviso:

```text
⚠️ plugin-feed: config/feed.yaml: ignoring unknown key "formats"
```

## 6. Enlazar el feed desde cada página

El feed existe, pero todavía nada apunta a él. Incluye el partial publicado en
el `<head>` de tu layout, en `theme/views/layouts/layout.pug`:

```pug
head
    meta(charset='UTF-8')
    //- … the other head lines …
    include /vendor/plugin-feed/feed-link
```

Cada página lleva entonces un enlace al feed de su propio idioma:

```html
<link rel="alternate" type="application/atom+xml" href="/feed.xml" title="My Nera Site" />
```

En un tema de blog, el include va en cambio en el *seam* vacío del tema: pon
`include /vendor/plugin-feed/feed-link` en tu propio
`theme/views/partials/feed-link.pug`, como hacen los starters de blog. El
partial lee `app.feeds`: por idioma, una lista de los feeds con `format`,
`type`, `href` (con `base_path`), la `url` absoluta y `title`. Úsala para un
enlace visible, por ejemplo en tu pie de página:

```pug
each feed in (app.feeds || {})[meta.lang || app.lang] || []
    a(href=feed.href)= feed.format === 'rss' ? 'RSS' : 'Atom feed'
```

## 7. Sitios multilingües

Los feeds nunca mezclan idiomas. El idioma de una página es su `lang` o, si no lo tiene,
el `lang` de `config/app.yaml`. El idioma del sitio recibe `/feed.xml`, y cada uno de los demás
idiomas con entradas, `/<lang>/feed.xml`. Añade una entrada en alemán,
`pages/de/posts/hallo-welt.md` con `lang: de`, y la compilación escribe
`public/de/feed.xml` junto a `public/feed.xml`. Dale a cada idioma su propio
título de feed:

```yaml:config/feed.yaml
title:
    en: My Blog
    de: Mein Blog
```

Una página en alemán enlaza entonces `/de/feed.xml`, una en inglés `/feed.xml`:

```html
<link rel="alternate" type="application/atom+xml" href="/de/feed.xml" title="Mein Blog" />
```

El feed alemán solo tiene subtítulo si `config/app.yaml` tiene una traducción
`app_description` para `de`, o si `subtitle` define uno. Un idioma sin entradas
no recibe feed, y sus páginas, ningún enlace.

Si tu sitio se sirve desde una subcarpeta, define `base_path` en
`config/app.yaml` como siempre. Con `base_path: /blog/`, cada URL del feed lo
incluye, también los enlaces dentro del contenido de las entradas
(`https://example.com/blog/about.html`), y el partial enlaza `/blog/feed.xml`.
Nera, por su parte, solo reescribe `base_path` en HTML, CSS y JSON, así que el plugin lo
escribe por ti en el XML.

## 8. Orden de los plugins

El plugin decide qué idiomas reciben un enlace antes de que la lista de páginas
sea definitiva, y escribe los feeds después. Si un plugin que se ejecuta
después de él añade o quita entradas, enlace y feed no coinciden, y la
compilación lo indica:

```text
⚠️ plugin-feed: pages link a feed for de, but it has no entries, so no feed was written. A plugin running after plugin-feed changed the posts; list plugin-feed under `end:` in config/plugin-order.yaml.
```

Los plugins se ejecutan en orden alfabético, así que pon el feed al final en
`config/plugin-order.yaml`:

```yaml:config/plugin-order.yaml
plugin-order:
    - end:
          - plugin-feed
```

Los plugins que solo añaden páginas que no son entradas, como las páginas de
resumen de etiquetas de `@nera-static/plugin-tags`, no lo necesitan.

Con esto tienes un feed completo. Como siguiente paso, un sitemap lee el mismo `origin` y
el mismo `base_path`: consulta [Añadir enlaces canónicos para
SEO](/es/tutorials/canonical-links-seo.html).
