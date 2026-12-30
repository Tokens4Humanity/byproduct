import { isId, type Id } from './catalog.ts'
import type { Reading } from './reading'
import type forms from '../../research/vision/forms.json'
import type surfaces from '../../research/vision/materials.json'
export type Form = keyof typeof forms
export type Surface = keyof typeof surfaces
export type Cue<T extends string> = { id: T; score: number }
export type Signals = {
  forms: Cue<Form>[]
  surfaces: Cue<Surface>[]
  regions: Cue<Surface>[][]
}
export type Vision = { matches: Match[]; signals?: Signals }
export type Match = Cue<Id | 'other'>
export type Scan = Vision & {
  preview: string
  reading?: Reading
  example?: 'scissors' | 'sleeve'
  text: string
  code: string
  failures: string[]
  dark: boolean
}
export function validCode(raw: string) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(raw) || /^0+$/.test(raw)) return false
  return (
    [...raw]
      .reverse()
      .reduce((s, c, i) => s + Number(c) * (i % 2 === 0 ? 1 : 3), 0) %
      10 ===
    0
  )
}

export const marks = {
  pet: [
    /\b(pete?|rpet|polyethylene terephthalate)\b(?!\s*(?:food|care|treats?|supplies|toys?|store|shampoo|bed|bowl|bottle for|waste|products?)\b)|\b0?1\s*pet\b/,
    'PET · 01',
  ],
  hdpe: [
    /\b(hdpe|pe[- ]?hd|high density polyethylene)\b|\b0?2\s*hdpe\b/,
    'HDPE · 02',
  ],
  pvdc: [/\b(pvdc|polyvinylidene chloride)\b|ポリ塩化ビニリデン/, 'PVDC'],
  pvc: [/\b(pvc|polyvinyl chloride)\b/, 'PVC · 03'],
  ldpe: [/\b(ldpe|pe[- ]?ld|low density polyethylene)\b/, 'LDPE · 04'],
  pp: [/\b(pp|polypropylene)\b|\b0?5\s*pp\b/, 'PP · 05'],
  ps: [/\b(e?ps|polystyrene)\b/, 'PS · 06'],
  alu: [/\b(alu|alumin[ui]+m|alu\s*41|41\s*alu)\b/, 'Aluminum'],
  steel: [/\b(steel|stainless steel|fe\s*40|40\s*fe|stal)\b/, 'Steel'],
  board: [/\b(pap|cardboard|paperboard|karton|tektura)\b/, 'Paper or board'],
  paper: [/\b(paper|papier)\b/, 'Paper'],
  cotton: [/\b(cotton|bawelna|bawełna)\b/, 'Cotton'],
  polyester: [/\bpolyester\b/, 'Polyester'],
  glass: [/\b(glass|szkło|glas|gl\s*7[012])\b(?!\s*cleaner)/, 'Glass'],
  plastic: [
    /\b(plastics?|plastik|tworzywo|nylon|acrylic|polycarbonate)\b(?![ -]?free)/,
    'Plastic',
  ],
  metal: [
    /\b(metal|cast iron|wrought iron|brass|copper)\b(?![ -]?free)/,
    'Metal',
  ],
  wood: [/\b(wood|wooden|bamboo|drewno)\b/, 'Wood'],
  ceramic: [/\b(ceramic|porcelain|stoneware|terracotta)\b/, 'Ceramic'],
  rubber: [/\b(rubber|latex|elastomer|guma)\b/, 'Rubber'],
  foil: [/\b(foil|tinfoil|alufolie|folia aluminiowa)\b/, 'Foil'],
  film: [
    /\b(film|folia(?! aluminiowa)|plastic wrap|cling ?wrap|saran wrap|frischhaltefolie)\b/,
    'Film',
  ],
  textile: [
    /\b(fabric|textile|wool|linen|viscose|elastane|denim)\b/,
    'Textile',
  ],
  battery: [
    /\b(batter(y|ies)|bateria|baterie|li[- ]?ion|lithium)\b(?![ -]?(?:free|not included))/,
    'Battery',
  ],
  electronics: [
    /\b(electronic[s]?|electrical|usb[- ]?c|charger|charging port|ac adapter)\b/,
    'Electronics',
  ],
} as const
export type Mark = keyof typeof marks

