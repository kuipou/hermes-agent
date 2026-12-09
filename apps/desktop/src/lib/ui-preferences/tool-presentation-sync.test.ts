// @vitest-environment jsdom
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import {
  parseUiPreferencesWrite,
  readUiPreferences,
  type UiPreferencesSnapshot,
  writeUiPreferences
} from '../../../electron/ui-preferences'

import type { UiPreferencesBridge } from './sync'

const CLI_KEY = 'hermes.desktop.toolView.cli.v1'
const GROUPED_KEY = 'hermes.desktop.toolView.grouped.v1'
const dirs: string[] = []
const stops: Array<() => void> = []
const tick = () => new Promise(resolve => setTimeout(resolve, 450))

beforeEach(() => {
  window.localStorage.clear()
  vi.resetModules()
})

afterEach(() => {
  stops.splice(0).forEach(stop => stop())
  dirs.splice(0).forEach(dir => fs.rmSync(dir, { recursive: true, force: true }))
  vi.restoreAllMocks()
  window.localStorage.clear()
  vi.resetModules()
})

async function boot(failWrites = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-presentation-sync-'))
  dirs.push(dir)
  const file = path.join(dir, 'ui-preferences.json')
  let changed: ((snapshot: UiPreferencesSnapshot) => void) | undefined
  const write = vi.fn<UiPreferencesBridge['write']>(async payload => {
    if (failWrites) {
      throw new Error('fixture preference writer unavailable')
    }

    return writeUiPreferences(file, parseUiPreferencesWrite(payload))
  })
  const bridge: UiPreferencesBridge = {
    read: async () => readUiPreferences(file),
    write,
    onChanged: callback => {
      changed = callback

      return () => {
        changed = undefined
      }
    }
  }
  const sync = await import('./sync')
  sync.captureOwnPreferences()
  sync.hydrateFromSnapshot(readUiPreferences(file))
  const prefs = await import('@/store/tool-presentation')
  stops.push(sync.startUiPreferencesSync(bridge))

  return { prefs, file, write, push: () => changed?.(readUiPreferences(file)) }
}

it('never seeds unchosen defaults, writes both explicit choices, and adopts a peer without echo', async () => {
  const { prefs, file, write, push } = await boot()
  await tick()
  expect(readUiPreferences(file).values[CLI_KEY]).toBeUndefined()
  expect(readUiPreferences(file).values[GROUPED_KEY]).toBeUndefined()

  prefs.setCliToolRows(true)
  prefs.setGroupToolCalls(false)
  await vi.waitFor(() => {
    expect(readUiPreferences(file).values[CLI_KEY]).toBe('true')
    expect(readUiPreferences(file).values[GROUPED_KEY]).toBe('false')
  })

  const calls = write.mock.calls.length
  await writeUiPreferences(file, parseUiPreferencesWrite({ values: { [CLI_KEY]: 'false', [GROUPED_KEY]: 'true' } }))
  push()
  expect([prefs.$cliToolRows.get(), prefs.$groupToolCalls.get()]).toEqual([false, true])
  await tick()
  expect(write).toHaveBeenCalledTimes(calls)
})

it('does not mistake a failed machine sync for a durable saved choice', async () => {
  const { prefs, file, write } = await boot(true)
  prefs.setCliToolRows(true)
  prefs.setGroupToolCalls(false)
  await vi.waitFor(() => expect(write).toHaveBeenCalled())

  expect([prefs.$cliToolRows.get(), prefs.$groupToolCalls.get()]).toEqual([true, false])
  expect(readUiPreferences(file).values[CLI_KEY]).toBeUndefined()
  expect(readUiPreferences(file).values[GROUPED_KEY]).toBeUndefined()
})
