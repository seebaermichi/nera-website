// Local plugin: collects every tutorial page (in any language) into
// app.tutorials, newest first. The tutorials index filters this by the current
// page's language. Each tutorial lives at <lang-prefix>/tutorials/<slug>.html,
// so we match on the directory ending in "/tutorials" and skip the index page.
//
// A tutorial's `date` is its order date (`date` in the frontmatter, else core's
// `createdAt`) as a `Date` at UTC midnight, the zone core reads a frontmatter
// date in; the index formats it in UTC, so the build machine's time zone cannot
// shift it to the day before. Tutorials of the same day, and those without a
// date, follow in href order.
//
// Kept synchronous on purpose: core awaits hooks since 4.3.0, but synchronous
// is the safe default — see "The hook contract" in pages/docs/plugins.md.

import { byDate, orderDate } from '@nera-static/plugin-utils/dates'
import { pageLang } from '@nera-static/plugin-utils/lang'
import { createLogger } from '@nera-static/plugin-utils/log'
import { byHref } from '@nera-static/plugin-utils/sort'
import { isPlainObject } from '@nera-static/plugin-utils/values'

const log = createLogger('tutorials-list')
const newestFirst = byDate((tutorial) => tutorial.date, { descending: true })

function isTutorial(meta) {
    const dirname = meta?.dirname || ''
    return (dirname === '/tutorials' || dirname.endsWith('/tutorials')) && meta?.filename !== 'index.html'
}

export function getAppData({ app, pagesData }) {
    if (!isPlainObject(app) || !Array.isArray(pagesData)) return app

    const tutorials = pagesData
        .filter(({ meta }) => isTutorial(meta))
        .map(({ meta }) => ({
            href: meta.href,
            title: meta.title || meta.href,
            description: meta.description || '',
            date: orderDate(meta, { warn: log.warn }),
            lang: pageLang(meta, app),
        }))
        .sort((a, b) => newestFirst(a, b) || byHref(a, b))

    return { ...app, tutorials }
}
