---
layout: pages/tutorial.pug
title: Destacar tu contenido más popular
slug: highlight-popular-content
lang: es
description: Marca páginas en su frontmatter y deja que plugin-popular-content las reúna en listas ordenadas y elegidas a mano, como «Entradas populares» o «Empieza aquí».
keywords: nera contenido popular, plugin-popular-content, entradas populares, entradas destacadas, empieza aquí, teasers en la página de inicio
tags: plugins, blog
pagination_order: 17
createdAt: 2026-12-07
---
Un recuadro «Entradas populares» o una fila «Empieza aquí» en la página de inicio es
una lista que eliges a mano. Si está escrita en una plantilla, queda desfasada en
cuanto cambias el nombre de una entrada. `@nera-static/plugin-popular-content`
le da la vuelta: marcas las propias páginas en su frontmatter, y el plugin las
reúne en listas ordenadas al compilar. Este tutorial parte de un sitio creado
con `nera new`; cada fragmento y cada salida de abajo provienen de un sitio
así.

## 1. Instalar

```bash
npx nera add popular-content
```

`nera add` instala el paquete, copia su `config/popular-content.yaml` por
defecto en tu sitio y publica dos plantillas en
`theme/views/vendor/plugin-popular-content/`. Nera detecta el plugin por sí
solo a través de tu `package.json`.

El archivo de configuración es lo que crea las listas. El plugin crea una
lista por cada elemento de `properties`, y solo esas: sin
`config/popular-content.yaml` no reúne nada y no dice nada, así que un sitio
instalado a mano (`npm install @nera-static/plugin-popular-content`) también
necesita el archivo.

## 2. Una lista

Supón que tienes algunas entradas en `pages/posts/` y quieres las más
populares en la página de inicio. Elige una clave de frontmatter, `popular`, y ponla en
las entradas que deben estar en la lista. El valor las ordena:

```markdown:pages/posts/why-static-sites.md
---
layout: pages/default.pug
title: Why static sites
description: Speed, security, simplicity.
date: 2026-09-12
popular: 3
---
```

Dale a `pages/posts/first-steps.md` un `popular: 2` y a
`pages/posts/writing-in-markdown.md` un `popular: 1`. Una entrada sin la clave
queda fuera. Después nombra la clave en `config/popular-content.yaml`,
en lugar de los elementos que trae el archivo:

```yaml:config/popular-content.yaml
properties:
    - meta_property_name: popular
      order: desc
```

`meta_property_name` es la clave de frontmatter y también el nombre de la
lista: `app.popularContent.popular`. `order: desc` pone primero el valor más
alto, así que `popular: 3` va delante; `order: asc`, el valor por defecto,
pone primero el más bajo. Todas las plantillas ven la lista, así que
renderízala donde quieras. La página de inicio de un sitio creado con `nera new` usa
`pages/default.pug`; dale un layout propio, `theme/views/pages/home.pug`:

```pug:theme/views/pages/home.pug
extends ../layouts/layout

block content
    main#main
        | !{ content }
        - var popular = (app.popularContent && app.popularContent.popular) || []
        if popular.length
            h2 Popular posts
            ul
                each item in popular
                    li
                        a(href=item.href)= item.title
```

y haz que `pages/index.md` lo use con `layout: pages/home.pug`. La protección de
la segunda línea importa: `app.popularContent` siempre existe, pero una lista
solo existe para una clave que la configuración nombra. Sin la protección,
borrar o renombrar el elemento en la configuración rompe la compilación; con
ella, simplemente desaparece el encabezado. Tras `npm run build`,
`public/index.html` lista las tres entradas, el valor más alto primero:

```html
<h2>Popular posts</h2>
<ul>
  <li><a href="/posts/why-static-sites.html">Why static sites</a></li>
  <li><a href="/posts/first-steps.html">First steps with Nera</a></li>
  <li><a href="/posts/writing-in-markdown.html">Writing in Markdown</a></li>
</ul>
```

Con `order: asc` las mismas entradas salen al revés, `popular: 1` primero.
Cada `item` es todo el frontmatter de la página más `href` y su `content`
renderizado, así que `item.description` o `item.date` también están ahí.

## 3. Dos listas

