import { isId, type Id } from './catalog.ts'
export type Match = { id: Id | 'other'; score: number }
export type Scan = {
  preview: string
  text: string
  code: string
  matches: Match[]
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
export function interpret(text: string) {
  const s = text.toLowerCase().replace(/\s+/g, ' ')
  const has = (p: RegExp) => p.test(s)
  const materials: Array<[RegExp, string]> = [
    [/\b(pet[e]?|rpet)\b|\b0?1\s*pet\b/, 'PET · 01'],
    [/\b(hdpe|pe[- ]?hd)\b/, 'HDPE · 02'],
    [/\bpvc\b/, 'PVC · 03'],
    [/\b(ldpe|pe[- ]?ld)\b/, 'LDPE · 04'],
    [/\bpp\b|\b0?5\s*pp\b/, 'PP · 05'],
    [/\b(e?ps|polystyrene)\b/, 'PS · 06'],
    [/\b(alu|alumin[ui]+m)\b/, 'Aluminum'],
    [/\b(pap|cardboard|paperboard)\b/, 'Paper or board'],
    [/\b(cotton|bawelna|bawełna)\b/, 'Cotton'],
    [/\bpolyester\b/, 'Polyester'],
    [/\bglass\b/, 'Glass'],
  ]
  const cues: Array<[RegExp, Id]> = [
    [/\b(yog[hu]*urt|yoghurt|jogurt|skyr|iogurt|yaourt)\b/, 'yogurt'],
    [/\b(alu\s*41|41\s*alu|alumin[ui]+m foil)\b/, 'lid'],
    [/\b(glass bottle|glass jar|szklana butelka)\b/, 'glass'],
    [/\b(hdpe bottle|hdpe jug|milk jug|02 hdpe milk)\b/, 'jug'],
    [
      /\b(water bottle|plastic bottle|pet bottle|bottled water|butelka)\b/,
      'bottle',
    ],
    [/\b(pizza|pizza box|pudełko po pizzy)\b/, 'pizza'],
    [/\b(coffee cup)\b/, 'cup'],
    [/\b(aluminum can|aluminium can)\b/, 'can'],
    [/\b(t-shirt|cotton|polyester)\b/, 'shirt'],
    [
      /\b(juice box|milk carton|tetra\s?(pak|brik)|aseptic carton|beverage carton|c\s?\/\s?pap\s?84|karton po mleku)\b/,
      'carton',
    ],
    [/\b(steel can|tin can)\b/, 'steel'],
    [/\b(shipping box|corrugated box)\b/, 'box'],
    [/\b(plastic shopping bag|shopping bag|bread bag|ldpe bag)\b/, 'bag'],
    [/\b(meat tray|plastic tray|food tray)\b/, 'tray'],
    [/\b(styrofoam|foam container|eps foam)\b/, 'foam'],
    [/\b(iphone|smartphone|cell phone|mobile phone)\b/, 'phone'],
    [/\b(banana peel)\b/, 'peel'],
    [/\b(copy paper|office paper)\b/, 'paper'],
    [/\b(pouch|potato chips|snack bag|chipsy|crisps)\b/, 'pouch'],
    [/\b(usb cable|charging cable)\b/, 'cable'],
  ]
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
    materials: materials.filter(([re]) => has(re)).map(([, name]) => name),
    hint: cues.find(([re]) => has(re))?.[1],
    claims: hits,
    layers: has(/multi[- ]?layer|laminat|metalli[sz]ed|c\/pap|other 7/),
    coated: has(/coated|waxed|lined/),
    sleeve: has(/shrink sleeve|remove sleeve|adhesive|peel label/),
  }
}
export function suggest(scan: Scan): Id | undefined {
  if (scan.code === '4019300170005') return 'yogurt'
  const hint = interpret(scan.text).hint
  const best = scan.matches[0]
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
    best.score < 0.235 ||
    best.score - (scan.matches[1]?.score ?? 0) < 0.003
  )
    return
  return best.id
}
export function rank(
  z: Float32Array,
  labels: Record<string, number[][]>,
): Match[] {
  const norm = Math.hypot(...z)
  if (!norm) return []
  return Object.entries(labels)
    .map(([key, vectors]) => ({
      id: isId(key) ? key : ('other' as const),
      score: Math.max(
        ...vectors.map(
          (v) => v.reduce((sum, n, i) => sum + n * z[i], 0) / (norm * 32767),
        ),
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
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
