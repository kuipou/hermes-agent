import '../src/styles.css'
import '../src/app/redesign/tokens/index.css'
import '../src/app/redesign/design-system/design-system.css'
import './kitchen-sink.css'

import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'

import { RootErrorBoundary } from '@/components/error-boundary'
import { RootTooltipProvider } from '@/components/ui/tooltip'
import { I18nProvider } from '@/i18n'
import { installClipboardShim } from '@/lib/clipboard'
import { installPortalBootAttributes } from '@/lib/portal-boot'
import { queryClient } from '@/lib/query-client'
import { installShellAttribute } from '@/store/shell-variant'
import { ThemeProvider } from '@/themes/context'

import { KitchenSinkPage } from './kitchen-sink-page'

// Only this lab entry mounts the workbench; no production route or gateway boot is added.
installClipboardShim()
installShellAttribute()
installPortalBootAttributes()
document.title = 'Kitchen sink — Hermes UI playground'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <I18nProvider configClient={null} initialLocale="en">
          <ThemeProvider>
            <RootTooltipProvider>
              <HashRouter useTransitions={false}>
                <KitchenSinkPage />
              </HashRouter>
            </RootTooltipProvider>
          </ThemeProvider>
        </I18nProvider>
      </QueryClientProvider>
    </RootErrorBoundary>
  </StrictMode>
)
