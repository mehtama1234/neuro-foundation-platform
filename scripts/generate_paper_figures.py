"""Generate publication-grade vector SVG figures directly from verified NeuroFlow telemetry JSONs."""

from __future__ import annotations

import json
from pathlib import Path


def _polyline(xs: list[float], ys: list[float], x0: float, y0: float, w: float, h: float, xmin: float, xmax: float, ymin: float, ymax: float) -> str:
    pts = []
    for x, y in zip(xs, ys):
        px = x0 + ((x - xmin) / (xmax - xmin or 1.0)) * w
        py = y0 + h - ((y - ymin) / (ymax - ymin or 1.0)) * h
        pts.append(f"{px:.1f},{py:.1f}")
    return " ".join(pts)


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dash = root / "dashboard"
    figs = root / "docs" / "figures"
    figs.mkdir(parents=True, exist_ok=True)

    telem = json.loads((dash / "telemetry.json").read_text(encoding="utf-8"))
    scaling = json.loads((dash / "scaling_laws.json").read_text(encoding="utf-8"))
    ds6545 = json.loads((dash / "ds006545_reliability.json").read_text(encoding="utf-8"))

    # Figure 1: Optical DTOF Depth Separation (10mm vs 30mm)
    ph = telem["physics"]
    xs = ph["time_ps"]
    y10, y30 = ph["dtof_10mm"], ph["dtof_30mm"]
    ymax = max(max(y10), max(y30))
    p10 = _polyline(xs, y10, 60, 35, 500, 210, min(xs), max(xs), 0.0, ymax)
    p30 = _polyline(xs, y30, 60, 35, 500, 210, min(xs), max(xs), 0.0, ymax)
    fig1 = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 290" font-family="system-ui,sans-serif">
  <rect width="600" height="290" fill="#fafaf9"/>
  <text x="60" y="22" font-size="13" font-weight="700" fill="#1c1917">Fig. 1 — TD-fNIRS DTOF Depth Separation (10 mm Shallow vs. 30 mm Cortical)</text>
  <rect x="60" y="35" width="500" height="210" fill="#fff" stroke="#d6d3d1"/>
  <polyline fill="none" stroke="#d97706" stroke-width="2.5" points="{p10}"/>
  <polyline fill="none" stroke="#0369a1" stroke-width="2.5" points="{p30}"/>
  <text x="270" y="272" font-size="11" fill="#57534e">Photon Time of Flight (ps)</text>
  <text x="360" y="62" font-size="11" fill="#d97706" font-weight="600">— 10 mm Shallow (m1 = {ph['m1_10mm_ps']} ps)</text>
  <text x="360" y="80" font-size="11" fill="#0369a1" font-weight="600">— 30 mm Deep (m1 = {ph['m1_30mm_ps']} ps)</text>
</svg>"""
    (figs / "fig1_dtof_physics.svg").write_text(fig1, encoding="utf-8")

    # Figure 2: Longitudinal ICC(2,1) Breakthrough
    ev = telem["evaluation"]
    bars = [
        ("v0.1 Baseline", ev["v01_baseline_icc"], "#a8a29e"),
        ("v0.2 State Subspace", ev["state_subspace"]["icc_2_1"], "#d97706"),
        ("Real ds006545 Raw P75", ds6545["p75_raw_icc_2_1"], "#78716c"),
        ("Real ds006545 FM P75", ds6545["p75_fm_icc_2_1"], "#0f766e"),
        ("v0.2 Trait Subspace", ev["trait_subspace"]["icc_2_1"], "#c2410c"),
    ]
    bar_svg = []
    for i, (lbl, val, col) in enumerate(bars):
        y = 50 + i * 42
        bw = max(4.0, val * 320.0)
        bar_svg.append(
            f'<text x="190" y="{y+16}" text-anchor="end" font-size="11" fill="#1c1917">{lbl}</text>'
            f'<rect x="200" y="{y}" width="{bw:.1f}" height="24" rx="4" fill="{col}"/>'
            f'<text x="{208+bw:.1f}" y="{y+16}" font-size="11" font-weight="700" fill="#1c1917">{val:.3f}</text>'
        )
    fig2 = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 280" font-family="system-ui,sans-serif">
  <rect width="600" height="280" fill="#fafaf9"/>
  <text x="24" y="26" font-size="13" font-weight="700" fill="#1c1917">Fig. 2 — Longitudinal Reliability ICC(2,1): Disentanglement &amp; Real Kernel Flow 2</text>
  {"".join(bar_svg)}
</svg>"""
    (figs / "fig2_trait_icc_ablation.svg").write_text(fig2, encoding="utf-8")

    # Figure 3: Real ds005927 Empirical Scaling Law
    pts = scaling["empirical_points"]
    sx = [p["fraction_pct"] for p in pts]
    sy = [p["recon_loss"] for p in pts]
    ps = _polyline(sx, sy, 70, 40, 480, 195, 20, 105, 0.85, 1.30)
    dots = "".join(
        f'<circle cx="{70 + ((x-20)/85)*480:.1f}" cy="{40 + 195 - ((y-0.85)/0.45)*195:.1f}" r="5" fill="#c2410c"/>'
        f'<text x="{70 + ((x-20)/85)*480:.1f}" y="{28 + 195 - ((y-0.85)/0.45)*195:.1f}" text-anchor="middle" font-size="10" fill="#1c1917">{y:.3f}</text>'
        for x, y in zip(sx, sy)
    )
    fig3 = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 280" font-family="system-ui,sans-serif">
  <rect width="600" height="280" fill="#fafaf9"/>
  <text x="70" y="24" font-size="13" font-weight="700" fill="#1c1917">Fig. 3 — Real Human Kernel Flow 2 (ds005927) Empirical Scaling Law</text>
  <rect x="70" y="40" width="480" height="195" fill="#fff" stroke="#d6d3d1"/>
  <polyline fill="none" stroke="#c2410c" stroke-width="2.6" points="{ps}"/>
  {dots}
  <text x="235" y="262" font-size="11" fill="#57534e">Real Training Data Fraction (25% → 100%)</text>
</svg>"""
    (figs / "fig3_scaling_laws.svg").write_text(fig3, encoding="utf-8")
    print(f"Generated 3 publication SVG figures -> {figs}")


if __name__ == "__main__":
    main()
