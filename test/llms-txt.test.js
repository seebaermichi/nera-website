import { describe, it, beforeEach, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { captureConsole, useSiteCwd } from '@nera-static/test-utils'
import { getAssets, getMetaData, absolutizeLinks, markdownPath } from '../plugins/llms-txt/index.js'

const ORIGIN = 'https://example.test'
const APP = { lang: 'en', origin: `${ORIGIN}/` }

let tmp
let warnings

function writePage(file, frontmatter, body) {
    const target = path.join(tmp, 'pages', file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, `---\n${frontmatter}\n---\n${body}`)
}

function meta(href, extra = {}) {
    return {
        meta: {
            href,
            dirname: path.posix.dirname(href),
            filename: path.posix.basename(href),
            lang: 'en',
            ...extra,
        },
    }
}

function build(pagesData, app = APP) {
    const assets = getAssets({ app, pagesData })
    const read = (file) => fs.readFileSync(assets.find(({ to }) => to === file).from, 'utf-8')
    return { assets, text: read('llms-full.txt'), index: read('llms.txt') }
}

// The parts of llms.txt between `## <name>` and the next heading.
function section(index, name) {
    const match = index.match(new RegExp(`^## ${name}\\n\\n([\\s\\S]*?)(?=\\n\\n## |\\n$)`, 'm'))
    return match ? match[1].split('\n') : null
}

const PLUGINS = [
    { name: 'Canonical links', package: '@nera-static/plugin-canonical-links', description: 'Adds <link> tags.', url: 'https://github.test/canonical' },
    { name: 'Tags', package: '@nera-static/plugin-tags', description: 'Tag pages.', url: 'https://github.test/tags' },
]

const THEMES = [
    { name: 'Plain', package: '@nera-static/theme-blog', audience: 'A plain blog.', demo: '/themes/blog/plain/', readme: 'https://github.test/theme-blog#readme' },
    { name: 'Business', package: '@nera-static/theme-business', audience: 'A business site.', readme: 'https://github.test/theme-business#readme' },
]

describe('llms-txt', () => {
    beforeEach(() => {
        tmp = useSiteCwd({ 'config/llms-txt.yaml': '' })
        warnings = captureConsole('warn')
    })

    it('reads a CRLF page as core does: the frontmatter is cut, the body kept', () => {
        fs.mkdirSync(path.join(tmp, 'pages/docs'), { recursive: true })
        fs.writeFileSync(path.join(tmp, 'pages/docs/index.md'), '---\r\ntitle: A\r\n---\r\n# A\r\n\r\nBody\r\n')

        const { text } = build([meta('/docs/index.html', { title: 'A', pagination_order: 1 })])

        expect(text).toBe(`# A\n\nSource: ${ORIGIN}/docs/index.html\n\nBody\n`)
    })

    it('absolutizeLinks rewrites root-relative targets only', () => {
        const input = '[a](/docs/x.html) [b](https://other.test/y) [c](//cdn.test/z) [d](rel.html)'
        expect(absolutizeLinks(input, ORIGIN)).toBe(`[a](${ORIGIN}/docs/x.html) [b](https://other.test/y) [c](//cdn.test/z) [d](rel.html)`)
    })

    it('getAssets writes llms.txt, llms-full.txt and each page .md to the cache and returns them for public/', () => {
        writePage('docs/index.md', 'title: Introduction', '# Documentation\n\nHello.\n')

        const { assets } = build([meta('/docs/index.html', { title: 'Introduction', pagination_order: 1 })])

        const cache = path.join(tmp, '.nera-cache/llms-txt')
        expect(assets).toEqual([
            { from: path.join(cache, 'llms.txt'), to: 'llms.txt' },
            { from: path.join(cache, 'llms-full.txt'), to: 'llms-full.txt' },
            { from: path.join(cache, 'pages/docs/index.md'), to: 'docs/index.md' },
        ])
        expect(fs.existsSync(path.join(tmp, 'public'))).toBe(false)
    })

    it('markdownPath maps a page href to its .md path relative to public/', () => {
        expect(markdownPath('/docs/cli.html')).toBe('docs/cli.md')
        expect(markdownPath('/tutorials/build-a-blog.html')).toBe('tutorials/build-a-blog.md')
    })

    it('each selected page gets its own .md, holding exactly its llms-full.txt section', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n\nDocs one, see [CLI](/docs/cli.html).\n')
        writePage('docs/cli.md', 'title: CLI\nlayout: pages/default.pug', '# CLI\n\nDocs two.\n')
        writePage('tutorials/blog.md', 'title: Blog', 'Tutorial one.\n')

        const { assets, text } = build([
            meta('/docs/index.html', { title: 'Intro', pagination_order: 1 }),
            meta('/docs/cli.html', { title: 'CLI', pagination_order: 2 }),
            meta('/tutorials/blog.html', { title: 'Blog', pagination_order: 1 }),
            meta('/tutorials/index.html', { title: 'Tutorials' }),
            meta('/de/docs/index.html', { title: 'Einführung', lang: 'de', pagination_order: 1 }),
            meta('/es/docs/cli.html', { title: 'CLI', lang: 'es', pagination_order: 2 }),
        ])

        const pageAssets = assets.filter(({ to }) => to.endsWith('.md'))
        expect(pageAssets.map(({ to }) => to)).toEqual(['docs/index.md', 'docs/cli.md', 'tutorials/blog.md'])
        const sections = pageAssets.map(({ from }) => fs.readFileSync(from, 'utf-8').replace(/\n$/, ''))
        expect(`${sections.join('\n\n')}\n`).toBe(text)
        expect(sections[0]).toBe(
            `# Intro\n\nSource: ${ORIGIN}/docs/index.html\n\nDocs one, see [CLI](${ORIGIN}/docs/cli.html).`,
        )
        expect(!sections[1].includes('layout:'), sections[1]).toBeTruthy()
    })

    it('a page removed since the last build leaves no .md in the cache', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n')
        writePage('docs/old.md', 'title: Old', '# Old\n')
        build([
            meta('/docs/index.html', { title: 'Intro', pagination_order: 1 }),
            meta('/docs/old.html', { title: 'Old', pagination_order: 2 }),
        ])

        build([meta('/docs/index.html', { title: 'Intro', pagination_order: 1 })])

        const cache = path.join(tmp, '.nera-cache/llms-txt/pages/docs')
        expect(fs.readdirSync(cache)).toEqual(['index.md'])
    })

    it('llms-full.txt orders docs, then the style guide, then tutorials, each by pagination_order', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n\nDocs one.\n')
        writePage('docs/cli.md', 'title: CLI', '# CLI\n\nDocs two.\n')
        writePage('docs/style-guide/index.md', 'title: Principle', '# Principle\n\nStyle one.\n')
        writePage('docs/style-guide/plugins.md', 'title: Plugins', '# Plugins\n\nStyle two.\n')
        writePage('tutorials/blog.md', 'title: Blog', 'Tutorial one.\n')
        writePage('tutorials/search.md', 'title: Search', 'Tutorial two.\n')

        const { text } = build([
            meta('/tutorials/search.html', { title: 'Search', pagination_order: 2 }),
            meta('/docs/style-guide/plugins.html', { title: 'Plugins', pagination_order: 2 }),
            meta('/docs/cli.html', { title: 'CLI', pagination_order: 10 }),
            meta('/tutorials/blog.html', { title: 'Blog', pagination_order: 1 }),
            meta('/docs/style-guide/index.html', { title: 'Principle', pagination_order: 1 }),
            meta('/docs/index.html', { title: 'Intro', pagination_order: 2 }),
        ])

        const order = ['Docs one.', 'Docs two.', 'Style one.', 'Style two.', 'Tutorial one.', 'Tutorial two.']
            .map((s) => text.indexOf(s))
        expect(order.every((pos) => pos !== -1), text).toBeTruthy()
        expect([...order].sort((a, b) => a - b)).toEqual(order)
        expect(text.startsWith('# Intro\n\nSource: https://example.test/docs/index.html\n\nDocs one.'), text).toBeTruthy()
    })

    it('a page without its own H1 gets its title as heading', () => {
        writePage('tutorials/blog.md', 'title: Build a blog', 'Body with a [link](/docs/index.html).\n')

        const { text } = build([meta('/tutorials/blog.html', { title: 'Build a blog', pagination_order: 1 })])

        expect(text).toBe(
            `# Build a blog\n\nSource: ${ORIGIN}/tutorials/blog.html\n\n`
            + `Body with a [link](${ORIGIN}/docs/index.html).\n`,
        )
    })

    it('frontmatter never reaches llms-full.txt, a body --- does', () => {
        writePage('docs/index.md', 'title: Intro\nsecret_key: frontmatter-only', '# Intro\n\n```yaml\n---\nlayout: x\n---\n```\n')

        const { text } = build([meta('/docs/index.html', { title: 'Intro', pagination_order: 1 })])

        expect(!text.includes('frontmatter-only'), text).toBeTruthy()
        expect(text.includes('```yaml\n---\nlayout: x\n---\n```'), text).toBeTruthy()
    })

    it('only English pages directly in /docs and /tutorials are included', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n\nEnglish.\n')

        const { text } = build([
            meta('/docs/index.html', { title: 'Intro', pagination_order: 1 }),
            meta('/de/docs/index.html', { title: 'Einführung', lang: 'de', pagination_order: 1 }),
            meta('/es/tutorials/blog.html', { title: 'Blog', lang: 'es', pagination_order: 1 }),
            meta('/docs/index.html', { title: 'Mislabelled', lang: 'de', pagination_order: 2 }),
            meta('/about.html', { title: 'About', pagination_order: 1 }),
        ])

        expect(text).toBe(`# Intro\n\nSource: ${ORIGIN}/docs/index.html\n\nEnglish.\n`)
    })

    it('a page without pagination_order is left out with a warning, the tutorials index silently', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n\nIn.\n')

        const { text } = build([
            meta('/docs/index.html', { title: 'Intro', pagination_order: 1 }),
            meta('/docs/draft.html', { title: 'Draft' }),
            meta('/docs/empty.html', { title: 'Empty', pagination_order: null }),
            meta('/tutorials/index.html', { title: 'Tutorials' }),
        ])

        expect(!text.includes('Draft'), text).toBeTruthy()
        const orderWarnings = warnings().filter((message) => message.includes('pagination_order'))
        expect(orderWarnings.length).toBe(2)
        expect(orderWarnings[0]).toMatch(/\/docs\/draft\.html has no pagination_order/)
        expect(orderWarnings[1]).toMatch(/\/docs\/empty\.html has no pagination_order/)
    })

    it('the origin falls back to nera.js.org when the site sets none', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n\nSee [CLI](/docs/cli.html).\n')

        const { text } = build([meta('/docs/index.html', { title: 'Intro', pagination_order: 1 })], { lang: 'en' })

        expect(text).toContain('Source: https://nera.js.org/docs/index.html')
        expect(text).toContain('[CLI](https://nera.js.org/docs/cli.html)')
    })

    it('the origin comes from app.origin, without its trailing slash', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n\nSee [CLI](/docs/cli.html).\n')

        const { text } = build(
            [meta('/docs/index.html', { title: 'Intro', pagination_order: 1 })],
            { lang: 'en', origin: 'https://app.example/' },
        )

        expect(text).toContain('Source: https://app.example/docs/index.html')
        expect(text).toContain('[CLI](https://app.example/docs/cli.html)')
    })

    it('the origin falls back to app_origin in config/canonical-links.yaml, the rule every Nera plugin shares', () => {
        fs.writeFileSync(path.join(tmp, 'config/canonical-links.yaml'), 'app_origin: https://canonical.example/\n')
        writePage('docs/index.md', 'title: Intro', '# Intro\n')

        const { text } = build([meta('/docs/index.html', { title: 'Intro', pagination_order: 1 })], { lang: 'en' })

        expect(text).toContain('Source: https://canonical.example/docs/index.html')
    })

    it('llms.txt opens with the configured H1 and the summary as one blockquote line', () => {
        fs.appendFileSync(path.join(tmp, 'config/llms-txt.yaml'), 'title: Example\nsummary: >\n    First line\n    and second.\n')

        const { index } = build([])

        expect(index.startsWith('# Example\n\n> First line and second.\n\n## '), index).toBeTruthy()
    })

    it('llms.txt falls back to the default title and summary without a config file', () => {
        fs.rmSync(path.join(tmp, 'config/llms-txt.yaml'))

        const { index } = build([], { lang: 'en' })

        expect(index.startsWith('# Nera\n\n> Nera is a lightweight, plugin-based static site generator for Node.js.\n\n'), index).toBeTruthy()
        expect(index.includes('(https://nera.js.org/llms-full.txt)'), index).toBeTruthy()
    })

    it('llms.txt lists Docs, Style guide, Tutorials, Plugins, Themes, CLI and Optional in that order', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n')
        writePage('docs/cli.md', 'title: CLI reference', '# CLI\n')
        writePage('docs/style-guide/index.md', 'title: Style guide', '# Style guide\n')
        writePage('tutorials/blog.md', 'title: Blog', 'Blog.\n')
        writePage('tutorials/search.md', 'title: Search', 'Search.\n')

        const { index } = build([
            meta('/tutorials/search.html', { title: 'Search', description: 'Add search.', pagination_order: 2 }),
            meta('/docs/cli.html', { title: 'CLI reference', description: 'The nera CLI.', pagination_order: 7 }),
            meta('/tutorials/blog.html', { title: 'Blog', description: 'Build a blog.', pagination_order: 1 }),
            meta('/docs/index.html', { title: 'Intro', description: 'What Nera is.', pagination_order: 1 }),
            meta('/docs/style-guide/index.html', { title: 'Style guide', description: 'One handwriting.', pagination_order: 1 }),
            meta('/de/docs/style-guide/index.html', { title: 'Styleguide', lang: 'de', description: 'Deutsch.', pagination_order: 1 }),
            meta('/tutorials/index.html', { title: 'Tutorials', description: 'All tutorials.' }),
            meta('/plugins/index.html', { title: 'Plugins', data: { plugins: PLUGINS } }),
            meta('/themes/index.html', { title: 'Themes', data: { themes: THEMES } }),
        ])

        const headings = index.split('\n').filter((line) => line.startsWith('## '))
        expect(headings).toEqual(['## Docs', '## Style guide', '## Tutorials', '## Plugins', '## Themes', '## CLI', '## Optional'])
        expect(section(index, 'Docs')).toEqual([
            `- [Intro](${ORIGIN}/docs/index.md): What Nera is.`,
            `- [CLI reference](${ORIGIN}/docs/cli.md): The nera CLI.`,
        ])
        expect(section(index, 'Style guide')).toEqual([
            `- [Style guide](${ORIGIN}/docs/style-guide/index.md): One handwriting.`,
        ])
        expect(section(index, 'Tutorials')).toEqual([
            `- [Blog](${ORIGIN}/tutorials/blog.md): Build a blog.`,
            `- [Search](${ORIGIN}/tutorials/search.md): Add search.`,
        ])
        expect(section(index, 'Plugins')).toEqual([
            '- [@nera-static/plugin-canonical-links](https://github.test/canonical): Adds <link> tags.',
            '- [@nera-static/plugin-tags](https://github.test/tags): Tag pages.',
        ])
        expect(section(index, 'Themes')).toEqual([
            `- [@nera-static/theme-blog](https://github.test/theme-blog#readme): A plain blog. Demo: ${ORIGIN}/themes/blog/plain/`,
            '- [@nera-static/theme-business](https://github.test/theme-business#readme): A business site.',
        ])
        expect(section(index, 'CLI')).toEqual([
            `- [CLI reference](${ORIGIN}/docs/cli.md): The nera CLI.`,
            '- [@nera-static/nera on npm](https://www.npmjs.com/package/@nera-static/nera): The one package a site depends on: the `nera` CLI with `new`, `build`, `dev`, `serve`, `validate`, `check` and `update`.',
        ])
        expect(section(index, 'Optional')).toEqual([
            `- [llms-full.txt](${ORIGIN}/llms-full.txt): Every English docs page, style guide page and tutorial `
            + 'above as one Markdown file, in reading order.',
        ])
        expect(warnings()).toEqual([])
    })

    it('llms.txt takes the plugins, the themes and the CLI page from the English pages only', () => {
        const { index } = build([
            meta('/de/themes/index.html', { lang: 'de', data: { themes: [{ package: '@nera-static/theme-de', audience: 'Deutsch.', readme: 'https://github.test/de' }] } }),
            meta('/themes/index.html', { lang: 'es', data: { themes: [{ package: '@nera-static/theme-mislabelled', audience: 'X.', readme: 'https://github.test/x' }] } }),
            meta('/de/plugins/index.html', { lang: 'de', data: { plugins: [{ package: '@nera-static/plugin-de', description: 'Deutsch.', url: 'https://github.test/de' }] } }),
            meta('/plugins/index.html', { lang: 'de', data: { plugins: [{ package: '@nera-static/plugin-mislabelled', description: 'X.', url: 'https://github.test/x' }] } }),
            meta('/de/docs/cli.html', { title: 'CLI', lang: 'de', description: 'Deutsch.' }),
        ])

        expect(section(index, 'Plugins')).toBe(null)
        expect(section(index, 'Themes')).toBe(null)
        expect(!index.includes('/de/'), index).toBeTruthy()
        expect(!index.includes('mislabelled'), index).toBeTruthy()
        expect(section(index, 'CLI')).toEqual([
            '- [@nera-static/nera on npm](https://www.npmjs.com/package/@nera-static/nera): The one package a site depends on: the `nera` CLI with `new`, `build`, `dev`, `serve`, `validate`, `check` and `update`.',
        ])
        expect(section(index, 'Docs')).toBe(null)
        expect(warnings()).toContainEqual(expect.stringMatching(/no plugins data on \/plugins\/index\.html/))
        expect(warnings().includes('⚠️ llms-txt: no themes data on /themes/index.html (page_data: themes, data/themes.yaml), the Themes section is left out of llms.txt'), warnings()).toBeTruthy()
    })

    it('a frontmatter catalog list without meta.data no longer feeds llms.txt', () => {
        const { index } = build([
            meta('/plugins/index.html', { title: 'Plugins', plugins: PLUGINS }),
            meta('/themes/index.html', { title: 'Themes', themes: THEMES }),
        ])

        expect(section(index, 'Plugins')).toBe(null)
        expect(section(index, 'Themes')).toBe(null)
        expect(warnings()).toEqual([
            '⚠️ llms-txt: no plugins data on /plugins/index.html (page_data: plugins, data/plugins.yaml), the Plugins section is left out of llms.txt',
            '⚠️ llms-txt: no themes data on /themes/index.html (page_data: themes, data/themes.yaml), the Themes section is left out of llms.txt',
        ])
    })

    it('every page link in llms.txt points at a .md file getAssets emits', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n')
        writePage('docs/cli.md', 'title: CLI', '# CLI\n')
        writePage('docs/style-guide/index.md', 'title: Style guide', '# Style guide\n')
        writePage('tutorials/blog.md', 'title: Blog', 'Blog.\n')

        const { assets, index } = build([
            meta('/docs/index.html', { title: 'Intro', description: 'Intro.', pagination_order: 1 }),
            meta('/docs/cli.html', { title: 'CLI', description: 'CLI.', pagination_order: 2 }),
            meta('/docs/style-guide/index.html', { title: 'Style guide', description: 'Style.', pagination_order: 1 }),
            meta('/tutorials/blog.html', { title: 'Blog', description: 'Blog.', pagination_order: 1 }),
        ])

        const linked = [...index.matchAll(/\]\((https:\/\/example\.test\/[^)]*\.md)\)/g)].map(([, url]) => url)
        expect(linked.length).toBe(5) // four pages, the CLI page twice (Docs and CLI)
        expect(linked.includes(`${ORIGIN}/docs/style-guide/index.md`), linked).toBeTruthy()
        const emitted = assets.map(({ to }) => `${ORIGIN}/${to}`)
        for (const url of linked) expect(emitted.includes(url), `${url} not emitted`).toBeTruthy()
        expect(!/\]\(https:\/\/example\.test\/[^)]*\.html\)/.test(index), index).toBeTruthy()
    })

    it('a CLI page left out of llms-full.txt is not linked under CLI', () => {
        const { index } = build([meta('/docs/cli.html', { title: 'CLI', description: 'CLI.' })])

        expect(section(index, 'CLI')).toEqual([
            '- [@nera-static/nera on npm](https://www.npmjs.com/package/@nera-static/nera): The one package a site depends on: the `nera` CLI with `new`, `build`, `dev`, `serve`, `validate`, `check` and `update`.',
        ])
        expect(!index.includes('docs/cli'), index).toBeTruthy()
    })

    it('an llms.txt item without a description is listed bare, with a warning', () => {
        writePage('docs/index.md', 'title: Intro', '# Intro\n')

        const { index } = build([
            meta('/docs/index.html', { title: 'Intro', pagination_order: 1 }),
            meta('/plugins/index.html', { data: { plugins: PLUGINS } }),
            meta('/themes/index.html', { data: { themes: THEMES } }),
        ])

        expect(section(index, 'Docs')).toEqual([`- [Intro](${ORIGIN}/docs/index.md)`])
        expect(warnings()).toEqual([`⚠️ llms-txt: ${ORIGIN}/docs/index.md has no description in llms.txt`])
    })

    it('getMetaData sets markdown_href on exactly the pages getAssets emits a .md for', () => {
        writePage('docs/cli.md', 'title: CLI', '# CLI\n')
        writePage('tutorials/blog.md', 'title: Blog', 'Blog.\n')
        writePage('docs/style-guide/index.md', 'title: Style guide', '# Style guide\n')
        const pagesData = [
            meta('/docs/cli.html', { title: 'CLI', pagination_order: 1 }),
            meta('/tutorials/blog.html', { title: 'Blog', pagination_order: 1 }),
            meta('/de/docs/cli.html', { title: 'CLI', lang: 'de', pagination_order: 1 }),
            meta('/docs/draft.html', { title: 'Draft' }),
            meta('/tutorials/index.html', { title: 'Tutorials' }),
            meta('/index.html', { title: 'Home' }),
            meta('/docs/style-guide/index.html', { title: 'Style guide', pagination_order: 1 }),
        ]

        const result = getMetaData({ app: { lang: 'en' }, pagesData })

        expect(Array.isArray(result)).toBeTruthy()
        const emitted = getAssets({ app: { lang: 'en' }, pagesData })
            .filter(({ to }) => to.endsWith('.md'))
            .map(({ to }) => `/${to}`)
        const linked = result.filter(({ meta }) => meta.markdown_href).map(({ meta }) => meta.markdown_href)
        expect(linked).toEqual(['/docs/cli.md', '/tutorials/blog.md', '/docs/style-guide/index.md'])
        expect(linked.sort()).toEqual(emitted.sort())
        for (const index of [2, 3, 4, 5]) expect(result[index]).toBe(pagesData[index])
    })

    it('getMetaData does not mutate pagesData and warns nothing itself', () => {
        const pagesData = [
            meta('/docs/cli.html', { title: 'CLI', pagination_order: 1 }),
            meta('/docs/draft.html', { title: 'Draft' }),
        ]

        const result = getMetaData({ app: { lang: 'en' }, pagesData })

        expect(result).not.toBe(pagesData)
        expect(result[0].meta).not.toBe(pagesData[0].meta)
        expect(pagesData[0].meta.markdown_href).toBe(undefined)
        expect(result[0].meta.title).toBe('CLI')
        expect(warnings()).toEqual([])
    })
})
