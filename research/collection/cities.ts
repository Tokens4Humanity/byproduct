import type { Id, Source } from '../../public/src/catalog'
import europe from '../../public/data/europe.json'

export type Place = {
  key: string
  name: string
  country: string
  region: 'US' | 'EU'
  scope: 'City' | 'Country' | 'State' | 'Region'
}
const city = (key: string, name: string, country = 'US'): Place => ({
  key,
  name,
  country,
  region: country === 'US' ? 'US' : 'EU',
  scope: 'City',
})
const states =
  'Alabama:AL|Alaska:AK|Arizona:AZ|Arkansas:AR|California:CA|Colorado:CO|Connecticut:CT|Delaware:DE|District of Columbia:DC|Florida:FL|Georgia:GA|Hawaii:HI|Idaho:ID|Illinois:IL|Indiana:IN|Iowa:IA|Kansas:KS|Kentucky:KY|Louisiana:LA|Maine:ME|Maryland:MD|Massachusetts:MA|Michigan:MI|Minnesota:MN|Mississippi:MS|Missouri:MO|Montana:MT|Nebraska:NE|Nevada:NV|New Hampshire:NH|New Jersey:NJ|New Mexico:NM|New York:NY|North Carolina:NC|North Dakota:ND|Ohio:OH|Oklahoma:OK|Oregon:OR|Pennsylvania:PA|Rhode Island:RI|South Carolina:SC|South Dakota:SD|Tennessee:TN|Texas:TX|Utah:UT|Vermont:VT|Virginia:VA|Washington:WA|West Virginia:WV|Wisconsin:WI|Wyoming:WY'.split(
    '|',
  )
export const cities = [
  city('nyc', 'New York City, NY'),
  city('pdx', 'Portland, OR'),
  city('aus', 'Austin, TX'),
  city('warsaw', 'Warsaw, Poland', 'PL'),
]
export const places: Place[] = [
  ...cities,
  {
    key: 'us',
    name: 'United States',
    country: 'US',
    region: 'US',
    scope: 'Country',
  },
  ...states.map((x) => {
    const [name, ab] = x.split(':')
    return {
      name,
      key: 'us-' + ab,
      country: 'US',
      region: 'US',
      scope: 'State',
    } as Place
  }),
  ...Object.entries(europe).map(
    ([key, { name }]) =>
      ({
        name: key === 'EU27_2020' ? 'European Union' : name,
        key,
        country: key,
        region: 'EU',
        scope: key === 'EU27_2020' ? 'Region' : 'Country',
      }) as Place,
  ),
]
export type Route =
  'Collected' | 'Conditional' | 'Keep out' | 'Separate' | 'Unknown'
export type Rule = { route: Route; action: string; refs: Source[] }
type Book = Partial<Record<Id, Rule>>
const r = (route: Route, action: string, ...refs: Source[]): Rule => ({
  route,
  action,
  refs,
})
const yes = (action: string, ...refs: Source[]) =>
  r('Collected', action, ...refs)
const out = (action: string, ...refs: Source[]) =>
  r('Keep out', action, ...refs)
const sep = (action: string, ...refs: Source[]) =>
  r('Separate', action, ...refs)
const test = (action: string, ...refs: Source[]) =>
  r('Conditional', action, ...refs)
