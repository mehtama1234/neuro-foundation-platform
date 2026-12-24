// Thin client for the NeuroFlow FastAPI backend (src/neuroflow/api/server.py).
// Every number the Guide screens show comes through here; nothing is invented client-side.

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function readError(res: Response): Promise<ApiError> {
  let detail = `${res.status} ${res.statusText}`.trim();
  try {
    const body = await res.json();
    if (body && typeof body.detail === 'string') detail = body.detail;
  } catch {
    /* body was not JSON */
  }
  return new ApiError(res.status, detail);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'The API did not answer. Is the server running on port 8008?');
  }
  if (!res.ok) throw await readError(res);
  return (await res.json()) as T;
}

export const getJSON = <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal });

export const postJSON = <T>(path: string, body: unknown, signal?: AbortSignal) =>
  request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

export const isAbort = (e: unknown) => (e as Error)?.name === 'AbortError';

// ---- typed endpoints ----

export interface Health {
  status: string;
  version: string;
}

export interface Dtof {
  m1_ps: number;
  std_ps: number;
}

export interface Telemetry {
  telemetry?: { evaluation?: { combined?: { icc_2_1?: number } } };
  ds006545?: {
    n_subjects?: number;
    median_raw_icc_2_1?: number;
    median_fm_icc_2_1?: number;
    p75_fm_icc_2_1?: number;
    recordings?: { n_channels?: number }[];
  };
}

export interface ProvenanceEntry {
  id: string;
  plain_label: string;
  technical_code?: string;
  value: string;
  baseline?: string;
  evidence_basis: string;
  dataset?: string;
  source_script?: string;
  formula?: string;
  what_this_does_not_show?: string;
}

export interface Provenance {
  entries: ProvenanceEntry[];
}

export interface TrialInputs {
  icc: number;
  auc: number;
  base: number;
}

export interface TrialResult {
  unstratified_n_total: number;
  enriched_n_total: number;
  net_savings_musd: number;
}

export interface SnirfReport {
  filename: string;
  checkpoint_loaded: boolean;
  n_channels_raw: number;
  n_timepoints: number;
  sampling_rate_hz: number;
  qc_pass_rate_pct: number;
  median_cardiac_snr_db: number;
  top_attended_mni_channels?: unknown[];
}

export const health = (s?: AbortSignal) => getJSON<Health>('/api/health', s);
export const telemetry = (s?: AbortSignal) => getJSON<Telemetry>('/api/telemetry', s);
export const provenance = (s?: AbortSignal) => getJSON<Provenance>('/api/provenance', s);
export const dtof = (rho_mm: number, s?: AbortSignal) => postJSON<Dtof>('/api/physics/dtof', { rho_mm }, s);

export const trialPower = (x: TrialInputs, s?: AbortSignal) =>
  postJSON<TrialResult>(
    '/api/clinical/trial-power',
    { biomarker_icc: x.icc, biomarker_auc: x.auc, baseline_icc: x.base },
    s,
  );

/** Where the trial saving changes sign as one input moves, found by bisection on the server's model. */
export async function flipPoint(
  key: keyof TrialInputs,
  lo: number,
  hi: number,
  fixed: TrialInputs,
  s?: AbortSignal,
): Promise<number | null> {
  const holds = async (x: number) => (await trialPower({ ...fixed, [key]: x }, s)).net_savings_musd > 0;
  let a = lo;
  let b = hi;
  const fa = await holds(a);
  if ((await holds(b)) === fa) return null;
  for (let i = 0; i < 13; i++) {
    const m = (a + b) / 2;
    if ((await holds(m)) === fa) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

export async function inferSnirf(file: File, s?: AbortSignal): Promise<SnirfReport> {
  const fd = new FormData();
  fd.append('file', file, file.name);
  return request<SnirfReport>('/api/infer/snirf', { method: 'POST', body: fd, signal: s });
}

export const streamUrl = (speed = 1) =>
  `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/stream?speed=${speed}`;

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
