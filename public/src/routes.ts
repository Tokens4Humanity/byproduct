import { materialIds, material } from './impact'
import { stories } from './stories'
import { ids, items } from './catalog'
export const SITE = 'https://byproduct.io'
export const REPO = 'https://github.com/Tokens4Humanity/byproduct'
export const routes: Record<string, [string, string]> = {
  '/': [
    'byproduct — What actually gets recycled?',
    'Check an everyday item by photo. See US and European recycling outcomes, landfill waste, energy, cost, chemicals and emissions.',
  ],
  '/items': [
    'Everyday recycling questions · byproduct',
    'Search everyday items by material, from pizza boxes and milk cartons to soap pumps, razors and wireless earbuds.',
  ],
  '/materials': [
    'Material guide · byproduct',
    'Compare common recycling claims with sorting losses, possible destinations, energy and chemical costs across eight material groups.',
  ],
  '/materials/periodic': [
    'The Periodic Table of Recycling · byproduct',
    'Explore 30 material groups by process. Compare emissions, energy, minimum selling price and human toxicity estimates. Download the chart and source data.',
  ],
  '/materials/symbol': [
    'The recycling symbol, to scale · byproduct',
    'Of 100 lb of plastic drink bottles thrown out by US homes, about 28 lb is sold for recycling. See 14 household items and packaging in 27 EU countries.',
  ],
  '/materials/refill': [
    'Glass or plastic: how many fills? · byproduct',
    'For still water from one Italian company, a glass bottle needs 8 fills to beat plastic on CO₂; the company gets 7, where the two are about even.',
  ],
  '/landfills': [
    'Landfill watch · byproduct',
    'Watch global trash pile up, explore waste generation in 217 economies and compare satellite images of US and Polish landfills.',
  ],
  '/methods': [
    'Methods and sources · byproduct',
    'See how byproduct checks national recovery rates, sorting losses, energy studies and satellite observations.',
  ],
  ...Object.fromEntries(
    materialIds.map((id) => [
      '/materials/' + id,
      [
        material(id).name +
          ' · ' +
          (material(id).reports[0].heading || 'Recycled vs. new') +
          ' · byproduct',
        'Compare energy, cost, chemical burden and emissions for ' +
          material(id).name.toLowerCase() +
          '. ' +
          material(id).reports[0].reason,
      ],
    ]),
  ),
  ...Object.fromEntries(
    ids.map((id) => [
      '/check/' + id,
      [
        items[id].name + ' recycling · byproduct',
        stories[id].title + ' ' + stories[id].reality,
      ],
    ]),
  ),
}
export function normalize(path: string) {
  return path.replace(/\/$/, '') || '/'
}
