import { describe, it, expect } from 'vitest'
import { captureConsole } from '@nera-static/test-utils'
import { getAppData } from '../plugins/tutorials-list/index.js'

const APP = { lang: 'en' }

function tutorial(href, extra = {}) {
    const dirname = href.slice(0, href.lastIndexOf('/')) || '/'
    return { meta: { href, dirname, filename: href.slice(href.lastIndexOf('/') + 1), ...extra } }
}

describe('tutorials-list', () => {
    it('collects the tutorials of every language, without the index pages', () => {
        const app = getAppData({
            app: APP,
            pagesData: [
                tutorial('/tutorials/index.html', { title: 'Tutorials' }),
                tutorial('/tutorials/blog.html', { title: 'Blog', description: 'Build a blog.', date: '2026-07-21' }),
                tutorial('/de/tutorials/blog.html', { title: 'Blog', lang: 'de', date: '2026-07-21' }),
                tutorial('/docs/cli.html', { title: 'CLI' }),
            ],
        })

        expect(app.tutorials.map(({ href, lang }) => [href, lang])).toEqual([
            ['/de/tutorials/blog.html', 'de'],
            ['/tutorials/blog.html', 'en'],
        ])
        expect(app.tutorials[1]).toEqual({
            href: '/tutorials/blog.html',
            title: 'Blog',
            description: 'Build a blog.',
            date: new Date('2026-07-21T00:00:00Z'),
            lang: 'en',
        })
    })

    it('orders newest first by the frontmatter date, then by href, and keeps undated tutorials last', () => {
        const app = getAppData({
            app: APP,
            pagesData: [
                tutorial('/tutorials/old.html', { date: '2026-07-13' }),
                tutorial('/tutorials/undated.html'),
                tutorial('/tutorials/b.html', { date: '2026-07-21' }),
                tutorial('/tutorials/a.html', { date: new Date('2026-07-21T00:00:00Z') }),
                tutorial('/tutorials/created.html', { createdAt: '2026-07-14T00:00:00Z' }),
            ],
        })

        expect(app.tutorials.map(({ href }) => href)).toEqual([
            '/tutorials/a.html',
            '/tutorials/b.html',
            '/tutorials/created.html',
            '/tutorials/old.html',
            '/tutorials/undated.html',
        ])
    })

    it('reads a date as a day in UTC, whatever the build machine\'s time zone', () => {
        const app = getAppData({ app: APP, pagesData: [tutorial('/tutorials/a.html', { date: '2026-07-14' })] })

        expect(app.tutorials[0].date.toISOString()).toBe('2026-07-14T00:00:00.000Z')
    })

    it('warns about a date that is no date and orders the tutorial as undated', () => {
        const warnings = captureConsole('warn')

        const app = getAppData({
            app: APP,
            pagesData: [tutorial('/tutorials/bad.html', { date: 'soon' }), tutorial('/tutorials/good.html', { date: '2026-07-14' })],
        })

        expect(app.tutorials.map(({ href, date }) => [href, date])).toEqual([
            ['/tutorials/good.html', new Date('2026-07-14T00:00:00Z')],
            ['/tutorials/bad.html', null],
        ])
        expect(warnings()).toEqual([
            expect.stringMatching(/^⚠️ tutorials-list: \/tutorials\/bad\.html: ignoring date "soon"/),
        ])
    })

    it('falls back to the site language and to the href as title', () => {
        const app = getAppData({ app: { lang: ' es ' }, pagesData: [tutorial('/tutorials/a.html', { lang: '  ' })] })

        expect(app.tutorials[0]).toMatchObject({ lang: 'es', title: '/tutorials/a.html', description: '' })
    })

    it('returns app untouched for input it cannot read', () => {
        expect(getAppData({ app: undefined, pagesData: [] })).toBe(undefined)
        expect(getAppData({ app: APP, pagesData: undefined })).toBe(APP)
    })
})
