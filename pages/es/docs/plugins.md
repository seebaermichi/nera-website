---
layout: pages/docs.pug
title: Plugins
slug: docs-plugins
lang: es
description: Instalar plugins, el contrato de hooks, la resolución de la configuración y las plantillas.
pagination_order: 5
---

# Plugins

## Instalación

```bash
npx nera add navigation
```

`nera add` instala `@nera-static/plugin-navigation`, copia su
`config/navigation.yaml` por defecto a tu sitio si aún no tienes uno y
publica sus plantillas. Necesita `@nera-static/nera` 1.26.0 o posterior (en un
sitio más antiguo, ejecuta primero `npx nera update`); los detalles están en la
[referencia de la CLI](/es/docs/cli.html#anadir-un-plugin).

A mano se hace lo mismo por pasos: instala el paquete, copia su
`config/<name>.yaml` de `node_modules/@nera-static/plugin-<name>/config/` a tu
`config/` y ejecuta su comando de publicación si el plugin incluye plantillas:

```bash
npm install @nera-static/plugin-navigation
npx nera-navigation
```

Cualquier dependencia cuyo nombre empiece por `@nera-static/plugin-` se descubre
y se aplica automáticamente, sin ningún paso de registro. (`@nera-static/plugin-utils`
es una biblioteca auxiliar, no un plugin, y se omite.)

Un plugin para un solo sitio no necesita paquete: ponlo en
`src/plugins/<name>/index.js`, o indica otra carpeta con `folders.plugins` en
`config/app.yaml`. Consulta
[Escribir tu propio plugin local](/es/tutorials/write-a-local-plugin.html).

## El contrato de hooks

Un plugin es un módulo ESM que exporta hasta tres hooks, `getAppData`,
`getMetaData` y `getAssets` (más abajo):

```js
export function getAppData({ app, pagesData }) {
    return { ...app, myKey: 'value' }   // must return a plain object
}

export function getMetaData({ app, pagesData }) {
    return pagesData                    // must return an array
}
```

`getAppData` se ejecuta primero; `getMetaData` ve el `app` que este devolvió. Core
espera a que termine cada hook (desde core 4.3.0; las versiones antiguas sustituían
`app` en silencio por una Promise), pero **lo síncrono sigue siendo la opción
segura por defecto**: es lo que hacen los plugins publicados.

Un plugin que genera archivos (por ejemplo, imágenes generadas) exporta además
`getAssets` (core ≥ 4.13.0). Se ejecuta después de `getAppData` y `getMetaData`
de todos los plugins, ve el `app` y el `pagesData` finales y devuelve lo que hay
que copiar en `public/`:

```js
export function getAssets({ app, pagesData }) {
    return [{ from: '/abs/path/to/files', to: '_img' }]
}
```

`from` es un archivo o una carpeta con ruta absoluta, `to` una ruta dentro de
`public/`. Core los copia después de los recursos del tema y antes de los tuyos,
así que tu `theme/assets/` sigue ganando si dos nombres coinciden. Los elementos no válidos
se omiten con un aviso.

## La configuración vive en tu proyecto

Cada plugin lee `config/<name>.yaml` de **tu** sitio, no del paquete.
El YAML incluido dentro del paquete es un punto de partida documentado:
`nera add` lo copia a tu `config/` cuando no tienes ninguno, tras una
instalación manual lo copias tú, y luego lo editas. Las claves que faltan
toman valores por defecto razonables.

## Orden

`config/plugin-order.yaml` controla el orden de ejecución: los nombres bajo `start:` se ejecutan
primero, luego todo lo demás alfabéticamente, luego los nombres bajo `end:`. La búsqueda se ejecuta
la última para que indexe los datos finales de las páginas.

## Plantillas

Los plugins que incluyen vistas ofrecen un comando de publicación, que
`nera add` ejecuta por ti:

```bash
npx nera-navigation      # copies templates into theme/views/vendor/plugin-navigation/
```

Después, inclúyelas con `include` desde tus layouts. La publicación **se omite si la carpeta ya
existe**, también cuando `nera add` vuelve a ejecutarse: ejecuta el comando de
publicación con `--force` (o borra la carpeta) para incorporar las actualizaciones
de las plantillas.
