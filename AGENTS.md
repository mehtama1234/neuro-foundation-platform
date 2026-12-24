# AGENTS.md — NeuroFlow Platform Operating Guide

This file is the authoritative map and contract for AI coding agents and human contributors working in `neuro-foundation-platform`.

---

## 1. Repository Architecture Map

```text
neuro-foundation-platform/
├── src/neuroflow/                 # Core Python package (physics, data, AI, streaming, clinical, API)
│   ├── physics/dtof.py            # Analytical picosecond Time-of-Flight (DTOF) & chromophore solver
│   ├── data/                      # OpenNeuro SNIRF/EEG loaders, 3D MNI-152 projection, cardiac QC
│   ├── models/neuroflow_fm.py     # NeuroFlow-FM v0.2 (Criss-Cross 3D Attention + Sparse Top-2 MoE)
│   ├── streaming/lsl_bridge.py    # Real-time LSL hardware bridge + O(1) 8-second circular ring buffer
│   ├── clinical/trial_simulator.py# Parametric Phase II/III CNS trial enrichment & power calculator
│   └── api/server.py              # Hardened FastAPI server (singleton model cache, 25 MB HDF5 guard,
│                                  # optional X-API-Key enterprise auth, zero-PHI audit_log.jsonl)
├── apps/neuroflow-desk/           # React + Vite + Three.js + @mehtama1234/signal-desk-ui v0.5.0
│   └── src/components/            # 5 interactive rooms (Story, FieldGuide, Mechanism, Control, Decision)
├── dashboard/                     # Single-source JSON telemetry & provenance_registry.json
├── decks/                         # Generated HTML + PDF executive & architecture decks
├── docs/                          # Technical report, ARCHITECTURE.md, CLINICAL_PROTOCOL_SAP.md, Booklet
├── scripts/                       # Reproducible build, benchmark, DDP training, and site assembly scripts
├── configs/                       # Distributed training configs (e.g. scale_100k_h100.yaml)
├── site/                          # Unified static build output deployed to GitHub Pages
├── tests/                         # 19 unit, streaming, physics, and API concurrency tests
├── Dockerfile.api                 # Production container for FastAPI runtime
├── docker-compose.yml             # One-command VPC stack (FastAPI + static Signal Desk)
└── render.yaml                    # Cloud deployment blueprint
```

---

## 2. Single-Source-of-Truth & Quality Invariants

1. **Zero Drift (`dashboard/provenance_registry.json`):**
   - Never hardcode divergent clinical or benchmark numbers across the UI, API, decks, or whitepaper.
   - Regenerate via `python scripts/build_provenance_registry.py` whenever benchmark outputs change.
2. **Honest Clinical Boundaries:**
   - Unrun prospective hospital trials, FDA clearance, and 100k-hour ceilings MUST always be drawn as **dashed/hatched open gates** — never filled bars or green checkmarks.
3. **Sense-to-Silicon Editorial Visual Discipline:**
   - Warm archival paper (`#f4ede1` / `#fbf8f2`), warm sand (`#ece3d3`), espresso ink (`#211a16`), muted taupe (`#54493f`).
   - **No green** in charts or badges.
   - **Strict One-Rust-Mark Restraint:** Reserve terracotta rust (`#9b4019` / `#9a4a22`) for **one focal element** per visual/slide.
4. **Plain-English Clarity:**
   - Write in everyday words anyone without a neuroscience or AI background can understand. Avoid clichés and unexplained acronyms.
5. **House kit (`vendor/house-kit/`):** The decks and booklet link the vendored house kit (tokens, self-hosted fonts, drawkit) from `site/house-kit/`; the app uses signal-desk-ui tokens. See `docs/house-style/README.md`. Figure evidence labels are exactly Measured, Simulated, Planning estimate, Assumed, Not known; "Illustrative" only for drawings.
6. **Signal Desk UI Chart Guards (`PictureDataError`):**
   - `@mehtama1234/signal-desk-ui/charts` strictly validates invariants at runtime (e.g. `Dumbbell` bounds, `SankeyFlow` matching stage labels). Always verify with headless Playwright and assert `Page errors: 0`.

---

## 3. Exact Verification & Build Commands

### Backend Tests (19/19 must pass)
```powershell
.\.venv\Scripts\pytest -q
```

### Rebuild All Decks, Booklet & Frontend
```powershell
python scripts/build_house_figures.py      # house-style figures (FIG. 1 system drawing, FIG. 2 stability chart)
python scripts/build_neuroflow_deck.py
python scripts/build_architecture_deck.py
python scripts/build_neuroflow_booklet.py

cd apps/neuroflow-desk
npm install --ignore-scripts   # Required on Windows due to signal-desk-ui case-sensitivity
npm run build                  # Strict tsc --noEmit + Vite bundle

cd ../..
python scripts/build_public_site.py
```

### Distributed Training Smoke Test
```powershell
.\.venv\Scripts\python scripts/train_distributed.py --smoke-test
```

### Git Push on Windows (TLS note)
```powershell
git -c http.sslBackend=openssl push origin master
```
