import { config, readFixture, readRpcFixture } from './fixtures'

const noop = () => {}
const unsubscribe = () => noop
const reads: string[] = []
const blocked: string[] = []
const unsupported: string[] = []
const events: Record<string, Set<(...args: any[]) => void>> = {}
const note = (list: string[], value: string) => { if (!list.includes(value)) list.push(value) }
const refuse = (name: string) => {
  note(blocked, name)
  return Promise.reject(new Error(`Disabled in UI lab: ${name}. No live backend is connected.`))
}
const subscribe = (name: string, cb: (...args: any[]) => void) => {
  const handlers = events[name] ??= new Set()
  handlers.add(cb)
  return () => { handlers.delete(cb) }
}
const emit = (name: string, payload: unknown) => { for (const cb of events[name] ?? []) cb(payload) }
const prefKey = 'hermes-ui-lab.preferences.v1'
let prefValues: Record<string, string> = {}
let revision = 0
try {
  const saved = JSON.parse(localStorage.getItem(prefKey) ?? '{}')
  prefValues = saved.values ?? saved
  revision = typeof saved.revision === 'number' ? saved.revision : 0
} catch {}
const snapshot = () => ({ exists: true, generation: 'isolated-ui-lab', revision, values: { ...prefValues } })
const connection = () => ({
  baseUrl: location.origin, wsUrl: `ws://${location.host}/api/ws?ui_lab=1`, token: '',
  mode: 'local', source: 'local', profile: 'default', connectionId: 'local',
  isFullscreen: false, isMaximized: false, isVisible: true, customWindowControls: false,
  nativeOverlayWidth: 0, windowButtonPosition: null,
  logs: ['UI LAB: in-memory fixtures. No process, inference endpoint or real gateway.']
})
const nativeSocket = window.WebSocket
const nativeFetch = window.fetch.bind(window)

