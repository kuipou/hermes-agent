import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, mergeConfig } from 'vite'
import appConfig from './vite.config.ts'

const appRoot = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(appRoot, '../..')
const csp = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self' data:", "connect-src 'self' ws://127.0.0.1:5186",
  "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'none'"
].join('; ')

export default defineConfig(async env => mergeConfig(await appConfig(env), {
  root: appRoot,
  envDir: false,
  clearScreen: false,
  plugins: [{
    name: 'hermes-isolated-ui-lab',
    transformIndexHtml: {
      order: 'pre',
      handler(html: string) {
        return html.replace(/src="\/src\/entry\.ts(?:\?[^\"]*)?"/, 'src="/ui-lab-entry.ts"')
          .replace(/<title>[^<]*<\/title>/, '<title>Hermes UI Lab — isolated demo</title>')
      }
    },
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        if ((req.url ?? '').startsWith('/api/')) {
          res.statusCode = 403
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'UI lab has no backend. API calls must use in-memory fixtures.' }))
          return
        }
        next()
      })
    }
  }],
  server: {
    host: '127.0.0.1', port: 5186, strictPort: true,
    allowedHosts: ['127.0.0.1'],
    cors: false,
    fs: { strict: true, allow: [root] },
    proxy: {},
    headers: { 'Content-Security-Policy': csp, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }
  }
}))
