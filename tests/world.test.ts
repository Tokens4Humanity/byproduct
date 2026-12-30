import test from 'node:test'
import assert from 'node:assert/strict'
import {
  economies,
  ranking,
  magnitude,
  worldTonnes,
  yearSeconds,
  wasteRate,
  perSecond,
  heat,
  orbitBy,
} from '../public/src/waste'
import { kgPerLb } from '../public/src/units'
import tiles from '../public/data/tiles.json'
import world from '../public/data/world.json'

test('2022 World Bank totals and the adjusted annual counter have distinct denominators', () => {
  assert.equal(world.year, 2022)
  assert.equal(economies.length, 217)
  assert.equal(new Set(economies.map((c) => c.code)).size, 217)
  assert(
    economies.every(
      (r) =>
        r.people > 0 &&
        r.tonnes > 0 &&
        r.name.length &&
        Math.abs(r.lat) <= 90 &&
        Math.abs(r.lon) <= 180,
    ),
  )
  const sum = economies.reduce((x, r) => x + r.tonnes, 0)
  assert(Math.abs(sum - 2334815688.106) < 0.01)
  assert.notEqual(sum, worldTonnes)
  assert.equal(yearSeconds, 31536000)
  assert.equal(worldTonnes, 2560000000)
  assert(
    Math.abs(
      (perSecond(worldTonnes, true) * kgPerLb * yearSeconds) / 1000 -
        worldTonnes,
    ) < 0.001,
  )
  assert.equal(Math.round(perSecond(worldTonnes, true)), 178965)
  assert.equal(Math.round(perSecond(worldTonnes, false)), 81177)
  const poland = economies.find((c) => c.code === 'POL')!
  assert.equal(poland.tonnes, 13474922.795)
  assert.equal(poland.people, 37957529)
  assert.equal(wasteRate(poland, false, false), '427 kg/sec')
  assert.equal(wasteRate(poland, true, true), '2.14 lb/day')
})
test('Geographic cells, small economy markers, and total and per-person order stay consistent', () => {
  assert(tiles.length > 4000)
  const covered = new Set<number>()
  for (const [lon, lat, id] of tiles) {
    assert(Number.isInteger(id) && id >= -1 && id < economies.length)
    assert(Math.abs(lon) <= 18000 && Math.abs(lat) <= 9000)
    if (id >= 0) covered.add(id)
  }
  assert.equal(covered.size, 155)
  assert.equal(heat(-1, false), 0)
  for (const capita of [false, true]) {
    const order = ranking(capita)
    assert.equal(new Set(order).size, 217)
    assert.deepEqual(
      order.slice(0, 3).map((i) => economies[i].code),
      capita ? ['VGB', 'BRB', 'BHS'] : ['CHN', 'USA', 'IND'],
    )
    for (const [n, i] of order.entries()) {
      if (n === 0) continue
      assert(
        magnitude(economies[order[n - 1]], capita) >=
          magnitude(economies[i], capita),
      )
      assert(
        heat(order[n - 1], capita) >= heat(i, capita) && heat(i, capita) > 0,
      )
    }
  }
})
test('Right and down drags increase azimuth and elevation, with polar limits', () => {
  assert.deepEqual(orbitBy({ az: -10, el: 80 }, 30, 20), { az: 20, el: 90 })
  assert.deepEqual(orbitBy({ az: 10, el: -80 }, -30, -20), { az: -20, el: -90 })
})