const nyContainer = yes(
  'Empty and rinse it. Put it with metal, glass, rigid plastic and cartons.',
  'ny',
)
const nyPaper = yes('Put clean, dry paper in mixed paper recycling.', 'nyPaper')
const ny: Book = {
  bottle: nyContainer,
  jug: nyContainer,
  can: nyContainer,
  steel: nyContainer,
  glass: nyContainer,
  carton: nyContainer,
  tray: nyContainer,
  yogurt: yes(
    'Peel off the lid. Empty and rinse the rigid tub, then put it with metal, glass, plastic and cartons.',
    'ny',
  ),
  lid: test(
    'Real aluminum foil goes with metal recycling. Remove the yogurt first. Keep flexible plastic seals out.',
    'ny',
  ),
  box: yes(
    'Flatten the box for paper recycling. Light grease is OK. Compost heavily food-soiled sections.',
    'nyPaper',
    'nyBio',
  ),
  paper: nyPaper,
  cup: yes(
    'Separate the lid. Put the empty, dry paper cup with mixed paper and cardboard.',
    'nyPaper',
  ),
  bag: out(
    'Keep soft film out of curbside recycling. Look for a dedicated bag return.',
    'ny',
  ),
  foam: out('Foam goes in trash, outside mixed recycling.', 'ny'),
  pouch: out(
    'Put the empty wrapper in trash. Flexible pouches are excluded.',
    'ny',
  ),
  cable: out(
    'Keep cords out of the bin. NYC lists loose cords with trash. Check for a cable recycler first.',
    'ny',
  ),
  phone: sep(
    'Use an electronics drop-off that takes phones. Keep battery devices out of household bins.',
    'nyElectronics',
    'lithium',
  ),
  peel: sep('Remove the sticker and use curbside compost.', 'nyBio'),
  shirt: sep(
    'Donate wearable clothing or use a textile drop-off. Keep it out of mixed recycling.',
    'nyCloth',
  ),
}
const pdxPlastic = test(
  'Recycle empty bottles, jugs and tubs at least 2 × 2 inches. Keep screw caps attached. Remove loose lids.',
  'pdx',
  'pdxSize',
)
const pdxBlue = yes(
  'Empty and dry it, then use the mixed recycling bin.',
  'pdx',
)
const pdx: Book = {
  bottle: pdxPlastic,
  jug: pdxPlastic,
  yogurt: test(
    'Peel the seal off. Empty, rinse and dry the tub. Recycle tubs at least 2 × 2 inches. Keep loose lids out.',
    'pdxSize',
    'pdx',
  ),
  lid: test(
    'Keep a loose foil lid out. Combine clean, dry aluminum foil into a ball at least the size of a baseball. No plastic film.',
    'pdxSize',
  ),
  glass: sep(
    'Empty bottles and jars go in separate glass collection. Remove lids.',
    'pdx',
  ),
  can: pdxBlue,
  steel: pdxBlue,
  box: yes(
    'Flatten for mixed recycling. A little grease is OK. Put food-covered pizza boxes in residential compost or trash.',
    'pdxSize',
  ),
  paper: yes('Keep paper dry and put it with mixed recycling.', 'pdx'),
  carton: yes(
    'Empty and dry the carton. Remove the plastic cap before recycling.',
    'pdx',
    'pdxSize',
  ),
  cup: out('Keep takeaway coffee cups out of mixed recycling.', 'pdx'),
  bag: out(
    'Keep plastic bags out of mixed recycling. Check for a dedicated collection.',
    'pdx',
  ),
  pouch: out('Keep snack wrappers out of the recycling bin.', 'pdx'),
  tray: out(
    'Flat plastic trays are outside the accepted bottle, jug, tub and bucket shapes.',
    'pdxSize',
    'pdx',
  ),
  foam: out('Keep foam packaging out of mixed recycling.', 'pdx'),
  peel: sep('Remove stickers and use the residential compost cart.', 'pdxBio'),
}
const blue = yes(
  'Empty, rinse and put it loose in the blue recycling cart.',
  'aus',
)
const aus: Book = {
  can: blue,
  steel: blue,
  glass: blue,
  carton: blue,
  cup: blue,
  bottle: blue,
  jug: blue,
  tray: blue,
  yogurt: yes(
    'Remove the foil seal. Rinse the hard plastic tub for the blue cart. Attach any matching rigid lid.',
    'ausPlastic',
    'aus',
  ),
  lid: test(
    'Only clean aluminum foil, balled to at least 2 inches, goes in the blue cart. Do not toss in a thin seal loose.',
    'aus',
  ),
  bag: sep(
    'Take clean film to the Recycle and Reuse Center or a participating store. Keep bags out of the blue cart.',
    'ausPlastic',
  ),
  foam: sep(
    'Check the Recycle and Reuse Center for foam drop-off. No packing peanuts.',
    'ausPlastic',
  ),
  paper: yes('Place mixed paper loose in the blue cart.', 'aus'),
  box: yes('Flatten clean cardboard for the blue cart.', 'aus'),
}
const yellow = yes(
  'Empty the packaging and use yellow for metals and plastics. No washing needed unless your municipality asks.',
  'plMetal',
  'plWash',
)
const polish: Book = {
  bottle: yellow,
  jug: yellow,
  can: yellow,
  steel: yellow,
  yogurt: yes(
    'Empty the tub and peel the lid off. Put the plastic pot in yellow. No washing needed unless required locally.',
    'plMetal',
    'plWash',
  ),
  lid: test(
    'Separate real aluminum foil for the yellow metals and plastics stream. Check the material if the seal is laminated.',
    'plMetal',
    'plWash',
  ),
  bag: yellow,
  carton: yellow,
  tray: yellow,
  glass: yes(
    'Use the glass packaging collection. Check for separate clear and colored glass bins.',
    'pl',
  ),
  box: yes('Flatten clean cardboard and place it in the blue paper bin.', 'pl'),
  paper: yes('Use blue for dry, uncoated paper.', 'pl'),
  peel: sep('Use the brown bio bin for fruit and vegetable scraps.', 'pl'),
  shirt: sep(
    'Keep textiles separate. Take worn-out clothes to a municipal PSZOK collection point.',
    'pl',
  ),
  phone: sep(
    'Use a municipal PSZOK or dedicated electronics collection.',
    'pl',
  ),
}
const warsaw: Book = {
  ...polish,
  yogurt: yes(
    'Peel off the lid, scrape the tub empty and put the plastic tub in yellow. No washing needed.',
    'wrs',
  ),
  lid: yes(
    'Peel the lid off and empty it. Warsaw lists yogurt lids for the yellow bin.',
    'wrsLid',
    'wrs',
  ),
  cup: out(
    'The lined paper cup goes in the black mixed-waste bin. Separate the lid.',
    'wrs',
  ),
  foam: test(
    'Clean packaging foam goes in yellow. Food-soiled foam goes in black mixed waste.',
    'wrs',
  ),
  glass: yes(
    'Empty bottles and jars go in green glass collection. No need to wash.',
    'wrs',
  ),
  peel: sep(
    'Remove stickers and put loose fruit peel in the brown bio bin.',
    'wrs',
  ),
  cable: sep(
    'Use a municipal PSZOK for electrical waste. Check acceptance for loose accessories.',
    'wrs',
    'pl',
  ),
  shirt: polish.shirt,
}
const germanPack = yes(
  'Empty the packaging and use the yellow bin or bag where provided. Separate paper parts.',
  'de',
)
const de: Book = {
  yogurt: yes(
    'Peel off the lid. Put the empty plastic tub and lid loose in yellow. Put a removable paper sleeve with paper.',
    'de',
  ),
  lid: yes('Remove the seal and put it loose in the yellow bin or bag.', 'de'),
  jug: germanPack,
  bag: germanPack,
  pouch: germanPack,
  tray: germanPack,
  carton: germanPack,
  steel: germanPack,
  paper: yes('Use the separate paper collection for clean paper.', 'de'),
  box: yes('Use paper collection for clean cardboard.', 'de'),
  glass: test(
    'Return deposit bottles first. Use glass collection for non-deposit bottle glass.',
    'de',
  ),
  can: test(
    'Check for a deposit first. Non-deposit metal packaging goes in yellow.',
    'de',
  ),
  bottle: test(
    'Check for a deposit first. Non-deposit plastic packaging goes in yellow.',
    'de',
  ),
}
const frenchPack = yes(
  'Empty the packaging and put it loose in the yellow recycling bin. No washing needed.',
  'fr',
)
const fr: Book = {
  yogurt: frenchPack,
  bottle: frenchPack,
  jug: frenchPack,
  tray: frenchPack,
  can: frenchPack,
  steel: frenchPack,
  lid: frenchPack,
  pouch: frenchPack,
  carton: frenchPack,
  bag: frenchPack,
}
const books: Record<string, Book> = {
  nyc: ny,
  pdx,
  aus,
  warsaw,
  PL: polish,
  DE: de,
  FR: fr,
}
export const hasBook = (place: Place) => !!books[place.key]
export function routeFor(id: Id, place: Place): Rule {
  const ruled = books[place.key]?.[id]
  if (ruled) return ruled
  if (id === 'phone' && place.region === 'EU')
    return sep(
      'Use separate electronics collection. Confirm your local return point.',
      'elec',
    )
  if (id === 'phone')
    return sep(
      'Keep lithium battery devices out of trash and household recycling. Contact an electronics recycler.',
      'lithium',
    )
  return r(
    'Unknown',
    'Local acceptance is unverified. Check your municipal guide or hauler before using a bin.',
  )
}
export function deposit(id: Id, place: Place): Rule | undefined {
  if (!(['bottle', 'can', 'glass'] as Id[]).includes(id)) return
  if (place.country === 'PL')
    return sep(
      'Polish deposit mark? Return it intact with its label. The scheme covers marked drink bottles up to 3 L in plastic, cans up to 1 L and reusable glass up to 1.5 L.',
      'plDeposit',
    )
  if (['nyc', 'us-NY'].includes(place.key))
    return sep(
      'Check for a NY deposit marking. Eligible beverage containers can be returned for the refund.',
      'nyDeposit',
    )
  if (['pdx', 'us-OR'].includes(place.key))
    return sep(
      'Check Oregon’s eligible beverage list and deposit mark before putting it in the bin.',
      'orDeposit',
    )
}
const mrf: Partial<Record<Id, string>> = {
  bottle:
    'Sunset Park reported 18,038 tons of PET sent to domestic and export reclaimers. The export split and bottle-to-bottle yield are unknown.',
  jug: 'Sunset Park reported 11,231 tons of HDPE shipped to domestic reclaimers. It did not break out milk jugs.',
  yogurt:
    'Sunset Park reported 13,394 tons of rigid plastics numbered 3–7 sent to domestic and export reclaimers. It did not count yogurt tubs separately.',
  lid: 'Sunset Park left foil and trays blank. It reported 18,105 tons of tin and aluminum containers together. A blank entry leaves lid recovery unknown.',
  can: 'Sunset Park reported 18,105 tons of tin and aluminum containers together, sent to Sims Metal and US smelters. There is no separate beverage-can yield.',
  steel:
    'Sunset Park grouped tin and aluminum containers together at 18,105 tons sent to Sims Metal and US smelters.',
  glass:
    'Sunset Park reported 126,043 tons of container glass sent to Jersey City. The return to new bottles is unknown.',
  tray: 'Sunset Park groups several rigid resins together. Dark trays have no separate reported yield.',
  carton:
    'Sunset Park recorded 1,530 tons of aseptics. The report does not trace the individual layers.',
  bag: 'Sunset Park reported 88 tons of film and bags leaving the facility despite their exclusion from curbside recycling.',
}
export function practice(id: Id, p: Place): [string, Source[]] {
  const route = routeFor(id, p)
  if (p.key === 'nyc') {
    if (mrf[id])
      return [
        mrf[id] + ' These are 2025 facility figures.',
        ['nyMRF', 'nySort'],
      ]
    if (['paper', 'box'].includes(id))
      return [
        'NYC reports that the Pratt mill on Staten Island makes new products from city paper. The yield for an individual box is unknown.',
        ['nySort'],
      ]
    if (route.route === 'Keep out')
      return [
        'NYC sends refuse to landfills and incinerators, including facilities outside New York. The destination of this item is unknown.',
        ['nyPlan'],
      ]
  }
  if (p.key === 'pdx' && ['Collected', 'Conditional'].includes(route.route))
    return [
      'Portland reports sorting in Oregon, with some material sent out of state or overseas. No reprocessing yield for this item is verified.',
      ['pdxSort'],
    ]
  if (p.key === 'warsaw' && route.route === 'Keep out')
    return [
      'Warsaw routes mixed waste to mechanical and biological treatment or incineration. Sorting residues can become fuel or go to landfill. The split for this item is unknown.',
      ['wrsTrash'],
    ]
  if (
    p.key === 'warsaw' &&
    [
      'bottle',
      'jug',
      'yogurt',
      'lid',
      'bag',
      'carton',
      'tray',
      'can',
      'steel',
    ].includes(id)
  )
    return [
      'Warsaw’s MPO collected nearly 23,000 tonnes of metals and plastics across eight districts in 2025. This is a mixed collection total. The amount of this particular item turned into new material is unknown.',
      ['wMPO', 'wrsLid'],
    ]
  if (p.key === 'warsaw' && ['paper', 'box'].includes(id))
    return [
      'MPO collected nearly 23,500 tonnes of paper in eight Warsaw districts in 2025. The operator did not report how much usable fiber came out of mills.',
      ['wMPO'],
    ]
  if (p.key === 'FR' && id === 'lid')
    return [
      'Citeo reports that 8,350 tonnes of small aluminum items went to pyrolysis in 2024. The stream includes foil seals. The figure measures shipments to treatment. We do not know the recovered mass from yogurt lids.',
      ['frPrep', 'frSmall'],
    ]
  if (p.key === 'FR' && id === 'yogurt')
    return [
      'For compact polystyrene only, Citeo identifies two destinations for material already collected and sorted in France. It reports 80% goes to chemical recycling in Antwerp, Belgium, and 20% to mechanical treatment in Valencia, Spain. The share of all tubs that gets that far is unknown. These figures do not apply to the PP example.',
      ['frYog'],
    ]
  return [
    'Local sorting yield, exports and the final destination of this item are unknown.',
    [],
  ]
}
