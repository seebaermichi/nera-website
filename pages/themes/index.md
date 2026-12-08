---
layout: pages/themes.pug
title: Themes
slug: themes
lang: en
description: The official @nera-static themes — four blog themes and four business themes, each group sharing one contract, each with a live demo.
keywords: nera themes, nera-static, static site generator themes, blog theme, business theme
page_data: themes
---

A theme is an npm package with views and assets that your site's own files
override one by one. Plain, Stack, Ansitz and Umwege are made for blogs and share
one contract: a blog moves between them by changing `theme:` in
`config/app.yaml`. Each starter below creates a site on its theme with sample
pages. `@nera-static/theme-example` is the blueprint for a theme of your own; the
[Use a theme](/tutorials/use-a-theme.html) tutorial shows how themes work.

Plain, Werkbank, Sprechzeit and Tresen are made for business sites and share
the contract of `@nera-static/theme-business`, so a business site moves between
them by changing `theme:` alone. The business starter creates a site on any of
the four: `--variant` picks the look, from a bakery on Plain to a joinery on
Werkbank, a physiotherapy practice on Sprechzeit and a café on Tresen. In
both groups the plain look is called Plain.
