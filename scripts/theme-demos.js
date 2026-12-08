// Live demos of the themes under nera.js.org/themes/<group>/<name>.
// Each demo is scaffolded from its published starter (in the demo's variant,
// for a starter with several looks) into a temp site, the overrides below turn
// it into a demo (base path, noindex, nera.js.org's legal pages, a note in the
// footer, a contact form that sends nothing, no placeholder social links),
// and its build is copied into public/.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { walkFiles } from '@nera-static/plugin-utils/files'
import { parseDocument } from 'yaml'

export const NERA_ORIGIN = 'https://nera.js.org'

// The demos, by a unique id: it names the temp site and its image cache
// (`.theme-demos/{sites,cache}/<id>`), so it must not change for a demo that
// exists. `group` and `name` make the URL folder, `/themes/<group>/<name>`;
// `variant` is the starter's look, passed to `nera new --variant` when set.
export const DEMOS = Object.freeze({
    plain: { id: 'plain', group: 'blog', name: 'plain', starter: '@nera-static/starter-blog', theme: 'Plain' },
    stack: { id: 'stack', group: 'blog', name: 'stack', starter: '@nera-static/starter-stack', theme: 'Stack' },
    ansitz: { id: 'ansitz', group: 'blog', name: 'ansitz', starter: '@nera-static/starter-ansitz', theme: 'Ansitz' },
    umwege: { id: 'umwege', group: 'blog', name: 'umwege', starter: '@nera-static/starter-umwege', theme: 'Umwege' },
    'business-plain': {
        id: 'business-plain', group: 'business', name: 'plain',
        starter: '@nera-static/starter-business', variant: 'plain', theme: 'Plain',
    },
    werkbank: {
        id: 'werkbank', group: 'business', name: 'werkbank',
        starter: '@nera-static/starter-business', variant: 'werkbank', theme: 'Werkbank',
    },
    sprechzeit: {
        id: 'sprechzeit', group: 'business', name: 'sprechzeit',
        starter: '@nera-static/starter-business', variant: 'sprechzeit', theme: 'Sprechzeit',
    },
    tresen: {
        id: 'tresen', group: 'business', name: 'tresen',
        starter: '@nera-static/starter-business', variant: 'tresen', theme: 'Tresen',
    },
})

// nera.js.org's own legal pages, which every demo links instead of the
// starter's sample ones. The labels are the starters' translation keys.
export const LEGAL_LINKS = Object.freeze([
    { label: 'Imprint', href: `${NERA_ORIGIN}/legal-notice.html`, sample: '/imprint.html' },
    { label: 'Privacy', href: `${NERA_ORIGIN}/privacy.html`, sample: '/privacy.html' },
])

// The starter's sample legal pages: their placeholder address must not be
// reachable under nera.js.org.
const SAMPLE_LEGAL_PAGES = ['imprint.md', 'privacy.md']

const FOOTER_EXTRA = 'theme/views/partials/footer-extra.pug'
const HEAD_EXTRA = 'theme/views/partials/head-extra.pug'
const CONTACT_FORM_SEAM = 'theme/views/partials/contact-form.pug'
const SOCIAL_LINKS_YAML = 'config/social-media-links.yaml'

// The starter's copy of plugin-contact-form's view, which the demo switches
// off (starter-business ships one; the blog starters have no contact form).
export const CONTACT_FORM_VIEW = 'theme/views/vendor/plugin-contact-form/contact-form.pug'

// Every demo page stays out of search results. It goes through the
// head-extra seam, not `app.robots`: plugin-feed treats a site-wide noindex
// as "no page is a feed entry" and writes no feed.xml, which the themes link.
export const DEMO_ROBOTS = 'meta(name=\'robots\' content=\'noindex,follow\')'

// The starters' YAML style: 4-space indent, long lines left as they are.
const YAML_OUTPUT = Object.freeze({ indent: 4, lineWidth: 0 })

function parseYaml(source, file) {
    const doc = parseDocument(source)
    if (doc.errors.length) {
        throw new Error(`${file}: ${doc.errors[0].message}`)
    }
    return doc
}

export function demoBasePath(demo) {
    return `/themes/${demo.group}/${demo.name}`
}

// config/app.yaml: serve under the demo's base path and use nera.js.org as
// the origin of absolute URLs. The starter's `robots: index,follow` goes, so
// the themes render no robots meta of their own beside the seam's noindex.
export function demoAppYaml(source, demo) {
    const doc = parseYaml(source, 'config/app.yaml')
    doc.set('base_path', demoBasePath(demo))
    doc.delete('robots')
    doc.set('origin', NERA_ORIGIN)
    return doc.toString(YAML_OUTPUT)
}

// config/theme.yaml: the footer's legal links point at nera.js.org.
export function demoThemeYaml(source) {
    const doc = parseYaml(source, 'config/theme.yaml')
    doc.set('footer_links', doc.createNode(
        LEGAL_LINKS.map(({ label, href }) => ({ label, href })),
    ))
    return doc.toString(YAML_OUTPUT)
}

