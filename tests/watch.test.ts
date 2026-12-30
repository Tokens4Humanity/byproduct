import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { area } from '../public/src/units'
import observations from '../public/data/observations.json'
import {
  sceneIds,
  control,
  revealedCells,
  revealedGround,
  reviewed,
  type Confirmation,
} from '../public/src/observation'
test('Every view uses the same scene pair and grid. The slider reveals precisely the right-hand cells.', () => {
  assert.equal(new Set(observations.map((o) => o.id)).size, observations.length)
  for (const o of observations) {
    const a = o.surface
    assert.equal(sceneIds(o).length, 4)
    assert(o.dates[0].date < o.dates[1].date)
    assert(o.dates[0].radarDate < o.dates[1].radarDate)
    assert.equal(o.dates[0].passDir, o.dates[1].passDir)
    for (const suffix of [
      '0',
      '1',
      '0-radar',
      '1-radar',
      'change',
      ...(a ? ['0-surface', '1-surface'] : []),
    ])
      assert(existsSync('public/static/watch/' + o.id + '-' + suffix + '.png'))
    if (!a) {
      assert.equal(o.stats.cells, null)
      assert.equal(o.status, 'insufficient')
      continue
    }
    assert.equal(a.after - a.before, a.gained - a.lost)
    assert.equal(a.sensitivity[1], a.after - a.before)
    assert.equal(a.prefix.length, o.width + 1)
    assert.equal(a.visibleGround.length, o.width + 1)
    assert.equal(revealedGround(a, 0), a.after)
    assert.equal(revealedGround(a, 100), a.before)
    assert(a.visibleGround.every((n) => n >= 0 && n <= a.usable))
    assert.equal(revealedCells(a, 0), o.stats.cells)
    assert.equal(revealedCells(a, 100), 0)
    assert.equal(revealedCells(a, -2), o.stats.cells)
    assert.equal(revealedCells(a, 105), 0)
    for (let i = 1; i <= 100; i++)
      assert(revealedCells(a, i) <= revealedCells(a, i - 1))
    assert.equal(
      a.direction,
      Math.min(...a.sensitivity) > Math.max(9, a.usable * 0.01)
        ? 'bigger'
        : Math.max(...a.sensitivity) < -Math.max(9, a.usable * 0.01)
          ? 'smaller'
          : 'unclear',
    )
  }
  assert.equal(area(100, false), '1 ha')
  assert.equal(area(100, true), '2.47 acres')
  assert(
    observations.some((o) => o.surface?.direction === 'smaller' && !control(o)),
  )
  assert(
    observations.some((o) => o.surface?.direction === 'bigger' && !control(o)),
  )
})
test('Quarry and construction trigger. Cloud and snow hide the result.', () => {
  for (const [id, status] of [
    ['snow', 'insufficient'],
    ['cloud', 'insufficient'],
    ['sloan', 'control-triggered'],
    ['stadium', 'control-triggered'],
  ]) {
    const o = observations.find((x) => x.id === id)!
    assert(control(o))
    assert.equal(o.status, status)
    assert.equal(reviewed(o), undefined)
  }
})
test('Human reviews must reference those exact scenes, a date and a separate source', () => {
  const o = {
    id: 'fixture',
    type: 'candidate-site',
    status: 'candidate',
    dates: [
      { date: '2023-01-03', radarDate: '2023-01-05', s1: 'a', s2: 'b' },
      { date: '2024-01-01', radarDate: '2024-01-03', s1: 'c', s2: 'd' },
    ],
  }
  const good: Confirmation = {
    type: 'Closure',
    source: 'https://example.org/report',
    site: o.id,
    reviewedBy: 'Test reviewer',
    date: '2024-01-05',
    scenes: sceneIds(o),
    finding: 'Fixture',
  }
  assert.deepEqual(reviewed(o, [good]), good)
  for (const overrides of [
    { scenes: ['old'] },
    { scenes: good.scenes.slice().reverse() },
    { source: '' },
    { reviewedBy: '  ' },
    { finding: '' },
    { date: '2024-01-02' },
    { date: '2024-02-31' },
    { date: '2999-12-01' },
  ]) {
    assert.equal(reviewed(o, [{ ...good, ...overrides }]), undefined)
  }
  assert.equal(reviewed({ ...o, type: 'quarry' }, [good]), undefined)
  assert.equal(reviewed({ ...o, status: 'insufficient' }, [good]), undefined)
})
