---
layout: pages/tutorial.pug
title: Datos estructurados para buscadores
slug: structured-data
lang: es
description: Usa plugin-structured-data para poner JSON-LD de schema.org en cada página, para tu negocio, tus entradas de blog, eventos y migas de pan, y compruébalo antes de desplegar.
keywords: nera datos estructurados, schema.org, json-ld, plugin-structured-data, resultados enriquecidos, seo local, blogposting
tags: seo, plugins
pagination_order: 16
createdAt: 2026-12-07
---
Los datos estructurados cuentan a los buscadores y a los asistentes de IA, en
un vocabulario fijo, de qué trata una página: quién está detrás del sitio, dónde está
el negocio y cuándo abre, cuándo se publicó una entrada, cuándo empieza un
evento. `@nera-static/plugin-structured-data` los escribe al compilar como un
bloque JSON-LD de [schema.org](https://schema.org) en el `<head>` de cada
página. Para tus visitantes nada cambia en la página. Este tutorial parte de un
sitio creado con `nera new`; cada fragmento y cada salida de abajo provienen
de un sitio así.

## 1. Instalar

```bash
npx nera add structured-data
```

`nera add` instala el paquete, copia su `config/structured-data.yaml` por
defecto, comentado, en tu sitio y publica la vista en
`theme/views/vendor/plugin-structured-data/index.pug`. Nera detecta el plugin
por sí solo en tu `package.json`.

## 2. Configurar tu origen

Cada URL de los datos estructurados es absoluta, así que el plugin necesita el
origen de tu sitio. Si compilas justo después de instalarlo, te lo dice:

```text
⚠️ plugin-structured-data: no site origin, so no structured data was emitted. Set `origin` in config/app.yaml (or `app_origin` in config/canonical-links.yaml).
```

Configúralo una vez en `config/app.yaml`:

```yaml
origin: https://example.com
```

Un sitio que ya usa `@nera-static/plugin-canonical-links` con `app_origin` en
`config/canonical-links.yaml` puede dejarlo ahí: el plugin lo lee cuando
`app.yaml` no tiene `origin`. [Añadir enlaces canónicos para
SEO](/es/tutorials/canonical-links-seo.html) explica ambos. Si tu sitio se
sirve desde una subcarpeta, `base_path` de `config/app.yaml` forma parte de
cada URL y de cada id.

## 3. Incluirlo en el `<head>`

El plugin calcula los datos, la vista publicada los imprime. Incluye la vista
en el `<head>` de tu layout, en `theme/views/layouts/layout.pug`:

```pug
head
    meta(charset='UTF-8')
    //- … the other head lines …
    include /vendor/plugin-structured-data/index
```

La barra inicial se resuelve contra `theme/views/`, esté donde esté el archivo
que la incluye. Compila de nuevo, y cada página lleva un bloque como este:

```html:public/index.html
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [{
      "@id": "https://example.com/#entity",
      "@type": "Organization",
      "name": "My Nera Site",
      "url": "https://example.com/"
    }, {
      "@id": "https://example.com/#website",
      "@type": "WebSite",
      "inLanguage": "en",
      "name": "My Nera Site",
      "publisher": {
        "@id": "https://example.com/#entity"
      },
      "url": "https://example.com/"
    }]
  }
</script>
```

Dos nodos, en cada página: la entidad del sitio (quién está detrás) y el
`WebSite`. Ambos toman el `name` de `config/app.yaml` hasta que indiques otra
cosa. Los nodos se refieren entre sí por su `@id`, que nunca cambia, así que
`publisher` siempre se resuelve.

### Con un tema o un starter

Cada tema de Nera termina su `<head>` con un seam vacío,
`partials/head-extra.pug`. En lugar de en un layout, pon el include en tu
propio `theme/views/partials/head-extra.pug`:

```pug:theme/views/partials/head-extra.pug
include /vendor/plugin-structured-data/index
```

Tu archivo sustituye el partial entero del tema, así que si ya incluyes otras
vistas ahí, como los enlaces canónicos, consérvalas y añade la línea. Los
starters `business`, `portfolio`, `blog`, `stack`, `ansitz` y `umwege` traen el
plugin configurado así, con un `config/structured-data.yaml` de marcadores de
posición: sustitúyelos por tus propios datos (sección 5) antes de desplegar.

## 4. Orden de los plugins

El plugin da datos estructurados a las páginas que existen cuando se ejecuta.
Los plugins se ejecutan en orden alfabético, así que un plugin que añade
páginas y va detrás llega demasiado tarde. Añade `@nera-static/plugin-tags`
(`npx nera add tags`) y etiqueta una entrada, y sus páginas de etiqueta
`public/tags/<tag>.html` no tienen JSON-LD en absoluto. Pon el plugin al
final, en `config/plugin-order.yaml`:

```yaml:config/plugin-order.yaml
plugin-order:
    - end:
          - plugin-structured-data
```

Con la siguiente compilación, las páginas de etiqueta también llevan la
entidad y el `WebSite`. Si `end:` ya enumera plugins, como
`plugin-canonical-links` o `plugin-feed`, añádelo a la misma lista; el orden
entre ellos no importa. Ejecutarse al final también le permite leer la imagen
Open Graph que `@nera-static/plugin-images` crea para una entrada.

## 5. Describir quién está detrás del sitio

`config/structured-data.yaml` describe la entidad del sitio. `type` es
cualquier tipo de schema.org: `Organization` (el valor por defecto) para una
empresa o un club, `LocalBusiness` o uno de sus subtipos
(`ProfessionalService`, `Restaurant`, `Dentist`, …) para un negocio con un
lugar que los clientes pueden visitar o al que pueden llamar, y `Person` para
un sitio personal. Un estudio de diseño web en Berlín:

```yaml:config/structured-data.yaml
entity:
    type: ProfessionalService
    name: Example Studio
    logo: /img/logo.png
    image: /img/office.jpg
    description: Web design in Berlin.
    email: hello@example.com
    telephone: '+49 30 1234567'
    address:
        streetAddress: Example Street 1
        postalCode: '10115'
        addressLocality: Berlin
        addressCountry: DE
    opening_hours: Mo-Fr 09:00-17:00
    same_as:
        - https://github.com/example
    properties:
        priceRange: €€

website:
    name: Example Studio
```

Todas las claves son opcionales. Sin `name`, la entidad toma el `name` de
`config/app.yaml`. Una ruta como `/img/logo.png` se hace absoluta con tu
origen. `address` acepta los nombres de propiedad de schema.org, o una línea de
texto. `opening_hours` usa la notación de schema.org: los días
`Mo Tu We Th Fr Sa Su` como rango (`Mo-Fr`) o lista (`Mo,We,Fr`), luego las
horas (`09:00-12:00,13:00-17:00`); también vale una lista de valores así.
`same_as` enumera tus perfiles en otros sitios, y `properties` se copia tal cual
en el nodo, para todo lo que las demás claves no cubren, aquí `priceRange`. Pon
un número de teléfono entre comillas, o YAML puede leerlo como número. La
entidad generada:

```json:public/index.html
"@id": "https://example.com/#entity",
"@type": "ProfessionalService",
"address": {
  "@type": "PostalAddress",
  "addressCountry": "DE",
  "addressLocality": "Berlin",
  "postalCode": "10115",
  "streetAddress": "Example Street 1"
},
"description": "Web design in Berlin.",
"email": "hello@example.com",
"image": "https://example.com/img/office.jpg",
"logo": "https://example.com/img/logo.png",
"name": "Example Studio",
"openingHoursSpecification": [{
  "@type": "OpeningHoursSpecification",
  "closes": "17:00:00",
  "dayOfWeek": ["https://schema.org/Monday", "https://schema.org/Tuesday", "https://schema.org/Wednesday", "https://schema.org/Thursday", "https://schema.org/Friday"],
  "opens": "09:00:00"
}],
"priceRange": "€€",
"sameAs": ["https://github.com/example"],
"telephone": "+49 30 1234567",
"url": "https://example.com/"
```

Para un `LocalBusiness`, la Prueba de resultados enriquecidos de Google pide
una `image` y un `priceRange`; sin ellos muestra avisos, que no impiden
el resultado enriquecido. Una clave mal escrita no hace fallar la compilación;
genera un aviso y se ignora:

```text
⚠️ plugin-structured-data: config/structured-data.yaml: ignoring unknown key entity."nmae"
```

## 6. Entradas de blog

Una página se convierte en entrada cuando su frontmatter define `is_blog_<lang>`
como `true`: `is_blog_en` en una página en inglés, `is_blog_de` en una en alemán.
Marca una entrada, `pages/posts/hello-world.md`:

```markdown
---
layout: pages/default.pug
title: Hello world
description: My first post.
is_blog_en: true
date: 2026-10-01
updated: 2026-10-08T09:30:00+02:00
image: /img/hello.jpg
---

# Hello world

Welcome to my new blog.
```

La página recibe un tercer nodo, un `BlogPosting`:

```json:public/posts/hello-world.html
"@id": "https://example.com/posts/hello-world.html#page",
"@type": "BlogPosting",
"author": {
  "@id": "https://example.com/#entity"
},
"dateModified": "2026-10-08T07:30:00Z",
"datePublished": "2026-10-01T00:00:00Z",
"description": "My first post.",
"headline": "Hello world",
"image": "https://example.com/img/hello.jpg",
"inLanguage": "en",
"mainEntityOfPage": "https://example.com/posts/hello-world.html",
"publisher": {
  "@id": "https://example.com/#entity"
},
"url": "https://example.com/posts/hello-world.html"
```

Las fechas se escriben en UTC con hora, porque la Prueba de resultados
enriquecidos de Google señala una fecha sin zona horaria: un día sin hora pasa a ser
la medianoche UTC, y `09:30:00+02:00` pasa a ser `07:30:00Z`, el mismo instante.
Una hora sin desfase cuenta como UTC. `datePublished` sale de `date`,
`datePublished` o `published`, `dateModified` de `updated`, `updatedAt`,
`lastmod` o `dateModified`; si no, es igual a `datePublished`.

**Dale a cada entrada un `date:`.** El plugin nunca lee `createdAt`: Nera lo
rellena con el momento de creación del archivo cuando el frontmatter no lo
tiene, y en un servidor de compilación de CI todos los archivos se crean en
el momento de la compilación. Una entrada con solo `createdAt:`, como en
[Crear un blog con Nera](/es/tutorials/build-a-blog.html), recibe un
`BlogPosting` sin ninguna fecha, y la compilación no dice nada. Un valor que no
es una fecha genera un aviso y se omite:

```text
⚠️ plugin-structured-data: /posts/bad-date.html: ignoring date "1.10.2026", expected a date like 2026-10-01 or 2026-10-01T09:30:00Z
```

¿Tus entradas ya llevan otra marca? Ponla como `key`, como hace el starter de
blog con `is_post`; `{lang}` en la clave representa el idioma de la página.
`type` elige otro tipo de artículo:

```yaml:config/structured-data.yaml
articles:
    key: is_post
    type: Article
```

## 7. Eventos

Una página que anuncia un evento recibe un nodo `Event` cuando su frontmatter
tiene un mapa `event:` con al menos un `startDate`. `pages/events/meetup.md`:

```markdown
---
layout: pages/default.pug
title: Nera meetup
description: An evening about static sites.
event:
    startDate: '2026-12-03T19:00:00+01:00'
    endDate: '2026-12-03T22:00:00+01:00'
    location:
        name: Example Hall
        address:
            streetAddress: Example Street 1
            postalCode: '10115'
            addressLocality: Berlin
            addressCountry: DE
    eventStatus: https://schema.org/EventScheduled
---
```

```json:public/events/meetup.html
"@id": "https://example.com/events/meetup.html#event",
"@type": "Event",
"description": "An evening about static sites.",
"endDate": "2026-12-03T22:00:00+01:00",
"eventStatus": "https://schema.org/EventScheduled",
"inLanguage": "en",
"location": {
  "@type": "Place",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "DE",
    "addressLocality": "Berlin",
    "postalCode": "10115",
    "streetAddress": "Example Street 1"
  },
  "name": "Example Hall"
},
"name": "Nera meetup",
"organizer": {
  "@id": "https://example.com/#entity"
},
"startDate": "2026-12-03T19:00:00+01:00",
"url": "https://example.com/events/meetup.html"
```

A diferencia de las fechas de una entrada, las de un evento se escriben tal
como las escribiste: la hora de inicio es la hora local del lugar. Pon una fecha con
hora entre comillas, como arriba; sin ellas, YAML la convierte en un instante,
que se escribe en UTC sin tu desfase. `name` y `description` salen de la
página salvo que el mapa los defina, y cualquier otra clave, como
`eventStatus` u `offers`, se copia tal cual. Para un resultado enriquecido,
Google exige un `name`, un `startDate` y una `location` con una `address`
postal.

## 8. Migas de pan

Las migas de pan muestran a los buscadores dónde está una página dentro de tu
sitio. Actívalas en `config/structured-data.yaml`:

```yaml:config/structured-data.yaml
breadcrumbs: true
```

El recorrido es la página de índice de cada carpeta por encima de la página, de
arriba abajo, y luego la página misma, cada una nombrada por su `title`. Con un
`pages/posts/index.md` titulado «Blog», la entrada recibe:

```json:public/posts/hello-world.html
"@id": "https://example.com/posts/hello-world.html#breadcrumbs",
"@type": "BreadcrumbList",
"itemListElement": [{
  "@type": "ListItem",
  "item": "https://example.com/index.html",
  "name": "Home",
  "position": 1
}, {
  "@type": "ListItem",
  "item": "https://example.com/posts/index.html",
  "name": "Blog",
  "position": 2
}, {
  "@type": "ListItem",
  "item": "https://example.com/posts/hello-world.html",
  "name": "Hello world",
  "position": 3
}]
```

Una carpeta sin página de índice, o con una sin `layout` o `title`, se omite. Un
recorrido de menos de dos elementos, como el de la página de inicio, se deja
fuera, porque Google exige al menos dos.

## 9. Cambiar una sola página

El frontmatter de una página puede cambiar su propio nodo con
`structured_data`. En una entrada, las claves se fusionan sobre el
`BlogPosting`, y `null` elimina una:

```yaml
structured_data:
    '@type': TechArticle
    keywords: [nera, json-ld]
    image: null
```

La entrada es entonces un `TechArticle` con `"keywords": ["nera", "json-ld"]`
y sin `image`. En una página que no es una entrada, la misma clave añade un
nodo, que necesita su propio `@type`:

```yaml
structured_data:
    '@type': ContactPage
    name: Contact
```

```json:public/contact.html
"@id": "https://example.com/contact.html#page",
"@type": "ContactPage",
"inLanguage": "en",
"name": "Contact",
"url": "https://example.com/contact.html"
```

Y `structured_data: false` quita el bloque de la página por completo, entidad
y `WebSite` incluidos, por ejemplo en la página de privacidad.

## 10. Sitios multilingües

Cada nodo lleva el idioma de la página: su `lang` o, si no lo tiene, el `lang` de
`config/app.yaml`. Una entrada en alemán define `lang: de` e `is_blog_de: true`,
y su `WebSite` y su `BlogPosting` dicen `"inLanguage": "de"`. Los textos de la
entidad (`name`, `description`, `url`, `logo`, `image`, `email`, `telephone`,
cada valor de `address`, cada elemento de `area_served`) y `website.name` pueden
ser un mapa por idioma:

```yaml:config/structured-data.yaml
entity:
    description:
        en: Web design in Berlin.
        de: Webdesign in Berlin.
```

Una página en alemán lleva entonces `"description": "Webdesign in Berlin."`.
Un idioma que falta en el mapa recurre al `lang` del sitio. Las migas de pan de
una página en alemán empiezan en `/de/index.html`, nunca en la página de inicio
en inglés.

## 11. Comprobar el resultado

`nera build --check` (o `npm run check` en un sitio creado con `nera new`) ejecuta la
regla de salida `seo-jsonld` sobre las páginas generadas. Detecta un bloque
vacío, que no es JSON válido o que no tiene `@context`; los buscadores ignoran
un bloque así por completo. El bloque del plugin siempre pasa; la regla existe
para un bloque que escribas a mano en un layout, como este sin `@context`:

```pug
script(type='application/ld+json').
    { "@type": "Organization", "name": "Example Studio" }
```

```text
public/contact.html
  :72   warning  `<script type="application/ld+json">` has no `@context` — search engines cannot tell which vocabulary its types come from and ignore the block; add `"@context": "https://schema.org"` in the layout, or in the page's `structured_data` frontmatter (on 12 pages, e.g. public/contact.html, public/de/index.html, public/de/posts/hallo-welt.html, …)  seo-jsonld
```

La regla no comprueba si los tipos y las propiedades son schema.org válido, ni
si una página puede optar a un resultado enriquecido. Para eso, prueba una
página desplegada, o pega su JSON-LD:

- El [Schema Markup Validator](https://validator.schema.org) comprueba el
  vocabulario de schema.org: tipos desconocidos, propiedades mal escritas.
- La [Prueba de resultados enriquecidos](https://search.google.com/test/rich-results)
  de Google muestra a qué resultados enriquecidos puede optar una página y qué
  campos obligatorios o recomendados faltan.

Con esto, todo el sitio tiene datos estructurados. A continuación, los enlaces
canónicos y el sitemap leen el mismo `origin` y `base_path`: consulta [Añadir
enlaces canónicos para SEO](/es/tutorials/canonical-links-seo.html).
