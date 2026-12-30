import { type Id, items } from './catalog'
import type { Reading } from './reading'
import {
  interpret,
  marks,
  suggest,
  protectiveForm,
  type Mark,
  type Form,
  type Scan,
  type Surface,
  type Cue,
} from './recognition'

// Inferred construction stays separate from the verbatim label.
export type Component = Mark | 'food'
export type Evidence = 'Label' | 'Barcode' | 'Shape' | 'Photo' | 'You'
export type Piece = { id: Component; source: Evidence }
type Shape = { name: string; parts: Component[]; why?: string }
function shape(name: string, parts: Component[], why?: string): Shape {
  return { name, parts, why }
}
const electronics: Component[] = ['electronics', 'plastic', 'metal']
export const families: Record<Form, Shape> = {
  stamp: shape(
    'Plastic base',
    ['plastic'],
    'Check the number in the triangle. It may apply only to this piece.',
  ),
  mixed: shape(
    'Mixed object',
    ['plastic', 'metal'],
    'The finish changes between the body and the fittings.',
  ),
  tool: shape(
    'Hand tool',
    ['metal', 'plastic'],
    'A metal working end often sits in a molded grip.',
  ),
  scissors: shape(
    'Scissors',
    ['metal', 'plastic'],
    'Metal blades, molded handles. A rubber grip is possible too.',
  ),
  stapler: shape(
    'Desk tool',
    ['metal', 'plastic'],
    'The outer shell can hide a spring and metal frame.',
  ),
  pen: shape(
    'Pen or marker',
    ['plastic', 'metal'],
    'The barrel can hide a metal tip or spring.',
  ),
  lighter: shape(
    'Lighter',
    ['plastic', 'metal'],
    'The reservoir may still contain fuel.',
  ),
  blister: shape(
    'Blister pack',
    ['plastic', 'foil'],
    'The pockets are usually plastic. The push-through backing is often foil.',
  ),
  aerosol: shape(
    'Aerosol can',
    ['metal', 'plastic'],
    'The nozzle is a separate material. The can may be pressurized.',
  ),
  chemicals: shape(
    'Chemical container',
    [],
    'Check the hazard symbols before handling.',
  ),
  vacuum: shape(
    'Insulated bottle',
    ['metal', 'plastic'],
    'The walls look metallic. The lid or seal can be a different material.',
  ),
  bottle: shape('Bottle', ['plastic'], 'Check the base and cap separately.'),
  tub: shape(
    'Container',
    ['plastic'],
    'Check the base. The lid may carry a different code.',
  ),
  mixpack: shape(
    'Window pack',
    ['board', 'plastic'],
    'A clear window can be glued to the backing.',
  ),
  refill: shape(
    'Refill pouch',
    ['film', 'plastic'],
    'The spout and flexible walls can take different processes.',
  ),
  shrink: shape('Wrap', ['film']),
  woven: shape(
    'Bag',
    ['textile', 'metal'],
    'Fabric, zips and fittings can need separate processing.',
  ),
  drinkglass: shape('Drinking glass', ['glass']),
  glassware: shape('Glassware', ['glass']),
  mug: shape('Mug or dish', ['ceramic']),
  pot: shape('Plant pot', ['ceramic']),
  cutlery: shape('Cutlery', ['metal']),
  pan: shape(
    'Cookware',
    ['metal'],
    'Check the handle for a different material.',
  ),
  hardware: shape('Hardware', ['metal']),
  appliance: shape(
    'Appliance',
    electronics,
    'The motor or wiring needs a separate recovery line.',
  ),
  plug: shape(
    'Power adapter',
    electronics,
    'Check for power pins or an electrical rating.',
  ),
  mouse: shape(
    'Computer accessory',
    electronics,
    'A plastic shell can hide a circuit board and wiring.',
  ),
  remote: shape('Controller', electronics, 'Check the battery compartment.'),
  computer: shape(
    'Electronic device',
    ['electronics', 'metal', 'glass'],
    'Display glass and circuit boards take separate processes.',
  ),
  headphones: shape('Headphones', electronics, 'Check for a built-in battery.'),
  vape: shape(
    'Vape',
    ['battery', 'electronics', 'plastic'],
    'A battery and nicotine residue can both be hazardous.',
  ),
  lamp: shape(
    'Light bulb',
    ['glass', 'metal'],
    'Some fluorescent bulbs contain mercury.',
  ),
  pack: shape(
    'Battery pack',
    ['battery', 'electronics'],
    'The case can hide rechargeable cells.',
  ),
  toy: shape(
    'Toy',
    ['plastic'],
    'If it takes batteries, choose electronics too.',
  ),
  book: shape(
    'Book',
    ['paper', 'board'],
    'The binding can add glue or thread.',
  ),
  notebook: shape(
    'Notebook',
    ['paper', 'metal'],
    'The wire binding is separate from the pages.',
  ),
  cartonboard: shape('Paperboard box', ['board']),
  cloth: shape('Fabric item', ['textile'], 'Look for a sewn-in fiber label.'),
  wood: shape('Wooden item', ['wood']),
  pencil: shape('Pencil', ['wood'], 'Check the eraser end for a metal band.'),
  umbrella: shape(
    'Umbrella',
    ['textile', 'metal', 'plastic'],
    'A fabric canopy stretches over metal ribs.',
  ),
  eyeglasses: shape(
    'Glasses',
    ['plastic', 'metal'],
    'Check the lenses and small metal hinges.',
  ),
  tire: shape(
    'Tire',
    ['rubber'],
    'Tires can contain reinforcing fiber and steel.',
  ),
  plant: shape('Plant trimmings', ['food']),
  fruit: shape('Food scraps', ['food']),
  outside: shape('Unclear photo', []),
  lock: shape('Lock', ['metal']),
  clip: shape(
    'Clothes peg',
    ['wood', 'metal'],
    'A spring holds the two arms together.',
  ),
  band: shape('Elastic bands', ['rubber']),
  sachet: shape(
    'Sauce packet',
    ['film'],
    'The pouch may have a second barrier layer.',
  ),
  strainer: shape('Mesh strainer', ['metal']),
  sponge: shape(
    'Cleaning pad',
    [],
    'Check for cellulose, foam or a synthetic scouring layer.',
  ),
  cosmetic: shape(
    'Cosmetic case',
    ['plastic', 'metal'],
    'A twist mechanism or mirror may be fixed inside.',
  ),
  brick: shape('Masonry', []),
  toycar: shape(
    'Toy vehicle',
    ['plastic', 'metal'],
    'Check the wheel axles and body.',
  ),
  charger: shape('Charger', electronics),
  kettle: shape(
    'Electric kettle',
    electronics,
    'A molded shell surrounds a metal heating element.',
  ),
  meds: shape('Medicine container', []),
  paint: shape('Paint container', []),
  shards: shape('Broken glass', ['glass']),
  paperclip: shape('Paper clips', ['metal']),
  foilpack: shape(
    'Shiny wrapper',
    ['film'],
    'The silver finish may be a coating. It won’t prove aluminum.',
  ),
  hose: shape(
    'Hose',
    ['rubber', 'plastic'],
    'Flexible tubing can have different layers.',
  ),
  frame: shape(
    'Picture frame',
    ['glass'],
    'The front may be acrylic. Check the backing separately.',
  ),
  rings: shape('Keys', ['metal']),
  bagcloth: shape('Fabric bag', ['textile']),
  mattress: shape(
    'Mattress',
    ['textile'],
    'Fabric can hide foam, springs or both.',
  ),
  clock: shape(
    'Watch or clock',
    ['metal'],
    'Check for a battery before disposal.',
  ),
}

