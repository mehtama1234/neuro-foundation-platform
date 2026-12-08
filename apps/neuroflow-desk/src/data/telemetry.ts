import telemetryRaw from '../../../../dashboard/telemetry.json';
import openneuroRaw from '../../../../dashboard/openneuro_real_summary.json';
import realBenchRaw from '../../../../dashboard/real_flow2_benchmark.json';
import ds6545Raw from '../../../../dashboard/ds006545_reliability.json';
import scalingRaw from '../../../../dashboard/scaling_laws.json';
import ablationRaw from '../../../../dashboard/multimodal_ablation.json';
import liveTraceRaw from '../../../../dashboard/live_stream_trace.json';

export const TELEMETRY = telemetryRaw;
export const OPENNEURO = openneuroRaw;
export const REAL_BENCH = realBenchRaw;
export const DS6545 = ds6545Raw;
export const SCALING_LAWS = scalingRaw;
export const MULTIMODAL_ABLATION = ablationRaw;
export const LIVE_TRACE = liveTraceRaw;

export interface LiveDTOFResult {
  time_ps: number[];
  dtof: number[];
  m1_ps: number;
  std_ps: number;
  source: 'api' | 'client-physics';
}

/** Analytical semi-infinite Diffusion Approximation Green's function (client fallback). */
export function simulateDTOFLocal(
  rhoMm: number,
  muA: number,
  muSPrime: number,
): LiveDTOFResult {
  const cMmPerPs = 0.299792458 / 1.4;
  const D = 1.0 / (3.0 * (muA + muSPrime));
  const z0 = 1.0 / muSPrime;
  const zb = 2.0 * 2.95 * D;

  const n = 48;
  const time_ps: number[] = [];
  const raw: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = 40 + (i / (n - 1)) * 2800;
    time_ps.push(Math.round(t));
    const fourDvt = 4 * D * cMmPerPs * t;
    const pre = Math.pow(4 * Math.PI * D * cMmPerPs, -1.5) * Math.pow(t, -2.5);
    const att = Math.exp(-muA * cMmPerPs * t - (rhoMm * rhoMm) / fourDvt);
    const bnd =
      z0 * Math.exp(-(z0 * z0) / fourDvt) +
      (z0 + 2 * zb) * Math.exp(-Math.pow(z0 + 2 * zb, 2) / fourDvt);
    raw.push(Math.max(0, pre * att * bnd));
  }

  const dt = time_ps[1] - time_ps[0];
  const m0 = raw.reduce((acc, v) => acc + v * dt, 0) || 1e-12;
  const dtof = raw.map((v) => Number((v / m0).toFixed(6)));
  const m1 = time_ps.reduce((acc, t, i) => acc + t * dtof[i] * dt, 0);
  const m2 = time_ps.reduce((acc, t, i) => acc + Math.pow(t - m1, 2) * dtof[i] * dt, 0);

  return {
    time_ps,
    dtof,
    m1_ps: Math.round(m1 * 10) / 10,
    std_ps: Math.round(Math.sqrt(Math.max(0, m2)) * 10) / 10,
    source: 'client-physics',
  };
}
