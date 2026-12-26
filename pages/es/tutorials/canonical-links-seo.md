---
layout: pages/tutorial.pug
title: Añadir enlaces canónicos para SEO
slug: canonical-links-seo
lang: es
description: Usa plugin-canonical-links para emitir etiquetas link canónicas y de idioma alternativo correctas, también en sitios servidos desde una subcarpeta y en páginas generadas.
keywords: nera seo, plugin-canonical-links, url canónica, hreflang, enlaces alternativos, base_path
tags: plugins, seo
pagination_order: 7
createdAt: 2026-07-15
---
Los buscadores quieren una única URL canónica por página y, en un sitio
multilingüe, quieren saber qué páginas son traducciones unas de otras.
`@nera-static/plugin-canonical-links` emite la etiqueta `<link rel="canonical">` en
cada página y etiquetas alternativas `hreflang` entre traducciones. Si están mal,
nada se rompe a la vista: la página se renderiza con normalidad y el error solo
aparece semanas después en una consola de búsqueda. Así que comprueba la salida,
como hace este tutorial en cada paso.

## 1. Instalar y publicar la plantilla

```bash
npx nera add canonical-links
```

`nera add` instala el paquete, copia a tu sitio su `config/canonical-links.yaml`
por defecto y publica `index.pug` y sus `partials/` en
`theme/views/vendor/plugin-canonical-links/`. Si esa carpeta ya existe, no copia
ninguna plantilla, así que tus cambios están a salvo; tras una actualización,
`npx nera-canonical-links --force` los sobrescribe con las plantillas del paquete.

## 2. Configurar tu origen

Las URL canónicas son absolutas, así que el plugin necesita el origen de tu sitio.
Defínelo una vez en `config/app.yaml`:

```yaml
origin: https://example.com
```

Es toda la configuración que necesita un sitio de un solo idioma: **el
`config/canonical-links.yaml` que copió `nera add` puede quedarse tal cual**. Sus
tres claves tienen sus valores por defecto: `page_identifier: slug`, un `app_origin`
vacío y `available_languages: []`. `app_origin` se usa como respaldo cuando
`app.yaml` no tiene `origin`; si ambos están definidos, gana `origin` de `app.yaml`.
En ambos casos se elimina la barra final. Un archivo copiado antes de
plugin-canonical-links 2.2.4 definía `app_origin: https://example.com` y
`available_languages` como ejemplos activos: borra esas dos claves o ponles tus
propios valores.

Sin ningún origen, el plugin no emite enlaces canónicos ni alternativos e imprime
un solo aviso durante la compilación:

```text
⚠️ plugin-canonical-links: no origin configured, so no canonical links were generated. Set `origin` in config/app.yaml, or `app_origin` in config/canonical-links.yaml.
```

`@nera-static/plugin-feed` lee el mismo origen (`origin` y, si falta, `app_origin`),
así que un solo ajuste sirve para ambos: consulta
[Añadir un feed RSS o Atom](/es/tutorials/add-a-feed.html).
`@nera-static/plugin-structured-data` también lo lee, para las URL absolutas
de su JSON-LD: consulta
[Datos estructurados para buscadores](/es/tutorials/structured-data.html).

Si tu sitio se sirve desde una subcarpeta, `base_path` de `config/app.yaml` también
forma parte de la URL. Las URL canónicas y alternativas se construyen como origen +
ruta base + ruta de la página:

```yaml
origin: https://example.com
base_path: /docs/
```

```html
<link href="https://example.com/docs/getting-started.html" rel="canonical" />
```

Sin `base_path`, la salida no cambia. Las versiones anteriores a 2.2.3 omitían la
ruta base y enviaban a los buscadores a una URL que no existe. Desde 2.3.0
la ruta de la página lleva codificación porcentual, así que `pages/über uns.md` recibe
`https://example.com/%C3%BCber%20uns.html`, la misma URL que en el sitemap.

## 3. Emitir las etiquetas

El plugin define `meta.canonicalLink` en cada página. Incluye la plantilla
publicada en el `<head>` de tu layout:

```pug
head
  include /vendor/plugin-canonical-links/index
```

La barra inicial hace que la ruta sea absoluta desde la raíz: se resuelve contra
`theme/views/`, esté donde esté el archivo que la incluye. La forma relativa
`include ../vendor/plugin-canonical-links/index` hace lo mismo, pero solo desde un
layout en `theme/views/layouts/`; úsala con Nera core 4.1–4.2, donde la forma
absoluta aún no está disponible. Un `include vendor/…` sin más (sin barra, sin
`../`) busca en `theme/views/layouts/vendor/` y hace fallar la compilación.