const knownParts: Record<Id, Component[]> = {
  yogurt: ['plastic', 'foil'],
  lid: ['foil'],
  tray: ['plastic'],
  pump: ['plastic', 'metal'],
  spray: ['plastic', 'metal'],
  bottle: ['plastic'],
  jug: ['plastic'],
  pouch: ['film'],
  cup: ['paper', 'plastic'],
  pizza: ['board'],
  foam: ['plastic'],
  bag: ['film'],
  glass: ['glass'],
  can: ['metal'],
  carton: ['board', 'plastic'],
  box: ['board'],
  shirt: ['textile'],
  cable: ['metal', 'plastic', 'electronics'],
  phone: ['electronics', 'glass', 'battery'],
  peel: ['food'],
  paper: ['paper'],
  steel: ['metal'],
  tube: ['plastic'],
  brush: ['plastic'],
  razor: ['plastic', 'metal'],
  deodorant: ['plastic'],
  jar: ['glass', 'metal'],
  clamshell: ['plastic'],
  pod: ['alu', 'food'],
  crisptube: ['board', 'plastic'],
  foil: ['foil'],
  cling: ['film'],
  foilpan: ['foil'],
  cereal: ['board', 'film'],
  mailer: ['paper', 'film'],
  envelope: ['paper'],
  eggs: ['board'],
  receipt: ['paper'],
  paperbag: ['paper'],
  news: ['paper'],
  earbuds: ['electronics', 'battery', 'plastic'],
  battery: ['battery'],
  shoe: ['textile', 'rubber'],
  jeans: ['textile', 'metal'],
  tea: ['food'],
  grounds: ['food'],
}
// Apply the usual construction of a product even when a layer is hidden.
// The diagram and the editable materials use the same carton variant.
export function chilledCarton(text: string, reading?: Reading) {
  if (/\bc\s*\/\s*pap\s*84\b|\buht\b|\baseptic\b|shelf[- ]stable/i.test(text))
    return false
  if (
    /\bc\s*\/\s*pap\s*81\b|\b(chilled|refrigerated carton|keep refrigerated(?! after))\b/i.test(
      text,
    )
  )
    return true
  // The triangular folded ends of ambient plant drinks often look like gables.
  // Use the shelf-stable construction unless a printed mark overrides it.
  if (
    /\b(plant[- ]based|(?:almond|oat|soy|soya|rice|coconut) (?:drink|milk))\b/i.test(
      text + ' ' + (reading?.name || ''),
    )
  )
    return false
  return reading?.profile === 'gable'
}
export function scanParts(
  id: Id,
  text: string,
  reading?: Reading,
): Component[] {
  const cap = reading?.cap
  const marks = interpret(text).codes
  const resin = marks.find((k) => resinIds.includes(k))
  switch (id) {
    case 'pod':
      if (
        resin ||
        /\b(k[- ]?cups?|keurig|plastic (?:coffee )?pod)\b/i.test(
          text + ' ' + (reading?.name || ''),
        )
      )
        return [resin || 'pp', 'paper', 'alu', 'food']
      return ['alu', 'food']
    case 'carton':
      return chilledCarton(text, reading)
        ? ['board', 'plastic']
        : ['board', 'plastic', 'alu']
    case 'bottle':
      return [
        resin || 'pet',
        ...(cap && resin !== 'hdpe' ? ['hdpe' as const] : []),
      ]
    case 'jug':
      return [
        resin || 'hdpe',
        ...(cap && resin !== 'pp' ? ['pp' as const] : []),
      ]
    case 'glass':
      return cap ? ['glass', 'plastic'] : ['glass', 'metal']
    case 'yogurt':
      return [
        resin || 'pp',
        'alu',
        ...(marks.includes('board') || /sleeve/i.test(text)
          ? ['board' as const]
          : []),
      ]
    case 'tray':
      return [resin || 'pp']
    case 'clamshell':
      return [resin || 'pet']
    case 'foam':
      return [resin || 'ps']
    case 'bag':
      return [resin || 'ldpe']
    case 'cling': {
      // Asahi Kasei's Japanese Saran Wrap is PVDC. The US Cling Plus film is LDPE.
      if (resin) return [resin]
      const pack = text + ' ' + (reading?.name || '')
      if (/asahi\s*(kasei|wrap)|旭化成|サランラップ/i.test(pack))
        return ['pvdc']
      if (/\bcling\s*plus\b/i.test(pack)) return ['ldpe']
      return ['film']
    }
    case 'lid':
    case 'foil':
    case 'foilpan':
    case 'can':
      return ['alu']
    case 'steel':
      return ['steel']
    default:
      return knownParts[id]
  }
}
export const materialName = (id: Component) =>
  id === 'food'
    ? 'Organics'
    : id === 'board'
      ? 'Paperboard'
      : id === 'film'
        ? 'Plastic film'
        : marks[id][1]
