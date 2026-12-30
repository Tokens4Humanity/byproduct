import type { Id } from './catalog'
import {
  material,
  reportPath,
  change,
  type MaterialId,
  type Report,
  type Axis,
} from './impact'
import { verdict } from './verdict'

export const colors = {
  'Lower burden': 'lower',
  Mixed: 'mixed',
  'Bad trade': 'higher',
  Unknown: 'open',
} as const

// Name the physical example and the precise report separately. Reordering
// a multi-route comparison must not silently change a published cell.
function cell(
  id: MaterialId,
  pic: Id,
  symbol: string,
  process: string,
  detail = '',
  route?: string,
) {
  const m = material(id)
  const index =
    route === undefined ? 0 : m.reports.findIndex((r) => r.route === route)
  const r = m.reports[index]
  if (!r) throw new Error('Unmatched table cell ' + id + ' / ' + route)
  const note = detail || (r.loss != null ? r.loss + '% of input lost' : '')
  return {
    id,
    pic,
    symbol,
    process,
    detail: note.replace(
      '{yield}',
      r.loss == null ? '' : (100 - r.loss).toFixed(1),
    ),
    m,
    r,
    index,
    call: verdict(id, r, pic),
    href: id === 'foil' ? '/check/foil#comparison' : reportPath(id, index),
  }
}
export type Cell = ReturnType<typeof cell>
export const cells = [
  cell('aluminum', 'can', 'Al', 'Aluminum cans', 'Can remelting'),
  cell('glass', 'glass', 'Glass', 'Bottle remelt'),
  cell(
    'foil',
    'foil',
    'Foil',
    'Loose foil · mixed bin',
    'Thin foil can burn away during melting.',
  ),
  cell('steel', 'steel', 'Fe', 'Steel cans'),
  cell('wire', 'cable', 'Cu', 'No. 1 copper scrap', 'Wire to ingot'),
  cell(
    'glass',
    'glass',
    'Glass',
    'Road fill vs. landfill',
    'Extra trip · Oregon',
    'Road fill vs. landfill · Oregon',
  ),

  cell('pet', 'bottle', 'PET', 'Mechanical', '', 'Mechanical'),
  cell('hdpe', 'jug', 'HDPE', 'Mechanical', '', 'Mechanical'),
  cell('pp', 'yogurt', 'PP', 'Mechanical', '', 'Mechanical'),
  cell('ldpe', 'bag', 'LDPE', 'Mechanical', '', 'Mechanical'),
  cell(
    'carton',
    'carton',
    'Carton',
    'Tissue vs. trash',
    'Aseptic · Oregon',
    'Tissue vs. trash · Oregon',
  ),
  cell('board', 'box', 'Box', 'Corrugated board'),
  cell('pet', 'bottle', 'PET', 'Enzymatic', '', 'Enzymatic'),
  cell('hdpe', 'jug', 'HDPE', 'Dissolution', '', 'Dissolution'),
  cell('pp', 'yogurt', 'PP', 'Dissolution', '', 'Dissolution'),
  cell('ldpe', 'bag', 'LDPE', 'Dissolution', '', 'Dissolution'),
  cell(
    'carton',
    'carton',
    'Carton',
    'Roofing vs. trash',
    'Aseptic · Oregon',
    'Roof board vs. trash · Oregon',
  ),
  cell('paper', 'paper', 'Paper', 'Office paper', '', 'De-inked fiber · US'),

  cell('news', 'news', 'News', 'Newsprint'),
  cell(
    'boxboard',
    'cereal',
    'Board',
    'Cereal boxes',
    '{yield}% fiber yield in a lab pulper.',
    'Bleached board',
  ),
  cell(
    'fiber',
    'envelope',
    'Pulp',
    'Paper envelopes',
    'Mills screen out small windows.',
  ),
  cell(
    'cup',
    'cup',
    'Cup',
    'Plastic lining',
    '{yield}% fiber yield after lab refining.',
  ),
  cell(
    'thermal',
    'receipt',
    'Slip',
    'Thermal receipts',
    'Coatings can contaminate pulp.',
  ),
  cell(
    'pack',
    'mailer',
    'Mail',
    'Padded mailers',
    'If plastic won’t peel off the paper.',
  ),
  cell(
    'ps',
    'foam',
    'EPS',
    'Clean foam',
    'vs. burn + replace',
    'Clean EPS vs. burn + replace',
  ),
  cell(
    'rigid',
    'clamshell',
    'Rigid',
    'Unmarked plastic',
    'Both shape and resin affect sorting.',
  ),
  cell(
    'tray',
    'tray',
    'Tray',
    'Dark plastic',
    'Black pigment can blind the sorter.',
  ),
  cell(
    'film',
    'pouch',
    'Film',
    'Snack bags',
    'Metal and plastic are bonded.',
    'Metallized snack bags',
  ),
  cell(
    'capsules',
    'pod',
    'Pod',
    'Aluminum pods',
    'Unless a dedicated program takes it.',
    'Aluminum pod',
  ),
  cell(
    'mechanism',
    'pump',
    'Pump',
    'Mixed hardware',
    'The spring stays in the plastic head.',
  ),
  cell(
    'cotton',
    'shirt',
    'Cotton',
    'Mechanical fiber',
    'vs. virgin cotton',
    'Cotton fiber',
  ),
  cell(
    'footwear',
    'shoe',
    'Shoe',
    'Worn, glued sole',
    'Unless a specialist takes it apart.',
  ),
  cell(
    'phone',
    'phone',
    'Phone',
    'Refurbishment',
    'Per year of use',
    'Refurbished vs. new',
  ),
  cell(
    'devices',
    'earbuds',
    'Buds',
    'Small electronics',
    'Return the case with the buds.',
  ),
  cell(
    'cells',
    'battery',
    'Cells',
    'Batteries',
    'Use a battery collection point.',
  ),
  cell('food', 'peel', 'Food', 'Compost vs. landfill', 'Study medians'),
]

export function delta(r: Report, key: Axis) {
  if (r[key]) return change(r[key]!)
  switch (r.trend?.[key]) {
    case 'Higher':
      return '↑'
    case 'Lower':
      return '↓'
    default:
      return '—'
  }
}

// Reading across two or four columns, compare the two routes for a
// material side by side. Wider layouts place them one above the other.
export const compactOrder = [
  0, 2, 3, 4, 1, 5, 6, 12, 7, 13, 8, 14, 9, 15, 10, 16, 11, 17,
]
