import { describe, it, expect } from 'vitest'
import { wrapTables, getMetaData } from '../plugins/table-scroll/index.js'

const TABLE = '<table>\n<thead>\n<tr>\n<th>Plugin</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>search</td>\n</tr>\n</tbody>\n</table>'

describe('table-scroll', () => {
    it('a Markdown table is wrapped in a .table-scroll box', () => {
        expect(wrapTables(`<p>Before</p>\n${TABLE}\n<p>After</p>`))
            .toBe(`<p>Before</p>\n<div class="table-scroll">${TABLE}</div>\n<p>After</p>`)
    })

    it('every table on a page gets its own box', () => {
        expect(wrapTables(`${TABLE}\n${TABLE}`))
            .toBe(`<div class="table-scroll">${TABLE}</div>\n<div class="table-scroll">${TABLE}</div>`)
    })

    it('a table with attributes and an escaped table in code are left alone', () => {
        const html = '<table class="x"><tr><td>1</td></tr></table><pre><code>&lt;table&gt;&lt;/table&gt;</code></pre>'
        expect(wrapTables(html)).toBe(html)
    })

    it('getMetaData rewrites string content and keeps everything else', () => {
        const pages = [
            { content: TABLE, meta: { href: '/a.html' } },
            { meta: { href: '/b.html' } },
        ]
        const result = getMetaData({ app: {}, pagesData: pages })

        expect(result).toEqual([
            { content: `<div class="table-scroll">${TABLE}</div>`, meta: { href: '/a.html' } },
            { meta: { href: '/b.html' } },
        ])
        expect(pages[0].content).toBe(TABLE)
    })
})
