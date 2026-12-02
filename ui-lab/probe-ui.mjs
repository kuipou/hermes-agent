import fs from 'node:fs'
import path from 'node:path'
import { launchBrowser, sleep } from './browser-driver.mjs'
const browser = await launchBrowser()
try {
  await browser.call('Page.navigate', { url: 'http://127.0.0.1:5186/' })
  const deadline = Date.now() + 100000
  let loaded = false
  while (Date.now() < deadline) {
    loaded = await browser.evaluate(`!!document.documentElement.dataset.shell && (document.getElementById('root')?.innerText.length ?? 0) > 10`)
    if (loaded || browser.exceptions.length) break
    await sleep(1000)
  }
  await sleep(12000)
  const page = await browser.evaluate(`({title:document.title,text:document.body.innerText.slice(0,14000),rootText:document.getElementById('root')?.innerText, lab:window.__HERMES_UI_LAB__, shell:document.documentElement.dataset.shell, htmlLang:document.documentElement.lang, scripts:[...document.scripts].map(s=>s.src), hasEditor:!!document.getElementById('hermes-ui-lab-toolbar')})`)
  const screenshot = await browser.call('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(browser.run, 'initial.png'), Buffer.from(screenshot.data, 'base64'))
  const stores = await browser.evaluate(`(async()=>{ const s=await import('/src/store/session.ts'); const g=await import('/src/store/gateway.ts'); const b=await import('/src/store/boot.ts'); const names=['$gatewayState','$connection','$sessions','$sessionsLoading','$selectedStoredSessionId','$activeSessionId']; const a=g.activeGateway?.(); return { session:Object.fromEntries(names.map(k=>[k,s[k]?.get?.()])), active:a?.connectionState, keys:a?Object.keys(a):[], socket:a?.socket?{name:a.socket.constructor.name,state:a.socket.readyState,url:a.socket.url}:null,core:a?.core?{keys:Object.keys(a.core),socket:a.core.socket?{name:a.core.socket.constructor.name,state:a.core.socket.readyState,url:a.core.socket.url}:null}:null, visibility:document.visibilityState,boot:b.$desktopBoot?.get?.() } })()`)
  const result = { loaded, page, stores, exceptions: browser.exceptions, consoleErrors: browser.consoleErrors, failedLoads: browser.failures, requestCount: browser.network.length, run: browser.run }
  fs.writeFileSync(path.join(browser.run, 'probe.json'), JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
} finally { await browser.close() }
