import { describe, it, expect } from 'vitest'
import { tempDir } from '@nera-static/test-utils'
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import {
    CONTACT_FORM_NOTE,
    CONTACT_FORM_VIEW,
    DEMOS,
    DEMO_CONSENT,
    DISABLED_SUBMIT_STYLE,
    DEMO_ROBOTS,
    applyDemoOverrides,
    demoAppYaml,
    demoBasePath,
    demoConsent,
    demoContactForm,
    demoContactFormSeam,
    demoFooterExtra,
    demoHeadExtra,
    demoLegalAdvice,
    demoLegalLinks,
    demoNote,
    demoSocialLinksYaml,
    demoThemeYaml,
    newArgs,
} from '../scripts/theme-demos.js'

// Real files of @nera-static/starter-blog 1.4.0 (legal pages as stubs).
const FIXTURE = path.join(import.meta.dirname, 'fixtures/starter-blog')
const fixture = (file) => fs.readFileSync(path.join(FIXTURE, file), 'utf8')

// Real files of @nera-static/starter-business 2.0.0, as `nera new --variant
// werkbank` lays them out: variants/werkbank/config/app.yaml and
// pages/contact.md at the root (legal pages as stubs).
const BUSINESS = path.join(import.meta.dirname, 'fixtures/starter-business')
const business = (file) => fs.readFileSync(path.join(BUSINESS, file), 'utf8')

const SUBMIT = 'button.contact-form__submit(type=\'submit\') #{tr(cf.submitLabel)}'
const SCRIPT = 'script(src=\'/_nera/contact-form.js\')'

const without = (object, ...keys) =>
    Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key)))

const LEGAL_LINKS = [
    { label: 'Imprint', href: 'https://nera.js.org/legal-notice.html' },
    { label: 'Privacy', href: 'https://nera.js.org/privacy.html' },
]

