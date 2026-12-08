# Redesign upstream review

## Current refresh: merged-only snapshot through 4da9081

The owner requested merging the discovered work into the playground. The frozen upstream selection is `4da9081ca72c55b8ec3d1611f8c900427ddd3946` (tree `4ef8c0d6d7e0d76b80e64e98c020e2ea095b57fb`). It includes all seven previously reported merged PRs: #164478 (typography), #164790 (custom skins), #165257 (sidebar spacing/menu placement), #165866 (composer alignment), #165986 (folded work log), #166010 (one page per split side) and #166101 (long-turn transcript deduplication). Their merge commits were verified strictly after the prior qualified pin and as ancestors of this sample. These are source-inclusion claims, not independent certification of each feature against a production backend.

- Previous qualified upstream: `33956501940a5623205fcde896ac4843ddd44111`.
- Existing playground tip retained as the first merge parent: `e111a09b8f6166b1cf9c5cdccb7f24983a18eecd`.
- Complete local Git comparison: 2,789 upstream commits, 4,364 changed paths and 2,157 Desktop/shared paths. These counts come from Git, not the capped GitHub compare file list.
- The ordinary merge is conflict-free. All 37 playground-owned Git blobs and their original working bytes initially survived unchanged, including overrides, editor, kitchen sink and fixtures. Provenance/inventory/documentation updates and only demonstrated lab compatibility fixes may follow.
- Native renderer/shared/Electron product sources must remain identical to the selected upstream. No open PR is cherry-picked; #163802 remains excluded. No reset, rebase, force-push, fork-main update, installed Desktop or real gateway change is authorized by this refresh.

### Explicit fixture/toolchain admission

Six existing pins change. The complete 2,266-line diff was inspected before repinning:

1. Generated RPC declarations add optional model/project/cursor/queue/error fields, optional handshake/device capabilities, new opt-in device/server requests and canonical methods. Existing empty legacy project/roster fixtures remain intentional; new mutation methods are not implemented as success.
2. Shared gateway transport adds opt-in folded `client.hello`, per-session replay routing, liveness and close diagnostics. The fixture does not advertise `resumed_handshake`, heartbeat or device authority, so it retains the supported legacy handshake rather than claiming canonical compatibility. Direct request-channel source is now guarded too.
3. Desktop API routing adds remote-device declaration, Cloud passive-contact and profile-aware owner routing. The lab has one synthetic local connection, no device bridge and no real Cloud registry. Unsupported execution remains unavailable.
4. Canonical history forwards optional `queue_held`; the legacy-only fixture does not exercise canonical queue mutations.
5. Native preference writes accept optional bases and use shared JSON rebasing. The retained fixture is single-origin/single-writer browser persistence, not concurrent native writer certification. The directly affected renderer sync caller is now guarded too.
6. Native bridge declarations add optional device/service/Cloud capabilities and widen optional arguments. Absent capabilities stay absent; no installer/updater/OS execution is enabled.

The other five original pins are unchanged. Root package, both lockfiles, Node/pnpm versions and Vite inputs are unchanged; Desktop package changes are test scripts only, so the existing pinned dependencies are retained without an upgrade. Vitest partition changes do not replace the retained public lab TypeScript/browser checker.

### Qualification gate

Cold-start the owned loopback preview and run both strict TypeScript roots, ordinary playground interaction checks and kitchen-sink checks against the final source fingerprint. Preserve ordinary-browser CSS drafts and source overrides; use the checker's disposable Edge profiles. Keep CSS selection/edit/export/reload/clear/HMR restoration, real Settings/Appearance navigation and off-origin HTTP/WebSocket/backend-write negative controls. A failing child blocks publication. Browser-only results do not certify native device execution, concurrent preference writers, production gateway semantics, packaged Desktop, updater execution or WSL runtime.

### Fresh Windows browser qualification

A fresh loopback preview started at `2026-12-08T17:15:50Z`. `python3 -I -B ui-lab/run.py check` finished at `2026-12-08T17:18:21Z` with aggregate exit 0: both strict TypeScript roots passed, as did all 14 ordinary playground checks and all 14 kitchen-sink checks. The ordinary checker now opens the native “Worked for” disclosure and follows Settings home → Appearance instead of expecting the former popover. No product source or fixture behavior was changed to pass the checks.

The run binds 5,213 source/configuration files to SHA-256 fingerprint `1e61dd448aefb543c92b2f3cac8dc33a5ce590cb87f9635e13c90e7eb6016bcf`. The checker verified unchanged source bytes after testing, including the restored HMR probe. The source override was unchanged; both disposable Edge suites reported no renderer exceptions, console errors or off-origin HTTP requests, and the explicit HTTP/WebSocket/backend-write guards passed. The local receipt is `ui-lab/.state/qualification-2026-12-08T17-15-57-678Z/qualification.json`. Lab-only whitespace checks passed; whole-merge whitespace findings match the selected upstream delta and were not rewritten. Historical results below apply only to their original snapshots.

