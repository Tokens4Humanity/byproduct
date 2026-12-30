import { type Vision, type Scan, validCode } from './recognition'
import {
  scanJpeg,
  longEdge,
  uploadLimit,
  type Reading,
  type ScanMode,
} from './reading'

type Photo = HTMLImageElement | ImageBitmap
async function load(file: File, signal: AbortSignal): Promise<Photo> {
  if (!file.size || file.size > 25 * 1024 * 1024)
    throw Error('Choose a photo under 25 MB.')
  const heic =
    /^image\/(?:heic|heif)(?:-sequence)?$/i.test(file.type) ||
    /\.hei[cf]$/i.test(file.name)
  if (!heic && !/^image\/(?:png|jpeg|webp|avif|gif)$/i.test(file.type))
    throw Error('Choose a JPEG, HEIC, PNG or WebP photo.')
  const img = new Image()
  const url = URL.createObjectURL(file)
  img.src = url
  try {
    await img.decode()
    return img
  } catch {
    // Use the native decoder first. Chromium and Firefox usually need libheif.
    if (heic) {
      try {
        signal.throwIfAborted()
        const { heicTo } = await import('heic-to/csp')
        signal.throwIfAborted()
        return await heicTo({ blob: file, type: 'bitmap' })
      } catch {
        throw Error('Couldn’t open this HEIC. Try a different photo.')
      }
    }
    throw Error('Couldn’t open this photo. Try a different file.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
function frame(img: Photo, max: number, square = false, enlargement = 1) {
  const width = 'naturalWidth' in img ? img.naturalWidth : img.width
  const height = 'naturalHeight' in img ? img.naturalHeight : img.height
  const scale = Math.min(
    square ? Infinity : enlargement,
    max / Math.max(width, height),
  )
  const [w, h] = [width, height].map((a) => Math.max(1, Math.round(a * scale)))
  const canvas = document.createElement('canvas')
  canvas.width = square ? max : w
  canvas.height = square ? max : h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h)
  return canvas
}
function pixels(canvas: HTMLCanvasElement) {
  const n = 224 * 224
  const rgb = canvas.getContext('2d')!.getImageData(0, 0, 224, 224).data
  const data = new Float32Array(3 * n)
  const mean = [0.48145466, 0.4578275, 0.40821073],
    sd = [0.26862954, 0.26130258, 0.27577711]
  let dark = 0
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++)
      data[i + c * n] = (rgb[i * 4 + c] / 255 - mean[c]) / sd[c]
    if (
      Math.abs((i % 224) - 112) < 60 &&
      Math.abs(Math.floor(i / 224) - 112) < 60 &&
      Math.max(rgb[i * 4], rgb[i * 4 + 1], rgb[i * 4 + 2]) < 70
    )
      dark++
  }
  return { data, dark: dark > 5200 }
}
// Sample the ends where handles, closures or different finishes often sit.
function details(image: HTMLCanvasElement) {
  const { width: w, height: h } = image
  const side = Math.min(w, h, Math.round(0.65 * Math.max(w, h)))
  if (side < 48) return []
  return [0.05, 0.95].map((edge) => {
    const crop = document.createElement('canvas')
    crop.width = crop.height = 224
    const x = (w - side) * (w >= h ? edge : 0.5)
    const y = (h - side) * (h > w ? edge : 0.5)
    const ctx = crop.getContext('2d', { willReadFrequently: true })!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, x, y, side, side, 0, 0, 224, 224)
    return pixels(crop).data
  })
}
// Inspect the unpadded image. A solid color against a white letterbox
// otherwise looks like a crisply outlined product to the classifier.
function blank(image: HTMLCanvasElement) {
  const { width, height } = image
  if (Math.min(width, height) < 8) return true
  const rgb = image.getContext('2d')!.getImageData(0, 0, width, height).data
  let sum = 0,
    sq = 0,
    n = 0
  for (let i = 0; i < rgb.length; i += 4) {
    const y = (rgb[i] + 2 * rgb[i + 1] + rgb[i + 2]) / 4
    sum += y
    sq += y * y
    n++
  }
  return sq / n - (sum / n) ** 2 < 9
}
function classify(
  data: Float32Array[],
  update: (s: string) => void,
  signal: AbortSignal,
) {
  return new Promise<Vision>((resolve, reject) => {
    const w = new Worker(new URL('./vision.worker.ts', import.meta.url), {
      type: 'module',
    })
    const close = () => {
      clearTimeout(timer)
      w.terminate()
      signal.removeEventListener('abort', cancel)
    }
    const cancel = () => {
      close()
      reject(Error('Cancelled'))
    }
    const timer = setTimeout(cancel, 120000)
    signal.addEventListener('abort', cancel, { once: true })
    w.onerror = (e) => {
      close()
      reject(Error(e.message))
    }
    w.onmessage = ({ data }) => {
      if (data.detail) {
        update('Checking the materials up close…')
        return
      }
      if (data.done) {
        update(
          data.done === 5
            ? 'Comparing the photo with material examples…'
            : 'Loading the on-device model…',
        )
        return
      }
      close()
      if (data.error) reject(Error(data.error))
      else resolve(data)
    }
    w.postMessage(
      data,
      data.map((a) => a.buffer),
    )
  })
}
async function ocr(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const { createWorker, OEM, PSM } = await import('tesseract.js')
  const base = location.origin + '/models'
  signal.throwIfAborted()
  const local = new AbortController()
  const cancel = () => local.abort()
  const timeout = setTimeout(cancel, 90000)
  signal.addEventListener('abort', cancel, { once: true })
  const stopped = new Promise<never>((_, reject) =>
    local.signal.addEventListener(
      'abort',
      () => reject(Error('Text scan stopped')),
      { once: true },
    ),
  )
  const pending = createWorker(['eng', 'pol'], OEM.LSTM_ONLY, {
    workerPath: base + '/worker.min.js',
    corePath: base,
    langPath: base,
    workerBlobURL: false,
    errorHandler: cancel,
  })
  let worker: Awaited<typeof pending> | undefined
  try {
    worker = await Promise.race([pending, stopped])
    await Promise.race([
      worker.setParameters({
        tessedit_pageseg_mode: PSM.SPARSE_TEXT,
        user_defined_dpi: '220',
      }),
      stopped,
    ])
    const { data } = await Promise.race([
      worker.recognize(canvas, {}, { blocks: true, text: true }),
      stopped,
    ])
    const lines =
      data.blocks?.flatMap((block) =>
        block.paragraphs.flatMap((p) => p.lines),
      ) ?? []
    // Suppress low-confidence fragments from ridges, reflections and nutrition panels.
    const text = lines
      .filter((line) => line.confidence >= 50 && /\p{L}{2}/u.test(line.text))
      .map((line) => line.text.trim())
      .filter(
        (line) =>
          /\p{L}{3}/u.test(line) || /\b(?:pp|ps|pe|hd|ld)\b/i.test(line),
      )
    return text.join('\n').slice(0, 2400)
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener('abort', cancel)
    if (worker) await worker.terminate()
    else void pending.then((w) => w.terminate()).catch(() => {})
  }
}
async function readCode(canvas: HTMLCanvasElement) {
  const {
    RGBLuminanceSource,
    BinaryBitmap,
    HybridBinarizer,
    MultiFormatOneDReader,
    DecodeHintType,
    BarcodeFormat,
  } = await import('@zxing/library')
  const hints = new Map()
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [
    BarcodeFormat.EAN_13,
    BarcodeFormat.EAN_8,
    BarcodeFormat.UPC_A,
  ])
  hints.set(DecodeHintType.TRY_HARDER, true)
  const reader = new MultiFormatOneDReader(hints)
  const turn = document.createElement('canvas')
  turn.width = canvas.height
  turn.height = canvas.width
  const ctx = turn.getContext('2d')!
  ctx.translate(turn.width, 0)
  ctx.rotate(Math.PI / 2)
  ctx.drawImage(canvas, 0, 0)
  for (const image of [canvas, turn]) {
    const { width, height } = image
    const pixels = image
      .getContext('2d')!
      .getImageData(0, 0, width, height).data
    const gray = new Uint8ClampedArray(width * height)
    for (let n = 0; n < gray.length; n++)
      gray[n] = (pixels[4 * n] + 2 * pixels[4 * n + 1] + pixels[4 * n + 2]) >> 2
    const bitmap = new BinaryBitmap(
      new HybridBinarizer(new RGBLuminanceSource(gray, width, height)),
    )
    try {
      const code = reader.decode(bitmap, hints).getText()
      if (validCode(code)) return code
    } catch {
      /* No readable barcode in this orientation. */
    }
  }
  return ''
}
// Canvas re-encoding drops the original file name, GPS coordinates, camera
// data, embedded thumbnail and any other EXIF before the network request.
async function upload(canvas: HTMLCanvasElement, signal: AbortSignal) {
  for (const quality of [0.87, 0.68, 0.48]) {
    signal.throwIfAborted()
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    )
    if (blob && blob.size <= uploadLimit) {
      const stripped = scanJpeg(new Uint8Array(await blob.arrayBuffer()), true)
      if (stripped) return new Blob([stripped], { type: 'image/jpeg' })
    }
  }
  throw Error('Couldn’t prepare this photo.')
}
async function gemini(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const body = await upload(canvas, signal)
  signal.throwIfAborted()
  const res = await fetch('/api/scan', {
    method: 'POST',
    headers: { 'X-Byproduct-Scan': '1' },
    body,
    signal: AbortSignal.any([signal, AbortSignal.timeout(21000)]),
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
  })
  if (!res.ok)
    throw Error(
      res.status === 429 ? 'Scan limit reached.' : 'Couldn’t reach Gemini.',
    )
  const { reading } = (await res.json()) as { reading: Reading }
  if (!reading?.item) throw Error('Missing reading')
  return reading
}

