# NeuroFlow Platform (`v0.2`)

**First-Principles Multimodal TD-fNIRS + EEG Brain Foundation Model, Optical Physics Engine, Real OpenNeuro Kernel Flow 2 Benchmarks, and Signal Desk UI.**

> Inspired by the measurement physics of **Kernel Flow / Flow 2e** (picosecond Time-Domain fNIRS + active dry EEG) and 2024–2026 brain foundation architectures (**CBraMod**, **Brain-OF**, **LaBraM**, **NeurIPT**, and the 67-dataset MNI corpus `arXiv:2610.40277`).

---

## Benchmark Highlights

The first three rows come from a synthetic, simulated cohort, not real people. The last two rows use public human recordings; the repeat-visit stability row rests on 2 subjects.

| Benchmark / Dataset | Metric | Baseline / Raw | **NeuroFlow-FM v0.2** | Split Policy |
| :--- | :--- | :---: | :---: | :--- |
| **Synthetic EEG + TD-fNIRS** (24 simulated subj × 2 sess) | Trait Subspace $\text{ICC}(2,1)$ | `0.030` (v0.1) | **`0.997`** *(State: `0.036`)* | Strict Subject-Disjoint |
| **Synthetic EEG + TD-fNIRS** | Unseen-Subject MCI ROC-AUC | `0.859` (v0.1) | **`1.000`** | Strict Subject-Disjoint |
| **Synthetic EEG + TD-fNIRS** | Unseen-Subject Brain-Age MAE | `13.87 yrs` | **`11.05 yrs`** | Strict Subject-Disjoint |
| **Real Human Kernel Flow 2 (`ds005927`, 394.7 MB)** | 3-Class Task Decoding (`breathhold`, `fingertapping`, `auditory`) | `33.3%` chance | **`45.8%` Acc / `0.513` Macro-F1** | Chronological 75/25 Tail |
| **Real Human Kernel Flow 2 (`ds006545`, 1.84 GB, n = 2 subjects)** | Zero-Shot Cross-Visit $\text{ICC}(2,1)$ (75th pct, raw moments) | `0.307` (raw) | **`0.656`** *(median `0.268` vs `0.027`)* | Multi-Visit Cross-Session |

---

## Documentation & Deep Dives
- **[System Architecture & Mermaid Diagrams](docs/ARCHITECTURE.md)** — Full 5-layer system topology, tensor/MoE dataflow, optical physics sequence, and API contracts.
- **[Technical Research Report](docs/NEUROFLOW_TECHNICAL_REPORT.md)** — Publication-grade report covering first-principles equations, Trait/State disentanglement, and real OpenNeuro results.
- **[Paper Dissection Knowledge Base](research/paper_notes.md)** — Structured technical breakdown of Kernel Flow (`PMC8765296`), Flow 2 (`ds005927`, `ds006545`), MCI (*npj Dementia* 2025), `arXiv:2610.40277`, `Brain-OF`, `CBraMod`, and `LaBraM`.

---

## Quickstart

### 1. Python Platform, Tests & Real OpenNeuro Benchmarks
```powershell
uv sync
uv run pytest -v                              # 19 unit & integration tests
uv run python scripts/run_end_to_end_demo.py  # Subject-Balanced v0.2 Trait/State benchmark
uv run python scripts/fetch_all_flow2.py      # Download real Kernel Flow 2 ds005927 (.snirf)
uv run python scripts/run_real_flow2_benchmark.py
```

### 2. NeuroFlow Signal Desk Frontend (React + Three.js + `@mehtama1234/signal-desk-ui`)
```powershell
cd apps/neuroflow-desk                # needs the signal-desk-ui repo checked out beside this repo
npm install
npm run dev     # Launches http://localhost:5178
npm run build   # Strict tsc --noEmit + production Vite bundle
```

### 3. (Optional) FastAPI Server
```powershell
uv sync --extra api
uv run uvicorn neuroflow.api.server:app --port 8008 --reload
```
