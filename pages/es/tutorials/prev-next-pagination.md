---
layout: pages/tutorial.pug
title: Añadir enlaces anterior/siguiente entre páginas
slug: prev-next-pagination
lang: es
description: Usa plugin-page-pagination para enlazar páginas hermanas en orden de lectura.
keywords: nera paginación, plugin-page-pagination, enlaces anterior siguiente, navegación de docs
tags: plugins, pagination
pagination_order: 5
createdAt: 2026-07-17
---
`@nera-static/plugin-page-pagination` enlaza cada página con su **hermana** anterior
y siguiente (las páginas de la misma carpeta), en un orden que tú controlas. Perfecto para
la documentación y los tutoriales de varias partes.

## 1. Instalar y publicar la plantilla

```bash
npx nera add page-pagination
```

`nera add` instala el paquete, copia su `config/page-pagination.yaml` a tu
sitio y publica la plantilla en `theme/views/vendor/plugin-page-pagination/`.
La única clave del archivo, `order_property`, tiene su valor por defecto, así
que no cambia nada hasta que lo edites.

## 2. Ordenar las páginas

Por defecto el plugin lee un número `pagination_order` de cada página:

```markdown
---
title: Getting started
pagination_order: 2
---
```

Las páginas se ordenan primero por `pagination_order`, luego por fecha y luego por
ruta, de modo que una página sin un orden explícito acaba igualmente en un lugar
estable, el mismo en cada máquina. La fecha es el `date` de la página (o `datePublished`,
`published`) y, si falta, su fecha de creación; escríbela como `2026-10-01`, porque una
fecha con otro formato se omite con un aviso.

> El orden puede empezar en `0` si quieres: el plugin trata `0` como un valor real,
> no como «ausente». Para leer otra clave, indica su nombre en `order_property`, en
> `config/page-pagination.yaml`.

## 3. Renderizar los enlaces

El plugin añade `meta.pagePagination` con `.previous` y `.next`. Incluye la
plantilla publicada dentro de una condición, para que quede oculta cuando no haya adónde ir:

```pug
if meta.pagePagination && (meta.pagePagination.previous || meta.pagePagination.next)
  include ../vendor/plugin-page-pagination/page-pagination
```

## Por qué importa «solo hermanas»

La paginación se limita a cada carpeta, así que las páginas de `pages/docs/*.md` se enlazan entre sí
y las de `pages/tutorials/*.md` entre sí: nunca se mezclan. Pon
una secuencia en su propia carpeta y funciona sin más. La documentación de este sitio usa exactamente esto.
