---
layout: pages/docs.pug
title: Temas y starters
slug: style-guide-themes-and-starters
lang: es
description: La anatomía de un tema y de un starter de Nera. Un único theme.css, tokens de diseño, seams, el objeto helper neraTheme, los prefijos de las propiedades personalizadas, las fuentes web, el sitio de fixture y lo que copia un starter.
pagination_order: 3
---

# Temas y starters

Un tema es el aspecto de un sitio, publicado como paquete npm cuyos archivos
un sitio sobrescribe uno a uno. Un starter es un sitio de ejemplo completo
que `nera new --starter <name>` copia una sola vez. Ambos siguen una misma
estructura: quien conoce un tema oficial se orienta en todos los demás, y un
tema nuevo empieza con esta página y con `node scripts/new-repo.js theme
<name>` (o `starter <name>`) en el repo del generador, y no con la copia de
un hermano.

Cómo instala y sobrescribe un sitio un tema está en los
[conceptos básicos](/es/docs/core-concepts.html); cómo usa un sitio un
starter, en la [referencia de la CLI](/es/docs/cli.html).

## Archivos de un tema

```text
nera-theme-<name>/
├── views/
│   ├── layouts/layout.pug    # el armazón: bloques head, header, main, footer, scripts
│   ├── pages/                # una vista por tipo de página: default.pug, home.pug, post.pug, …
│   └── partials/
│       ├── helpers.pug       # las funciones del contrato y el objeto neraTheme
│       ├── tokens.pug        # los tokens de config/theme.yaml como propiedades personalizadas --theme-*
│       ├── head.pug  header.pug  footer.pug  scripts.pug  lang-switch.pug  …
│       └── <seam>.pug        # vacío o un valor por defecto sin plugin; un sitio lo sobrescribe
├── assets/
│   ├── css/theme.css         # la única hoja de estilos
│   └── fonts/<name>/         # solo con fuentes web: archivos woff2 y sus textos de licencia
├── config/theme.yaml         # cada clave que lee el tema, con su valor por defecto
├── test/
│   ├── site/                 # el sitio de fixture que compilan los tests, en dos idiomas
│   ├── helpers/  global-setup.js
│   └── <section>.test.js     # un archivo por sección del contrato del tema
├── README.md  CHANGELOG.md  LICENSE  package.json  package-lock.json
├── eslint.config.js  vitest.config.js  .editorconfig  .gitignore
├── .husky/                   # pre-commit: npm run lint, pre-push: npm run lint && npx vitest run
└── .github/                  # workflows/test.yml, workflows/publish.yml, dependabot.yml, FUNDING.yml
```

- **Una sola hoja de estilos, `assets/css/theme.css`.** Sin cadena de
  `@import` y sin paso de compilación: el archivo que enlaza un sitio es el archivo
  del repositorio.
- **Un script que necesita un plugin viene de ese plugin**, nunca de una
  copia en el tema (consulta «Archivos de un starter» más abajo).
- `package.json` lista `views`, `assets`, `config` y `CHANGELOG.md` en
  `files`, lleva `nera.generator` con el mínimo de core
  (`{ "generator": ">=4.15.0" }`), lista los plugins a los que da estilo como
  `peerDependencies` opcionales y tiene las palabras clave `nera` y
  `nera-theme`.

## Tokens de diseño

Un sitio cambia los colores, las fuentes y los tamaños de un tema en su
propio `config/theme.yaml`, sin tocar el CSS:

```yaml
# config/theme.yaml
tokens:
    color:
        bg: '#f4f5f7'
        accent: '#d02408'
        accent_text: '#ffffff'
    font:
        body: "'Inter', system-ui, sans-serif"
    size:
        measure: '46rem'
```

`partials/tokens.pug` convierte cada token en una propiedad personalizada
llamada `--theme-<group>-<name>`, con `_` escrito como `-`:
`tokens.color.accent_text` pasa a ser `--theme-color-accent-text`. Las
escribe en un único `<style>` en línea y descarta cada valor que pudiera
salirse de la regla (`<`, `>`, `{`, `}`, `;`). El `config/theme.yaml` del
propio tema contiene cada clave con su valor por defecto, y `theme.css`
repite ese valor como valor de respaldo de cada `var()`.

