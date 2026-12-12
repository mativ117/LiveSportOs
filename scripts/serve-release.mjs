import { createReadStream } from 'node:fs'
import { realpath, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({ options: {
  host: { type: 'string', default: '127.0.0.1' },
  port: { type: 'string', default: '3000' },
  root: { type: 'string' },
} })
const port = Number(values.port)
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Port invalide')
const root = await realpath(values.root ?? fileURLToPath(new URL('../dist', import.meta.url)))
if (!(await stat(resolve(root, 'index.html'))).isFile()) throw new Error('Build introuvable')
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.json':'application/json; charset=utf-8', '.webmanifest':'application/manifest+json',
  '.woff2':'font/woff2', '.webp':'image/webp', '.png':'image/png', '.txt':'text/plain; charset=utf-8',
}
const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow:'GET, HEAD' }).end()
    return
  }
  try {
    const { pathname } = new URL(request.url, 'http://localhost')
    const decoded = decodeURIComponent(pathname)
    if (decoded.includes('\\') || decoded.includes('\0')) throw new Error('Invalid path')
    const relative = decoded === '/' ? '/index.html' : decoded
    const path = await realpath(resolve(root, '.' + relative))
    if (!path.startsWith(root + sep)) throw new Error('Invalid path')
    const info = await stat(path)
    const contentType = types[extname(path)]
    if (!info.isFile() || !contentType) throw new Error('Unpublished file')
    const cacheControl = /^\/assets\/[^/]+-[\w-]{8,}\.[a-z0-9]+$/i.test(relative)
      ? 'public, max-age=31536000, immutable' : 'no-store'
    response.writeHead(200, {
      'content-type': contentType, 'content-length': info.size, 'cache-control': cacheControl,
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
      'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    })
    if (request.method === 'HEAD') response.end()
    else createReadStream(path).on('error', () => response.destroy()).pipe(response)
  } catch {
    response.writeHead(404, { 'content-type':'text/plain; charset=utf-8', 'cache-control':'no-store' }).end('Page introuvable')
  }
})
server.listen(port, values.host, () => {
  console.log(`LiveSportOS · http://${values.host}:${port}/`)
})
