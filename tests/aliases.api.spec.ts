import { test, expect } from '@playwright/test'
import { anonymousAx } from './support/axios.ts'

// aliases set in support/global-setup.ts: planet and earth -> tileset-world, plain -> style-basic

for (const key of ['world', 'planet', 'earth']) {
  test(`GET /data/${key}.json serves the aliased tileset`, async () => {
    const res = await anonymousAx.get(`/data/${key}.json`)
    expect(res.status).toBe(200)
    expect(res.data.tiles[0]).toContain(`/data/${key}/`)
  })
}

for (const key of ['basic', 'plain']) {
  test(`GET /styles/${key}/style.json keeps the tileset own key as source`, async () => {
    const res = await anonymousAx.get(`/styles/${key}/style.json`)
    expect(res.status).toBe(200)
    expect(res.data.sprite).toContain(`/styles/${key}/sprite`)
    expect(res.data.sources.openmaptiles.url).toContain('/data/world.json')
  })
}
