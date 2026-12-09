# Native CLI-view prototype

This feature is developed on `feat/desk-cli-native-preview`, separately from the upstream-source `ui-playground` baseline and from installed Desktop. It is a built-in renderer feature, not a revival of the declined plugin SDK contracts.

## Phase 1: settings and state

Implemented locally:

| Setting | Key | Default |
| --- | --- | --- |
| CLI-style tool rows | `hermes.desktop.toolView.cli.v1` | Off |
| Group tool calls | `hermes.desktop.toolView.grouped.v1` | On |

The same controls appear in classic and redesigned Appearance → Chat display, and in the redesign's Advanced disclosure. Both are searchable and have distinct deep links. They use the existing machine-level UI-preference path, independently of Simple/Advanced mode and product/technical output detail.

**Settings only:** Phase 1 does not yet connect these preferences to the transcript. Saving either choice does not change native row/group rendering until the later phases add consumers.

Persistence uses the existing `persistentAtom` and storage writer. Fresh defaults are not written or seeded over another client's choices. Existing provisional defaults retain fallback behavior; explicit choices, including an explicit default, remain the user's choices. Peer changes and removals are adopted without write-back. Storage is best-effort: a failed local save can leave a current-session choice that does not survive reload; failed shared sync is not proof of a durable machine save. The shared writer cannot currently report every local-storage failure to these controls. No new persistence architecture or durability promise is introduced.

## Development and progress publication

Feature branch: [`feat/desk-cli-native-preview`](https://github.com/kuipou/hermes-agent/tree/feat/desk-cli-native-preview). The owner authorized small, meaningful commits and progress pushes to this fork branch. Keep `main` and the upstream-source `ui-playground` baseline unchanged. Do not rewrite published history or manufacture empty commits merely to increase the count. Push source changes after their applicable checks; identify documentation-only checkpoints separately from fresh product qualification. No PR, merge, installation or live Desktop/gateway update is implied.

### Planned model ownership

| Phase | Lead model | Requested reasoning | Review |
| --- | --- | --- | --- |
| 2: grouping policy | `sol` | `high` | `luna/high` |
| 3: compact native headers | `luna` | `high` | `sol/high` |
| 4: matched verification matrix | `deepseek flash 4.1 1017` | `medium` | Luna reviews grouping; Sol reviews headers, both at `high` |
| 5: actual preview and owner approval | `luna` | `medium` | Owner decides visual acceptance |
| 6: final engineering handoff | `sol` | `high` | `luna/high`; publication/native operations remain separately gated |
| Later: independent emoji/icon styles | `luna` | `medium` | `sol/high` for state, fallback and persistence |

These are requested assignments, not claims that workers have run. Resolve exact provider model IDs and supported effort options before dispatch; record the effective level and any clamp or binary thinking mode. Do not guess a replacement ID for `deepseek flash 4.1 1017` or change global model settings. Use bounded fresh contexts, read-only cross-review and one implementation owner at a time for the shared renderer seam.

### Phase 2 needs an owner decision

The original grouping plan assumed an older renderer shape. In this pinned source, `ToolRun` summarizes **record views only**; normal chat already lists individual calls. A separate finished-turn work fold hides tools, thoughts and intermediate text together. The grouping preference is not connected to either behavior yet.

Two different implementations must not be conflated:

- Preserve today's native defaults, with Off disabling finished-turn work folding and record grouping. This would affect thoughts/intermediate text as well as tool rows.
- Make On add per-run summaries in chat, while keeping finished-turn folding independent. This changes today's default chat presentation.

The owner was asked to select the intended behavior or postpone grouping; no answer was received. Phase 2 remains unimplemented pending that decision. Do not claim that changing record summaries alone delivers a chat grouping switch, or silently repurpose the control as a finished-turn folding preference.

## Remaining phases

2. **Grouping policy:** after the behavior decision above, wire the preference into the appropriate native seam, keeping native tool/run IDs, order, approvals, activity hiding, disclosure, output and dismiss behavior. Qualify actual transitions without promising that every descendant keeps transient state.
3. **CLI-style ordinary headers:** introduce compact tool identity/action presentation, starting with terminal, read and search rows. Keep native status, timing, expand/copy/output and specialized diff/image/approval bodies.
4. **Behavior/visual matrix:** Native/CLI × Grouped/Individual; live/history, failure/interruption/missing result, themes, narrow width, reduced motion and persistence limits.
5. **Owner visual approval:** compare the actual isolated renderer states. Synthetic fixtures are not proof of live gateway execution or packaged Electron acceptance.
6. **Distribution:** local reviewable first-party diff; pushing, opening a PR, building/installing a custom Desktop and native acceptance each require separate scope.

## CLI reference supplied by the owner

The reference is a visual transcript, not a command to execute. Preserve its information hierarchy:

- A `┊` rail, then a tool/category marker, a short label, bounded action details, and a real elapsed time when available.
- Distinct examples include `📚 skill`, `📖 read`, `🔎 grep`, `📋 plan`, `💻 $`, and `✍️ write`, as well as the tool-detail lookup summary.
- Read actions can include filenames and line ranges; search actions can include a pattern; plan summaries can include the task count. These come from actual tool data, not guessed display text.
- Long terminal commands need bounded presentation and native disclosure/copy rather than an unbounded layout.
- A write/edit may be followed by a separately presented **review diff**, with file identity, hunk headers and added/removed code. Keep the native diff body; do not flatten it into the activity header.
- Preserve real tool identifiers separately from friendly labels. Do not treat a synthetic missing-result notice as a received result, or fabricate completion/timing metadata.

## Deferred: emoji/icon styles

The owner requested an **emoji-style option later**. Keep it independent of CLI-vs-native rows, grouping and output detail. Exact style choices and persistence format are not decided; Phase 1 deliberately adds no emoji picker or extra setting. The supplied CLI markers are the reference for the first prototype, not a reason to hardwire a single style throughout the renderer.

## Local verification and limits

The Phase 1 checkpoint was exercised with the lab's admitted Node/dependencies and isolated homes/temp/browser profiles:

- A baseline registration test reached the real unmodified behavior and failed because the shared keys/search targets did not exist. The interrupted turn's earlier missing-module collection failures are not counted as behavioral reproduction.
- Focused UI/Node suites cover the new stores/settings, existing persistence/sync, interface modes, catalog completeness and unchanged tool-group/feed/continuity behavior.
- Real browser controls were reached by deep links, used by keyboard/pointer, inspected at narrow width, and restored in a separate browser process with the same disposable profile.
- The ordinary lab check also exercises its strict TypeScript and both existing browser flows.
- The normal full-renderer `tsc` command cannot resolve `react`, `clsx` and `tailwind-merge` from the bootstrap-installer workspace in this checkout. A separate full renderer check passed with test-only aliases to the actual installed declarations, plus explicit `typeRoots`; no dependencies, lockfiles or production TS configuration were changed. This is not an unqualified pass of the normal full-project command.

Exact logs, source maps, failed attempts and browser captures remain in ignored `ui-lab/.state/cli-native-phase1-20261209/`; the local plan is `.hermes/plans/2026-12-03_013500-desk-cli-view-redesign.md`. No installation, live gateway operation or publication belongs to this phase.
