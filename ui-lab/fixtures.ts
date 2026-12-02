/** Deliberately synthetic UI examples. No model, command or gateway is run. */
export const DEMO_SESSION = 'ui-lab-layout-demo'
const now = Math.floor(Date.now() / 1000)
export const model = {
  model: 'ui-lab-fixture', provider: 'custom', model_name: 'UI demo — no inference',
  context_length: 128000, context_window: 128000, max_tokens: 4096,
  base_url: '', api_key_set: false, reasoning: null
}
export const config: Record<string, any> = {
  model: { default: model.model, provider: model.provider },
  agent: { max_turns: 20 },
  display: { skin: 'default', tool_progress: 'all', compact: false },
  onboarding: { completed: true },
  setup_completed: true
}
export const profiles = {
  active: 'default', active_profile: 'default', default_profile: 'default',
  profiles: [{ name: 'default', display_name: 'UI lab demo', is_default: true, is_active: true,
    path: '/virtual-ui-lab/default', home: '/virtual-ui-lab/default', exists: true,
    model: model.model, provider: model.provider, description: 'Synthetic layout examples only' }]
}
export const sessions = [
  { id: DEMO_SESSION, session_id: DEMO_SESSION, title: 'Layout and tool-card example',
    source: 'desktop', profile: 'default', model: model.model, provider: model.provider,
    created_at: now - 900, updated_at: now - 60, last_active: now - 60,
    message_count: 4, num_messages: 4, pinned: true, archived: false, is_active: false,
    ended_at: null, input_tokens: 0, output_tokens: 0,
    preview: 'Demo content for spacing, typography and tool-card styling.' },
  { id: 'ui-lab-short-example', session_id: 'ui-lab-short-example', title: 'A shorter conversation',
    source: 'desktop', profile: 'default', model: model.model, provider: model.provider,
    created_at: now - 1200, updated_at: now - 120, last_active: now - 120,
    message_count: 2, num_messages: 2, pinned: false, archived: false, is_active: false,
    ended_at: null, input_tokens: 0, output_tokens: 0,
    preview: 'Another clearly labelled UI fixture.' }
]
export const messages = [
  { id: 1, role: 'user', content: 'This is a layout example. Show a heading, a list, and a tool card.', timestamp: now - 900 },
  { id: 2, role: 'assistant', content: '## A safe place to adjust the interface\n\nThis conversation is **demo data**, not an AI response.\n\n- Adjust typography, spacing and colours.\n- Open Settings to inspect the real layouts.\n- Edit the full source for structural changes.\n\nThe sample tool below did not execute anything.', timestamp: now - 895,
    tool_calls: [{ id: 'ui-lab-tool-1', type: 'function', function: { name: 'terminal', arguments: JSON.stringify({ command: 'UI example only — no command is executed' }) } }] },
  { id: 3, role: 'tool', name: 'terminal', tool_call_id: 'ui-lab-tool-1',
    content: 'SAMPLE OUTPUT\nThis is fixture text. No terminal or backend was called.\nUse this card to test width, wrapping and disclosure styling.', timestamp: now - 894 },
  { id: 4, role: 'assistant', content: '### Layout checklist\n\n| Area | What to inspect |\n| --- | --- |\n| Sidebar | Width, contrast, selected state |\n| Transcript | Reading width, line height, code blocks |\n| Composer | Borders, padding, focus state |\n\n```css\n/* Your editable overlay: ui-lab/overrides.css */\n:root {\n  /* Add your overrides here. */\n}\n```\n\nNo real account, messages, files or inference endpoint is connected to this playground.', timestamp: now - 890 }
]

const messagesFor = (sessionId: string) => sessionId === 'ui-lab-short-example'
  ? [messages[0], { ...messages[3], id: 2, content: 'A shorter, synthetic conversation for comparing compact layouts. No model was called.' }]
  : messages

