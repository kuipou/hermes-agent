"""Run a UI-lab command with this clone's generated portable-tool receipt."""
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
LAB = ROOT / "ui-lab"
commands = {"install": "install.mjs", "start": "start.mjs", "check": "check.mjs", "verify": "verify-ui.mjs"}
if len(sys.argv) != 2 or sys.argv[1] not in commands:
    raise SystemExit("Usage: python3 ui-lab/run.py install|start|check|verify")
receipt_path = LAB / ".tools" / "receipt.json"
if not receipt_path.is_file():
    raise SystemExit("Run python3 ui-lab/bootstrap-tools.py first")
receipt = json.loads(receipt_path.read_text(encoding="utf-8"))
node = Path(receipt["node"]).resolve()
if not node.is_relative_to((LAB / ".tools").resolve()) or not node.is_file():
    raise SystemExit("Tool receipt is not valid for this clone; rerun bootstrap-tools.py")
try:
    result = subprocess.run([str(node), str(LAB / commands[sys.argv[1]])], cwd=ROOT)
except KeyboardInterrupt:
    raise SystemExit(130)
raise SystemExit(result.returncode)