## Propiedades personalizadas

Cada propiedad personalizada de CSS (*custom property*) de un tema o de un
plugin lleva un prefijo que dice a quién pertenece:

| prefijo | pertenece a | ejemplo |
|---|---|---|
| `--theme-*` | los tokens públicos de `config/theme.yaml`; un sitio puede fijarlos | `--theme-color-accent` |
| `--<theme>-*` | los alias internos de un tema, con el nombre del tema | `--stack-bg` |
| `--nera-<plugin>-*` | los estilos por defecto de un plugin | `--nera-code-bg` |

**Ninguna propiedad personalizada sin prefijo** en un tema o en un plugin. Un nombre
corto como `--bg`, `--text` o `--accent` choca con el CSS propio de un
sitio. Un tema que quiere nombres internos cortos crea los alias de los
tokens una vez, bajo su propio prefijo, y a partir de ahí usa los alias:

```css
:root {
    --stack-bg: var(--theme-color-bg, #f4f5f7);
    --stack-accent: var(--theme-color-accent, #d02408);
}

body {
    background: var(--stack-bg);
}
```

Renombrar una propiedad personalizada que un sitio puede haber fijado es un
cambio que rompe la compatibilidad y necesita una versión mayor.

## Seams

Un seam es un partial que el tema trae vacío, o con un valor por defecto
que no necesita ningún plugin. Un sitio lo rellena poniendo un archivo con la
misma ruta en su propio `theme/views/`. Los seams habituales son `head-extra`,
`scripts-extra`, `footer-extra` y `nav-main`; los temas de blog añaden seams
como `post-media`, `post-tags`, `post-pagination` y `tag-cloud`.

- **Un tema no lee datos de plugins.** No mira en `app.tags`, `meta.images`
  ni en ninguna otra clave que escriba un plugin, y no analiza el `content`
  de una página. La salida de un plugin llega a una página solo a través de
  un seam que rellena el sitio, así que una forma nueva de los datos de un
  plugin nunca puede romper un tema.
- Una sobrescritura de seam empieza con un comentario de una línea que dice
  qué rellena: `//- Seam override: plugin-navigation's list form …`.
- El README del tema lista cada seam con el lugar donde se renderiza, lo
  que hay en su ámbito y la sobrescritura típica, lista para copiar.

## El objeto helper: `neraTheme`

`partials/helpers.pug` contiene dos cosas:

- **Las funciones del contrato**, que cada vista del tema y el layout propio
  de un sitio pueden llamar: en los temas de blog y de negocio
  `pageLang(page)`, `sameLang(page)`, `homeHref(lang)`,
  `formatDate(value, lang)`, `isoDate(value)` y `hrefFor(value, lang)`.
  Están documentadas en el README y forman parte del contrato.
- **Un objeto para los helpers internos del tema, llamado `neraTheme`** en
  cada tema, nunca con el nombre del tema. Los partials compartidos
  (`tokens.pug`, `lang-switch.pug`, `head.pug`) se leen entonces igual en
  cada tema, y una comprobación puede mantenerlos idénticos.

```pug
//- partials/tokens.pug
if neraTheme.tokenRule()
    style!= neraTheme.tokenRule()
```

`neraTheme` sigue siendo interno: un sitio llama a las funciones del
contrato, no al objeto. Un tema que renombra su objeto helper a `neraTheme`
lo indica igualmente en su CHANGELOG, porque se rompe un sitio que copió un
partial que usa el nombre antiguo.

## Fuentes web

- Un tema con fuentes web **las sirve él mismo**: archivos woff2 en
  `assets/fonts/<theme>/`, junto al texto de licencia de cada familia
  (`OFL-<family>.txt`). Ninguna petición a un CDN de fuentes, así que un
  sitio con el tema no hace ninguna petición a terceros.
- Las reglas `@font-face` van al principio de `theme.css`, bajo un
  comentario que nombra la licencia y el paquete de origen con su versión,
  por ejemplo `From @fontsource-variable/inter 5.3.0`.
- Cada `font-family` termina en una pila de fuentes del sistema, para que el
  texto aparezca antes de que cargue la fuente (`font-display: swap`).