export function readFixture(rawPath: string): any {
  const pathname = new URL(rawPath, location.origin).pathname.replace(/\/$/, '')
  if (pathname === '/api/status') return { status: 'ok', version: 'UI LAB — fixture', profile: 'default',
    gateway_shared_with: ['default'], model: model.model, provider: model.provider,
    hermes_home: '/virtual-ui-lab', onboarding_required: false, setup_required: false, uptime: 0 }
  if (pathname === '/api/profiles/active') return { active_profile: 'default', active: 'default', current: 'default', profile: 'default', name: 'default' }
  if (pathname === '/api/profiles') return structuredClone(profiles)
  if (pathname === '/api/config' || pathname === '/api/config/defaults') return structuredClone(config)
  if (pathname === '/api/config/schema') return { schema: {}, categories: [], fields: [] }
  if (pathname === '/api/config/env') return { variables: [], env_vars: [] }
  if (pathname === '/api/model/info') return { ...model }
  if (pathname === '/api/model/options') return { providers: [], models: [], current: model, options: [] }
  if (pathname === '/api/model/auxiliary') return { auxiliary: {}, models: {} }
  if (pathname === '/api/model/moa') return { enabled: false, models: [] }
  if (pathname === '/api/profiles/sessions/sidebar') return {
    recents: { sessions: structuredClone(sessions), profiles_truncated: {} },
    cron: { sessions: [], profiles_truncated: {} }, messaging: { sessions: [], profiles_truncated: {} }, errors: []
  }
  if (pathname === '/api/tools/terminal/backends') return { backends: [], selected: null, available: false }
  if (pathname === '/api/profiles/sessions' || pathname === '/api/sessions' || pathname === '/api/sessions/all' || pathname === '/api/sessions/unified') return {
    sessions: structuredClone(sessions), total: sessions.length, has_more: false, offset: 0, limit: 40
  }
  if (/^\/api\/sessions\/[^/]+\/messages$/.test(pathname)) {
    const sessionId = decodeURIComponent(pathname.split('/')[3])
    const page = messagesFor(sessionId)
    return { session_id: sessionId, profile: 'default',
      messages: structuredClone(page), total: page.length, has_more: false, offset: 0, limit: 100, order: 'latest',
      pagination: { limit: 100, offset: 0, returned: page.length, order: 'latest' }
    }
  }
  if (/^\/api\/sessions\/[^/]+$/.test(pathname)) return structuredClone(sessions.find(s => pathname.endsWith(s.id)) ?? sessions[0])
  if (pathname === '/api/cron/jobs') return []
  if (pathname === '/api/cron/status') return { running: false, enabled: false, jobs: 0 }
  if (pathname === '/api/skills' || pathname === '/api/skills/list') return { skills: [], categories: [] }
  if (pathname === '/api/tools' || pathname === '/api/toolsets') return { tools: [], toolsets: [], enabled: [] }
  if (pathname === '/api/plugins') return { plugins: [] }
  if (pathname === '/api/auth/providers' || pathname === '/api/auth/status') return { providers: [], connected: false }
  if (pathname === '/api/analytics/usage') return { days: [], models: [], totals: {}, summary: {}, total_tokens: 0, total_cost: 0 }
  if (pathname === '/api/audio/voice-live/status') return { enabled: false, connected: false, running: false, status: 'disabled' }
  if (pathname === '/api/onboarding/status') return { required: false, due: false, completed: true }
  if (pathname === '/api/tools/toolsets') return { toolsets: [], tools: [], enabled: [] }
  if (pathname === '/api/messaging/platforms') return { platforms: [] }
  if (pathname === '/api/messaging/status') return { platforms: [], connected: false }
  if (pathname === '/api/mcp/servers') return { servers: [] }
  if (pathname === '/api/agents') return { agents: [] }
  if (pathname === '/api/config/custom-endpoints') return { endpoints: [] }
  if (pathname.endsWith('/soul')) return { content: '# UI lab\nThis is synthetic layout data.' }
  throw new Error(`UI lab has no read fixture for ${pathname}. No request was sent to a backend.`)
}

