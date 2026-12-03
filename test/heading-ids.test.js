import { describe, it, expect } from 'vitest'
import { addHeadingIds, getMetaData } from '../plugins/heading-ids/index.js'

describe('heading-ids', () => {
    it('h2–h4 get a slug of their text as id', () => {
        expect(addHeadingIds('<h2>The hook contract</h2><h3>Build it</h3><h4>Notes</h4>')).toBe('<h2 id="the-hook-contract">The hook contract</h2><h3 id="build-it">Build it</h3><h4 id="notes">Notes</h4>')
    })

    it('h1, h5 and headings with attributes are left alone', () => {
        const html = '<h1>Title</h1><h5>Small</h5><h2 class="x">Styled</h2>'
        expect(addHeadingIds(html)).toBe(html)
    })

    it('the id comes from the text, without tags, entities decoded, accents folded', () => {
        expect(addHeadingIds('<h2>Hand over a file with <code>getAssets</code></h2>')).toBe('<h2 id="hand-over-a-file-with-getassets">Hand over a file with <code>getAssets</code></h2>')
        expect(addHeadingIds('<h2>Übergib &amp; prüfe</h2>')).toBe('<h2 id="ubergib-prufe">Übergib &amp; prüfe</h2>')
    })

    it('a repeated heading gets a numbered id, and the layout\'s own ids are never used', () => {
        expect(addHeadingIds('<h2>Setup</h2><h3>Setup</h3><h2>Main</h2>')).toBe('<h2 id="setup">Setup</h2><h3 id="setup-2">Setup</h3><h2 id="main-2">Main</h2>')
    })

    it('a heading without usable text gets no id', () => {
        expect(addHeadingIds('<h2>🚀</h2>')).toBe('<h2>🚀</h2>')
    })

    it('escaped headings inside code blocks are not touched', () => {
        const html = '<pre><code>&lt;h2&gt;Not a heading&lt;/h2&gt;</code></pre>'
        expect(addHeadingIds(html)).toBe(html)
    })

    it('getMetaData rewrites string content and keeps everything else', () => {
        const pages = [
            { content: '<h2>A</h2>', meta: { href: '/a.html' } },
            { meta: { href: '/b.html' } },
        ]
        const result = getMetaData({ app: {}, pagesData: pages })

        expect(result).toEqual([
            { content: '<h2 id="a">A</h2>', meta: { href: '/a.html' } },
            { meta: { href: '/b.html' } },
        ])
        expect(pages[0].content).toBe('<h2>A</h2>')
    })
})
