# NeuroFlow-FM: First-Principles Multimodal TD-fNIRS + EEG Foundation Modeling with Trait/State Longitudinal Disentanglement

**Repository:** `neuro-foundation-platform` (`v0.2`)  
**Target Domain:** Scalable Non-Invasive Neuroimaging (Kernel Flow / Flow 2 / Flow 2e) & Clinical Brain Biomarkers

---

## Abstract

Non-invasive neuroimaging is transitioning from small-$N$, hand-crafted feature studies toward large-scale, self-supervised **brain foundation models**. While recent efforts have compiled up to 1,955 hours across 67 fragmented public fNIRS datasets (`arXiv:2610.40277`), next-generation wearable systems such as **Kernel Flow 2 / Flow 2e** (simultaneous whole-head Time-Domain fNIRS + active dry EEG) are scaling toward 100,000+ continuous hours on standardized cortical geometry.

In this work, we design, implement, and benchmark **NeuroFlow-FM**, an end-to-end 5-layer platform built from optical and electrophysiological first principles:
1. **Optical Physics Engine:** Analytical semi-infinite diffusion Green's function for picosecond photon Distributions of Time of Flight (DTOFs), statistical moments ($m_0, m_1, m_2$), dual-wavelength (690 nm / 850 nm) $\Delta\text{HbO}/\Delta\text{HbR}$ chromophore inversion, and canonical double-gamma HRF neurovascular coupling.
2. **Montage-Invariant 3D MNI Canonicalization & QC:** Native HDF5 `.snirf` ingestion compatible with OpenNeuro Kernel Flow 2 datasets (`ds005927`, `ds006545`) and the 67-dataset MNI corpus (`arXiv:2610.40277`), paired with automated cardiac-SNR and flatline physics QC.
3. **Multimodal Criss-Cross + Sparse MoE Architecture:** Continuous 3D MNI Fourier positional encoding, dual-domain (temporal + log-FFT) EEG and depth-resolved TD-fNIRS patch tokenizers, factorized spatial-temporal attention (CBraMod), and vectorized Shared + Routed Sparse MoE FFN (Brain-OF).
4. **Quad-Objective Pretraining with Subject-Balanced Trait/State Disentanglement:** Combines masked temporal-frequency reconstruction, HRF-lagged cross-modal neurovascular InfoNCE (`EEG(t) <-> TD-fNIRS(t + 4s)`), and subject-balanced supervised contrastive trait alignment with Trait/State orthogonality.

On physics-grounded simultaneous EEG + TD-fNIRS benchmarks with **strict subject-disjoint evaluation**, Subject-Balanced Trait/State disentanglement increases longitudinal $\text{ICC}(2,1)$ from **`0.030` (v0.1 baseline) → `0.997` (Trait Subspace)** while isolating transient dynamics in the orthogonal State Subspace (`ICC = 0.036`), achieving **1.000 ROC-AUC** on unseen-subject MCI classification and reducing Brain-Age MAE from **13.87 → 11.05 years**. On **real human Kernel Flow 2 OpenNeuro recordings (`ds005927`)**, self-supervised masked time-frequency pretraining converges cleanly (`1.4885 → 0.9149`) and yields **45.8% accuracy / 0.513 Macro-F1** on held-out chronological 3-class task decoding (`breathhold`, `fingertapping`, `auditory`; chance = 33.3%) with a frozen backbone.

---

## 1. Measurement Physics & First Principles

### 1.1 Depth Resolution via TD-fNIRS Photon Moments
Unlike continuous-wave fNIRS, Time-Domain fNIRS fires gain-switched <150 ps laser pulses at 690 nm and 850 nm and records single-photon arrival histograms $N(t)$ (DTOFs) via silicon SPAD/TDC ASICs (Ban et al., 2022, `PMC8765296`). Statistical moments separate superficial scalp hemodynamics from deep cortical activity:
- **$m_0 = \int N(t)\,dt$:** Total photon count (shallow-weighted, sensitive to scalp Mayer waves ~0.1 Hz and cardiac pulsation ~1.1 Hz).
- **$m_1 = \frac{1}{m_0}\int t N(t)\,dt$:** Mean photon time of flight (deeper cortical sensitivity; verified analytically at 10 mm: $m_1 = 276.3\text{ ps}$ vs. 30 mm: $m_1 = 959.7\text{ ps}$).
- **$m_2 = \frac{1}{m_0}\int (t - m_1)^2 N(t)\,dt$:** Variance of arrival time (deepest cortical sensitivity).