## Archived refresh: merged-only snapshot through 3395650

The owner authorized refreshing the isolated playground from the reviewed merged snapshot, excluding open PRs and requiring fresh qualification before pushing. The admitted source is upstream main `33956501940a5623205fcde896ac4843ddd44111` (tree `7835fe03438a4172147a2492c7408e55b97a27ec`), sampled at `2026-12-05T02:12:33Z`. It is an immutable selection, not an instruction to track a moving main.

- Previous qualified upstream: `403e21026342e4fb5856fee10926213e10b9e678`.
- Previous published playground tip preserved as the first merge parent: `03ffd7577d06ef7ba9b4155cc276e2e758166f44`.
- Complete source range: 685 upstream commits and 2,422 changed paths, including 878 native renderer/Electron/shared-source paths. The full Git inventory was used, not a capped GitHub compare file list.
- The merge has no conflicts. All 38 playground-owned paths initially survived byte-identically, including the kitchen sink, CSS editor, fixtures and overrides. Only explicit provenance/inventory/documentation and demonstrated lab-compatibility adjustments are permitted afterward.
- Native product source remains identical to the selected upstream snapshot. No open/draft PR is cherry-picked; no rebase, reset, force-push, fork-main update or installed-app change is part of the refresh.
- Of the live tracker's 105 unique fix-PR references, 51 newly merged PRs belong to this snapshot, 29 were already included, 22 remained open and three closed without merging. Newer merged work outside that reference set is retained as upstream source too.

### Included merged highlights

- #163741: consistent shared context-menu row sizing and highlights.
- #164011 and #163623: expanded tool-step alignment/padding and available width for tool/model labels.
- #163644 and #164309: heavier display typography and standardized page headers.
- #163787 and #163912: Settings search, redesigned cards/subpages and appearance controls.
- #164234: simplified growing composer and one-click microphone dictation.
- #164289: browser/preview pages dock in the right panel and regain close controls.
- #164340: no-op middle Settings breadcrumbs are no longer presented as clickable.

Each merge is part of the selected main ancestry. These are source-inclusion claims, not individual real-backend/native feature certifications. Dark-mode contrast #163802, bubble transparency #164172, caption-band #163124, narrow-page #162890 and resizable Pinned #163738 remain outside the selected merged-only source.

### Explicit admission of the six changed pinned boundaries

- `apps/shared/src/gateway-contract.generated.ts`: optional roster tasks, project identity, MCP descriptions/tool annotations/probe refresh, extra optional execution fields and deprecated empty MCP catalog semantics. The fixture's empty rosters/projects do not invent these values; unsupported mutations/probes still fail.
- `apps/desktop/src/api/client.ts`: canonical socket attachment, request-owner identity after a segment resume, and additional attach-required verbs. The lab continues to dial its own in-memory legacy socket with no `native_dial` and advertises `session_authority: false`; it does not grant canonical execution authority or manufacture successful attachment mutations.
- `apps/desktop/src/api/canonical-protocol.ts`: optional omit-messages forwarding and project identity on canonical creation. The lab neither creates real sessions nor broadens its mutation allowance.
- `apps/desktop/src/global.d.ts`: updater `aheadOfRelease` can be null when evidence is unavailable. The lab still disables updater operations and does not run checks/downloads/installers.
- `pm/lock.json`: llama.cpp artifact versions/hashes change, but Node/pnpm specifications do not. The existing local Node/pnpm are admitted against their pinned archives; no model runtime is downloaded or launched.
- `pnpm-lock.yaml`: Desktop dependencies and root JS tooling change. Refresh with the selected frozen lockfile, local store, ignored lifecycle scripts and no Electron/browser download. Do not claim the old dependency installation is compatible by version labels alone.

The other five pins (RPC transport/events, renderer/native preference persistence and Vite config) are unchanged. UI preferences and user CSS drafts retain their original keys and origin; source overrides remain unchanged. Qualification uses a separate disposable browser profile and still covers CSS editing/export/persistence/clear/HMR and HTTP/WebSocket/backend-write rejection.

### Qualification and publication gate

Run both strict lab TypeScript roots and the existing playground plus kitchen-sink browser suites on the final source fingerprint after a cold preview start. A failing child keeps the aggregate failed and blocks publication. Adapt only demonstrated lab compatibility or verifier navigation/selection changes; retain native behavior and negative controls. Record actual exits, collected check identities, renderer/network errors and before/after source/override hashes.

