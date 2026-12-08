import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { launchBrowser, sleep } from './browser-driver.mjs'
import { root, lab } from './environment.mjs'

const origin = 'http://127.0.0.1:5186'
const browser = await launchBrowser()
const checks = []
const screenshots = []
const hmrFile = path.join(lab, 'hmr-probe.css')
const hmrOriginal = fs.readFileSync(hmrFile)
const pass = (name, evidence) => { checks.push({ name, status: 'PASS', evidence }); console.log('PASS ' + name) }
const wait = async (expression, label, timeout = 70000) => {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    try { if (await browser.evaluate(expression)) return }
    catch (cause) {
      if (!/Inspected target navigated|Execution context was destroyed|Cannot find context/.test(String(cause))) throw cause
    }
    await sleep(250)
  }
  throw new Error('Timed out: ' + label)
}
const ready = async () => {
  await wait(`(async()=>{if(!window.__HERMES_UI_LAB__||!document.getElementById('hermes-ui-lab-toolbar'))return false;const b=await import('/src/store/boot.ts');return !b.$desktopBoot.get().running})()`, 'real renderer ready')
  const text = await browser.evaluate('document.body.innerText')
  assert(!/Something broke in the interface|Hermes couldn't start/.test(text), text)
}
async function click(label, shadowSelector = null) {
  let point = null
  const clickDeadline = Date.now() + 15000
  while (!point && Date.now() < clickDeadline) {
    point = await browser.evaluate(`(()=>{
    const r=${shadowSelector ? `document.getElementById('hermes-ui-lab-toolbar').shadowRoot` : 'document'};
    const es=${shadowSelector ? `[r.querySelector(${JSON.stringify(shadowSelector)})]` : `[...r.querySelectorAll('button,a,[role="button"],[role="tab"],[role="menuitem"]')].filter(e=>[e.getAttribute('aria-label'),e.getAttribute('title'),e.innerText?.trim(),e.textContent?.trim()].some(v=>v===${JSON.stringify(label)}||(v?.startsWith(${JSON.stringify(label)})&&/\\s/.test(v[${JSON.stringify(label)}.length]))))`};
    for(const e of es){if(!e||e.disabled)continue;e.scrollIntoView({block:'nearest',inline:'nearest'});const b=e.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;const hit=r.elementFromPoint(x,y);if(b.width&&b.height&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&(hit===e||e.contains(hit))){return {x,y}}}return null})()`)
    if (!point) await sleep(250)
  }
  const candidates = point ? null : await browser.evaluate(`([...document.querySelectorAll('button,a,[role="button"]')].map(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),title:e.title,rect:e.getBoundingClientRect().toJSON()}))).filter(e=>JSON.stringify(e).includes(${JSON.stringify(label ?? shadowSelector)}))`)
  assert(point, 'No visible, unobscured element: ' + (shadowSelector ?? label) + '; candidates=' + JSON.stringify(candidates))
  await browser.call('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point })
  await browser.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 })
  await browser.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 })
  await sleep(350)
}
async function screenshot(name) {
  const shot = await browser.call('Page.captureScreenshot', { format: 'png' })
  const file = path.join(browser.run, name + '.png')
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64')); screenshots.push(file)
}
let error = null
try {
  await browser.call('Page.navigate', { url: origin + '/' })
  await ready()
  if (await browser.evaluate(`document.body.innerText.includes('Let’s get to work')`)) await click('Let’s get to work')
  pass('real redesigned renderer boots', await browser.evaluate(`({shell:document.documentElement.dataset.shell,fixtureOnly:window.__HERMES_UI_LAB__.fixtureOnly})`))
  await click('Layout and tool-card example')
  await wait(`document.body.innerText.includes('Layout checklist') && Boolean(document.querySelector('[data-slot="aui_turn-work-summary"]'))`, 'demo answer and native work fold')
  assert.equal(await browser.evaluate(`document.querySelector('[data-slot="aui_turn-work-summary"] button').getAttribute('aria-expanded')`), 'false')
  await click('Worked for')
  await wait(`document.body.innerText.includes('A safe place to adjust the interface') && document.querySelector('[data-slot="aui_turn-work-summary"] button').getAttribute('aria-expanded')==='true'`, 'native work disclosure reveals the demo transcript')
  pass('native finished-turn work fold opens and reveals the original demo content', 'The answer stays visible while the native Worked for disclosure restores the earlier work')
  await screenshot('demo-chat')
  pass('native chat layout and synthetic transcript render', await browser.evaluate(`({hash:location.hash,text:document.body.innerText.slice(0,9000)})`))

  await click(null, '#toggle')
  await click(null, '#css')
  await browser.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 })
  await browser.call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 })
  await browser.call('Input.insertText', { text: ':root[data-shell="portal"] { --portal-radius-control: 11px; --ui-lab-editor-proof: active; }' })
  await wait(`getComputedStyle(document.documentElement).getPropertyValue('--portal-radius-control').trim()==='11px'`, 'CSS draft apply')
  pass('live CSS editor changes actual page styles', 'Root design token changed from the native default to 11px')
  await screenshot('css-editor')
  const exports = path.join(browser.run, 'exports')
  fs.mkdirSync(exports)
  await browser.call('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: exports })
  await click(null, '#export')
  const exportFile = path.join(exports, 'hermes-ui-lab-overrides.css')
  const exportDeadline = Date.now() + 10000
  while (!fs.existsSync(exportFile) && Date.now() < exportDeadline) await sleep(100)
  assert(fs.existsSync(exportFile), 'CSS download completed in the private test directory')
  assert(fs.readFileSync(exportFile, 'utf8').includes('--ui-lab-editor-proof: active'))
  pass('CSS draft exports as a real downloadable file', exportFile)
  await click(null, '#inspect')
  await click('Settings')
  assert(await browser.evaluate(`document.getElementById('hermes-ui-lab-toolbar').shadowRoot.querySelector('#status').textContent.startsWith('Picked ')`))
  pass('element picker uses a real visible app element', await browser.evaluate(`document.getElementById('hermes-ui-lab-toolbar').shadowRoot.querySelector('#status').textContent`))
  await browser.evaluate(`window.hermesDesktop.uiPreferences.write({values:{'hermes.desktop.uiLabVerification':'persisted-in-fixture'}})`)
  const previousDocument = await browser.evaluate('performance.timeOrigin')
  await browser.call('Page.reload')
  await wait(`performance.timeOrigin !== ${previousDocument} && document.readyState === 'complete'`, 'reload navigation committed')
  await ready()
  await wait(`getComputedStyle(document.documentElement).getPropertyValue('--ui-lab-editor-proof').trim()==='active'`, 'draft reload persistence')
  const prefs = await browser.evaluate(`window.hermesDesktop.uiPreferences.read()`)
  assert.equal(prefs.values['hermes.desktop.uiLabVerification'], 'persisted-in-fixture')
  pass('CSS draft and isolated UI preferences survive reload', { revision: prefs.revision })
  await click(null, '#toggle'); await click(null, '#clear'); await click(null, '#close')
  assert.equal(await browser.evaluate(`getComputedStyle(document.documentElement).getPropertyValue('--ui-lab-editor-proof').trim()`), '')
  pass('clear draft restores source styles', 'Only the private test browser draft was cleared')

  const hmrUrl = '/@fs/' + root.replaceAll('\\', '/') + '/ui-lab/hmr-probe.css?import'
  await browser.evaluate(`import(${JSON.stringify(hmrUrl)})`)
  const timeOrigin = await browser.evaluate('performance.timeOrigin')
  fs.writeFileSync(hmrFile, ':root { --ui-lab-hmr-probe: hot-updated; }\n')
  await wait(`getComputedStyle(document.documentElement).getPropertyValue('--ui-lab-hmr-probe').trim()==='hot-updated'`, 'source CSS HMR')
  assert.equal(await browser.evaluate('performance.timeOrigin'), timeOrigin)
  fs.writeFileSync(hmrFile, hmrOriginal)
  await wait(`getComputedStyle(document.documentElement).getPropertyValue('--ui-lab-hmr-probe').trim()==='baseline'`, 'source CSS restore')
  pass('source CSS hot-refreshes without reloading the page', 'Task-owned test stylesheet changed and restored; user override file untouched')

  await click('Settings')
  await wait(`location.hash.includes('/settings') && document.querySelector('[data-slot="settings-home"]') !== null`, 'native Settings home page')
  await screenshot('settings')
  pass('native Settings home page is reachable from the rail', await browser.evaluate(`({hash:location.hash,text:document.querySelector('[data-slot="settings-home"]').innerText.slice(0,4000)})`))
  await click('Appearance')
  await wait(`location.hash.includes('/settings') && document.querySelector('[data-slot="appearance-overview"]') !== null && document.querySelector('[data-slot="settings-home"]') === null`, 'real Appearance settings page')
  await screenshot('appearance')
  pass('real Appearance settings controls are reachable', await browser.evaluate(`({hash:location.hash,text:document.querySelector('[data-slot="appearance-overview"]').innerText})`))

  const guards = await browser.evaluate(`(async()=>{
    let fetchRejected=false,wsRejected=false,mutationRejected=false;
    try{await fetch('http://203.0.113.1:9/ui-lab-negative-control')}catch{fetchRejected=true}
    try{new WebSocket('ws://203.0.113.1:9/ui-lab-negative-control')}catch{wsRejected=true}
    try{await window.hermesDesktop.api({path:'/api/sessions',method:'POST',body:{ui_lab_probe:true}})}catch{mutationRejected=true}
    return {fetchRejected,wsRejected,mutationRejected,fixture:window.__HERMES_UI_LAB__}
  })()`)
  assert(guards.fetchRejected && guards.wsRejected && guards.mutationRejected)
  pass('off-origin fetch, non-fixture WebSocket and backend writes are rejected', guards)
  const apiResponse = await fetch(origin + '/api/status')
  assert.equal(apiResponse.status, 403)
  pass('dev server has no backend/API proxy', { httpStatus: apiResponse.status, body: await apiResponse.json() })
  const foreign = browser.network.filter(n => /^https?:/.test(n.url) && new URL(n.url).origin !== origin)
  assert.deepEqual(foreign, [])
  assert.deepEqual(browser.exceptions, [])
  assert.deepEqual(browser.consoleErrors, [])
  pass('browser smoke flow has no off-origin HTTP requests or renderer exceptions', { requests: browser.network.length, foreignRequests: foreign.length, exceptions: browser.exceptions.length, consoleErrors: browser.consoleErrors.length })
} catch (cause) {
  error = cause instanceof Error ? cause.stack : String(cause)
  await screenshot('failure').catch(() => {})
} finally {
  fs.writeFileSync(hmrFile, hmrOriginal)
  const last = await browser.evaluate(`({text:document.body.innerText.slice(0,12000),fixture:window.__HERMES_UI_LAB__,url:location.href})`).catch(() => null)
  const result = { verdict: error ? 'FAIL' : 'PASS', checks, error, screenshots, last,
    exceptions: browser.exceptions, consoleErrors: browser.consoleErrors, network: browser.network, run: browser.run }
  const report = path.join(browser.run, 'verification.json')
  fs.writeFileSync(report, JSON.stringify(result, null, 2))
  console.log(JSON.stringify({ verdict: result.verdict, checks: checks.length, error, screenshots, report }, null, 2))
  await browser.close()
  if (error) process.exitCode = 1
}
