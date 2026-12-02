import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const lab = path.join(root, 'ui-lab')
export const state = path.join(lab, '.state')
export const tools = JSON.parse(fs.readFileSync(path.join(lab, '.tools', 'receipt.json'), 'utf8'))
export const node = tools.node
export const pnpm = tools.pnpm

export function labEnvironment() {
  const env = { ...process.env }
  for (const key of Object.keys(env)) {
    if (/(API_?KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|AUTHORIZATION)/i.test(key) || /^(HERMES_|VITE_|NOUS_|OPENAI_|ANTHROPIC_)/i.test(key)) delete env[key]
  }
  delete env.NODE_OPTIONS
  const dirs = {
    TMP: 'tmp', TEMP: 'tmp', TMPDIR: 'tmp',
    HOME: 'home', USERPROFILE: 'home',
    LOCALAPPDATA: 'local-app-data', APPDATA: 'app-data',
    XDG_CACHE_HOME: 'cache', XDG_CONFIG_HOME: 'config', XDG_STATE_HOME: 'state',
    HERMES_HOME: 'hermes-home', HERMES_SHARED_AUTH_DIR: 'shared-auth',
    COREPACK_HOME: 'corepack', PNPM_HOME: 'pnpm-home', npm_config_cache: 'npm-cache'
  }
  for (const [key, suffix] of Object.entries(dirs)) {
    env[key] = path.join(state, suffix)
    fs.mkdirSync(env[key], { recursive: true })
  }
  env.PATH = path.dirname(node) + path.delimiter + (env.PATH ?? '')
  env.ELECTRON_SKIP_BINARY_DOWNLOAD = '1'
  env.PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = '1'
  env.GIT_TERMINAL_PROMPT = '0'
  env.COREPACK_ENABLE_AUTO_PIN = '0'
  env.CI = 'true'
  env.NO_COLOR = '1'
  return env
}
