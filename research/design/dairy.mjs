import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const pasture = (
  await sharp(path.join(here, 'pasture.webp')).png().toBuffer()
).toString('base64')
const width = 2090,
  height = 1000
const fields = [
  ['Total Fat 8g', '10%'],
  ['   Saturated Fat 5g', '25%'],
  ['   Trans Fat 0g', ''],
  ['Cholesterol 35mg', '12%'],
  ['Sodium 85mg', '4%'],
  ['Total Carbohydrate 11g', '4%'],
  ['  Dietary Fiber 0g', '0%'],
  ['  Total Sugars 10g', ''],
  ['     Includes 0g Added Sugars', '0%'],
  ['Protein 6g', '12%'],
]
const nutrition = fields
  .map(
    ([name, value], i) =>
      `<path d="M12 ${232 + i * 37} h460" stroke="#151515" stroke-width="2"/><text x="15" y="${260 + i * 37}" font-weight="${name.startsWith(' ') ? 400 : 700}" xml:space="preserve">${name}</text><text x="470" y="${260 + i * 37}" text-anchor="end" font-weight="bold">${value}</text>`,
  )
  .join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
 <defs>
 <linearGradient id="fade" x2="0" y2="100%"><stop stop-color="#0036CE"/><stop offset=".29" stop-color="#0036CE" stop-opacity="0"/><stop offset=".78" stop-color="#002875" stop-opacity="0"/><stop offset="1" stop-color="#00234f" stop-opacity=".85"/></linearGradient>
 <linearGradient id="side"><stop stop-color="#0036CE"/><stop offset=".2" stop-color="#0036CE" stop-opacity="0"/><stop offset=".80" stop-color="#0036CE" stop-opacity="0"/><stop offset="1" stop-color="#0036CE"/></linearGradient>
 </defs>
 <rect width="100%" height="100%" fill="#0036ce"/>
 <image x="108" y="58" width="1413" height="942" xlink:href="data:image/png;base64,${pasture}"/>
 <rect width="1414" height="1000" x="108" fill="url(#fade)"/>
 <rect width="1416" height="1000" x="107" fill="url(#side)"/>
 <g font-family="Arial, Helvetica, sans-serif" fill="#ffffff" text-anchor="middle" font-weight="bold">
 <text x="815" y="259" font-size="128" letter-spacing="2">YOGURT</text>
 <text x="815" y="333" font-size="46" letter-spacing=".5">Plain Whole Milk</text>
 <text x="815" y="947" font-size="33" letter-spacing="2">NET WT 5.3 OZ (150g)</text>
 </g>
 <g transform="translate(1240 128)" fill="#0c0c0c" font-family="Arial Narrow, Arial, sans-serif" font-size="30">
 <rect x="-7" y="-7" width="498" height="749" fill="white"/>
 <rect width="484" height="735" fill="white" stroke="#141414" stroke-width="4"/>
 <text x="12" y="64" font-weight="900" font-size="71" letter-spacing="0.5">Nutrition Facts</text>
 <path d="M12 73h460" stroke="#111" stroke-width="2"/>
 <text x="14" y="102" font-size="30">1 serving per container</text>
 <text x="14" y="133" font-size="30" font-weight="700">Serving size</text>
 <text x="470" y="133" text-anchor="end" font-size="30" font-weight="700">1 container (150g)</text>
 <path d="M12 146h460" stroke="#111" stroke-width="12"/>
 <text x="14" y="195" font-size="49" font-weight="900">Calories</text>
 <text x="469" y="195" text-anchor="end" font-size="54" font-weight="900">140</text>
 <path d="M12 201h460" stroke="#111" stroke-width="6"/>
 <text x="471" y="226" font-size="23" text-anchor="end" font-weight="bold">% Daily Value*</text>
 ${nutrition}
 <path d="M12 605h460" stroke="#111" stroke-width="12"/>
 <text x="15" y="646" font-size="26">Vitamin D 0mcg 0% • Calcium 200mg 15%</text>
 <path d="M12 656h460" stroke="#111" stroke-width="2"/>
 <text x="15" y="685" font-size="26">Iron 0mg 0% • Potassium 260mg 6%</text>
 <path d="M12 695h460" stroke="#111" stroke-width="4"/>
 <text x="15" y="720" font-size="20">*Based on a 2,000 calorie diet.</text>
 </g>
</svg>`
const tex = await sharp(Buffer.from(svg), { density: 144 })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
if (process.env.FLAT)
  await sharp(Buffer.from(svg)).resize(880).png().toFile('proof.png')
const scale = 3,
  side = 1254,
  w = side * scale
const xs = tex.info.width,
  ys = tex.info.height
const rgba = Buffer.alloc(w * w * 4)
// The wrap is a surface of revolution. Each meridian has a constant angle.
// Follow the two projected circular edges of the tapered cup in the image.
const point = (cx, z, r, h, s, c) => [cx + r * s, z + h * c]
function meridian(angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const [x0, y0] = point(398.5, 591, 333, 149, s, c)
  const [x1, y1] = point(396, 1028, 259.7, 101, s, c)
  const vScale = 1 / (y1 - y0)
  return { x0, y0, x1, y1, vScale, u: 0.5 + angle / Math.PI }
}
const samples = Array.from({ length: xs + 1 }, (_, i) =>
  meridian(-1.5 + (3 * i) / xs),
)
const rim = (x) =>
  537 + 181.2 * Math.sqrt(Math.max(0, 1 - ((x - 398) / 369) ** 2))
const clamp = (x) => Math.max(0, Math.min(x, 1))
for (let yi = 593 * scale; yi < 1130 * scale; yi++) {
  const y = yi / scale
  let previous
  for (const m of samples) {
    const v = (y - m.y0) * m.vScale
    const x = m.x0 + (m.x1 - m.x0) * v
    if (previous && x > previous.x && v >= 0 && v < 1) {
      for (let ix = Math.ceil(previous.x * scale); ix < x * scale; ix++) {
        const xpos = ix / scale
        const edge = rim(xpos)
        if (y < edge + 0.3) continue
        const u = m.u - ((m.u - previous.u) * (x - xpos)) / (x - previous.x)
        const p = (Math.floor(v * ys) * xs + Math.floor(u * xs)) * 3
        const i = (yi * w + ix) * 4
        const glint = (a, f) => Math.exp(-((u - a) ** 2) / f ** 2)
        const shine =
          0.12 * glint(0.748, 0.054) +
          0.07 * glint(0.265, 0.05) +
          0.12 * (Math.abs(u - 0.5) * 2) ** 9
        for (let k = 0; k < 3; k++) rgba[i + k] = Math.round(tex.data[p + k])
        rgba[i + 3] = 255 * clamp((1 - shine) * Math.min(1, (y - edge) * 0.7))
      }
    }
    previous = { x, u: m.u }
  }
}
await sharp(rgba, { raw: { width: w, height: w, channels: 4 } })
  .resize(side)
  .webp({ quality: 98, alphaQuality: 97, smartSubsample: true })
  .toFile(process.argv[2] || 'sleeve.webp')
