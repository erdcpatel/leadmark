# Changelog

Notable changes to Leadmark are recorded here.

## Unreleased

### 0.1.4
- **CI & GitHub Actions:** Added repository governance and Dependabot configuration, expanded backend CI across Ubuntu, macOS, and Windows with Ruff linting, and upgraded the checkout, setup-python, setup-node, upload-artifact, and download-artifact actions.
- **Release Workflow:** Added installed TestPyPI candidate verification with a test-existing mode to avoid re-uploading an immutable version.

### 0.1.3
- **Documentation & PyPI Landing Page:** Refactored `README.md` (and synced `backend/README.md`) into a concise PyPI landing page with shields.io badges and absolute GitHub URLs. Extracted detailed guides into `docs/installation.md` and `docs/usage.md`.

### 0.1.2
- **Inline Status Pill (`Matrix` & `Today`):** Change task status (`To Do`, `Doing`, `Waiting`, `On Hold`, `Backlog`, `Done…`) right on the row in 1 click without opening the Edit Drawer; selecting `Done…` still opens the Completion Feedback modal.
- **Inline `@Assignee` Pill (`Matrix`):** Reassign tasks directly from any Matrix row (great for fast Q3 delegation).
- **Inline `+ Add` per Quadrant (`Matrix`):** Quickly add tasks directly into `Q1`–`Q4` by pressing `Enter` (auto-sets `urgent`/`important` flags for that quadrant).
- **Dynamic Quick Filters (`Today` → My Day & `Matrix`):** Adaptive filter bar hides people with 0 tasks in the current view and automatically collapses into a single `Person (N) ▾` dropdown when 5+ people have tasks (scales cleanly to 30+ direct reports without wrapping). `Today` defaults to **`Me`** while keeping Needs Attention alerts always visible.
- **Cleaner Matrix Rows:** Removed redundant `U`, `I`, and `✓` micro-buttons (drag-and-drop handles quadrants; `Done…` lives in the Status pill) and formatted due dates as `Dec 27` with a `Due YYYY-MM-DD` tooltip.

### 0.1.1
- **Isolated Demo Mode (`leadmark --demo`):** Explore every feature in `~/.leadmark/demo/` with relative-date sample data and a 1-click **Reset Demo** banner (never touches real workspaces).
- **PWA Support:** Install Leadmark as a standalone desktop window on macOS and Windows (`manifest.webmanifest`, PNG app icons, service worker with offline server-stopped fallback, and sidebar **Install App** button).
- **2-Minute Pre-Read Card (`People` & `Leads`):** Auto-surfaces flagged/open tasks, overdue sync badges, open commitments, uncredited ideas, Parking Lot topics, last-log carryover, and 1-click **Prep Note**.
- **Rolling Parking Lot Agenda (`Meetings`):** Auto-pulls Parking Lot items into new meeting notes, removes only pulled agenda items sequentially on save (zero race condition / preserves newly parked items), adds **`→ Park for Next`** inside the live editor, and hover **`→ Park`** on saved log bullets.
- **CI & AI Standards:** Bumped GitHub Actions to Node 24 + `actions/upload-artifact@v6`, added `query_tags_and_backlinks`, and added mandatory live UI QA + repo engineering standards to `AGENT.md` and `templates.py`.

### 0.1.0 (Initial PyPI Release)
- Local-first work hub backed by plain Markdown + YAML files and local Git (Windows & macOS compatible).
- Daily Command Center (`Today`), Needs Attention alerts, My Day checklist, and Habit Rituals.
- Compact Eisenhower Matrix (`Q1`–`Q4`) with HTML5 drag-and-drop cross-quadrant moves and backward-compatible `rank` reordering, maximize per quadrant, `On Hold` / `Waiting On` / `Done` / hidden `Backlog` filters.
- Direct Reports (`People`), Stakeholders (`Leads`), and Team Meetings (`Meetings`) hubs with inline creation/editing, full-screen editors, auto-save drafts, collapsible old logs, Linked References (*"Mentioned In"*), and one-click `+ Create Task` from unlinked meeting action items.
- Innovation Ideas (`Ideas`) hub with status pipeline, full-screen edit, Promote to Task, and Credit in Review Summary.
- Global Search (`⌘K` / `Ctrl+K`) with instant Tag Explorer pills (`[CONCERN]`, `[DECISION]`, `[IMPACT]`, `[COACHING]`) and Quick Capture shortcuts.
- Jira ID linking and one-click `Copy for Jira` (no API tokens or cloud sync).
- Batched/manual local Git commits (default 4-hour interval) and zero-delete timestamped archive cleanup.
- `leadmark` CLI entry point with bundled frontend assets and PyPI Trusted Publishing workflow.
- Full AI agent operating manual (`AGENT.md`).
