import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL_METHODS } from './methods'
import { SIMULATORS } from './simulators'

describe('catálogo', () => {
  it('cada simulador aparece una vez en el índice de métodos', () => {
    const listed = ALL_METHODS.flatMap((m) => (m.to ? [m.to] : []))
    expect(listed.toSorted()).toEqual(SIMULATORS.map((s) => s.to).toSorted())
  })

  it('cada simulador tiene su archivo de ruta y un identificador único', () => {
    for (const s of SIMULATORS) expect(existsSync(`src/routes${s.to}.tsx`)).toBe(true)
    expect(new Set(SIMULATORS.map((s) => s.id)).size).toBe(SIMULATORS.length)
  })

  it('ninguna funcionalidad importa de otra', () => {
    const root = 'src/features'
    for (const feature of readdirSync(root)) {
      const entries = readdirSync(join(root, feature), {
        recursive: true,
        encoding: 'utf8',
      })
      for (const entry of entries.filter((e) => /\.tsx?$/.test(e))) {
        const source = readFileSync(join(root, feature, entry), 'utf8')
        const imported = [...source.matchAll(/@\/features\/([\w-]+)/g)].map((m) => m[1])
        expect(
          imported.filter((name) => name !== feature),
          `${feature}/${entry}`,
        ).toEqual([])
      }
    }
  })
})