Compila y mira el código fuente de `pages/getting-started.md`; verás:

```html
<link href="https://example.com/getting-started.html" rel="canonical" />
```

## 4. Enlazar traducciones con hreflang

Los enlaces de idioma alternativo necesitan tres cosas. Primero, pon en
`available_languages` de `config/canonical-links.yaml` tus idiomas:

```yaml
page_identifier: slug
available_languages:
    - en
    - de
```

`page_identifier` indica la clave del frontmatter que marca dos páginas como
traducciones una de otra; `slug` es el valor por defecto, y el archivo copiado ya
lo define. Segundo, cada página tiene un idioma: su propio `lang` o, si no, el `lang`
del sitio en `config/app.yaml`. Tercero, las traducciones comparten
un `slug` idéntico:

```markdown
---
title: Getting started
slug: getting-started
lang: en
---
```

```markdown
---
title: Erste Schritte
slug: getting-started
lang: de
---
```

Con la página en inglés en `pages/getting-started.md` y la alemana en
`pages/de/getting-started.md`, la compilación da a la página en inglés:

```html
<link href="https://example.com/getting-started.html" rel="canonical" />
<link href="https://example.com/de/getting-started.html" hreflang="de" rel="alternate" />
```

y a la página alemana:

```html
<link href="https://example.com/de/getting-started.html" rel="canonical" />
<link href="https://example.com/getting-started.html" hreflang="en" rel="alternate" />
```

Cada página apunta a sus traducciones, no a sí misma. Y todo esto falla en
silencio:

- Sin `available_languages` obtienes solo enlaces canónicos, y
  `meta.alternateLinks` es un array vacío.
- Una página sin `lang` cuenta como el `lang` del sitio; en un sitio sin `lang`
  recibe su enlace canónico, pero ningún enlace alternativo.
- Una traducción sin `layout` nunca se renderiza, así que ningún enlace alternativo apunta a ella.
- Una página sin `slug` nunca se empareja con ninguna otra.

Si escribes tu propia plantilla en lugar de la publicada, lee
`meta.alternateLinks` (una lista de `{ href, hreflang, rel }`) y ten en cuenta que
ambas claves faltan cuando no hay ningún origen configurado.

## 5. Cubrir las páginas de otros plugins

Algunos plugins crean páginas mientras se ejecutan: `@nera-static/plugin-tags`
genera así sus páginas de resumen de etiquetas (consulta
[Etiquetar tu contenido](/es/tutorials/tag-your-content.html)). Los plugins se
ejecutan en orden alfabético, y `plugin-canonical-links` va antes que
`plugin-tags`, así que esas páginas de etiquetas se crean cuando ya ha terminado y **no reciben
enlace canónico**. Muévelo al final en `config/plugin-order.yaml` (Nera core 4.2.0
o posterior):

```yaml
plugin-order:
    - end:
          - plugin-canonical-links
```

Ahora cada página de etiqueta lleva uno:

```html
<link href="https://example.com/tags/seo.html" rel="canonical" />
```

Las páginas generadas no tienen `slug`, así que reciben un enlace canónico y ningún
enlace alternativo.

El plugin de sitemap, [`@nera-static/plugin-sitemap`](https://www.npmjs.com/package/@nera-static/plugin-sitemap),
lee el mismo origen (`origin` de `app.yaml` y, si falta, `app_origin`) y el mismo
`base_path`, así que las URL de tu sitemap y tus enlaces canónicos coinciden (en
un sitio con `base_path`, a partir de plugin-canonical-links 2.2.3). Añádelo de la
misma manera:

```bash
npx nera add sitemap
```

Este sitio también usa el plugin, configurado como describe este tutorial:
`origin: https://nera.js.org` en `config/app.yaml`, el include absoluto desde la
raíz en su layout y `plugin-canonical-links` bajo `end:` en
`config/plugin-order.yaml`. Su `config/canonical-links.yaml` enumera `en`, `de` y
`es` como idiomas, así que cada página con `slug` apunta a sus dos traducciones, y las
páginas en inglés y en alemán llevan un enlace alternativo `hreflang="es"`. Mira el código
fuente de esta página para ver el resultado.
