// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const CLI_KEY = 'hermes.desktop.toolView.cli.v1'
const GROUPED_KEY = 'hermes.desktop.toolView.grouped.v1'
const PROVISIONAL_KEY = 'hermes:ui-preferences:provisional'

const provisional = () => JSON.parse(window.localStorage.getItem(PROVISIONAL_KEY) ?? '[]') as string[]

/** Re-evaluate the store against storage; this is not a fresh OS/browser process. */
async function boot() {
  vi.resetModules()

  return import('./tool-presentation')
}

const choices = (prefs: Awaited<ReturnType<typeof boot>>) => [prefs.$cliToolRows.get(), prefs.$groupToolCalls.get()]

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
  vi.resetModules()
})

describe('tool presentation preferences', () => {
  it('keeps today’s transcript by default: native rows, grouped runs', async () => {
    expect(choices(await boot())).toEqual([false, true])
  })

  it('remembers each choice across reloads without moving the other one', async () => {
    let prefs = await boot()
    prefs.setCliToolRows(true)

    prefs = await boot()
    expect(choices(prefs)).toEqual([true, true])
    prefs.setGroupToolCalls(false)

    prefs = await boot()
    expect(choices(prefs)).toEqual([true, false])
    prefs.setCliToolRows(false)
    prefs.setGroupToolCalls(true)

    expect(choices(await boot())).toEqual([false, true])
  })

  it('never publishes first-run defaults over another client’s explicit choice', async () => {
    await boot()

    expect(window.localStorage.getItem(CLI_KEY)).toBeNull()
    expect(window.localStorage.getItem(GROUPED_KEY)).toBeNull()
    expect(provisional()).not.toContain(CLI_KEY)
    expect(provisional()).not.toContain(GROUPED_KEY)
  })

  it('makes an explicit choice the user’s own, even when it equals the default', async () => {
    const prefs = await boot()

    prefs.setCliToolRows(true)
    prefs.setGroupToolCalls(true)

    expect(window.localStorage.getItem(CLI_KEY)).toBe('true')
    expect(window.localStorage.getItem(GROUPED_KEY)).toBe('true')
    expect(provisional()).not.toContain(CLI_KEY)
    expect(provisional()).not.toContain(GROUPED_KEY)
  })

  it('reads a stored default nobody picked as the current default, and a real choice as chosen', async () => {
    window.localStorage.setItem(GROUPED_KEY, 'false')
    window.localStorage.setItem(PROVISIONAL_KEY, JSON.stringify([GROUPED_KEY]))
    expect((await boot()).$groupToolCalls.get()).toBe(true)

    window.localStorage.setItem(GROUPED_KEY, 'false')
    window.localStorage.setItem(PROVISIONAL_KEY, '[]')
    expect((await boot()).$groupToolCalls.get()).toBe(false)
  })

  it('retains explicit default choices as non-provisional after re-evaluation', async () => {
    const prefs = await boot()
    prefs.setCliToolRows(false)
    prefs.setGroupToolCalls(true)

    expect(choices(await boot())).toEqual([false, true])
    expect(provisional()).not.toContain(CLI_KEY)
    expect(provisional()).not.toContain(GROUPED_KEY)
  })

  it('uses native defaults for invalid saved values or unavailable reads', async () => {
    window.localStorage.setItem(CLI_KEY, 'not-a-boolean')
    window.localStorage.setItem(GROUPED_KEY, 'not-a-boolean')
    expect(choices(await boot())).toEqual([false, true])

    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(choices(await boot())).toEqual([false, true])
  })

  it('adopts peer changes and removals without echoing a write, ignoring stale event values', async () => {
    const prefs = await boot()
    window.localStorage.setItem(CLI_KEY, 'true')
    window.localStorage.setItem(GROUPED_KEY, 'false')
    const writes = vi.spyOn(window.localStorage, 'setItem')

    window.dispatchEvent(new StorageEvent('storage', { key: CLI_KEY, newValue: 'false' }))
    window.dispatchEvent(new StorageEvent('storage', { key: GROUPED_KEY, newValue: 'true' }))
    expect(choices(prefs)).toEqual([true, false])

    window.localStorage.removeItem(CLI_KEY)
    window.localStorage.removeItem(GROUPED_KEY)
    window.dispatchEvent(new StorageEvent('storage', { key: CLI_KEY, newValue: null }))
    window.dispatchEvent(new StorageEvent('storage', { key: GROUPED_KEY, newValue: null }))
    expect(choices(prefs)).toEqual([false, true])
    expect(writes).not.toHaveBeenCalled()
  })

  it('is not a mode preset: switching Simple and Advanced leaves both choices alone', async () => {
    const prefs = await boot()
    const { setInterfaceMode } = await import('@/store/interface-mode')

    prefs.setCliToolRows(true)
    prefs.setGroupToolCalls(false)

    setInterfaceMode('simple')
    expect(choices(prefs)).toEqual([true, false])

    setInterfaceMode('advanced')
    expect(choices(prefs)).toEqual([true, false])
  })

  it('does not change product/technical output detail when either presentation choice changes', async () => {
    const prefs = await boot()
    const { $toolViewMode, setToolViewMode } = await import('@/store/tool-view')
    const { setInterfaceMode } = await import('@/store/interface-mode')
    setInterfaceMode('advanced')
    setToolViewMode('technical')

    prefs.setCliToolRows(true)
    prefs.setGroupToolCalls(false)
    expect($toolViewMode.get()).toBe('technical')

    setToolViewMode('product')
    expect(choices(prefs)).toEqual([true, false])
  })

  it('keeps an unsaved choice for this session, but re-evaluation restores the stored value', async () => {
    const prefs = await boot()

    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })

    expect(() => prefs.setCliToolRows(true)).not.toThrow()
    expect(prefs.$cliToolRows.get()).toBe(true)

    vi.restoreAllMocks()
    expect((await boot()).$cliToolRows.get()).toBe(false)
  })
})
