# NeuroFlow Platform

An end-to-end, first-principles **multimodal TD-fNIRS + EEG brain foundation model & biomarker platform**, built around the measurement physics of Kernel Flow / Flow 2e and state-of-the-art 2024–2026 brain foundation architectures (CBraMod, Brain-OF, LaBraM, NeurIPT).

## Architecture Layers
1. **Physics & Optical Engine (`src/neuroflow/physics/dtof.py`)** — Analytical time-domain diffusion Green's function for photon Distributions of Time of Flight (DTOFs), statistical moments ($m_0, m_1, m_2$), dual-wavelength (690 nm / 850 nm) $\Delta\text{HbO}/\Delta\text{HbR}$ chromophore inversion, and canonical double-gamma HRF neurovascular coupling.
2. **SNIRF & MNI Canonicalizer (`src/neuroflow/data/`)** — Native HDF5 `.snirf` loader compatible with Kernel Flow 2 OpenNeuro datasets (`ds005927`, `ds006545`), automated physics QC gate (cardiac SNR, flatline/photon-count checks), 3D MNI coordinate projection, and a physics-grounded simultaneous EEG + TD-fNIRS generator.
3. **NeuroFlow-FM (`src/neuroflow/models/neuroflow_fm.py`)** — Multimodal PyTorch foundation model combining:
   - Continuous 3D MNI Fourier+MLP positional encoding
   - Any-resolution EEG (temporal-spectral) & TD-fNIRS (depth-resolved moment/hemodynamic) patch tokenizers
   - Criss-Cross factorized Spatial-Temporal Transformer + Modality-Aware Sparse MoE FFN
   - Tri-objective self-supervised pretraining: Masked Temporal-Frequency Reconstruction + HRF-Lagged Cross-Modal Neurovascular Alignment + Subject-Disentanglement Contrastive Loss
4. **Biomarker & Reliability Suite (`src/neuroflow/eval/metrics.py`)** — Strict subject-disjoint splits, Intraclass Correlation Coefficient ($\text{ICC}(2,1)$ / $\text{ICC}(3,1)$), Brain-Age MAE, and ROC-AUC clinical probes.
5. **Research Knowledge Base (`research/paper_notes.md`)** — End-to-end first-principles dissection of Kernel Flow, Flow2 Reliability, MCI Biomarker, and SOTA brain foundation model papers.

## Quickstart
```powershell
uv sync
uv run pytest -v
uv run python scripts/run_end_to_end_demo.py
```
