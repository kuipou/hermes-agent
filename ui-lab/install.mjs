import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { labEnvironment, node, pnpm, root, state } from './environment.mjs'

const env = labEnvironment()
const probe = spawnSync(node, ['-e', `console.log(JSON.stringify({node:process.version,executable:process.execPath,cwd:process.cwd(),tmpdir:require('os').tmpdir(),routed:Object.fromEntries(['TMP','TEMP','TMPDIR','HOME','USERPROFILE','LOCALAPPDATA','APPDATA','HERMES_HOME','HERMES_SHARED_AUTH_DIR','npm_config_cache'].map(k=>[k,process.env[k]]))},null,2))`], { cwd: root, env, stdio: 'inherit' })
if (probe.status !== 0) process.exit(probe.status ?? 1)
const install = spawnSync(node, [pnpm, 'install', '--filter', 'hermes...', '--filter', '.', '--frozen-lockfile', '--trust-lockfile', '--ignore-scripts', '--store-dir', path.join(state, 'pnpm-store'), '--reporter', 'append-only'], { cwd: root, env, stdio: 'inherit' })
process.exit(install.status ?? 1)
