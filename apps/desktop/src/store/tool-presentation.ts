import type { WritableAtom } from 'nanostores'

import { Codecs, persistentAtom } from '@/lib/persisted'
import { persistBoolean, provisionalPreferenceKeys } from '@/lib/storage'

const CLI_TOOL_ROWS_KEY = 'hermes.desktop.toolView.cli.v1'
const GROUP_TOOL_CALLS_KEY = 'hermes.desktop.toolView.grouped.v1'

// These are machine-level appearance choices, not Simple/Advanced presets or
// product/technical output detail. Loading never publishes an unchosen default.
function presentationPreference(key: string, fallback: boolean) {
  return persistentAtom(key, fallback, {
    decode: raw =>
      provisionalPreferenceKeys().has(key) || (raw !== 'true' && raw !== 'false') ? fallback : Codecs.bool.decode(raw),
    encode: Codecs.bool.encode
  })
}

export const $cliToolRows = presentationPreference(CLI_TOOL_ROWS_KEY, false)
export const $groupToolCalls = presentationPreference(GROUP_TOOL_CALLS_KEY, true)

function choose(store: WritableAtom<boolean>, key: string, value: boolean) {
  // Nanostores emits only changes. An explicit choice of the current/default
  // value must still clear a provisional marker and become the user's choice.
  if (store.get() === value) {
    persistBoolean(key, value)
  } else {
    store.set(value)
  }
}

export function setCliToolRows(value: boolean) {
  choose($cliToolRows, CLI_TOOL_ROWS_KEY, value)
}

export function setGroupToolCalls(value: boolean) {
  choose($groupToolCalls, GROUP_TOOL_CALLS_KEY, value)
}
