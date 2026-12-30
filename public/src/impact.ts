import type { Id, Source } from './catalog'
export type Pair = [number, number]
type Ruling = 'Mixed' | 'Bad trade' | 'Lower burden' | 'Unknown'
export type Report = {
  route: string
  ruling: Ruling
  reason: string
  basis: string
  refs: Source[]
  energy?: Pair
  carbon?: Pair
  cost?: Pair
  chemicals?: Pair
  loss?: number
  energyUnit?: string
  carbonUnit?: string
  costUnit?: string
  chemicalUnit?: string
  chemicalInput: string
  quality?: string
  costNote?: string
  carbonNote?: string
  energyNote?: string
  chemical_burden: 'high' | 'lower' | 'unknown'
  net_negative_efficiency: boolean | 'unknown'
}
type Material = { name: string; group: string; reports: Report[] }
const polymerRef = {
  PET: [107, 3.4, 1.19, 0.96],
  HDPE: [73, 1.27, 0.79, 0.11],
  LDPE: [82, 1.8, 0.81, 0.15],
  PP: [96, 2.7, 0.86, 0.097],
}
type Resin = keyof typeof polymerRef
// Uekert et al., Supporting Information, Tables S1–13 and S27.
// The first three entries are energy, emissions and the minimum selling price.
// The last two give potential human toxicity in micro-CTUh and the percentage retained.
function resin(
  id: Resin,
  route: string,
  [e, c, p, t, retained]: number[],
  input: string,
  ruling: Ruling,
  reason: string,
): Report {
  const [ve, vc, vp, vt] = polymerRef[id]
  return {
    route,
    ruling,
    reason,
    energy: [e, ve],
    carbon: [c, vc],
    cost: [p, vp],
    chemicals: [t, vt],
    loss: 100 - retained,
    energyUnit: 'MJ/kg',
    carbonUnit: 'kg CO₂e/kg',
    costUnit: '$/kg',
    chemicalUnit: 'µCTUh/kg',
    chemicalInput: input,
    chemical_burden: t > vt ? 'high' : 'lower',
    net_negative_efficiency:
      ruling === 'Bad trade' ? true : ruling === 'Mixed' ? 'unknown' : false,
    basis:
      'Uekert et al. (2023), Table S27. Equal weights of ' +
      id +
      ' resin at a model plant. Cost uses minimum selling price. Potential human toxicity is a model estimate. Collection and sorting excluded.',
    quality:
      route === 'Mechanical'
        ? 'Reprocessing can change melt flow. Equal weights may not do the same job.'
        : undefined,
    refs: ['polyData', 'poly'],
  }
}
function warm(
  route: string,
  energy: Pair,
  carbon: Pair,
  loss: number | undefined,
  chemicalInput: string,
  reason: string,
  costNote: string,
): Report {
  const mixed = carbon[0] > carbon[1] || energy[0] > energy[1]
  return {
    route,
    ruling: mixed ? 'Mixed' : 'Lower burden',
    reason,
    energy,
    carbon,
    loss,
    energyUnit: 'million BTU/ton',
    carbonUnit: 't CO₂e/ton',
    costNote,
    chemicalInput,
    chemical_burden: 'unknown',
    net_negative_efficiency: mixed ? 'unknown' : false,
    basis:
      'US EPA WARM v16 (2023). Process energy and its emissions per unit of finished product. Excludes hauling, other process emissions and forest carbon. Yield starts at collection. Dollar figures are scrap market examples from September 2022, separate from manufacturing cost.',
    refs: ['warm', 'mrfMoney'],
  }
}
function gap(
  route: string,
  reason: string,
  chemicalInput: string,
  basis: string,
  refs: Source[],
  extras: Partial<Report> = {},
): Report {
  return {
    route,
    reason,
    ruling: 'Unknown',
    basis,
    refs,
    chemicalInput,
    net_negative_efficiency: 'unknown',
    chemical_burden: 'unknown',
    ...extras,
  }
}
const alkali = (n: number) =>
  n + ' g of 50% caustic soda solution per kg of output, plus wash agents.'
const solvent = (x: number, h: number) =>
  x + ' g xylene and ' + h + ' g hexane per kg of output.'
