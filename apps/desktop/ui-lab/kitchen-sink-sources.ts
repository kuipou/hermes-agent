import { tokenFamilies } from '@/lib/design-tokens'
import { GALLERY, NOT_SHOWN } from '@/app/redesign/design-system/registry'
import { TOKEN_SOURCES } from '@/app/redesign/design-system/sources'

export const FAMILIES = tokenFamilies(TOKEN_SOURCES)
export const EXAMPLE_COUNT = GALLERY.reduce((count, entry) => count + entry.examples.length, 0)
export const TOKEN_COUNT = FAMILIES.reduce((count, family) => count + family.tokens.length, 0)

const styles = import.meta.glob<string>(['../src/**/*.css', './*.css', '../../../ui-lab/*.css'], { eager: true, import: 'default', query: '?raw' })
const components = import.meta.glob<string>([
  '../src/components/ui/*.{ts,tsx}', '../src/app/redesign/page-header.tsx',
  '../src/app/redesign/status-label.tsx', '../src/app/settings/settings-card.tsx'
], { import: 'default', query: '?raw' })

const sourcePath = (path: string) => path.replace('../src/', 'apps/desktop/src/')
  .replace('../../../ui-lab/', 'ui-lab/').replace(/^\.\//, 'apps/desktop/ui-lab/')

export interface SourceFile {
  path: string
  kind: 'css' | 'component'
  read: () => Promise<string>
  text?: string
}

export const SOURCE_FILES: readonly SourceFile[] = [
  ...Object.entries(styles).map(([path, text]) => ({
    path: sourcePath(path),
    kind: 'css' as const,
    read: async () => text,
    text
  })),
  ...Object.entries(components)
    .filter(([path]) => !/\.(test|spec)\./.test(path))
    .map(([path, read]) => ({ path: sourcePath(path), kind: 'component' as const, read }))
].sort((a, b) => a.path.localeCompare(b.path))

const covered = new Set(GALLERY.flatMap(entry => [entry.source, ...(entry.covers ?? [])]))

export const COVERAGE = SOURCE_FILES.filter(file => file.kind === 'component' && file.path.startsWith('apps/desktop/src/components/ui/')).map(file => {
  const relative = file.path.replace('apps/desktop/src/', '')
  const stem = relative.replace(/^.*\//, '').replace(/\.(tsx|ts)$/, '')
  return {
    ...file,
    shown: covered.has(relative),
    reason: covered.has(relative) ? 'Rendered by the real native gallery, directly or as part of a shared example.' :
      NOT_SHOWN[stem] ?? 'No standalone specimen is registered for this source file.'
  }
})

export const CSS_COUNT = SOURCE_FILES.filter(file => file.kind === 'css').length
