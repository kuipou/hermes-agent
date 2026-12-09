// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'

import { settingSearchTargets } from '@/app/settings/settings-manifest'
import { TRANSLATIONS } from '@/i18n'

import { isSharedPreferenceKey } from './keys'

const CLI_KEY = 'hermes.desktop.toolView.cli.v1'
const GROUPED_KEY = 'hermes.desktop.toolView.grouped.v1'

// No dependency on the new store: these assertions reach the unchanged base
// and fail for the missing preference registration/search behavior, not collection.
describe('native tool presentation setting registration', () => {
  it.each([CLI_KEY, GROUPED_KEY])('shares the explicit display choice %s with this machine', key => {
    expect(isSharedPreferenceKey(key)).toBe(true)
  })

  it.each([false, true])('exposes both searchable settings in portal=%s', portal => {
    const rows = settingSearchTargets(TRANSLATIONS.en, portal, 'en')
    expect(rows.find(row => row.id === 'appearance.cli-tool-rows')?.label).toBe('CLI-style tool rows')
    expect(rows.find(row => row.id === 'appearance.group-tool-calls')?.label).toBe('Group tool calls')
  })
})
