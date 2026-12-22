# NeuroFlow Platform (`v1.1`)

**End-to-End Multimodal TD-fNIRS + EEG Brain Foundation Model, Optical Physics Engine, Real OpenNeuro Kernel Flow 2 Benchmarks, Hardened FastAPI Runtime, and Interactive Signal Desk UI.**

- **Live Signal Desk App:** [https://mehtama1234.github.io/neuro-foundation-platform/](https://mehtama1234.github.io/neuro-foundation-platform/)
- **12-Slide Investor & Product Deck (+ PDF):** [https://mehtama1234.github.io/neuro-foundation-platform/deck/](https://mehtama1234.github.io/neuro-foundation-platform/deck/)
- **8-Slide Architecture & System Design Deck (+ PDF):** [https://mehtama1234.github.io/neuro-foundation-platform/architecture-deck/](https://mehtama1234.github.io/neuro-foundation-platform/architecture-deck/)
- **6-Chapter Executive Whitepaper (+ PDF):** [https://mehtama1234.github.io/neuro-foundation-platform/booklet/](https://mehtama1234.github.io/neuro-foundation-platform/booklet/)
- **Agent-Ready Operating Guide:** [`AGENTS.md`](AGENTS.md)

> Inspired by the measurement physics of **Kernel Flow / Flow 2e** (picosecond Time-Domain fNIRS + active dry EEG) and 2024–2026 brain foundation architectures (**CBraMod**, **Brain-OF**, **LaBraM**, **NeurIPT**, and the 67-dataset MNI corpus `arXiv:2610.40277`). Built with `@mehtama1234/signal-desk-ui` (`v0.5.0`) and Sense-to-Silicon editorial standards.

---

## Interactive Frontend Surfaces (4 Rooms + Executive Artifacts)

1. **Room 1 — Story (`#story`):** Asymmetric editorial hero, clickable Ruled Provenance Answer Sheet, 4-tile Platform Worktools Dock, playable `PhotonPulseHero`, `OpticalWindowPlate` (`690 / 805 / 850 nm`), `CrissCrossMoEPlate` (Top-2 sparse router), `DataScalePlate`, `TrialTimelinePlate`, `RevealPair`, and `<EvidenceKindMatrix>`.
2. **Room 2 — Mechanism (`#mechanism`):** `NeurovascularDiagram` (+4.5 s HRF scrubber), `<SankeyFlow>`, `<Scatter>`, `<ChordDiagram>`, `<BumpChart>`, `<ParallelCoords>`, `<DotPlot>`, `<ScoreRadar>`, `<SlopeChart>`, `ExplodedChain3D`, `DataFlowTrace`, `LineChart`, `Dumbbell`, `FalsifierGauge`, and `AdjacencyMatrix`.
3. **Room 3 — Control (`#control`):** `LivePipelineStrip` (6-stage clickable state machine + 265 ms SLA), `CorticalTopomapSVG`, 4-layer `HeadsetCutawaySVG`, `<Beeswarm>` + visit ridgelines, `<Treemap>` + Sunburst, `<CalendarHeat>`, `<Bullet>`, `<BarChart>`, 60-Sensor Heartbeat Sieve, 4-Channel Oscilloscope, Three.js `CorticalAtlas3D`, and `.snirf` dropzone.
4. **Room 4 — Decision (`#decision`):** Interactive Phase II/III Clinical Trial Enrichment Calculator, `<FanChart>` (`VzHOP`), 8-station `ToolchainGovernancePlate`, `<HeatGrid>`, `<StackedArea>`, `<Waterfall>`, `<Funnel>`, `<TwoByTwo>`, and `SpecialistSignOffGate` (`0/4` clinical seals).

---

## Benchmark Highlights

The first three rows come from a synthetic, simulated cohort, not real people. The last three rows use public human OpenNeuro recordings; repeat-visit stability rests on `n = 2` subjects.

| Benchmark / Dataset | Metric | Baseline / Raw | **NeuroFlow-FM v0.2** | Split Policy |
| :--- | :--- | :---: | :---: | :--- |
| **Synthetic EEG + TD-fNIRS** (24 simulated subj × 2 sess) | Trait Subspace $\text{ICC}(2,1)$ | `0.030` (v0.1) | **`0.997`** *(State: `0.036`)* | Strict Subject-Disjoint |
| **Synthetic EEG + TD-fNIRS** | Unseen-Subject MCI ROC-AUC | `0.859` (v0.1) | **`1.000`** | Strict Subject-Disjoint |
| **Synthetic EEG + TD-fNIRS** | Unseen-Subject Brain-Age MAE | `13.87 yrs` | **`11.05 yrs`** | Strict Subject-Disjoint |
| **Real Human Kernel Flow 2 (`ds005927`, 394.7 MB)** | 3-Class Task Decoding (`breathhold`, `fingertapping`, `auditory`) | `33.3%` chance | **`45.8%` Acc / `0.513` Macro-F1** | Chronological 75/25 Tail |
| **Real Human Kernel Flow 2 (`ds006545`, 1.84 GB, n = 2)** | Zero-Shot Cross-Visit $\text{ICC}(2,1)$ (75th pct, raw moments) | `0.307` (raw) | **`0.656`** *(tuned `0.981`)* | Multi-Visit Cross-Session |
| **Real Paired EEG + fNIRS (`ds004514`)** | Zero-Shot Cross-Modal Alignment Cosine | — | **`0.9772`** | Real Paired Recordings |

---

## Documentation & Governance
- **[System Architecture & Mermaid Diagrams](docs/ARCHITECTURE.md)** — Full 5-layer topology, tensor/MoE dataflow, optical physics sequence, and API contracts.
- **[Clinical Protocol & FDA SAP Kit](docs/CLINICAL_PROTOCOL_SAP.md)** — Pre-registered statistical analysis plan and 4-specialist sign-off checklist.
- **[Technical Research Report](docs/NEUROFLOW_TECHNICAL_REPORT.md)** — First-principles equations, Trait/State disentanglement, and real OpenNeuro results.
- **[Paper Dissection Knowledge Base](research/paper_notes.md)** — Kernel Flow (`PMC8765296`), Flow 2 (`ds005927`, `ds006545`), MCI (*npj Dementia* 2025), `arXiv:2610.40277`, `Brain-OF`, `CBraMod`, and `LaBraM`.

---

## Quickstart

### 1. Python Platform, Tests & Real OpenNeuro Benchmarks
```powershell
uv sync
uv run pytest -v                              # 19 unit, streaming & API concurrency tests
uv run python scripts/train_distributed.py --smoke-test
uv run python scripts/build_provenance_registry.py
uv run python scripts/build_neuroflow_deck.py
uv run python scripts/build_neuroflow_booklet.py
```

### 2. NeuroFlow Signal Desk Frontend (React + Three.js + `@mehtama1234/signal-desk-ui`)
```powershell
cd apps/neuroflow-desk
npm install --ignore-scripts
npm run dev     # Launches http://localhost:5178
npm run build   # Strict tsc --noEmit + production Vite bundle
cd ../..
python scripts/build_public_site.py
```

### 3. Production FastAPI Runtime (Docker or Local)
```powershell
docker compose up --build                     # Hardened FastAPI + static Signal Desk
# Or locally:
uv run uvicorn neuroflow.api.server:app --port 8008 --reload
```
