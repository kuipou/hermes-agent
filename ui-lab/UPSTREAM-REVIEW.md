# Redesign upstream review — 2026-12-02

## Current refresh: merged main only

The owner requested applying what has merged. The sampled upstream main is now `edfb695ada490668f03879d36571d0d6b48a7844` (tree `791feb73b28593f8192b2cc57af1d6f007a752ef`), observed at `2026-12-02T23:00:59Z`. This is a fixed source observation, not a promise that main cannot advance afterward.

- Previous qualified native base: `d3fc37d081d254498a46226bdd2670f04fd082ad`.
- Previous public playground tip retained as an ancestor: `77c9e9d7e917e3550a9170e96f60c104b9cb03e5`.
- This incremental upstream range changes 264 paths: 178 Desktop paths and three shared paths. The native renderer/shared/Electron tree is preserved exactly from the sampled main, not hand-reimplemented in the lab.
- Comparison: https://github.com/NousResearch/hermes-agent/compare/d3fc37d081d254498a46226bdd2670f04fd082ad...edfb695ada490668f03879d36571d0d6b48a7844
- An ordinary two-parent merge retains the playground history and source-only lab additions. No open-PR branch is fetched or cherry-picked, no force-push/rebase is used, and fork `main` and the installed Desktop are not update targets.

### Included merged Desktop changes