/** Only Vite's local HMR socket is real; the gateway socket is in-memory. */
class FixtureWebSocket extends EventTarget {
  static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3
  CONNECTING = 0; OPEN = 1; CLOSING = 2; CLOSED = 3
  readyState = 0; bufferedAmount = 0; binaryType = 'blob'; extensions = ''; protocol = ''
  url: string
  onopen: ((event: Event) => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: ((event: Event) => void) | null = null
  onclose: ((event: CloseEvent) => void) | null = null
  constructor(rawUrl: string | URL, protocols?: string | string[]) {
    super()
    const url = new URL(String(rawUrl), location.href)
    this.url = url.href
    const isHmr = protocols === 'vite-hmr' || (Array.isArray(protocols) && protocols.includes('vite-hmr'))
    if (isHmr && url.hostname === location.hostname && url.port === location.port) return new nativeSocket(rawUrl, protocols) as any
    if (url.host !== location.host || url.pathname !== '/api/ws' || url.searchParams.get('ui_lab') !== '1') {
      note(blocked, `WebSocket: ${url.origin}${url.pathname}`)
      throw new Error('UI lab refuses non-fixture gateway connections')
    }
    setTimeout(() => {
      if (this.readyState !== 0) return
      this.readyState = 1
      const event = new Event('open'); this.dispatchEvent(event); this.onopen?.(event)
      // Match readyFrame() in the pinned native client's own dial fixture.
      setTimeout(() => this.receive({ jsonrpc: '2.0', method: 'event', params: { type: 'gateway.ready', payload: { session_authority: false } } }), 5)
    }, 10)
  }
  receive(payload: any) {
    if (this.readyState !== 1) return
    const event = new MessageEvent('message', { data: JSON.stringify(payload) })
    this.dispatchEvent(event); this.onmessage?.(event)
  }
  send(data: string) {
    const frame = JSON.parse(String(data))
    if (frame.id === undefined) return
    const method = String(frame.method ?? '')
    note(reads, `rpc:${method}`)
    let result: unknown
    let error: unknown
    try {
      result = readRpcFixture(method, frame.params ?? {})
    } catch (cause) {
      const mutation = /\.(create|configure|set|submit|send|exec|delete|remove|install|restart|update|repair|apply|start|activate)(\.|$)/.test(method)
      note(mutation ? blocked : unsupported, `rpc:${method}`)
      error = { code: mutation ? -32000 : -32601,
        message: mutation ? `Disabled in UI lab: ${method}; no operation was performed` : cause instanceof Error ? cause.message : String(cause) }
    }
    setTimeout(() => this.receive({ jsonrpc: '2.0', id: frame.id, ...(error ? { error } : { result }) }), 0)
  }
  close(code = 1000, reason = 'UI lab socket closed') {
    this.readyState = 3
    const event = new CloseEvent('close', { code, reason, wasClean: true })
    this.dispatchEvent(event); this.onclose?.(event)
  }
}

async function api(request: { path: string; method?: string; body?: any }) {
  const method = (request.method ?? 'GET').toUpperCase()
  const pathname = new URL(request.path, location.origin).pathname
  if (method !== 'GET') {
    // Appearance/config changes are sandboxed in this page's fixture only.
    if (pathname === '/api/config' && ['PUT', 'PATCH', 'POST'].includes(method)) {
      Object.assign(config, structuredClone(request.body ?? {}))
      return { ok: true, ui_lab_fixture_only: true }
    }
    return refuse(`${method} ${pathname}`)
  }
  note(reads, `${method} ${pathname}`)
  try { return readFixture(request.path) } catch (error) { note(unsupported, `${method} ${pathname}`); throw error }
}

const disabledNamespace = (label: string) => new Proxy({}, {
  get(_target, key) {
    if (key === 'then') return undefined
    if (String(key).startsWith('on')) return unsubscribe
    return (..._args: any[]) => refuse(`${label}.${String(key)}`)
  }
})
const settings = {
  getDefaultProjectDir: async () => ({ defaultLabel: 'Virtual UI lab', dir: null, resolvedCwd: '/virtual-ui-lab' }),
  pickDefaultProjectDir: async () => ({ canceled: true, dir: null }),
  setDefaultProjectDir: async () => ({ dir: null })
}
const bridge: Record<string, any> = {
  platform: 'win32', versions: {}, launchId: 'isolated-ui-lab',
  glassSupported: false, translucencySupported: false, localModelsEnabled: false,
  assumeFreshInstall: false, localSkin: null,
  api,
  getConnection: async () => connection(), getConnectionFor: async () => connection(),
  getGatewayWsUrl: async (conn?: any) => conn?.wsUrl ?? connection().wsUrl,
  getGatewayWsUrlFor: async () => connection().wsUrl,
  getOnBattery: async () => false,
  getConnectionConfig: async () => ({ mode: 'local', profile: null, envOverride: false,
    remoteAuthMode: 'token', remoteOauthConnected: false, remoteTokenSet: false,
    remoteTokenPreview: null, secureTokenStorage: false, remoteUrl: '' }),
  getActiveProfile: async () => ({ profile: 'default' }),
  getActiveProfileRoute: async () => ({ profile: 'default', connectionId: 'local' }),
  getWindowState: async () => connection(),
  getBootstrapState: async () => ({ active: false, manifest: null, stages: {}, error: null, log: [],
    startedAt: null, completedAt: null, setupChoice: null, unsupportedPlatform: null, bundled: false }),
  desktopPluginsRoot: async () => null,
  getAgentRoster: async () => ({ primaryConnectionId: 'local',
    agents: [{ connectionId: 'local', connectionKind: 'local', connectionLabel: 'UI lab (demo)', profile: 'default', handle: 'ui-lab', reachable: true }],
    sources: [{ connectionId: 'local', label: 'UI lab (demo)', kind: 'local', reachable: true }] }),
  getRemoteDisplayReason: async () => null,
  notifySupported: async () => false,
  setActiveConnectionRoute: async () => {},
  signalDeepLinkReady: async () => {},
  continueBootstrapLocal: () => refuse('continueBootstrapLocal'),
  repairBootstrap: () => refuse('repairBootstrap'),
  resetBootstrap: () => refuse('resetBootstrap'),
  getBootProgress: async () => ({ error: null, fakeMode: false, phase: 'ready', message: 'Isolated UI fixtures', progress: 100, retryable: false, running: false, timestamp: Date.now() }),
  getInstalledRuntime: async () => ({ available: false, installed: false }),
  listLocalProfiles: async () => [{ name: 'default', is_default: true }],
  getProfileRoutes: async () => [], getDesktopPluginProfileRoutes: async () => [],
  getConnectionRegistry: async () => ({ version: 2, primary: 'local', connections: [] }),
  getRecentLogs: async () => ({ path: '/virtual-ui-lab', lines: ['Demo only; no live runtime.'] }),
  reportRendererError: (report: any) => { note(unsupported, `renderer:${report?.message ?? 'error'}`); console.error('[UI lab renderer]', report) },
  getAppVersion: async () => 'UI lab (main source)',
  getVersion: async () => ({ appVersion: '0.0.0-ui-lab', backendVersion: '0.0.0-ui-lab', clientVersion: '0.0.0-ui-lab',
    electronVersion: 'not running — browser fixture', nodeVersion: 'not running in renderer', platform: 'browser',
    hermesRoot: '/virtual-ui-lab', bundleOutOfSync: false, channel: null, branch: 'main', source: 'local', hermesRuntime: { type: 'light' } }),
  getUpdateStatus: async () => ({ available: false, updateAvailable: false, checking: false }),
  getPluginHostState: async () => ({ plugins: [], status: 'idle' }),
  listDesktopPlugins: async () => [], listPlugins: async () => [],
  getPluginSettings: async () => ({}), getPluginStorage: async () => ({}),
  getDesktopStorage: async () => ({}),
  setActiveProfile: async () => ({ profile: 'default' }),
  setActiveProfileRoute: async () => ({ profile: 'default', connectionId: 'local' }),
  sanitizeWorkspaceCwd: async () => ({ cwd: '/virtual-ui-lab', sanitized: true }),
  settings,
  zoom: { get: async () => ({ level: 0, percent: 100 }), factor: () => 1, setPercent: noop, onChanged: unsubscribe },
  minimizeToTray: { get: async () => ({ enabled: false, available: false }), set: async () => ({ enabled: false, available: false }), onChanged: unsubscribe },
  uiPreferences: {
    snapshot: snapshot(), read: async () => snapshot(),
    write: async (payload: { seed?: boolean; values: Record<string, string | null> }) => {
      for (const [key, value] of Object.entries(payload.values)) {
        if (payload.seed && key in prefValues) continue
        if (value === null) delete prefValues[key]
        else if (typeof value === 'string') prefValues[key] = value
      }
      revision++; localStorage.setItem(prefKey, JSON.stringify({ revision, values: prefValues }))
      const next = snapshot(); emit('uiPreferences', next); return next
    },
    onChanged: (cb: any) => subscribe('uiPreferences', cb)
  },
  preparedSubmissions: { read: async () => '{}', update: async () => {}, compareAndSet: async () => ({ applied: false, current: null }) },
  setTitleBarTheme: noop, setNativeTheme: noop, setTranslucency: noop, setKeepAwake: noop,
  setDisableF12: noop, setF12ShortcutActive: noop, setPreviewShortcutActive: noop,
  setActiveWork: noop, setWindowTitle: noop, setProgressBar: noop, setSidebarState: noop,
  presence: undefined,
  sessionPresence: undefined,
  plugins: disabledNamespace('plugins'), update: disabledNamespace('update'),
  connections: { list: async () => ({ version: 2, primary: 'local', secureTokenStorage: false, connections: [] }), onChanged: unsubscribe,
    save: () => refuse('connections.save'), remove: () => refuse('connections.remove') },
  localModels: disabledNamespace('localModels'),
  terminal: disabledNamespace('terminal'), files: disabledNamespace('files'),
  freeTierChallenge: disabledNamespace('freeTierChallenge'), mcpOauth: disabledNamespace('mcpOauth'),
  openExternal: async () => { throw new Error('External navigation is disabled in UI lab') },
  openPreviewInBrowser: async () => { throw new Error('External navigation is disabled in UI lab') },
  fetchLinkTitle: async () => '', resolveFavicon: async () => '',
  revealLogs: async () => ({ ok: false, path: '', error: 'No live logs in UI lab' })
}

export function installLabBridge() {
  // Deliberately replace any page bridge before loading the real renderer.
  ;(window as any).hermesDesktop = new Proxy(bridge, {
    get(target, key) {
      if (key in target) return target[String(key)]
      if (key === 'then') return undefined
      if (String(key).startsWith('on')) return unsubscribe
      // An absent capability must stay absent; pretending every key is a
      // function makes native-only optional modules try to initialise.
      return undefined
    }
  }) as any
  window.WebSocket = FixtureWebSocket as any
  window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? String(input) : input.url, location.href)
    if (url.origin !== location.origin) { note(blocked, `fetch:${url.origin}${url.pathname}`); throw new Error('UI lab blocks off-origin requests') }
    if (url.pathname.startsWith('/api/')) {
      const result = await api({ path: url.pathname + url.search, method: init?.method ?? (input instanceof Request ? input.method : 'GET'), body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined })
      return Response.json(result)
    }
    return nativeFetch(input, init)
  }) as typeof fetch
  Object.defineProperty(window, '__HERMES_UI_LAB__', { value: { reads, blocked, unsupported, fixtureOnly: true, connection: connection() }, configurable: true })
  document.documentElement.dataset.uiLab = 'true'
}
