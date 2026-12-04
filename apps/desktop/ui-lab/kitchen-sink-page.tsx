import { useEffect, useMemo, useState } from 'react'

import { ContentSystemSection } from '@/app/redesign/design-system/content-system'
import { designSystemCopy } from '@/app/redesign/design-system/design-system-copy'
import { PreviewControls } from '@/app/redesign/design-system/preview-controls'
import { GALLERY, GALLERY_GROUPS, type GalleryEntry, type GalleryGroup } from '@/app/redesign/design-system/registry'
import { familyName, TokensSection } from '@/app/redesign/design-system/tokens-section'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Input } from '@/components/ui/input'

import { COVERAGE, CSS_COUNT, EXAMPLE_COUNT, FAMILIES, SOURCE_FILES, TOKEN_COUNT, type SourceFile } from './kitchen-sink-sources'

const copy = designSystemCopy('en')
const SECTIONS = [
  { id: 'components', title: 'Components', description: 'Real shared primitives, with their native variants and states.' },
  { id: 'tokens', title: 'Design tokens', description: 'Colour, typography, spacing, shape, motion and layers, read directly from the CSS.' },
  { id: 'content', title: 'Content & layout', description: 'Native sections, settings rows, notices and usage patterns in context.' },
  { id: 'sources', title: 'CSS & source', description: 'Browse every renderer stylesheet and the shared UI source files without leaving the page.' },
  { id: 'coverage', title: 'Coverage', description: 'What is previewed live and what needs a real application context.' }
] as const

type Section = (typeof SECTIONS)[number]['id']
type GroupFilter = GalleryGroup | 'all'

interface ComponentCardProps {
  entry: GalleryEntry
  openSource: (path: string) => void
}

function ComponentCard({ entry, openSource }: ComponentCardProps) {
  return (
    <article aria-label={entry.title} className="ds-entry sink-component" data-entry={entry.source}>
      <header className="ds-entry-head">
        <div className="sink-card-heading"><h3>{entry.title}</h3><span className="sink-tag">{entry.examples.length} examples</span></div>
        <button className="sink-source-link" onClick={() => openSource('apps/desktop/src/' + entry.source)} type="button">
          <code>src/{entry.source}</code><span aria-hidden> ↗</span>
        </button>
        <p className="ds-about">{entry.use}</p>
        {entry.covers?.length ? <p className="sink-small">Also uses: {entry.covers.join(', ')}</p> : null}
      </header>
      <div className="ds-examples" data-dense={entry.dense ? '' : undefined}>
        {entry.examples.map(example => {
          const Specimen = example.render
          return (
            <figure className="ds-example" key={example.label}>
              <div className="ds-example-stage"><Specimen /></div>
              <figcaption>{example.label}</figcaption>
            </figure>
          )
        })}
      </div>
    </article>
  )
}

interface SourceBrowserProps {
  query: string
  selected: string
  onSelect: (path: string) => void
}

