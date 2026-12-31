# Contributing to Leadmark

Thank you for contributing! Leadmark is a local-first Python + React work hub with strict Markdown/YAML parity (`AGENT.md`).

## Quick Setup

See [docs/installation.md](docs/installation.md) for full setup and hot-reload instructions.

```bash
git clone https://github.com/erdcpatel/leadmark.git
cd leadmark
python3.13 -m venv .venv
source .venv/bin/activate
pip install -e "./backend[dev]" ruff
```

## Standards & Checks

Before opening a pull request:

1. **Backend lint & tests:**
   ```bash
   cd backend
   ruff check leadmark tests
   python -m pytest -v
   ```
2. **Frontend lint, build & bundle** (use **`npm` only**, never `pnpm`):
   ```bash
   cd frontend
   npx oxlint src
   npm run build
   cd ..
   python scripts/bundle_assets.py
   ```
   Commit the rebuilt `frontend/dist/` whenever `frontend/src/` changes so source-clone users can run without Node.js.
3. **Live UI QA (Demo Mode):** Launch `leadmark --demo`, click through every changed flow, verify **0 console errors** and **0 failed network requests (`HTTP >= 400`)**, confirm persistence after clicking **Refresh**, and click **Reset Demo** afterward.
4. **Keep mirrored files in sync:**
   - `LICENSE` ↔ `backend/LICENSE`
   - `README.md` ↔ `backend/README.md`
   - `AGENT.md` ↔ `backend/leadmark/services/templates.py`

## AI Agent Contributors

Read [`AGENT.md`](AGENT.md) Section 5 for repository engineering and release standards.