export async function scanPhoto(
  file: File,
  update: (s: string) => void,
  signal: AbortSignal,
  mode: ScanMode,
): Promise<Scan> {
  const img = await load(file, signal)
  const canvas = frame(img, longEdge)
  const preview = frame(img, 760).toDataURL('image/jpeg', 0.9)
  const { data, dark } = pixels(frame(img, 224, true))
  const empty = blank(frame(img, 160))
  const print =
    Math.max(canvas.width, canvas.height) < 1100
      ? frame(img, 1200, false, 3)
      : canvas
  if ('close' in img) img.close()
  const failures: string[] = []
  signal.throwIfAborted()
  if (empty)
    return {
      preview,
      dark: false,
      matches: [],
      text: '',
      code: '',
      failures: ['Too little detail. Try a closer photo.'],
    }
  const barcode = readCode(canvas).catch(() => '')
  if (mode === 'gemini') {
    update('Reading the product and label…')
    try {
      const [reading, code] = await Promise.all([
        gemini(canvas, signal),
        barcode,
      ])
      signal.throwIfAborted()
      return {
        preview,
        dark,
        reading,
        text: reading.label,
        code,
        matches: [],
        failures,
      }
    } catch (error) {
      signal.throwIfAborted()
      const why =
        error instanceof Error && error.message === 'Scan limit reached.'
          ? error.message
          : 'Gemini unavailable.'
      failures.push(why + ' Used the on-device scanner.')
      update(why + ' Checking on this device…')
    }
  } else update('Checking shape, print and barcode on this device…')
  const [vision, text, code] = await Promise.all([
    classify([data, ...details(canvas)], update, signal).catch((): Vision => {
      failures.push('Photo check unavailable.')
      return { matches: [] }
    }),
    ocr(print, signal).catch(() => {
      failures.push('Text recognition unavailable.')
      return ''
    }),
    barcode,
  ])
  signal.throwIfAborted()
  if (vision.matches.length && !vision.signals)
    failures.push('Extra material check unavailable.')
  return { preview, dark, ...vision, text, code, failures }
}
