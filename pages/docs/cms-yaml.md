---
layout: pages/docs.pug
title: The cms.yaml reference
slug: cms-yaml
lang: en
description: Every key of config/cms.yaml, the file that gives a site's fields labels, help texts, types and default values in Nera Pro.
pagination_order: 9
verified_on: 2026-12-28
verified_note: Nera Pro 1.50.0
---

# The cms.yaml reference

`config/cms.yaml` describes how a site's pages are edited in
[Nera Pro](https://nera-pro.app), the hosted editor in which people change a
Nera site in the browser instead of in Markdown files. The file gives fields a
label, a help text, a type and a default value, and tells Nera Pro where new
pages belong.

**Nera itself ignores the file.** A site builds the same `public/` with or
without it; only `nera validate` reads it, to warn about
[mistakes](#mistakes-and-warnings). If nobody edits your site in Nera Pro, you
don't need it.

The file is optional in Nera Pro too. Without it, Nera Pro learns the fields
from your pages; `cms.yaml` refines what it learned. To write one step by step,
follow [Make your site easy to edit in Nera Pro](/tutorials/make-your-site-easy-to-edit.html).

## A complete example

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Blog post
        folder: posts
        fields:
            title: { label: Title }
            date: { label: Published on, type: date }
            tags: { label: Tags, type: list, help: One word per tag }
            draft: { label: Hide from the blog, type: boolean, default: true }
            facts:
                label: Facts
                type: list_of_objects
                help: "Shown beside the post, at most four"
                entries:
                    label: { label: Label, help: What the figure counts }
                    value: { label: Value, help: "The figure with its unit, e.g. 5 minutes" }

    folder:pages/news:
        label: News item
        folder: news
        fields:
            title: { label: Headline }
            until: { label: Show until, type: date }
```

The name and place are fixed: `config/cms.yaml`, also in a site that renames its
config folder. Nera Pro only reads the file and never writes it. It reads it
when you connect the site and again after every push that changes it.

## Top level

| Key | Value |
| --- | --- |
| `version` | The format version, `1`. Optional: without it, the file is read as version 1. |
| `page_types` | One entry per page type, see below. |

## Page types

A page type is a group of pages with the same fields. Its key is one of two
things:

- **The `layout` of its pages**, written exactly as in their frontmatter, such as
  `pages/post.pug`.
- **`folder:` and the folder**, for pages without a `layout`, such as the entries
  of a collection. The folder starts at the site's root, so it includes
  `pages/`: `folder:pages/news`, or `folder:pages` for pages directly in
  `pages/`.

Translations share the page type of the default language. On a site with German
pages in `pages/de/`, `folder:pages/news` also covers `pages/de/news/`.

Each page type takes three keys, all optional:

| Key | Value |
| --- | --- |
| `label` | The page type's name. "New page" shows it beside the folder; without a label it shows the key. |
| `folder` | Where new pages of this type go, relative to `pages/`: `posts` or `blog/2026`. |
| `fields` | One entry per frontmatter field, see below. |

> The two folders are written differently. In the key it is
> `folder:pages/news`, in the value it is `folder: news`.

**What `folder` does.** "New page" offers the folder even if it does not exist
yet; the first page creates it. If the file declares only one folder, it is
already selected; if it declares several and only one of them exists, that one
is. If the page type's key is a layout, a new page there gets it as its
`layout`, unless the folder's pages already share one or are all marked as
stacks (`type: stack`). If two page types name the same folder, the first one
counts.

## Fields

The key is the field's name in the frontmatter. All five keys below are
optional:

| Key | Value |
| --- | --- |
| `label` | The name shown above the input. Without it, Nera Pro makes one from the key: `file_alt` becomes "File alt". |
| `help` | A short text shown with the field. |
| `type` | One of the six types below. |
| `default` | The value a new page starts with, see [Default values](#default-values). |
| `entries` | The keys of one entry, for a `list_of_objects`. |

A field you only want to name needs no `type`. Set one where the value could be
misread or where no page has the field yet.

`layout` and `lang` cannot be declared: they are Nera's own keys, and Nera Pro
shows them read-only. `type`, and names with a dot such as `og.title`, are
accepted, but Nera Pro does not offer them on a page that lacks them. A name with
a dot is always read-only.

### Types

| Type | Nera Pro calls it | Input |
| --- | --- | --- |
| `string` | Text | Text input, larger for long texts |
| `boolean` | Yes / no | Switch |
| `date` | Date | Date picker, for dates written as `2026-12-24` |
| `number` | Number | Number input |
| `list` | List | One chip per item |
| `list_of_objects` | List of objects | A group of inputs per entry, with buttons to add, move and remove entries |

A type changes the input, never the value in the file. If a page's value does
not fit the type, a single value is edited as text, and a list or map is shown
read-only. For example, `tags: news, garden` is one text in YAML, so it stays a
text input even with `type: list`; write `tags: [news, garden]` to get chips. An
empty list has to be `tags: []`: `tags:` with nothing after it is edited as text.

### Entries

`entries` names the keys inside a `list_of_objects`. Each takes a `label` and a
`help`, nothing else: an entry's key has no type of its own.

The inputs of an entry follow the order you declare. If neither the page nor any
other page of its type has an entry to copy the keys from, a new entry gets the
declared ones.

### Default values

`default` is the value a field has on a new page. In the example above, a new
post starts with `draft: true`, so it stays hidden until its author turns the
switch off.

The default has to fit the field's `type`:

| Type | Default |
| --- | --- |
| `string` | Text. Quote what YAML reads as something else: `"2026"`, `"true"`. |
| `boolean` | `true` or `false`, without quotes; `yes` and `no` are text. |
| `date` | A day that exists, written as `2026-12-24`. |
| `number` | A number without quotes, such as `0` or `1.5`. |
| `list` | A list of plain values, such as `[news, garden]`, or `[]`. |
| `list_of_objects` | None, and none for the keys in `entries`. |

A field without a `type` can have any plain value or a list of plain values as
its default.

A default never changes a page that exists. If such a page lacks the field, the
input is shown empty, not with the default. On `title`, on `type` and on names
with a dot a default has no effect: the title is the one typed in "New page", and
the others are not offered there.

Nera Pro uses a default only if it fits the type that
[counts for the field](#which-type-counts); otherwise the field starts empty, for
example when a user picked another type for it.

`default` needs `@nera-static/validate` 1.18.0; older versions of `nera validate`
report it as an unknown key.

## Which type counts

If several sources name a type for a field, the first of these wins:

1. the type a user picked for the field in Nera Pro;
2. the `type` in `cms.yaml`;
3. the type Nera Pro inferred from your pages' values or your templates;
4. a type suggested by Claude, for a field that could not be inferred;
5. none of these: the input follows the value on the page, and an empty field is
   edited as text.

## What an editor sees

- **Order.** Declared fields come first, in the order of `cms.yaml`, then the
  page's other fields. The order in the page file does not change.
- **Fields a page lacks.** On an existing page they are shown empty. Nera Pro
  writes them only once someone fills them in; a switch left off writes
  nothing.
- **New pages.** A new page starts with its title and all other fields of its page
  type, each with its [default](#default-values) or empty. They are in the new
  file even if nobody fills them in, such as `date:` or `tags: []`.
- **Fields you don't declare** stay editable, with the inferred type.

## Mistakes and warnings

A mistake never blocks editing. Nera Pro leaves out the part it cannot use,
reads the rest, and lists a warning with the line number on the site's page in
Nera Pro. This file has two mistakes:

```yaml:config/cms.yaml
page_types: # warning
    pages/post.pug:
        folder: /posts
        fields:
            date: { label: Published on, type: datetime }
```

The second one is reported like this; the wording may change:

```text
config/cms.yaml line 5: page type "pages/post.pug", field "date": unknown type "datetime", ignored (known: string, boolean, date, number, list, list_of_objects)
```

The field keeps its label, and its type is inferred.

`nera validate` lists the same mistakes before you push, also as warnings. It
finds one more: a page type key that names no template of your site or its
theme, such as `pages/pots.pug`. Nera Pro cannot tell that this is a typo. This
needs `@nera-static/validate` 1.15.0, which `npm update` brings into an existing
site.

**The whole file is ignored**, with one warning, if

- it is not valid YAML, which includes the same key twice in one place;
- its top level is not a mapping, for example a list;
- it is a symbolic link, or `config/` links to a place outside the site.

**Anything else drops only the part it concerns:**

- **An unknown key**, such as `titel:` or a `type` inside `entries`: the key is
  ignored.
- **An unknown type**, such as `datetime`: the type is ignored; label and help
  stay.
- **A `version` other than the plain number `1`**, such as `2` or `"1"`: the file
  is read as version 1.
- **`layout` or `lang` as a field**: the field is ignored.
- **A number, `true` or `false` as a label or help text**, such as `label: 2024`:
  the text is ignored. Put it in quotes: `"2024"`.
- **A number as the name** of a page type, field or entry key: it is ignored with
  everything below it. Put the name in quotes.
- **A `folder`** that is a number, starts with `/`, contains `\` or `//`, or has a
  part that starts with a dot, such as `.drafts` or `..`: the folder is ignored;
  the page type stays.
- **`entries` on a field with another `type`**: the entries are ignored.
- **A `default` that does not fit the `type`**, such as `"true"` for a `boolean`,
  or any on a list of objects: the default is ignored, and a new page starts with
  the field empty.
- **An alias without its anchor**, such as `label: *titel` when the anchor is
  called `&title` or comes further down: the value counts as not set.
- **Text or a list where a mapping belongs**, such as `title: Title` instead of
  `title: { label: Title }`: that part is ignored.

A key without a value, such as `help:`, counts as not set and gives no warning.

Quote a text that contains a colon followed by a space. Inside `{ … }`, quote a
text with a comma too: `{ help: One, two }` is read as the help text "One" and an
unknown key `two`.

## Compatibility

Version 1 only grows in ways that keep existing files valid: new keys and new
types may be added, and what your file says today keeps its meaning. A change
that breaks this would be `version: 2`.
