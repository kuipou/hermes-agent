import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TRANSLATIONS } from '@/i18n'
import { $shellChoice } from '@/store/shell-variant'
import { $cliToolRows, $groupToolCalls, setCliToolRows, setGroupToolCalls } from '@/store/tool-presentation'
import { ThemeProvider } from '@/themes/context'

import { AppearanceSettings } from './appearance-settings'
import { SETTING_IDS, settingDefinition, settingElementId, settingSearchTargets } from './settings-manifest'

const copy = TRANSLATIONS.en.settings.appearance
const initialChoice = $shellChoice.get()

function renderPage(subpage: string) {
  return render(
    <MemoryRouter initialEntries={['/settings?tab=config:appearance']}>
      <QueryClientProvider client={new QueryClient()}>
        <ThemeProvider>
          <AppearanceSettings subpage={subpage} />
        </ThemeProvider>
      </QueryClientProvider>
    </MemoryRouter>
  )
}

const cliSwitch = () => screen.getByRole('switch', { name: copy.cliToolRowsTitle })
const groupSwitch = () => screen.getByRole('switch', { name: copy.groupToolCallsTitle })

beforeEach(() => {
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  setCliToolRows(false)
  setGroupToolCalls(true)
})

afterEach(() => {
  cleanup()
  $shellChoice.set(initialChoice)
  setCliToolRows(false)
  setGroupToolCalls(true)
})

describe.each([
  ['the redesign', true],
  ['classic', false]
] as const)('%s Chat display', (_name, portal) => {
  beforeEach(() => {
    $shellChoice.set(portal)
  })

  it('offers both tool presentation switches, set to today’s transcript', () => {
    renderPage('chat-display')

    expect(cliSwitch().getAttribute('aria-checked')).toBe('false')
    expect(groupSwitch().getAttribute('aria-checked')).toBe('true')
  })

  it('drives each store from its own switch', () => {
    renderPage('chat-display')

    fireEvent.click(cliSwitch())
    expect([$cliToolRows.get(), $groupToolCalls.get()]).toEqual([true, true])

    fireEvent.click(groupSwitch())
    expect([$cliToolRows.get(), $groupToolCalls.get()]).toEqual([true, false])

    fireEvent.click(cliSwitch())
    expect([$cliToolRows.get(), $groupToolCalls.get()]).toEqual([false, false])
  })

  it('anchors each deep link on the row that draws it and routes it to this page', () => {
    renderPage('chat-display')

    for (const id of [SETTING_IDS.appearance.cliToolRows, SETTING_IDS.appearance.groupToolCalls]) {
      expect(window.document.getElementById(settingElementId(id)), id).not.toBeNull()
      expect(settingDefinition('config:appearance', id)?.subpage, id).toBe('chat-display')
    }
  })

  it('finds both rows in search under the words the page prints', () => {
    const targets = settingSearchTargets(TRANSLATIONS.en, portal, 'en')

    expect(targets.find(target => target.id === SETTING_IDS.appearance.cliToolRows)?.label).toBe(copy.cliToolRowsTitle)
    expect(targets.find(target => target.id === SETTING_IDS.appearance.groupToolCalls)?.label).toBe(
      copy.groupToolCallsTitle
    )
  })
})

describe('the redesign’s Advanced disclosure', () => {
  it('lists both switches beside Tool calls, on the same stores', () => {
    $shellChoice.set(true)
    const { container } = renderPage('general')

    fireEvent.click(container.querySelector('details summary')!)

    fireEvent.click(cliSwitch())
    fireEvent.click(groupSwitch())

    expect([$cliToolRows.get(), $groupToolCalls.get()]).toEqual([true, false])
  })
})
