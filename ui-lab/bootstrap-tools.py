"""Acquire source-pinned portable Node/pnpm in this checkout, not globally."""
from __future__ import annotations

import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import platform
import subprocess
import sys
import tarfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
lock = json.loads((ROOT / "pm" / "lock.json").read_text(encoding="utf-8"))["packages"]

def platform_key(system: str, machine: str) -> str:
    systems = {"win32": "win32", "linux": "linux", "darwin": "darwin"}
    machines = {"amd64": "x64", "x86_64": "x64", "arm64": "arm64", "aarch64": "arm64"}
    if system not in systems or machine.lower() not in machines:
        raise RuntimeError(f"Unsupported platform {system}/{machine}; no tools installed")
    return systems[system] + "-" + machines[machine.lower()]

def specs_for(key: str):
    return lock["node"]["artifacts"][key], next(
        x for x in lock["pnpm"]["artifacts"][key] if "/pnpm/-/pnpm-" in x["url"]
    )

if len(sys.argv) == 3 and sys.argv[1] == "--describe-platform":
    selected = sys.argv[2]
    a, b = specs_for(selected)
    print(json.dumps({"platform": selected, "node": a, "pnpm": b}))
    raise SystemExit(0)
if len(sys.argv) != 1:
    raise SystemExit("Usage: bootstrap-tools.py [--describe-platform PLATFORM]")
if sys.version_info < (3, 12):
    raise SystemExit("Python 3.12 or newer is required for safe archive extraction")
selected = platform_key(sys.platform, platform.machine())
node_spec, pnpm_spec = specs_for(selected)
TOOLS = ROOT / "ui-lab" / ".tools"
DOWNLOADS = TOOLS / "downloads"
TEMP = ROOT / "ui-lab" / ".state" / "tmp"
for directory in (TOOLS, DOWNLOADS, TEMP):
    directory.mkdir(parents=True, exist_ok=True)
for key in ("TMP", "TEMP", "TMPDIR"):
    os.environ[key] = str(TEMP)


def acquire(item):
    name, spec = item
    path = DOWNLOADS / spec["url"].rsplit("/", 1)[-1]
    if not path.exists():
        request = urllib.request.Request(spec["url"], headers={"User-Agent": "Hermes-isolated-UI-lab"})
        with urllib.request.urlopen(request, timeout=90) as response, path.open("xb") as output:
            while chunk := response.read(1024 * 1024):
                output.write(chunk)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != spec["sha256"]:
        raise RuntimeError(f"{name}: pinned SHA-256 mismatch; refusing extraction")
    print(json.dumps({"tool": name, "archive": str(path), "sha256": digest, "verified": True}), flush=True)
    return name, path

with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
    archives = dict(executor.map(acquire, [("node", node_spec), ("pnpm", pnpm_spec)]))
node_name = archives["node"].name
node_dir = TOOLS / node_name.removesuffix(".zip").removesuffix(".tar.xz").removesuffix(".tar.gz")
if not node_dir.exists():
    if node_name.endswith(".zip"):
        with zipfile.ZipFile(archives["node"]) as archive:
            for entry in archive.infolist():
                target = (TOOLS / entry.filename).resolve()
                if not target.is_relative_to(TOOLS.resolve()):
                    raise RuntimeError("Unsafe Node archive member")
            archive.extractall(TOOLS)
    else:
        with tarfile.open(archives["node"]) as archive:
            archive.extractall(TOOLS, filter="data")
pnpm_dir = TOOLS / "pnpm"
if not pnpm_dir.exists():
    pnpm_dir.mkdir()
    with tarfile.open(archives["pnpm"]) as archive:
        archive.extractall(pnpm_dir, filter="data")
node = node_dir / ("node.exe" if sys.platform == "win32" else "bin/node")
pnpm = pnpm_dir / "package" / "bin" / "pnpm.mjs"
assert node.is_file() and pnpm.is_file()
env = dict(os.environ)
for key, suffix in {
    "HOME": "home", "USERPROFILE": "home", "APPDATA": "app-data", "LOCALAPPDATA": "local-app-data",
    "PNPM_HOME": "pnpm-home", "npm_config_cache": "npm-cache", "COREPACK_HOME": "corepack",
}.items():
    directory = ROOT / "ui-lab" / ".state" / suffix
    directory.mkdir(parents=True, exist_ok=True)
    env[key] = str(directory)
env["PATH"] = str(node.parent) + os.pathsep + env.get("PATH", "")
for command in ([str(node), "--version"], [str(node), str(pnpm), "--version"]):
    result = subprocess.run(command, cwd=ROOT, env=env, text=True, capture_output=True, timeout=45)
    print(json.dumps({"command": command, "exit_code": result.returncode, "stdout": result.stdout.strip(), "stderr": result.stderr.strip()}), flush=True)
    result.check_returncode()
receipt = {"node": str(node), "pnpm": str(pnpm), "platform": selected, "node_version": lock["node"]["version"], "pnpm_version": lock["pnpm"]["version"], "temporary_root": str(TEMP)}
(TOOLS / "receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
