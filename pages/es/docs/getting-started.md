---
layout: pages/docs.pug
title: Primeros pasos
slug: getting-started
lang: es
description: Crea un sitio Nera nuevo con la CLI de nera y compílalo.
pagination_order: 2
---

# Primeros pasos

## Requisitos

- **Node.js 22.12 o posterior**
- npm 10.9 o posterior (incluido con Node.js 22.12)

## Crear un sitio

`nera new` crea un sitio nuevo cuya única dependencia de Nera es
`@nera-static/nera`, que trae consigo el motor `@nera-static/core`, sin clonar
ningún repositorio y sin copiar código fuente en tu proyecto:

```bash
npx @nera-static/nera new my-site
cd my-site
npm run dev
```

`npm run dev` renderiza el sitio y arranca una vista previa con recarga automática en
`http://localhost:3000`. ¿Ya estás en la carpeta en la que debe estar el sitio?
`npx @nera-static/nera new .` lo crea en la carpeta actual, que debe estar vacía.

¿Prefieres empezar con un sitio listo para editar? `--starter <name>` lo crea a
partir de un starter kit como `blog` o `business`; consulta
[Starter kits](/es/docs/cli.html#starter-kits).

## Compilar para producción

```bash
npm run build
```

Esto vuelve a generar `public/` y elimina lo que la compilación no ha producido.
Despliega esa carpeta en cualquier alojamiento estático.

## Actualizar más adelante

```bash
npx nera update
```

`nera update` actualiza los paquetes de Nera del sitio con `npm update` y renueva
la parte de `AGENTS.md` que pertenece a Nera, sin tocar tus carpetas `pages/`,
`config/` y `theme/`. Desde `@nera-static/nera` 1.15.0 también sube los rangos `^`
de esos paquetes en `package.json` (y `package-lock.json`) a las versiones que ha
instalado, de modo que `^1.0.0` pasa a ser, por ejemplo, `^1.15.0`; nunca salta a la
siguiente versión mayor. Cómo usa un asistente de IA el archivo `AGENTS.md` se explica en
[Usar Nera con IA](/es/docs/using-ai.html).