Publish only the tested `ui-playground` merge with both historical and selected upstream parents retained, read back its exact remote tree and parents, and verify fork main stays at its preflight SHA. Browser success does not certify native caption geometry, packaged preview lifecycle, production gateways, updater execution or WSL runtime.

### Fresh Windows browser qualification

The frozen-lockfile installation exited 0. After a cold preview start, the retained public lab checker finished at `2026-12-05T03:02:52Z` with aggregate exit 0: both strict TypeScript roots exited 0; the ordinary playground's 13 named browser checks and the kitchen sink's 14 named browser checks passed. No fixture, bridge, native source, gallery or verification changes were necessary. The only refresh-specific lab edits are this review, README, upstream provenance and the regenerated CSS inventory.

The run binds 4,797 declared source/configuration files to SHA-256 fingerprint `e5406d2a607c9ff85a4910cc7fe59bab22bc49dc595f95d3ee6ea1ee2de8894f`; the checker verified the same bytes afterward, including the restored HMR probe. The source override remained unchanged. Both browser suites reported no renderer exceptions, console errors or off-origin HTTP requests; explicit off-origin HTTP/WebSocket and backend-write negative controls remained rejected. The nine captures are distinct run-owned screenshots, not native application certification.

The local qualification receipt is under `ui-lab/.state/qualification-2026-12-05T03-00-16-380Z/qualification.json`; raw browser reports, process exits and preservation/publication receipts remain local ignored evidence. Documentation is explicitly outside the executable-source fingerprint. The lab-only staged whitespace check passed; the full historical merge carries six pre-existing whitespace findings across five upstream-exact files, deliberately left unmodified.

## Archived refresh: native CLI-view development baseline through 403e2102

The owner selected the built-in/native direction for desk-cli-view and requested refreshing the isolated playground before designing that change. This refresh pins main `403e21026342e4fb5856fee10926213e10b9e678` (tree `1ee21ef2710bdac1b2ebc5eede45a13ec5d58c56`), sampled at `2026-12-03T10:51:04Z`. It updates the source baseline; it does not itself implement or install the new optional CLI mode.

- Previous qualified upstream: `cdf7f4ca5f066ac47c87a80cdf01d52e0c221fe7`.
- Previous published playground tip preserved as an ancestor: `be256d498b534fe40f2470876cc5fd804ea74c93`.
- Complete local Git diff: 227 paths, including 150 Desktop paths and no shared paths. The stylesheet inventory is regenerated from this source rather than carrying a historical CSS list.
- Comparison: https://github.com/NousResearch/hermes-agent/compare/cdf7f4ca5f066ac47c87a80cdf01d52e0c221fe7...403e21026342e4fb5856fee10926213e10b9e678
- Ordinary two-parent merge; no reset, rebase, force-push, fork-main update or open-PR cherry-pick. Native product files equal this reviewed snapshot; the isolated editing layer and CSS overrides are retained.

### Included merged highlights

These are highlights, not an exhaustive title-filtered list. Each PR was read back as merged into main and its exact merge commit was verified as an ancestor of this snapshot.

