# Full renderer stylesheet inventory

Source baseline: `4da9081ca72c55b8ec3d1611f8c900427ddd3946` (independent main checkout).

Tracked renderer CSS files: **78**. Redesign CSS files: **27**. React TSX files: **1896**.

All files below are in this independent source tree. Edit them directly for live refresh, or use `ui-lab/overrides.css` for a simpler reversible overlay.

Layout is also expressed through JSX structure and Tailwind className strings in the TSX components. This list is not a claim that all styling lives in a single CSS file. Generated dependency/vendor CSS is not enumerated here.

## Stylesheets

- `apps/desktop/src/app/agent-settings/agent-settings.css`
- `apps/desktop/src/app/agent-settings/settings-editor.css`
- `apps/desktop/src/app/capabilities/catalog/catalog-discovery.css`
- `apps/desktop/src/app/capabilities/catalog/catalog.css`
- `apps/desktop/src/app/capabilities/connectors/redesign/connections-sheet.css`
- `apps/desktop/src/app/capabilities/connectors/redesign/connections.css`
- `apps/desktop/src/app/capabilities/ui/capability-search.css`
- `apps/desktop/src/app/capabilities/ui/page.css`
- `apps/desktop/src/app/chat/composer/compact-controls-sheet.css`
- `apps/desktop/src/app/chat/composer/status-stack/drawer.css`
- `apps/desktop/src/app/chat/items/chat-items.css`
- `apps/desktop/src/app/chat/sidebar/portal/create-account-card.css`
- `apps/desktop/src/app/chat/sidebar/portal/portal-sidebar-indicators.css`
- `apps/desktop/src/app/chat/sidebar/portal/portal-sidebar.css`
- `apps/desktop/src/app/chat/sidebar/portal/usage-stats-card.css`
- `apps/desktop/src/app/chat/stage.css`
- `apps/desktop/src/app/discovery/discovery.css`
- `apps/desktop/src/app/library/library.css`
- `apps/desktop/src/app/messaging/messaging.css`
- `apps/desktop/src/app/overlays/panel.css`
- `apps/desktop/src/app/page-search-shell.css`
- `apps/desktop/src/app/redesign/design-system/design-system.css`
- `apps/desktop/src/app/redesign/overview-pane.css`
- `apps/desktop/src/app/redesign/page-hero.css`
- `apps/desktop/src/app/redesign/page-section.css`
- `apps/desktop/src/app/redesign/portal-artwork.css`
- `apps/desktop/src/app/redesign/portal-composer.css`
- `apps/desktop/src/app/redesign/portal-controls.css`
- `apps/desktop/src/app/redesign/portal-floating.css`
- `apps/desktop/src/app/redesign/portal-hud.css`
- `apps/desktop/src/app/redesign/portal-layout.css`
- `apps/desktop/src/app/redesign/portal-page-header.css`
- `apps/desktop/src/app/redesign/portal-pages.css`
- `apps/desktop/src/app/redesign/portal-shell.css`
- `apps/desktop/src/app/redesign/portal-status-bar.css`
- `apps/desktop/src/app/redesign/portal-typography.css`
- `apps/desktop/src/app/redesign/status-label.css`
- `apps/desktop/src/app/redesign/tokens/bridge.css`
- `apps/desktop/src/app/redesign/tokens/color.css`
- `apps/desktop/src/app/redesign/tokens/index.css`
- `apps/desktop/src/app/redesign/tokens/layers.css`
- `apps/desktop/src/app/redesign/tokens/motion.css`
- `apps/desktop/src/app/redesign/tokens/raw.css`
- `apps/desktop/src/app/redesign/tokens/shape.css`
- `apps/desktop/src/app/redesign/tokens/sidebar.css`
- `apps/desktop/src/app/redesign/tokens/space.css`
- `apps/desktop/src/app/redesign/tokens/tailwind.css`
- `apps/desktop/src/app/redesign/tokens/type.css`
- `apps/desktop/src/app/routines/routines.css`
- `apps/desktop/src/app/session-import/session-import.css`
- `apps/desktop/src/app/settings/agent-config-fields.css`
- `apps/desktop/src/app/settings/appearance-overview.css`
- `apps/desktop/src/app/settings/global-overviews.css`
- `apps/desktop/src/app/settings/portal-safety-fields.css`
- `apps/desktop/src/app/shell/butterbar.css`
- `apps/desktop/src/app/shell/model-picker/model-picker-filters.css`
- `apps/desktop/src/app/wake-indicator/wake-indicator.css`
- `apps/desktop/src/components/assistant-ui/github-pr-link.css`
- `apps/desktop/src/components/assistant-ui/linear-issue-link.css`
- `apps/desktop/src/components/assistant-ui/thread/redesign.css`
- `apps/desktop/src/components/assistant-ui/thread/review-note.css`
- `apps/desktop/src/components/assistant-ui/thread/timeline.css`
- `apps/desktop/src/components/chat-identity-chip.css`
- `apps/desktop/src/components/chat/status-stack.css`
- `apps/desktop/src/components/free-tier/plan-limit.css`
- `apps/desktop/src/components/onboarding/first-run/intro-copy.css`
- `apps/desktop/src/components/onboarding/surface.css`
- `apps/desktop/src/components/particles/particle-field.css`
- `apps/desktop/src/components/tips/tips.css`
- `apps/desktop/src/components/ui/agent-orb.css`
- `apps/desktop/src/components/ui/glyph-spinner.css`
- `apps/desktop/src/components/ui/masonry.css`
- `apps/desktop/src/components/ui/pixel-icon.css`
- `apps/desktop/src/components/ui/sheet.css`
- `apps/desktop/src/components/ui/tooltip.css`
- `apps/desktop/src/lib/tour/app-tour.css`
- `apps/desktop/src/plugins/kanban/kanban.css`
- `apps/desktop/src/styles.css`

## Structural source areas

- `apps/desktop/src/app/redesign/` — redesigned presentation and tokens
- `apps/desktop/src/app/chat/` — chat stage and layouts
- `apps/desktop/src/app/settings/` — real settings pages
- `apps/desktop/src/app/shell/` — shell behavior
- `apps/desktop/src/components/assistant-ui/` — message/tool components
- `apps/desktop/src/components/ui/` — shared HTML/React primitives

Use your editor's project search for visible labels, CSS selectors, token names, or className strings. The native HTML shell is `apps/desktop/index.html`; it does not contain the component tree.
