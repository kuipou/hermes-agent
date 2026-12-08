# Hermes UI playground

This is an independent copy of the **real Hermes Desktop renderer**, plus a browser-only fixture harness and CSS editor. It is **not** the installed app and has no running Hermes backend or LLM.

Location: your independent checkout. Upstream main snapshot: `4da9081ca72c55b8ec3d1611f8c900427ddd3946`, including merged typography/custom-skin consistency, sidebar spacing, composer alignment, folded work logs, split-page limits and long-turn transcript fixes; see `UPSTREAM.json` and `UPSTREAM-REVIEW.md`. The browser fixture never executes the updater. Branch: `ui-playground` in https://github.com/kuipou/hermes-agent. This remains the upstream-source baseline for a separately developed opt-in native CLI-view mode, not a claim that the desk-cli feature is already implemented.

## First run on another computer

Install Git and Python 3.12+ (`python3`), then clone the design branch rather than the fork's main branch:

```sh
git clone --depth 1 --branch ui-playground https://github.com/kuipou/hermes-agent.git hermes-ui-playground
cd hermes-ui-playground
python3 -I -B ui-lab/bootstrap-tools.py
python3 -I -B ui-lab/run.py install
python3 -I -B ui-lab/run.py start
```

Windows shortcut: `ui-lab/SETUP-UI-LAB.cmd` performs the first two setup commands. Tool downloads/dependencies are deliberately not committed. The bootstrap regenerates machine-specific paths in `.tools/receipt.json` inside each clone, so do not copy a receipt from another computer.

Native execution is verified on Windows x64. Platform-aware Node/pnpm artifact selection is supplied for Windows/Linux/macOS x64 and ARM64; other native platforms have not been runtime-qualified. Linux requires a compatible glibc environment, not Alpine/musl. The automated Edge browser checks are currently Windows-specific.

## Start / stop

1. Double-click `ui-lab/START-UI-LAB.cmd`.
2. Open **http://127.0.0.1:5186/**, or double-click `ui-lab/OPEN-PREVIEW.cmd`.
3. Keep that command window open while editing. **Ctrl+C in that window** stops only this playground.

Open `ui-lab/Hermes-UI-Playground.code-workspace` in VS Code, or open this root folder in any code editor. Do not open the installed Hermes folder for these edits.

If it reports that the port is in use, first check whether your existing lab is already open at that URL. The launcher deliberately refuses to silently choose a different port.

## Is it HTML?

The browser ultimately displays HTML/DOM and CSS. The editable layout source is **React + TypeScript JSX (`.tsx`)**, not one large HTML file. Components return HTML-like markup. Styling combines regular CSS, redesign CSS custom properties/tokens, and Tailwind utility classes written in `className`.

`apps/desktop/index.html` is only the document shell. Changing that alone does not give you the whole interface. This checkout contains the full renderer source, components, CSS, icons and related assets.

## Kitchen sink: styles and reused components

Open **http://127.0.0.1:5186/?lab=kitchen-sink&shell=redesign**, or click **Kitchen sink ↗** beside the CSS toolbar on the ordinary preview.

- **Components:** imports the real upstream design-system registry and renders its variants/states. Search by name, source, usage or variant, or filter the component families.
- **Design tokens:** native colour/type/spacing/shape/motion/layer specimens read directly from the redesign token CSS, with resolved values and copy-name controls. The light/dark and accent controls use the real native theme path, scoped to this browser's playground origin.
- **Content & layout:** the real shared content/section/settings/notice patterns.
- **CSS & source:** read-only source viewer for every renderer stylesheet, lab CSS and shared UI component file. CSS search includes file contents; click a component's source path to inspect it and copy paths/source.
- **Coverage:** accounts for shared UI files that need host state, network content or other context instead of pretending every component can run standalone.

Use **Open CSS editor** to apply the existing live overrides; token readouts refresh after draft edits. CSS drafts/preferences remain local to this origin. Source editing still happens in your code editor, and no changes are applied to installed Desktop.

Workbench source is under `apps/desktop/ui-lab/`; its optional entry selection is in `apps/desktop/ui-lab-entry.ts`. No production renderer route or component was modified. The aggregate check now includes a focused strict TSX check and an interaction-based kitchen-sink browser suite in addition to the existing playground regression suite.

## Three ways to edit

### 1. Immediate browser CSS experiments

Click **UI LAB / CSS** at the bottom right, or press **Alt+Shift+C**.

- Type CSS in the editor: it applies immediately to this page.
- **Pick an element** lets you select an app element and adds its CSS selector.
- The draft persists only in this browser's storage for the lab origin.
- **Export CSS** downloads the draft. It does not overwrite source files automatically.
- **Clear draft** removes only the browser draft, not your source-file edits.

Do not paste credentials or private information into the CSS editor. It is for styling, not running app/backend operations.

### 2. Persistent CSS overrides

Edit **`ui-lab/overrides.css`** in your editor and save. Vite live-refreshes that file in the browser. It loads after the native renderer styles. The browser draft, when nonempty, is another layer above the source overlay.

This is the simplest reversible place for colours, padding, widths, borders, typography and selectors. Remove a rule to fall back to upstream styling. You can paste exported browser CSS here.

### 3. Full structural/layout edits

Edit the real `.tsx` components under **`apps/desktop/src/`**. Save for Vite/React refresh. Move components, change flex/grid wrappers, adjust Tailwind `className` values, or change the matching CSS.

