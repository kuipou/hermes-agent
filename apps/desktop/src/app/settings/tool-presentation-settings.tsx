import { useStore } from '@nanostores/react'

import { useI18n } from '@/i18n'
import { $cliToolRows, $groupToolCalls, setCliToolRows, setGroupToolCalls } from '@/store/tool-presentation'

import { ToggleRow } from './primitives'
import { SETTING_IDS, settingElementId } from './settings-manifest'

/** One set of controls for classic pages and the redesign's Advanced section. */
export function ToolPresentationSettings() {
  const { t } = useI18n()
  const copy = t.settings.appearance
  const cli = useStore($cliToolRows)
  const grouped = useStore($groupToolCalls)

  return (
    <>
      <ToggleRow
        checked={cli}
        description={copy.cliToolRowsDesc}
        id={settingElementId(SETTING_IDS.appearance.cliToolRows)}
        label={copy.cliToolRowsTitle}
        onChange={setCliToolRows}
      />
      <ToggleRow
        checked={grouped}
        description={copy.groupToolCallsDesc}
        id={settingElementId(SETTING_IDS.appearance.groupToolCalls)}
        label={copy.groupToolCallsTitle}
        onChange={setGroupToolCalls}
      />
    </>
  )
}
