import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { labEnvironment, root, state } from './environment.mjs'

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
export async function launchBrowser() {
  const run = path.join(state, 'browser-' + new Date().toISOString().replace(/[:.]/g, '-'))
  fs.mkdirSync(run, { recursive: true })
  const profile = path.join(run, 'profile'); fs.mkdirSync(profile)
  const log = fs.openSync(path.join(run, 'edge.log'), 'w')
  const browser = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
    '--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-sync', '--disable-default-apps',
    '--disable-component-update', '--disable-features=msEdgeSidebarV2,msEdgeSpotlight,msImplicitSignin',
    '--window-size=1440,1000', 'about:blank'
  ], { cwd: root, env: labEnvironment(), stdio: ['ignore', log, log], windowsHide: true })
  const portFile = path.join(profile, 'DevToolsActivePort')
  let port
  const deadline = Date.now() + 45000
  while (Date.now() < deadline) {
    if (fs.existsSync(portFile)) { port = Number(fs.readFileSync(portFile, 'utf8').split('\n')[0]); break }
    if (browser.exitCode !== null) throw new Error(`Owned browser exited: ${browser.exitCode}`)
    await sleep(200)
  }
  if (!port) throw new Error('Owned browser debugger did not start')
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const target = targets.find(t => t.type === 'page')
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }) })
  let sequence = 0
  const pending = new Map()
  const listeners = new Map()
  const exceptions = [], consoleErrors = [], network = [], failures = []
  socket.addEventListener('message', event => {
    const frame = JSON.parse(String(event.data))
    if (frame.id) {
      const waiter = pending.get(frame.id); if (!waiter) return
      pending.delete(frame.id); clearTimeout(waiter.timer)
      if (frame.error) waiter.reject(new Error(JSON.stringify(frame.error))); else waiter.resolve(frame.result)
      return
    }
    if (frame.method === 'Runtime.exceptionThrown') exceptions.push(frame.params.exceptionDetails.exception?.description ?? frame.params.exceptionDetails.text)
    if (frame.method === 'Runtime.consoleAPICalled' && frame.params.type === 'error') consoleErrors.push(frame.params.args.map(a => a.value ?? a.description ?? '').join(' '))
    if (frame.method === 'Network.requestWillBeSent') {
      const { request, type } = frame.params
      network.push({ url: request.url.split('?')[0], type, method: request.method })
    }
    if (frame.method === 'Network.loadingFailed') failures.push(frame.params)
    for (const callback of listeners.get(frame.method) ?? []) callback(frame.params)
  })
  const call = (method, params = {}, timeout = 45000) => new Promise((resolve, reject) => {
    const id = ++sequence
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)) }, timeout)
    pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }))
  })
  const evaluate = async expression => {
    const reply = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text)
    return reply.result.value
  }
  await Promise.all([call('Runtime.enable'), call('Page.enable'), call('Network.enable')])
  const close = async () => {
    try { await call('Browser.close', {}, 3000) } catch {}
    socket.close()
    await Promise.race([new Promise(resolve => { if (browser.exitCode !== null) resolve(); else browser.once('exit', resolve) }), sleep(5000)])
    if (browser.exitCode === null) browser.kill()
    fs.closeSync(log)
  }
  return { run, profile, browser, port, call, evaluate, close, exceptions, consoleErrors, network, failures }
}
