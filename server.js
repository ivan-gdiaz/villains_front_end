import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const app = express()
const root = path.dirname(fileURLToPath(import.meta.url))
const target = process.env.VITE_APIURI || 'http://localhost:3000'
const upstream = new URL(target)
if (
  !['http:', 'https:'].includes(upstream.protocol) ||
  upstream.username ||
  upstream.password ||
  upstream.pathname !== '/' ||
  upstream.search ||
  upstream.hash
) {
  throw new Error('VITE_APIURI debe ser el origen de la API, sin credenciales ni /api.')
}
const base = process.env.VITE_PUBLIC_URL || '/'
if (!base.startsWith('/') || !base.endsWith('/') || base.includes('..') || base.includes('//')) {
  throw new Error('VITE_PUBLIC_URL debe empezar y terminar con / (por ejemplo / o /villains/).')
}
app.disable('x-powered-by')
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.set('X-Frame-Options', 'DENY')
  next()
})
// Se monta en la raíz y filtra /api: se conserva la URL completa del backend.
// No se añaden express.json() ni sesiones: el JWT viaja en Authorization.
app.use(
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathFilter: (pathname) => pathname === '/api' || pathname.startsWith('/api/'),
    proxyTimeout: 20000,
    on: {
      error: (_error, _req, res) => {
        if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            error: 'La central no responde. Inténtalo de nuevo en unos instantes.',
          }),
        )
      },
    },
  }),
)
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'villains_front_end' }))
app.use(base, express.static(path.join(root, 'dist')))
// Un acceso directo o una recarga en /guaridas devuelve la SPA.
app.use((req, res) => {
  if (
    req.method === 'GET' &&
    req.path.startsWith(base) &&
    !path.extname(req.path) &&
    req.accepts('html')
  ) {
    res.set('Cache-Control', 'no-cache').sendFile(path.join(root, 'dist/index.html'))
  } else res.status(404).json({ error: 'Recurso no encontrado' })
})
const server = app.listen(Number(process.env.PORT || 4173), process.env.HOST || '0.0.0.0', () => {
  console.log(`VillainLair frontend listo en el puerto ${server.address().port}`)
})
