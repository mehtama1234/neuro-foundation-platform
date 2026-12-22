# Changelog

All notable releases of `neuro-foundation-platform` are documented here.

## [1.1.0] — 2026-12-22
### Added
- **Agent-Ready & Enterprise Repo Suite:** Added `AGENTS.md`, `CLAUDE.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and `LICENSE` (MIT).
- **Plain-English Field Guide Room (`#guide`):** Problem & 4 Physical Walls, State of the Art comparison, bespoke SVG Plates V & VI, 1-click sample scan, 3–5 Year Outlook, Commercial Value-Flow diagram, and Open Benchmark Leaderboard.
- **8-Slide Architecture & System Design Deck (`/architecture-deck/` + PDF):** Plain-English hand-crafted SVG diagrams covering all 5 layers, `O(1)` ring buffer, quality gate, 3D MNI adapter, Criss-Cross + Top-2 MoE, Trait/State split, provenance ledger, and H100 DDP scaling.
- **12-Slide Investor & Product Deck (`/deck/` + PDF)** and **6-Chapter Executive Whitepaper (`/booklet/` + PDF)**.
- **Enterprise API Hardening:** Optional `X-API-Key` authentication (`NEUROFLOW_API_KEY`), zero-PHI `dashboard/audit_log.jsonl`, and `GET /api/community/leaderboard`.
- **Signal Desk UI v0.5.0 Visual Boards (`v16–v25`):** `OpticalWindowPlate`, `SankeyFlow`, `CorticalTopomapSVG`, `Scatter`, `HeadsetCutawaySVG`, `FanChart`, `CrissCrossMoEPlate`, `ChordDiagram`, `Beeswarm`, `BumpChart`, `Treemap`, `ToolchainGovernancePlate`, `WorktoolsRibbon`, `ParallelCoords`, `HeatGrid`, `CalendarHeat`, `StackedArea`.

### Fixed
- `docker-compose.yml` now mounts `./dashboard` read-write (for audit & feedback logs), forwards `NEUROFLOW_API_KEY`, and serves the unified `./site` bundle (including `/deck/`, `/architecture-deck/`, and `/booklet/`).

## [1.0.0] — 2026-12-09
- Initial production release: analytical DTOF physics engine, real OpenNeuro Kernel Flow 2 (`ds005927`, `ds006545`) & paired EEG+fNIRS (`ds004514`) benchmarks, `NeuroFlow-FM v0.2`, single-source `provenance_registry.json`, LSL streaming bridge, PyTorch DDP trainer, FastAPI server, and 4-room Signal Desk UI.