- [#162976](https://github.com/NousResearch/hermes-agent/pull/162976): running versus unread indicators and active work in folded groups.
- [#163040](https://github.com/NousResearch/hermes-agent/pull/163040): distinct violet subagent/delegating state.
- [#163015](https://github.com/NousResearch/hermes-agent/pull/163015): sidebar session filtering and sorting.
- [#163031](https://github.com/NousResearch/hermes-agent/pull/163031): project drag-to-reorder and Move Up/Down.
- [#163056](https://github.com/NousResearch/hermes-agent/pull/163056): plugin-rail scrolling/divider and group timestamp/action overlap.
- [#163034](https://github.com/NousResearch/hermes-agent/pull/163034): Light/Dark Make it yours horizontal shift.
- [#163057](https://github.com/NousResearch/hermes-agent/pull/163057): right-click status-bar customization.
- [#163048](https://github.com/NousResearch/hermes-agent/pull/163048): easier-to-find Classic/Redesign switch.
- [#162994](https://github.com/NousResearch/hermes-agent/pull/162994): profile avatar/orb synchronization.
- [#162937](https://github.com/NousResearch/hermes-agent/pull/162937): scaled Webapp sticky clipping and composer geometry.
- [#162988](https://github.com/NousResearch/hermes-agent/pull/162988): background-process status after reconnect/rebind/tool events.
- [#163094](https://github.com/NousResearch/hermes-agent/pull/163094): Plugins becomes the first/default Capabilities tab.
- [#162581](https://github.com/NousResearch/hermes-agent/pull/162581): same-chat free-plan recovery UI and related optional billing fields.
- [#163084](https://github.com/NousResearch/hermes-agent/pull/163084): group-header test race correction.

The newer sampled main additionally includes #163166 (pet/titlebar geometry), #163167 (routine runs excluded from resting agent chats), #163170 (edited agent names in the sidebar), #163179 (Classic Appearance redesign toggle), and #163181 (routine results in the notification tray). Windows MSIX staging and PKCE-help source changes are included as upstream source too; this browser fixture does not execute installers or authentication.

### Fixture-boundary admission and checks

Only two of the 11 pinned inputs change in this range, and their complete diffs were inspected before repinning:

- `apps/shared/src/gateway-contract.generated.ts`: optional `SubscriptionStateResult.paid_plan`, optional `ErrorSurface.billing_url` / `org_id`, and comment-only friction/error documentation. No legacy fixture method/envelope is replaced by this diff.
- `apps/desktop/src/global.d.ts`: optional `DesktopRosterAgent.profileMetadata` with optional `display_name` and `title`. The single-agent synthetic roster may omit it.

The other nine pins, including transport/client/preference implementations, native Vite config, `pm/lock.json` and `pnpm-lock.yaml`, are byte-identical. The Desktop package manifest is unchanged too. No dependency upgrade or new fixture success/mutation handler is required for these optional additions. The explicit nonexecuting read fixtures, blocked backend operations, off-origin guard and fixture-only session authority remain unchanged.

Publication is gated by a cold-start run of the existing strict lab TypeScript and browser smoke suite, recording its actual exits, source fingerprint, CSS editing/export/HMR, settings and network/write negative controls. Those checks qualify the isolated browser harness, not every newly merged feature with a real backend, native window controls, Electron packaging, MSIX updates or avatar writes.

## Historical review: earlier qualified snapshots

The remainder records the earlier refresh through `d3fc37d`. Its counts and unchanged-pin statements apply to that older range, not the current refresh above.

These reviewed changes are now included in the isolated playground at the owner's request. The installed app is not an update target.

- Previous playground base: `db0a32df79f155f1e13002c5c5e78108cbd49fd7`.
- Current playground native base and sampled upstream main: `d3fc37d081d254498a46226bdd2670f04fd082ad`.
- Complete local Git tree diff: 342 changed paths, including 136 Desktop paths and 11 renderer CSS files. This is a pinned observation, not a claim that main cannot advance afterward.
- Comparison: https://github.com/NousResearch/hermes-agent/compare/db0a32df79f155f1e13002c5c5e78108cbd49fd7...d3fc37d081d254498a46226bdd2670f04fd082ad

## Important merged changes

### Redesign fast-follows — PR #162983

https://github.com/NousResearch/hermes-agent/pull/162983

Direct PR readback reported **merged**, not merely an open search result: merge commit `67df7fe708dc2d469a456d59638dd422ebff1ec1`, merged `2026-12-02T16:33:36Z`. The PR lists 118 changed files; the larger tree-diff totals above also include other commits.

Inspected source changes include:

- **Simple versus Engineer workbench chrome:** Simple mode removes the top chat/group-chat tab strip in favor of a floating side-panel toggle. Engineer mode retains the conversation bar, overflow control and View menu. Side panels pin Overview and change tab-strip behavior.
- **New Overview pane and panel/overflow UI:** `app/redesign/overview-pane.tsx`, `overview-pane.css`, `portal-tab-overflow.tsx`, and overview state.
- **Agent-orb artwork and styling:** new `components/ui/agent-orb.tsx` / `.css`, artwork sheet, avatar state and picker. The component resolves artwork indices, theme masks and optional uploaded images; the PR describes 256 artworks and eight theme masks.
- **Sidebar layout fixes:** pinned-row agent text can ellipsize without hiding the age, circular avatar styling, visible expanded agents containing only collapsed project groups, and project-loading UI.

The PR additionally describes persisted agent/machine ordering, collapsible group chats, lazy project-session loading, secondary-gateway cold-launch hydration, browser toolbar cleanup, voice UX fixes, drag Escape ownership, browser F2 rename handling and a browser `/save` fallback. These were source/review observations, not separately reproduced native/backend runtime tests.

### Saved default agent — PR #162921

https://github.com/NousResearch/hermes-agent/pull/162921

Merged `2026-12-02T14:53:58Z`, commit `b3c867e0c78805101bb74490f73102c23e1c7e7a`. Inspected code now uses the saved default route across the Agents badge/header, landing selection and blank/new-chat default, with machine identity normalized consistently.

## Renderer CSS files changed in the sampled range

The later main refresh from `12049ab7` to `d3fc37d` adds renderer boot-stage/session-load timing diagnostics (`2e00cbf3`) but no further renderer CSS/layout change. Those diagnostics are included too; their optional native log bridge remains nonexecuting in the browser fixture.

- `apps/desktop/src/app/agent-settings/agent-settings.css`
- `apps/desktop/src/app/agent-settings/settings-editor.css`
- `apps/desktop/src/app/chat/sidebar/portal/portal-sidebar.css`
- `apps/desktop/src/app/redesign/overview-pane.css`
- `apps/desktop/src/app/redesign/portal-shell.css`
- `apps/desktop/src/app/redesign/tokens/color.css`
- `apps/desktop/src/app/redesign/tokens/raw.css`
- `apps/desktop/src/app/redesign/tokens/sidebar.css`
- `apps/desktop/src/app/redesign/tokens/space.css`
- `apps/desktop/src/components/assistant-ui/thread/redesign.css`
- `apps/desktop/src/components/ui/agent-orb.css`

## Disposition

The owner explicitly requested that the discovered changes be included. The isolated `ui-playground` branch was therefore fast-forwarded to `12049ab7af616a1589afce99651b6a725dbeb5d7`, preserving the earlier ancestor and all playground additions. An ancestry check confirms both merged PR commits are included. All 11 previously pinned native fixture/toolchain contract files are byte-identical across this upstream update; the renderer, styles, artwork and other upstream product changes are present. Browser requalification is performed against this updated source, not reused from the old snapshot.

The playground commit is based on that newer upstream tree. It does not modify fork `main`, open a PR, publish a release, install Hermes, connect a real gateway or invoke a model.

After first publication, main was refreshed once more to `d3fc37d081d254498a46226bdd2670f04fd082ad` with an ordinary history-preserving merge, not a force-push/rebase. The fixture/toolchain pins remained unchanged. The public branch's own layout-development history is retained.

The whole merged-tree whitespace check reports an upstream-added blank line at EOF in `plugin-catalog/hermes-dreaming.yaml:27`. That unrelated upstream file is preserved exactly. Playground-owned contribution whitespace checks are run separately; this is not claimed as a globally lint-clean upstream product tree.
