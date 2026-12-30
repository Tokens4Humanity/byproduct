import type { Id, Source } from './catalog'
export type Pair = [number, number]
type Ruling = 'Mixed' | 'Bad trade' | 'Lower burden' | 'Unknown'
// One-sided observations cannot establish a saving or penalty. A measured
// direction can support a verdict. Only numeric pairs produce bars or rates.
type Observation = {
  value: string
  caption: string
  metricValue?: string
  kind?: 'scrap' | 'depot'
}
export type Report = {
  route: string
  // Only for a specific package format. Do not mix this with resin-level studies.
  format?: Id
  ruling: Ruling
  reason: string
  basis: string
  refs: Source[]
  energy?: Pair
  carbon?: Pair
  cost?: Pair
  chemicals?: Pair
  loss?: number
  lossBasis?: string
  output?: string
  comparison?: [string, string]
  heading?: string
  // Keep the original route as the stable link and data export key.
  cartonOutput?: 'Paper pulp' | 'Roofing board' | 'Tissue paper'
  baseline?: string
  measurements?: Partial<Record<Axis, Observation>>
  // Some studies print charts without exact totals. Keep the direction
  // without inventing precision by reading percentages off pixels.
  trend?: Partial<Record<Axis, 'Higher' | 'Lower'>>
  energyMetric?: string
  chemicalMetric?: string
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
  sale: [number, string] | null,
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
    measurements: sale ? { cost: scrapPrice(...sale) } : undefined,
    chemicalInput,
    chemical_burden: 'unknown',
    net_negative_efficiency: mixed ? 'unknown' : false,
    lossBasis: 'collected',
    basis:
      'US EPA WARM v16 (2023). Process energy and its emissions per unit of finished product. Excludes hauling, other process emissions and forest carbon.' +
      (sale
        ? ' The September 2022 US sorting plant example gives the price of sorted scrap. Manufacturing cost is unknown.'
        : ''),
    refs: sale ? ['warm', 'mrfMoney'] : ['warm'],
  }
}
function perWeight(dollarsPerTon: number) {
  const price = (divisor: number) => {
    const cents = (Math.abs(dollarsPerTon) * 100) / divisor
    return (
      (dollarsPerTon < 0 ? '−' : '') +
      cents.toLocaleString('en-US', {
        maximumFractionDigits: cents < 1 ? 3 : 2,
      }) +
      '¢'
    )
  }
  return {
    value: price(2000) + '/lb',
    metricValue: price(907.18474) + '/kg',
  }
}
function scrapPrice(dollarsPerTon: number, label: string): Observation {
  return {
    ...perWeight(dollarsPerTon),
    kind: 'scrap',
    caption: label + ' · US scrap price, Sep 2022',
  }
}
function depotCost(dollarsPerTon: number, material: string): Observation {
  return {
    ...perWeight(dollarsPerTon),
    kind: 'depot',
    caption: material + ' · Oregon depot model, 2023',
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

function germanPaper(integrated: boolean): Report {
  return {
    route: integrated ? 'Same-site mills · Germany' : 'Split mills · Germany',
    reason: integrated
      ? 'The new-paper mill burns biomass. It beats recycled paper on CO₂.'
      : 'Make new pulp and paper at separate mills and recycling wins on CO₂.',
    ruling: integrated ? 'Mixed' : 'Lower burden',
    net_negative_efficiency: integrated ? 'unknown' : false,
    chemical_burden: 'lower',
    energy: [15, integrated ? 39.7 : 53.9],
    energyUnit: 'MJ/kg',
    energyMetric: 'Total',
    carbon: [0.822, integrated ? 0.751 : 1.193],
    carbonUnit: 'kg CO₂e/kg',
    chemicals: [1, integrated ? 90 : 40.3],
    chemicalUnit: 'ppm',
    chemicalMetric: 'AOX to water',
    chemicalInput:
      'AOX tracks halogenated organic compounds discharged to water per unit of paper. It measures one type of pollution.',
    basis:
      'German Environment Agency (2022), Figs. 2, 6 and 11. Office paper delivered to Germany. Total energy includes energy stored in raw materials. The recycling mill makes pulp and paper together. The virgin comparison uses ' +
      (integrated ? 'one integrated mill.' : 'separate pulp and paper mills.'),
    refs: ['paperDE'],
  }
}
function copper(grade: 1 | 2): Report {
  return {
    ...warm(
      'No. ' + grade + ' copper scrap',
      [grade === 1 ? 7.89 : 22.4, 109.23],
      [grade === 1 ? 0.43 : 1.33, 5.95],
      19,
      'Cable jackets come off before smelting. Refining inputs vary.',
      grade === 1
        ? 'Clean copper saves most of the furnace energy.'
        : 'Dirtier copper takes more work. It still beats mining.',
      null,
    ),
    lossBasis: 'of copper wire',
    quality:
      'EPA WARM, Exhibits 2-18 and 2-20 compare ingots. The 81% yield is for the combined copper-wire stream in Exhibit 2-24. It excludes the rest of the cable.',
    refs: ['warm', 'copperRecovery', 'wireMetal'],
  }
}
function clearFilm(steam: boolean): Report {
  return {
    route: steam ? 'A1 film · STRAP-A' : 'A1 film · STRAP-B',
    reason: steam
      ? 'Clear film only. Separating solvents with steam costs more energy and CO₂.'
      : 'Clear film only. Cooling cuts the need for steam.',
    ruling: steam ? 'Bad trade' : 'Lower burden',
    energy: steam ? [100.8, 68.4] : [26.8, 100],
    energyUnit: steam ? 'MJ/kg' : 'index',
    carbon: [steam ? 247.4 : 46, 100],
    carbonUnit: 'index',
    chemicals: [steam ? 56 : 15, 100],
    chemicalUnit: 'index',
    chemicalMetric: 'Toxicity',
    chemicalInput:
      'Solvent recovery uses distillation or cooling. The chemical measure averages the study’s two human toxicity indicators.',
    chemical_burden: 'lower',
    net_negative_efficiency: steam,
    basis:
      'Munguía-López et al. (2023), Figs. 3–5 and 11. Same weight of clear PET/EVOH/PE/EVA film made from industrial scrap or new plastic. This is a different package from a metallized snack bag.' +
      (steam
        ? ''
        : ' Fig. 3 gives a 54% climate saving. The layer breakdown gives 57%. We show the smaller saving.'),
    refs: ['solventFilm'],
  }
}
function asepticMarket(roof: boolean): Report {
  return {
    route: roof ? 'Roof board vs. trash · Oregon' : 'Tissue vs. trash · Oregon',
    heading: roof ? 'Roof board vs. trash' : 'Tissue vs. trash',
    cartonOutput: roof ? 'Roofing board' : 'Tissue paper',
    baseline:
      'Oregon · Compared with sending the carton to landfill or an incinerator.',
    reason: roof
      ? 'The roof board kept all the fiber. Making it still took more energy and emitted more CO₂.'
      : 'Tissue saved energy and CO₂ even after losing some fiber.',
    ruling: roof ? 'Bad trade' : 'Lower burden',
    trend: roof
      ? { energy: 'Higher', carbon: 'Higher' }
      : { energy: 'Lower', carbon: 'Lower', chemicals: 'Lower' },
    measurements: { cost: depotCost(240, 'Coated paper') },
    energyMetric: 'Primary energy',
    chemicalMetric: 'Toxicity',
    chemicalInput: roof
      ? 'The roof board study omitted some impacts.'
      : 'Both modeled human toxicity indicators fell after accounting for the new material displaced.',
    chemical_burden: roof ? 'unknown' : 'lower',
    net_negative_efficiency: roof,
    basis:
      'Oregon DEQ (2022), ' +
      (roof ? 'S1' : 'S2') +
      ' vs. S8. Same weight of aseptic Grade 52 cartons vs. local disposal by landfill and incineration. The charts show the direction of net impacts after credits.',
    quality: roof
      ? 'The model assumes all fiber goes into roof board that displaces gypsum board.'
      : 'The model assumes 87.5% fiber yield, landfilled rejects and a partial credit for displaced tissue.',
    refs: ['oregonCarton', 'depotModel'],
  }
}
export const materials = {
  paper: {
    name: 'Office paper',
    group: 'Paper & cardboard',
    reports: [
      warm(
        'De-inked fiber · US',
        [20.12, 37.01],
        [1.28, 0.93],
        40.3,
        'Ink removal adds a chemical step. No matched dose.',
        'Less energy, more CO₂ from process fuel.',
        [17.75, 'Mixed paper'],
      ),
      germanPaper(true),
      germanPaper(false),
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
          [78.75, 'Cardboard'],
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
        [17.75, 'Mixed paper'],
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
    name: 'Plastic film',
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
      gap(
        'Used cling wrap',
        'Loose food film can tangle in the sorting line.',
        'No matched wash-water or additive data for used household wrap.',
        'US Saran Cling Plus uses LDPE. Asahi Kasei’s Japanese Saran Wrap uses PVDC. Clean LDPE models exclude collection and sorting. They cannot tell us how much used wrap returns as plastic.',
        [
          'foodWrap',
          'wrapJapan',
          'wrapSorter',
          'usres',
          'usresMethod',
          'filmMarket',
          'wrapRetail',
        ],
        {
          format: 'cling',
          quality:
            'Some retailers take clean cling wrap separately. The US residential study counts sales at the sorting plant across all flexible packaging. It does not measure new plastic output.',
        },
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
          [1466.2, 'Cans'],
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
        'Loose sheets and seals',
        'Foil can reach the can furnace and still leave as oxide.',
        'Some plants use heat to strip coatings before melting.',
        'Oregon DEQ reports little metal recovery from foil sold with cans. A Florida study valued foil scrap 60–80% below cans. A separate foil collection can supply a specialist smelter.',
        [
          'depotFoil',
          'depotModel',
          'orFurnace',
          'frSmall',
          'pinFoil',
          'flfoil',
          'norFoil',
          'ashMetal',
          'ashMix',
        ],
        {
          format: 'foil',
          measurements: {
            cost: depotCost(240, 'Foil products'),
          },
          quality:
            'In a separate incinerator study, 27% of the aluminum in a foil mix could be recovered from ash with advanced processing. Neither the ash nor the heat counts as recycled aluminum.',
        },
      ),
      gap(
        'Formed trays',
        'A clean tray needs a buyer who can remelt foil products.',
        'No matched chemical inventory for remelting used trays.',
        'A formed tray is thicker than a loose sheet. Oregon modeled separate collection for foil products. It did not measure a national tray recovery rate.',
        ['foilTrays', 'orFurnace', 'depotFoil', 'depotModel', 'ashMetal'],
        {
          format: 'foilpan',
          measurements: { cost: depotCost(240, 'Foil products') },
          quality:
            'One incinerator test found 51% of the aluminum in trays was recoverable from ash with advanced treatment. This is a different route from direct remelting.',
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
        [188.44, 'Steel cans'],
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
        [-25.31, 'Glass'],
      ),
      {
        route: 'Road fill vs. landfill · Oregon',
        heading: 'Road fill vs. landfill',
        reason:
          'In Oregon’s model, a special trip to turn glass into aggregate made three impacts worse.',
        ruling: 'Bad trade',
        trend: { energy: 'Higher', chemicals: 'Higher', carbon: 'Higher' },
        measurements: { cost: depotCost(77, 'Glass') },
        energyMetric: 'Primary energy',
        chemicalMetric: 'Toxicity',
        chemicalInput:
          'Oregon’s non-cancer human toxicity indicator rose. It is an estimate across the process.',
        chemical_burden: 'high',
        net_negative_efficiency: true,
        basis:
          'Oregon DEQ (2022), S9 vs. S15. A dedicated drop-off trip outside the metro area with few depots, followed by crushing into aggregate. The alternative is the same weight collected with trash and landfilled. See slides 7, 75, 81 and 99.',
        refs: ['oregonGlass', 'depotModel'],
      },
    ],
  },
  carton: {
    name: 'Liquid cartons',
    group: 'Composites',
    reports: [
      {
        route: 'Pulp vs. burn · Netherlands',
        heading: 'Pulp it or burn it?',
        cartonOutput: 'Paper pulp',
        baseline: 'Netherlands · Compared with burning the carton for energy.',
        comparison: ['Pulp', 'Burn'],
        reason:
          'In the Dutch model, the CO₂ saving nearly vanishes unless the rejects replace coal.',
        ruling: 'Mixed',
        loss: 56.2,
        output: 'pulp',
        lossBasis: 'discarded',
        carbon: [-0.16, 0.36],
        carbonUnit: 'kg CO₂e/kg',
        measurements: {
          energy: {
            value: '0.195 kWh/lb',
            metricValue: '0.431 kWh/kg',
            caption: 'Sorting and pulping electricity only',
          },
          cost: depotCost(240, 'Cartons'),
          chemicals: {
            value: 'None added',
            caption: 'Water-only pulping · REPA trial',
          },
        },
        chemicalInput:
          'A separate REPA trial used water and agitation without adding heat or chemicals.',
        net_negative_efficiency: 'unknown',
        chemical_burden: 'unknown',
        basis:
          'CE Delft (2021), Tables 8 and 10. The Dutch model sends 30.2% paper, 23.6% plastic and 2.4% aluminum to rejects. It credits the recovered pulp and coal displaced by burning rejects. A regular incinerator earns much less credit.',
        quality:
          'The model mixes chilled and shelf-stable cartons. The pulp yield is an average across both.',
        refs: ['nlClimate', 'nlPilot', 'depotModel', 'orCupCost', 'drink'],
      },
      asepticMarket(true),
      asepticMarket(false),
    ],
  },
  film: {
    name: 'Multilayer film',
    group: 'Composites',
    reports: [
      gap(
        'Metallized snack bags',
        'A silver snack bag has no proven payoff here.',
        'Solvent separation needs purification and solvent recovery.',
        'Mixed laminates require matched usable outputs across layers. Clean LDPE is a separate process.',
        ['multi', 'foil'],
      ),
      clearFilm(true),
      clearFilm(false),
    ],
  },
  cup: {
    name: 'Lined paper cups',
    group: 'Composites',
    reports: [
      gap(
        'Paper cup · lab test',
        'Extra refining frees the paper. A fifth still misses the cut.',
        'The refiner separates layers mechanically.',
        'Bilek et al. (2021). A lab refiner recovered 79.6% of the input mass as fiber from shredded cups at 4% solids. The electricity shown covers a single pass. Recovery was 72.3% at 2% solids.',
        ['laminate', 'cupnew', 'fiberLab', 'depotModel', 'orCupCost'],
        {
          loss: 20.4,
          lossBasis: 'of cup stock',
          output: 'fiber',
          measurements: {
            cost: depotCost(240, 'Coated paper'),
            energy: {
              value: '≈0.036 kWh/lb',
              metricValue: '≈0.08 kWh/kg',
              caption: 'One refiner pass · 4% solids',
            },
          },
          quality:
            'A different method in Brito et al. (2026) yielded 71.2% on average from four cup stocks. Neither test measures how many cups reach a mill.',
        },
      ),
    ],
  },
  ps: {
    name: 'Polystyrene foam',
    group: 'Plastic',
    reports: [
      gap(
        'Clean EPS vs. burn + replace',
        'Clean foam beats burning it and making new solid plastic on CO₂.',
        'The model covers non-brominated packaging foam.',
        'CE Delft for De Vries Recycling (2025), Fig. 2. Dutch collection and recycling into solid polystyrene vs. waste-to-energy plus enough virgin resin to match the output. Food-soiled trays are outside the study.',
        ['foamNL', 'common', 'depotModel'],
        {
          heading: 'Recycle vs. burn and replace',
          measurements: { cost: depotCost(1984, 'Block foam') },
          comparison: ['Recycled', 'Burn + new'],
          loss: 3,
          lossBasis: 'of clean EPS',
          output: 'resin',
          carbon: [0.16, 5.65],
          carbonUnit: 'kg CO₂e/kg',
          energyNote: 'Compaction and hauling use energy.',
        },
      ),
      {
        route: 'Extra trip vs. shared trip',
        heading: 'Drive just for foam?',
        reason: 'The extra drive wipes out the CO₂ saving in Oregon’s model.',
        ruling: 'Bad trade',
        trend: { energy: 'Higher', chemicals: 'Higher', carbon: 'Higher' },
        energyMetric: 'Primary energy',
        chemicalMetric: 'Toxicity',
        chemicalInput:
          'Potential non-cancer human toxicity rises when the entire drive is counted against the foam.',
        chemical_burden: 'high',
        net_negative_efficiency: true,
        basis:
          'Oregon DEQ (2022), S4 vs. S3. Both scenarios compact foam and send it for mechanical recycling. One counts all travel for an extra drive. The other assumes a trip you already make. See slides 20–21, 34, 39 and 45.',
        quality:
          'This compares two ways of getting to the same recycling plant. The extra trip is the bad trade.',
        refs: ['oregonEPS'],
      },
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
    name: 'Cotton & blends',
    group: 'Textiles',
    reports: [
      gap(
        'Mixed fabrics',
        'Short fibers may need new material blended back in.',
        'Separating blends can require solvents.',
        'A wearable garment, recovered fiber and a cleaning rag do different jobs. A precise comparison needs the fiber blend and next use.',
        ['textiles', 'ustex'],
      ),
      {
        route: 'Cotton fiber',
        reason:
          'Less fossil energy and CO₂ for cotton fiber. Check for blends.',
        comparison: ['Recycled', 'New cotton'],
        ruling: 'Lower burden',
        energy: [5.749, 15],
        energyUnit: 'MJ/kg',
        energyMetric: 'Fossil',
        carbon: [0.381, 1.958],
        carbonUnit: 'kg CO₂e/kg',
        chemicalInput:
          'Pesticides and fiber treatments differ. Toxicity results were incompatible.',
        chemical_burden: 'unknown',
        net_negative_efficiency: false,
        basis:
          'Miljögiraff for H&M (2016), Table 1. A mechanical recycling model vs. the PE conventional cotton dataset, per equal weight of fiber. Excludes crop rotation and carbon storage. The other virgin dataset gives larger savings.',
        quality:
          'Shorter fibers may need new cotton blended in before spinning. This study stops before making the shirt.',
        refs: ['cottonLC', 'textiles'],
      },
    ],
  },
  wire: {
    name: 'Copper wire',
    group: 'Electronics',
    reports: [copper(1), copper(2)],
  },
  phone: {
    name: 'Mobile phones',
    group: 'Electronics',
    reports: [
      {
        route: 'Refurbished vs. new',
        heading: 'Refurbished vs. new',
        comparison: ['Refurbished', 'New'],
        reason: 'A second life avoids most of the footprint of a new phone.',
        ruling: 'Lower burden',
        energy: [103, 423],
        energyUnit: 'MJ/year',
        energyMetric: 'Fossil',
        carbon: [3.8, 28.4],
        carbonUnit: 'kg CO₂e/year',
        chemicalInput: 'New screens and replacement batteries change the mix.',
        net_negative_efficiency: false,
        chemical_burden: 'unknown',
        basis:
          'French ADEME (2022), Tables 27–28 and p. 160. One year of phone use. The reference case gives the refurbished device two years and the new one three. Fossil resource use includes energy in feedstocks.',
        refs: ['repairFR', 'elec'],
      },
      gap(
        'Dismantling',
        'Selling a working phone keeps more than its metal.',
        'Metal refining can require chemical leaching.',
        'A new device must be compared over the same service life as a refurbished one. Parts recovery cannot deliver a working phone.',
        ['elec', 'lithium', 'phoneMetal'],
      ),
    ],
  },
  rigid: {
    name: 'Unmarked rigid plastic',
    group: 'Plastic',
    reports: [
      gap(
        'Sorting by resin',
        'Look for a number on the body. The cap can be a different resin.',
        'Additives and attached parts can change the washing process.',
        'PET, HDPE and PP go through different processes. A single plastic average cannot compare them with new resin.',
        ['apr', 'cosmetics', 'polyData'],
      ),
    ],
  },
  mechanism: {
    name: 'Mixed hardware',
    group: 'Composites',
    reports: [
      gap(
        'Dismantling',
        'Fused plastic and metal need their own separation step.',
        'Coatings and grips can stay with the metal.',
        'Pumps, small mechanical parts and blades require different handling. No matched comparison for the assembled product and new replacement parts.',
        ['cosmetics', 'trigger', 'razorReturn'],
      ),
    ],
  },
  pack: {
    name: 'Bonded packaging',
    group: 'Composites',
    reports: [
      gap(
        'Separating the layers',
        'A paper mill buys the fiber. There may be no buyer for the rest.',
        'Coatings can require extra treatment.',
        'Window films, foils, plastic bubbles and waterproof layers differ. No paired model for the same mix made from new materials.',
        ['eggPack', 'padded', 'multi'],
      ),
    ],
  },
  capsules: {
    name: 'Coffee pods',
    group: 'Composites',
    reports: [
      gap(
        'Aluminum pod',
        'Ordinary sorting cannot separate the wet grounds from the shell.',
        'The trial used a salt flux. Some batches also needed heat treatment.',
        'Ag Choice separates returned capsules in New Jersey. Nespresso estimates 33% recycling globally for its own capsules in 2025, including dedicated systems. Wibner et al. (2025), pp. 1–3, measured 50–95% metal yield from prepared scrap after removing the grounds. Neither measures ordinary sorting across brands or compares remelting with new metal.',
        ['capsuleYield', 'capsule', 'podReturns'],
        {
          measurements: {
            energy: {
              value: 'More steps',
              caption: 'Drying and remelting. Heat treatment improved yield.',
            },
            chemicals: {
              value: 'Salt flux',
              caption: 'Sodium and potassium chlorides plus calcium fluoride',
            },
          },
        },
      ),
      gap(
        'Plastic pod',
        'Small pods can fall through screens before the plastic reaches a sorter.',
        'Grounds, foil and a filter have to come out before washing the shell.',
        'SCS Engineers (2025), pp. 8–9, for the advocacy group Truth in Advertising. Four of 17 US respondents would accept a cleaned, separated K-Cup. The survey covered 15 sorting plants and two transfer stations. It did not measure recycling yield or a national rate.',
        ['podStudy', 'mrf'],
      ),
    ],
  },
  boxboard: {
    name: 'Printed boxboard',
    group: 'Paper & cardboard',
    reports: [
      gap(
        'Bleached board',
        'The pulper recovered about seven tenths as fiber.',
        'Filler, ink and additives can leave with the water.',
        'Brito et al. (2026), Table 1. Four printed bleached boards averaged 70.4% fiber yield in a lab repulper. Loss here includes screen rejects. No matched production study for this mix.',
        ['fiberLab', 'cerealBox'],
        { loss: 29.6, output: 'fiber', lossBasis: 'in the lab' },
      ),
      gap(
        'Unbleached board',
        'A brown core still loses fiber.',
        'The process separates contaminants and fillers.',
        'Brito et al. (2026), Table 1. Seven printed unbleached boards averaged 74.8% fiber yield. The rest includes screen rejects. These are sample means, not national rates.',
        ['fiberLab', 'cerealBox'],
        { loss: 25.2, output: 'fiber', lossBasis: 'in the lab' },
      ),
    ],
  },
  fiber: {
    name: 'Other paper and pulp',
    group: 'Paper & cardboard',
    reports: [
      gap(
        'Paper mill',
        'An additive or window can leave the line as residue.',
        'Wet-strength resins can make pulping harder.',
        'Sacks, envelopes, molded pulp and sleeves use different stocks. An office paper or corrugated box yield would misstate their losses.',
        ['paperBags', 'envelopes', 'eggPack'],
      ),
    ],
  },
  thermal: {
    name: 'Thermal paper',
    group: 'Paper & cardboard',
    reports: [
      gap(
        'Thermal receipts',
        'A tiny slip can put the color developer into the next sheet.',
        'BPA or replacement developers can enter recovered pulp.',
        'The German Environment Agency and Minnesota Pollution Control Agency flag contamination. No matched emissions or cost comparison with new receipt stock.',
        ['receiptDE', 'thermalUS'],
        {
          measurements: {
            chemicals: {
              value: 'BPA or BPS',
              caption: 'Possible color developers. Dose unknown.',
            },
          },
        },
      ),
    ],
  },
  footwear: {
    name: 'Mixed footwear',
    group: 'Textiles',
    reports: [
      gap(
        'Separating the sole',
        'A wearable pair already has a second use. A glued sole needs a separation line.',
        'Rubber, foam and adhesives differ by shoe.',
        'The Re_SHOES pilot separates shoe components. No pair of like-for-like results for a recovered sole and a new one used for the same distance.',
        ['shoeLine', 'shoeMake', 'eeaTextile'],
      ),
    ],
  },
  devices: {
    name: 'Small electronics',
    group: 'Electronics',
    reports: [
      gap(
        'Device take-back',
        'Circuit boards, cells and housings go to different processes.',
        'Battery chemistry and board treatment matter.',
        'A small device is not interchangeable with a phone. A matched comparison needs a material inventory, recovery measurements and an equivalent new product.',
        ['eReturn', 'lithium', 'elec'],
      ),
    ],
  },
  cells: {
    name: 'Portable batteries',
    group: 'Electronics',
    reports: [
      gap(
        'Battery recycling',
        'Chemistry decides the process. A collection rate cannot tell you the metal yield.',
        'Alkaline, nickel and lithium cells have different electrolytes.',
        'A comparison with a new cell needs matched chemistry, energy capacity and useful cycle life. Keep lithium cells out of household waste.',
        ['batteries', 'batteryEU', 'batteryRates', 'lithium'],
      ),
    ],
  },
  food: {
    name: 'Food scraps',
    group: 'Organics',
    reports: [
      {
        route: 'Compost vs. landfill',
        heading: 'Compost vs. landfill',
        comparison: ['Compost', 'Landfill'],
        reason:
          'Composting takes more energy in these studies. It cuts methane.',
        ruling: 'Mixed',
        energy: [0.47, 0.12],
        energyUnit: 'MJ/kg',
        energyMetric: 'Net',
        carbon: [0.053, 0.51],
        carbonUnit: 'kg CO₂e/kg',
        chemicalInput:
          'Some compost displaces synthetic fertilizer. The dose varies.',
        net_negative_efficiency: 'unknown',
        chemical_burden: 'unknown',
        basis:
          'US EPA From Field to Bin (2023), Table 3-5. Median net impacts for equal weights of discarded food across different studies. Energy covers six compost and three landfill scenarios. Climate covers 26 and 15 respectively.',
        refs: ['foodReview', 'food', 'bio'],
      },
      gap(
        'Compost with soil credit',
        'Composting avoids much of the methane from burial.',
        'No matched chemical dose for the two routes.',
        'EPA WARM v16 food waste. Net emissions per unit of food discarded, including soil carbon credit. The alternative is landfill.',
        ['compModel', 'food', 'bio'],
        {
          carbon: [-0.15, 0.5],
          carbonUnit: 't CO₂e/ton',
          heading: 'Compost vs. landfill',
          comparison: ['Compost', 'Landfill'],
          energyNote:
            'Compost turning and landfill gas recovery change the result.',
        },
      ),
      {
        route: 'Digestion vs. landfill',
        heading: 'Digestion vs. landfill',
        comparison: ['Digestion', 'Landfill'],
        reason:
          'Make biogas and use the leftovers on soil. Both measures improve.',
        ruling: 'Lower burden',
        energy: [-7, 0.12],
        energyUnit: 'MJ/kg',
        energyMetric: 'Net',
        carbon: [-0.11, 0.51],
        carbonUnit: 'kg CO₂e/kg',
        net_negative_efficiency: false,
        chemical_burden: 'unknown',
        chemicalInput: 'Digestate can displace some fertilizer.',
        basis:
          'US EPA From Field to Bin (2023), Table 3-5. Median impacts per weight of food across studies of anaerobic digestion and landfill. Negative values include credits. Energy covers 14 and three scenarios. Climate covers 48 and 15.',
        refs: ['foodReview', 'digestion'],
      },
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
// The film group also covers used kitchen wraps made of other resins.
export function reportMaterial(id: MaterialId, r: Report) {
  return id === 'ldpe' && !r.format ? 'LDPE film' : material(id).name
}
export function reportPath(id: MaterialId, index: number) {
  const route = material(id).reports[index]?.route
  const query =
    index && route ? '?route=' + encodeURIComponent(route.toLowerCase()) : ''
  return '/materials/' + id + query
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
  pump: 'rigid',
  spray: 'rigid',
  tube: 'pack',
  brush: 'mechanism',
  razor: 'mechanism',
  deodorant: 'rigid',
  jar: 'glass',
  clamshell: 'rigid',
  pod: 'capsules',
  crisptube: 'pack',
  foil: 'foil',
  cling: 'ldpe',
  foilpan: 'foil',
  cereal: 'boxboard',
  mailer: 'pack',
  envelope: 'fiber',
  eggs: 'fiber',
  receipt: 'thermal',
  paperbag: 'fiber',
  news: 'news',
  earbuds: 'devices',
  battery: 'cells',
  shoe: 'footwear',
  jeans: 'cotton',
  tea: 'food',
  grounds: 'food',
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
  return axes.some(
    (k) => r.trend?.[k] === 'Higher' || (r[k] && r[k]![0] > r[k]![1]),
  )
}
