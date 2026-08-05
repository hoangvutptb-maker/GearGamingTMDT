import 'dotenv/config'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleRequest } from './routes/index.js'

const port = Number(process.env.PORT || 3001)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distRoot = path.join(root, 'dist')
const mimeTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8' }

async function serveFrontend(req, res) {
  if (req.method !== 'GET' || req.url.startsWith('/api/') || req.url === '/health') return false
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  const requested = path.resolve(distRoot, `.${pathname}`)
  let filePath = requested.startsWith(distRoot) ? requested : path.join(distRoot, 'index.html')
  try {
    const info = await stat(filePath)
    if (info.isDirectory()) filePath = path.join(filePath, 'index.html')
    const content = await readFile(filePath)
    res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'Cache-Control': filePath.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable' })
    res.end(content)
  } catch {
    try {
      const content = await readFile(path.join(distRoot, 'index.html'))
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
      res.end(content)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Frontend build not found. Run npm run build first.')
    }
  }
  return true
}

const server = createServer(async (req, res) => {
  if (await serveFrontend(req, res)) return
  await handleRequest(req, res)
})

server.listen(port, () => console.log(`GearGamingTMDT API listening on http://localhost:${port}`))
