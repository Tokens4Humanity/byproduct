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
  '/materials': [
    'Material guide · byproduct',
    'Compare common recycling claims with sorting losses, possible destinations, energy and chemical costs across eight material groups.',
  ],
  '/landfills': [
    'Landfill watch · byproduct',
    'Compare Copernicus optical and radar observations at US and Polish landfills, and check false positives at quarries and construction sites.',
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
