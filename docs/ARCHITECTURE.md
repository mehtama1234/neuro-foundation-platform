# NeuroFlow Platform — End-to-End System Architecture

This document defines the complete 5-layer architecture of **NeuroFlow Platform (`v0.2`)**—from picosecond photon physics and OpenNeuro `.snirf` ingestion through `NeuroFlow-FM` multimodal pretraining, strict subject-disjoint biomarker evaluation, and the React + Three.js **Signal Desk UI**.

---

## 1. End-to-End 5-Layer Platform Architecture

```mermaid
flowchart TD
    subgraph L1["Layer 1: Ingestion & Optical Physics Engine"]
        A1["OpenNeuro S3 Fetcher (ds005927 & ds006545)"]
        A2["HDF5 SNIRF Loader & Physics QC Gate (Cardiac SNR + Flatline)"]
        A3["TD-fNIRS DTOF Diffusion Green's Function (m0, m1, m2 & 690/850nm HbO/HbR)"]
    end

    subgraph L2["Layer 2: Spatial-Temporal Canonicalizer"]
        B1["3D MNI-152 Coordinate Projection (Montage-Invariant)"]
        B2["HbO/HbR Spatial Pairing & 67-Dataset MNI Corpus Adapter (arXiv:2610.40277)"]
        B3["Subject-Balanced Batch Sampler (K Subjects × M Sessions)"]
    end

    subgraph L3["Layer 3: NeuroFlow-FM v0.2 Multimodal Foundation Model"]
        C1["EEG Patch Tokenizer (Conv1D + Log-rFFT Spectrum)"]
        C2["TD-fNIRS Patch Tokenizer (Depth-Aware Moments & HbO/HbR)"]
        C3["Criss-Cross Factorized Spatial-Temporal Transformer + Shared/Routed Sparse MoE"]
        C4["Quad-Objective Pretraining: Time-Freq Recon + HRF InfoNCE + Trait/State Disentanglement"]
    end

    subgraph L4["Layer 4: Clinical Biomarker & Reliability Suite"]
        D1["Strict Subject-Disjoint & Chronological Block Splitters"]
        D2["Shrout & Fleiss ICC(2,1) Longitudinal Reliability Audit"]
        D3["Frozen Linear Probes: MCI ROC-AUC, Brain-Age MAE, 3-Class Task Decoding"]
    end

    subgraph L5["Layer 5: NeuroFlow Signal Desk (React + Three.js + FastAPI)"]
        E1["FastAPI Optical Physics & Telemetry API (/api/physics/dtof, /api/telemetry)"]
        E2["Signal Desk UI: WebGL 3D MNI Atlas, Dumbbell ICC, FalsifierGauge, Live DTOF Lab"]
    end

    A1 --> A2 --> B1
    A3 --> B2
    B1 --> B2 --> B3
    B3 --> C1 & C2 --> C3 --> C4
    C4 --> D1 --> D2 & D3
    D2 & D3 --> E1 --> E2
```

---

## 2. NeuroFlow-FM v0.2 Tensor & Disentanglement Dataflow

```mermaid
flowchart LR
    EEG["EEG (B, C_e, T_e)"] --> ET["EEGPatchTokenizer (Conv1D + rFFT)"]
    FNIRS["TD-fNIRS (B, C_f, 5, T_f)"] --> FT["TDfNIRSPatchTokenizer (HbO, HbR, m0, m1, m2)"]
    MNI["3D MNI Coords (B, C, 3)"] --> PE["Fourier + MLP 3D Positional Encoder"]

    ET & PE --> BB["Criss-Cross Spatial-Temporal Attention + Top-2 Sparse MoE"]
    FT & PE --> BB

    BB --> R1["Masked Time-Freq Recon Loss"]
    BB --> R2["HRF-Lagged Cross-Modal InfoNCE: EEG(t) <-> fNIRS(t + 4s)"]
    BB --> POOL["Multimodal Mean+Std Pool (4D)"]

    POOL --> TR["Trait Subspace z_trait (ICC = 0.997)"]
    POOL --> ST["State Subspace z_state (ICC = 0.036)"]
    TR & ST --> ORTHO["SupCon Intra-Subject Pull + Trait/State Orthogonality"]
```

