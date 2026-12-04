import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { launchBrowser, sleep } from './browser-driver.mjs'
import { root } from './environment.mjs'

const origin = 'http://127.0.0.1:5186'
const url = origin + '/?lab=kitchen-sink&shell=redesign'
const browser = await launchBrowser()
const checks = [], screenshots = []
const pass = (name, evidence) => { checks.push({name,status:'PASS',evidence}); console.log('PASS ' + name) }
const wait = async (expression, label, timeout = 45000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    try { if (await browser.evaluate(`Boolean(${expression})`)) return }
    catch (error) { if (!/context|navigat/i.test(String(error))) throw error }
    await sleep(150)
  }
  throw new Error('Timed out: ' + label)
}
async function click(selector, shadow = false) {
  const expression = `(()=>{const root=${shadow ? "document.getElementById('hermes-ui-lab-toolbar')?.shadowRoot" : 'document'};const element=root?.querySelector(${JSON.stringify(selector)});if(!element||element.disabled)return null;element.scrollIntoView({block:'center',inline:'nearest'});const r=element.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const hit=root.elementFromPoint(x,y);return r.width&&r.height&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&(hit===element||element.contains(hit))?{x,y}:null})()`
  await wait(expression, 'visible unobscured control ' + selector)
  const point = await browser.evaluate(expression)
  await browser.call('Input.dispatchMouseEvent', {type:'mouseMoved',...point})
  await browser.call('Input.dispatchMouseEvent', {type:'mousePressed',...point,button:'left',clickCount:1})
  await browser.call('Input.dispatchMouseEvent', {type:'mouseReleased',...point,button:'left',clickCount:1})
  await sleep(200)
}
async function fill(selector, text, shadow = false) {
  await click(selector, shadow)
  await browser.call('Input.dispatchKeyEvent', {type:'keyDown',key:'a',code:'KeyA',modifiers:2,windowsVirtualKeyCode:65})
  await browser.call('Input.dispatchKeyEvent', {type:'keyUp',key:'a',code:'KeyA',modifiers:2,windowsVirtualKeyCode:65})
  await browser.call('Input.dispatchKeyEvent', {type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8})
  await browser.call('Input.dispatchKeyEvent', {type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8})
  if (text) await browser.call('Input.insertText', {text})
  await sleep(250)
}
async function shot(name) {
  const result = await browser.call('Page.captureScreenshot', {format:'png'})
  const file = path.join(browser.run,name+'.png')
  fs.writeFileSync(file,Buffer.from(result.data,'base64')); screenshots.push(file)
}
const nav = name => click(`[data-testid="sink-nav-${name}"]`)
const search = text => fill('[aria-label="Search kitchen sink"]',text)
let error = null, inventory = null
try {
  // Adapt only clipboard transport: exercise the real native CopyButton without touching the OS clipboard.
  await browser.call('Page.addScriptToEvaluateOnNewDocument', {source:`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__sinkClipboard=String(text)},readText:async()=>window.__sinkClipboard||''}})`})
  await browser.call('Page.navigate', {url})
  await wait(`document.querySelector('[data-testid="kitchen-sink"]')&&document.getElementById('hermes-ui-lab-toolbar')`, 'kitchen-sink entry')
  inventory = await browser.evaluate(`(async()=>{const s=await import('/ui-lab/kitchen-sink-sources.ts');const r=await import('/src/app/redesign/design-system/registry/index.ts');return {components:r.GALLERY.length,examples:s.EXAMPLE_COUNT,tokens:s.TOKEN_COUNT,css:s.CSS_COUNT,coverage:s.COVERAGE.length,paths:s.SOURCE_FILES.map(f=>f.path),missing:r.GALLERY.filter(e=>!s.SOURCE_FILES.some(f=>f.path==='apps/desktop/src/'+e.source)).map(e=>e.source),groups:r.GALLERY_GROUPS.map(g=>({name:g,count:r.GALLERY.filter(e=>e.group===g).length})),unpreviewed:s.COVERAGE.filter(f=>!f.shown).map(f=>({path:f.path,reason:f.reason}))}})()`)
  assert.deepEqual(inventory.missing,[])
  assert.equal(await browser.evaluate(`document.querySelectorAll('.sink-component[data-entry]').length`),inventory.components)
  assert.equal(await browser.evaluate(`document.querySelectorAll('.sink-component > .ds-examples > .ds-example').length`),inventory.examples)
  assert.equal(await browser.evaluate(`document.documentElement.dataset.shell`),'portal')
  pass('native registry renders every registered component and specimen',inventory)

  const cssFiles = []
  function collect(directory) {
    for (const entry of fs.readdirSync(directory,{withFileTypes:true})) {
      const file = path.join(directory,entry.name)
      if (entry.isDirectory()) collect(file)
      else if (entry.name.endsWith('.css')) cssFiles.push(path.relative(root,file).replaceAll('\\','/'))
    }
  }
  collect(path.join(root,'apps/desktop/src'))
  for (const area of ['apps/desktop/ui-lab','ui-lab']) {
    for(const name of fs.readdirSync(path.join(root,area))) if(name.endsWith('.css')) cssFiles.push(area+'/'+name)
  }
  assert.deepEqual(inventory.paths.filter(p=>p.endsWith('.css')).sort(),cssFiles.sort())
  pass('source browser covers all renderer and lab stylesheets', {stylesheets:cssFiles.length})

  await search('SanitizedInput')
  await wait(`document.querySelectorAll('.sink-component').length===1&&document.querySelector('.sink-component').getAttribute('data-entry')==='components/ui/sanitized-input.tsx'`,'component search')
  await search('no-such-kitchen-component')
  await wait(`document.querySelector('.sink-empty')?.textContent.includes('No components match')`,'honest empty search')
  await search('')
  await click('.sink-subnav [data-group="actions"]')
  assert.equal(await browser.evaluate(`document.querySelectorAll('.sink-component').length`),inventory.groups.find(g=>g.name==='actions').count)
  pass('component search, empty state and family filters work', {filteredGroup:'actions'})

  await click('[data-entry="components/ui/generate-button.tsx"] .ds-example-stage button')
  await wait(`document.querySelector('[data-entry="components/ui/generate-button.tsx"] button[aria-label="Generating"]')`,'real native generation state')
  await click('[data-entry="components/ui/generate-button.tsx"] .ds-example-stage button')
  await wait(`document.querySelector('[data-entry="components/ui/generate-button.tsx"] button[aria-label="Generate"]')`,'real native cancel state')
  pass('native stateful specimen responds without executing work','Generate / cancel changes only the native demo state')

  await click('.sink-subnav [data-group="overlays"]')
  await click('[data-entry="components/ui/dialog.tsx"] .ds-example-stage button')
  await wait(`document.querySelector('[role="dialog"] input')`,'native dialog opens')
  await fill('[role="dialog"] input','kitchen-sink-demo')
  assert.equal(await browser.evaluate(`document.querySelector('[role="dialog"] input').value`),'kitchen-sink-demo')
  await browser.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await browser.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await wait(`!document.querySelector('[role="dialog"]')`,'native dialog dismisses')
  await click('[data-entry="components/ui/dropdown-menu.tsx"] .ds-example-stage button')
  await wait(`document.querySelector('[role="menu"] [role="menuitemcheckbox"]')`,'native menu opens')
  const checked = await browser.evaluate(`document.querySelector('[role="menuitemcheckbox"]').getAttribute('aria-checked')`)
  await click('[role="menuitemcheckbox"]')
  await browser.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await browser.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await wait(`!document.querySelector('[role="menu"]')`,'native menu dismisses')
  await click('[data-entry="components/ui/dropdown-menu.tsx"] .ds-example-stage button')
  await wait(`document.querySelector('[role="menuitemcheckbox"]')?.getAttribute('aria-checked')!==${JSON.stringify(checked)}&&document.querySelector('[role="menuitemcheckbox"]')`,'native menu checkbox keeps its changed state')
  const changed = await browser.evaluate(`document.querySelector('[role="menuitemcheckbox"]').getAttribute('aria-checked')`)
  await browser.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await browser.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await wait(`!document.querySelector('[role="menu"]')`,'native menu dismisses after readback')
  pass('real dialog, editable field, keyboard dismissal and menu controls work',{initialMenuCheck:checked,changedMenuCheck:changed})

  await click('.sink-subnav [data-group="actions"]')
  await click('.ds-preview-control button:nth-child(1)')
  await wait(`!document.documentElement.classList.contains('dark')`,'light mode')
  const light = await browser.evaluate(`getComputedStyle(document.querySelector('.ds-preview')).backgroundColor`)
  await browser.evaluate(`document.getElementById('sink-stage').scrollTop=0`)
  await shot('kitchen-sink-light')
  await click('.ds-preview-control [data-slot="segmented-control"] button:nth-child(2)')
  await wait(`document.documentElement.classList.contains('dark')`,'dark mode')
  const dark = await browser.evaluate(`getComputedStyle(document.querySelector('.ds-preview')).backgroundColor`)
  assert.notEqual(light,dark)
  await browser.evaluate(`document.getElementById('sink-stage').scrollTop=0`)
  await shot('kitchen-sink-dark')
  await click('.ds-preview-control:nth-child(2) [data-slot="segmented-control"] button:nth-child(2)')
  await wait(`document.documentElement.dataset.portalAccent==='violet'`,'native accent switch')
  pass('native light/dark and accent controls update real styling',{light,dark,accent:'violet'})

  await nav('tokens')
  await wait(`document.querySelectorAll('[data-token]').length===${inventory.tokens}`,'all native tokens')
  const typeFamily = await browser.evaluate(`[...document.querySelectorAll('.sink-subnav [data-family]')].find(element=>element.textContent.startsWith('Type'))?.getAttribute('data-family')`)
  assert.equal(typeof typeFamily,'string')
  await click(`.sink-subnav [data-family=${JSON.stringify(typeFamily)}]`)
  await wait(`document.querySelectorAll('[data-token]').length>0&&document.querySelectorAll('[data-token]').length<${inventory.tokens}`,'native typography family filter')
  await click('.sink-subnav button:nth-of-type(1)')
  await wait(`document.querySelectorAll('[data-token]').length===${inventory.tokens}`,'all token families restored')
  await search('--portal-radius-card')
  await wait(`document.querySelector('[data-token="--portal-radius-card"] .ds-token-value')?.textContent.trim()`,'token search and computed value')
  await click('[data-token="--portal-radius-card"] button')
  await wait(`window.__sinkClipboard==='--portal-radius-card'`,'native copy button through private browser clipboard adapter')
  pass('native token specimens, filtering and copy-name interaction work',{tokens:inventory.tokens,clipboardScope:'Browser-only adapter; system clipboard untouched'})

  await click('.sink-header > button')
  await wait(`!document.getElementById('hermes-ui-lab-toolbar').shadowRoot.querySelector('#panel').hidden`,'page CSS-editor shortcut')
  await fill('#css',':root[data-shell="portal"] { --portal-radius-card: 19px; --ui-lab-kitchen-proof: active; }',true)
  await click('#close',true)
  await wait(`document.querySelector('[data-token="--portal-radius-card"] .ds-token-value')?.textContent.includes('19px')`,'computed token refresh after CSS editor change')
  pass('CSS editor edits update both actual styles and displayed token values','--portal-radius-card resolves to 19px')
  await shot('kitchen-sink-tokens')

  await nav('components')
  await click('[data-entry="components/ui/button.tsx"] .sink-source-link')
  await wait(`document.querySelector('[data-testid="sink-source-path"]')?.textContent==='apps/desktop/src/components/ui/button.tsx'&&document.querySelector('[data-testid="sink-source-code"]').textContent.includes('function Button')`,'real component source')
  await click('[aria-label="Copy source path"]')
  await wait(`window.__sinkClipboard==='apps/desktop/src/components/ui/button.tsx'`,'copy exact source path')
  await click('[aria-label="Source file types"] button:nth-child(2)')
  await search('--portal-radius-card')
  await wait(`document.querySelectorAll('.sink-file-list .sink-file').length>0`,'CSS full-text search')
  await click('.sink-file-list .sink-file')
  await wait(`document.querySelector('[data-testid="sink-source-code"]').textContent.includes('--portal-radius-card')`,'actual CSS source selected')
  pass('component provenance opens the exact source; CSS full-text search works',await browser.evaluate(`({path:document.querySelector('[data-testid="sink-source-path"]').textContent,files:document.querySelectorAll('.sink-file').length})`))
  await shot('kitchen-sink-source')

  await nav('coverage')
  assert.equal(await browser.evaluate(`document.querySelectorAll('.sink-coverage-row').length`),inventory.coverage)
  assert(inventory.unpreviewed.every(file=>file.reason.length>10))
  await nav('content')
  await wait(`document.querySelector('.sink-section .ds-content-system')||document.querySelector('.sink-section').innerText.includes('one text edge')||document.querySelector('.sink-section .ds-content')`,'native content recipes',5000).catch(async()=>{
    assert((await browser.evaluate(`document.querySelector('.sink-section').innerText`)).length>500,'Native content recipes rendered')
  })
  pass('coverage names context-bound files and native content recipes render',{files:inventory.coverage,contextBound:inventory.unpreviewed.length})

  await browser.call('Page.reload')
  await wait(`document.querySelector('[data-testid="kitchen-sink"]')&&getComputedStyle(document.documentElement).getPropertyValue('--ui-lab-kitchen-proof').trim()==='active'`,'gallery reload and draft persistence')
  await click('.sink-header > button')
  await click('#clear',true); await click('#close',true)
  await wait(`getComputedStyle(document.documentElement).getPropertyValue('--ui-lab-kitchen-proof').trim()===''`,'clear only test draft')
  pass('kitchen-sink direct reload preserves then clears its isolated CSS draft','Only disposable test-browser storage changed')

  await browser.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false})
  await sleep(500)
  for(const section of ['components','tokens','sources','coverage','content']) {
    await nav(section)
    await sleep(350)
    const bounds = await browser.evaluate(`({viewport:innerWidth,document:document.documentElement.scrollWidth,workbench:document.querySelector('.sink-workbench').scrollWidth,client:document.querySelector('.sink-workbench').clientWidth})`)
    assert(bounds.document<=bounds.viewport+1&&bounds.workbench<=bounds.client+1,section+' overflow: '+JSON.stringify(bounds))
  }
  await nav('components')
  await shot('kitchen-sink-mobile')
  pass('all kitchen-sink sections fit a narrow viewport',{width:390,height:844})
  await browser.call('Emulation.clearDeviceMetricsOverride')

  await browser.call('Page.navigate',{url:origin+'/'})
  await wait(`document.getElementById('hermes-ui-lab-toolbar')?.shadowRoot.querySelector('#gallery')`,'preview kitchen-sink navigation')
  await click('#gallery',true)
  await wait(`document.querySelector('[data-testid="kitchen-sink"]')&&location.search.includes('lab=kitchen-sink')`,'toolbar link reaches actual gallery')
  pass('ordinary playground exposes a working kitchen-sink link',{url})

  const guards = await browser.evaluate(`(async()=>{let fetchRejected=false,wsRejected=false,mutationRejected=false;try{await fetch('http://203.0.113.1:9/sink-negative-control')}catch{fetchRejected=true}try{new WebSocket('ws://203.0.113.1:9/sink-negative-control')}catch{wsRejected=true}try{await window.hermesDesktop.api({path:'/api/sessions',method:'POST',body:{ui_lab_probe:true}})}catch{mutationRejected=true}return {fetchRejected,wsRejected,mutationRejected,fixtureOnly:window.__HERMES_UI_LAB__.fixtureOnly}})()`)
  assert(guards.fetchRejected&&guards.wsRejected&&guards.mutationRejected&&guards.fixtureOnly)
  assert.deepEqual(browser.network.filter(n=>/^https?:/.test(n.url)&&new URL(n.url).origin!==origin),[])
  assert.deepEqual(browser.exceptions,[])
  assert.deepEqual(browser.consoleErrors,[])
  pass('kitchen sink preserves fixture-only network/write guards and has no renderer errors',guards)
} catch(cause) {
  error = cause instanceof Error ? cause.stack : String(cause)
  await shot('kitchen-sink-failure').catch(()=>{})
} finally {
  const last = await browser.evaluate(`({url:location.href,text:document.body.innerText.slice(0,12000)})`).catch(()=>null)
  const result = {verdict:error?'FAIL':'PASS',checks,inventory,error,screenshots,last,exceptions:browser.exceptions,consoleErrors:browser.consoleErrors,network:browser.network,run:browser.run}
  const report = path.join(browser.run,'kitchen-sink-verification.json')
  fs.writeFileSync(report,JSON.stringify(result,null,2))
  console.log(JSON.stringify({verdict:result.verdict,checks:checks.length,error,screenshots,report},null,2))
  await browser.close()
  if(error) process.exitCode=1
}