export const materials = {
  paper: {
    name: 'Office paper',
    group: 'Paper & cardboard',
    reports: [
      warm(
        'De-inked fiber',
        [20.12, 37.01],
        [1.28, 0.93],
        40.3,
        'Ink removal adds a chemical step. No matched dose.',
        'Less energy, more CO₂ from process fuel.',
        'Mixed paper sold at $17.75/ton in the example. Office paper alone is unpriced.',
      ),
    ],
  },
  board: {
    name: 'Corrugated cardboard',
    group: 'Paper & cardboard',
    reports: [
      {
        ...warm(
          'Recovered board',
          [11.73, 25.13],
          [0.78, 0.67],
          6.5,
          'Mills remove adhesives and screen rejects. Additive doses vary.',
          'Good yield. More CO₂ from process fuel.',
          'Cardboard was worth $78.75/ton in the example.',
        ),
        quality:
          'The EPA primary board recipe already contains some recycled fiber.',
      },
    ],
  },
  news: {
    name: 'Newsprint',
    group: 'Paper & cardboard',
    reports: [
      warm(
        'Recycled newsprint',
        [21.98, 39.92],
        [1.11, 1.85],
        10.5,
        'Pulp cleaning and de-inking vary by mill.',
        'Lower energy and process emissions.',
        'Mixed paper was worth $17.75/ton in the example.',
      ),
    ],
  },
  pet: {
    name: 'PET plastic',
    group: 'Plastic',
    reports: [
      resin(
        'PET',
        'Mechanical',
        [8.58, 0.531, 0.54, 0.64, 75],
        alkali(10.9),
        'Lower burden',
        'Lower across all four measures in this model.',
      ),
      resin(
        'PET',
        'Enzymatic',
        [62.8, 3.95, 2.01, 2.4, 69],
        '1.38 kg sodium hydroxide and 599 g sulfuric acid per kg of output.',
        'Bad trade',
        'Less energy. Higher CO₂, price and toxicity.',
      ),
      resin(
        'PET',
        'Dissolution',
        [83.4, 4.49, 0.87, 1.3, 88.5],
        '140 g benzyl alcohol and 200 g methanol per kg of output.',
        'Mixed',
        'Cheaper in this model, with more CO₂.',
      ),
      resin(
        'PET',
        'Glycolysis',
        [28.9, 1.32, 0.96, 1.3, 76],
        '254 g ethylene glycol per kg of output.',
        'Mixed',
        'Lower CO₂. Higher modeled toxicity.',
      ),
      resin(
        'PET',
        'Methanolysis',
        [72.6, 4.19, 1.05, 1.4, 76],
        '522 g methanol input per kg of output, before coproduct recovery.',
        'Mixed',
        'A smaller energy bill with higher emissions.',
      ),
    ],
  },
  pp: {
    name: 'Polypropylene · PP',
    group: 'Plastic',
    reports: [
      resin(
        'PP',
        'Mechanical',
        [4.87, 0.319, 0.38, 0.54, 84],
        alkali(0.7),
        'Mixed',
        'Less CO₂. Higher modeled toxicity.',
      ),
      resin(
        'PP',
        'Dissolution',
        [72.9, 2.16, 0.74, 1.2, 91],
        solvent(99.1, 399),
        'Mixed',
        'Better yield, more solvent demand.',
      ),
    ],
  },
  hdpe: {
    name: 'HDPE plastic',
    group: 'Plastic',
    reports: [
      resin(
        'HDPE',
        'Mechanical',
        [4.1, 0.28, 0.63, 0.54, 83],
        alkali(2.4),
        'Mixed',
        'Less energy and CO₂. Higher toxicity estimate.',
      ),
      resin(
        'HDPE',
        'Dissolution',
        [86.8, 2.4, 1.1, 1.5, 88],
        solvent(117.4, 535.8),
        'Bad trade',
        'Higher on every measure in this model.',
      ),
    ],
  },
  ldpe: {
    name: 'LDPE film',
    group: 'Plastic',
    reports: [
      {
        ...resin(
          'LDPE',
          'Mechanical',
          [7.41, 0.515, 0.46, 0.75, 73],
          alkali(2.7),
          'Mixed',
          'Less CO₂ by weight. A thicker bag can erase the gain.',
        ),
        refs: ['poly', 'polyData', 'ldpe'],
      },
      resin(
        'LDPE',
        'Dissolution',
        [77.7, 2.24, 0.73, 1.2, 94],
        solvent(116, 397),
        'Mixed',
        'More CO₂ even with a high yield.',
      ),
    ],
  },
  aluminum: {
    name: 'Aluminum cans',
    group: 'Metal',
    reports: [
      {
        ...warm(
          'Remelting cans',
          [36.24, 184.74],
          [1.8, 7.17],
          undefined,
          'Paint and lacquer must come off. No matched chemical inventory.',
          'Big energy and CO₂ savings in the furnace.',
          'Cans were worth $1,466.20/ton in the example.',
        ),
        quality:
          'Can losses are included in EPA’s energy inputs. A separate yield is unavailable.',
      },
    ],
  },
  foil: {
    name: 'Aluminum foil',
    group: 'Metal',
    reports: [
      gap(
        'Thin foil',
        'A can furnace can burn away thin foil.',
        'Some plants use heat to strip coatings before melting.',
        'US DEQ furnace review and French small aluminum program. No matched virgin comparison for yogurt seals.',
        ['orFurnace', 'frSmall', 'pinFoil', 'flfoil'],
        {
          costNote:
            'A 2020 US study valued recovered foil 60–80% below used cans. This is scrap value.',
        },
      ),
    ],
  },
  steel: {
    name: 'Steel cans',
    group: 'Metal',
    reports: [
      warm(
        'Scrap steel',
        [11.78, 31.58],
        [0.57, 2.4],
        2,
        'Coatings and furnace treatments vary.',
        'Easy to sort. Lower energy and process CO₂.',
        'Steel cans were worth $188.44/ton in the example.',
      ),
    ],
  },
  glass: {
    name: 'Container glass',
    group: 'Glass',
    reports: [
      warm(
        'Cullet remelt',
        [4.32, 6.49],
        [0.24, 0.37],
        2.4,
        'New glass needs soda ash. No matched inventory here.',
        'Less furnace energy. Hauling still matters.',
        'Processors paid $25.31/ton to move glass in the example.',
      ),
    ],
  },
  carton: {
    name: 'Liquid cartons',
    group: 'Composites',
    reports: [
      gap(
        'Fiber pulping',
        'Paper can come out. The liner still needs a buyer.',
        'Water and agitation release the pulp. The coating stays behind.',
        'Compare recovered pulp plus the remaining plastic and metal with their primary equivalents. The paper share alone cannot establish yield.',
        ['cartonSpec', 'drink', 'cartonRate', 'mrfMoney'],
        {
          costNote:
            'Sorted cartons were worth $2.50/ton in a 2022 US illustration.',
        },
      ),
    ],
  },
  film: {
    name: 'Multilayer film',
    group: 'Composites',
    reports: [
      gap(
        'Layer separation',
        'No proof a multilayer bag pays back the work.',
        'Solvent separation needs purification and solvent recovery.',
        'Mixed laminates require matched usable outputs across layers. Clean LDPE is a separate process.',
        ['multi', 'foil'],
      ),
    ],
  },
  cup: {
    name: 'Lined paper cups',
    group: 'Composites',
    reports: [
      gap(
        'Specialist pulping',
        'The plastic barrier fights the paper mill.',
        'A mechanical refiner can separate plastic from fiber.',
        'Compare usable pulp and recovered lining with equivalent new material. Office paper is the wrong proxy.',
        ['laminate', 'cupnew'],
      ),
    ],
  },
  ps: {
    name: 'Polystyrene foam',
    group: 'Plastic',
    reports: [
      gap(
        'Foam densification',
        'Collection can cost a truckload for very little resin.',
        'Solvent routes and mechanical compaction use different inputs.',
        'Clean packaging foam and food-soiled trays have different yields. No matched comparison with new foam.',
        ['common', 'warm'],
        { energyNote: 'Compaction uses energy before transport.' },
      ),
    ],
  },
  tray: {
    name: 'Dark plastic trays',
    group: 'Plastic',
    reports: [
      gap(
        'Optical sorting',
        'A dark pigment can cost the whole tray.',
        'Black color alone cannot identify carbon black.',
        'Choose the resin if you know it. No numeric comparison applies to all black trays.',
        ['black', 'apr'],
      ),
    ],
  },
  cotton: {
    name: 'Clothing & blends',
    group: 'Textiles',
    reports: [
      gap(
        'Fiber recovery',
        'Short fibers may need new material blended back in.',
        'Separating blends can require solvents.',
        'A wearable garment, recovered fiber and a cleaning rag do different jobs. A precise comparison needs the fiber blend and next use.',
        ['textiles', 'ustex'],
      ),
    ],
  },
  wire: {
    name: 'Insulated copper',
    group: 'Electronics',
    reports: [
      gap(
        'Cable separation',
        'Copper can come back. Insulation can still be lost.',
        'Granulation separates wire mechanically. Jacket chemistry varies.',
        'EPA models 81% net retention for copper wire. A USB cable also contains connectors and insulation.',
        ['warm', 'copperRecovery', 'wireMetal'],
        {
          loss: 19,
          quality: 'Loss estimate covers the copper-wire stream alone.',
        },
      ),
    ],
  },
  phone: {
    name: 'Mobile phones',
    group: 'Electronics',
    reports: [
      gap(
        'Dismantling',
        'Selling a working phone keeps more than its metal.',
        'Metal refining can require chemical leaching.',
        'A new device must be compared over the same service life as a refurbished one. Parts recovery cannot deliver a working phone.',
        ['elec', 'lithium', 'phoneMetal'],
      ),
    ],
  },
  food: {
    name: 'Food scraps',
    group: 'Organics',
    reports: [
      gap(
        'Compost vs. landfill',
        'Composting avoids much of the methane from burial.',
        'No matched chemical dose for the two routes.',
        'EPA WARM v16 food waste. Net emissions per unit of food discarded, including soil carbon credit. The alternative is landfill.',
        ['compModel', 'food', 'bio'],
        {
          carbon: [-0.15, 0.5],
          carbonUnit: 't CO₂e/ton',
          ruling: 'Lower burden',
          energyNote:
            'Compost turning and landfill gas recovery change the result.',
        },
      ),
    ],
  },
} satisfies Record<string, Material>
export type MaterialId = keyof typeof materials
export const materialIds = Object.keys(materials) as MaterialId[]
export function isMaterial(key: string): key is MaterialId {
  return materialIds.some((id) => id === key)
}
export function material(id: MaterialId): Material {
  return materials[id]
}
export const itemMaterial: Record<Id, MaterialId> = {
  bottle: 'pet',
  yogurt: 'pp',
  lid: 'foil',
  can: 'aluminum',
  glass: 'glass',
  pizza: 'board',
  box: 'board',
  shirt: 'cotton',
  cable: 'wire',
  peel: 'food',
  pouch: 'film',
  cup: 'cup',
  tray: 'tray',
  jug: 'hdpe',
  bag: 'ldpe',
  carton: 'carton',
  phone: 'phone',
  foam: 'ps',
  paper: 'paper',
  steel: 'steel',
}
export const axes = ['energy', 'cost', 'chemicals', 'carbon'] as const
export type Axis = (typeof axes)[number]
export const axisTitle: Record<Axis, string> = {
  energy: 'Energy',
  cost: 'Cost',
  chemicals: 'Chemicals',
  carbon: 'CO₂e',
}
export const unitFor = (r: Report, k: Axis) =>
  ({
    energy: r.energyUnit,
    cost: r.costUnit,
    chemicals: r.chemicalUnit,
    carbon: r.carbonUnit,
  })[k]
export function percent(pair: Pair) {
  return Math.round(((pair[0] - pair[1]) / Math.abs(pair[1])) * 100)
}
export function change(pair: Pair) {
  const p = percent(pair)
  return p > 0 ? '+' + p + '%' : p < 0 ? '−' + Math.abs(p) + '%' : 'Even'
}
export function rankHarm(r: Report) {
  return axes.some((k) => r[k] && r[k]![0] > r[k]![1])
}
