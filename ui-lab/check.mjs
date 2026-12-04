import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import { spawnSync, execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { root, lab, state, node, labEnvironment } from './environment.mjs'

const env = labEnvironment()
const git = args => execFileSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-C', root, ...args], { env, encoding: 'utf8', windowsHide: true })
const sum = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
const provenance = JSON.parse(fs.readFileSync(path.join(lab, 'UPSTREAM.json'), 'utf8'))
const baseline = provenance.commit
const head = git(['rev-parse', 'HEAD']).trim()
assert.match(baseline, /^[a-f0-9]{40}$/)
for (const [file, expected] of Object.entries(provenance.contract_sha256)) {
  assert.equal(sum(fs.readFileSync(path.join(root, file))), expected,
    `Pinned fixture/toolchain contract changed: ${file}; requalify this boundary before updating UPSTREAM.json`)
}
function fileMap() {
  const areas = ['apps/desktop/src', 'apps/desktop/ui-lab', 'apps/shared/src', 'apps/desktop/vite.config.ts', 'apps/desktop/package.json', 'apps/desktop/index.html', 'pnpm-lock.yaml', 'pm/lock.json']
  const source = [git(['ls-files', '-z', '--', ...areas]), git(['ls-files', '--others', '--exclude-standard', '-z', '--', ...areas])]
    .join('\0').split('\0').filter(p => /\.(ts|tsx|js|cjs|css|mjs|html|json|ya?ml)$/.test(p))
  function collect(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.tools', '.state', '__pycache__'].includes(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) collect(full)
      else if (/\.(ts|tsx|mjs|py|css|cmd|json)$/.test(entry.name)) source.push(path.relative(root, full).replaceAll('\\', '/'))
    }
  }
  collect(lab)
  source.push('apps/desktop/ui-lab-entry.ts', 'apps/desktop/vite.ui-lab.config.ts', 'ui-lab/UPSTREAM.json', 'ui-lab/.gitignore', 'ui-lab/.gitattributes')
  return Object.fromEntries([...new Set(source)].sort().map(p => [p, sum(fs.readFileSync(path.join(root, p)))]))
}
const sources = fileMap()
const fingerprint = sum(JSON.stringify(sources))
const run = path.join(state, 'qualification-' + new Date().toISOString().replace(/[:.]/g, '-'))
fs.mkdirSync(run)
const receipts = []
function execute(name, args) {
  const child = spawnSync(node, args, { cwd: root, env, encoding: 'utf8', timeout: 240000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 })
  fs.writeFileSync(path.join(run, name + '.stdout.txt'), child.stdout ?? '')
  fs.writeFileSync(path.join(run, name + '.stderr.txt'), child.stderr ?? '')
  console.log(child.stdout ?? '')
  if (child.stderr) console.error(child.stderr)
  const receipt = { name, exit: child.status, error: child.error ? String(child.error) : null }
  receipts.push(receipt)
  assert.equal(child.status, 0, name + ' failed')
}
let error = null
try {
  const tsc = path.join(root, 'node_modules/typescript/bin/tsc')
  for (const [name, filename] of [['typecheck', 'tsconfig.json'], ['typecheck-kitchen-sink', 'tsconfig.kitchen-sink.json']]) {
    const config = path.join(lab, filename)
    const entry = `console.log(JSON.stringify({actualChild:{pid:process.pid,node:process.version,executable:process.execPath,tmpdir:(await import('node:os')).tmpdir(),home:process.env.HOME,localAppData:process.env.LOCALAPPDATA,hermesHome:process.env.HERMES_HOME,sensitiveVariableNames:Object.keys(process.env).filter(k=>/(API_?KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|AUTHORIZATION)/i.test(k))}}));process.argv=[process.execPath,${JSON.stringify(tsc)},'-p',${JSON.stringify(config)}];await import(${JSON.stringify(pathToFileURL(tsc).href)})`
    execute(name, ['--input-type=module', '-e', entry])
  }
  execute('browser', [path.join(lab, 'verify-ui.mjs')])
  execute('kitchen-sink', [path.join(lab, 'verify-kitchen-sink.mjs')])
  assert.deepEqual(fileMap(), sources, 'Final source bytes match the pre-test fingerprint, including restored HMR probe')
} catch (cause) { error = cause instanceof Error ? cause.stack : String(cause) }
const result = { verdict: error ? 'FAIL' : 'PASS', baseline, head, sourceFingerprint: fingerprint, sourceFileCount: Object.keys(sources).length,
  scope: 'Tracked frontend/shared text sources, lab implementation and pinned toolchain inputs; excludes dependencies, generated state, binaries and documentation',
  sources, receipts, error }
fs.writeFileSync(path.join(run, 'qualification.json'), JSON.stringify(result, null, 2))
console.log(JSON.stringify({ verdict: result.verdict, baseline, head, sourceFingerprint: fingerprint, sourceFiles: result.sourceFileCount, receipts, error, report: path.join(run, 'qualification.json') }, null, 2))
if (error) process.exitCode = 1