function SourceBrowser({ query, selected, onSelect }: SourceBrowserProps) {
  const [kind, setKind] = useState<'all' | SourceFile['kind']>('all')
  const [contents, setContents] = useState({ path: '', text: '', error: '' })
  const needle = query.trim().toLowerCase()
  const files = SOURCE_FILES.filter(file =>
    (kind === 'all' || file.kind === kind) &&
    (!needle || file.path.toLowerCase().includes(needle) || file.text?.toLowerCase().includes(needle)))
  const file = files.find(candidate => candidate.path === selected) ?? files[0]

  useEffect(() => {
    let current = true
    if (!file) return
    setContents({ path: file.path, text: '', error: '' })
    void file.read().then(text => {
      if (current) setContents({ path: file.path, text, error: '' })
    }).catch(error => {
      if (current) setContents({ path: file.path, text: '', error: String(error) })
    })
    return () => { current = false }
  }, [file])

  return (
    <section aria-label="Source browser" className="sink-source-browser">
      <div className="sink-file-sidebar">
        <div aria-label="Source file types" className="sink-filter-row">
          {(['all', 'css', 'component'] as const).map(value => (
            <Button aria-pressed={kind === value} key={value} onClick={() => { setKind(value); onSelect('') }} size="xs" variant={kind === value ? 'secondary' : 'ghost'}>
              {value === 'all' ? 'All files' : value === 'css' ? 'Stylesheets' : 'UI source'}
            </Button>
          ))}
        </div>
        <p className="sink-small">{files.length} matching files · CSS search includes file contents</p>
        <div aria-label="Source files" className="sink-file-list">
          {files.map(item => (
            <button aria-current={item.path === file?.path ? 'true' : undefined} className="sink-file" key={item.path} onClick={() => onSelect(item.path)} type="button">
              <span className="sink-file-kind">{item.kind === 'css' ? 'CSS' : item.path.endsWith('.tsx') ? 'TSX' : 'TS'}</span>
              <span>{item.path.replace('apps/desktop/src/', '')}</span>
            </button>
          ))}
          {!files.length && <p className="sink-empty">No matching source files.</p>}
        </div>
      </div>
      <div className="sink-code-pane">
        {file ? <>
          <header className="sink-code-head">
            <code data-testid="sink-source-path">{file.path}</code>
            <div className="sink-filter-row">
              <CopyButton appearance="inline" label="Copy source path" text={file.path}>Copy path</CopyButton>
              <CopyButton appearance="inline" label="Copy source contents" text={contents.text}>Copy source</CopyButton>
            </div>
          </header>
          <p className="sink-code-note">Read-only checkout source. Edit this file in your editor to change it; use UI LAB / CSS for live overrides.</p>
          <pre aria-label="Source contents" className="sink-source-code" data-testid="sink-source-code"><code>{contents.path === file.path ? contents.error || contents.text || 'Loading source…' : 'Loading source…'}</code></pre>
        </> : <p className="sink-empty">Select a source file.</p>}
      </div>
    </section>
  )
}

