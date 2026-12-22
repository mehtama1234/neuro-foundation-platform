# Security & Clinical Boundary Policy

## 1. Enterprise Security Controls Built Into NeuroFlow
- **Optional Enterprise API Key Gate:** Set `NEUROFLOW_API_KEY` in the environment to enforce `X-API-Key` authentication on inference and upload endpoints (`POST /api/infer/snirf`).
- **Upload & Parser Guardrails:** Every uploaded `.snirf` file is verified against a **25 MB size cap** and strict **HDF5 magic-byte header check** (`\x89HDF\r\n\x1a\n`) before touching disk, and temporary files are deleted in a `finally:` block.
- **Per-IP Rate Limiting:** Protects CPU inference workers under bursty traffic.
- **Zero-PHI Audit Logging:** `dashboard/audit_log.jsonl` records only timestamps, action names, IP addresses, byte sizes, and frame counts — never raw patient recordings or protected health information (PHI).
- **Private VPC Deployment:** Run completely offline inside a hospital VPC with `docker compose up --build`.

## 2. Clinical & Regulatory Boundary (Honest Disclaimer)
NeuroFlow Platform (`v1.1.0`) is an **open research, physics, and clinical-trial modeling platform**. It is **not** an FDA-cleared diagnostic medical device. Prospective clinical deployment requires completing the 4-specialist sign-off gate documented in [`docs/CLINICAL_PROTOCOL_SAP.md`](docs/CLINICAL_PROTOCOL_SAP.md).

## 3. Reporting a Vulnerability
Please report security issues privately via GitHub Security Advisories on `mehtama1234/neuro-foundation-platform` rather than opening a public issue.
