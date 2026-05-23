import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'

export default defineConfig({
  base: '/orient-studio/',
  plugins: [
    react(),
    {
      name: 'dev-save',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use('/__save', async (req, res) => {
          if (req.method !== 'POST') {
            res.statusCode = 405
            res.end('POST only')
            return
          }
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const buf = Buffer.concat(chunks)
          const out = '/tmp/orient_test.pptx'
          fs.writeFileSync(out, buf)
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ ok: true, size: buf.length, path: out }))
        })
      },
    },
  ],
})
