import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const root = fileURLToPath(new URL('..', import.meta.url))
const views = path.join(root, 'theme/views')

const readYaml = (file) => parse(fs.readFileSync(path.join(root, file), 'utf8'))
const indentOf = (line) => line.search(/\S/)

// Every link of the templates that opens in a new tab, with the lines nested in it.
const newTabLinks = fs.readdirSync(views, { recursive: true })
    .filter((file) => file.endsWith('.pug'))
    .flatMap((file) => {
        const lines = fs.readFileSync(path.join(views, file), 'utf8').split('\n')
        return lines.flatMap((line, index) => {
            if (!line.includes('_blank') || line.trim().startsWith('//')) return []
            const rest = lines.slice(index + 1)
            const end = rest.findIndex((next) => indentOf(next) <= indentOf(line))
            return [{ where: `${file}:${index + 1}`, children: end === -1 ? rest : rest.slice(0, end) }]
        })
    })

describe('new-tab hint of the template links', () => {
    it('every link that opens in a new tab ends with the hint', () => {
        expect(newTabLinks.length).toBeGreaterThan(0)

        const withoutHint = newTabLinks
            .filter(({ children }) => !/^\s+include \S*new-tab-hint$/.test(children.at(-1) ?? ''))
            .map(({ where }) => where)
        expect(withoutHint).toEqual([])
    })

    it('its texts are those of the links in page content', () => {
        const { translations } = readYaml('config/app.yaml')
        const hints = Object.fromEntries(
            Object.entries(translations).map(([lang, texts]) => [lang, texts.new_tab_hint]),
        )

        expect(hints).toEqual(readYaml('config/link-attributes.yaml').new_tab_hint)
    })
})
