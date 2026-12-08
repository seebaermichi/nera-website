import { describe, it, expect } from 'vitest'
import { tempDir } from '@nera-static/test-utils'
import fs from 'node:fs'
import path from 'node:path'
import { DEMOS, demoOutputDir } from '../scripts/theme-demos.js'
import {
    checkDemoCss,
    checkDemoPage,
    checkDemos,
    contactFormProblems,
    internalPath,
    isPlaceholderUrl,
    pageUrls,
    servedFile,
} from '../scripts/check-theme-demos.js'

const SERVED = new Set([
    '/themes/blog/stack/index.html',
    '/themes/blog/stack/about.html',
    '/themes/blog/stack/feed.xml',
    '/themes/blog/stack/search-index.json',
    '/themes/blog/stack/css/main.css',
    '/themes/blog/stack/img/a-400.webp',
    '/themes/blog/stack/img/a-800.webp',
    '/themes/blog/stack/fonts/inter.woff2',
    '/themes/blog/plain/index.html',
    '/themes/business/plain/index.html',
    '/themes/business/plain/contact.html',
    '/themes/business/plainer/index.html',
])
const exists = (publicPath) => SERVED.has(publicPath)

const FOOTER = `<footer>
<a href="https://nera.js.org/legal-notice.html">Imprint</a>
<a href="https://nera.js.org/privacy.html">Privacy</a>
<p>A demo of the Stack theme for <a href="https://nera.js.org">Nera</a>.</p>
</footer>`

const GOOD = `<!doctype html><html lang="en"><head>
<meta name="robots" content="noindex,follow">
<link rel="stylesheet" href="/themes/blog/stack/css/main.css">
<link rel="alternate" type="application/rss+xml" href="/themes/blog/stack/feed.xml">
<link rel="canonical" href="https://nera.js.org/themes/blog/stack/about.html">
<meta property="og:url" content="https://nera.js.org/themes/blog/stack/">
<style>@font-face { src: url('/themes/blog/stack/fonts/inter.woff2') }</style>
</head><body>
<a href="/themes/blog/stack/">Home</a>
<a href="/themes/blog/stack/about.html#team">About</a>
<a href="https://github.com/seebaermichi">GitHub</a>
<a href="#top">Top</a>
<div data-search-index="/themes/blog/stack/search-index.json"></div>
<img src="/themes/blog/stack/img/a-800.webp" srcset="/themes/blog/stack/img/a-400.webp 400w,
    /themes/blog/stack/img/a-800.webp 800w">
${FOOTER}
</body></html>`

const BAD = `<!doctype html><html lang="en"><head>
<meta name="robots" content="index,follow">
<link rel="stylesheet" href="/css/main.css">
<link rel="alternate" href="/themes/blog/stack/feed.rss">
<link rel="canonical" href="https://nera.js.org/about.html">
</head><body>
<div style="background: url(/images/hero.jpg)" data-search-index="/search-index.json"></div>
<img srcset="/themes/blog/stack/img/a-400.webp 400w, /img/a-800.webp 800w">
<a href="https://nera.js.org/imprint.html">Imprint</a>
</body></html>`

