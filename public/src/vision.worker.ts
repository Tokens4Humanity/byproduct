import * as ort from 'onnxruntime-web/wasm'
import { rank } from './recognition'
ort.env.wasm.numThreads = 1
ort.env.wasm.wasmPaths = self.location.origin + '/models/'
const bytes = async (url: string) => {
  const response = await fetch(url, { cache: 'force-cache' })
  if (!response.ok) throw Error('Missing model asset')
  return new Uint8Array(await response.arrayBuffer())
}
self.onmessage = async ({ data }: MessageEvent<Float32Array>) => {
  try {
    let done = 0
    const files = await Promise.all(
      Array.from({ length: 5 }, async (_, i) => {
        const part = await bytes('/models/clip-583fd1110a-' + i + '.bin')
        self.postMessage({ done: ++done })
        return part
      }),
    )
    const model = new Uint8Array(89117001)
    let offset = 0
    for (const file of files) {
      model.set(file, offset)
      offset += file.length
    }
    if (offset !== model.length) throw Error('Incomplete model')
    const labels = await (await fetch('/labels.json')).json()
    const session = await ort.InferenceSession.create(model, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    })
    const result = await session.run({
      pixel_values: new ort.Tensor('float32', data, [1, 3, 224, 224]),
    })
    self.postMessage({
      matches: rank(result.image_embeds.data as Float32Array, labels),
    })
    await session.release()
  } catch (e) {
    self.postMessage({
      error: e instanceof Error ? e.message : 'Vision unavailable',
    })
  }
}
