---
layout: pages/tutorial.pug
title: Añadir una búsqueda del lado del cliente
slug: add-search
lang: es
description: Configura plugin-search para generar un índice y un campo de búsqueda que funciona.
keywords: nera búsqueda, búsqueda de sitio estático, búsqueda del lado del cliente
tags: plugins, search
pagination_order: 4
createdAt: 2026-07-18
---
`@nera-static/plugin-search` genera un índice JSON durante el renderizado y trae un pequeño
script de cliente: no hace falta ningún servidor.

## 1. Instalar

```bash
npx nera add search
```

`nera add` instala el paquete, copia a tu sitio su `config/search.yaml` por
defecto y publica el campo de búsqueda en `theme/views/vendor/plugin-search/`.
El script de cliente no se copia a tu sitio: cada compilación escribe el script del
plugin instalado en `public/_nera/search.js`, donde lo carga la plantilla, así
que una actualización del plugin le llega con un simple `npm update`.

A partir de ahí, la plantilla es tuya. Si vuelves a ejecutar
`npx nera add search`, o el comando propio del plugin, `npx nera-search`, la
omite si existe la carpeta `vendor/plugin-search/`, así que nunca descarta
tus cambios; pero un cambio de plantilla de una versión nueva tampoco llega
por sí solo a tu sitio. Para actualizarla tras subir de versión, ejecuta
`npx nera-search --force`, pero solo si nunca editaste la copia: la sobrescribe.
Si la editaste, compárala con la del paquete y fusiona los cambios a mano (la
sección *Template Publishing* del README del plugin explica cómo).

## 2. Configurar

`config/search.yaml`, el archivo que copió `nera add`, controla qué campos se
indexan. Sus valores son los valores por defecto, así que no cambia nada hasta que
lo edites:

```yaml
fields:
    - title
    - excerpt
    - content
    - href
strip_html: true
output_filename: search-index.json
group_by_lang: false
show_title: true
include_script: true
```

`show_title` y `group_by_lang` aparecen en los pasos 3 y 4. `include_script`
solo importa si tu sitio o tu tema carga el cliente por su cuenta, por ejemplo
a través del seam `scripts-extra` de un tema: ponlo en `false` y la
plantilla omite su etiqueta `script` para `/_nera/search.js`, y así la página no carga el
script dos veces.

`fields` sustituye la lista por defecto en lugar de ampliarla, así que conserva
`content` (el cuerpo de la página) y `href` (el enlace del resultado). Cualquier
otra clave del frontmatter sirve si tus páginas la definen: la página de inicio
que crea `nera new` tiene `description` pero no `excerpt`, así que añade
`description` si quieres indexarla; un campo que falta en una página
simplemente se omite en su entrada.

Para dejar parte de una página fuera del índice, márcala con
`data-search-ignore`: el elemento y todo su contenido se eliminan de `content`.
`@nera-static/plugin-code-blocks` (1.1.0 o posterior) marca así la barra de sus
bloques de código, de modo que los nombres de archivo y el botón de copiar no
aparecen en tus resultados. En Markdown, escribe el atributo en una etiqueta
HTML:

```html
<aside data-search-ignore>Not part of the index.</aside>
```

## 3. Añadir una página de búsqueda

El campo de búsqueda es Pug, así que va en una vista, no en el Markdown. Crea
`theme/views/pages/search.pug` sobre el layout que genera `nera new`:

```pug
extends ../layouts/layout

block content
    main
        article!= content
        include /vendor/plugin-search/search.pug
```

La barra inicial resuelve el include desde `theme/views/`. Después, haz que una
página use esa vista (una página sin `layout` no se renderiza ni se indexa):

```markdown
---
title: Buscar
layout: pages/search.pug
---

# Buscar

Busca en toda la documentación.
```

Esa página trae su propio encabezado `# Buscar`, así que desactiva el `h1` de la
plantilla en `config/search.yaml`; si no, `nera build --check` avisa con
`a11y-h1` de que hay dos. Ponlo en `false`:

```yaml
show_title: false
```

Si tu página no tiene encabezado propio, deja `show_title: true` y el `h1` de
la plantilla será el encabezado de la página.

Los textos de la plantilla pasan por `t()`: `search_title` (el encabezado, por
defecto `Search`), `search_placeholder` (por defecto `Search...`),
`search_label`, el nombre accesible del campo (por defecto `Search`), y
`search_no_results`, el mensaje que aparece en un `p.search__empty` debajo de
los resultados cuando una búsqueda no encuentra nada (por defecto `No results`).
Tradúcelos bajo `translations` en `config/app.yaml`, por ejemplo para el alemán:

```yaml
translations:
    de:
        search_title: Suche
        search_placeholder: Suchen…
        search_label: Suche
        search_no_results: Keine Treffer
```

Por último, asegúrate de que la búsqueda se ejecute en **último** lugar en
`config/plugin-order.yaml` para que indexe los datos finales de las páginas,
incluidas las que generan otros plugins:

```yaml
plugin-order:
    - end:
          - plugin-search
```

## 4. Búsqueda por idioma (opcional)

Por defecto, todas las páginas van a un único índice, así que el campo de búsqueda de una
página en alemán también devuelve resultados en inglés y en español. Pon
`group_by_lang` en `true` para que cada idioma reciba su propio índice:

```yaml
group_by_lang: true
```

Las páginas se agrupan por `meta.lang`, y el código de idioma se coloca antes de
la extensión de `output_filename`. El idioma por defecto conserva el nombre de
archivo tal cual:

```
/search-index.json       # idioma por defecto
/search-index.de.json    # solo páginas en alemán
/search-index.es.json    # solo páginas en español
```

Las páginas sin `meta.lang` van al idioma por defecto (`lang` en
`config/app.yaml`), así que nada de esto afecta a un sitio de un solo idioma.

Cada página lleva entonces `meta.searchIndexPath`, el índice de su propio idioma.
La plantilla `search.pug` publicada se lo pasa al cliente como
`data-search-index` y `/_nera/search.js` pide esa URL, de modo que tu propio marcado no
necesita cambios. Atención a un detalle: `app.searchIndexPath` sigue existiendo, pero con la
agrupación activada apunta al índice del idioma *por defecto*, así que construir el
atributo a partir de él haría que una página en alemán buscara en inglés.
`app.searchIndexPaths` contiene todos los idiomas, con el código como clave, y cada
entrada del índice lleva su `lang`.

Como la búsqueda se ejecuta en último lugar (paso 3), las páginas que generan
otros plugins también van al idioma correcto, entre ellas las páginas de
etiquetas de `plugin-tags`.

Renderiza el sitio y tendrás una búsqueda que funciona. La [página de búsqueda](/es/search.html)
de este sitio está construida con las mismas piezas, con dos diferencias: su
Markdown no tiene encabezado, así que conserva el `h1` de la plantilla, traducido
con las cuatro claves en inglés, alemán y español; y activa `group_by_lang: true`,
de modo que el campo de búsqueda solo devuelve páginas en el idioma que estás leyendo.