export const resinIds: Component[] = [
  'pet',
  'pp',
  'ps',
  'pvc',
  'pvdc',
  'hdpe',
  'ldpe',
]
export function materialGroup(id: Component) {
  if (resinIds.includes(id)) return 'plastic'
  if (id === 'steel' || id === 'alu') return 'metal'
  if (id === 'cotton' || id === 'polyester') return 'textile'
  return id
}
export function consolidate(parts: Piece[]) {
  const choices = new Map<Component, Piece>()
  for (const piece of parts) {
    if (!choices.has(piece.id)) choices.set(piece.id, piece)
  }
  // A specific mark beats a broad guess of the same kind. Keep conflicting
  // codes on different parts visible, even when both are plastics.
  for (const id of choices.keys()) {
    if (id !== materialGroup(id)) choices.delete(materialGroup(id))
  }
  if (
    choices.get('foil')?.source === 'Label' &&
    choices.get('alu')?.source === 'Label'
  )
    choices.delete('foil')
  return Array.from(choices.values())
}
export type Estimate = {
  name?: string
  hazard?: Form | 'sharps'
  form?: Form
  why?: string
  pieces: Piece[]
  warning?: string
  alternatives?: Component[]
  aerosolRisk?: boolean
}
function leading<T extends string>(
  scores: Cue<T>[],
  min: number,
  margin: number,
) {
  const [first, second] = scores
  if (
    first &&
    first.score >= min &&
    first.score - (second?.score ?? 0) >= margin
  )
    return first.id
}
// For an unfamiliar shape require independent views or one strong, clear
// signal. Backgrounds and conflicting low scores should not fill the list.
function looseSurfaces(scan: Scan): Component[] {
  const s = scan.signals
  if (!s) return []
  const top = s.surfaces[0]
  if (!top || top.id === 'none') return []
  const ends = s.regions.map((r) => leading(r, 0.275, 0.007))
  const notNoise = (id?: Surface): id is Exclude<Surface, 'none'> =>
    !!id && id !== 'none'
  const result: Component[] = []
  if (
    leading(s.surfaces, 0.31, 0.016) ||
    (top.score >= 0.26 && ends.includes(top.id)) ||
    (top.score >= 0.26 &&
      s.regions.length === 2 &&
      s.regions.every((r) => r[0]?.id === top.id && r[0].score >= 0.26))
  )
    result.push(top.id)
  for (const id of ends) {
    if (!notNoise(id) || result.includes(id)) continue
    const alsoInMain = s.surfaces
      .slice(0, 3)
      .some(
        (c) => c.id === id && c.score >= 0.26 && c.score >= top.score - 0.024,
      )
    const strong = s.regions.some((r) => leading(r, 0.306, 0.02) === id)
    if (alsoInMain && (strong || ends.every((e) => e === id))) result.push(id)
  }
  return result.slice(0, 2)
}
export function estimate(
  scan: Scan,
  text: string,
  lookup?: { parts: string[]; name: string },
): Estimate {
  const label = interpret(text)
  const product = interpret(lookup?.parts.join(' ') || '')
  const pieces: Piece[] = []
  function add(source: Evidence, list: Component[]) {
    for (const id of list) pieces.push({ id, source })
  }
  add('Label', label.codes)
  add('Barcode', product.codes)
  const item = suggest({ ...scan, text })
  if (scan.reading) {
    const reading = scan.reading
    const form =
      reading.form !== 'none' && reading.form !== 'sharps'
        ? reading.form
        : undefined
    const hazard = protectiveForm({ ...scan, text })
    if (item) add('Shape', scanParts(item, text, reading))
    else {
      add('Photo', reading.materials)
      if (
        form &&
        (!reading.materials.length ||
          hazard ||
          ['pack', 'computer', 'appliance', 'charger', 'headphones'].includes(
            form,
          ))
      )
        add('Shape', families[form].parts)
    }
    return {
      name: reading.name || undefined,
      form: item ? undefined : form,
      hazard,
      pieces: consolidate(pieces),
    }
  }
  const { forms = [], surfaces = [] } = scan.signals || {}
  const away = forms[0]?.id === 'outside' && forms[0].score >= 0.27
  const surface = looseSurfaces(scan)
  let form = leading(forms, 0.3, 0.013)
  // The curved blister cavities and a branded toy pack often score similarly.
  // Require a large lead over the catalog and plastic as a second signal.
  if (
    !form &&
    forms[0]?.id === 'blister' &&
    forms[0].score >= 0.33 &&
    surfaces[0]?.id === 'plastic' &&
    forms[0].score > (scan.matches[0]?.score || 0) + 0.017
  )
    form = 'blister'
  // Clear plastic can look like glass. Do not prescribe a bottle route.
  const transparent =
    surfaces[0]?.id === 'glass' &&
    surfaces[1]?.id === 'plastic' &&
    surfaces[0].score - surfaces[1].score < 0.02
  if (form === 'glassware' && transparent) form = undefined
  const foilRisk =
    forms[0]?.id === 'aerosol' &&
    surfaces.slice(0, 2).some((c) => c.id === 'foil' && c.score >= 0.28)
  if (foilRisk) form = undefined
  if (item || away) form = undefined
  const selected: Shape | undefined = item
    ? shape(items[item].name, knownParts[item])
    : form
      ? families[form]
      : undefined
  if (selected) add('Shape', selected.parts)
  else if (!away) {
    const runner = forms[1]
    const tied =
      runner && forms[0].score >= 0.295 && forms[0].score - runner.score < 0.02
    // When two plausible shapes disagree, keep only their shared materials.
    const shared = tied
      ? families[forms[0].id].parts.filter((id) =>
          families[runner.id].parts.includes(id),
        )
      : []
    if (foilRisk) add('Photo', ['metal'])
    else if (shared.length) add('Shape', shared)
    else if (
      !transparent &&
      !(
        scan.matches[0]?.id === 'other' &&
        scan.matches[0].score > 0.3 &&
        surface.length === 1 &&
        surfaces[0]?.score < 0.31
      )
    )
      add('Photo', surface)
  }
  const options = surfaces
    .filter(
      (p): p is Cue<Exclude<Surface, 'none'>> =>
        p.id !== 'none' &&
        p.score >= 0.255 &&
        p.score >= surfaces[0].score - 0.026,
    )
    .map((p) => p.id)
  const alternatives: Component[] | undefined =
    pieces.length || away || form
      ? undefined
      : transparent
        ? ['plastic', 'glass']
        : options.slice(0, 2)
  const labelResins = label.codes.filter((k) => resinIds.includes(k))
  const lookupResins = product.codes.filter((k) => resinIds.includes(k))
  const warning =
    labelResins.length &&
    lookupResins.length &&
    (labelResins.some((k) => !lookupResins.includes(k)) ||
      lookupResins.some((k) => !labelResins.includes(k)))
      ? 'Different resin marks. Check which part each one describes.'
      : label.codes.length &&
          selected?.parts.length &&
          !selected.parts.some((part) =>
            label.codes.some((c) => materialGroup(c) === materialGroup(part)),
          )
        ? 'The label and shape suggest different materials. Check each part.'
        : undefined
  return {
    name: selected?.name,
    form,
    why: selected?.why,
    pieces: consolidate(pieces),
    warning,
    alternatives,
    aerosolRisk: foilRisk,
  }
}
