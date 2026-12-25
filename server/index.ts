import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { createServer as createViteServer } from 'vite'
import { routeApi } from '../api/_lib/claims.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.PORT || 43123)
const production = process.env.NODE_ENV === 'production'

async function toRequest(req: express.Request): Promise<Request> {
  const host = req.headers.host || `127.0.0.1:${port}`
  const url = `http://${host}${req.originalUrl}`
  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(key, value)
    else if (Array.isArray(value)) headers.set(key, value.join(', '))
  }

  const method = req.method || 'GET'
  if (method === 'GET' || method === 'HEAD') {
    return new Request(url, { method, headers })
  }

  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  return new Request(url, { method, headers, body: Buffer.concat(chunks) })
}

async function sendResponse(res: express.Response, response: Response): Promise<void> {
  res.status(response.status)
  response.headers.forEach((value, key) => {
    res.setHeader(key, value)
  })
  res.send(Buffer.from(await response.arrayBuffer()))
}

const app = express()

app.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/')) {
    next()
    return
  }
  try {
    const response = await routeApi(await toRequest(req))
    if (!response) {
      next()
      return
    }
    await sendResponse(res, response)
  } catch {
    res.status(500).json({ ok: false, error: 'server_error' })
  }
})

if (production) {
  const dist = path.join(root, 'dist')
  app.use(express.static(dist))
  app.use(async (req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ ok: false, error: 'not_found' })
      return
    }
    const html = await readFile(path.join(dist, 'index.html'))
    res.status(200).type('html').send(html)
  })
} else {
  const vite = await createViteServer({
    root,
    server: { middlewareMode: true },
    appType: 'spa',
  })
  app.use(vite.middlewares)
}

createServer(app).listen(port, '127.0.0.1', () => {
  console.log(`ISA greeting server http://127.0.0.1:${port}`)
})
