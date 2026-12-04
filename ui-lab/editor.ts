const DRAFT_KEY = 'hermes-ui-lab.css-draft.v1'

export function installLabEditor() {
  if (document.getElementById('hermes-ui-lab-toolbar')) return
  const liveStyle = document.createElement('style')
  liveStyle.id = 'hermes-ui-lab-draft'
  liveStyle.textContent = localStorage.getItem(DRAFT_KEY) ?? ''
  document.head.append(liveStyle)
  const host = document.createElement('div')
  host.id = 'hermes-ui-lab-toolbar'
  const shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML = `
    <style>
      :host { color-scheme:dark; font:13px/1.5 system-ui,sans-serif; }
      * { box-sizing:border-box; }
      button { font:inherit; cursor:pointer; border:1px solid #53516b; border-radius:7px; background:#302e43; color:#f5f2ff; padding:7px 10px; }
      button:hover { background:#45405f; }
      #toggle { position:fixed; z-index:2147483646; right:18px; bottom:16px; box-shadow:0 3px 18px #0007; background:#292638; border-color:#9e8bea; text-align:left; }
      #toggle strong { color:#c9baff; letter-spacing:.08em; }
      #toggle small { display:block; color:#ddd5f5; font-size:10px; }
      #gallery { position:fixed; z-index:2147483646; right:207px; bottom:16px; padding:10px; border:1px solid #71678e; border-radius:7px; background:#292638; color:#eceaf6; text-decoration:none; box-shadow:0 3px 18px #0007; }
      #panel { position:fixed; z-index:2147483647; right:14px; top:16px; bottom:76px; width:min(440px,calc(100vw - 28px)); background:#22212d; color:#eceaf6; border:1px solid #71678e; border-radius:12px; box-shadow:0 16px 64px #0008; padding:16px; display:flex; flex-direction:column; gap:10px; }
      #panel[hidden],#box[hidden] { display:none; }
      header { display:flex; align-items:center; justify-content:space-between; gap:12px; }
      h2,p { margin:0; } h2 { font-size:17px; } .muted { color:#bcb7cf; font-size:12px; }
      .buttons { display:flex; flex-wrap:wrap; gap:7px; }
      #css { resize:none; flex:1; min-height:120px; width:100%; font:12px/1.6 Consolas,monospace; tab-size:2; background:#17161f; color:#e8e1ff; border:1px solid #53516b; border-radius:7px; padding:12px; }
      #css:focus { outline:2px solid #ad96f0; outline-offset:1px; }
      code { color:#cfbcff; overflow-wrap:anywhere; font-size:11px; }
      details { font-size:11px; } pre { max-height:100px; overflow:auto; white-space:pre-wrap; }
      #box { position:fixed; z-index:2147483645; pointer-events:none; border:2px solid #ac85ff; background:#a784ff20; }
    </style>
    <button id="toggle" aria-label="Open isolated CSS playground"><strong>UI LAB / CSS</strong><small>DEMO DATA · NO LIVE BACKEND</small></button>
    <a id="gallery" href="/?lab=kitchen-sink&amp;shell=redesign">Kitchen sink ↗</a>
    <section id="panel" hidden aria-label="Isolated CSS editor">
      <header><h2>CSS playground</h2><button id="close" aria-label="Close CSS playground">×</button></header>
      <p class="muted">Real Hermes renderer. This draft only changes this playground's browser page.</p>
      <div class="buttons"><button id="inspect">Pick an element</button><button id="export">Export CSS</button><button id="clear">Clear draft</button></div>
      <p id="status" class="muted" role="status">Changes apply as you type and stay in this browser only.</p>
      <textarea id="css" aria-label="Live CSS overrides" spellcheck="false" placeholder="/* Add CSS here or pick an element. */"></textarea>
      <p class="muted">Persistent source overlay:<br><code>ui-lab/overrides.css</code><br>Structural layout: <code>apps/desktop/src/**/*.tsx</code><br>Save source files for live refresh. Full guide: <code>ui-lab/README.md</code></p>
      <details><summary>Fixture diagnostics — backend actions are disabled</summary><pre id="diagnostics"></pre></details>
    </section><div id="box" hidden></div>`
  document.body.append(host)
  const panel = shadow.querySelector<HTMLElement>('#panel')!
  const editor = shadow.querySelector<HTMLTextAreaElement>('#css')!
  const status = shadow.querySelector<HTMLElement>('#status')!
  const box = shadow.querySelector<HTMLElement>('#box')!
  editor.value = liveStyle.textContent
  const apply = () => {
    liveStyle.textContent = editor.value
    localStorage.setItem(DRAFT_KEY, editor.value)
    status.textContent = 'Applied to this playground only. Draft saved in this browser.'
    window.dispatchEvent(new Event('hermes-ui-lab:css-applied'))
  }
  editor.addEventListener('input', apply)
  const open = () => {
    panel.hidden = false
    shadow.querySelector('#diagnostics')!.textContent = JSON.stringify((window as any).__HERMES_UI_LAB__, null, 2)
  }
  shadow.querySelector('#toggle')!.addEventListener('click', () => { if (panel.hidden) open(); else panel.hidden = true })
  window.addEventListener('hermes-ui-lab:open-editor', open)
  shadow.querySelector('#close')!.addEventListener('click', () => { panel.hidden = true })
  shadow.querySelector('#clear')!.addEventListener('click', () => { editor.value = ''; apply(); status.textContent = 'Browser draft cleared. Source-file styles are unchanged.' })
  shadow.querySelector('#export')!.addEventListener('click', () => {
    const blob = new Blob([editor.value], { type: 'text/css;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'hermes-ui-lab-overrides.css'
    anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 2000)
    status.textContent = 'CSS export downloaded. Paste it into ui-lab/overrides.css to keep it in source.'
  })
  let picking = false
  shadow.querySelector('#inspect')!.addEventListener('click', () => {
    picking = true; panel.hidden = true
    status.textContent = 'Click an app element to add its selector.'
  })
  const selectorFor = (element: Element) => {
    if (element.id) return '#' + CSS.escape(element.id)
    for (const attr of ['data-slot', 'data-testid', 'aria-label']) {
      const value = element.getAttribute(attr)
      if (value) return `${element.tagName.toLowerCase()}[${attr}=${JSON.stringify(value)}]`
    }
    const classes = Array.from(element.classList).filter(c => !c.startsWith('hover:') && !c.startsWith('focus:')).slice(0, 4)
    return element.tagName.toLowerCase() + classes.map(c => '.' + CSS.escape(c)).join('')
  }
  document.addEventListener('pointermove', event => {
    if (!picking || event.composedPath().includes(host)) return
    const target = event.target
    if (!(target instanceof Element)) return
    const bounds = target.getBoundingClientRect()
    Object.assign(box.style, { left: bounds.left + 'px', top: bounds.top + 'px', width: bounds.width + 'px', height: bounds.height + 'px' })
    box.hidden = false
  }, true)
  document.addEventListener('click', event => {
    if (!picking || event.composedPath().includes(host) || !(event.target instanceof Element)) return
    event.preventDefault(); event.stopImmediatePropagation()
    picking = false; box.hidden = true
    const selector = selectorFor(event.target)
    editor.value += `\n${selector} {\n  /* Add your overrides here. */\n}\n`
    apply(); open(); editor.focus()
    status.textContent = `Picked ${selector}. This selector may match more than one element.`
  }, true)
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picking) { picking = false; box.hidden = true; open() }
    if (event.altKey && event.shiftKey && event.code === 'KeyC') { event.preventDefault(); if (panel.hidden) open(); else panel.hidden = true }
  })
}
