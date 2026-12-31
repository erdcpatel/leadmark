# Installation Guide

Leadmark requires **Python 3.13 or newer**. Published packages include the pre-built web interface, so end users do **not** need Node.js or `npm`.

---

## Recommended: `pipx` (Isolated CLI Install)

```bash
pipx install leadmark
leadmark            # Launch your workspace at http://127.0.0.1:9420
leadmark --demo     # Explore all features in an isolated sandbox
```

Upgrade later with:

```bash
pipx upgrade leadmark
```

## Using `pip` in a Virtual Environment

```bash
python -m pip install leadmark
leadmark
```

---

## Install from Source (macOS, Linux & Windows)

The pre-built UI (`frontend/dist/`) is tracked in the repository, so no Node.js build step is needed.

### macOS / Linux

```bash
git clone https://github.com/erdcpatel/leadmark.git
cd leadmark
python3.13 -m venv .venv
source .venv/bin/activate
pip install -e "./backend[dev]"
leadmark
```

### Windows (PowerShell)

```powershell
git clone https://github.com/erdcpatel/leadmark.git
cd leadmark
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -e ".\backend[dev]"
leadmark
```

You can also launch using `python start.py`, `./start.sh`, or `start.bat`.

---

## CLI Options & Ports

```bash
leadmark --help
leadmark --demo              # Isolated sandbox (~/.leadmark/demo/)
leadmark --port 9500         # Bind to a specific port
leadmark --no-browser        # Do not auto-open the browser
```

If default port `9420` is busy, Leadmark automatically selects the next free port. You can also set environment variables:

| Variable | Purpose |
| :--- | :--- |
| `LEADMARK_DATA_DIR` | Override `data_dir` from `leadmark.properties` |
| `LEADMARK_DEMO` | Set to `1` to run in Demo Mode |
| `LEADMARK_DEMO_DIR` | Override the demo sandbox directory |
| `LEADMARK_PORT` | Force a specific HTTP port |
| `LEADMARK_NO_BROWSER` | Set to `1` to suppress opening a browser tab |

API docs are available locally at `http://127.0.0.1:9420/docs`.

---

## Install as a Desktop App (PWA)

Leadmark ships a Web App Manifest (`manifest.webmanifest`) and a lightweight service worker (`sw.js`):

- **Chrome / Edge:** Click **Install App** at the bottom of the left sidebar (or the install icon in the address bar).
- **Safari (macOS):** Choose **File → Add to Dock**.
- The local Python server (`leadmark`) must still be running to read and write files. If it is stopped, Leadmark shows a friendly offline screen with a **Retry Connection** button.

---

## Developer Setup

### Rebuilding the Frontend (`npm` only)

Only required when modifying files under `frontend/src/`:

```bash
cd frontend
npm ci
npm run build
```

Commit the updated `frontend/dist/` alongside UI changes so source-clone users can run without Node.js.

### Hot-Reload Development Mode

Terminal 1 (backend):

```bash
cd backend
uvicorn leadmark.main:app --reload --host 127.0.0.1 --port 9420
```

Terminal 2 (frontend — Vite proxies `/api` to port `9420`):

```bash
cd frontend
npm run dev
```

### Running Tests

```bash
cd backend
python -m pytest -v
```

### Building the PyPI Distributions Locally

```bash
python -m pip install build twine
cd frontend
npm ci
npm run build
cd ..
python scripts/bundle_assets.py
python -m build backend --sdist --wheel --outdir dist
python -m twine check dist/*
```

Automated publishing via PyPI Trusted Publishing is documented in [`RELEASING.md`](https://github.com/erdcpatel/leadmark/blob/main/RELEASING.md).
