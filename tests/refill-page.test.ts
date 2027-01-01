import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import App from '../public/src/App'
import { RefillPage, verdictText, verdictTone } from '../public/src/RefillPage'
import data from '../public/data/refill.json'
import { country } from '../public/src/rules'
import { UsUnits } from '../public/src/units'

const clean = (html: string) =>
  html.replace(/<!-- -->/g, '').replace(/&#x27;/g, '’')
const words = (html: string) =>
  html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const render = (path: string) =>
  clean(renderToString(createElement(App, { path })))
const us = words(render('/materials/refill'))
const eu = words(
  clean(
    renderToString(
      createElement(
        UsUnits.Provider,
        { value: false },
        createElement(RefillPage, {
          place: country('EU27_2020')!,
          setPlace: () => {},
        }),
      ),
    ),
  ),
)

test('The answer for still water is there before any script runs', () => {
  assert.match(
    us,
    /How many times must you fill a glass bottle to beat plastic\?/,
  )
  assert.match(
    us,
    /8 fills For still water from one company in Campania, Italy/,
  )
  assert.match(us, /The company gets 7, where the two are about even/)
  assert.match(us, /Filled 7 times, glass and plastic are about even/)
  assert.doesNotMatch(us, /NaN|undefined|Infinity/)
})

test('US readers get pounds, gallons and miles; EU readers get metric', () => {
  assert.match(us, /1,000 gallons of still water, in lb/)
  assert.match(us, /1,591 lb .*1,574 lb/)
  assert.match(us, /132 miles/)
  assert.doesNotMatch(us, /\bkg\b|\bkm\b|liters/)
  assert.match(eu, /1,000 liters of still water, in kg/)
  assert.match(eu, /191 kg .*189 kg/)
  assert.match(eu, /213 km/)
  assert.doesNotMatch(eu, /\blb\b|miles|gallons/)
  for (const page of [us, eu]) assert.match(page, /Italian data/)
})

test('Air pollution, where glass loses, is not hidden', () => {
  assert.match(
    us,
    /At least 27 fills to beat plastic At 7 fills: glass 71% worse/,
  )
  assert.match(
    us,
    /At least 22 fills to beat plastic At 7 fills: glass 66% worse/,
  )
  assert.match(us, /At most 7 fills to beat plastic/)
})

test('The two studies are kept apart and their limits are stated', () => {
  assert.match(us, /A separate study: four bottlers in northern Italy, 2017/)
  assert.match(us, /about 32 fills on average\. That is our calculation/)
  assert.match(us, /does not say which year/)
  assert.match(us, /CONAI/)
  assert.match(us, /our estimate/)
})

// Every bottle share from 35% to 100%, worked out from the study's stages.
function bruteForce(water: 'still' | 'sparkling', fills: number) {
  const { glass, pet } = data.impacts.co2[water]
  const [made, plant, road, end] = glass
  const plastic = pet.reduce((sum, n) => sum + n, 0)
  const bottle = made + end
  const all = Array.from({ length: 651 }, (_, i) => {
    const share = (350 + i) / 1000
    const total =
      bottle * (1 - share) + (bottle * share * 7) / fills + plant + road
    return total / plastic - 1
  })
  return [Math.min(...all), Math.max(...all)]
}

test('All 60 verdicts state the range every bottle share allows', () => {
  for (const water of ['still', 'sparkling'] as const)
    for (let fills = 1; fills <= 30; fills++) {
      const [low, high] = bruteForce(water, fills)
      const side = (n: number) => (Math.abs(n) <= 0.03 ? 0 : Math.sign(n))
      const pct = (n: number) => `${Math.round(Math.abs(n) * 100)}%`
      const say = (n: number) =>
        side(n) ? `${pct(n)} ${n > 0 ? 'more' : 'less'}` : 'about the same'
      // Smaller change first; with one end even, that end comes first.
      const [near, far] = [low, high].sort(
        (a, b) =>
          Math.abs(side(a)) - Math.abs(side(b)) || Math.abs(a) - Math.abs(b),
      )
      const words =
        !side(low) && !side(high)
          ? 'and plastic are about even on CO₂.'
          : fills === 7
            ? `puts out ${say(low)} CO₂ than plastic.`
            : side(low) === side(high)
              ? `puts out between ${pct(near)} and ${say(far)} CO₂ than plastic.`
              : side(low) && side(high)
                ? `puts out anywhere from ${say(low)} to ${say(high)} CO₂ than plastic.`
                : `puts out anywhere from ${say(near)} to ${say(far)} CO₂ than plastic.`
      const count = fills === 1 ? 'once' : `${fills} times`
      const where = `${water} ${fills}`
      assert.equal(
        verdictText(water, fills),
        `Filled ${count}, glass ${words}`,
        where,
      )
      const tone =
        side(low) !== side(high) || !side(low)
          ? ''
          : side(low) > 0
            ? 'worse'
            : 'better'
      assert.equal(verdictTone(water, fills), tone, where)
    }
})

test('The note under the slider explains the bar and the range', () => {
  assert.match(us, /Only the 7-fill figures come from the study/)
  assert.match(us, /the glass bar treats it all as bottle/)
  assert.match(us, /as little as 35% of it/)
})

test('A gap under 3% reads about even', () => {
  // Still water fossil fuel is 2.4% apart at 7 fills.
  assert.match(us, /At most 7 fills to beat plastic At 7 fills: about even/)
  assert.match(us, /about even within 3%/)
})

test('The study’s own figures and what it leaves out are on the page', () => {
  assert.match(us, /published in 2021\. It does not give the year/)
  assert.match(us, /replaces about 14% of its glass bottles/)
  assert.match(us, /glass bottle weighs 15\.9 oz/)
  assert.match(us, /weighs 0\.8 oz for still water and 0\.9 oz for sparkling/)
  assert.match(eu, /glass bottle weighs 450 g/)
  assert.match(eu, /weighs 22\.8 g for still water and 25\.7 g for sparkling/)
  assert.match(eu, /adds 30 km from the warehouse to shops/)
  assert.match(us, /adds 19 miles from the warehouse to shops/)
  assert.match(us, /trip from the shop to your home is left out/)
  assert.match(us, /does not give a separate share that come back/)
  assert.match(us, /cost of either choice is unknown/)
  assert.match(us, /We did not compare chemicals.*8 ml of a 50% caustic soda/)
  assert.match(us, /washing and filling, trucking both ways and disposal/)
  assert.match(us, /Washing and filling 89 89 52 52/)
  assert.match(us, /Trucks, with empties back 911 707 463 361/)
})

test('The distance test moves only the refilled bottle', () => {
  assert.match(eu, /200 km to the local distributor/)
  assert.match(eu, /Refillable bottles then go 15 km to the home/)
  assert.match(eu, /takes refillable bottles 15 km to the home/)
  assert.match(eu, /round trip of 4 km shared among 20 items/)
  assert.match(us, /takes refillable bottles 9 miles to the home/)
  assert.match(us, /round trip of 2 miles shared among 20 items/)
  assert.match(
    eu,
    /only the refilled bottle goes farther\. The thrown-away one stays at 200 km/,
  )
  assert.match(eu, /at least 4 fills at 400 km and does not win at 800 km/)
})

test('The shading on the distance chart counts half as bottle', () => {
  const band = /class="band" points="([^"]+)"/.exec(
    render('/materials/refill'),
  )![1]
  // At 300 km: 9.56 fills with all of it as bottle, 15.07 with half.
  assert(band.split(' ').includes('75,40.25'))
  assert(band.split(' ').includes('75,5.82'))
})

test('The guide, the glass page and the bottle check lead to the page', () => {
  for (const path of ['/materials', '/materials/glass', '/check/glass'])
    assert(render(path).includes('href="/materials/refill"'), path)
})