- Un tema sin fuentes web usa solo pilas de fuentes del sistema.

## Tests de un tema

Un tema se prueba compilando un sitio con él, no con tests unitarios de
sus plantillas:

- `test/site/` es un sitio de fixture completo en dos idiomas que usa el
  tema del repositorio (`theme: ../..`) y cada plugin al que el tema da
  estilo.
- `test/global-setup.js` compila cada variante del sitio de fixture una vez,
  con la CLI `nera` instalada, y los archivos de test leen la salida.
- Un archivo de test por sección del contrato del tema: `build`,
  `contract`, `contrast`, `override`, `pages`, `package`, `plugin-classes`,
  `tokens`, `validate`, etc.
- El sitio de fixture pasa `nera validate` y `nera build --check` con cada
  regla en `error`; una regla que el tema incumple a propósito (enlaces
  externos en una pestaña nueva) está desactivada en el
  `config/validate.yaml` del sitio de fixture, con un comentario que dice por
  qué, y se nombra en el README.
- Las suites compartidas de los temas se trasladan a `@nera-static/test-utils`
  (próximamente), de modo que un tema pasa sus opciones en lugar de copiar
  las suites.

## Archivos de un starter

```text
nera-starter-<name>/
├── pages/                    # las páginas de ejemplo, listas para editar
├── config/                   # app.yaml, theme.yaml y la configuración de cada plugin
├── theme/                    # los archivos propios del sitio de ejemplo: sobrescrituras de seams, vistas vendor, imágenes
├── assets/  plugins/  .neraignore   # solo cuando el sitio de ejemplo los necesita
├── variants/<id>/            # solo en un starter con varios looks: los archivos propios de cada look
├── test/
│   ├── package.test.js       # el paquete: nombre, files, nera.starter, dependencias
│   └── scaffold.test.js      # nera new --starter sobre este repositorio, luego una compilación limpia
├── README.md  CHANGELOG.md  LICENSE  package.json  package-lock.json
├── eslint.config.js  .editorconfig  .gitignore  .husky/  .github/
```

- **`nera new` copia solo `pages/`, `config/`, `theme/`, `assets/`,
  `plugins/` y `.neraignore`.** Todo lo demás del repositorio, los tests
  incluidos, se queda fuera. La CLI fusiona las `dependencies` del starter
  en el `package.json` del sitio nuevo.
- `package.json` lleva `nera.starter` con un `label` y una `description`,
  que `nera new` muestra cuando ofrece los starters:

  ```json
  "nera": {
      "starter": {
          "label": "Blog for developers",
          "description": "A ready-to-edit Nera blog for developers on @nera-static/theme-stack: …"
      }
  }
  ```

- Los plugins y el tema son `dependencies`. `@nera-static/nera` es solo una
  devDependency: la CLI nunca la fusiona, así que el sitio nuevo conserva la
  versión con la que se creó.
- `files` lista las carpetas copiadas y `CHANGELOG.md`, y deja fuera lo que
  escribe una compilación, como `!theme/assets/search-index*.json`.
- **Un starter con contenido de ejemplo incluye `config/cms.yaml`**, el esquema
  de edición para Nera Pro: una etiqueta por tipo de página, y etiquetas,
  textos de ayuda y tipos para sus campos. En un starter con varios looks,
  cada look trae el suyo, en `variants/<id>/config/`. Nera ignora el archivo,
  así que una compilación es igual con él y sin él; `nera validate` lo comprueba.
  Todas las claves están en
  [la referencia de cms.yaml](/es/docs/cms-yaml.html).