- [#163252](https://github.com/NousResearch/hermes-agent/pull/163252), `61c7946f945c456df1c456b3b8ce7540e24b39c6`: expanded/collapsible/resizable global navigation, sidebar Settings popover and redesigned page/tab navigation. Settings entry now opens its menu before selecting Appearance; the browser test follows that real route.
- [#163213](https://github.com/NousResearch/hermes-agent/pull/163213), `314b9290447ca33c63b7189d515234c89cd7b68c`: non-Portal themes paint the redesign from their own palette, with artwork visibility tied to the owning theme.
- [#163299](https://github.com/NousResearch/hermes-agent/pull/163299), `9394b567fd7370537ddfeec53f1cb92f3cea015f`: hairline tool-summary rows and a native ToolRunFrame. This is the new starting point for CLI-view design, not the old dashed-box renderer.
- [#163298](https://github.com/NousResearch/hermes-agent/pull/163298), `714b28a9996789bdc890fc6c01216ce5962eb9a2`: native caption/chrome insets across zoom/compact layouts. Browser qualification does not certify actual Windows caption geometry.

The snapshot also retains upstream Overview, Routines, sidebar activity/subagent, clipping and group-chat presentation changes. No attempt is made here to separately qualify every feature against a real backend.

### Fixture/toolchain admission

Only `apps/desktop/src/global.d.ts` changes among the eleven pinned boundaries. Its full diff adds optional `nativeChrome: { start: number; top: number; end: number }` to the connection and window-state types. Existing fixture window responses may omit it; no transport, preference-persistence or mutation implementation changes are needed.

The other ten pinned boundaries, package manifests, lockfiles and Vite/test/toolchain inputs are unchanged. Reuse the admitted physical dependencies and portable Node; do not upgrade them. Backend/process/file/credential/installation mutations remain unavailable, and there is no real gateway or updater execution.

The lab browser assertions are adapted only to changed native navigation: select a still-visible native Settings control for the CSS picker, then verify the actual Settings menu and navigate to the real Appearance page. Preserve the existing draft/export/reload/clear/HMR and network/write negative controls; do not count menu visibility alone as reaching the page.

Publication is gated by a fresh cold-start strict lab TypeScript and browser run bound to the final source fingerprint. The selected built-in direction does not authorize replaying the declined SDK contracts, changing the old standalone artifact, opening an upstream PR or updating the installed app. Browser success is not Electron/native lifecycle acceptance.

## Archived refresh: reviewed merged batch through cdf7f4ca

The owner requested applying the newly reported merged work. This refresh pins the reviewed main snapshot `cdf7f4ca5f066ac47c87a80cdf01d52e0c221fe7` (tree `d07e0a2b7e9a48fb86f8cb1531b40a735de5d6de`), sampled at `2026-12-03T00:59:28Z`, rather than pulling additional unreviewed work that might arrive afterward.

- Previous qualified native base: `edfb695ada490668f03879d36571d0d6b48a7844`.
- Previous public playground tip retained as an ancestor: `a537f1211f96a1bf67b0b32f11f684d57745781a`.
- Complete incremental Git diff: 183 changed paths, including 45 Desktop paths, no shared paths and no renderer CSS changes. Regenerating the stylesheet inventory updates its source pin; the existing CSS editing layer is retained.
- Comparison: https://github.com/NousResearch/hermes-agent/compare/edfb695ada490668f03879d36571d0d6b48a7844...cdf7f4ca5f066ac47c87a80cdf01d52e0c221fe7
- An ordinary two-parent merge preserves prior public history. Native renderer/shared/Electron/product inputs remain identical to the pinned upstream. No open-PR branch, force-push/rebase, fork-main update, installed-app update or remote-host change is part of this refresh.

### Newly included merged Desktop PRs

- [#163110](https://github.com/NousResearch/hermes-agent/pull/163110), merge `1b3d9a729a3cc4eff6efa50ce3f882edb69d2a85`: page-overlay chrome uses the native window-control footprint, keeping its close control out of Windows/Linux caption buttons.
- [#163210](https://github.com/NousResearch/hermes-agent/pull/163210), merge `b5a7bb4d95b1ecb55172c8196faa9c4fe2b0f8f9`: redesigned Settings omits its stray floating close button; Classic retains it and Escape remains the page-close route.
- [#163223](https://github.com/NousResearch/hermes-agent/pull/163223), merge `a61b1930f8fc9ad14a0c2e45d3c3b4983dc0b1f6`: provider setup/removal UI respects the selected non-default agent's credential scope, makes key affordances actionable and preserves inherited-login hints.
- [#163206](https://github.com/NousResearch/hermes-agent/pull/163206), merge `c52e7c15e0e9d4975bc69b9fd4e7a106a6d18754`: packaged updater background preparation, ready-to-restart copy/status and About opt-out. The upstream packaged feature defaults on; importing its source here does not run it or change the installed app's preference.

Local ancestry checks prove all four merge commits belong to this exact main snapshot. Open palette/token proposals #163213/#163237 and the previously open caption-band/tab/sidebar branches are not cherry-picked. Other main-source changes are retained as the upstream base, but only the isolated browser harness is executed.

### Explicit contract admission and qualification scope

The full diff of the only changed fixture/toolchain pin, `apps/desktop/src/global.d.ts`, was reviewed before repinning. It adds optional updater `getPrestage`, `setPrestage` and `onStatus` methods; preference/status-patch DTOs; and optional `preparedVersion`, `prestageStatus` and `prestageSupported` status fields. It changes no legacy fixture transport, session authority or native preference persistence shape.

The other ten pins, Desktop package manifest and dependency inputs are byte-identical to the previous qualification. No new fixture success handler or dependency upgrade is introduced: the updater remains disabled and backend, credential, installation and real-process mutations remain rejected. Publication is gated by a fresh cold-start strict lab TypeScript and full browser smoke run on the final head, with actual exits and before/after source fingerprints.

Browser checks qualify layout/editing, startup, settings reachability and network/write rejection. They do not certify native Windows caption geometry, credential deletion, updater downloads/staging, Electron packaging or production backend behavior. No packaged updater is launched by this browser/Vite fixture.

## Archived refresh through edfb695a — 2026-12-02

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
