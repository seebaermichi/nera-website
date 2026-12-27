---
layout: pages/tutorial.pug
title: Abrir enlaces externos en una pestaña nueva
slug: external-links-new-tab
lang: es
description: Usa plugin-link-attributes para añadir target y rel automáticamente a los enlaces salientes.
keywords: nera enlaces externos, plugin-link-attributes, target blank, noopener
tags: plugins, links
pagination_order: 6
createdAt: 2026-07-16
---
`@nera-static/plugin-link-attributes` posprocesa tu HTML renderizado y añade
atributos a los enlaces salientes, de modo que cada enlace externo se abre en una pestaña nueva, de forma segura,
sin que tengas que tocar el Markdown.

## 1. Instalar

```bash
npx nera add link-attributes
```

`nera add` instala el paquete y copia a tu sitio su `config/link-attributes.yaml`
por defecto. No hay plantilla que publicar: este plugin solo
transforma el contenido, y sus ajustes están en ese archivo.

## 2. Configurar

`config/link-attributes.yaml`, el archivo que copió `nera add`, contiene los atributos
que se añaden y un aviso para los enlaces que se abren en una pestaña nueva:

```yaml
attributes:
  - target="_blank"
  - rel="noopener noreferrer"
# Read out by screen readers at the end of every link that opens in a new tab,
# in the page's language. A language without an entry gets no hint.
new_tab_hint:
  en: "(opens in new tab)"
  de: "(öffnet in neuem Tab)"
```

Estos valores por defecto son justo lo que necesita este tutorial, así que puedes
dejar el archivo tal cual. Si vuelves a ejecutar `nera add`, tus cambios se conservan; para
recuperar los valores por defecto, copia el archivo del plugin sobre el tuyo:
`cp node_modules/@nera-static/plugin-link-attributes/config/link-attributes.yaml config/`.

Sin ese archivo, el plugin deja tus páginas sin cambios: sin archivo,
no hay pestañas nuevas.

El plugin solo modifica los enlaces cuyo `href` empieza por `http` o `www`, así que tus
enlaces internos (`/docs/...`) quedan intactos, y nunca se sobrescribe un atributo que el
enlace ya tenga. Vale la pena conservar el `rel="noopener noreferrer"`: cierra el agujero
de seguridad (*tab-nabbing*) que abre un `target="_blank"` a secas.

### Avisa de que se abre una pestaña nueva

En una pestaña nueva el botón Atrás deja de funcionar, y quien usa un lector de pantalla
quizá no note por qué. `new_tab_hint` (desde la versión 3.2.0) lo dice antes de que se siga
el enlace, como recomienda la
[técnica G201 de las WCAG](https://www.w3.org/WAI/WCAG22/Techniques/general/G201): cada
enlace externo con `target="_blank"` termina con ese texto, que no se ve, pero que los
lectores de pantalla leen en voz alta. No necesitas CSS para ello.

El aviso sigue el idioma de la página, y un idioma sin entrada no recibe ninguno. Añade una
línea por cada idioma adicional de tu sitio, por ejemplo para el español:
`es: "(se abre en una pestaña nueva)"`. Si tu archivo de configuración es anterior al aviso,
añade tú la clave completa.

Para quienes ven la página, añade una flecha en el CSS de tu sitio:

```css
a[target="_blank"]::after {
    content: '↗';
    content: '↗' / '';
    margin-inline-start: 0.2em;
}
```

El texto vacío después de `/` evita que los lectores de pantalla lean también la flecha. Los
navegadores que no conocen esta sintaxis usan la línea anterior.

## 3. El único inconveniente: los enlaces del layout

El plugin reescribe los enlaces de tu **contenido Markdown**, no los que escribes
directamente en los layouts de Pug (un botón «GitHub» en la cabecera, un enlace en el pie de página). A esos,
añádeles los mismos atributos a mano:

```pug
a.site-header__cta(href=app.repo_url, target="_blank", rel="noopener noreferrer") GitHub
```

Renderiza el sitio, y cada enlace saliente —en el contenido y en tu layout— se abre en una pestaña
nueva. Este sitio hace exactamente esto; prueba con cualquier enlace a GitHub.

El aviso tampoco llega a los enlaces del layout. Escríbelo tú en esos enlaces, como texto
visible o en un elemento que tu CSS oculte solo a la vista.
