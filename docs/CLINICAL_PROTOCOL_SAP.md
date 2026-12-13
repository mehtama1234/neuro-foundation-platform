# NeuroFlow Clinical Protocol, Statistical Analysis Plan (SAP) & Regulatory Review Kit

> **Status:** `PRE-REGISTRATION DRAFT · 0 OF 4 SPECIALISTS SIGNED`
> Automated software and physics tests (`19 pytest` tests) verify mathematical consistency on public research recordings (`ds005927`, `ds006545`, `ds004514`), **not** clinical safety or diagnostic efficacy. Prospective human clinical validation requires formal sign-off from all four independent disciplines below.

---

## 1. Board-Certified Neurologist — Clinical Validity Protocol
- **Primary Clinical Context of Use (COU):** Prognostic & predictive enrichment biomarker for Phase II/III Major Depressive Disorder (MDD) and Mild Cognitive Impairment (MCI) clinical trials — *not* a standalone diagnostic replacement.
- **Reference Clinical Endpoints:**
  - MDD: Change in MADRS / HAM-D-17 at Week 8 vs. baseline.
  - MCI: Longitudinal MoCA / CDR-SB progression + amyloid/tau PET concordance.
- **Required Prospective Evidence:** Multi-site cohort (`N >= 240` across `>= 4` independent clinics, strict site-disjoint validation, balanced skin-tone & hair-type representation for optical coupling equity).
- **Sign-Off Status:** `[ ] NOT YET STAMPED`

---

## 2. Optical Laser Safety Officer — ANSI Z136.1 / IEC 60825-1 Checklist
- **Optical Source Envelope:** Gain-switched picosecond (<150 ps FWHM) near-infrared pulsed lasers at `690 nm` and `850 nm`.
- **Mandatory Hardware Safety Verification:**
  1. Maximum Permissible Exposure (MPE) for skin (`IEC 60825-1 Class 1` accessible emission limit) to be verified across continuous 60-minute wear (not yet measured).
  2. Automatic optical interlock / skin-contact shutoff (`< 50 ms` latency) if headset detaches from scalp to guarantee ocular safety.
  3. Thermal rise at optode-skin interface to be verified `< 2.0 °C` (IEC 60601-1; not yet measured).
- **Sign-Off Status:** `[ ] NOT YET STAMPED`

---

## 3. Clinical Biostatistician — ICH-E9 Statistical Analysis Plan (SAP)
- **Effective Effect-Size Attenuation & Enrichment Model:**
  $$d_{\text{eff}} = d_{\text{true}} \cdot \sqrt{\text{ICC}(2,1)} \cdot \text{enrich}(\text{AUC})$$
- **Two-Sample Power Equation** (two-sided $\alpha = 0.05$, power $1 - \beta = 0.80$):
  $$N_{\text{arm}} = \left\lceil 2 \left(\frac{z_{0.975} + z_{0.80}}{d_{\text{eff}}}\right)^2 \right\rceil$$
- **Pre-Registration Safeguards:**
  - Lock `NeuroFlow-FM` weights and decision threshold *before* unblinding Phase II/III cohort outcomes.
  - Report Shrout–Fleiss `ICC(2,1)` with 95% bootstrap confidence intervals on strictly held-out sites.
  - Pre-specify futility & negative-ROI stop rule: halt biomarker screening if interim `AUC < 0.62` or `ICC < 0.52`.
- **Sign-Off Status:** `[ ] NOT YET STAMPED`

---

## 4. FDA Regulatory Lead — 510(k) / De Novo SaMD & BQP Dossier Checklist
- **Regulatory Pathway:**
  - Drug-development enrichment tool: **FDA Biomarker Qualification Program (BQP)** (Letter of Intent → Qualification Plan → Full Qualification Package).
  - Clinical decision support software: **FDA De Novo / 510(k) SaMD** under IEC 62304 software lifecycle & ISO 14971 risk management.
- **Required Deliverables Before Submission:**
  - Locked Good Machine Learning Practice (GMLP) training/test data lineage (`dashboard/provenance_registry.json`).
  - Human-factors usability validation (IEC 62366) for non-specialist clinic technicians.
  - Post-market drift monitoring plan & Predetermined Change Control Plan (PCCP).
- **Sign-Off Status:** `[ ] NOT YET STAMPED`
