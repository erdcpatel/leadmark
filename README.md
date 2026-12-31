# Leadmark

A lightweight, 100% local work hub for engineering managers and tech leads — built on plain Markdown, YAML, and Git with full AI-agent parity.

[![PyPI version](https://img.shields.io/pypi/v/leadmark.svg)](https://pypi.org/project/leadmark/)
[![Python versions](https://img.shields.io/pypi/pyversions/leadmark.svg)](https://pypi.org/project/leadmark/)
[![License: MIT](https://img.shields.io/github/license/erdcpatel/leadmark.svg)](https://github.com/erdcpatel/leadmark/blob/main/LICENSE)

---

## Overview

Leadmark replaces scattered notes, spreadsheets, and cloud lock-in with human-readable local files backed by Git — fast on both **macOS** and **Windows**, with zero external services.

- **Daily Focus (`Today`):** Overdue task and 1-on-1 alerts, adaptive **My Day** filters (defaults to `Me`, scales cleanly to 30+ reports), and inline status updates.
- **Compact Eisenhower Matrix (`Matrix`):** Drag-and-drop `Q1`–`Q4` grid with rank reordering, inline status & `@assignee` pills, per-quadrant quick-add, hidden `Backlog`, and optional Jira links.
- **People, Leads & Meetings:** **2-Minute Pre-Read Card** for 1-on-1s and syncs, **rolling Parking Lot agenda** (auto-pull + `→ Park for Next`), auto-save drafts, backlinks, and one-click `+ Create Task` from meeting actions.
- **AI-Native Storage (`AGENT.md`):** Every task, idea, person, lead, and meeting is a clean `.md` file with strict YAML schemas so any AI assistant can read and update your workspace directly.
- **Built-in Demo & PWA:** Try every feature risk-free with `leadmark --demo`, and install it as a standalone desktop window via your browser.

---

## Installation

```bash
pip install leadmark
```

For `pipx` (recommended for CLI apps), source installs on macOS/Windows, PWA desktop setup, and developer builds, see the **[Installation Guide](https://github.com/erdcpatel/leadmark/blob/main/docs/installation.md)**.

---

## Quickstart

```bash
# Try every feature in an isolated sandbox (never touches real data)
leadmark --demo

# Launch your local workspace at http://127.0.0.1:9420
leadmark
```

Leadmark requires **Python 3.13+**, includes the pre-built web UI (no Node.js needed), and automatically initializes your workspace (`~/leadmark-data` by default) with local Git backups and `AGENT.md`.

---

## Documentation

- **[Installation Guide](https://github.com/erdcpatel/leadmark/blob/main/docs/installation.md)** — `pipx`, source setup, PWA install, ports, tests, and local dev
- **[Usage & Configuration Guide](https://github.com/erdcpatel/leadmark/blob/main/docs/usage.md)** — workflows, `leadmark.properties`, Demo Mode, and `AGENT.md`
- **[AI Agent Manual (`AGENT.md`)](https://github.com/erdcpatel/leadmark/blob/main/AGENT.md)** — strict Markdown/YAML schemas and headless agent skills
- **[Changelog](https://github.com/erdcpatel/leadmark/blob/main/CHANGELOG.md)** — release history
- **[Releasing Guide](https://github.com/erdcpatel/leadmark/blob/main/RELEASING.md)** — PyPI Trusted Publishing checklist
- **[Issue Tracker](https://github.com/erdcpatel/leadmark/issues)** — bug reports and feature requests

---

## License

Licensed under the [MIT License](https://github.com/erdcpatel/leadmark/blob/main/LICENSE).
