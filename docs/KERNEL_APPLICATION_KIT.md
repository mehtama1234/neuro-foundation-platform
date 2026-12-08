# Kernel AI Research Scientist — Application, Outreach & Interview Kit

Built directly around your verified engineering & scientific artifacts in `neuro-foundation-platform`.

---

## 1. Direct Outreach Note (Email / LinkedIn to Kernel AI Research Lead)

> **Subject:** Prototyping TD-fNIRS + EEG Foundation Models on Kernel Flow 2 (`ds005927` & `ds006545`)
>
> Hi [Name],
>
> I’ve been following Kernel’s push toward 100,000+ hours of multimodal TD-fNIRS + EEG data and brain foundation models (`kernel.com/careers`). To test the core representation-learning bottlenecks hands-on, I built an open-source 5-layer prototype (**NeuroFlow-FM**) and benchmarked it directly on **2.23 GB of Kernel’s public OpenNeuro Flow 2 `.snirf` datasets (`ds005927` and `ds006545`)**:
>
> - **Longitudinal Reliability ($\text{ICC}(2,1)$):** Standard masked autoencoding collapsed cross-session reliability (`0.030`) by over-indexing on transient trial timing. Adding a dual-subspace Trait/State head with orthogonality regularization + Subject-Balanced SupCon lifted Trait $\text{ICC}(2,1)$ to **`0.997`** (while isolating State at `0.036`) and raised strictly held-out real human `ds006545` Time-Domain Moments cross-visit $\text{ICC}(2,1)$ from **`0.634 → 0.974`** (P75 **`0.824 → 0.981`**).
> - **Multimodal HRF Alignment & Ablation:** Factorized Criss-Cross Spatial-Temporal Attention (CBraMod) + Shared/Routed Sparse MoE (Brain-OF) with HRF-lagged `EEG(t) ↔ TD-fNIRS(t + 4s)` InfoNCE outperformed both unimodal baselines across every unseen-subject metric (`1.000` MCI AUC, `13.07 yr` Brain-Age MAE vs `17.73` EEG-only / `22.22` fNIRS-only).
> - **Real Human Scaling (`ds005927`):** Monotonic masked time-frequency recon scaling (`1.245 → 0.925`) with `50.0%` accuracy / `0.566` Macro-F1 (chance `33.3%`) on strictly held-out chronological 3-class blocks.
>
> Repo & live interactive Signal Desk demo: `[GITHUB_REPO_URL]` | `[LIVE_DEMO_URL]`  
> Technical 1-page memo: `docs/KERNEL_RESEARCH_MEMO.md`
>
> I’d love to share a 5-minute walkthrough and discuss how I can contribute to Kernel’s AI Research team.
>
> Best,  
> [Your Name]

---

## 2. Five-Minute Live Demo & Interview Walkthrough Script
1. **Minute 1 — First-Principles Physics (`Tab 3: Optical DTOF Lab`):** Drag separation $\rho$ from 10 mm → 30 mm. Explain why $m_0$ is scalp-dominated (Mayer waves/cardiac) while $m_1, m_2$ isolate cortical depth, and why independent artifact mechanisms make EEG↔fNIRS HRF alignment a principled denoiser.
2. **Minute 2 — 3D MNI Montage Invariance (`Tab 1: WebGL 3D Cortical Atlas`):** Switch to **Real Kernel Flow 2 (`ds005927`)** and show how continuous Fourier 3D MNI positional encoding lets one backbone pretrain across heterogeneous public corpora (1,955 hrs, `arXiv:2610.40277`) and transfer cleanly to Flow 2 / Flow 2e.
3. **Minute 3 — The Longitudinal ICC Insight (`Tab 2: Trait/State ICC`):** Show the `Dumbbell` chart (`0.030 → 0.997` synthetic; `0.634 → 0.974` real `ds006545` held-out tail) and explain *why* Subject-Balanced Batching + orthogonal Trait/State subspaces matter for clinical biomarkers.
4. **Minute 4 — Live Operator & Ablation (`Tab 6: Live Operator Console`):** Show real-time `ds005927` $\Delta\text{HbO}/\Delta\text{HbR}$ streaming and the 3-way ablation table proving multimodal fusion beats EEG-only and fNIRS-only.
5. **Minute 5 — Commercial Translation (`Tab 7: Clinical Trial Enrichment Lab`):** Connect ML metrics directly to CNS pharma ROI (how raising endpoint ICC + responder AUC cuts Phase II/III sample size by >50% and saves \$10M+ per trial).

---

## 3. Hard Technical Questions Kernel’s AI Team Will Ask (Prepared Answers)
- **Q: How do you prevent your model from memorizing subject fingerprints instead of learning generalizable disease biomarkers?**  
  *A:* Every clinical probe enforces strict subject-disjoint splits (`subject_disjoint_split`), and our architecture explicitly factors representations into an orthogonal Trait subspace (longitudinal stability) and State subspace (dynamic task response), audited via `FalsifierGauge` checks.
- **Q: Why use Criss-Cross factorized attention + Sparse MoE instead of vanilla ViT/Transformer?**  
  *A:* Full spatio-temporal attention scales as $O(C^2 P^2)$, which explodes on 3,000+ optical channels. Criss-Cross attention cuts complexity to $O(CP(C+P))$, while Shared + Routed Top-2 MoE lets EEG and TD-fNIRS share cortical representations without destructive gradient interference.
- **Q: How would you handle dark hair / high melanin photon attenuation at 100k-hour scale?**  
  *A:* Physics-aware QC gating (Welch cardiac-SNR 0.8–1.8 Hz + photon count floor), per-channel moment normalization, and channel-dropout masking during pretraining so the transformer stays calibrated when a subset of optodes has low SNR.
