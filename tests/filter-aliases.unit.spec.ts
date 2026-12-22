import { test, expect } from '@playwright/test'
import { parseList, parseAliases, addServingKeys, filterArtefacts } from '../src/config-parse.ts'

const artefact = (id: string) => ({ _id: id, name: id, category: 'tileset', format: 'file' })

test.describe('parseList', () => {
  test('returns empty array for empty string', () => {
    expect(parseList('')).toEqual([])
  })

  test('splits comma-separated values', () => {
    expect(parseList('a,b,c')).toEqual(['a', 'b', 'c'])
  })

  test('trims whitespace', () => {
    expect(parseList(' a , b , c ')).toEqual(['a', 'b', 'c'])
  })

  test('filters out empty segments', () => {
    expect(parseList('a,,b,')).toEqual(['a', 'b'])
  })
})

test.describe('parseAliases', () => {
  test('returns empty object for empty string', () => {
    expect(parseAliases('')).toEqual({})
  })

  test('parses alias:source pairs', () => {
    expect(parseAliases('france:world')).toEqual({ world: ['france'] })
  })

  test('parses multiple pairs', () => {
    expect(parseAliases('france:world,contours:contours-2026')).toEqual({
      world: ['france'],
      'contours-2026': ['contours']
    })
  })

  test('trims whitespace around keys and values', () => {
    expect(parseAliases(' france : world , bar : foo ')).toEqual({
      world: ['france'],
      foo: ['bar']
    })
  })

  test('skips malformed entries without colon', () => {
    expect(parseAliases('pair:good,nocolon,fine:also')).toEqual({
      good: ['pair'],
      also: ['fine']
    })
  })

  test('skips entries with empty alias or source', () => {
    expect(parseAliases(':source,alias:,ok:ok')).toEqual({ ok: ['ok'] })
  })
})

test.describe('parseAliases with several aliases', () => {
  test('keeps every alias of the same source', () => {
    expect(parseAliases('world:france,europe:france')).toEqual({ france: ['world', 'europe'] })
  })
})

test.describe('addServingKeys', () => {
  test('serves an entry under its own key and every alias', () => {
    const served: Record<string, string> = {}
    addServingKeys(served, 'france', ['world', 'europe'], 'france.mbtiles')
    expect(served).toEqual({ france: 'france.mbtiles', world: 'france.mbtiles', europe: 'france.mbtiles' })
  })

  test('an alias wins over another entry with the same own key, in any order', () => {
    const aliasLast: Record<string, string> = {}
    addServingKeys(aliasLast, 'world', [], 'world.mbtiles')
    addServingKeys(aliasLast, 'france', ['world'], 'france.mbtiles')
    expect(aliasLast.world).toBe('france.mbtiles')

    const aliasFirst: Record<string, string> = {}
    addServingKeys(aliasFirst, 'france', ['world'], 'france.mbtiles')
    addServingKeys(aliasFirst, 'world', [], 'world.mbtiles')
    expect(aliasFirst.world).toBe('france.mbtiles')
  })
})

test.describe('filterArtefacts', () => {
  const all = [artefact('a'), artefact('b'), artefact('c')]

  test('returns all when include and exclude are empty', () => {
    expect(filterArtefacts(all, [], [])).toEqual(all)
  })

  test('include keeps only matching artefacts', () => {
    const result = filterArtefacts(all, ['a', 'c'], [])
    expect(result.map(a => a._id)).toEqual(['a', 'c'])
  })

  test('exclude removes matching artefacts', () => {
    const result = filterArtefacts(all, [], ['b'])
    expect(result.map(a => a._id)).toEqual(['a', 'c'])
  })

  test('include and exclude combine (include first, then exclude)', () => {
    const result = filterArtefacts(all, ['a', 'b'], ['b'])
    expect(result.map(a => a._id)).toEqual(['a'])
  })

  test('include with no matches returns empty', () => {
    expect(filterArtefacts(all, ['x'], [])).toEqual([])
  })

  test('exclude with no matches returns all', () => {
    expect(filterArtefacts(all, [], ['x'])).toEqual(all)
  })
})