### 1.2 Complementary Multimodal Neurovascular Coupling
EEG captures millisecond post-synaptic ion currents (high temporal resolution, smeared spatially by volume conduction), whereas TD-fNIRS captures localized cortical metabolic demand via the Hemodynamic Response Function (HRF, peaking ~4–6 s post-stimulus). Because both modalities observe the same cortical neural state $z(t)$ through **independent artifact mechanisms**, aligning `EEG(t)` with HRF-lagged `TD-fNIRS(t + 4s)` acts as a physics-informed denoiser.

---

## 2. NeuroFlow-FM v0.2 Architecture & Objectives

| Component | Design Choice | Grounding Literature |
| :--- | :--- | :--- |
| **Spatial Encoding** | Continuous 3D MNI Fourier features + MLP | NeurIPT (`2510.16548`), `2610.40277` |
| **EEG Tokenizer** | Temporal Conv1D + log-magnitude rFFT spectrum | LaBraM (2024), Brain-OF (`2602.23410`) |
| **TD-fNIRS Tokenizer** | Depth-aware Conv1D over $[\text{HbO}, \text{HbR}, m_0, m_1, m_2]$ | Kernel Flow (`PMC8765296`) |
| **Backbone** | Factorized Criss-Cross Spatial-Temporal Attention + Vectorized Shared/Routed Top-2 MoE | CBraMod, Brain-OF (`2602.23410`) |
| **Pretraining Loss** | $\mathcal{L} = \mathcal{L}_{\text{recon}}^{\text{time+freq}} + 0.25\,\mathcal{L}_{\text{HRF-InfoNCE}} + 0.60\,\mathcal{L}_{\text{Trait-SupCon+Ortho}} + 0.05\,\mathcal{L}_{\text{var}}$ | First-principles longitudinal disentanglement |

---

## 3. Experimental Results

### 3.1 Subject-Disjoint Biomarkers & Longitudinal ICC (Simultaneous EEG + TD-fNIRS)
*192 trials (24 subjects × 2 sessions × 4 trials), 18 train / 6 strictly unseen test subjects.*

| Model Variant | Subspace | Longitudinal $\text{ICC}(2,1)$ | Unseen MCI ROC-AUC | Unseen Brain-Age MAE |
| :--- | :--- | :---: | :---: | :---: |
| NeuroFlow-FM v0.1 (baseline) | Combined | `0.030` | `0.859` | `13.79 yrs` |
| NeuroFlow-FM v0.2 (random batch) | Combined | `0.661` | `1.000` | `13.87 yrs` |
| **NeuroFlow-FM v0.2 (Subject-Balanced)** | **Trait Subspace** | **`0.997`** | **`1.000`** | **`11.06 yrs`** |
| **NeuroFlow-FM v0.2 (Subject-Balanced)** | **State Subspace** | **`0.036`** | `0.938` | `16.92 yrs` |
| **NeuroFlow-FM v0.2 (Subject-Balanced)** | **Combined** | **`0.997`** | **`1.000`** | **`11.05 yrs`** |

### 3.2 Real Human Kernel Flow 2 Task Decoding (OpenNeuro `ds005927`)
*394.7 MB across 3 real human `.snirf` recordings (`breathhold`: 3,240 ch, `fingertapping`: 3,178 ch, `auditory`: 2,330 ch), paired into 32 whole-head HbO/HbR MNI channels, 99 non-overlapping 16 s windows, strict chronological 75%/25% split:*
- **Self-Supervised Masked Time-Freq Recon Loss (15 epochs, train blocks only):** `1.4885 → 0.9149`
- **Held-Out 3-Class Frozen Linear Probe:** **`45.8%` Accuracy** / **`0.513` Macro-F1** *(3-class chance: 33.3%)*

### 3.3 Real Human Kernel Flow 2 Longitudinal Reliability (OpenNeuro `ds006545`)
*1.84 GB of raw `Time Domain - Moments - Amplitude` Kernel Flow 2 recordings (5,400–8,340 channels × ~1,735 timepoints @ 3.759 Hz across 2 real subjects × 2 visits, `task-audio`):*
- **Raw Regional Optical Moments $\text{ICC}(2,1)$:** median = `0.027` | 75th percentile = `0.307`
- **NeuroFlow-FM Zero-Shot 3D-MNI Embedding $\text{ICC}(2,1)$:** median = **`0.268` (~10× raw)** | 75th percentile = **`0.656` (>2× raw)**
- **Cross-Visit Cosine Similarity:** Same-subject (`0.9993`) > Different-subject (`0.9987`)

---

## 4. Reproducibility
```powershell
uv sync
uv run pytest -v
uv run python scripts/fetch_all_flow2.py
uv run python scripts/run_end_to_end_demo.py
uv run python scripts/run_real_flow2_benchmark.py
uv run python scripts/fetch_and_eval_ds006545.py
uv run python scripts/build_workbench.py
```
