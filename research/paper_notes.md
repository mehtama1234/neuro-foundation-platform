# Research Paper Dissection Knowledge Base (First Principles)

This living document synthesizes the primary peer-reviewed papers and 2024–2026 preprints underlying the **NeuroFlow Platform** (Tracks A & B of the Northstar Blueprint).

---

## Track A: Kernel Hardware, Optical Physics & Clinical Biomarkers

### 1. Ban et al. (2022) — *Kernel Flow: a high channel count scalable TD-fNIRS system*
- **Citation:** *Journal of Biomedical Optics*, Jan 2022 (`PMC8765296`, `PMID: 35043610`).
- **Core Innovation:** Shrinks room-sized rack-mounted time-domain fNIRS benches into a wearable 52-module whole-head headset.
- **Physics & Hardware Specs:**
  - Dual-wavelength gain-switched picosecond lasers: **690 nm** ($\text{HbR}$-dominant) and **850 nm** ($\text{HbO}$-dominant), pulse width **<150 ps**.
  - Custom silicon ASIC single-photon avalanche diode (SPAD) detectors + integrated Time-to-Digital Converters (TDCs) arranged hexagonally (6 detectors around 1 central source per module).
  - Records full **Distribution of Times of Flight (DTOF)** histograms per channel, enabling **moment extraction** ($m_0$ total count, $m_1$ mean ToF, $m_2$ variance) to separate superficial scalp hemodynamics from deep cortical hemodynamics.
- **Platform Implementation:** Modeled directly in `src/neuroflow/physics/dtof.py`.

### 2. Chekin et al. (2025) & Dubois et al. (2024) — *Flow 2 Architecture & Longitudinal Reliability*
- **Open Datasets:** OpenNeuro `ds005927` (`Flow2-Chekin2025`: finger tapping, breath-holding, auditory tasks in `.snirf`) and `ds006545` (`Reliability-Dubois2024`: multi-visit, cross-headset reliability).
- **Key Takeaway:** Test-retest **Intraclass Correlation Coefficient (ICC)** across visits and headsets is the make-or-break metric for clinical neuroimaging. Good-to-excellent ICC on regional $\text{HbO}/\text{HbR}$ and functional connectivity proves wearable TD-fNIRS can track longitudinal brain states (not just group averages).
- **Platform Implementation:** Native `.snirf` HDF5 ingestion in `src/neuroflow/data/snirf_loader.py` and Shrout & Fleiss $\text{ICC}(2,1)$ in `src/neuroflow/eval/metrics.py`.

### 3. Kernel Clinical Biomarkers — Ketamine (2023) & MCI (*npj Dementia*, 2025)
- **Ketamine (*Scientific Reports*, 2023):** Demonstrated that wearable TD-fNIRS captures acute cerebrovascular hemodynamic shifts from subanesthetic ketamine in real clinical settings.
- **MCI (*npj Dementia*, 2025):** 50 MCI vs. 51 age-matched healthy controls performing brief verbal fluency & N-back tasks:
  - Self-report alone: **AUC = 0.76**
  - Self-report + behavioral: **AUC = 0.79**
  - Self-report + behavioral + **TD-fNIRS neural features**: **AUC = 0.92**
- **Platform Takeaway:** Multimodal fusion (neural + behavioral) yields a massive diagnostic jump (+0.13 AUC) even with small $N$; scaling with pretrained foundation embeddings unlocks even stronger generalization.

---

## Track B: Brain Foundation Models (2024–2026)

### 4. *Towards fNIRS Foundation Models* (`arXiv:2610.40277`, Oct 2026)
- **Contribution:** Curated **67 public fNIRS datasets** totaling **1,955 hours** across **2,798 participants**, projecting every heterogeneous optode layout into standardized **3D MNI coordinates** (`github.com/sposso/fnirs-datasets`).
- **Strategic Insight:** All 67 public academic fNIRS datasets combined = 1,955 hours. Kernel's 100,000-hour target is **~50x larger** on a single standardized multimodal sensor geometry.
- **Architectural Implication:** Standardizing every sensor into 3D MNI coordinates allows pretraining on public data and transferring to Kernel Flow 2 / Flow 2e.

### 5. *CBraMod* (2024/2025) & *LaBraM* (2024)
- **LaBraM:** Showed that raw EEG time-series tokenization benefits enormously from **spectral/Fourier representation** (not just raw time-domain MSE).
- **CBraMod:** Proved that full spatio-temporal self-attention ($O(C^2 P^2)$) is both computationally wasteful and structurally misaligned with brain signals; **Criss-Cross factorized attention** (parallel/alternating spatial attention across channels $C$ + temporal attention across patches $P$) scales linearly in $C + P$ and improves BCI decoding.

### 6. *Brain-OF* (`arXiv:2602.23410`, Feb 2026) & *NeurIPT* (`arXiv:2510.16548`, Oct 2025)
- **Brain-OF:** Unified fMRI, EEG, and MEG in one foundation model using:
  1. **Any-Resolution Neural Signal Sampler** (bridging millisecond EEG and second-scale hemodynamics).
  2. **Shared + Routed Sparse Mixture-of-Experts (MoE)** (shared experts learn modality-invariant cortical dynamics; routed experts preserve modality-specific physics).
  3. **Masked Temporal-Frequency Modeling** (dual-domain reconstruction).
- **NeurIPT:** Uses 3D physical electrode coordinates for zero-shot transfer across arbitrary sensor montages.
- **Platform Implementation:** Combined into `NeuroFlowFM` in `src/neuroflow/models/neuroflow_fm.py`, adding **HRF-lagged cross-modal neurovascular alignment** (`EEG(t) <-> TD-fNIRS(t + 4s)`).
