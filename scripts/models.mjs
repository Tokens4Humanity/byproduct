import { createHash } from 'node:crypto'
import { readFile, writeFile, copyFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
const root = 'public/static/models'
await mkdir(root, { recursive: true })
const copy = (from) =>
  copyFile('node_modules/' + from, root + '/' + path.basename(from))
await copy('tesseract.js/dist/worker.min.js')
for (const lang of ['eng', 'pol'])
  await copy(
    '@tesseract.js-data/' +
      lang +
      '/4.0.0_best_int/' +
      lang +
      '.traineddata.gz',
  )
for (const file of await readdir('node_modules/tesseract.js-core'))
  if (file.endsWith('lstm.wasm.js')) await copy('tesseract.js-core/' + file)
for (const ext of ['wasm', 'mjs'])
  await copy('onnxruntime-web/dist/ort-wasm-simd-threaded.' + ext)
const digest =
  '583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299'
const verify = (data) =>
  createHash('sha256').update(data).digest('hex') === digest
const parts = Array.from(
  { length: 5 },
  (_, i) => root + '/clip-' + digest.slice(0, 10) + '-' + i + '.bin',
)
const cached = await Promise.all(
  parts.map((file) => readFile(file).catch(() => Buffer.alloc(0))),
)
if (!verify(Buffer.concat(cached))) {
  const name = 'vision_model_quantized.onnx'
  const revision = '6b7c523703ae26e39be4b03774966f8571c7f523'
  let bytes
  if (process.env.CLIP_DIR)
    bytes = await readFile(path.join(process.env.CLIP_DIR, name))
  else {
    console.log('Fetching pinned CLIP vision weights (89 MB)')
    const r = await fetch(
      'https://huggingface.co/Xenova/clip-vit-base-patch32/resolve/' +
        revision +
        '/onnx/' +
        name,
      { signal: AbortSignal.timeout(180000) },
    )
    if (!r.ok) throw Error('Model fetch failed with status ' + r.status)
    bytes = Buffer.from(await r.arrayBuffer())
  }
  if (!verify(bytes)) throw Error('Unexpected CLIP file checksum')
  // Worker static assets have a per-file size limit.
  const chunk = Math.ceil(bytes.length / parts.length)
  for (const [i, file] of parts.entries())
    await writeFile(file, bytes.subarray(chunk * i, chunk * (i + 1)))
}