const itemsInText: [RegExp, Id][] = [
  [/\b(ea?r ?buds?|airpods?|wireless earphones)\b/, 'earbuds'],
  [/\b(iphone|smartphone|cell phone|mobile phone)\b/, 'phone'],
  [/\b(usb cable|charging cable|usb c cable)\b/, 'cable'],
  [
    /\b((alkaline|aa|aaa|button|lithium) (cell|batter(y|ies))|cr2032)\b/,
    'battery',
  ],
  [/\b(toothbrush|szczoteczka do zębów)\b/, 'brush'],
  [/\b(toothpaste|pasta do zębów|tube of lotion)\b/, 'tube'],
  [/\b(disposable razor|razor cartridge)\b/, 'razor'],
  [/\b(deodorant stick|stick deodorant|antiperspirant stick)\b/, 'deodorant'],
  [/\b(soap pump|pump bottle|pump dispenser|pump top)\b/, 'pump'],
  [/\b(trigger sprayer|trigger spray|spray bottle)\b/, 'spray'],
  [/\b(yog[hu]*urt|yoghurt|jogurt|skyr|iogurt|yaourt)\b/, 'yogurt'],
  [/\b(foil lid|foil seal|peel[- ]?off lid)\b/, 'lid'],
  [/\b(glass jar|słoik)\b/, 'jar'],
  [/\b(glass (?:milk )?bottle|szklana butelka)\b/, 'glass'],
  [/\b(hdpe milk bottle|milk jug|plastic milk bottle|02 hdpe milk)\b/, 'jug'],
  [/\b(plastic water bottle|pet bottle|bottled water|butelka pet)\b/, 'bottle'],
  [/\b(pizza box|box of pizza|pizza delivery|pudełko po pizzy)\b/, 'pizza'],
  [/\b(paper cup|disposable coffee cup|takeaway cup)\b/, 'cup'],
  [/\b(alumin[ui]+m can|soda can)\b/, 'can'],
  [/\b((alumin[ui]+m|foil) (tray|pan))\b/, 'foilpan'],
  [/\b(jeans|denim trousers)\b/, 'jeans'],
  [/\b(sneakers?|trainers?|running shoes?)\b/, 'shoe'],
  [/\b(t[- ]?shirt|cotton top)\b/, 'shirt'],
  [/\b(egg carton|egg box|molded pulp egg tray)\b/, 'eggs'],
  [
    /\b(juice box|milk carton|tetra\s?(pak|brik)|aseptic carton|beverage carton|c\s?\/\s?pap\s?84|karton po mleku)\b/,
    'carton',
  ],
  [/\b(steel can|tin can)\b/, 'steel'],
  [/\b(cereal box|box of cereal)\b/, 'cereal'],
  [
    /\b(bubble mailer|bubble envelope|padded mailer|bubble lined envelope)\b/,
    'mailer',
  ],
  [/\b(window envelope|paper envelope)\b/, 'envelope'],
  [/\b(thermal receipt|thermal paper|till receipt)\b/, 'receipt'],
  [/\b(newspaper|newsprint)\b/, 'news'],
  [/\b(shipping box|corrugated (cardboard )?box)\b/, 'box'],
  [/\b((kraft |brown )?paper (grocery |shopping )?bag)\b/, 'paperbag'],
  [/\b(plastic shopping bag|bread bag|ldpe bag)\b/, 'bag'],
  [/\b(clamshell|berry punnet)\b/, 'clamshell'],
  [/\b(meat tray|plastic tray|food tray)\b/, 'tray'],
  [/\b(styrofoam|foam container|eps foam)\b/, 'foam'],
  [/\b(banana peel)\b/, 'peel'],
  [/\b(copy paper|office paper)\b/, 'paper'],
  [/\b(pringles|potato chip tube|crisp tube)\b/, 'crisptube'],
  [/\b(snack pouch|potato chips|snack bag|chipsy|crisps)\b/, 'pouch'],
  [
    /\b(coffee (pod|capsule)|espresso capsule|nespresso capsule|k[- ]?cups?)\b/,
    'pod',
  ],
  [/\b(used coffee grounds|coffee filter)\b/, 'grounds'],
  [/\b(tea ?bags?)\b/, 'tea'],
  [
    /\b(alumin[ui]+m foil|tin ?foil|kitchen foil|reynolds wrap|alufolie|folia aluminiowa)\b/,
    'foil',
  ],
  [
    /\b(cling ?(wrap|film)|plastic (?:food )?(?:wrap|foil)|saran( wrap)?|food wrap|frischhaltefolie|folia spo[zż]ywcza)\b|サランラップ/,
    'cling',
  ],
]

