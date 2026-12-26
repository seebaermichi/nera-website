---
layout: pages/tutorial.pug
title: Hacer que tu sitio sea fácil de editar en Nera Pro
slug: make-your-site-easy-to-edit
lang: es
description: Escribe un config/cms.yaml que dé a los campos de tu sitio etiquetas claras, textos de ayuda y los controles adecuados en Nera Pro, el editor alojado para sitios Nera.
keywords: nera pro, cms.yaml, editor nera, etiquetas de campos, sitio de cliente, edición de contenido, cms para sitios estáticos
tags: blog, advanced
pagination_order: 18
createdAt: 2026-12-24
---
Has creado un blog y otra persona escribirá las entradas. Esa persona no abrirá
archivos Markdown; usa [Nera Pro](https://nera-pro.app), el editor alojado con el
que se modifica un sitio Nera desde el navegador. Por defecto, Nera Pro forma las
etiquetas de los campos a partir de las claves de tu frontmatter: «Series part»,
«Is post». Con un solo archivo, `config/cms.yaml`, decides qué leen tus autores en
su lugar.

El archivo solo tiene efecto en Nera Pro. **Nera en sí lo ignora:** tu sitio genera
el mismo `public/` con él o sin él. Si nadie edita tu sitio en Nera Pro, puedes
saltarte este tutorial.

El editor de Nera Pro está en inglés. Por eso sus botones y etiquetas aparecen
aquí tal como los ves allí.

## 1. Un blog para practicar

Necesitas un sitio Nera en un repositorio de GitHub conectado a Nera Pro. Para
seguir el tutorial con las mismas entradas, crea uno a partir del starter de blog:

```bash
npx @nera-static/nera@latest new my-blog --starter blog
```

El starter trae su propio `config/cms.yaml` completo. Sácalo del sitio para
escribir el tuyo desde cero y comparar los dos al final:

```bash
cd my-blog
mv config/cms.yaml ../cms.starter.yaml
```

Sube el sitio a un repositorio de GitHub. Después inicia sesión en
[sites.nera-pro.app](https://sites.nera-pro.app), elige **Connect a repository**
(si aún no tienes ningún sitio, el botón se llama **Connect an existing repository**),
luego **GitHub**, y da a la aplicación de Nera Pro acceso a ese repositorio. Nera
Pro conecta todos los repositorios a los que la aplicación tiene acceso, así que
selecciona solo los que quieras editar allí.

## 2. Lo que Nera Pro averigua por sí solo

Abre el sitio en Nera Pro y luego la entrada «Series, facts and the home page».
Junto al texto, **Page settings** muestra su frontmatter. Nera Pro ha leído tus
páginas y plantillas y ha elegido controles adecuados: un selector de fecha para
«Date», chips para «Tags», un campo numérico para «Series part», un interruptor
para «Is post» y un grupo de campos para cada uno de los «Facts».

Así que el sitio ya se puede editar. Falta lo que solo tú sabes:

- Las etiquetas son tus claves, en el orden del archivo de la página, con «Slug»
  cerca del principio.
- Nada indica para qué sirve cada campo.
- **New page** propone la carpeta `pages/`, no la de las entradas.

Para ver qué clave corresponde a cada campo, haz clic en **Field types** al final
de los ajustes de la página. Debajo de cada campo, «Name in the page file» muestra
la clave que necesitas para el paso siguiente.

## 3. Dar nombre al tipo de página y a sus campos

Crea el archivo con un tipo de página, la entrada del blog:

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Entrada del blog
        folder: posts
        fields:
            title: { label: Título }
            description: { label: Resumen, help: Una o dos frases para los buscadores y la lista de entradas }
            date: { label: Publicada el }
```

`pages/post.pug` es el `layout` del frontmatter de las entradas: así sabe Nera Pro
a qué páginas te refieres. `folder` es la carpeta, dentro de `pages/`, en la que se
guardan las entradas nuevas.

Haz commit y push. Unos segundos después, vuelve a abrir la entrada:

- «Título», «Resumen» y «Publicada el» aparecen primero, en el orden de tu
  archivo. Los campos que no has nombrado van después, sin cambios.
- «Resumen» tiene tu texto de ayuda debajo de la etiqueta.
- En **New page** ya está seleccionado «pages/posts/ · Entrada del blog».

No tienes que nombrar todos los campos. Empieza por los que rellenan tus autores.

## 4. Fijar un tipo donde Nera Pro no puede estar seguro

Nera Pro deduce el tipo de un campo a partir de los valores de tus páginas. Si un
campo aparece en pocas páginas, o todavía en ninguna, indica tú el tipo. Añade
dos líneas bajo `fields`:

```yaml:config/cms.yaml
            updated: { label: Actualizada el, type: date, help: Déjalo vacío salvo que hayas cambiado la entrada después }
            tags: { label: Etiquetas, type: list, help: Una palabra por etiqueta }
```

Después del push, la entrada muestra un selector de fecha vacío, «Actualizada el»,
aunque su archivo no tiene `updated`. Nera Pro solo escribe la clave cuando alguien
elige una fecha, así que declarar un campo no cambia ninguna de tus páginas.

Omite `type` donde el control ya sea el adecuado. En `tags` solo confirma los chips
que las entradas ya tienen. La [referencia](/es/docs/cms-yaml.html#tipos) enumera
los seis tipos y dice cuál prevalece si tu archivo, tus páginas y una elección hecha
en Nera Pro no coinciden.

## 5. Dar nombre a los campos de una lista

Los `facts` de las entradas son una lista en la que cada elemento tiene un `label`
y un `value`. Tus autores ven justo eso: «Label» y «Value», sin ninguna pista de
qué va en cada uno. `entries` les da nombre. El archivo completo queda así:

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Entrada del blog
        folder: posts
        fields:
            title: { label: Título }
            description: { label: Resumen, help: Una o dos frases para los buscadores y la lista de entradas }
            date: { label: Publicada el }
            updated: { label: Actualizada el, type: date, help: Déjalo vacío salvo que hayas cambiado la entrada después }
            tags: { label: Etiquetas, type: list, help: Una palabra por etiqueta }
            facts:
                label: Cifras clave
                type: list_of_objects
                help: "Aparecen junto a la entrada, cuatro como máximo"
                entries:
                    label: { label: Qué se cuenta }
                    value: { label: Cifra, help: "Con su unidad, p. ej. 5 minutos" }
```

Fíjate en las comillas de «Con su unidad, p. ej. 5 minutos»: dentro de `{ … }`, una
coma termina el texto, así que un texto con coma las necesita.

Después del push, cada elemento de «Cifras clave» pide «Qué se cuenta» y «Cifra»,
con el ejemplo debajo de la etiqueta.

## 6. Escribir una entrada como lo harán tus autores

Haz clic en **New page**. La carpeta ya está elegida, así que escribe un título, por
ejemplo «Una entrada de prueba»; el nombre del archivo se rellena solo. **Create**
abre el editor con tus campos primero y todos vacíos salvo el título. El layout
también está asignado: una página nueva toma el que comparten todas las páginas de
su carpeta.

No se guarda nada hasta que hagas clic en **Publish**. Eso hace commit de la página
nueva en tu repositorio; aquí, solo con el título rellenado:

```markdown:pages/posts/una-entrada-de-prueba.md
---
title: Una entrada de prueba
layout: pages/post.pug
description:
date:
updated:
tags: []
facts: []
author:
image:
image_alt:
is_post:
series:
series_part:
slug:
---
```

Una página nueva recibe todos los campos de su tipo de página, también los que se
quedan vacíos. Lee el formulario otra vez como alguien que nunca ha visto tu sitio:
donde dudes, falta un texto de ayuda.

## 7. Encontrar un error

Un error en `cms.yaml` nunca bloquea a tus autores. Pruébalo: cambia el tipo de
`updated` a `datetime`, que no existe, y haz push. La página del sitio en Nera Pro,
la que enumera sus páginas, muestra ahora encima del campo de búsqueda:

```text
config/cms.yaml line 11: page type "pages/post.pug", field "updated": unknown type "datetime", ignored (known: string, boolean, date, number, list, list_of_objects)
```

Solo se ignora el tipo; la etiqueta y el texto de ayuda siguen valiendo. Vuelve a
poner `date`, haz push y la línea desaparece.

No hace falta hacer push para encontrar un error. Ejecuta esto en la carpeta de tu
sitio después de cada cambio en el archivo:

```bash
npx nera validate
```

Avisa de los mismos errores y también de un tipo de página cuyo nombre no coincide
con ninguna plantilla, como `pages/pots.pug`. Necesita `@nera-static/validate`
1.15.0; si no dice nada sobre `datetime`, ejecuta antes `npm update`. Lo que hace
Nera Pro con cada tipo de error está en la
[referencia](/es/docs/cms-yaml.html#errores-y-avisos).

## 8. El resto del sitio

Da a cada `layout` que editen tus autores su propio bloque bajo `page_types`: la
página de inicio, la página de archivo, las páginas sencillas. El archivo del
starter, que apartaste en el paso 1, lo hace para todo el blog. Compáralo con el
tuyo, o vuelve a ponerlo en su lugar para que sustituya al tuyo:

```bash
mv ../cms.starter.yaml config/cms.yaml
```

Los demás starters también traen uno, excepto `blank`. En las páginas sin layout,
como los elementos de una colección, el tipo de página lleva el nombre de su
carpeta; consulta [Tipos de página](/es/docs/cms-yaml.html#tipos-de-pagina).

## Siguientes pasos

[La referencia de cms.yaml](/es/docs/cms-yaml.html) tiene todas las claves y
reglas. Si todavía no tienes un blog,
[Crear un blog con Nera](/es/tutorials/build-a-blog.html) construye uno a partir de un
sitio vacío.
