## Summary
<!-- What changed and why? -->

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation / Chore
- [ ] Release prep

## Checklist (from `AGENT.md`)
- [ ] Backend lint & tests pass (`cd backend && ruff check leadmark tests && python -m pytest -v`)
- [ ] Frontend lint & build pass (`cd frontend && npx oxlint src && npm run build`)
- [ ] Updated `frontend/dist/` committed (if `frontend/src/` changed)
- [ ] Live UI QA verified in `leadmark --demo` (0 console errors, 0 HTTP >= 400, persistence checked after disk refresh)
- [ ] Mirrored files kept in sync (`LICENSE`, `README.md`, `AGENT.md` ↔ `templates.py`) if applicable
