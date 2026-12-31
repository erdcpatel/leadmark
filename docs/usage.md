# Usage & Configuration Guide

## Configuration (`~/.leadmark/leadmark.properties`)

Edit `~/.leadmark/leadmark.properties` directly or update values inside the **Settings** screen:

```properties
# Works identically on macOS and Windows
data_dir=~/leadmark-data
jira_base_url=https://your-company.atlassian.net/browse/
git_commit_interval_minutes=240
```

On first run, Leadmark automatically creates your workspace structure:

```text
<data-dir>/
├── people/         # Direct reports (1 rolling .md file per person)
├── leads/          # Stakeholders & leads (1 rolling .md file per lead)
├── meetings/       # Recurring team meetings (1 rolling .md file per series)
├── ideas/          # Innovation ideas (IDEA-XXX.md)
├── tasks/
│   ├── active/     # Open, in_progress, waiting_on, on_hold, and hidden backlog tasks
│   └── done/       # Completed tasks with feedback preserved
├── archive/        # Timestamped cleanup snapshots (never hard-deletes)
├── prompts/        # Reusable AI prompt templates (midyear-review.md)
├── .rituals.json   # Daily & weekly ritual state
├── .gitattributes  # LF line-ending normalization
└── AGENT.md        # Operating manual for AI assistants
```

---

## Core Workflows

### Today (Daily Command Center)
- **Needs Attention Strip:** Surfaces overdue tasks and direct reports with no 1-on-1 in >14 days.
- **My Day:** Adaptive filter bar defaults to **`Me`**, shows only team members who actually have tasks in the current view, and automatically collapses into a single `Person (N) ▾` dropdown when 5+ people have tasks.
- **Inline Status Pill:** Change status (`To Do`, `Doing`, `Waiting`, `On Hold`, `Backlog`, `Done…`) right on any row without opening the edit drawer.

### Eisenhower Matrix (`Matrix`)
- Full-height 2×2 grid (`Q1` Do Now, `Q2` Schedule, `Q3` Delegate, `Q4` Backlog) with HTML5 drag-and-drop cross-quadrant moves and in-quadrant priority reordering (`rank`).
- **Inline controls on every row:** Clickable **Status** pill, clickable **`@Assignee`** pill, readable due dates (`Dec 27` with hover tooltip), and `★` My Day toggle.
- **Quick-add per quadrant:** Type directly into `+ Add to Q1–Q4 (Enter)...` at the bottom of any quadrant to auto-set `urgent`/`important` flags.
- **Hidden Backlog:** Set any task's status to **`Backlog`** to park it off `Today` and `Matrix`. View parked tasks under **`Backlog (N)`** and click **Move to Matrix** to restore.
- **Jira Linking:** Attach an optional `jira_id` (linked via `jira_base_url`) and use **Copy for Jira**.

### People, Leads & Meetings
- **2-Minute Pre-Read Card (`People` & `Leads`):** Auto-surfaces overdue/flagged/open tasks, overdue sync badges, open commitments, uncredited ideas, Parking Lot topics, last-log carryover, and 1-click **Prep Note**.
- **Rolling Parking Lot Agenda (`Meetings`):** Clicking **New Meeting Note** auto-pulls Parking Lot topics into `Key Updates / Agenda`. Park undiscussed items anytime via **`→ Park for Next`** inside the live editor (works in Full Screen) or hover **`→ Park`** on saved bullets. Saving sequentially preserves newly parked items while removing only the pulled agenda items.
- **One-Click Tasks from Meetings:** Unlinked action items in a meeting log show a `+ Create Task` button that spawns and links `T-XXX` automatically.
- **Review & Growth Summary:** `[IMPACT]`, `[COACHING]`, and `[CONCERN]` lines auto-promote to the top of `people/<slug>.md`. Use **Copy for AI** to grab a prompt-wrapped review bundle.
- **Auto-Save Drafts & Backlinks:** Drafts auto-save every 600ms; **Linked References (*"Mentioned In"*)** shows tasks, ideas, and notes referencing each entity.

### Innovation Ideas (`Ideas`)
- Capture proposals (`IDEA-XXX`), edit in full screen, promote to linked tasks, or credit the proposer directly in their Review Summary.

### Global Search, Tag Explorer & Quick Capture (`⌘K` / `Ctrl+K`)
- Search across tasks (including Jira IDs), ideas, people, leads, meetings, and notes.
- Filter instantly using tag pills: `[CONCERN]`, `[DECISION]`, `[IMPACT]`, `[COACHING]`.
- Press **Enter** to jump to the top match, or capture using shorthand (`#q1`–`#q4`, `#email`, `#idea`, `@name`).

### Demo Mode (`leadmark --demo`)
- Runs in an isolated sandbox (`~/.leadmark/demo/`, overrideable via `LEADMARK_DEMO_DIR`) with relative-date sample data covering every feature.
- Never modifies your real workspace or `leadmark.properties`.
- Use **Reset Demo** in the top banner anytime to restore clean sample data.

### Local Git & Safe Archiving
- Markdown saves hit disk atomically (`<2ms`).
- Local Git commits run on a configurable batch interval (default **4 hours**) or manually via **Commit Now** in **Settings** (or the sidebar Git badge).
- Cleanup operations never permanently delete files — they move tagged files into `archive/<YYYY-MM-DD-HHMMSS>/`.

---

## AI Agent Parity (`AGENT.md`)

Point any AI coding or chat assistant at your `<data-dir>` (which includes `AGENT.md`) so it follows the exact YAML schemas, sequential ID rules, newest-first ordering, auto-promotion tags, zero-delete archiving, and Git commit discipline.

See [`AGENT.md`](https://github.com/erdcpatel/leadmark/blob/main/AGENT.md) for the complete specification.

---

## Cross-Platform Guarantees

- **LF line endings everywhere:** Reads normalize `\r\n` → `\n`; writes always emit UTF-8 LF with `.gitattributes`.
- **Windows-safe atomic writes:** Temp file + `os.replace()` with short retry backoff on `PermissionError`.
- **Thread-safe Git commits:** In-process lock serializes batched and manual commits.
- **Path-safe:** Uses `pathlib.Path` throughout (handles spaces in macOS/Windows paths).
