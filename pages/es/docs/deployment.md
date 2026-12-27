---
layout: pages/docs.pug
title: Despliegue
slug: deployment
lang: es
description: Compilar el sitio y alojar la carpeta public/.
pagination_order: 6
---

# Despliegue

Nera genera una simple carpeta `public/`: despliégala en cualquier lugar que
sirva archivos estáticos.

## Compilar

```bash
npm run build
```

## Alojar el sitio

- **Netlify / Vercel**: comando de compilación `npm run build`, directorio de
  publicación `public`.
- **GitHub Pages**: compila en GitHub Actions y despliega `public/` con
  `actions/upload-pages-artifact` y `actions/deploy-pages`, como hace este sitio.
- **Cualquier alojamiento estático o CDN**: sube el contenido de `public/`.

## Invalidación de caché

Los navegadores guardan en caché hojas de estilo, scripts y fuentes, así que
tras un despliegue los visitantes pueden seguir viendo el CSS o el JS antiguos hasta
que fuercen una recarga. Activa el hash de contenido en `config/app.yaml`
(requiere `@nera-static/core` 4.11 o posterior):

```yaml
asset_hashing: true
```

En cada compilación Nera añade `?v=<hash>` a la URL de cada recurso local: hojas
de estilo, scripts, imágenes, `srcset`, el índice de búsqueda y las referencias
`url(…)` dentro del CSS, como las fuentes. El hash se calcula a partir del
contenido del archivo, así que una URL cambia exactamente cuando cambia su
archivo y, mientras no cambie, se puede seguir guardando en caché. Tus plantillas mantienen
rutas simples como `/css/main.css`; nunca añadas `?v=` a mano.

Los enlaces a páginas, las URL externas y las URL que ya llevan una cadena de consulta
no se modifican, y la función es compatible con `base_path`. Sin la clave, la salida de la
compilación no cambia.

## Antes del lanzamiento

- Define `origin` en `config/app.yaml` con tu dominio real para que las URL
  canónicas sean correctas (consulta [Añadir enlaces canónicos para SEO](/es/tutorials/canonical-links-seo.html)).
- Añade un `.neraignore` en la raíz del proyecto para dejar fuera de la
  compilación los recursos que solo son archivos de origen.

> Cada compilación reemplaza `public/` y elimina lo que no ha producido: nunca la
> edites a mano ni hagas commit de ella como si fuera código fuente.