/** Explicit, nonexecuting legacy-wire read fixtures for this pinned renderer.
 * They do not implement canonical session authority or real model readiness.
 */
export function readRpcFixture(method: string, params: Record<string, any> = {}): any {
  switch (method) {
    case 'ping': case 'gateway.ping': return { pong: true }
    case 'client.capabilities': return { capabilities: {} }
    case 'model.info': return { ...model }
    case 'model.options': return { providers: [], models: [], current: model, options: [] }
    case 'config.get': return structuredClone(config)
    case 'profiles.list': return { ...structuredClone(profiles), bot_mode_protocol: false, install_id: 'ui-lab-fixture' }
    case 'free_tier.status': return { has_guest: false, enabled: false, available: false,
      notice_pending: false, model: '', label: 'UI lab — no account' }
    case 'profiles.describe': return { name: 'default', description: 'Synthetic UI lab agent',
      soul: '# UI lab\nNo real agent or backend is connected.', model: { default: model.model, provider: model.provider },
      skills: [], toolsets: [], toolsets_pinned: false, mcp_servers: [] }
    case 'onboarding.state': return { run: false, eligible: false }
    case 'setup.status': return { provider_configured: true, ready: true, free_tier_account: false,
      free_tier_route: false, other_providers: true, inference_provider: 'custom', profile: 'default', ok: true }
    case 'setup.runtime_check': return { ok: true, model: model.model, provider: model.provider,
      source: 'ui-lab-fixture-only', profile: 'default', free_tier_route: false }
    case 'session.active_list': return { sessions: [] }
    case 'session.list': return { sessions: structuredClone(sessions), total: sessions.length }
    case 'session.resume': case 'session.load': return {
      session_id: params.session_id ?? DEMO_SESSION, stored_session_id: params.session_id ?? DEMO_SESSION,
      messages: structuredClone(messagesFor(params.session_id ?? DEMO_SESSION)), message_count: messagesFor(params.session_id ?? DEMO_SESSION).length, profile: 'default',
      info: { model: model.model, provider: model.provider, cwd: '/virtual-ui-lab', title: sessions[0].title },
      model: model.model, provider: model.provider, cwd: '/virtual-ui-lab', hydrating: false,
      inflight: null, queued: null, pending_approval: null, pending_clarify: null
    }
    case 'session.events.since': return { events: [], truncated: false, latest_seq: 0 }
    case 'display.status': return { profile: 'default', profile_key: 'default', supported: false,
      installed: false, missing: [], running: false, geometry: '',
      lease: { holder: 'agent', viewer_id: null, since: 0, epoch: 0 }, blocker: 'UI lab has no remote display' }
    case 'inbox.list': return { items: [], entries: [], notifications: [], unread_count: 0, total: 0, has_more: false }
    case 'pet.info': return { enabled: false }
    case 'wake.status': return { listening: false, owned_by_caller: false, phrase: '', provider: '',
      configured_surface: 'desktop', input_device: null, available: false, hint: 'Disabled in UI lab',
      enabled: false, audio_silent: true, capture: '', local_input_available: false, sample_rate: 0, frame_length: 0 }
    case 'mcp.servers.status': return { servers: [], checked_at: 0 }
    case 'groups.list': return { rooms: [], next_offset: null }
    case 'projects.list': return { projects: [], active_id: null }
    case 'projects.tree': return { projects: [], active_id: null, scoped_session_ids: [] }
    case 'commands.catalog': return { pairs: [], sub: {}, canon: {}, commands: {}, categories: [], skills: {}, skill_count: 0 }
    case 'i18n.languages': return { languages: [{ id: 'en', endonym: 'English', rtl: false, source: 'bundled', surfaces: ['desktop'] }] }
    case 'i18n.catalog': return { lang: 'en', messages: {} }
    case 'shared_metrics.status': return { enabled: false, send: false, decided: true }
    case 'subagent.roster': return { sessions: [] }
    default: throw new Error(`UI lab fixture does not implement ${method}; no operation was performed`)
  }
}
