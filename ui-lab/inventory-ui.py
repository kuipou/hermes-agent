"""Generate a tracked-source stylesheet index, not a static replacement UI."""
from pathlib import Path
import json
import subprocess

root = Path(__file__).resolve().parents[1]
base = ["git", "--no-optional-locks", "-C", str(root)]
head = subprocess.check_output(base + ["rev-parse", "HEAD"], text=True, encoding="utf-8").strip()
provenance = root / "ui-lab" / "UPSTREAM.json"
if provenance.is_file():
    head = json.loads(provenance.read_text(encoding="utf-8"))["commit"]
files = subprocess.check_output(base + ["ls-files", "apps/desktop/src"], text=True, encoding="utf-8").splitlines()
styles = sorted(p for p in files if p.endswith(".css"))
layouts = sorted(p for p in files if p.endswith(".tsx"))
redesign = [p for p in styles if "/app/redesign/" in p]
lines = ["# Full renderer stylesheet inventory", "", f"Source baseline: `{head}` (independent main checkout).", "", f"Tracked renderer CSS files: **{len(styles)}**. Redesign CSS files: **{len(redesign)}**. React TSX files: **{len(layouts)}**.", "", "All files below are in this independent source tree. Edit them directly for live refresh, or use `ui-lab/overrides.css` for a simpler reversible overlay.", "", "Layout is also expressed through JSX structure and Tailwind className strings in the TSX components. This list is not a claim that all styling lives in a single CSS file. Generated dependency/vendor CSS is not enumerated here.", "", "## Stylesheets", ""]
lines.extend(f"- `{p}`" for p in styles)
lines += ["", "## Structural source areas", "", "- `apps/desktop/src/app/redesign/` — redesigned presentation and tokens", "- `apps/desktop/src/app/chat/` — chat stage and layouts", "- `apps/desktop/src/app/settings/` — real settings pages", "- `apps/desktop/src/app/shell/` — shell behavior", "- `apps/desktop/src/components/assistant-ui/` — message/tool components", "- `apps/desktop/src/components/ui/` — shared HTML/React primitives", "", "Use your editor's project search for visible labels, CSS selectors, token names, or className strings. The native HTML shell is `apps/desktop/index.html`; it does not contain the component tree.", ""]
(root / "ui-lab" / "CSS-INVENTORY.md").write_text("\n".join(lines), encoding="utf-8", newline="\n")
print(json.dumps({"baseline": head, "stylesheets": len(styles), "redesign_stylesheets": len(redesign), "tsx_components": len(layouts), "inventory": str(root / "ui-lab" / "CSS-INVENTORY.md")}))