export function KitchenSinkPage() {
  const [section, setSection] = useState<Section>('components')
  const [group, setGroup] = useState<GroupFilter>('all')
  const [family, setFamily] = useState('all')
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('')
  const [cssRevision, setCssRevision] = useState(0)
  const needle = query.trim().toLowerCase()
  const current = SECTIONS.find(candidate => candidate.id === section)!

  useEffect(() => {
    const update = () => setCssRevision(revision => revision + 1)
    window.addEventListener('hermes-ui-lab:css-applied', update)
    import.meta.hot?.on('vite:afterUpdate', update)
    return () => {
      window.removeEventListener('hermes-ui-lab:css-applied', update)
      import.meta.hot?.off('vite:afterUpdate', update)
    }
  }, [])

  const entries = useMemo(() => GALLERY.filter(entry =>
    (group === 'all' || entry.group === group) &&
    (!needle || [entry.title, entry.source, entry.use, ...entry.examples.map(example => example.label)].some(text => text.toLowerCase().includes(needle)))), [group, needle])
  const families = FAMILIES.filter(item => family === 'all' || item.file === family).map(item => ({
    ...item,
    tokens: item.tokens.filter(token => !needle || [token.name, token.note ?? '', ...Object.values(token.values)].join(' ').toLowerCase().includes(needle))
  })).filter(item => item.tokens.length)
  const coverage = COVERAGE.filter(file => !needle || `${file.path} ${file.reason}`.toLowerCase().includes(needle))

  function navigate(next: Section) {
    setSection(next)
    setQuery('')
    document.getElementById('sink-stage')?.scrollTo({ top: 0 })
  }

  function openSource(path: string) {
    setSource(path)
    navigate('sources')
  }

  return (
    <div className="sink-workbench" data-testid="kitchen-sink">
      <aside className="sink-sidebar">
        <a className="sink-brand" href="/">HERMES <span>UI LAB</span></a>
        <p className="sink-eyebrow">Design workbench</p>
        <nav aria-label="Kitchen sink sections" className="sink-nav">
          {SECTIONS.map(item => <button aria-current={section === item.id ? 'page' : undefined} data-testid={'sink-nav-' + item.id} key={item.id} onClick={() => navigate(item.id)} type="button">
            {item.title}<span>{item.id === 'components' ? GALLERY.length : item.id === 'tokens' ? TOKEN_COUNT : item.id === 'sources' ? SOURCE_FILES.length : item.id === 'coverage' ? COVERAGE.length : '↗'}</span>
          </button>)}
        </nav>
        {section === 'components' && <div className="sink-subnav" aria-label="Component groups">
          <p className="sink-eyebrow">Component families</p>
          <button aria-pressed={group === 'all'} onClick={() => setGroup('all')} type="button">All components <span>{GALLERY.length}</span></button>
          {GALLERY_GROUPS.map(value => <button aria-pressed={group === value} data-group={value} key={value} onClick={() => { setGroup(value); setQuery('') }} type="button">{copy.groups[value]}<span>{GALLERY.filter(entry => entry.group === value).length}</span></button>)}
        </div>}
        {section === 'tokens' && <div className="sink-subnav" aria-label="Token families">
          <p className="sink-eyebrow">Token families</p>
          <button aria-pressed={family === 'all'} onClick={() => setFamily('all')} type="button">All tokens</button>
          {FAMILIES.map(item => <button aria-pressed={family === item.file} data-family={item.file} key={item.file} onClick={() => { setFamily(item.file); setQuery('') }} type="button">{familyName(copy, item.file)}<span>{item.tokens.length}</span></button>)}
        </div>}
        <div className="sink-sidebar-note"><span className="sink-live-dot" /> Real native components<p>Synthetic examples. No live backend, model calls or installed-app changes.</p><a href="/">← Back to app preview</a></div>
      </aside>
      <main className="sink-main" id="sink-stage">
        <header className="sink-header">
          <div><p className="sink-eyebrow">Hermes / isolated UI playground</p><h1>Kitchen sink<span className="sink-title-dot">.</span></h1><p className="sink-description">The pieces behind the interface. Inspect them, try their states, and follow them back to source.</p></div>
          <Button onClick={() => window.dispatchEvent(new Event('hermes-ui-lab:open-editor'))} variant="outline">Open CSS editor</Button>
        </header>
        <div className="sink-metrics" aria-label="Source-derived inventory">
          {[['Native components', GALLERY.length], ['Live examples', EXAMPLE_COUNT], ['Design tokens', TOKEN_COUNT], ['Stylesheets', CSS_COUNT]].map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
        </div>
        <PreviewControls copy={{ ...copy, previewNote: 'Appearance changes and CSS drafts affect only this playground origin, not installed Desktop.' }} />
        <section className="sink-section" aria-label={current.title}>
          <header className="sink-section-head"><div><h2>{current.title}</h2><p>{current.description}</p></div>{section !== 'content' && <Input aria-label="Search kitchen sink" className="sink-search" onChange={event => setQuery(event.target.value)} placeholder={section === 'sources' ? 'Search files or CSS contents…' : 'Search names, styles, variants…'} type="search" value={query} />}</header>
          {section === 'components' && <>
            <p aria-live="polite" className="sink-result-count">{entries.length} components · every specimen below imports the real implementation</p>
            <div className="sink-component-list">{entries.map(entry => <ComponentCard entry={entry} key={entry.source} openSource={openSource} />)}</div>
            {!entries.length && <p className="sink-empty">No components match. Try a different name, variant or family.</p>}
          </>}
          {section === 'tokens' && <div className="sink-token-list" key={cssRevision}><TokensSection copy={copy} families={families} />{!families.length && <p className="sink-empty">No matching tokens.</p>}</div>}
          {section === 'content' && <><p className="sink-info">These are the application's shared content and layout recipes, not restyled substitutes.</p><ContentSystemSection /></>}
          {section === 'sources' && <SourceBrowser onSelect={setSource} query={query} selected={source} />}
          {section === 'coverage' && <>
            <p className="sink-info">Every shared UI source file is listed. Context-bound or network-dependent components are documented, not replaced by fake previews. The CSS browser includes all renderer stylesheets; not every stylesheet is active on this one page.</p>
            <div className="sink-coverage-list">{coverage.map(file => <article className="sink-coverage-row" key={file.path}>
              <div><button className="sink-source-link" onClick={() => openSource(file.path)} type="button"><code>{file.path.replace('apps/desktop/src/', '')}</code></button><p>{file.reason}</p></div>
              <span className="sink-tag" data-shown={file.shown ? '' : undefined}>{file.shown ? 'Live example' : 'Context / helper'}</span>
            </article>)}</div>
          </>}
        </section>
        <footer className="sink-footer">Native source stays in <code>apps/desktop/src/</code>. This workbench lives only in <code>apps/desktop/ui-lab/</code>. Persistent overrides: <code>ui-lab/overrides.css</code>.</footer>
      </main>
    </div>
  )
}