Useful starting points:

| Area | Source |
|---|---|
| Global styles and utility setup | `apps/desktop/src/styles.css` |
| Redesign styles and design tokens | `apps/desktop/src/app/redesign/` |
| Redesign token entry | `apps/desktop/src/app/redesign/tokens/index.css` |
| Application entry | `apps/desktop/src/main.tsx` |
| Main UI wiring | `apps/desktop/src/app/contrib/wiring.tsx` |
| Chat layouts | `apps/desktop/src/app/chat/` |
| Message and tool components | `apps/desktop/src/components/assistant-ui/` |
| Sidebar primitives | `apps/desktop/src/components/ui/sidebar.tsx` |
| Settings pages | `apps/desktop/src/app/settings/` |
| Editable synthetic examples | `ui-lab/fixtures.ts` |
| Browser-only bridge and disabled operations | `ui-lab/mock-desktop.ts` |
| Browser CSS editor | `ui-lab/editor.ts` |

The complete stylesheet inventory is in `ui-lab/CSS-INVENTORY.md`.

## What stays separate

- Source root: this independent checkout, never your installed Hermes directory.
- UI lab only: loopback `127.0.0.1:5186`, not a LAN listener.
- No separate Electron app, agent, gateway, in-app terminal execution or inference backend is launched by the lab. It runs a local Node/Vite development server.
- Profiles, conversations and tool output shown here are **synthetic fixtures**. They are not your real data.
- The bridge is installed before importing the real app. Gateway sockets are in-memory, not live network connections. Only Vite's local hot-reload socket is real.
- Off-origin app fetches and non-fixture WebSockets are rejected. A local-only browser CSP provides a second network restriction.
- HTTP `/api/*` requests reaching the dev server are refused; there is no backend proxy.
- Local dependency/runtime caches are under this checkout. The compiler's actual temporary directory and home/cache routing are logged before Vite loads. This is a practical browser/source-development boundary, **not an OS-level sandbox for arbitrary code you add to Vite or Node**.
- The installed app, earlier previews, live profiles and remote host are not update targets.
- Backend-only features, account sign-in, real connection changes, model calls, file operations and installation/repair are intentionally unavailable. Some screens need additional explicit read fixtures to be populated. This is for appearance/layout editing, not end-to-end backend qualification.
- If the native UI shows a backend-version/update notice, it refers to the deliberately incomplete fixture, not your installed backend. Dismiss it; do not treat it as an instruction to update the real application. This harness does not advertise full executable gateway compatibility.

## Revert safely

- Browser draft only: **Clear draft**. If CSS hides the editor, open DevTools in an ordinary browser on the lab URL and run the guarded reset below. It removes only the lab's draft, not source files or installed-app preferences.

  ```js
  if (location.origin !== 'http://127.0.0.1:5186') throw new Error('Open the UI lab first');
  localStorage.removeItem('hermes-ui-lab.css-draft.v1');
  location.reload();
  ```
- Source overlay only: remove the rules you added to `ui-lab/overrides.css`.
- Structural edits: review them with `git diff -- apps/desktop/src` **inside this clone**. Use your editor's undo or restore only a specifically selected file after reviewing the diff.
- Do not run `git reset --hard` or `git clean` as a styling reset: those can discard work and the untracked lab harness.
- Nothing is applied to the installed Hermes app automatically. Porting a final design into the live app would be a separate build/install decision.

## Repeat the checks

With the lab running, double-click `ui-lab/CHECK-UI-LAB.cmd`. It runs a focused strict TypeScript check and an assertion-based browser smoke test using a separate, disposable Edge profile. Downloads and reports stay under `ui-lab/.state/`. The test never clears your ordinary browser draft or edits `ui-lab/overrides.css`; its CSS hot-refresh test changes and restores only `ui-lab/hmr-probe.css`.

The qualification records a source fingerprint before testing and compares the source bytes afterward. Reports include actual child environment routing, numeric exits, browser checks and screenshots. It validates the fixture/toolchain contract hashes in `UPSTREAM.json`, rather than requiring Git HEAD to equal the old upstream commit. Ordinary CSS/layout edits, your own commits and shallow clones can therefore be checked. A change to the pinned transport, native preference or toolchain boundary needs deliberate requalification, not an automatic pin refresh.

This verifies the browser layout/editing harness, not packaged Electron parity, all settings pages, production gateway behavior, or OS-level confinement.

## Git workflow

Before pulling updates to the upstream application, stop the preview with Ctrl+C, pull, then start it again before running `check`. This avoids retaining Vite hot-update module identities across an upstream boot-store update. Ordinary CSS/layout editing still uses live refresh.

Browser CSS drafts are local browser storage, not automatically committed. Export/paste them into `ui-lab/overrides.css`, or edit source files directly. Review and commit only your intended source changes:

```sh
git pull --ff-only origin ui-playground
git status
git diff
git add ui-lab/overrides.css
git commit -m "style(ui): adjust colours and spacing [skip ci]"
git push origin ui-playground
```

For structural edits, also stage the specific TSX/CSS files you changed. Commit/push before moving to another computer; pull before continuing there. This is explicit version history, not automatic cloud synchronization. Never add `.tools/`, `.state/`, credentials, browser profiles or `node_modules`. Their ignore rules travel with the branch.

Official Hermes documentation: https://hermes-agent.nousresearch.com/docs
