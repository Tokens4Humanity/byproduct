import { additions, extraIds } from './variations'
import type sources from '../data/sources.json'
export type Source = keyof typeof sources
export const categories = [
  'Plastic',
  'Glass',
  'Metal',
  'Paper & cardboard',
  'Textiles',
  'Electronics',
  'Organics',
  'Composites',
] as const
export type Category = (typeof categories)[number]
export const ids = [
  'yogurt',
  'pizza',
  'carton',
  'pouch',
  'cup',
  'tray',
  'bag',
  'cable',
  'bottle',
  'lid',
  'can',
  'glass',
  'box',
  'shirt',
  'peel',
  'jug',
  'phone',
  'foam',
  'paper',
  'steel',
  ...extraIds,
] as const
export type Id = (typeof ids)[number]
export const isId = (s: unknown): s is Id => ids.some((k) => k === s)
export type Item = {
  name: string
  category: Category
  material: string
  practice: string
  endpoint: string
  trap: string
  eu?: string
  refs: Source[]
  keywords?: string
}
export const items: Record<Id, Item> = {
  ...additions,
  bottle: {
    name: 'Plastic bottle',
    category: 'Plastic',
    material: 'PET if marked 01',
    keywords: 'drink water soda clear pop beverage plastic PETE 1',
    practice:
      'Clear PET bottles have an established sorting stream. A full shrink sleeve or dark pigment can hide the resin from optical sensors.',
    endpoint:
      'Washed flake can go into bottles or polyester fiber. Fiber is a different use and may be the last one.',
    trap: 'Check the base for PET or 01. A bottle shape alone cannot identify the polymer. Check the cap and sleeve separately.',
    eu: 'W150102',
    refs: ['black', 'apr', 'mrf', 'enzymatic'],
  },
  yogurt: {
    name: 'Yogurt cup',
    category: 'Plastic',
    material: 'Plastic tub + peel-off seal',
    keywords: 'yoghurt skyr dairy pot greek yogurt iogurt jogurt PP 5 PS 6',
    practice:
      'Peel off the foil and paper sleeve. France’s Citeo found that aluminum left with PP costs more to process and can leave metal specks in the recycled plastic. Check the tub for PP or PS.',
    endpoint:
      'Sorted PP can become pellets for new products. A lost lid can join the sorting residue even if the tub is recovered.',
    trap: 'No need to lick the lid. Scrape the cup empty. A shiny seal can be foil or metallized plastic. Look for ALU 41 and the code on the base.',
    eu: 'W150102',
    refs: ['ppSeal', 'foil', 'de', 'mrf'],
  },
  lid: {
    name: 'Yogurt lid',
    category: 'Metal',
    material: 'Aluminum foil if marked ALU 41',
    keywords: 'aluminium metal foil seal peel off iogurt wieczko',
    practice:
      'Loose foil can slip through a screen. Leave it stuck to a PP tub and metal can end up in the recycled plastic.',
    endpoint:
      'Captured foil can be remelted. A can recovery figure cannot tell us how much foil survives sorting and melting.',
    trap: 'Peel the seal off. Check for ALU 41. Silver plastic film and bonded layers need separate guidance.',
    eu: 'W15010401',
    refs: ['ppSeal', 'foil', 'de', 'epa'],
  },
  can: {
    name: 'Aluminum can',
    category: 'Metal',
    material: 'Aluminum drink can',
    keywords: 'aluminium soda beer drink cola red',
    practice:
      'Eddy-current separators can eject conductive cans. Capture still depends on collection, equipment and the condition of the can.',
    endpoint:
      'Scrap may return as can sheet or a different alloy product. Coatings and melt losses reduce output.',
    trap: 'Check for a deposit mark. A thin foil lid behaves differently from this can.',
    eu: 'W15010401',
    refs: ['foil', 'mrf'],
  },
  glass: {
    name: 'Glass bottle',
    category: 'Glass',
    material: 'Container glass',
    keywords: 'food wine beer milk',
    practice:
      'Bottle glass is crushed and cleaned. Ceramics and heat-resistant cookware can spoil a furnace batch.',
    endpoint:
      'Clean, color-sorted cullet can go back into containers. Lower grades may become aggregate, a lower-value use.',
    trap: 'Only use this route for bottles and jars. Drinking glasses and mirrors are different.',
    eu: 'W150107',
    refs: ['common', 'mrf'],
  },
  pizza: {
    name: 'Pizza box',
    category: 'Paper & cardboard',
    material: 'Grease-stained corrugated board',
    practice:
      'Grease can weaken paper. In WestRock’s tests it took far more pizza boxes in the pulp mix than mills typically see to cause trouble.',
    endpoint:
      'Usable fiber becomes new board. Leftovers and liners go to the reject screen.',
    trap: 'Remove crusts, liners and the plastic pizza saver. Greasy paper and a box full of cheese are different problems.',
    eu: 'W150101',
    refs: ['pizzaStudy', 'warm'],
    keywords: 'cardboard pizza delivery grease pepperoni',
  },
  box: {
    name: 'Shipping box',
    category: 'Paper & cardboard',
    material: 'Corrugated fiberboard',
    keywords: 'shipping cardboard brown corrugated',
    practice:
      'Mills pulp the fibers and screen out tape, plastic and food. Heavy food residue can spoil usable fiber.',
    endpoint:
      'Recovered fiber becomes new board. Short fibers and screen rejects leave the paper loop.',
    trap: 'Remove packing film and food. Check whether the board is waxed or lined.',
    eu: 'W150101',
    refs: ['pizzaStudy', 'warm'],
  },
  shirt: {
    name: 'T-shirt',
    category: 'Textiles',
    material: 'Cotton, polyester or blend',
    keywords: 'clothing textile fabric tag clothes cotton jeans garment',
    practice:
      'Sorters first look for wearable clothing. Blends, prints and elastane make fiber separation difficult.',
    endpoint:
      'Reuse, overseas resale, wiping cloths, insulation or disposal are possible. Export records do not establish reuse.',
    trap: 'Read the sewn-in fiber label. Keep wearable items clean and dry for reuse.',
    refs: ['textiles'],
  },
  cable: {
    name: 'USB cable',
    category: 'Electronics',
    material: 'Metal conductors + insulation',
    keywords: 'charger cord wire power charging headphones electronic e-waste',
    practice:
      'Cords can wind around sorting equipment. A specialist can granulate the cable and separate its metal.',
    endpoint:
      'Copper may return to a smelter. Plastic insulation can be a separate reject stream.',
    trap: 'This entry covers loose cables only. Battery packs and powered devices need a different route.',
    refs: ['elec', 'warm'],
  },
  peel: {
    name: 'Banana peel',
    category: 'Organics',
    material: 'Fruit and vegetable scraps',
    keywords: 'food waste compost vegetable organic fruit apple',
    practice:
      'Separate collection can lead to composting or anaerobic digestion. Plastic stickers and bags can be screened out.',
    endpoint:
      'Compost, digestate or biogas are possible. Buried food can release methane.',
    trap: 'Remove the sticker and any wrap. A compostable package is a separate item.',
    refs: ['bio', 'digestion'],
  },
  pouch: {
    name: 'Snack bag',
    category: 'Composites',
    material: 'Flexible pouch, possibly multilayer',
    keywords:
      'wrapper chips crisps bag packet coffee plastic foil pouch sachet',
    practice:
      'A shiny lining may be a very thin metal coating on plastic. Fused barrier layers are hard to separate into clean polymers.',
    endpoint:
      'Without a compatible buyer the film can become residue for burning or landfill. A silver finish alone is no evidence of recovered metal.',
    trap: 'Check the seam for a material code or a specific take-back program. Do not treat it as foil.',
    refs: ['multi', 'foil', 'mrf'],
  },
  cup: {
    name: 'Coffee cup',
    category: 'Composites',
    material: 'Paper cup with a barrier lining',
    keywords: 'takeaway coffee paper coated latte disposable',
    practice:
      'A typical paper drink cup has a liquid barrier. Only compatible pulpers can separate useful fiber from the lining.',
    endpoint:
      'Recovered fiber may go into other paper goods. The lining can be screened out and discarded.',
    trap: 'Empty it and remove the lid. Compostable or plastic cups need separate rules.',
    refs: ['laminate'],
  },
  tray: {
    name: 'Plastic tray',
    category: 'Plastic',
    material: 'Rigid tray, resin unverified',
    keywords: 'food takeout black dark meat clamshell plastic ready meal',
    practice:
      'Carbon-black pigment can absorb the light used to identify resin. Some newer pigments are detectable. A dark color alone is inconclusive.',
    endpoint:
      'A recognized tray may enter a resin bale. Missed trays can become sorting residue.',
    trap: 'Check for a resin mark, peelable film, absorbent pad, glued label and grease.',
    eu: 'W150102',
    refs: ['black', 'apr'],
  },
  jug: {
    name: 'Milk jug',
    category: 'Plastic',
    material: 'Natural HDPE if marked 02',
    keywords: 'bottle jug gallon milk white plastic dairy 2 leche mleko',
    practice:
      'Natural HDPE sells separately from colored jugs. Poly-Wood’s supplier describes a line that shreds, friction-washes and dries used milk jugs.',
    endpoint:
      'Clean pellets can go into new containers or pipe. Food contact needs an appropriate process.',
    trap: 'Check for 02 HDPE. White pigment can bump a jug into the lower grade for colored bottles.',
    eu: 'W150102',
    refs: ['baleWater', 'jugWash', 'warm'],
  },
  bag: {
    name: 'Plastic bag',
    category: 'Plastic',
    material: 'Thin shopping film',
    keywords: 'polyethylene 4 wrap bread grocery bag LDPE film',
    practice:
      'Flexible film can tangle in machinery. Dedicated collections may require clean, dry polyethylene only.',
    endpoint:
      'Accepted film may become composite lumber or film. Contaminated loads may be rejected.',
    trap: 'Do not include multilayer snack wrappers with clean stretch film.',
    eu: 'W150102',
    refs: ['common', 'mrf'],
  },
  carton: {
    name: 'Liquid carton',
    category: 'Composites',
    material: 'Paperboard + plastic, sometimes foil',
    keywords:
      'juice milk tetra pak tetrapak aseptic box plastic top cap uht lining',
    practice:
      'A carton mill can separate fibers from the barrier layers. Conventional paper collection may exclude it.',
    endpoint:
      'The pulp can become paper. Separated plastic and foil need another buyer or leave as residue.',
    trap: 'Cut edges can reveal the plastic layer. A silver lining points to an extra barrier inside.',
    refs: ['cartonSpec', 'drink'],
  },
  phone: {
    name: 'Mobile phone',
    category: 'Electronics',
    material: 'Battery, boards, glass and housing',
    keywords: 'smartphone iphone cell phone electronics e-waste device battery',
    practice:
      'A specialist may refurbish a working device. Dismantling and refining recover selected metals from unusable devices.',
    endpoint:
      'Reuse or partial material recovery is possible. Mixed plastics and other residues may still need disposal.',
    trap: 'Keep phones with lithium batteries out of trash and household recycling. Contact the collector for a damaged device.',
    refs: ['lithium', 'elec'],
  },
  foam: {
    name: 'Foam container',
    category: 'Plastic',
    material: 'Expanded polystyrene, PS 06',
    keywords: 'EPS white foam styrofoam tray takeout',
    practice:
      'Foam takes up space for little mass. Food and loose fragments make it difficult to collect a usable grade.',
    endpoint:
      'Clean foam can be densified if a processor accepts it. Food-soiled foam can end up in residual waste.',
    trap: 'Check for a foam-specific program. Rigid plastic rules may exclude it.',
    eu: 'W150102',
    refs: ['common'],
  },
  paper: {
    name: 'Office paper',
    category: 'Paper & cardboard',
    material: 'Uncoated copy paper',
    keywords: 'paper label sleeve newspaper letters magazine mail',
    practice:
      'Mills sort and pulp the paper. Coatings, contaminants and fibers that are too short get screened out.',
    endpoint:
      'New paper, board and tissue are possible. Repeated pulping can reduce fiber quality.',
    trap: 'Keep receipts, laminated paper and heavily soiled sheets separate.',
    refs: ['warm'],
  },
  steel: {
    name: 'Steel can',
    category: 'Metal',
    material: 'Steel food can',
    keywords: 'food canned soup tin beans',
    practice:
      'Magnets pull steel out of mixed containers. Remaining food and coatings need removal.',
    endpoint:
      'Scrap can enter a steel furnace. The next product need not be a can.',
    trap: 'This is for empty food cans. Paint and pressurized containers need their own rules.',
    eu: 'W15010402',
    refs: ['mrf', 'warm'],
  },
}
