import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ItemComparison } from '../public/src/Parts'
import { scanParts } from '../public/src/inference'
import { material, materialIds } from '../public/src/impact'
import { verdict } from '../public/src/verdict'
import { ids, type Id } from '../public/src/catalog'
import { Stats } from '../public/src/Stats'
import { country } from '../public/src/rules'

function first(id: Id, inferred?: string) {
  return renderToStaticMarkup(
    createElement(ItemComparison, { id, fresh: false, inferred }),
  )
}
test('A default is never a measured rate, impact or an instruction for batteries', () => {
  for (const id of materialIds)
    for (const r of material(id).reports) {
      const call = verdict(id, r)
      if (r.ruling !== 'Unknown') assert.equal(call.label, r.ruling)
      if (call.label === 'Landfill') {
        assert.equal(r.ruling, 'Unknown')
        assert.equal(r.net_negative_efficiency, 'unknown')
      }
      assert.notEqual(call.label, 'Unknown', id)
    }
  const defaults = ids.filter((id) =>
    first(id).includes('<b class="bad">Landfill</b>'),
  )
  assert.deepEqual(
    defaults.sort(),
    [
      'pod',
      'brush',
      'tube',
      'lid',
      'pouch',
      'razor',
      'crisptube',
      'mailer',
      'receipt',
      'shoe',
    ].sort(),
  )
  for (const id of ['pump', 'spray', 'deodorant'] as const) {
    assert.equal(
      verdict('mechanism', material('mechanism').reports[0], id).label,
      'Landfill',
    )
    assert.doesNotMatch(first(id), />Landfill</)
  }
  assert.equal(
    verdict('foil', material('foil').reports[0], 'yogurt').label,
    'Landfill',
  )
  assert.notEqual(
    verdict('foil', material('foil').reports[0], 'foilpan').label,
    'Landfill',
  )
  assert.match(first('earbuds'), /Take-back/)
  assert.match(first('battery'), /Take-back/)
})
test('Returned aluminum and plastic pods have distinct source records and the same ordinary-bin call', () => {
  assert.equal(scanParts('pod', 'Nespresso')[0], 'alu')
  assert.deepEqual(scanParts('pod', 'K-Cup coffee'), [
    'pp',
    'paper',
    'alu',
    'food',
  ])
  for (const metal of [true, false]) {
    const html = first('pod', metal ? 'alu' : 'pp')
    assert.match(html, />Landfill</)
    assert.match(html, /Too complex to recycle, no available recycling data/)
    assert.equal(html.includes('Salt flux'), metal)
    assert.equal(
      html.includes('podStudy') || html.includes('SCS Engineers'),
      !metal,
    )
    const stats = renderToStaticMarkup(
      createElement(Stats, {
        id: 'pod',
        place: country('us'),
        plasticPod: !metal,
      }),
    )
    assert.equal(stats.includes('33%'), metal)
    assert.equal(stats.includes('4/17'), !metal)
  }
  const fr = renderToStaticMarkup(
    createElement(Stats, { id: 'pod', place: country('FR') }),
  )
  assert.match(fr, /25%/)
})
