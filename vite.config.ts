import { defineConfig } from 'vite'
import { product } from './public/worker.ts'
export default defineConfig({
  optimizeDeps: {
    include: ['onnxruntime-web/wasm', 'tesseract.js', '@zxing/library'],
  },
  root: 'public',
  publicDir: 'static',
  build: { outDir: '../dist', emptyOutDir: true },
  worker: { format: 'es' },
  plugins: [
    {
      name: 'local-products',
      configureServer(server) {
        server.middlewares.use('/api/product/', async (req, res) => {
          const result = await product((req.url || '').slice(1))
          res.statusCode = result.status
          res.setHeader('content-type', 'application/json')
          res.end(await result.text())
        })
      },
    },
  ],
})
