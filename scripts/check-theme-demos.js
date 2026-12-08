// Checks the built theme demos in public/themes/<group>/<name>/ (every DEMOS
// entry, blog and business): every page has exactly one robots meta, with
// noindex, carries the Nera note and nera.js.org's legal links, and every
// site-internal URL stays under its own demo's base path (so
// /themes/business/plain/ never reaches /themes/blog/plain/) and points at a
// file that exists; a contact form is switched off (every submit button
// disabled) and no page loads the form's client script; no page links a
// starter's placeholder web address at example.com; no demo ships a sitemap.xml or
// robots.txt. Run after `npm run build:demos`.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { srcsetUrls } from '@nera-static/plugin-utils/urls'
import { walkFiles } from '@nera-static/plugin-utils/files'
import { DEMOS, DROPPED_FILES, LEGAL_LINKS, NERA_ORIGIN, demoBasePath, demoOutputDir } from './theme-demos.js'

// Attributes whose value is one URL. `content` only counts when it holds a
// nera.js.org URL (og:url, og:image); its other values are plain text.
const URL_ATTRIBUTES = ['href', 'src', 'data-search-index', 'content', 'poster', 'action']
const ATTRIBUTE = /\s([a-z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi
const CSS_URL = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]+))\s*\)/gi
const ROBOTS = /<meta\s[^>]*name=["']robots["'][^>]*>/gi
const CONTACT_FORM = /<form\s[^>]*\bdata-contact-form\b/i
const SUBMIT = /<(?:button|input)\s[^>]*\btype=["']?submit\b[^>]*>/gi
const DISABLED = /\sdisabled(?:[\s=>/]|$)/i
const CLIENT_SCRIPT = /<script\s[^>]*\bsrc=["'][^"']*\/contact-form\.js(?:[?#][^"']*)?["']/i

const decode = (value) => value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', '\'')

// Every URL a page or stylesheet references: attributes, each `srcset`
// candidate, and `url()` in inline styles and <style> blocks.
export function pageUrls(html) {
    const urls = []
    for (const [, name, double, single] of html.matchAll(ATTRIBUTE)) {
        const value = decode(double ?? single)
        const attribute = name.toLowerCase()
        if (URL_ATTRIBUTES.includes(attribute)) {
            urls.push(value.trim())
        } else if (attribute === 'srcset') {
            urls.push(...srcsetUrls(value))
        }
    }
    return [...urls, ...cssUrls(html)].filter(Boolean)
}

export function cssUrls(css) {
    return [...css.matchAll(CSS_URL)].map(([, double, single, bare]) => (double ?? single ?? bare).trim())
}

// The site-internal path of a URL, or null for one that leaves the demo
// on purpose (another host, a fragment, nera.js.org's home and legal pages).
export function internalPath(url) {
    const allowed = [NERA_ORIGIN, `${NERA_ORIGIN}/`, ...LEGAL_LINKS.map(({ href }) => href)]
    if (allowed.includes(url)) {
        return null
    }
    if (url.startsWith(`${NERA_ORIGIN}/`)) {
        return url.slice(NERA_ORIGIN.length)
    }
    if (url.startsWith('/') && !url.startsWith('//')) {
        return url
    }
    return null
}

// The file under public/ a site path is served from.
export function servedFile(urlPath) {
    const clean = decodeURIComponent(urlPath.split(/[?#]/)[0])
    if (clean.endsWith('/')) {
        return `${clean}index.html`
    }
    return path.posix.extname(clean) ? clean : `${clean}.html`
}

function urlProblems(urls, demo, exists) {
    const base = `${demoBasePath(demo)}/`
    const problems = []
    for (const url of urls) {
        const urlPath = internalPath(url)
        if (urlPath === null) {
            continue
        }
        if (!urlPath.startsWith(base) && urlPath !== demoBasePath(demo)) {
            problems.push(`${url} is outside ${base}`)
        } else if (!exists(servedFile(urlPath === demoBasePath(demo) ? base : urlPath))) {
            problems.push(`${url} resolves to no file`)
        }
    }
    return problems
}

// The placeholder domain the starters use for every web address the site
// owner replaces (social profiles, `origin`).
const PLACEHOLDER_DOMAIN = 'example.com'

// Whether a URL is a web address (http or https) on the placeholder domain
// or below it. mailto: addresses there are allowed: the sample authors of
// the blog starters write to example.com, which links nowhere.
export function isPlaceholderUrl(url) {
    let parsed
    try {
        parsed = new URL(url, NERA_ORIGIN)
    } catch {
        return false
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return false
    }
    const host = parsed.hostname
    return host === PLACEHOLDER_DOMAIN || host.endsWith(`.${PLACEHOLDER_DOMAIN}`)
}

// A demo page links no starter placeholder web address at example.com (the
// demos empty the starters' social links, whose placeholders point there).
function placeholderProblems(urls) {
    return urls.filter(isPlaceholderUrl).map((url) => `${url} is a starter placeholder`)
}

// Problems of one demo page. `exists(publicPath)` says whether a file is
// served at that path (e.g. `/themes/blog/stack/index.html`).
export function checkDemoPage(html, demo, exists) {
    const problems = []
    const robots = html.match(ROBOTS) ?? []
    if (robots.length !== 1) {
        problems.push(`${robots.length} robots metas, expected exactly one`)
    } else if (!/content=["'][^"']*noindex/i.test(robots[0])) {
        problems.push('robots meta without noindex')
    }
    const note = `A demo of the ${demo.theme} theme for <a href="${NERA_ORIGIN}">Nera</a>`
    if (!html.includes(note)) {
        problems.push('no Nera note in the footer')
    }
    for (const { href } of LEGAL_LINKS) {
        if (!html.includes(`href="${href}"`)) {
            problems.push(`no link to ${href}`)
        }
    }
    const urls = pageUrls(html)
    return [
        ...problems,
        ...contactFormProblems(html),
        ...placeholderProblems(urls),
        ...urlProblems(urls, demo, exists),
    ]
}

// A tag with its attribute values emptied, so `class="btn disabled"` is no
// `disabled` attribute.
const withoutValues = (tag) => tag.replace(/"[^"]*"|'[^']*'/g, '""')

// A demo's contact form is shown but sends nothing (D2): on a page with the
// form every submit button is disabled, and no page loads the client script,
// which would open a mail client for the starter's placeholder recipient.
// The script rule holds on every page, so it also catches a starter that
// stops shipping the view the demo patches.
export function contactFormProblems(html) {
    const problems = []
    if (CONTACT_FORM.test(html)) {
        const submits = html.match(SUBMIT) ?? []
        if (!submits.length) {
            problems.push('contact form without a submit button')
        } else if (submits.some((tag) => !DISABLED.test(withoutValues(tag)))) {
            problems.push('contact form with an enabled submit button')
        }
    }
    if (CLIENT_SCRIPT.test(html)) {
        problems.push('loads the contact form\'s client script')
    }
    return problems
}

// Problems of one demo stylesheet: its root-absolute `url()`s (fonts,
// backgrounds). Relative ones resolve beside the file and stay in the demo.
export function checkDemoCss(css, demo, exists) {
    return urlProblems(cssUrls(css), demo, exists)
}

// Checks every demo under `publicDir`; returns `file: problem` lines.
export function checkDemos(publicDir) {
    const exists = (publicPath) => fs.existsSync(path.join(publicDir, publicPath))
    const problems = []
    for (const demo of Object.values(DEMOS)) {
        const dir = demoOutputDir(publicDir, demo)
        if (!fs.existsSync(path.join(dir, 'index.html'))) {
            problems.push(`${path.relative(publicDir, dir)}: demo not built`)
            continue
        }
        for (const file of DROPPED_FILES) {
            if (fs.existsSync(path.join(dir, file))) {
                const where = path.relative(publicDir, path.join(dir, file))
                problems.push(`${where}: a demo must not ship it (noindex pages, not the domain root)`)
            }
        }
        for (const file of walkFiles(dir, { dotfiles: true, ext: ['.html', '.css'] })) {
            const check = { '.html': checkDemoPage, '.css': checkDemoCss }[path.extname(file)]
            const name = path.relative(publicDir, file)
            for (const problem of check(fs.readFileSync(file, 'utf8'), demo, exists)) {
                problems.push(`${name}: ${problem}`)
            }
        }
    }
    return problems
}

export function main() {
    const publicDir = path.resolve(import.meta.dirname, '../public')
    const problems = checkDemos(publicDir)
    if (problems.length) {
        console.error(problems.join('\n'))
        console.error(`✗ Theme demos: ${problems.length} problem(s)`)
        process.exitCode = 1
        return
    }
    console.log(`✓ Theme demos: ${Object.keys(DEMOS).join(', ')} pass`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main()
}