describe('theme-demos', () => {
    it('every demo names its id, group, folder, starter and theme', () => {
        expect(Object.keys(DEMOS)).toEqual([
            'plain', 'stack', 'ansitz', 'umwege', 'business-plain', 'werkbank', 'sprechzeit', 'tresen',
        ])
        for (const [id, demo] of Object.entries(DEMOS)) {
            expect(demo.id).toBe(id)
            expect(demo.group).toMatch(/^(blog|business)$/)
            expect(demo.name).toMatch(/^[a-z]+$/)
            expect(demo.starter).toMatch(/^@nera-static\/starter-[a-z]+$/)
            expect(demo.theme).toBeTruthy()
        }
    })

    it('no two demos share a URL folder', () => {
        const paths = Object.values(DEMOS).map(demoBasePath)
        expect(new Set(paths).size).toBe(paths.length)
    })

    it('the blog demos keep their ids, folders and base paths', () => {
        for (const id of ['plain', 'stack', 'ansitz', 'umwege']) {
            expect(DEMOS[id]).toMatchObject({ id, group: 'blog', name: id })
            expect(DEMOS[id].variant).toBeUndefined()
            expect(demoBasePath(DEMOS[id])).toBe(`/themes/blog/${id}`)
        }
    })

    it('the business demos are starter-business\'s four variants under /themes/business/<variant>', () => {
        for (const [id, variant] of [
            ['business-plain', 'plain'], ['werkbank', 'werkbank'], ['sprechzeit', 'sprechzeit'], ['tresen', 'tresen'],
        ]) {
            expect(DEMOS[id]).toMatchObject({
                id, group: 'business', name: variant, starter: '@nera-static/starter-business', variant,
            })
            expect(demoBasePath(DEMOS[id])).toBe(`/themes/business/${variant}`)
            expect(newArgs(DEMOS[id])).toEqual([
                'new', id, '--starter', '@nera-static/starter-business', '--variant', variant, '--yes',
            ])
        }
        expect(DEMOS['business-plain'].theme).toBe('Plain')
    })

    it('the base path is /themes/<group>/<name>, independent of the id', () => {
        const demo = { id: 'business-plain', group: 'business', name: 'plain' }
        expect(demoBasePath(demo)).toBe('/themes/business/plain')
    })

    it('nera new gets the id as folder, and --variant only when the demo has one', () => {
        expect(newArgs(DEMOS.stack)).toEqual(['new', 'stack', '--starter', '@nera-static/starter-stack', '--yes'])
        const demo = { id: 'werkbank', starter: '@nera-static/starter-business', variant: 'werkbank' }
        expect(newArgs(demo)).toEqual([
            'new', 'werkbank', '--starter', '@nera-static/starter-business', '--variant', 'werkbank', '--yes',
        ])
    })

    it('app.yaml gets the base path and nera.js.org, loses robots, every other key stays', () => {
        const source = fixture('config/app.yaml')
        const result = demoAppYaml(source, DEMOS.stack)
        const before = parse(source)
        const after = parse(result)

        expect(before.robots).toBe('index,follow')
        expect(after.base_path).toBe('/themes/blog/stack')
        expect('robots' in after).toBe(false)
        expect(after.origin).toBe('https://nera.js.org')
        expect(without(after, 'base_path', 'origin')).toEqual(without(before, 'robots', 'origin'))
    })

    it('app.yaml: origin is replaced in place, robots removed, nothing added twice', () => {
        const result = demoAppYaml(fixture('config/app.yaml'), DEMOS.plain)
        expect(result).not.toMatch(/^robots:/m)
        expect(result.match(/^origin:/gm).length).toBe(1)
        expect(result.match(/^base_path:/gm).length).toBe(1)
        expect(result).not.toMatch(/example\.com/)
        expect(demoAppYaml(result, DEMOS.plain)).toBe(result)
    })

    it('app.yaml keeps its comments and its 4-space indent', () => {
        const result = demoAppYaml(fixture('config/app.yaml'), DEMOS.plain)
        expect(result).toMatch(/^# Replace with your site's real address before you deploy/m)
        expect(result).toMatch(/^ {8}# footer_links labels \(config\/theme\.yaml\)$/m)
        expect(result).toMatch(/^ {4}en:$/m)
    })

    it('a YAML error is reported, not written back', () => {
        expect(() => demoAppYaml('lang: [en', DEMOS.plain)).toThrow(/config\/app\.yaml/)
    })

    it('theme.yaml: footer_links point at nera.js.org, every other key and comment stays', () => {
        const source = fixture('config/theme.yaml')
        const result = demoThemeYaml(source)
        expect(parse(result).footer_links).toEqual(LEGAL_LINKS)
        expect(without(parse(result), 'footer_links')).toEqual(without(parse(source), 'footer_links'))
        expect(result.match(/^footer_links:/gm).length).toBe(1)
        expect(result).toMatch(/^# Labels the legal checks of `nera check` recognise/m)
        expect(result).toMatch(/^ {4}# The tag whose newest four posts the home page lists$/m)
    })

    it('the demo note is appended at the seam\'s top level, after the social links', () => {
        const source = fixture('theme/views/partials/footer-extra.pug')
        const result = demoFooterExtra(source, DEMOS.ansitz)
        const lines = result.trimEnd().split('\n')

        expect(result.startsWith(source)).toBeTruthy()
        expect(lines.at(-2)).toBe('include /vendor/plugin-social-media-links/social-media-links')
        expect(lines.at(-1)).toBe('p A demo of the Ansitz theme for #[a(href=\'https://nera.js.org\') Nera].')
        expect(demoNote(DEMOS.ansitz)).toBe(lines.at(-1))
        expect(result.endsWith('\n')).toBeTruthy()
    })

    it('the demo note is added once, also to a seam without a final newline or content', () => {
        const note = demoNote(DEMOS.umwege)
        const once = demoFooterExtra('include x', DEMOS.umwege)
        expect(once).toBe(`include x\n${note}\n`)
        expect(demoFooterExtra(once, DEMOS.umwege)).toBe(once)
        expect(demoFooterExtra('', DEMOS.umwege)).toBe(`${note}\n`)
    })

    it('the noindex meta is appended at the head seam\'s top level, after its includes', () => {
        const source = fixture('theme/views/partials/head-extra.pug')
        const result = demoHeadExtra(source)
        const lines = result.trimEnd().split('\n')

        expect(result.startsWith(source)).toBeTruthy()
        expect(lines.at(-2)).toBe('include /vendor/plugin-structured-data/index')
        expect(lines.at(-1)).toBe('meta(name=\'robots\' content=\'noindex,follow\')')
        expect(DEMO_ROBOTS).toBe(lines.at(-1))
        expect(demoHeadExtra(result)).toBe(result)
        expect(demoHeadExtra('')).toBe(`${DEMO_ROBOTS}\n`)
    })

    it('links to the sample legal pages go to nera.js.org\'s pages', () => {
        const result = demoLegalLinks(fixture('pages/index.md'))
        expect(result).toMatch(/\[imprint\]\(https:\/\/nera\.js\.org\/legal-notice\.html\)/)
        expect(result).toMatch(/\[privacy policy\]\(https:\/\/nera\.js\.org\/privacy\.html\)/)
        expect(result).not.toMatch(/\]\(\/(imprint|privacy)\.html\)/)
        expect(result).toMatch(/\[about\]\(\/about\.html\)/)
    })

    it('the home no longer calls the legal pages placeholders, the advice stays', () => {
        const source = fixture('pages/index.md')
        expect(source).toMatch(/are placeholders\./)
        const result = demoLegalAdvice(demoLegalLinks(source))
        expect(result).not.toMatch(/placeholder/i)
        expect(result).toMatch(
            /^3\. \*\*The legal pages:\*\* replace them with your\n {3}own texts before you publish\.$/m,
        )
        expect(demoLegalAdvice(result)).toBe(result)
        // only that clause changes: the rest of the home is the starter's
        expect(result.replace(/^3\..*\n.*\n/m, '')).toBe(demoLegalLinks(source).replace(/^3\..*\n.*\n.*\n/m, ''))
    })

    it('applyDemoOverrides rewrites the configs and the seam, and deletes the sample legal pages', () => {
        const site = tempDir('theme-demo-')
        fs.cpSync(FIXTURE, site, { recursive: true })

        applyDemoOverrides(site, DEMOS.plain)

        const read = (file) => fs.readFileSync(path.join(site, file), 'utf8')
        expect(parse(read('config/app.yaml')).base_path).toBe('/themes/blog/plain')
        expect(parse(read('config/theme.yaml')).footer_links).toEqual(LEGAL_LINKS)
        expect('robots' in parse(read('config/app.yaml'))).toBe(false)
        expect(read('theme/views/partials/footer-extra.pug').endsWith(`${demoNote(DEMOS.plain)}\n`)).toBeTruthy()
        expect(read('theme/views/partials/head-extra.pug').endsWith(`${DEMO_ROBOTS}\n`)).toBeTruthy()
        expect(fs.existsSync(path.join(site, 'pages/imprint.md'))).toBe(false)
        expect(fs.existsSync(path.join(site, 'pages/privacy.md'))).toBe(false)
        expect(read('pages/index.md')).not.toMatch(/\]\(\/(imprint|privacy)\.html\)/)
        expect(read('pages/index.md')).not.toMatch(/placeholder/i)
    })

    it('applyDemoOverrides creates the seams when the starter has none', () => {
        const site = tempDir('theme-demo-')
        fs.cpSync(path.join(FIXTURE, 'config'), path.join(site, 'config'), { recursive: true })
        fs.mkdirSync(path.join(site, 'pages'))

        applyDemoOverrides(site, DEMOS.stack)

        const seam = (name) => fs.readFileSync(path.join(site, `theme/views/partials/${name}.pug`), 'utf8')
        expect(seam('footer-extra')).toBe(`${demoNote(DEMOS.stack)}\n`)
        expect(seam('head-extra')).toBe(`${DEMO_ROBOTS}\n`)
    })

    it('HTML hrefs to the sample legal pages go to nera.js.org too (business contact_consent)', () => {
        const result = demoLegalLinks(business('config/app.yaml'))
        expect(business('config/app.yaml')).toMatch(/href="\/privacy\.html"/)
        expect(result).toMatch(/<a href="https:\/\/nera\.js\.org\/privacy\.html">privacy notice<\/a>/)
        expect(result).not.toMatch(/href="\/(imprint|privacy)\.html"/)
        expect(parse(result).translations.en.contact_consent).toBe(
            'Sending opens your own email program; nothing is sent by this website. '
            + 'See our <a href="https://nera.js.org/privacy.html">privacy notice</a>.',
        )
    })

    it('the contact form view: submit disabled, client script gone, everything else stays', () => {
        const source = business(CONTACT_FORM_VIEW)
        expect(source.split('\n').filter((line) => line.trim() === SUBMIT)).toHaveLength(1)
        expect(source.split('\n').filter((line) => line.trim() === SCRIPT)).toHaveLength(1)

        const result = demoContactForm(source)
        expect(result).not.toContain(SCRIPT)
        const disabled = 'button.contact-form__submit(type=\'submit\', disabled, '
            + 'style=\'opacity: 0.5; cursor: not-allowed\') #{tr(cf.submitLabel)}'
        expect(DISABLED_SUBMIT_STYLE).toBe('opacity: 0.5; cursor: not-allowed')
        expect(result.split('\n')).toContain(`        ${disabled}`)
        expect(result).toBe(source
            .replace(SUBMIT, disabled)
            .replace(`    ${SCRIPT}\n`, ''))
    })

    it('the contact form view must hold the button and the script exactly once', () => {
        const source = business(CONTACT_FORM_VIEW)
        const noScript = source.replace(SCRIPT, '')
        const twoButtons = source.replace(SUBMIT, `${SUBMIT}\n        ${SUBMIT}`)
        const noButton = source.replace(SUBMIT, 'button.contact-form__send(type=\'submit\')')

        expect(() => demoContactForm(noScript)).toThrow(/expected the client script once, found it 0 times/)
        expect(() => demoContactForm(twoButtons)).toThrow(/expected the submit button once, found it 2 times/)
        expect(() => demoContactForm(noButton)).toThrow(/plugin-contact-form\/contact-form\.pug/)
        // the script as the very last line, without a final newline
        expect(demoContactForm(source.trimEnd())).not.toContain(SCRIPT)
    })

    it('the contact form seam: the include stays, the demo note follows it once', () => {
        const source = business('theme/views/partials/contact-form.pug')
        const result = demoContactFormSeam(source)
        const lines = result.trimEnd().split('\n')

        expect(result.startsWith(source)).toBeTruthy()
        expect(lines.at(-2)).toBe('include /vendor/plugin-contact-form/contact-form')
        expect(lines.at(-1)).toBe(
            'p(style=\'margin-top: 1.5rem\') This is a demo: the form is switched off and sends nothing.',
        )
        expect(CONTACT_FORM_NOTE).toBe(lines.at(-1))
        expect(demoContactFormSeam(result)).toBe(result)
    })

    it('applyDemoOverrides on a business site: configs, seams, contact form, legal pages', () => {
        const site = tempDir('theme-demo-')
        fs.cpSync(BUSINESS, site, { recursive: true })

        applyDemoOverrides(site, DEMOS.werkbank)

        const read = (file) => fs.readFileSync(path.join(site, file), 'utf8')
        const app = parse(read('config/app.yaml'))
        expect(app.base_path).toBe('/themes/business/werkbank')
        expect(app.origin).toBe('https://nera.js.org')
        expect('robots' in app).toBe(false)
        expect(app.name).toBe('Holm & Sons')
        expect(app.translations.en.contact_consent).toBe(DEMO_CONSENT)
        expect(app.translations.en.contact_intro).toBe(parse(business('config/app.yaml')).translations.en.contact_intro)
        expect(parse(read('config/social-media-links.yaml')).social_media_links).toEqual([])
        expect(parse(read('config/theme.yaml')).footer_links).toEqual(LEGAL_LINKS)
        expect(read('theme/views/partials/footer-extra.pug')).toBe(
            `${business('theme/views/partials/footer-extra.pug')}${demoNote(DEMOS.werkbank)}\n`,
        )
        expect(read('theme/views/partials/head-extra.pug')).toBe(
            `${business('theme/views/partials/head-extra.pug')}${DEMO_ROBOTS}\n`,
        )
        expect(read('theme/views/partials/contact-form.pug').endsWith(`${CONTACT_FORM_NOTE}\n`)).toBeTruthy()
        expect(read(CONTACT_FORM_VIEW)).toBe(demoContactForm(business(CONTACT_FORM_VIEW)))
        expect(fs.existsSync(path.join(site, 'pages/imprint.md'))).toBe(false)
        expect(fs.existsSync(path.join(site, 'pages/privacy.md'))).toBe(false)
        expect(read('pages/contact.md')).toBe(business('pages/contact.md'))
    })

    it('the consent text no longer says sending opens a mail program, the privacy link stays', () => {
        const source = business('config/app.yaml')
        expect(parse(source).translations.en.contact_consent).toMatch(/email program/)

        const result = demoConsent(source)
        expect(DEMO_CONSENT).toBe('See our <a href="https://nera.js.org/privacy.html">privacy notice</a>.')
        expect(parse(result).translations.en.contact_consent).toBe(DEMO_CONSENT)
        expect(without(parse(result).translations.en, 'contact_consent'))
            .toEqual(without(parse(source).translations.en, 'contact_consent'))
        expect(without(parse(result), 'translations')).toEqual(without(parse(source), 'translations'))
        expect(result).toMatch(/^ {8}# The form's intro and consent are HTML; the consent links the$/m)
    })

    it('the consent text is only set where the starter has one', () => {
        const source = fixture('config/app.yaml')
        expect(parse(demoConsent(source))).toEqual(parse(source))
    })

    it('the social links list is emptied, every other key and comment stays', () => {
        for (const source of [fixture('config/social-media-links.yaml'), business('config/social-media-links.yaml')]) {
            expect(source).toMatch(/example\.com/)
            const result = demoSocialLinksYaml(source)
            expect(parse(result).social_media_links).toEqual([])
            expect(without(parse(result), 'social_media_links')).toEqual(without(parse(source), 'social_media_links'))
            expect(result).not.toMatch(/example\.com/)
            expect(result).toMatch(/^# No target="_blank"/m)
            expect(demoSocialLinksYaml(result)).toBe(result)
        }
    })

    it('applyDemoOverrides empties a blog starter\'s social links and leaves its app.yaml translations alone', () => {
        const site = tempDir('theme-demo-')
        fs.cpSync(FIXTURE, site, { recursive: true })

        applyDemoOverrides(site, DEMOS.plain)

        const read = (file) => fs.readFileSync(path.join(site, file), 'utf8')
        expect(parse(read('config/social-media-links.yaml')).social_media_links).toEqual([])
        expect(parse(read('config/app.yaml')).translations).toEqual(parse(fixture('config/app.yaml')).translations)
    })

    it('applyDemoOverrides leaves a site without a contact form view without one', () => {
        const site = tempDir('theme-demo-')
        fs.cpSync(FIXTURE, site, { recursive: true })

        applyDemoOverrides(site, DEMOS.plain)

        expect(fs.existsSync(path.join(site, CONTACT_FORM_VIEW))).toBe(false)
        expect(fs.existsSync(path.join(site, 'theme/views/partials/contact-form.pug'))).toBe(false)
    })
})