Los lectores nuevos necesitan una lista distinta de la de los habituales: no
las entradas más leídas, sino las que conviene leer primero, en orden de
lectura. Añade un segundo elemento con su propia clave y su propio orden:

```yaml:config/popular-content.yaml
properties:
    - meta_property_name: popular
      order: desc
    - meta_property_name: start_here
      order: asc
```

y marca las entradas para ella. Una entrada puede estar en las dos listas:

```markdown:pages/posts/first-steps.md
---
layout: pages/default.pug
title: First steps with Nera
description: From nera new to a live site.
date: 2026-10-01
popular: 2
start_here: 1
---
```

Con `start_here: 2` en «Writing in Markdown» y `start_here: 3` en «Why static
sites», `app.popularContent.start_here` contiene las tres entradas en orden de
lectura, el valor más bajo primero, mientras que `app.popularContent.popular`
mantiene su propio orden. Añade tantas listas como quieras; cada elemento de
`properties` es una.

## 4. Usar las plantillas publicadas

En lugar de escribir el marcado tú mismo, incluye las dos plantillas que
publicó `nera add`: `popular-content.pug`, una lista con título, descripción y
fecha, y `teaser.pug`, una cuadrícula de tarjetas. Renderizan las claves de la
configuración del paquete, `is_popular` e `is_home_teaser`; para tus propios
nombres de clave, define `popularContentKey` y `homeTeaserKey` antes del
`include`:

```pug:theme/views/pages/home.pug
extends ../layouts/layout

block content
    main#main
        | !{ content }
        - var homeTeaserKey = 'start_here'
        include /vendor/plugin-popular-content/teaser
        - var popularContentKey = 'popular'
        include /vendor/plugin-popular-content/popular-content
```

La compilación escribe las entradas de «Empieza aquí» como tarjetas y las
entradas populares como lista (abreviado, con los saltos de línea de
`public/index.html`):

```html
<section class="home-teasers">
  <h2 class="home-teasers__title">Featured Content</h2>
  <div class="home-teasers__grid">
    <article class="home-teasers__card">
      <header class="home-teasers__header">
        <h3 class="home-teasers__card-title">First steps with Nera</h3>
      </header>
      <div class="home-teasers__content">
        <p class="home-teasers__description">From nera new to a live site.</p>
      </div>
      <footer class="home-teasers__footer"><a class="home-teasers__link" href="/posts/first-steps.html">Read more</a></footer>
    </article>
    <!-- … "Writing in Markdown", "Why static sites" … -->
  </div>
</section>
<section class="popular-content">
  <h2 class="popular-content__title">Popular Content</h2>
  <ul class="popular-content__list">
    <li class="popular-content__item"><a class="popular-content__link" href="/posts/why-static-sites.html">Why static sites</a>
      <p class="popular-content__description">Speed, security, simplicity.</p><span class="popular-content__date">9/12/2026, 12:00:00 AM</span>
    </li>
    <!-- … "First steps with Nera", "Writing in Markdown" … -->
  </ul>
</section>
```

La descripción solo aparece si la página tiene una, y una lista vacía no
renderiza nada, ni siquiera el `<section>`.

**Dales estilo mediante sus clases BEM.** `.popular-content`, `__title`, `__list`,
`__item`, `__link`, `__description`, `__date`, y `.home-teasers`, `__title`,
`__grid`, `__card`, `__header`, `__card-title`, `__content`, `__description`,
`__footer`, `__link`. El plugin trata estos nombres como un contrato: solo una
versión mayor puede renombrar alguno. Por ejemplo, en
`theme/assets/css/main.css`, enlazado desde el `head` de tu layout con
`link(rel='stylesheet', href='/css/main.css')`:

```css:theme/assets/css/main.css
.home-teasers__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 1rem;
}

.home-teasers__card {
    border: 1px solid #ddd;
    border-radius: 0.5rem;
    padding: 1rem;
}

.popular-content__date {
    color: #666;
    font-size: 0.875rem;
}
```

**Para todo lo demás, edita las copias.** Las plantillas publicadas son
archivos tuyos. Los encabezados «Popular Content» y «Featured Content» están
escritos en ellas, así que cámbialos ahí. La fecha es el `createdAt` de la
página, escrito con `toLocaleString()`: su texto depende del idioma y la zona
horaria de la máquina que compila, `12.9.2026, 02:00:00` en un portátil configurado
en alemán en Berlín y `9/12/2026, 12:00:00 AM` en un runner de CI en UTC. Para obtener
el mismo texto en todas partes, sustituye las dos últimas líneas de
`popular-content.pug`:

