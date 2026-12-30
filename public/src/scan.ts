import { type Vision, type Scan, validCode } from './recognition'
async function load(file: File) {
  if (!file.size || file.size > 25 * 1024 * 1024)
    throw Error('Choose a photo under 25 MB.')
  if (!/^image\/(?:png|jpeg|webp|heic|heif|avif|gif)$/i.test(file.type))
    throw Error('Choose a JPEG, PNG, WebP or another supported photo.')
  const img = new Image()
  const url = URL.createObjectURL(file)
  img.src = url
  try {
    await img.decode()
  } catch {
    throw Error('This browser could not open the photo. Try a JPEG or PNG.')
  } finally {
    URL.revokeObjectURL(url)
  }
  return img
}
function frame(
  img: HTMLImageElement,
  max: number,
  square = false,
  enlargement = 1,
) {
  const scale = Math.min(
    square ? Infinity : enlargement,
    max / Math.max(img.naturalWidth, img.naturalHeight),
  )
  const [w, h] = [img.naturalWidth, img.naturalHeight].map((a) =>
    Math.max(1, Math.round(a * scale)),
  )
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
export async function scanPhoto(
  file: File,
  update: (s: string) => void,
  signal: AbortSignal,
): Promise<Scan> {
  const img = await load(file)
  const canvas = frame(img, 1900)
  // Dense packaging print in small images needs more pixels per line.
  // Leave the original sampling intact for the barcode reader.
  const print =
    Math.max(canvas.width, canvas.height) < 1100
      ? frame(img, 1200, false, 3)
      : canvas
  const preview = frame(img, 760).toDataURL('image/jpeg', 0.9)
  const { data, dark } = pixels(frame(img, 224, true))
  const failures: string[] = []
  signal.throwIfAborted()
  update('Checking shape, print and barcode on this device…')
  if (blank(frame(img, 160)))
    return {
      preview,
      dark: false,
      matches: [],
      text: '',
      code: '',
      failures: ['Too little detail. Try another angle or pick the materials.'],
    }
  const [vision, text, code] = await Promise.all([
    classify([data, ...details(canvas)], update, signal).catch((): Vision => {
      failures.push(
        'Photo check unavailable. Try the label or pick the materials.',
      )
      return { matches: [] }
    }),
    ocr(print, signal).catch(() => {
      failures.push(
        'Text recognition unavailable. Enter any printed claims below.',
      )
      return ''
    }),
    readCode(canvas).catch(() => {
      failures.push('Barcode scan unavailable. You can enter the digits.')
      return ''
    }),
  ])
  signal.throwIfAborted()
  if (vision.matches.length && !vision.signals)
    failures.push('Extra material check unavailable.')
  return { preview, dark, ...vision, text, code, failures }
}
