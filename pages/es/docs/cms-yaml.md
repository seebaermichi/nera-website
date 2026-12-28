---
layout: pages/docs.pug
title: La referencia de cms.yaml
slug: cms-yaml
lang: es
description: Todas las claves de config/cms.yaml, el archivo que da etiquetas, textos de ayuda, tipos y valores por defecto a los campos de un sitio en Nera Pro.
pagination_order: 9
---

# La referencia de cms.yaml

`config/cms.yaml` describe cómo se editan las páginas de un sitio en
[Nera Pro](https://nera-pro.app), el editor alojado en el que se cambia un sitio
Nera en el navegador en lugar de en archivos Markdown. El archivo da a los campos
una etiqueta, un texto de ayuda, un tipo y un valor por defecto, y le dice a Nera
Pro dónde van las páginas nuevas.

**Nera en sí ignora el archivo.** Un sitio genera el mismo `public/` con o sin él;
solo `nera validate` lo lee, para avisar de los [errores](#errores-y-avisos). Si
nadie edita tu sitio en Nera Pro, no lo necesitas.

El archivo también es opcional en Nera Pro. Sin él, Nera Pro aprende los campos
de tus páginas; `cms.yaml` afina lo que ha aprendido. Para escribir uno paso a
paso, sigue
[Hacer que tu sitio sea fácil de editar en Nera Pro](/es/tutorials/make-your-site-easy-to-edit.html).

El editor de Nera Pro está en inglés. Por eso esta página cita sus etiquetas tal
como aparecen allí, por ejemplo «New page» para una página nueva.

## Un ejemplo completo

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Entrada del blog
        folder: posts
        fields:
            title: { label: Título }
            date: { label: Publicada el, type: date }
            tags: { label: Etiquetas, type: list, help: Una palabra por etiqueta }
            draft: { label: Ocultar en el blog, type: boolean, default: true }
            facts:
                label: Datos
                type: list_of_objects
                help: "Aparecen junto a la entrada, cuatro como máximo"
                entries:
                    label: { label: Nombre, help: Qué indica la cifra }
                    value: { label: Valor, help: "La cifra con su unidad, p. ej. 5 minutos" }

    folder:pages/news:
        label: Noticia
        folder: news
        fields:
            title: { label: Titular }
            until: { label: Mostrar hasta, type: date }
```

El nombre y el lugar son fijos: `config/cms.yaml`, también en un sitio que cambia
el nombre de su carpeta config. Nera Pro solo lee el archivo, nunca lo escribe.
Lo lee cuando conectas el sitio y de nuevo después de cada push que lo cambia.

## Nivel superior

| Clave | Valor |
| --- | --- |
| `version` | La versión del formato, `1`. Opcional: sin ella, el archivo se lee como versión 1. |
| `page_types` | Una entrada por tipo de página, ver más abajo. |

## Tipos de página

Un tipo de página es un grupo de páginas con los mismos campos. Su clave es una
de estas dos cosas:

- **El `layout` de sus páginas**, escrito exactamente como en su frontmatter, por
  ejemplo `pages/post.pug`.
- **`folder:` y la carpeta**, para páginas sin `layout`, como los elementos de una
  colección. La carpeta parte de la raíz del sitio, así que incluye `pages/`:
  `folder:pages/news`, o `folder:pages` para las páginas que están directamente
  en `pages/`.

Las traducciones comparten el tipo de página del idioma por defecto. En un
sitio con páginas en alemán en `pages/de/`, `folder:pages/news` también abarca
`pages/de/news/`.

Cada tipo de página admite tres claves, todas opcionales:

| Clave | Valor |
| --- | --- |
| `label` | El nombre del tipo de página. «New page» lo muestra junto a la carpeta; sin `label` muestra la clave. |
| `folder` | Dónde van las páginas nuevas de este tipo, relativo a `pages/`: `posts` o `blog/2026`. |
| `fields` | Una entrada por campo del frontmatter, ver más abajo. |

> Las dos carpetas se escriben de forma distinta. En la clave es
> `folder:pages/news`, en el valor es `folder: news`.

**Qué hace `folder`.** «New page» ofrece la carpeta aunque todavía no exista; la
primera página la crea. Si el archivo declara una sola carpeta, ya aparece
seleccionada; si declara varias y solo existe una de ellas, se selecciona esa. Si la
clave del tipo de página es un layout, una página nueva en esa carpeta lo recibe
como `layout`, salvo que las páginas de la carpeta ya compartan uno o estén todas
marcadas como stacks (`type: stack`). Si dos tipos de página nombran la misma
carpeta, cuenta el primero.

## Campos

La clave es el nombre del campo en el frontmatter. Las cinco claves de abajo son
opcionales:

| Clave | Valor |
| --- | --- |
| `label` | El nombre que aparece encima del campo. Sin él, Nera Pro forma uno a partir de la clave: `file_alt` pasa a ser «File alt». |
| `help` | Un texto breve que se muestra con el campo. |
| `type` | Uno de los seis tipos de abajo. |
| `default` | El valor con el que empieza una página nueva, ver [Valores por defecto](#valores-por-defecto). |
| `entries` | Las claves de una entrada, para una `list_of_objects`. |

Un campo al que solo quieres dar nombre no necesita `type`. Ponlo donde el valor
pueda interpretarse mal o donde ninguna página tenga todavía el campo.

`layout` y `lang` no se pueden declarar: son claves propias de Nera, y Nera Pro
las muestra como de solo lectura. `type` y los nombres con un punto, como `og.title`,
se aceptan, pero Nera Pro no los ofrece en una página que no los tiene. Un nombre
con punto es siempre de solo lectura.

### Tipos

| Tipo | Nombre en Nera Pro | Control |
| --- | --- | --- |
| `string` | Text | Campo de texto, más grande para textos largos |
| `boolean` | Yes / no | Interruptor |
| `date` | Date | Selector de fecha, para fechas escritas como `2026-12-24` |
| `number` | Number | Campo numérico |
| `list` | List | Un chip por elemento |
| `list_of_objects` | List of objects | Un grupo de campos por entrada, con botones para añadir, mover y quitar entradas |

Un tipo cambia el control, nunca el valor en el archivo. Si el valor de
una página no encaja con el tipo, un valor único se edita como texto, y una lista
o un mapa se muestra como de solo lectura. Por ejemplo, `tags: news, garden` es un
único texto en YAML, así que sigue siendo un campo de texto incluso con
`type: list`; escribe `tags: [news, garden]` para obtener chips. Una lista vacía
tiene que ser `tags: []`: `tags:` sin nada detrás se edita como texto.

### Entradas

`entries` nombra las claves dentro de una `list_of_objects`. Cada una admite
`label` y `help`, nada más: la clave de una entrada no tiene tipo propio.

Los campos de una entrada siguen el orden en que los declaras. Si ni la página ni
otra página de su tipo tienen una entrada de la que copiar las claves, una entrada
nueva recibe las declaradas.

### Valores por defecto

`default` es el valor que tiene un campo en una página nueva. En el ejemplo de
arriba, una entrada nueva empieza con `draft: true`, así que queda oculta hasta
que su autor apaga el interruptor.

El valor por defecto tiene que encajar con el `type` del campo:

| Tipo | Valor por defecto |
| --- | --- |
| `string` | Texto. Pon entre comillas lo que YAML lee como otra cosa: `"2026"`, `"true"`. |
| `boolean` | `true` o `false`, sin comillas; `yes` y `no` son texto. |
| `date` | Un día que exista, escrito como `2026-12-24`. |
| `number` | Un número sin comillas, como `0` o `1.5`. |
| `list` | Una lista de valores simples, como `[news, garden]`, o `[]`. |
| `list_of_objects` | Ninguno, y tampoco para las claves de `entries`. |

Un campo sin `type` puede tener como valor por defecto cualquier valor simple o
una lista de valores simples.

Un valor por defecto nunca cambia una página que ya existe. Si a esa página le
falta el campo, el control aparece vacío, no con el valor por defecto. En `title`,
en `type` y en nombres con un punto no tiene efecto: el título es el que se
escribe en «New page», y los demás no se ofrecen allí.

Nera Pro solo usa un valor por defecto si encaja con el tipo que
[cuenta para el campo](#que-tipo-cuenta); si no, el campo empieza vacío, por
ejemplo cuando alguien eligió otro tipo para él.

`default` necesita `@nera-static/validate` 1.18.0; las versiones anteriores de
`nera validate` lo señalan como clave desconocida.

## Qué tipo cuenta

Si varias fuentes indican un tipo para un campo, gana la primera de esta lista:

1. el tipo que alguien eligió para el campo en Nera Pro;
2. el `type` de `cms.yaml`;
3. el tipo que Nera Pro dedujo de los valores de tus páginas o de tus plantillas;
4. un tipo sugerido por Claude, para un campo que no se pudo deducir;
5. nada de lo anterior: el control sigue el valor de la página, y un campo vacío
   se edita como texto.

## Qué se ve al editar

- **Orden.** Primero van los campos declarados, en el orden de `cms.yaml`, y luego
  los demás campos de la página. El orden en el archivo de la página no cambia.
- **Campos que le faltan a una página.** En una página existente se muestran
  vacíos. Nera Pro solo los escribe cuando alguien los rellena; un interruptor que
  se queda apagado no escribe nada.
- **Páginas nuevas.** Una página nueva empieza con su título y todos los demás
  campos de su tipo de página, cada uno con su
  [valor por defecto](#valores-por-defecto) o vacío. Están en el archivo nuevo
  aunque nadie los rellene, por ejemplo como `date:` o `tags: []`.
- **Los campos que no declaras** siguen siendo editables, con el tipo deducido.

## Errores y avisos

Un error nunca impide editar. Nera Pro omite la parte que no puede usar, lee el
resto y muestra un aviso con el número de línea en la página del sitio en Nera
Pro. Este archivo tiene dos errores:

```yaml:config/cms.yaml
page_types: # aviso
    pages/post.pug:
        folder: /posts
        fields:
            date: { label: Publicada el, type: datetime }
```

El segundo se notifica así; el texto exacto puede cambiar:

```text
config/cms.yaml line 5: page type "pages/post.pug", field "date": unknown type "datetime", ignored (known: string, boolean, date, number, list, list_of_objects)
```

El campo conserva su etiqueta y su tipo se deduce.

`nera validate` indica los mismos errores antes de que hagas push, también como
avisos. Encuentra uno más: un tipo de página cuya clave no nombra ninguna
plantilla de tu sitio ni de su tema, como `pages/pots.pug`. Nera Pro no puede
saber que es una errata. Para ello necesitas `@nera-static/validate` 1.15.0, que
`npm update` trae a un sitio existente.

**Se ignora el archivo entero**, con un solo aviso, si

- no es YAML válido, lo que incluye la misma clave dos veces en un mismo lugar;
- su nivel superior no es un mapa, sino por ejemplo una lista;
- es un enlace simbólico, o `config/` enlaza a un lugar fuera del sitio.

**Cualquier otro error omite solo la parte afectada:**

- **Una clave desconocida**, como `titulo:` o un `type` dentro de `entries`: se
  ignora la clave.
- **Un tipo desconocido**, como `datetime`: se ignora el tipo; la etiqueta y la
  ayuda se conservan.
- **Una `version` distinta del número `1` a secas**, como `2` o `"1"`: el archivo
  se lee como versión 1.
- **`layout` o `lang` como campo**: se ignora el campo.
- **Un número, `true` o `false` como etiqueta o texto de ayuda**, como
  `label: 2024`: se ignora el texto. Ponlo entre comillas: `"2024"`.
- **Un número como nombre** de un tipo de página, un campo o una clave de entrada:
  se ignora con todo lo que tiene debajo. Pon el nombre entre comillas.
- **Un `folder`** que es un número, empieza por `/`, contiene `\` o `//`, o tiene
  una parte que empieza por un punto, como `.drafts` o `..`: se ignora la carpeta;
  el tipo de página se conserva.
- **`entries` en un campo con otro `type`**: se ignoran las entradas.
- **Un `default` que no encaja con el `type`**, como `"true"` en un `boolean`, o
  cualquiera en una lista de objetos: se ignora el valor por defecto, y el campo
  empieza vacío en una página nueva.
- **Un alias sin su ancla**, como `label: *titul` cuando el ancla se llama
  `&titulo` o está más abajo: el valor cuenta como no definido.
- **Texto o una lista donde va un mapa**, como `title: Título` en lugar de
  `title: { label: Título }`: se ignora esa parte.

Una clave sin valor, como `help:`, cuenta como no definida y no produce ningún
aviso.

Pon entre comillas un texto que contenga dos puntos seguidos de un espacio. Dentro
de `{ … }`, también un texto con coma: `{ help: Uno, dos }` se lee como el texto de
ayuda «Uno» y una clave desconocida `dos`.

## Compatibilidad

La versión 1 solo crece de forma que los archivos existentes sigan siendo válidos:
pueden añadirse claves y tipos nuevos, y lo que tu archivo dice hoy conserva su
significado. Un cambio que rompa esto sería `version: 2`.