```pug:theme/views/vendor/plugin-popular-content/popular-content.pug
if item.createdAt
    span.popular-content__date= new Date(item.createdAt).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
```

y cada máquina escribe `September 12, 2026`.

**Vuelve a publicar tras una actualización.** La publicación omite una carpeta
`vendor/plugin-popular-content/` que ya existe, así que tus cambios están a
salvo, y una actualización del plugin nunca los toca:

```text
⚠️ Templates already exist at …/theme/views/vendor/plugin-popular-content. Skipping.
    Re-run with --force to overwrite (this will discard your edits).
```

`npx nera-popular-content --force` sobrescribe los dos archivos con las
plantillas del paquete; después vuelve a hacer tus cambios.

## 5. Qué páginas cuentan

-   **Toda página que define la clave, sea cual sea el valor.**
    `popular: false` y un `popular:` vacío también cuentan: `false` se ordena
    como `0`, así que con `order: desc` acaba al final de la lista. Para sacar
    una página, quita la clave.
-   **Valores iguales: la más antigua primero.** Dos entradas con `popular: 2`
    se ordenan por su `date` (o `datePublished`, `published` y, si faltan,
    `createdAt`), la más antigua primero, en ambas direcciones; después por
    URL. Dales a las entradas un `date:`: sin él, `createdAt` es el momento de
    creación del archivo, que en una compilación de CI es el mismo para todos
    los archivos.
-   **Todos los idiomas en una lista.** Las listas no se separan por idioma:
    una entrada alemana `pages/de/posts/hallo.md` con `lang: de` y
    `popular: 5` acaba en lo más alto de la lista de la página de inicio en inglés. En
    un sitio multilingüe, filtra por el idioma de la página en tu plantilla:

    ```pug
    - var lang = meta.lang || app.lang
    - var popular = ((app.popularContent && app.popularContent.popular) || []).filter((item) => (item.lang || app.lang) === lang)
    ```

    Las plantillas del paquete no filtran, así que usa ahí tu propio marcado, o
    añade el `.filter(…)` a tu copia de la plantilla.
-   **También páginas sin layout.** Una página con la clave pero sin `layout`
    está en la lista, aunque Nera no genera ningún archivo para ella, así
    que su enlace no lleva a ninguna parte. No marques un
    [stack](/es/tutorials/reusable-content-blocks.html) ni otra página que no
    se genera para una lista cuyas páginas enlazas.
-   **Solo páginas que existen cuando se ejecuta.** Los plugins se ejecutan en
    orden alfabético, y este plugin no ve las páginas que otro añade después,
    como las páginas de etiquetas de `@nera-static/plugin-tags`. Para incluirlas,
    ejecuta este plugin en último lugar con `config/plugin-order.yaml`:

    ```yaml:config/plugin-order.yaml
    plugin-order:
        - end:
              - plugin-popular-content
    ```

## 6. ¿Contenido popular, listas de páginas o stacks?

Tres plugins crean listas de contenido; elige según de dónde salga la lista.
`@nera-static/plugin-popular-content` toma las páginas que marcas, de
cualquier parte del sitio, en el orden que les das.
`@nera-static/plugin-simple-page-list` lista todas las páginas de una carpeta,
como todas las entradas bajo `/posts`, sin marcar ninguna
([Crear un blog con Nera](/es/tutorials/build-a-blog.html) lo usa).
`@nera-static/plugin-stacks` coloca bloques de contenido que no son páginas
por sí mismos, como un recuadro de boletín
([Bloques de contenido reutilizables](/es/tutorials/reusable-content-blocks.html)).
Un blog puede usar los tres: la lista de la carpeta para la página de archivo, el contenido
popular para la página de inicio y un stack para el recuadro de suscripción.

## Siguientes pasos

[Crear un blog con Nera](/es/tutorials/build-a-blog.html) lista todas las
entradas, la más reciente primero, junto a las que elegiste aquí. Para agrupar
entradas por tema en lugar de elegirlas, consulta
[Etiquetar tu contenido](/es/tutorials/tag-your-content.html).
