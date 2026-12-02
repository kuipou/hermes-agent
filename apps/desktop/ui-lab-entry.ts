import { installLabBridge } from '../../ui-lab/mock-desktop'
import { installLabEditor } from '../../ui-lab/editor'

installLabBridge()
const { bootRenderer } = await import('./src/lib/ui-preferences/boot')
try {
  await bootRenderer(() => import('./src/main'))
} catch (error) {
  const { showBootFailure } = await import('./src/lib/boot-failure')
  showBootFailure(error)
}
await import('../../ui-lab/overrides.css')
installLabEditor()
