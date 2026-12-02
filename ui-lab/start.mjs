import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { labEnvironment, root, node, state } from './environment.mjs'

// Apply isolation before importing Vite or any compiler/plugin.
const routed = labEnvironment()
for (const key of Object.keys(process.env)) if (!(key in routed)) delete process.env[key]
Object.assign(process.env, routed)
for (const key of Object.keys(process.env)) {
  if (/(API_?KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|AUTHORIZATION)/i.test(key)) delete process.env[key]
}
console.log(JSON.stringify({ purpose: 'Hermes UI lab, browser fixtures only', executable: process.execPath,
  node: process.version, tmpdir: (await import('node:os')).tmpdir(), hermesHome: process.env.HERMES_HOME,
  localAppData: process.env.LOCALAPPDATA, appData: process.env.APPDATA, root }, null, 2))
if (path.resolve(process.execPath).toLowerCase() !== path.resolve(node).toLowerCase()) throw new Error('Use the lab-pinned portable Node executable')
const requireFromApp = createRequire(path.join(root, 'apps/desktop/package.json'))
const { createServer } = await import(pathToFileURL(requireFromApp.resolve('vite')).href)
const server = await createServer({ configFile: path.join(root, 'apps/desktop/vite.ui-lab.config.ts'), envDir: false })
await server.listen()
fs.writeFileSync(path.join(state, 'server.json'), JSON.stringify({ pid: process.pid, executable: process.execPath, root, url: 'http://127.0.0.1:5186', startedAt: new Date().toISOString() }, null, 2))
server.printUrls()
console.log('UI LAB ONLY — no live gateway. Ctrl+C stops only this preview.')
async function stop() { await server.close(); process.exit(0) }
process.once('SIGINT', stop); process.once('SIGTERM', stop)
