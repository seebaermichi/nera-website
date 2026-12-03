import { describe, it, beforeEach, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { useSiteCwd } from '@nera-static/test-utils'
import { getAssets, createZip, crc32, OUTPUT_PATH } from '../plugins/skill-zip/index.js'

let tmp

describe('skill-zip', () => {
    beforeEach(() => {
        tmp = useSiteCwd()
    })

    function writeSkill(files) {
        const dir = path.join(tmp, 'node_modules', '@nera-static', 'nera', 'skills', 'nera')
        for (const [rel, content] of Object.entries(files)) {
            fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
            fs.writeFileSync(path.join(dir, rel), content)
        }
    }

    /** Reads a zip through its central directory: `{ name: content }`, checking each CRC. */
    function readZip(buffer) {
        const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
        expect(end >= 0, 'end of central directory present').toBeTruthy()
        const count = buffer.readUInt16LE(end + 10)
        let pos = buffer.readUInt32LE(end + 16)
        const entries = {}
        for (let i = 0; i < count; i++) {
            expect(buffer.readUInt32LE(pos)).toBe(0x02014b50)
            const crc = buffer.readUInt32LE(pos + 16)
            const compressedSize = buffer.readUInt32LE(pos + 20)
            const nameLength = buffer.readUInt16LE(pos + 28)
            const localOffset = buffer.readUInt32LE(pos + 42)
            const name = buffer.toString('utf8', pos + 46, pos + 46 + nameLength)

            expect(buffer.readUInt32LE(localOffset)).toBe(0x04034b50)
            const dataStart = localOffset + 30 + buffer.readUInt16LE(localOffset + 26)
            const data = zlib.inflateRawSync(buffer.subarray(dataStart, dataStart + compressedSize))
            expect(crc32(data), `CRC of ${name}`).toBe(crc)
            entries[name] = data.toString('utf8')
            pos += 46 + nameLength
        }
        return entries
    }

    it('crc32 matches the standard check value', () => {
        expect(crc32(Buffer.from('123456789'))).toBe(0xcbf43926)
    })

    it('zips the installed skill under nera/, SKILL.md at the top', () => {
        writeSkill({
            'SKILL.md': '---\nname: nera\n---\n# Nera\n',
            'recipes/blog.md': '# Blog\n',
            'recipes/search.md': '# Search — ü\n',
        })

        const [asset] = getAssets()
        expect(asset.to).toBe(OUTPUT_PATH)
        expect(path.isAbsolute(asset.from)).toBeTruthy()

        const entries = readZip(fs.readFileSync(asset.from))
        expect(Object.keys(entries)).toEqual(['nera/SKILL.md', 'nera/recipes/blog.md', 'nera/recipes/search.md'])
        expect(entries['nera/SKILL.md']).toBe('---\nname: nera\n---\n# Nera\n')
        expect(entries['nera/recipes/search.md']).toBe('# Search — ü\n')
    })

    it('is deterministic: the same skill gives the same bytes', () => {
        writeSkill({ 'SKILL.md': '# Nera\n', 'recipes/a.md': 'a\n' })
        const first = fs.readFileSync(getAssets()[0].from)
        const second = fs.readFileSync(getAssets()[0].from)
        expect(first.equals(second)).toBeTruthy()
    })

    it('throws, failing the build, when the installed nera has no skill', () => {
        expect(() => getAssets()).toThrow(/no Nera skill .*>= 1\.10\.0/)
    })

    it('createZip of nothing is a valid empty archive', () => {
        expect(readZip(createZip([]))).toEqual({})
    })
})