- **Un starter con varios looks los declara como variantes del starter.**
  Los archivos que comparten todos los looks quedan en la raíz; cada look
  guarda los suyos en `variants/<id>/`, el look por defecto incluido, y
  `files` lista `variants`:

  ```text
  nera-starter-business/
  ├── pages/  config/  theme/   # compartidos por todos los looks
  └── variants/
      ├── plain/                # el look por defecto: sus propios config/, pages/, theme/
      ├── werkbank/
      ├── sprechzeit/
      └── tresen/
  ```

  `nera new` copia primero las entradas comunes y luego, encima, las mismas
  entradas (`pages/`, `config/`, `theme/`, `assets/`, `plugins/`,
  `.neraignore`) del `variants/<id>/` elegido, archivo por archivo; nada más
  de `variants/` se copia. Por eso el `config/app.yaml` de una variante
  sustituye entero al de la raíz, así que lleva todas las claves, `theme:`
  incluida. Los looks se declaran en `nera.starter.variants`, con un
  `default` (se muestran dos de los cuatro del starter business):

  ```json
  "nera": {
      "starter": {
          "label": "Business",
          "description": "A ready-to-edit Nera site for a small business in four looks: …",
          "default": "plain",
          "variants": [
              {
                  "id": "plain",
                  "label": "Plain",
                  "description": "Shops and studios",
                  "dependencies": ["@nera-static/theme-business"]
              },
              {
                  "id": "werkbank",
                  "label": "Werkbank",
                  "description": "Trades",
                  "dependencies": ["@nera-static/theme-werkbank"]
              }
          ]
      }
  }
  ```

  Un `id` son letras minúsculas, dígitos y guiones, sin empezar por guion, y
  es lo que acepta `--variant`; `label` es obligatorio y `description`
  opcional, y ambos aparecen en la pregunta «Which look?»; `default` nombra
  el look que `nera new` toma sin elección. Las `dependencies` de una
  variante son **nombres** de paquete: los rangos viven solo en las
  `dependencies` de primer nivel, que contienen los paquetes de todos los
  looks. Un sitio nuevo recibe las comunes (las que ninguna variante
  nombra) más las del look elegido, así que el tema de otro look se queda
  fuera. `nera new` rechaza una declaración no válida (sin `default`, uno
  desconocido, un id repetido, un nombre que falta en `dependencies`) antes
  de escribir nada.
- **Un starter no copia ningún script de plugin.** Un script como el de la
  búsqueda o el del formulario de contacto viene de su plugin mediante
  `getAssets`, servido en `public/_nera/<plugin>.js`, y el layout lo enlaza
  ahí. Una copia en `theme/assets/js/` habría que renovarla a mano en cada
  versión del plugin, y nada detectaría cuándo diverge.
- Las vistas vendor en `theme/views/vendor/plugin-<name>/` son las
  plantillas publicadas de la versión instalada del plugin, sin cambios. Un
  cambio deliberado va en una sobrescritura de seam, no en la copia vendor.
- Un sitio recién creado con el starter pasa `nera validate` y
  `nera build --check` sin ningún hallazgo. `scaffold.test.js` lo demuestra.

## README de un starter

Las secciones van en este orden:

```markdown
# @nera-static/starter-example
[![Test](…)](…)
[![npm version](…)](…)

A ready-to-edit … for the Nera static site generator, on @nera-static/theme-…

## Usage                     npx @nera-static/nera new my-site --starter example
## What you get              the pages, the plugins, what the sample shows
## <extra sections>          optional, e.g. picture credits or texts for --lang de
## Requirements              the CLI, core and Node floors
## License
## First steps               always last
```

**`## First steps` es siempre la última sección.** `nera new` la muestra
después de crear el sitio, desde su encabezado hasta el siguiente
encabezado `#` o `##`, con sus subsecciones `###`; como última sección es
también donde termina el README, con el mismo texto que el nuevo
propietario acaba de ver. Es una lista numerada corta de lo que el nuevo
propietario debe cambiar primero: el `origin` del sitio, las páginas legales,
el autor.

Una variante del starter puede traer su propia sección `## First steps` en
`variants/<id>/README.md` (solo se lee esa sección, y el archivo no se copia
al sitio); `nera new` la muestra entonces en lugar de la del starter. Sin
ella, se muestra la sección del README del starter para cada look.

## Versiones

Los temas y los starters siguen las reglas de versiones de la
[página de plugins](/es/docs/style-guide/plugins.html#changelog), con estos
añadidos:

- **Mayor** en un tema: un seam, una función del contrato, un token o una
  clase pública renombrados o eliminados; un cambio de significado de una
  clave de `config/theme.yaml`; un mínimo de core más alto.
- Un starter no tiene vía de actualización: un sitio creado a partir de él
  es dueño de sus archivos, así que una versión del starter solo cambia lo
  que reciben los sitios nuevos.
