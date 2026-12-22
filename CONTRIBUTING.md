# Contributing to NeuroFlow Platform

Thank you for helping build open, repeatable brain-measurement software!

## Before You Start
1. Read [`AGENTS.md`](AGENTS.md) for the complete repository layout, build commands, and single-source provenance rules.
2. Keep all user-facing copy in **plain everyday English** — no jargon, no clichés, and honest dashed/hatched representation for unmeasured clinical claims.
3. Follow the **Sense-to-Silicon editorial visual standard** (warm archival paper, espresso ink, no green in charts, strict one-rust-mark focal restraint).

## Pull Request Checklist
- [ ] All backend unit, streaming, physics, and API tests pass (`.\.venv\Scripts\pytest -q`).
- [ ] If benchmark numbers changed, regenerate `dashboard/provenance_registry.json` (`python scripts/build_provenance_registry.py`).
- [ ] Frontend builds cleanly with zero TypeScript errors (`cd apps/neuroflow-desk && npm run build`).
- [ ] Unified static site rebuilt (`python scripts/build_public_site.py`) and verified with `0` Playwright runtime page errors.
- [ ] Never commit raw `.snirf`, `.edf`, `.pt`, or patient PHI files.