---

## 3. Optical DTOF Physics & Neurovascular Coupling Pipeline

```mermaid
sequenceDiagram
    participant Laser as Gain-Switched Laser (<150 ps, 690/850 nm)
    participant Tissue as Scalp + Skull + Cortex (mu_a, mu_s')
    participant TDC as Silicon SPAD + Picosecond TDC ASIC
    participant Phys as NeuroFlow Physics Engine (dtof.py)
    participant ML as NeuroFlow-FM Encoder

    Laser->>Tissue: Emit picosecond NIR pulse at rho = 10mm / 30mm
    Tissue->>TDC: Returning photons form Distribution of Time of Flight N(t)
    TDC->>Phys: Compute Moments m0 (shallow), m1 (mean ToF), m2 (deep variance)
    Phys->>Phys: Dual-wavelength 690/850nm inversion -> delta-HbO, delta-HbR
    Phys->>ML: Pair with EEG(t - 4s) via canonical double-gamma HRF lag
```

---

## 4. Production Frontend & Live API Topology

```mermaid
flowchart LR
    Browser["User Browser (NeuroFlow Signal Desk)"]
    Static["Static Vite Production Bundle (apps/neuroflow-desk/dist)"]
    Three["Lazy-Loaded Three.js WebGL Cortical Atlas (Scene3D)"]
    API["FastAPI Backend (src/neuroflow/api/server.py :8008)"]
    Fallback["Client Analytical DTOF Solver (Serverless Fallback)"]

    Browser --> Static
    Static --> Three
    Static -->|"Live Mode (POST /api/physics/dtof)"| API
    Static -.->|"Offline / GitHub Pages Mode"| Fallback
```

---

## 5. Module Map & Contracts

| Layer | Path | Core Responsibility |
| :--- | :--- | :--- |
| **Physics** | `src/neuroflow/physics/dtof.py` | Semi-infinite EBC diffusion Green's function, IRF convolution, DTOF moments, 690/850 nm chromophore inversion, canonical double-gamma HRF. |
| **Ingestion & QC** | `src/neuroflow/data/snirf_loader.py` | HDF5 `.snirf` reader, MNI-152 normalization, Welch PSD cardiac SNR (0.8–1.8 Hz) & flatline QC gate. |
| **Real OpenNeuro** | `src/neuroflow/data/openneuro.py`, `flow2_real_dataset.py` | Public S3 fetcher for `ds005927` & `ds006545`, 3D MNI HbO/HbR pairing, chronological block-disjoint windowing. |
| **67-Dataset Adapter** | `src/neuroflow/data/mni_corpus_adapter.py` | Montage-invariant `.npz` loader with binary channel masking for `arXiv:2610.40277` (1,955-hr MNI corpus). |
| **Sampling** | `src/neuroflow/data/samplers.py` | `SubjectBalancedBatchSampler` guaranteeing `K` subjects × `M` sessions per batch for SupCon Trait-ICC. |
| **Foundation Model** | `src/neuroflow/models/neuroflow_fm.py` | `NeuroFlowFM v0.2` (Criss-Cross Attention + Vectorized Top-2 Sparse MoE + Quad-Objective Pretraining). |
| **Evaluation** | `src/neuroflow/eval/metrics.py` | Strict subject-disjoint splits, Shrout & Fleiss `ICC(2,1)`, MCI ROC-AUC & Brain-Age MAE linear probes. |
| **Live API** | `src/neuroflow/api/server.py` | FastAPI endpoints for real-time DTOF physics, chromophore inversion, and unified telemetry. |
| **Signal Desk UI** | `apps/neuroflow-desk/` | Production React 18 + TypeScript + Three.js app powered by `@mehtama1234/signal-desk-ui`. |
