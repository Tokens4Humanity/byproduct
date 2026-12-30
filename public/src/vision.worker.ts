import * as ort from 'onnxruntime-web/wasm'
import {
  rank,
  rankSignals,
  type Surface,
  type Form,
  type Signals,
} from './recognition'
ort.env.wasm.numThreads = 1
ort.env.wasm.wasmPaths = self.location.origin + '/models/'
const bytes = async (url: string) => {
  const response = await fetch(url, { cache: 'force-cache' })
  if (!response.ok) throw Error('Missing model asset')
  return new Uint8Array(await response.arrayBuffer())
}
self.onmessage = async ({ data }: MessageEvent<Float32Array[]>) => {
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
    const read = async <T extends string>(
      file: string,
    ): Promise<Record<T, number[][]>> => {
      const response = await fetch('/' + file + '.json')
      if (!response.ok) throw Error('Missing ' + file)
      return response.json()
    }
    const [labels, heads] = await Promise.all([
      read('labels').catch(() => undefined),
      Promise.all([read<Form>('forms'), read<Surface>('surfaces')]).catch(
        () => undefined,
      ),
    ])
    if (!heads && !labels) throw Error('Image vocabulary unavailable')
    const session = await ort.InferenceSession.create(model, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    })
    const embed = async (frame: Float32Array) => {
      const result = await session.run({
        pixel_values: new ort.Tensor('float32', frame, [1, 3, 224, 224]),
      })
      return result.image_embeds.data as Float32Array
    }
    const z = await embed(data[0])
    const matches = labels ? rank(z, labels) : []
    let signals: Signals | undefined
    if (heads) {
      const [forms, surfaces] = heads
      signals = {
        forms: rankSignals(z, forms),
        surfaces: rankSignals(z, surfaces),
        regions: [],
      }
      self.postMessage({ detail: true })
      // Reuse the same model for both ends of a long object. A bad crop
      // must not discard the whole-image result.
      for (const frame of data.slice(1)) {
        try {
          signals.regions.push(rankSignals(await embed(frame), surfaces))
        } catch {
          break
        }
      }
    }
    self.postMessage({ matches, signals })
    await session.release()
  } catch (e) {
    self.postMessage({
      error: e instanceof Error ? e.message : 'Vision unavailable',
    })
  }
}
