---
layout: pages/tutorial.pug
title: Make your site easy to edit in Nera Pro
slug: make-your-site-easy-to-edit
lang: en
description: Write a config/cms.yaml that gives your site's fields clear labels, help texts and the right inputs in Nera Pro, the hosted editor for Nera sites.
keywords: nera pro, cms.yaml, nera editor, field labels, client site, content editing, static site cms
tags: blog, advanced
pagination_order: 18
createdAt: 2026-12-24
verified_on: 2026-12-25
verified_with:
    nera: 1.37.0
    starter-blog: 1.5.2
    validate: 1.16.0
verified_note: Nera Pro 1.44.1
---
You built a blog, and someone else will write its posts. They will not open
Markdown files; they use [Nera Pro](https://nera-pro.app), the hosted editor
in which people change a Nera site in the browser. Out of the box it makes the
labels from your frontmatter keys: "Series part", "Is post". With one file,
`config/cms.yaml`, you decide what your authors read instead.

The file matters only in Nera Pro. **Nera itself ignores it:** your site builds
the same `public/` with or without it. If nobody edits your site in Nera Pro,
you can skip this tutorial.

## 1. A blog to work on

You need a Nera site in a GitHub repository, connected to Nera Pro. To follow
along with the same posts, create one from the blog starter:

```bash
npx @nera-static/nera@latest new my-blog --starter blog
```

The starter brings a complete `config/cms.yaml` of its own. Move it out of the
site, so that you can write yours from scratch and compare the two at the end:

```bash
cd my-blog
mv config/cms.yaml ../cms.starter.yaml
```

Push the site to a repository on GitHub. Then sign in at
[sites.nera-pro.app](https://sites.nera-pro.app), choose **Connect a
repository** (with no site yet, the button is **Connect an existing
repository**), then **GitHub**, and give the Nera Pro app access to that
repository. Nera Pro connects every repository the app has access to, so
select only the ones you want to edit there.

## 2. What Nera Pro works out by itself

Open the site in Nera Pro and then the post "Series, facts and the home page".
Beside the text, **Page settings** lists its frontmatter. Nera Pro has read
your pages and templates and picked fitting inputs: a date picker for "Date",
chips for "Tags", a number input for "Series part", a switch for "Is post", a
group of inputs for each of the "Facts".

So the site can be edited already. What is missing is what only you know:

- The labels are your keys, in the order of the page file, with "Slug" near the
  top.
- Nothing says what a field is for.
- **New page** suggests the folder `pages/`, not the one for posts.

To see which key belongs to which input, click **Field types** at the end of
the page settings. Under each field, "Name in the page file" shows the key you
need for the next step.

## 3. Name the page type and its fields

Create the file with one page type, the blog post:

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Blog post
        folder: posts
        fields:
            title: { label: Title }
            description: { label: Summary, help: One or two sentences for search results and the post list }
            date: { label: Published on }
```

`pages/post.pug` is the `layout` in the frontmatter of the posts: that is how
Nera Pro knows which pages you mean. `folder` is where new posts go, inside
`pages/`.

Commit and push. A few seconds later, open the post again:

- "Title", "Summary" and "Published on" come first, in the order of your file.
  The fields you did not name follow, unchanged.
- "Summary" has your help text under its label.
- **New page** has "pages/posts/ · Blog post" already selected.

You don't have to name every field. Start with the ones your authors fill in.

## 4. Set a type where Nera Pro cannot be sure

Nera Pro infers a type from your pages' values. For a field that few pages
have, or none yet, say it yourself. Add two lines under `fields`:

```yaml:config/cms.yaml
            updated: { label: Updated on, type: date, help: Leave empty unless you changed the post later }
            tags: { label: Tags, type: list, help: One word per tag }
```

After the push, the post shows an empty date picker "Updated on", although its
file has no `updated`. Nera Pro writes the key only once someone picks a date,
so declaring a field changes none of your pages.

Leave out `type` where the input is already right. On `tags` it only confirms
the chips the posts have already. The
[reference](/docs/cms-yaml.html#types) lists all six types and says which one
counts if your file, your pages and a choice made in Nera Pro disagree.

## 5. Name the inputs of a list

The posts' `facts` are a list in which each entry has a `label` and a `value`.
Your authors see just that: "Label" and "Value", with no hint what goes where.
`entries` names them. The complete file is now:

```yaml:config/cms.yaml
version: 1

page_types:
    pages/post.pug:
        label: Blog post
        folder: posts
        fields:
            title: { label: Title }
            description: { label: Summary, help: One or two sentences for search results and the post list }
            date: { label: Published on }
            updated: { label: Updated on, type: date, help: Leave empty unless you changed the post later }
            tags: { label: Tags, type: list, help: One word per tag }
            facts:
                label: Key figures
                type: list_of_objects
                help: "Shown beside the post, at most four"
                entries:
                    label: { label: What it counts }
                    value: { label: Figure, help: "With its unit, e.g. 5 minutes" }
```

Mind the quotes around "With its unit, e.g. 5 minutes": inside `{ … }`, a comma
ends the text, so a text with a comma needs them.

After the push, each entry of "Key figures" asks for "What it counts" and
"Figure", with the example below the label.

## 6. Write a post as your authors will

Click **New page**. The folder is set, so type a title, such as "A trial post";
the file name fills itself in. **Create** opens the editor with your fields
first and all of them empty except the title. The layout is set too: a new page
takes the one that all pages in its folder share.

Nothing is saved until you click **Publish**. That commits the new page to your
repository, here with nothing but the title filled in:

```markdown:pages/posts/a-trial-post.md
---
title: A trial post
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

A new page gets every field its page type has, also those left empty. Read
the form once more as someone who has never seen your site: wherever you
hesitate, a help text is missing.

## 7. Find a mistake

A mistake in `cms.yaml` never locks your authors out. Try it: change the type
of `updated` to `datetime`, which does not exist, and push. The site's page in
Nera Pro, the one that lists its pages, now says above the search box:

```text
config/cms.yaml line 11: page type "pages/post.pug", field "updated": unknown type "datetime", ignored (known: string, boolean, date, number, list, list_of_objects)
```

Only the type is ignored; label and help text still apply. Change it back to
`date`, push, and the line is gone.

You don't have to push to find a mistake. Run this in your site's folder after
every change to the file:

```bash
npx nera validate
```

It warns about the same mistakes, and also about a page type whose name matches no
template, such as `pages/pots.pug`. It needs `@nera-static/validate` 1.15.0; if it
stays silent about `datetime`, run `npm update` first. What Nera Pro does with each
kind of mistake is listed in the
[reference](/docs/cms-yaml.html#mistakes-and-warnings).

## 8. The rest of the site

Give each `layout` your authors edit its own entry under `page_types`: the
home page, the archive, the plain pages. The starter's file, which you moved
aside in step 1, does that for the whole blog. Compare it with yours, or move it
back and let it replace yours:

```bash
mv ../cms.starter.yaml config/cms.yaml
```

The other starters bring one too, except `blank`. For pages without a
layout, such as the entries of a collection, the page type is named after
their folder; see [Page types](/docs/cms-yaml.html#page-types).

## Next

[The cms.yaml reference](/docs/cms-yaml.html) has every key and rule. If you
don't have a blog yet, [Build a blog](/tutorials/build-a-blog.html) makes one
from an empty site.