// The starter's consent text says that sending opens the visitor's mail
// program; the demo's form sends nothing, so only the link to the privacy
// notice stays. Only the English text: the starters scaffold English.
export const DEMO_CONSENT = `See our <a href="${NERA_ORIGIN}/privacy.html">privacy notice</a>.`

// config/app.yaml of a site with a contact form: its consent text, when it
// has one, is the demo's.
export function demoConsent(source) {
    const doc = parseYaml(source, 'config/app.yaml')
    if (doc.hasIn(['translations', 'en', 'contact_consent'])) {
        doc.setIn(['translations', 'en', 'contact_consent'], DEMO_CONSENT)
    }
    return doc.toString(YAML_OUTPUT)
}

// config/social-media-links.yaml: the starters' links are placeholders
// (example.com, `@your-name`), so the demo shows none. With an empty list the
// plugin adds nothing to `app` and its view renders no <nav>.
export function demoSocialLinksYaml(source) {
    const doc = parseYaml(source, 'config/social-media-links.yaml')
    doc.set('social_media_links', doc.createNode([]))
    return doc.toString(YAML_OUTPUT)
}

export function demoNote(demo) {
    return `p A demo of the ${demo.theme} theme for #[a(href='${NERA_ORIGIN}') Nera].`
}

// Appends `line` at a seam's top level once; the seam's content stays.
function appendToSeam(source, line) {
    if (source.split('\n').includes(line)) {
        return source
    }
    const body = source === '' || source.endsWith('\n') ? source : `${source}\n`
    return `${body}${line}\n`
}

// The footer-extra seam: the starter's content (the social links' include)
// stays, the demo note follows it.
export function demoFooterExtra(source, demo) {
    return appendToSeam(source, demoNote(demo))
}

// The head-extra seam: the starter's content (canonical link, JSON-LD)
// stays, the noindex meta follows it.
export function demoHeadExtra(source) {
    return appendToSeam(source, DEMO_ROBOTS)
}

// Links to the deleted sample legal pages go to nera.js.org's pages
// instead: Markdown links (starter-blog's home names them) and HTML hrefs
// (starter-business's contact_consent translation links the privacy page).
export function demoLegalLinks(source) {
    return LEGAL_LINKS.reduce(
        (text, { sample, href }) => text
            .replaceAll(`](${sample})`, `](${href})`)
            .replaceAll(`href="${sample}"`, `href="${href}"`),
        source,
    )
}

// starter-blog's home calls its legal pages placeholders; in the demo they
// are nera.js.org's real ones, so that clause goes and the advice stays.
const PLACEHOLDER_CLAUSE = new RegExp(
    /the \[imprint\]\([^)]*\) and the\s+\[privacy policy\]\([^)]*\)/.source
        + / are placeholders\.\s+Replace them/.source,
    'g',
)

export function demoLegalAdvice(markdown) {
    return markdown.replace(PLACEHOLDER_CLAUSE, 'replace them')
}

// The demo's contact form is shown but sends nothing: its submit button is
// disabled and the client script, which would open a mail client addressed to
// the starter's placeholder recipient, is not loaded. Each line must match
// exactly once, so a changed view fails the build instead of shipping a live
// form.
const SUBMIT_BUTTON = /^([ \t]*button\.contact-form__submit\(type='submit')\)/gm
const CLIENT_SCRIPT = /^[ \t]*script\(src='\/_nera\/contact-form\.js'\)[ \t]*(?:\n|$)/gm

// The disabled button looks it in every theme, without a theme style for
// `:disabled`.
export const DISABLED_SUBMIT_STYLE = 'opacity: 0.5; cursor: not-allowed'

// The note follows the form directly, so it gets its own space above.
export const CONTACT_FORM_NOTE = 'p(style=\'margin-top: 1.5rem\') This is a demo: the form is switched off and sends nothing.'

function replaceOnce(source, pattern, replacement, what) {
    const found = source.match(pattern)?.length ?? 0
    if (found !== 1) {
        throw new Error(`${CONTACT_FORM_VIEW}: expected the ${what} once, found it ${found} times`)
    }
    return source.replace(pattern, replacement)
}

export function demoContactForm(source) {
    const disabled = replaceOnce(
        source, SUBMIT_BUTTON, `$1, disabled, style='${DISABLED_SUBMIT_STYLE}')`, 'submit button',
    )
    return replaceOnce(disabled, CLIENT_SCRIPT, '', 'client script')
}

// The contact-form seam: the starter's include stays, the note follows it.
export function demoContactFormSeam(source) {
    return appendToSeam(source, CONTACT_FORM_NOTE)
}

function rewrite(file, transform) {
    fs.writeFileSync(file, transform(fs.readFileSync(file, 'utf8')))
}

// Like rewrite, for a seam the starter may not override (then it starts empty).
function rewriteSeam(file, transform) {
    const source = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, transform(source))
}