describe('check-theme-demos', () => {
    it('a good demo page has no problems', () => {
        expect(checkDemoPage(GOOD, DEMOS.stack, exists)).toEqual([])
    })

    it('a bad demo page reports every problem, links outside <a href> included', () => {
        expect(checkDemoPage(BAD, DEMOS.stack, exists)).toEqual([
            'robots meta without noindex',
            'no Nera note in the footer',
            'no link to https://nera.js.org/legal-notice.html',
            'no link to https://nera.js.org/privacy.html',
            '/css/main.css is outside /themes/blog/stack/',
            '/themes/blog/stack/feed.rss resolves to no file',
            'https://nera.js.org/about.html is outside /themes/blog/stack/',
            '/search-index.json is outside /themes/blog/stack/',
            '/img/a-800.webp is outside /themes/blog/stack/',
            'https://nera.js.org/imprint.html is outside /themes/blog/stack/',
            '/images/hero.jpg is outside /themes/blog/stack/',
        ])
    })

    it('exactly one robots meta: none and two are both problems', () => {
        const none = GOOD.replace('<meta name="robots" content="noindex,follow">', '')
        const two = GOOD.replace('</head>', '<meta name="robots" content="index,follow"></head>')
        expect(checkDemoPage(none, DEMOS.stack, exists)).toEqual(['0 robots metas, expected exactly one'])
        expect(checkDemoPage(two, DEMOS.stack, exists)).toEqual(['2 robots metas, expected exactly one'])
    })

    it('a stylesheet\'s root-absolute url()s are checked, relative ones are not', () => {
        const css = `@font-face { src: url("/themes/blog/stack/fonts/inter.woff2") }
.a { background: url(../img/x.png) } .b { background: url('/fonts/x.woff2') }`
        expect(checkDemoCss(css, DEMOS.stack, exists)).toEqual(['/fonts/x.woff2 is outside /themes/blog/stack/'])
    })

    it('srcset candidates and entities are read as URLs', () => {
        expect(pageUrls('<img srcset="/a.webp 1x, /b.webp 2x" src="/c?x=1&amp;y=2">')).toEqual(['/a.webp', '/b.webp', '/c?x=1&y=2'])
    })

    it('internal paths and the files they are served from', () => {
        expect(internalPath('https://nera.js.org')).toBe(null)
        expect(internalPath('https://nera.js.org/privacy.html')).toBe(null)
        expect(internalPath('//cdn.example.com/x.js')).toBe(null)
        expect(internalPath('https://nera.js.org/themes/blog/x/')).toBe('/themes/blog/x/')
        expect(servedFile('/themes/blog/x/')).toBe('/themes/blog/x/index.html')
        expect(servedFile('/themes/blog/x/about?a=1#b')).toBe('/themes/blog/x/about.html')
        expect(servedFile('/themes/blog/x/feed.xml')).toBe('/themes/blog/x/feed.xml')
    })

    // A demo home with no site-internal URL: only the robots meta, the note and
    // the legal links checkDemoPage asks for.
    const minimalHome = (demo) => `<!doctype html><html lang="en"><head>
<meta name="robots" content="noindex,follow">
</head><body>
${FOOTER.replace('Stack', demo.theme)}
</body></html>`

    it('a demo that ships a sitemap.xml or robots.txt is a problem', () => {
        const publicDir = tempDir('theme-demos-public-')
        for (const demo of Object.values(DEMOS)) {
            const dir = demoOutputDir(publicDir, demo)
            fs.mkdirSync(dir, { recursive: true })
            fs.writeFileSync(path.join(dir, 'index.html'), minimalHome(demo))
        }
        expect(checkDemos(publicDir)).toEqual([])

        const stack = demoOutputDir(publicDir, DEMOS.stack)
        fs.writeFileSync(path.join(stack, 'sitemap.xml'), '<urlset/>')
        fs.writeFileSync(path.join(stack, 'robots.txt'), 'User-agent: *')
        expect(checkDemos(publicDir)).toEqual([
            'themes/blog/stack/sitemap.xml: a demo must not ship it (noindex pages, not the domain root)',
            'themes/blog/stack/robots.txt: a demo must not ship it (noindex pages, not the domain root)',
        ])
    })
    it('checks the pages and stylesheets in every subfolder, dot folders too', () => {
        const publicDir = tempDir('theme-demos-public-')
        for (const demo of Object.values(DEMOS)) {
            const dir = demoOutputDir(publicDir, demo)
            fs.mkdirSync(dir, { recursive: true })
            fs.writeFileSync(path.join(dir, 'index.html'), minimalHome(demo))
        }
        const stack = demoOutputDir(publicDir, DEMOS.stack)
        fs.mkdirSync(path.join(stack, 'blog/2026'), { recursive: true })
        fs.writeFileSync(path.join(stack, 'blog/2026/post.html'), '<p>no footer</p>')
        fs.mkdirSync(path.join(stack, '.well-known'))
        fs.writeFileSync(path.join(stack, '.well-known/x.css'), "a { background: url('/missing.png') }")
        const problems = checkDemos(publicDir)
        expect(problems.some((line) => line.startsWith('themes/blog/stack/blog/2026/post.html: '))).toBe(true)
        expect(problems.some((line) => line.startsWith('themes/blog/stack/.well-known/x.css: '))).toBe(true)
    })

    // Business-Plain lives at /themes/business/plain/, next to the blog's
    // Plain at /themes/blog/plain/: the base path is the group and the name,
    // with a trailing slash, so neither a sibling group nor a longer name
    // passes as inside.
    const businessPage = (body) => `<!doctype html><html lang="en"><head>
<meta name="robots" content="noindex,follow">
</head><body>
${body}
${FOOTER.replace('Stack', DEMOS['business-plain'].theme)}
</body></html>`

    it('a business demo stays under its own group and name', () => {
        const demo = DEMOS['business-plain']
        expect(checkDemoPage(businessPage(`<a href="/themes/business/plain/">Home</a>
<a href="/themes/business/plain">Home</a>
<a href="https://nera.js.org/themes/business/plain/contact.html">Contact</a>`), demo, exists)).toEqual([])
        expect(checkDemoPage(businessPage(`<a href="/themes/blog/plain/">Blog</a>
<a href="/themes/business/plainer/">Other</a>
<a href="/themes/business/">Group</a>`), demo, exists)).toEqual([
            '/themes/blog/plain/ is outside /themes/business/plain/',
            '/themes/business/plainer/ is outside /themes/business/plain/',
            '/themes/business/ is outside /themes/business/plain/',
        ])
    })

    const FORM = `<form class="contact-form" novalidate data-contact-form>
<input name="email" type="email">
<button class="contact-form__submit" type="submit" disabled>Send</button>
</form>`

    it('a switched-off contact form has no problems', () => {
        expect(contactFormProblems(FORM)).toEqual([])
        expect(checkDemoPage(businessPage(FORM), DEMOS['business-plain'], exists)).toEqual([])
    })

    it('a contact form that could send is a problem', () => {
        const enabled = FORM.replace(' disabled>', '>')
        expect(contactFormProblems(enabled)).toEqual(['contact form with an enabled submit button'])
        expect(contactFormProblems(enabled.replace('class="contact-form__submit"', 'class="btn disabled"')))
            .toEqual(['contact form with an enabled submit button'])
        expect(contactFormProblems(FORM.replace(/<button[^]*<\/button>/, '<input type=submit>')))
            .toEqual(['contact form with an enabled submit button'])
        expect(contactFormProblems(FORM.replace(/<button[^]*<\/button>/, '')))
            .toEqual(['contact form without a submit button'])
    })

    it('the client script is a problem on any page, with or without the form', () => {
        const script = '<script src="/themes/business/plain/_nera/contact-form.js?v=1" defer></script>'
        expect(contactFormProblems(`${FORM}${script}`)).toEqual(['loads the contact form\'s client script'])
        expect(contactFormProblems(`<p>No form</p>${script}`)).toEqual(['loads the contact form\'s client script'])
        expect(contactFormProblems('<script type="application/json" data-contact-config>{}</script>')).toEqual([])
    })

    it('a web link to the starters\' placeholder domain is a problem, a mailto: address there is not', () => {
        const social = '<nav class="social-media-links"><a href="https://example.com/@your-name">Mastodon</a></nav>'
        expect(checkDemoPage(GOOD.replace('</footer>', `${social}</footer>`), DEMOS.stack, exists))
            .toEqual(['https://example.com/@your-name is a starter placeholder'])
        expect(checkDemoPage(businessPage('<a href="mailto:hello@example.com">Mail</a>'), DEMOS['business-plain'], exists))
            .toEqual([])
    })

    it('placeholder URLs: web addresses on example.com and its subdomains, not look-alikes or mail', () => {
        expect(isPlaceholderUrl('https://example.com')).toBe(true)
        expect(isPlaceholderUrl('http://www.example.com/x')).toBe(true)
        expect(isPlaceholderUrl('//cdn.example.com/x.js')).toBe(true)
        expect(isPlaceholderUrl('HTTPS://WWW.EXAMPLE.COM/')).toBe(true)
        expect(isPlaceholderUrl('mailto:hello@example.com')).toBe(false)
        expect(isPlaceholderUrl('https://notexample.com/')).toBe(false)
        expect(isPlaceholderUrl('https://example.com.evil.org/')).toBe(false)
        expect(isPlaceholderUrl('https://mastodon.social/@example')).toBe(false)
        expect(isPlaceholderUrl('/themes/blog/stack/example.com.html')).toBe(false)
        expect(isPlaceholderUrl('noindex,follow')).toBe(false)
    })
})
