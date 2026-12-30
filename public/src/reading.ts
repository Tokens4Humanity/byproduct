import type { Id } from './catalog'
import type { Component } from './inference'
import type { Form } from './recognition'

// The visual model identifies the object. Only the local, sourced rules assign
// handling advice, material-specific comparisons and recovery numbers.
export const broadMaterials = [
  'plastic',
  'film',
  'paper',
  'board',
  'metal',
  'foil',
  'glass',
  'ceramic',
  'wood',
  'rubber',
  'textile',
  'battery',
  'electronics',
  'food',
] as const satisfies readonly Component[]
export const specialForms = [
  'aerosol',
  'vape',
  'chemicals',
  'lighter',
  'lamp',
  'paint',
  'meds',
  'blister',
  'shards',
  'pack',
  'scissors',
  'tire',
  'hose',
  'mattress',
  'clock',
  'sponge',
  'brick',
  'plant',
  'fruit',
  'cloth',
  'refill',
  'sachet',
  'foilpack',
  'appliance',
  'computer',
  'mug',
  'drinkglass',
  'glassware',
  'vacuum',
  'charger',
  'tool',
  'pan',
  'plug',
  'headphones',
] as const satisfies readonly Form[]
export const shapes = ['none', 'sharps', ...specialForms] as const
export const profiles = ['standard', 'gable', 'brick', 'seal', 'base'] as const
export type Reading = {
  item: Id | 'other' | 'unclear'
  name: string
  label: string
  form: (typeof shapes)[number]
  materials: (typeof broadMaterials)[number][]
  cap: boolean
  profile: (typeof profiles)[number]
}
export type ScanMode = 'gemini' | 'device'
export const uploadLimit = 1500 * 1024
export const longEdge = 1800

export function scanJpeg(
  data: Uint8Array<ArrayBuffer>,
  strip = false,
): Uint8Array<ArrayBuffer> | undefined {
  // Accept the bounded baseline/progressive JPEG made by the browser canvas.
  // Do not forward camera files carrying EXIF or XMP.
  if (
    data.length < 64 ||
    data[0] !== 255 ||
    data[1] !== 216 ||
    data.at(-2) !== 255 ||
    data.at(-1) !== 217
  )
    return
  const word = (i: number) => data[i] * 256 + data[i + 1]
  let dimensions = false,
    offset = 0,
    written = 0
  let output: Uint8Array<ArrayBuffer> | undefined
  for (let i = 2; i + 4 < data.length;) {
    if (data[i++] !== 255) return
    const tag = data[i++]
    if (tag === 0xda) {
      if (!dimensions) return
      if (!output) return data
      output.set(data.subarray(offset), written)
      return output.subarray(0, written + data.length - offset)
    }
    const size = word(i)
    if (size < 2 || i + size > data.length) return
    // Even a freshly encoded canvas in WebKit can contain APP1 metadata.
    if (tag === 0xe1 || tag === 0xed || tag === 0xfe) {
      if (!strip) return
      output ??= new Uint8Array(data.length)
      output.set(data.subarray(offset, i - 2), written)
      written += i - 2 - offset
      offset = i + size
    }
    if (tag === 0xc0 || tag === 0xc2) {
      if (size < 11 || dimensions) return
      const h = word(i + 3),
        w = word(i + 5)
      if (Math.min(w, h) < 8 || Math.max(w, h) > longEdge) return
      dimensions = true
    }
    i += size
  }
  return
}