// Applies every override to a freshly scaffolded demo site in `siteDir`.
export function applyDemoOverrides(siteDir, demo) {
    rewrite(path.join(siteDir, 'config/app.yaml'), (text) => demoLegalLinks(demoAppYaml(text, demo)))
    rewrite(path.join(siteDir, 'config/theme.yaml'), demoThemeYaml)
    if (fs.existsSync(path.join(siteDir, SOCIAL_LINKS_YAML))) {
        rewrite(path.join(siteDir, SOCIAL_LINKS_YAML), demoSocialLinksYaml)
    }

    rewriteSeam(path.join(siteDir, FOOTER_EXTRA), (text) => demoFooterExtra(text, demo))
    rewriteSeam(path.join(siteDir, HEAD_EXTRA), demoHeadExtra)

    if (fs.existsSync(path.join(siteDir, CONTACT_FORM_VIEW))) {
        rewrite(path.join(siteDir, CONTACT_FORM_VIEW), demoContactForm)
        rewrite(path.join(siteDir, 'config/app.yaml'), demoConsent)
        rewriteSeam(path.join(siteDir, CONTACT_FORM_SEAM), demoContactFormSeam)
    }

    const pagesDir = path.join(siteDir, 'pages')
    for (const page of SAMPLE_LEGAL_PAGES) {
        fs.rmSync(path.join(pagesDir, page), { force: true })
    }
    for (const file of walkFiles(pagesDir, { ext: '.md' })) {
        rewrite(file, (text) => demoLegalAdvice(demoLegalLinks(text)))
    }
}

// The website's root, where `npm run build:demos` runs.
const WEBSITE = path.resolve(import.meta.dirname, '..')

// Temp sites and their image caches (git- and eslint-ignored). `sites/` is
// rebuilt on every run, `cache/` survives it (and is what CI caches).
export const DEMO_ROOT = path.join(WEBSITE, '.theme-demos')
const SITES = path.join(DEMO_ROOT, 'sites')
const CACHE = path.join(DEMO_ROOT, 'cache')

// Files a demo's build writes that it must not ship: a robots.txt below the
// domain root is ignored, and the sitemap would list only noindex pages.
export const DROPPED_FILES = Object.freeze(['sitemap.xml', 'robots.txt'])

// Where a demo's build lands in the website's own output.
export function demoOutputDir(publicDir, demo) {
    return path.join(publicDir, ...demoBasePath(demo).split('/').filter(Boolean))
}

function run(command, args, cwd) {
    const result = spawnSync(command, args, { cwd, stdio: 'inherit' })
    if (result.error) {
        throw result.error
    }
    if (result.status !== 0) {
        throw new Error(`${path.basename(command)} ${args.join(' ')} failed in ${cwd} (exit ${result.status})`)
    }
}

// A fresh site dir would refuse `nera new`; a missing cache is a cold build.
function moveIfPresent(from, to) {
    if (!fs.existsSync(from)) {
        return
    }
    fs.rmSync(to, { recursive: true, force: true })
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.renameSync(from, to)
}

// `nera new`'s arguments for a demo: its temp site is named by its id.
export function newArgs(demo) {
    const variant = demo.variant ? ['--variant', demo.variant] : []
    return ['new', demo.id, '--starter', demo.starter, ...variant, '--yes']
}

// Scaffolds, overrides and builds one demo, then copies its output into the
// website's public/. Returns the seconds it took.
export function buildDemo(demo, { publicDir = path.join(WEBSITE, 'public') } = {}) {
    const started = performance.now()
    const site = path.join(SITES, demo.id)
    const siteCache = path.join(site, '.nera-cache')
    const savedCache = path.join(CACHE, demo.id)

    fs.rmSync(site, { recursive: true, force: true })
    fs.mkdirSync(SITES, { recursive: true })
    run(path.join(WEBSITE, 'node_modules/.bin/nera'), newArgs(demo), SITES)

    applyDemoOverrides(site, demo)
    moveIfPresent(savedCache, siteCache)
    try {
        run(path.join(site, 'node_modules/.bin/nera'), ['build'], site)
    } finally {
        moveIfPresent(siteCache, savedCache)
    }

    for (const file of DROPPED_FILES) {
        fs.rmSync(path.join(site, 'public', file), { force: true })
    }
    const output = demoOutputDir(publicDir, demo)
    fs.rmSync(output, { recursive: true, force: true })
    fs.cpSync(path.join(site, 'public'), output, { recursive: true })
    return (performance.now() - started) / 1000
}

// Runs after the website's own build, which deletes public/.
export function main() {
    const publicDir = path.join(WEBSITE, 'public')
    if (!fs.existsSync(path.join(publicDir, 'index.html'))) {
        throw new Error('public/index.html is missing: run `npm run build` before `npm run build:demos`.')
    }
    const times = []
    for (const demo of Object.values(DEMOS)) {
        const seconds = buildDemo(demo, { publicDir })
        times.push(`${demo.id} ${seconds.toFixed(1)} s`)
        console.log(`✓ Demo ${demo.id} built into public${demoBasePath(demo)}/ in ${seconds.toFixed(1)} s`)
    }
    console.log(`Theme demos: ${times.join(', ')}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main()
}