export function interpret(text: string) {
  const s = text.toLowerCase().replace(/\s+/g, ' ')
  const has = (p: RegExp) => p.test(s)
  // Exclude negative claims and nutritional iron values.
  const positive = s.replace(
    /\b(?:free (?:of|from)|without|no)\s+(?:added\s+)?(?:plastics?|metal|alumin[ui]+m|foil|rubber|latex|glass|batteries|pvc|pvdc)\b|\b(?:plastics?|metal|alumin[ui]+m|foil|rubber|latex|glass|battery|pvc|pvdc)[ -]free\b/g,
    ' ',
  )
  const codes = (Object.keys(marks) as Mark[]).filter((key) =>
    marks[key][0].test(positive),
  )
  const claims: Array<[RegExp, string, string]> = [
    [
      /\b(not recyclable|do not recycle|nie nadaje się do recyklingu)\b/,
      'Do not recycle',
      'Check which part it means.',
    ],
    [
      /\b(store drop[- ]?off|return to store|check locally|where facilities exist|widely recycled|locally recyclable)\b/,
      'Location-dependent claim',
      'Collection depends on the program.',
    ],
    [
      /\b(100\s*%\s*)?(recyclable|recycle me|recyklingu)\b/,
      'Recyclability claim',
      'What fraction actually gets through the plant?',
    ],
    [
      /\b(recycled (plastic|content|material)|made (with|from) recycled|rpet)\b/,
      'Recycled content',
      'That’s where it came from. Its next use is a separate question.',
    ],
    [
      /\b(green|sustainable|eco[- ]?friendly|planet friendly|eco|natural|biodegradable)\b/,
      'Vague environmental wording',
      'No measurable recovery claim.',
    ],
    [
      /\b(net[- ]?zero|carbon neutral|climate positive)\b/,
      'Climate claim',
      'A climate claim says nothing about recycling.',
    ],
    [
      /\b(compostable|industrial compost)\b/,
      'Composting claim',
      'Industrial composting may be required.',
    ],
    [
      /\b(kaucja|pfand|deposit|refund)\b/,
      'Possible deposit mark',
      'Confirm the country and deposit mark.',
    ],
  ]
  const hits = claims
    .filter(([p]) => has(p))
    .filter(
      ([, label]) => !(label === 'Recyclability claim' && has(claims[0][0])),
    )
    .map(([re, label, explanation]) => ({
      label,
      explanation,
      quote: s.match(re)?.[0],
    }))
  return {
    codes,
    materials: codes.map((k) => marks[k][1]),
    hint: itemsInText.find(([re]) => re.test(positive))?.[1],
    claims: hits,
    layers: has(/multi[- ]?layer|laminat|metalli[sz]ed|c\/pap|other 7/),
    coated: has(/coated|waxed|lined/),
    sleeve: has(/shrink sleeve|remove sleeve|adhesive|peel label/),
  }
}
// An out-of-catalog shape can outrank the nearest illustrated item. Similarity
// is useful for ranking, never a calibrated probability or proof of a resin.
const compatible: Partial<Record<Form, Id[]>> = {
  bottle: ['bottle', 'jug', 'pump', 'spray', 'glass'],
  tub: ['tray', 'foam', 'clamshell', 'yogurt', 'eggs', 'foilpan'],
  foilpack: ['pouch', 'lid', 'foil'],
  shrink: ['bag', 'mailer', 'cling', 'foil'],
  fruit: ['peel'],
  cloth: ['shirt', 'jeans'],
  charger: ['cable'],
  headphones: ['earbuds'],
  cartonboard: ['box', 'cereal', 'eggs', 'carton'],
}
export function otherShape(scan: Scan) {
  const shape = scan.signals?.forms[0]
  if (!shape || shape.score < 0.295) return
  const best = scan.matches[0]
  if (best?.id && isId(best.id) && compatible[shape.id]?.includes(best.id))
    return
  if (!best || best.id === 'other' || shape.score > best.score + 0.005)
    return shape
}
export function specialHandling(text: string): Form | 'sharps' | undefined {
  if (/\b(syringes?|hypodermic|lancets?|injection needle|sharps)\b/i.test(text))
    return 'sharps'
  if (/\b(vape|e[- ]?cigarettes?|e-liquid|e-juice)\b/i.test(text)) return 'vape'
  if (/\b(aerosols?|pressuri[zs]ed|contents under pressure)\b/i.test(text))
    return 'aerosol'
  if (/\b(fluorescent (light|lamp|tube)|mercury bulb|cfl bulb)\b/i.test(text))
    return 'lamp'
  if (
    /\b(flammable|flammable liquid|corrosive|hazardous|pesticides?|weed killer|motor oil|solvent|toxic waste|bleach|sodium hypochlorite|lighter fuel)\b/i.test(
      text,
    )
  )
    return 'chemicals'
  if (
    /\b(medications?|medicines?|prescription|pharmacy|do not exceed the stated dose)\b/i.test(
      text,
    )
  )
    return 'meds'
  return
}
export function protectiveForm(scan: Scan) {
  const form = scan.reading?.form
  if (
    form &&
    form !== 'none' &&
    [
      'aerosol',
      'chemicals',
      'sharps',
      'vape',
      'lamp',
      'meds',
      'paint',
      'lighter',
      'blister',
      'shards',
    ].includes(form)
  )
    return form
  return specialHandling(scan.text)
}
export function suggest(scan: Scan): Id | undefined {
  if (protectiveForm(scan)) return
  if (scan.code === '4019300170005') return 'yogurt'
  const label = interpret(scan.text)
  const hint = label.hint
  if (scan.reading && scan.text === scan.reading.label) {
    if (scan.reading.item === 'unclear') return
    if (scan.reading.profile === 'base') return
    if (
      scan.reading.profile === 'seal' &&
      ['yogurt', 'lid'].includes(scan.reading.item)
    )
      return 'lid'
    if (
      scan.reading.item === 'lid' &&
      label.codes.some((k) => ['pp', 'hdpe', 'pet', 'ps'].includes(k)) &&
      !label.codes.includes('alu')
    )
      return
    // Let a visible packaging mark settle conflicts between similar boxes.
    if (
      hint === 'carton' &&
      ['cereal', 'box', 'jug', 'other'].includes(scan.reading.item)
    )
      return 'carton'
    if (
      label.codes.includes('battery') &&
      !['battery', 'phone', 'earbuds'].includes(scan.reading.item)
    )
      return
    return isId(scan.reading.item) ? scan.reading.item : undefined
  }
  if (scan.reading && !hint && isId(scan.reading.item)) return scan.reading.item
  const best = scan.matches[0]
  if (otherShape(scan)) return
  // A cleaner can have the same silhouette and base code as a milk jug.
  if (
    /\b(detergent|dish soap|laundry liquid|fabric softener|household cleaner)\b/i.test(
      scan.text,
    ) &&
    hint !== 'spray' &&
    hint !== 'pump'
  )
    return
  const top = scan.signals?.surfaces[0],
    form = scan.signals?.forms[0]
  if (
    label.codes.includes('battery') &&
    !(hint && ['battery', 'phone', 'earbuds'].includes(hint))
  )
    return
  if (
    form?.id === 'stamp' &&
    form.score > 0.3 &&
    form.score > (best?.score ?? 0) - 0.025
  )
    return
  // A carton and jug can share a spout. Check both ends for paperboard.
  if (
    !hint &&
    best?.id === 'carton' &&
    best.score > 0.32 &&
    scan.matches[1]?.id === 'jug' &&
    scan.signals?.regions.length === 2 &&
    scan.signals.regions.every((r) => ['paper', 'board'].includes(r[0]?.id))
  )
    return 'carton'
  if (!hint && best?.id === 'can' && form?.id === 'aerosol') return
  if (form?.id === 'outside' && form.score >= 0.3 && !hint) return
  if (
    !hint &&
    best &&
    ['bottle', 'jug', 'jar', 'glass'].includes(best.id) &&
    form?.id === 'glassware' &&
    top?.id === 'glass'
  )
    return
  if (
    !hint &&
    best &&
    ['can', 'steel'].includes(best.id) &&
    scan.signals?.surfaces
      .slice(0, 2)
      .some((c) => c.id === 'foil' && c.score > 0.3)
  )
    return
  if (
    hint &&
    (!best ||
      best.id === 'other' ||
      best.score < 0.32 ||
      scan.matches.some((m) => m.id === hint))
  )
    return hint
  if (
    !best ||
    !isId(best.id) ||
    best.score < 0.295 ||
    best.score - (scan.matches[1]?.score ?? 0) < 0.003
  )
    return
  return best.id
}
export function rankSignals<T extends string>(
  z: Float32Array,
  labels: Record<T, number[][]>,
): Cue<T>[] {
  const norm = Math.hypot(...z)
  if (!norm) return []
  return (Object.keys(labels) as T[])
    .map((id) => ({
      id,
      score: Math.max(
        ...labels[id].map(
          (v) => v.reduce((sum, n, i) => sum + n * z[i], 0) / (norm * 32767),
        ),
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}
export function rank(
  z: Float32Array,
  labels: Record<string, number[][]>,
): Match[] {
  return rankSignals(z, labels).map(({ id, score }) => ({
    id: isId(id) ? id : 'other',
    score,
  }))
}

// A surface code may refer to a cap or a sleeve. Never silently assign a
// different resin's processing data to the photographed body.
const assumed = {
  bottle: 'PET',
  jug: 'HDPE',
  bag: 'LDPE',
  yogurt: 'PP',
  foam: 'PS',
} as const
export function checkBody(item: Id, notes: string) {
  if (!Object.hasOwn(assumed, item)) return
  const expected = assumed[item as keyof typeof assumed]
  const found = interpret(notes)
    .materials.filter((x) => x.includes(' · 0'))
    .map((x) => x.split(' ')[0])
  if (!found.length || (found.length === 1 && found[0] === expected)) return
  return {
    expected,
    found,
    warning:
      'Read ' +
      found.join(' and ') +
      '. This example assumes a ' +
      expected +
      ' body. Check the mark on the base.',
  }
}
