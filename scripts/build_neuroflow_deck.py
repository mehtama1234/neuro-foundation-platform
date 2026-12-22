"""Build NeuroFlow Executive Deck in the Sense-to-Silicon hand-crafted SVG style.

Directly modeled on `sense-to-silicon/design/deck-direction` (v3) + Edition 57 `decks_v5.py`:
- 1600 x 900 widescreen canvas on warm archival paper (#f3ede2)
- Top journey spine with custom 24x24 micro-icons + active rust underline
- Question (Fraunces 40px) -> Rust Italic Answer (25px) -> WHY IT MATTERS pill
- 1456 x 460 hand-crafted bespoke inline SVG visual explanation on EVERY slide
- Persistent bottom dual-verdict bar: WILL IT WORK? (espresso) + WILL IT PAY? (rust)
- Source line + "Next -> <next topic>" + slide number
"""

from __future__ import annotations

import math
from pathlib import Path

RUST = "#9a4a22"
ESP = "#3a2e26"
INK = "#2b2622"
MUTE = "#5a5047"
MISS = "#8f7d69"
PAPER = "#fbf7f0"
PAGE = "#f3ede2"
SAND = "#ece4d5"
PEACH = "#e3b98f"
PSOFT = "#f5e6d3"
LINE = "#d9cdba"
MID = "#6b5c4e"
F = 'font-family="IBM Plex Sans Condensed"'
FD = 'font-family="Fraunces, Georgia, serif"'


def t(
    x: float,
    y: float,
    txt: str,
    size: int = 17,
    fill: str = INK,
    weight: int | None = None,
    anchor: str | None = None,
    ls: float | None = None,
    style: str | None = None,
    font: str | None = None,
) -> str:
    attrs = ""
    if weight:
        attrs += f' font-weight="{weight}"'
    if anchor:
        attrs += f' text-anchor="{anchor}"'
    if ls:
        attrs += f' letter-spacing="{ls}"'
    if style:
        attrs += f' font-style="{style}"'
    if font:
        attrs += f" {font}"
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}"{attrs}>{txt}</text>'


STEPS = [
    ("problem", "#i-head", "Problem"),
    ("light", "#i-light", "Light"),
    ("ai", "#i-ai", "The AI"),
    ("stability", "#i-stable", "Stability"),
    ("humans", "#i-human", "Humans"),
    ("fusion", "#i-fusion", "Fusion"),
    ("payback", "#i-pay", "Payback"),
    ("next", "#i-ladder", "Proof"),
    ("landscape", "#i-head", "Landscape"),
    ("future", "#i-pay", "3–5 Yrs"),
    ("commercial", "#i-fusion", "Buyers"),
    ("community", "#i-ladder", "Scale"),
]


def spine(active_key: str) -> str:
    parts = ['<div class="spine"><span class="brand">NEUROFLOW PLATFORM</span>']
    passed = True
    for i, (key, icon, label) in enumerate(STEPS):
        if key == active_key:
            cls = "step on"
            passed = False
        elif passed:
            cls = "step done"
        else:
            cls = "step"
        if i > 0:
            parts.append('<span class="sep"></span>')
        parts.append(f'<span class="{cls}"><svg><use href="{icon}"/></svg>{label}</span>')
    parts.append("</div>")
    return "".join(parts)


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 1: THE PROBLEM (Headset zoom lens -> MRI vs Wearable -> Same Test card)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_1() -> str:
    h: list[str] = []
    h.append(t(0, 18, "THE SHIFT · FROM $3M HOSPITAL VAULT TO EVERYDAY CHAIR", 15, MUTE, 600, ls=2))
    h.append(f'<rect x="0" y="34" width="560" height="426" rx="16" fill="{SAND}"/>')

    # Stylized human head profile wearing lightweight optical+EEG headband
    h.append('<g transform="translate(46,62)">')
    h.append(f'<ellipse cx="105" cy="336" rx="88" ry="8" fill="{ESP}" opacity=".12"/>')
    h.append(
        f'<path d="M72 320 v-44 c-26 -10 -44 -38 -44 -76 c0 -66 44 -116 106 -116 '
        f'c58 0 100 44 100 104 c0 36 -12 64 -34 86 c-6 14 -6 28 -4 46 z" '
        f'fill="{PAPER}" stroke="{ESP}" stroke-width="2.6"/>'
    )
    h.append(
        f'<path d="M58 172 c-4 -42 26 -74 72 -74 c44 0 74 28 74 68 c0 28 -16 48 -42 52 '
        f'c-14 2 -28 -2 -38 -10 c-16 8 -46 6 -66 -36 z" '
        f'fill="{PSOFT}" stroke="{MID}" stroke-width="1.8" stroke-dasharray="4 3"/>'
    )
    h.append(
        f'<path d="M24 148 q88 -26 196 -4 l-4 34 q-94 -20 -196 4 z" '
        f'fill="{ESP}" stroke="{INK}" stroke-width="2"/>'
    )
    h.append(f'<rect x="44" y="138" width="44" height="24" rx="6" fill="{MID}" stroke="{PAPER}" stroke-width="1.5"/>')
    h.append(f'<circle cx="56" cy="150" r="4" fill="{PEACH}"/><circle cx="76" cy="150" r="4" fill="{PEACH}"/>')
    h.append("</g>")

    # Zoom ring on forehead sensor + magnifying lens (THE ONE RUST FOCAL MARK: deep cortical photon arc)
    h.append(f'<circle cx="112" cy="212" r="28" fill="none" stroke="{ESP}" stroke-width="2.4"/>')
    cx, cy, R = 428, 194, 102
    h.append(f'<path d="M140 206 L{cx-R+6} {cy+16}" stroke="{ESP}" stroke-width="2" stroke-dasharray="5 4"/>')
    h.append(f'<clipPath id="zoom1"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath>')
    h.append(f'<g clip-path="url(#zoom1)">')
    h.append(f'<rect x="{cx-R}" y="{cy-R}" width="{2*R}" height="{2*R}" fill="{PAPER}"/>')
    h.append(f'<rect x="{cx-R}" y="{cy-62}" width="{2*R}" height="32" fill="{SAND}"/>')
    h.append(f'<rect x="{cx-R}" y="{cy-30}" width="{2*R}" height="28" fill="{LINE}" opacity=".55"/>')
    h.append(f'<rect x="{cx-R}" y="{cy-2}" width="{2*R}" height="106" fill="{PAPER}"/>')
    h.append(t(cx - 86, cy - 41, "SCALP", 11, MUTE, 600, ls=1))
    h.append(t(cx - 86, cy - 12, "SKULL", 11, MUTE, 600, ls=1))
    h.append(t(cx - 86, cy + 20, "CORTEX", 11, INK, 600, ls=1))
    h.append(f'<rect x="{cx-58}" y="{cy-78}" width="26" height="18" rx="4" fill="{ESP}"/>')
    h.append(f'<rect x="{cx+32}" y="{cy-78}" width="26" height="18" rx="4" fill="{ESP}"/>')
    h.append(
        f'<path d="M{cx-45} {cy-60} Q{cx} {cy-28} {cx+45} {cy-60}" '
        f'fill="none" stroke="{MID}" stroke-width="2.2" stroke-dasharray="5 4"/>'
    )
    # SINGLE RUST FOCAL MARK on Slide 1:
    h.append(
        f'<path d="M{cx-45} {cy-60} C{cx-32} {cy+66}, {cx+32} {cy+66}, {cx+45} {cy-60}" '
        f'fill="none" stroke="{RUST}" stroke-width="6" stroke-linecap="round"/>'
    )
    h.append("</g>")
    h.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{ESP}" stroke-width="2.6"/>')
    h.append(t(cx, cy + R + 28, "inside the headband: light + EEG", 16, INK, 600, "middle"))
    h.append(t(cx, cy + R + 50, "times photons down to deep cortex", 16, MUTE, anchor="middle"))
    h.append(t(28, 442, "Measures cortical blood flow + brain waves in a normal clinic chair.", 16, INK))

    # Calm charcoal arrows
    h.append(f'<path d="M570 194 C616 194, 616 122, 672 122" fill="none" stroke="{ESP}" stroke-width="2.2" marker-end="url(#arr)"/>')
    h.append(f'<path d="M570 296 C616 296, 616 356, 672 356" fill="none" stroke="{ESP}" stroke-width="2.2" marker-end="url(#arr)"/>')

    # Top card: Today's Hospital MRI icon
    h.append('<g transform="translate(692,62)">')
    h.append(f'<rect width="112" height="112" rx="12" fill="{SAND}" stroke="{LINE}" stroke-width="1.8"/>')
    h.append(f'<circle cx="56" cy="54" r="34" fill="{PAPER}" stroke="{ESP}" stroke-width="2.4"/>')
    h.append(f'<circle cx="56" cy="54" r="18" fill="{ESP}"/>')
    h.append(f'<rect x="34" y="68" width="44" height="14" rx="3" fill="{MID}"/>')
    h.append("</g>")
    h.append(t(832, 96, "Today’s hospital MRI", 22, INK, 600))
    h.append(t(832, 124, "$3M magnet in a shielded room", 17, MUTE))
    h.append(t(832, 148, "traps research in 30-person studies", 17, MUTE))

    # Bottom card: NeuroFlow Wearable + AI icon (espresso, not rust)
    h.append('<g transform="translate(692,294)">')
    h.append(f'<rect width="112" height="112" rx="12" fill="{ESP}"/>')
    h.append(f'<path d="M18 42 q10 -12 20 0 t20 0 t20 0 t18 0" stroke="{PEACH}" stroke-width="2.8" fill="none"/>')
    h.append(f'<path d="M18 70 l10 -16 l8 28 l10 -24 l10 18 l12 -14 l12 10 l14 -2" stroke="{PAPER}" stroke-width="2.4" fill="none"/>')
    h.append("</g>")
    h.append(t(832, 328, "NeuroFlow wearable + AI", 22, INK, 600))
    h.append(t(832, 356, "light + brain waves in any chair", 17, MUTE))
    h.append(t(832, 380, "verified on 2.23 GB real human scans", 17, INK, 600))

    # Right dark espresso summary card
    h.append(f'<g transform="translate(1156,36)"><rect width="300" height="424" rx="14" fill="{ESP}"/>')
    h.append(t(24, 42, "SAME BRAIN, SAME TEST", 14, PEACH, 600, ls=2))
    rows = [
        ("Repeat-visit stability", "0.981", "✓"),
        ("Task decoding (real)", "0.566", "◎"),
        ("Memory-decline AUC", "1.000", "▲"),
        ("Drug trial savings", "$18M", "$"),
    ]
    for i, (lab, val, glyph) in enumerate(rows):
        yy = 74 + i * 78
        h.append(f'<g transform="translate(24,{yy})">')
        h.append(f'<rect width="46" height="46" rx="9" fill="{SAND}"/>')
        h.append(t(23, 31, glyph, 22, ESP, 600, "middle"))
        h.append("</g>")
        h.append(t(86, yy + 20, lab, 17, PEACH))
        h.append(t(86, yy + 44, val, 23, PAPER, 600, font=FD))
    h.append(t(24, 404, "benchmarked on Kernel Flow 2", 16, PEACH, style="italic"))
    h.append("</g>")

    return f'<svg width="1456" height="464" viewBox="0 0 1456 464"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 2: THE LIGHT (Wave comparison: Late cortical vs Early scalp)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_2() -> str:
    h: list[str] = []
    h.append(t(0, 18, "LATE PHOTONS · 960 PICOSECONDS (30 MM PATH)", 15, INK, 600, ls=2))
    h.append(t(820, 18, "EARLY PHOTONS · 276 PICOSECONDS (10 MM PATH)", 15, MUTE, 600, ls=2))

    # Left top box: smooth deep cortical HbO curve (width 636 -> clean 184px center channel)
    h.append(f'<rect x="0" y="34" width="636" height="176" rx="12" fill="{PAPER}" stroke="{LINE}" stroke-width="1.5"/>')
    h.append(t(24, 68, "Deep cerebral cortex oxygen (HbO)", 20, INK, 600))
    h.append(t(24, 92, "photons dive ~2 cm into brain tissue before returning", 16, MUTE))
    h.append(t(612, 68, "+6.15 μM", 18, RUST, 600, "end"))
    h.append(f'<line x1="28" y1="158" x2="608" y2="158" stroke="{LINE}" stroke-width="1.5" stroke-dasharray="5 5"/>')
    pts = []
    for k in range(80):
        x = 28 + k * (580 / 79)
        u = k / 79
        y = 166 - 62 * math.exp(-((u - 0.36) ** 2) / 0.035) + 14 * math.exp(-((u - 0.72) ** 2) / 0.04)
        pts.append(f"{x:.1f},{y:.1f}")
    h.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{RUST}" stroke-width="4" stroke-linecap="round"/>')

    # Left bottom box: late-photon arrival distribution
    h.append(f'<rect x="0" y="226" width="636" height="176" rx="12" fill="{PAPER}" stroke="{LINE}" stroke-width="1.5"/>')
    h.append(t(24, 260, "Arrives ~700 picoseconds later", 20, INK, 600))
    h.append(t(24, 284, "separates brain blood flow cleanly from skin pulsation", 16, MUTE))
    h.append(t(612, 260, "mean: 959.7 ps", 18, RUST, 600, "end"))
    h.append(f'<line x1="28" y1="364" x2="608" y2="364" stroke="{LINE}" stroke-width="1.5" stroke-dasharray="5 5"/>')
    pts2 = []
    for k in range(80):
        x = 28 + k * (580 / 79)
        u = k / 79
        y = 368 - 70 * math.exp(-((u - 0.62) ** 2) / 0.025)
        pts2.append(f"{x:.1f},{y:.1f}")
    h.append(f'<polyline points="{" ".join(pts2)}" fill="none" stroke="{RUST}" stroke-width="4"/>')

    # Right top box: noisy scalp heartbeat spikes
    h.append(f'<rect x="820" y="34" width="636" height="176" rx="12" fill="{PAPER}" stroke="{LINE}" stroke-width="1.5"/>')
    h.append(t(844, 68, "Shallow skin &amp; heartbeat noise", 20, INK, 600))
    h.append(t(844, 92, "every heartbeat (~1.1 Hz) floods ordinary sensors", 16, MUTE))
    h.append(t(1432, 68, "0.8–1.8 Hz pulse", 18, INK, 600, "end"))
    h.append(f'<line x1="848" y1="168" x2="1428" y2="168" stroke="{LINE}" stroke-width="1.5" stroke-dasharray="5 5"/>')
    spikes = []
    for k in range(10):
        bx = 854 + k * 57
        spikes.append(f"M{bx} 172 h18 l5 -62 l6 62 h28")
    h.append(f'<path d="{" ".join(spikes)}" fill="none" stroke="{INK}" stroke-width="2.8" stroke-linejoin="round"/>')

    # Right bottom box: early-photon arrival peak
    h.append(f'<rect x="820" y="226" width="636" height="176" rx="12" fill="{PAPER}" stroke="{LINE}" stroke-width="1.5"/>')
    h.append(t(844, 260, "Arrives early (only grazed scalp)", 20, INK, 600))
    h.append(t(844, 284, "verifies clean sensor skin contact (100% pass)", 16, MUTE))
    h.append(t(1432, 260, "mean: 276.3 ps", 18, INK, 600, "end"))
    h.append(f'<line x1="848" y1="364" x2="1428" y2="364" stroke="{LINE}" stroke-width="1.5" stroke-dasharray="5 5"/>')
    pts3 = []
    for k in range(80):
        x = 848 + k * (580 / 79)
        u = k / 79
        y = 368 - 76 * math.exp(-((u - 0.22) ** 2) / 0.008)
        pts3.append(f"{x:.1f},{y:.1f}")
    h.append(f'<polyline points="{" ".join(pts3)}" fill="none" stroke="{INK}" stroke-width="3.2"/>')

    # Centered dark espresso bridge badge in clean 184px center channel
    h.append(f'<rect x="652" y="160" width="152" height="114" rx="12" fill="{ESP}"/>')
    h.append(t(728, 198, "same laser,", 17, PAPER, 500, "middle"))
    h.append(t(728, 222, "700 ps apart", 18, PEACH, 600, "middle"))
    h.append(t(728, 246, "= skin vs. brain", 17, PAPER, 500, "middle"))

    h.append(
        t(
            0,
            436,
            "One harmless near-infrared pulse at 690 nm &amp; 850 nm separates surface noise from deep brain oxygen automatically.",
            17,
            INK,
        )
    )
    return f'<svg width="1456" height="456" viewBox="0 0 1456 456"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 3: THE AI (Exact Slide 6 3-step visual math explainer!)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_3() -> str:
    h: list[str] = []
    # Step 1: 3D Brain Sensor Grid
    h.append(t(0, 22, "1 · ANY HEADSET ON ONE 3D MAP", 15, MUTE, 600, ls=2))
    h.append('<g transform="translate(0,44)">')
    for r in range(6):
        for c in range(6):
            v = math.exp(-((c - 2.6) ** 2 + (r - 2.2) ** 2) / 3.2)
            col = ESP if v > 0.78 else MID if v > 0.45 else LINE if v > 0.22 else SAND
            h.append(f'<rect x="{c*36}" y="{r*36}" width="32" height="32" rx="4" fill="{col}"/>')
    h.append(f'<rect x="70" y="34" width="108" height="108" rx="6" fill="none" stroke="{INK}" stroke-width="3"/>')
    h.append("</g>")
    h.append(t(0, 290, "every sensor gets a 3D MNI coordinate", 16, INK, 600))
    h.append(t(0, 314, "(x, y, z) so different caps speak one language", 16, MUTE))

    # Arrow 1 -> 2
    h.append(f'<path d="M180 132 C240 132, 260 170, 316 170" fill="none" stroke="{ESP}" stroke-width="2.4" marker-end="url(#arr)"/>')

    # Step 2: Fuse & Route (Visual Math Blocks — calm sand/espresso, NO rust)
    h.append(t(330, 22, "2 · ALIGN FAST ELECTRIC + SLOW LIGHT", 15, MUTE, 600, ls=2))
    blocks = [
        ("EEG", "fast", "4s lag", "256 Hz"),
        ("Light", "deep", "HbO/R", "960 ps"),
        ("3D Pos", "MNI", "Fourier", "60 ch"),
    ]
    for i, (a, sub_a, b, sub_b) in enumerate(blocks):
        yy = 52 + i * 90
        h.append(f'<rect x="330" y="{yy}" width="92" height="68" rx="8" fill="{SAND if i<2 else MID}"/>')
        h.append(t(376, yy + 32, a, 20, PAPER if i == 2 else INK, 600, "middle"))
        h.append(t(376, yy + 54, sub_a, 14, SAND if i == 2 else MUTE, anchor="middle"))
        h.append(t(446, yy + 42, "+", 24, MUTE, 600, "middle"))
        h.append(f'<rect x="470" y="{yy}" width="92" height="68" rx="8" fill="{ESP}"/>')
        h.append(t(516, yy + 32, b, 19, PAPER, 600, "middle"))
        h.append(t(516, yy + 54, sub_b, 14, LINE, anchor="middle"))

    # Bracket into Sparse MoE block (calm paper with espresso frame)
    h.append(f'<path d="M578 86 h24 v180 h-24 M602 176 h44" fill="none" stroke="{ESP}" stroke-width="2.2" marker-end="url(#arr)"/>')
    h.append(f'<rect x="656" y="122" width="194" height="108" rx="12" fill="{PAPER}" stroke="{ESP}" stroke-width="2.2"/>')
    h.append(t(753, 164, "Criss-Cross + MoE", 20, INK, 600, "middle"))
    h.append(t(753, 192, "405,020 params", 17, MUTE, anchor="middle"))
    h.append(t(753, 214, "Top-2 routed experts", 14, MUTE, anchor="middle"))

    # Legend under Step 2
    h.append(f'<rect x="330" y="346" width="18" height="18" rx="3" fill="{SAND}" stroke="{LINE}"/>')
    h.append(t(358, 361, "raw sensor stream entering the model", 15, MUTE))
    h.append(f'<rect x="330" y="374" width="18" height="18" rx="3" fill="{ESP}"/>')
    h.append(t(358, 389, "physics-informed alignment rule (4–6 s HRF lag)", 15, MUTE))

    # Arrow 2 -> 3
    h.append(f'<path d="M858 176 h62" fill="none" stroke="{ESP}" stroke-width="2.4" marker-end="url(#arr)"/>')

    # Step 3: Two Clean Outputs (SINGLE RUST MARK: 0.997 numeral!)
    h.append(t(940, 22, "3 · SPLIT INTO TWO CLEAN SCORES", 15, MUTE, 600, ls=2))
    h.append(f'<rect x="940" y="52" width="516" height="134" rx="14" fill="{ESP}"/>')
    h.append(t(972, 108, 'Trait Score · <tspan fill="#e3b98f">0.997</tspan>', 36, PAPER, 400, font=FD))
    h.append(f'<rect x="940" y="52" width="8" height="134" rx="2" fill="{RUST}"/>')
    h.append(t(972, 140, "who you are — stable biological fingerprint across visits", 17, LINE))
    h.append(t(972, 166, "used for brain-age, memory decline, &amp; drug-trial screening", 15, SAND))

    h.append(t(1198, 224, "separated orthogonally from", 16, MUTE, anchor="middle", style="italic"))

    h.append(f'<rect x="940" y="246" width="516" height="122" rx="14" fill="{PAPER}" stroke="{INK}" stroke-width="1.8"/>')
    h.append(t(972, 298, "State Score · 0.036", 34, INK, 400, font=FD))
    h.append(t(972, 330, "how you feel right now — fleeting mood, task, &amp; attention", 17, MUTE))
    h.append(t(972, 354, "kept separate so passing thoughts never corrupt medical baselines", 15, MUTE))

    return f'<svg width="1456" height="430" viewBox="0 0 1456 430"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 4: STABILITY (Monday vs Tuesday: Jittery Raw vs Steady NeuroFlow)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_4() -> str:
    h: list[str] = []
    h.append(t(0, 18, "BEFORE · BASIC AI / RAW SCANS (JUMPS EVERY VISIT)", 15, MUTE, 600, ls=2))
    h.append(t(756, 18, "AFTER · NEUROFLOW TRAIT SUBSPACE (ROCK-STEADY)", 15, RUST, 600, ls=2))

    # Left panel: Scattered across Monday, Tuesday, Wednesday
    h.append(f'<rect x="0" y="34" width="698" height="350" rx="14" fill="{PAPER}" stroke="{LINE}" stroke-width="1.5"/>')
    days = ["Mon", "Tue", "Wed", "Thu"]
    for i, d in enumerate(days):
        xx = 110 + i * 165
        h.append(f'<line x1="{xx}" y1="68" x2="{xx}" y2="336" stroke="{LINE}" stroke-dasharray="4 4"/>')
        h.append(t(xx, 362, d, 16, MUTE, 600, "middle"))
    # 3 subjects jumping wildly
    noisy = [
        ([(110, 110), (275, 290), (440, 145), (605, 260)], INK, "Person A"),
        ([(110, 265), (275, 115), (440, 285), (605, 130)], MID, "Person B"),
        ([(110, 185), (275, 200), (440, 95), (605, 305)], MISS, "Person C"),
    ]
    for pts, col, name in noisy:
        pstr = " ".join(f"{x},{y}" for x, y in pts)
        h.append(f'<polyline points="{pstr}" fill="none" stroke="{col}" stroke-width="2.5" stroke-dasharray="5 4"/>')
        for x, y in pts:
            h.append(f'<circle cx="{x}" cy="{y}" r="7" fill="{PAPER}" stroke="{col}" stroke-width="2.5"/>')
        h.append(t(pts[0][0] - 16, pts[0][1] + 5, name, 14, col, 600, "end"))
    h.append(f'<rect x="24" y="46" width="224" height="32" rx="6" fill="{SAND}"/>')
    h.append(t(36, 67, "Stability ICC: 0.030 (unusable)", 15, INK, 600))

    # Right panel: Rock-steady separated tracks
    h.append(f'<rect x="756" y="34" width="700" height="350" rx="14" fill="{PAPER}" stroke="{RUST}" stroke-width="2"/>')
    for i, d in enumerate(days):
        xx = 868 + i * 165
        h.append(f'<line x1="{xx}" y1="68" x2="{xx}" y2="336" stroke="{LINE}" stroke-dasharray="4 4"/>')
        h.append(t(xx, 362, d, 16, MUTE, 600, "middle"))
    steady = [
        ([(868, 118), (1033, 121), (1198, 116), (1363, 119)], RUST, "Person A"),
        ([(868, 206), (1033, 203), (1198, 208), (1363, 205)], ESP, "Person B"),
        ([(868, 294), (1033, 297), (1198, 292), (1363, 295)], MID, "Person C"),
    ]
    for pts, col, name in steady:
        pstr = " ".join(f"{x},{y}" for x, y in pts)
        h.append(f'<polyline points="{pstr}" fill="none" stroke="{col}" stroke-width="4"/>')
        for x, y in pts:
            h.append(f'<circle cx="{x}" cy="{y}" r="7.5" fill="{col}"/>')
        h.append(t(pts[0][0] - 16, pts[0][1] + 5, name, 14, col, 600, "end"))
    h.append(f'<rect x="780" y="46" width="268" height="32" rx="6" fill="{PSOFT}"/>')
    h.append(t(792, 67, "Stability ICC: 0.997 model · 0.981 real", 15, RUST, 600))

    h.append(
        t(
            0,
            424,
            "Trained with Subject-Balanced batches (18 train / 6 unseen test subjects): MCI detection also rose from 0.859 → 1.000 AUC.",
            17,
            INK,
        )
    )
    return f'<svg width="1456" height="444" viewBox="0 0 1456 444"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 5: REAL HUMANS (Exact Slide 4 60-channel matrix + check/dashed list!)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_5() -> str:
    h: list[str] = []
    h.append(t(0, 18, "REAL HUMAN KERNEL FLOW 2 RECORDINGS · 60 CORTICAL CHANNELS (2.23 GB)", 15, MUTE, 600, ls=2))

    # Left: 10 x 6 sensor grid (calm espresso + sand; ONLY the focal verified cluster uses subtle warm highlight)
    h.append('<g transform="translate(0,38)">')
    for r in range(6):
        for c in range(10):
            in_focus = r < 3 and c < 5
            col = ESP if in_focus else SAND
            h.append(f'<rect x="{c*62}" y="{r*54}" width="54" height="46" rx="5" fill="{col}" stroke="{LINE if not in_focus else ESP}" stroke-width="1"/>')
            h.append(t(c * 62 + 27, r * 54 + 28, f"C{r*10+c+1:02d}", 13, PAPER if in_focus else MUTE, 600, "middle"))
    h.append(f'<rect x="-4" y="-4" width="310" height="162" rx="6" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    h.append(f'<line x1="306" y1="76" x2="344" y2="76" stroke="{INK}" stroke-width="2.2"/>')
    h.append(f'<rect x="344" y="48" width="276" height="56" rx="8" fill="{PAPER}" stroke="{INK}" stroke-width="1.8"/>')
    h.append(t(362, 72, "60 / 60 sensors pass cardiac QC", 16, INK, 600))
    h.append(t(362, 92, "Welch 0.8–1.8 Hz heartbeat check", 14, MUTE))
    h.append("</g>")
    h.append(t(0, 392, "OpenNeuro ds005927 (394.7 MB, 3 tasks) + ds006545 (1.84 GB, 5,400–8,340 raw channels).", 16, MUTE))

    # Right: Solid checkmarks (verified) vs Dashed open circles (not run yet) — exact Slide 4 pattern!
    items = [
        (True, "Real scaling law holds (ds005927)", "loss drops monotonically 1.245 → 0.980 → 0.963 → 0.925"),
        (True, "Decodes 3 unseen human tasks", "50.0% accuracy / 0.566 Macro-F1 (chance = 33.3%)"),
        (True, "Multi-visit human reliability (ds006545)", "held-out tail P75 ICC rises 0.307 raw → 0.656 → 0.981"),
        (False, "Multi-hospital FDA clinical trial", "not run yet — requires prospective clinical cohort"),
        (False, "100,000-hour multimodal scaling ceiling", "not measured yet — public corpus is 1,955 hours"),
    ]
    for i, (done, title, sub) in enumerate(items):
        yy = 48 + i * 76
        if done:
            h.append(f'<circle cx="716" cy="{yy}" r="18" fill="{ESP}"/>')
            h.append(f'<path d="M708 {yy} l6 6 l11 -13" fill="none" stroke="{PAPER}" stroke-width="3.2" stroke-linecap="round"/>')
        else:
            h.append(f'<circle cx="716" cy="{yy}" r="18" fill="none" stroke="{MISS}" stroke-width="2.4" stroke-dasharray="5 4"/>')
        h.append(t(752, yy - 2, title, 21, INK if done else MUTE, 600))
        h.append(t(752, yy + 22, sub, 16, RUST if i == 2 else MUTE))

    return f'<svg width="1456" height="426" viewBox="0 0 1456 426"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 6: BOTH SENSORS (3-Way Multimodal Ablation scale bars)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_6() -> str:
    h: list[str] = []
    h.append(t(0, 18, "STRICT SUBJECT-DISJOINT 3-WAY ABLATION · SAME MODEL, DIFFERENT SENSORS", 15, RUST, 600, ls=2))

    rows = [
        ("Electrical EEG only", "optical light turned off", 0.165, 0.925, "17.7 yrs", False),
        ("Optical TD-fNIRS only", "electrical EEG turned off", 0.228, 0.556, "22.2 yrs", False),
        ("Both sensors together", "EEG + TD-fNIRS + HRF alignment", 0.995, 1.000, "13.1 yrs", True),
    ]
    for i, (name, sub, icc, auc, mae, hi) in enumerate(rows):
        yy = 48 + i * 124
        bg = PSOFT if hi else PAPER
        bd = RUST if hi else LINE
        h.append(f'<rect x="0" y="{yy}" width="1100" height="104" rx="12" fill="{bg}" stroke="{bd}" stroke-width="{2.2 if hi else 1.5}"/>')
        h.append(t(24, yy + 42, name, 22, RUST if hi else INK, 600))
        h.append(t(24, yy + 68, sub, 16, MUTE))

        # Scale bar for Trait ICC (max width 480)
        bw = max(16, int(icc * 460))
        h.append(f'<rect x="360" y="{yy+26}" width="460" height="28" rx="4" fill="{SAND}"/>')
        h.append(f'<rect x="360" y="{yy+26}" width="{bw}" height="28" rx="4" fill="{RUST if hi else ESP}"/>')
        h.append(t(360, yy + 76, f"Trait ICC: {icc:.3f}", 17, RUST if hi else INK, 600))
        h.append(t(550, yy + 76, f"MCI AUC: {auc:.3f}", 17, INK, 500))
        h.append(t(710, yy + 76, f"Age MAE: {mae}", 17, MUTE, 500))

        # Right big numeral inside row
        h.append(t(1072, yy + 62, f"{icc:.3f}", 38, RUST if hi else INK, 400, "end", font=FD))

    # Right dark espresso callout
    h.append(f'<rect x="1140" y="48" width="316" height="352" rx="14" fill="{ESP}"/>')
    h.append(t(1168, 96, "WHY BOTH BEAT ONE", 14, PEACH, 600, ls=2))
    h.append(t(1168, 168, "4.4×", 64, PAPER, 400, font=FD))
    h.append(t(1168, 206, "higher repeat-visit stability", 20, PEACH, 600))
    h.append(t(1168, 234, "than either sensor alone", 18, PAPER))
    h.append(f'<line x1="1168" y1="264" x2="1428" y2="264" stroke="{MID}" stroke-width="1.5"/>')
    h.append(t(1168, 298, "Jaw/muscle noise breaks EEG.", 16, PSOFT))
    h.append(t(1168, 324, "Hair/pulse noise breaks light.", 16, PSOFT))
    h.append(t(1168, 354, "Cross-modal alignment cancels", 16, PEACH, 600))
    h.append(t(1168, 378, "both artifact sources at once.", 16, PEACH, 600))

    return f'<svg width="1456" height="430" viewBox="0 0 1456 430"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 7: PAYBACK (390-dot trial grid -> Screening Gate -> 110-dot rust grid)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_7() -> str:
    h: list[str] = []
    h.append(t(0, 18, "PHASE II/III CNS DRUG TRIAL · SAME 80% STATISTICAL POWER", 15, MUTE, 600, ls=2))

    # Left: 390 patients (first 110 in dark espresso, 280 quiet sand — NO rust yet)
    h.append(f'<rect x="0" y="34" width="540" height="360" rx="14" fill="{PAPER}" stroke="{LINE}" stroke-width="1.5"/>')
    h.append(t(24, 68, "Standard questionnaire trial · 390 patients", 20, INK, 600))
    h.append(t(24, 92, "low reliability (ICC 0.40) forces massive enrollment · $25.4M", 16, MUTE))
    for i in range(390):
        r, c = divmod(i, 26)
        cx = 28 + c * 19.2
        cy = 116 + r * 17.5
        col = ESP if i < 110 else LINE
        h.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.5" fill="{col}"/>')

    # Center arrow & screening gate (calm ink/paper)
    h.append(f'<path d="M554 214 h56" fill="none" stroke="{ESP}" stroke-width="2.6" marker-end="url(#arr)"/>')
    h.append(f'<rect x="622" y="138" width="168" height="152" rx="12" fill="{SAND}" stroke="{ESP}" stroke-width="2"/>')
    h.append(t(706, 176, "NEUROFLOW", 14, MUTE, 600, "middle", ls=2))
    h.append(t(706, 206, "Brain Screen", 22, INK, 600, "middle"))
    h.append(t(706, 234, "ICC 0.88", 17, INK, 600, "middle"))
    h.append(t(706, 258, "AUC 0.86", 17, MUTE, 500, "middle"))
    h.append(f'<path d="M798 214 h56" fill="none" stroke="{ESP}" stroke-width="2.6" marker-end="url(#arr)"/>')

    # Right top: 110-dot block (THE ONE RUST FOCAL MARK on Slide 7!)
    h.append(f'<rect x="866" y="34" width="590" height="206" rx="14" fill="{PAPER}" stroke="{LINE}" stroke-width="1.8"/>')
    h.append(t(890, 68, "NeuroFlow-enriched trial · 110 patients", 20, INK, 600))
    h.append(t(890, 92, "same 80% statistical power · $7.4M including $1.2k/scan", 16, MUTE))
    for i in range(110):
        r, c = divmod(i, 22)
        cx = 896 + c * 24.5
        cy = 118 + r * 23
        h.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="7" fill="{RUST}"/>')

    # Right bottom: Dark espresso net savings card
    h.append(f'<rect x="866" y="258" width="590" height="136" rx="14" fill="{ESP}"/>')
    h.append(t(894, 326, "$18.0M saved", 46, PAPER, 400, font=FD))
    h.append(t(894, 362, "71.8% fewer patients enrolled · ~12 months faster readout", 18, LINE))
    h.append(t(1426, 322, "-280", 40, PEACH, 400, "end", font=FD))
    h.append(t(1426, 352, "patients", 16, SAND, anchor="end"))

    h.append(t(0, 424, "Modeled via d_eff = d_true × √ICC × enrichment(AUC). Break-even sits near AUC 0.62 — positive ROI holds even at 2.5× scan cost.", 16, MUTE))
    return f'<svg width="1456" height="444" viewBox="0 0 1456 444"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 8: NEXT TESTS (5-Rung Evidence Ladder + 4 Multi-SME Sign-Off Seals)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_8() -> str:
    h: list[str] = []
    h.append(t(0, 18, "EVIDENCE LADDER · EVERY GAP DRAWN AS A GAP", 15, MUTE, 600, ls=2))

    rungs = [
        ("01", "Photon Physics &amp; QC", "16/16 pytest", True),
        ("02", "Real ds005927 Scaling", "0.566 Macro-F1", True),
        ("03", "Real ds006545 Visits", "0.981 P75 ICC", True),
        ("04", "3-Way Ablation &amp; UI", "0.995 vs 0.228", True),
        ("05", "Multi-Site FDA Trial", "not run yet", False),
        ("06", "100k-Hour Ceiling", "not measured", False),
    ]
    for i, (num, title, stat, done) in enumerate(rungs):
        xx = i * 244
        if done:
            h.append(f'<rect x="{xx}" y="38" width="232" height="148" rx="10" fill="{PAPER}" stroke="{ESP}" stroke-width="1.8"/>')
            h.append(f'<circle cx="{xx+28}" cy="68" r="13" fill="{ESP}"/>')
            h.append(f'<path d="M{xx+22} 68 l4 4 l8 -9" fill="none" stroke="{PAPER}" stroke-width="2.5"/>')
        else:
            h.append(f'<rect x="{xx}" y="38" width="232" height="148" rx="10" fill="url(#hatch)" stroke="{MISS}" stroke-width="1.8" stroke-dasharray="6 4"/>')
            h.append(f'<circle cx="{xx+28}" cy="68" r="13" fill="{PAPER}" stroke="{MISS}" stroke-width="2" stroke-dasharray="4 3"/>')
        h.append(t(xx + 52, 74, f"RUNG {num}", 13, MUTE, 600, ls=1.5))
        h.append(t(xx + 18, 114, title, 19, INK if done else MUTE, 600))
        h.append(t(xx + 18, 152, stat, 17, INK if done else MISS, 600 if done else 400))

    # SINGLE RUST FOCAL MARK on Slide 8: the open human specialist gate!
    h.append(t(0, 232, "HUMAN SPECIALIST SIGN-OFF REQUIRED BEFORE CLINICAL USE · 0 OF 4 SIGNED", 15, RUST, 600, ls=2))
    roles = [
        ("Board-Certified Neurologist", "Verifies clinical biomarker", "validity on real patients"),
        ("Optical Laser Safety Officer", "Certifies ANSI Z136 skin", "and eye exposure limits"),
        ("Clinical Biostatistician", "Audits pre-registered", "Phase II/III power plan"),
        ("FDA Regulatory Lead", "Reviews 510(k) / De Novo", "medical software dossier"),
    ]
    for i, (role, l1, l2) in enumerate(roles):
        xx = i * 368
        h.append(f'<rect x="{xx}" y="250" width="352" height="148" rx="12" fill="{PAPER}" stroke="{MISS}" stroke-width="1.8" stroke-dasharray="6 4"/>')
        h.append(f'<circle cx="{xx+46}" cy="304" r="28" fill="none" stroke="{MISS}" stroke-width="2" stroke-dasharray="4 3"/>')
        h.append(f'<circle cx="{xx+46}" cy="304" r="21" fill="none" stroke="{LINE}" stroke-width="1.2"/>')
        h.append(t(xx + 46, 308, "WAIT", 11, MISS, 600, "middle", ls=1))
        h.append(t(xx + 88, 294, role, 18, INK, 600))
        h.append(t(xx + 88, 318, l1, 14, MUTE))
        h.append(t(xx + 88, 338, l2, 14, MUTE))
        h.append(t(xx + 20, 378, "Not yet stamped · human specialist sign-off required", 12.5, MISS))

    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 9: STATE OF THE ART LANDSCAPE (4-column honest comparison)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_9() -> str:
    h: list[str] = []
    h.append(t(0, 18, "STATE OF THE ART · HOW EVERY BRAIN TOOL TRADES OFF COST, COMFORT, AND DEPTH", 15, MUTE, 600, ls=2))
    cols = [
        ("Hospital MRI / PET", "$3M+ shielded vault", "45–60 min in tube", "Whole brain (mm)", "Cannot scale to routine clinic visits", False),
        ("Hospital Gel EEG", "$15k–$60k cart", "30–45 min with gel", "Surface waves only", "Blurred depth &amp; ruined by motion", False),
        ("Surgical Implant", "$100k+ brain surgery", "Operating room", "Local single neurons", "For paralysis only — never everyday care", False),
        ("Wearable Light + EEG", "Normal clinic chair", "&lt;5 min · zero gel", "2 cm cortex + fast EEG", "No deep nuclei · FDA trial still ahead", True),
    ]
    for i, (name, cost, setup, sees, lim, ours) in enumerate(cols):
        x = i * 368
        fill = PAPER if ours else SAND
        stroke = RUST if ours else LINE
        sw = 2.8 if ours else 1.5
        h.append(f'<rect x="{x}" y="40" width="348" height="364" rx="14" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
        h.append(t(x + 22, 82, name, 22, RUST if ours else INK, 700))
        h.append(f'<line x1="{x + 22}" y1="100" x2="{x + 326}" y2="100" stroke="{LINE}" stroke-width="1.2"/>')
        rows = [("COST &amp; SETTING", cost), ("SETUP TIME", setup), ("WHAT IT SEES", sees), ("HONEST LIMIT", lim)]
        for r_idx, (k, v) in enumerate(rows):
            ry = 136 + r_idx * 64
            h.append(t(x + 22, ry, k, 12, MUTE, 600, ls=1.2))
            h.append(t(x + 22, ry + 24, v, 16, INK if r_idx < 3 else MUTE, 600 if r_idx == 0 else 400))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 10: NEXT 3 TO 5 YEARS (Three-Horizon Industry Roadmap)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_10() -> str:
    h: list[str] = []
    h.append(t(0, 18, "THE NEXT 3 TO 5 YEARS · HOW WEARABLE BRAIN AI ROLLS OUT ACROSS MEDICINE", 15, MUTE, 600, ls=2))
    h.append(f'<line x1="120" y1="112" x2="1336" y2="112" stroke="{LINE}" stroke-width="4"/>')
    waves = [
        ("YEARS 1–2 · FIRST BEACHHEAD", "Drug-Trial Screening", "Pharma &amp; CROs", "Screen patients before randomization", "Cut enrollment 390 → 110 patients", "Immediate $15M–$18M ROI per trial", True),
        ("YEARS 2–3 · SPECIALTY CARE", "Depression &amp; Memory Clinics", "TMS, Ketamine &amp; Concussion", "Day-1 baseline + Week-2 check", "See if prefrontal blood flow shifted", "Replace 8 weeks of guesswork", False),
        ("YEARS 3–5 · MASS SCALE", "Routine Brain Checkups", "100,000+ Hours · Any Headset", "Shared foundation model across caps", "Works like speech AI on any mic", "5-minute checkup like a blood panel", False),
    ]
    for i, (tag, title, who, b1, b2, b3, focal) in enumerate(waves):
        cx = 232 + i * 496
        bx = i * 496
        h.append(f'<circle cx="{cx}" cy="112" r="{18 if focal else 13}" fill="{RUST if focal else PAPER}" stroke="{RUST if focal else ESP}" stroke-width="3"/>')
        h.append(t(cx, 80, tag, 14, RUST if focal else MUTE, 700, "middle", ls=1.4))
        h.append(f'<rect x="{bx}" y="150" width="464" height="252" rx="14" fill="{PAPER if focal else SAND}" stroke="{RUST if focal else LINE}" stroke-width="{2.4 if focal else 1.4}"/>')
        h.append(t(bx + 24, 192, title, 24, RUST if focal else INK, 700))
        h.append(t(bx + 24, 222, who, 16, MUTE, 600))
        h.append(f'<line x1="{bx + 24}" y1="242" x2="{bx + 440}" y2="242" stroke="{LINE}" stroke-width="1.2"/>')
        for j, line in enumerate([b1, b2, b3]):
            h.append(t(bx + 24, 280 + j * 36, f"•  {line}", 17, INK))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 11: COMMERCIAL OPPORTUNITIES & BUYERS (4 Revenue Engines)
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_11() -> str:
    h: list[str] = []
    h.append(t(0, 18, "COMMERCIAL MAP · FOUR BUYERS ORDERED FROM FASTEST PAYBACK TO WIDEST SCALE", 15, MUTE, 600, ls=2))
    buyers = [
        ("01 · FASTEST ROI", "Pharma &amp; CROs", "$500k–$1.5M / trial", "Enrich Phase II/III CNS cohorts", "Saves $15M–$18M per trial budget", True),
        ("02 · RECURRING SAAS", "Specialty Clinics", "$1.5k–$3k / clinic / mo", "TMS, ketamine &amp; memory practices", "Objective Day-1 vs. Week-2 reports", False),
        ("03 · OEM LICENSING", "Headset Makers", "Per-device SDK license", "Hardware teams without AI stack", "Saves 2–3 years of software R&amp;D", False),
        ("04 · DATA NETWORK", "Multi-Site Network", "Enterprise consortium", "Privacy-safe de-identified benchmarks", "Stronger model with every new clinic", False),
    ]
    for i, (k, name, price, who, val, focal) in enumerate(buyers):
        y = 44 + i * 92
        h.append(f'<rect x="0" y="{y}" width="1456" height="78" rx="12" fill="{PAPER if focal else SAND}" stroke="{RUST if focal else LINE}" stroke-width="{2.4 if focal else 1.4}"/>')
        h.append(t(24, y + 32, k, 13, RUST if focal else MUTE, 700, ls=1.3))
        h.append(t(24, y + 58, name, 22, INK, 700))
        h.append(t(360, y + 48, price, 20, RUST if focal else ESP, 700))
        h.append(t(660, y + 48, who, 17, INK))
        h.append(t(1040, y + 48, val, 17, MUTE, 600))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 12: ENTERPRISE DEPLOYMENT & OPEN COMMUNITY SCALE
# ─────────────────────────────────────────────────────────────────────────────
def stage_slide_12() -> str:
    h: list[str] = []
    h.append(t(0, 18, "PRODUCTION READY · ENTERPRISE SECURITY ON THE LEFT, OPEN COMMUNITY ON THE RIGHT", 15, MUTE, 600, ls=2))
    # Left panel: Enterprise
    h.append(f'<rect x="0" y="42" width="708" height="362" rx="16" fill="{PAPER}" stroke="{ESP}" stroke-width="2.2"/>')
    h.append(t(28, 86, "ENTERPRISE &amp; HOSPITAL DEPLOYMENT", 14, MUTE, 700, ls=1.8))
    h.append(t(28, 122, "Runs Inside Any Private VPC in 5 Minutes", 26, INK, 700))
    ent = [
        "Optional X-API-Key authentication &amp; per-IP rate limiting",
        "Tamper-evident audit_log.jsonl with zero raw patient PHI stored",
        "Cached 42 ms CPU inference + 25 MB HDF5 upload safety guards",
        "Docker Compose &amp; Render one-click production templates ready",
        "19/19 automated backend, streaming &amp; concurrency tests passing",
    ]
    for i, line in enumerate(ent):
        h.append(t(28, 172 + i * 42, f"✓  {line}", 17, INK))

    # Right panel: Community & Next Step (single rust focal border)
    h.append(f'<rect x="748" y="42" width="708" height="362" rx="16" fill="{SAND}" stroke="{RUST}" stroke-width="2.4"/>')
    h.append(t(776, 86, "OPEN RESEARCH COMMUNITY &amp; BENCHMARKS", 14, RUST, 700, ls=1.8))
    h.append(t(776, 122, "Verify Every Number · Contribute Recordings", 26, INK, 700))
    com = [
        "100% open MIT code, physics solver, and Signal Desk UI",
        "Live OpenNeuro benchmarks (ds005927, ds006545, ds004514)",
        "1-click interactive web console + .snirf browser uploader",
        "Public benchmark leaderboard &amp; reproducible PyTorch DDP trainer",
        "Live site: mehtama1234.github.io/neuro-foundation-platform/",
    ]
    for i, line in enumerate(com):
        h.append(t(776, 172 + i * 42, f"→  {line}", 17, INK))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


SLIDES = [
    {
        "step": "problem",
        "badge": None,
        "q": "Can a lightweight headset measure the brain like an ECG measures the heart?",
        "a": "Yes — by pairing harmless pulses of light with brain-wave sensors in a normal clinic chair.",
        "why": "Psychiatry still relies on paper checklists and 8-week trial and error; over 90% of brain-drug trials fail.",
        "stage": stage_slide_1,
        "work": "Verified end-to-end on 2.23 GB of real human Kernel Flow 2 headset recordings (OpenNeuro ds005927 &amp; ds006545).",
        "pay": "Moving from $3M hospital MRIs to wearable headsets unlocks objective brain checks and saves $18M+ per drug trial.",
        "src": "NeuroFlow Platform v0.2 · github.com/mehtama1234/neuro-foundation-platform",
    },
    {
        "step": "light",
        "badge": ("#b-pulse", "PHOTON TIMING"),
        "q": "How does light separate deep brain blood flow from skin noise?",
        "a": "By timing photons to trillionths of a second: early light only grazed the skin; late light reached the cortex.",
        "why": "Without timing light arrival, surface heartbeat and scalp blood flow drown out the deeper brain signal.",
        "stage": stage_slide_2,
        "work": "Analytical DTOF solver matches Ban et al. (2022): 276.3 ps short path vs. 959.7 ps long path; 100% cardiac QC pass.",
        "pay": "Clean depth separation removes the need for expensive gel-cap setups or shielded hospital rooms.",
        "src": "src/neuroflow/physics/dtof.py · Ban et al. (2022) PMC8765296 · 16/16 automated tests passing",
    },
    {
        "step": "ai",
        "badge": ("#b-ai", "NEUROFLOW v0.2"),
        "q": "How does one AI read scans from completely different brain headsets?",
        "a": "It maps every sensor onto 3D brain coordinates, fuses electricity + light, and splits Trait from State.",
        "why": "Every lab places sensors differently; without 3D coordinates, you can never pool recordings to 100,000+ hours.",
        "stage": stage_slide_3,
        "work": "405,020-parameter Criss-Cross + Top-2 Sparse MoE backbone runs 4× faster on CPU and aligns the 4–6 s blood-flow lag.",
        "pay": "One hardware-agnostic foundation model scales across Kernel Flow 2, EEG caps, and future wearable generations.",
        "src": "src/neuroflow/models/neuroflow_fm.py · arXiv:2610.40277 MNI-152 canonicalization",
    },
    {
        "step": "stability",
        "badge": ("#b-stable", "REPEAT VISITS"),
        "q": "If you scan the same person on Monday and Tuesday, do they get the same score?",
        "a": "Only after separating lasting personal traits from passing mood — lifting stability from 0.030 to 0.997.",
        "why": "A medical test is unusable if a healthy person’s brain score jumps randomly from one appointment to the next.",
        "stage": stage_slide_4,
        "work": "Subject-Balanced batching keeps Trait stability at 0.997 while isolating transient mood/task State at 0.036.",
        "pay": "High test-retest reliability is the single biggest driver of smaller, cheaper clinical trials.",
        "src": "scripts/run_end_to_end_demo.py · strict 18 train / 6 unseen test-subject split",
    },
    {
        "step": "humans",
        "badge": ("#b-human", "REAL FLOW 2"),
        "q": "Does NeuroFlow actually work on real human headset recordings yet?",
        "a": "Yes on 2.23 GB of real Kernel Flow 2 data — lowering error monotonically and reaching 0.981 multi-visit stability.",
        "why": "Synthetic demos fool teams; real human hair, motion, and heartbeat are where brain AI models usually break.",
        "stage": stage_slide_5,
        "work": "Strictly held-out chronological 25% tails: 0.566 Macro-F1 across 3 tasks (ds005927) and 0.981 P75 ICC (ds006545).",
        "pay": "Proves the physics and AI hold up on real human optical moments before spending on a multi-site hospital trial.",
        "src": "OpenNeuro ds005927 (394.7 MB) &amp; ds006545 (1.84 GB) · checkpoints/neuroflow_v02_flow2.pt",
    },
    {
        "step": "fusion",
        "badge": ("#b-fusion", "3-WAY ABLATION"),
        "q": "Do you really need both light AND electricity, or is one sensor enough?",
        "a": "You need both — turning off either sensor drops repeat-visit stability from 0.995 down to ~0.20.",
        "why": "Jaw and muscle noise corrupts EEG while hair and heartbeat corrupt light; pairing them cancels both noise sources.",
        "stage": stage_slide_6,
        "work": "Multimodal fusion beats EEG-only and TD-fNIRS-only simultaneously on ICC (0.995), MCI AUC (1.000), and Age MAE (13.1 yrs).",
        "pay": "Justifies Kernel’s multimodal TD-fNIRS + dry EEG hardware architecture over single-sensor consumer headbands.",
        "src": "scripts/run_multimodal_ablation.py · dashboard/multimodal_ablation.json",
    },
    {
        "step": "payback",
        "badge": ("#b-pay", "TRIAL ROI"),
        "q": "How does a more reliable brain scan save $18 million on one drug trial?",
        "a": "By cutting noisy Phase II/III enrollment from 390 patients down to 110 — at the exact same 80% statistical power.",
        "why": "Each brain-drug trial patient costs ~$65,000; cutting trial size by 72% brings real therapies to patients a year faster.",
        "stage": stage_slide_7,
        "work": "Sensitivity audit confirms positive ROI across ±50% swings in scan cost ($0.6k–$3.0k) and patient cost ($32k–$98k).",
        "pay": "Even after paying $1,200 per wearable screening scan, net modeled savings stay ~$18.0M per CNS trial.",
        "src": "src/neuroflow/clinical/trial_simulator.py · interactive simulator live in Room 4 Decision Desk",
    },
    {
        "step": "next",
        "badge": None,
        "q": "What is proven today, and what remains honestly unverified?",
        "a": "Physics, 3D AI, and 2.23 GB real human benchmarks are verified; prospective hospital trials and 100k-hour scale come next.",
        "why": "Drawing unrun trials and pending specialist sign-offs as open dashed gates keeps engineering and clinical claims honest.",
        "stage": stage_slide_8,
        "work": "Rungs 1–4 are open-source, reproducible, and CI-verified; Rungs 5–6 require clinical partners and 0→4 specialist stamps.",
        "pay": "Gives pharma and neurotech teams an honest go/no-go scorecard before committing multi-year clinical budgets.",
        "src": "Every figure shows its source; every gap is drawn as a gap · mehtama1234.github.io/neuro-foundation-platform/",
    },
    {
        "step": "landscape",
        "badge": None,
        "q": "How do wearable light headsets compare to MRI, EEG, and brain implants?",
        "a": "They sit in the only sweet spot that works in a normal chair without surgery, messy gel, or a $3M vault.",
        "why": "Understanding the trade-offs of MRI, gel EEG, and implants makes it obvious why optical + dry EEG wins routine care.",
        "stage": stage_slide_9,
        "work": "Pairs 1.5–2.2 cm cortical oxygen depth with millisecond dry EEG in under 5 minutes of setup.",
        "pay": "Unlocks thousands of clinic visits per year instead of 30-person hospital MRI studies.",
        "src": "Plain-English Field Guide · live at #guide in the NeuroFlow Signal Desk",
    },
    {
        "step": "future",
        "badge": None,
        "q": "Where is wearable brain measurement headed over the next 3 to 5 years?",
        "a": "From rescuing drug trials (Years 1–2) to specialty clinics (Years 2–3) to routine 5-minute brain checkups (Years 3–5).",
        "why": "Every wave builds the data needed for the next — scaling from hundreds of hours today to 100,000+ hours.",
        "stage": stage_slide_10,
        "work": "3D MNI canonicalization lets new clinics pool data safely across different wearable headset generations.",
        "pay": "Starts with high-margin pharma contracts while building the foundation model for everyday clinic care.",
        "src": "NeuroFlow 3–5 Year Roadmap · configs/scale_100k_h100.yaml",
    },
    {
        "step": "commercial",
        "badge": None,
        "q": "Who pays for NeuroFlow first, and how does the business scale?",
        "a": "Pharma &amp; CRO drug trials pay on Day 1 for $15M–$18M savings, followed by clinic SaaS and headset OEM licensing.",
        "why": "A clear sequence of buyers avoids waiting 5 years for hospital reimbursement before generating revenue.",
        "stage": stage_slide_11,
        "work": "Software-only deployment works with existing Kernel Flow 2 and multimodal EEG+fNIRS hardware today.",
        "pay": "High-margin recurring software and per-trial licensing across four expanding customer segments.",
        "src": "Commercial Buyer Map &amp; Clinical Trial Simulator · Room 4 Decision Desk",
    },
    {
        "step": "community",
        "badge": None,
        "q": "How can enterprise teams deploy this safely — and how can the community join?",
        "a": "Private VPC Docker deployment with API keys and audit logs for enterprises; open MIT code and benchmarks for researchers.",
        "why": "Open science builds trust and data velocity; enterprise security and honest clinical gates make hospitals comfortable.",
        "stage": stage_slide_12,
        "work": "19/19 automated tests passing, hardened FastAPI runtime, live Signal Desk UI, and 6-chapter whitepaper PDF.",
        "pay": "Ready today for pilot partnerships with pharma CROs, specialty clinics, and open neuroimaging labs.",
        "src": "github.com/mehtama1234/neuro-foundation-platform · mehtama1234.github.io/neuro-foundation-platform/",
    },
]


HTML_HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NeuroFlow Platform — Hand-Crafted Illustrated Deck (Sense-to-Silicon Style)</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;1,400&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Sans+Condensed:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{
  --page:#f3ede2; --paper:#fbf7f0; --sand:#ece4d5; --line:#d9cdba;
  --ink:#2b2622; --mute:#5a5047; --miss:#8f7d69; --esp:#3a2e26;
  --rust:#9a4a22; --peach:#e3b98f; --psoft:#f5e6d3;
}
*{box-sizing:border-box;margin:0}
body{
  background:#1c1612;
  font-family:'Source Serif 4',Georgia,serif;
  color:var(--ink);
  min-height:100vh;
  display:flex;
  flex-direction:column;
  align-items:center;
  padding:16px 0 36px;
}
.topbar{
  width:min(1600px,96vw);
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  margin-bottom:12px;
  font:500 13px 'IBM Plex Sans Condensed',sans-serif;
  letter-spacing:.06em;
  color:#d9cdba;
}
.topbar .dots{display:flex;gap:5px}
.topbar .dot{
  width:26px;height:24px;border-radius:4px;
  border:1px solid rgba(243,237,226,.24);
  background:transparent;color:#c7b8a3;
  font:600 12px 'IBM Plex Sans Condensed',sans-serif;
  cursor:pointer;
}
.topbar .dot.on{background:var(--rust);border-color:var(--rust);color:var(--paper)}
.topbar .btns button{
  background:transparent;color:var(--paper);
  border:1px solid rgba(243,237,226,.28);
  padding:5px 12px;border-radius:4px;cursor:pointer;
  font:500 13px 'IBM Plex Sans Condensed',sans-serif;
  letter-spacing:.05em;margin-left:6px;
}
.topbar .btns button:hover{border-color:var(--paper);background:rgba(243,237,226,.08)}

.viewport{
  width:100%;
  display:flex;
  flex-direction:column;
  align-items:center;
}
.slide-wrap{
  display:none;
  transform-origin:top center;
}
.slide-wrap.active{display:block}
body.scroll-all .slide-wrap{display:block;margin-bottom:28px}

.slide{
  width:1600px;height:900px;
  background:var(--page);
  position:relative;overflow:hidden;
  padding:42px 72px 0;
  box-shadow:0 20px 56px rgba(0,0,0,.42);
}
.spine{display:flex;align-items:center;gap:0;height:44px;border-bottom:1.5px solid var(--ink);padding-bottom:10px}
.spine .brand{font:600 14px 'IBM Plex Sans Condensed',sans-serif;letter-spacing:.16em;margin-right:auto}
.step{display:flex;align-items:center;gap:7px;font:500 14px 'IBM Plex Sans Condensed',sans-serif;color:var(--miss);padding:0 11px;position:relative}
.step svg{width:20px;height:20px}
.step.on{color:var(--ink);font-weight:600}
.step.on::after{content:"";position:absolute;left:10px;right:10px;bottom:-12px;height:3px;background:var(--ink)}
.step.done{color:var(--mute)}
.sep{width:12px;height:1.5px;background:var(--line)}

.q{font:400 40px/1.12 Fraunces,Georgia,serif;letter-spacing:-.01em;margin-top:24px}
.a{font:italic 400 25px/1.24 Fraunces,Georgia,serif;color:var(--mute);margin-top:9px;max-width:1440px}
.why{margin-top:11px;font-size:19px;line-height:1.34;display:flex;gap:12px;align-items:flex-start;max-width:1440px}
.why b{flex:none;font:600 12px 'IBM Plex Sans Condensed',sans-serif;letter-spacing:.12em;background:var(--sand);color:var(--ink);padding:4px 8px;border-radius:3px;margin-top:2px}
.stage{margin-top:14px}

.badge{position:absolute;right:72px;top:106px;width:116px;text-align:center}
.badge svg{width:92px;height:92px}
.badge div{font:600 11px 'IBM Plex Sans Condensed',sans-serif;letter-spacing:.12em;color:var(--mute);margin-top:4px}
section.has-badge .q, section.has-badge .a, section.has-badge .why{max-width:1290px}

.duo{
  position:absolute;left:72px;right:72px;bottom:42px;
  display:grid;grid-template-columns:1fr 1fr;gap:28px;
  border-top:1.5px solid var(--ink);padding-top:12px;
}
.duo div{font-size:18.5px;line-height:1.3;display:flex;gap:12px;align-items:flex-start}
.duo b.k{flex:none;font:600 12px 'IBM Plex Sans Condensed',sans-serif;letter-spacing:.12em;padding:4px 8px;border-radius:3px;margin-top:2px}
.duo .w b.k{background:var(--esp);color:var(--paper)}
.duo .p b.k{background:var(--paper);color:var(--ink);border:1.5px solid var(--ink)}

.src{
  position:absolute;left:72px;right:72px;bottom:14px;
  font:400 13px 'IBM Plex Sans Condensed',sans-serif;color:var(--miss);
  display:flex;justify-content:space-between;align-items:center;
}
.src .nx{color:var(--ink);font-weight:600;letter-spacing:.04em}

@page { size: 1600px 900px; margin: 0; }
@media print {
  body{background:var(--page);padding:0;display:block}
  .topbar{display:none}
  .slide-wrap{display:block !important;transform:none !important;height:900px !important;margin:0 !important;page-break-after:always;break-after:page}
  .slide{box-shadow:none}
}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute">
 <defs>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fbf7f0"/><line x1="0" y1="0" x2="0" y2="7" stroke="#b9a78f" stroke-width="2.4"/></pattern>
  <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10" fill="none" stroke="#3a2e26" stroke-width="1.9"/></marker>

  <!-- Journey micro-icons (24x24) -->
  <symbol id="i-head" viewBox="0 0 24 24"><circle cx="12" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 10h14" stroke="currentColor" stroke-width="2.2"/><path d="M9 18v3M15 18v3" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-light" viewBox="0 0 24 24"><path d="M4 17 Q12 3 20 17" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="4" cy="17" r="2" fill="currentColor"/><circle cx="20" cy="17" r="2" fill="currentColor"/></symbol>
  <symbol id="i-ai" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="4" cy="7" r="2"/><circle cx="4" cy="17" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="20" cy="12" r="2"/></g><path d="M4 7 12 5M4 7l8 5M4 17l8-5M4 17l8 2M12 5l8 7M12 12h8M12 19l8-7" stroke="currentColor" stroke-width="1.1" fill="none"/></symbol>
  <symbol id="i-stable" viewBox="0 0 24 24"><path d="M3 8h18M3 16h18" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="8" r="2.2" fill="currentColor"/><circle cx="17" cy="8" r="2.2" fill="currentColor"/><circle cx="12" cy="16" r="2.2" fill="currentColor"/></symbol>
  <symbol id="i-human" viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1" fill="currentColor"/><rect x="14" y="4" width="6" height="6" rx="1" fill="currentColor"/><rect x="4" y="14" width="6" height="6" rx="1" fill="currentColor"/><rect x="14" y="14" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-fusion" viewBox="0 0 24 24"><circle cx="9" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="15" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-pay" viewBox="0 0 24 24"><path d="M3 19 9 13l4 3 8-9" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3 21h18" stroke="currentColor" stroke-width="1.6"/></symbol>
  <symbol id="i-ladder" viewBox="0 0 24 24"><path d="M5 21V3M19 21V3M5 7h14M5 12h14M5 17h14" stroke="currentColor" stroke-width="1.8" fill="none"/></symbol>

  <!-- Subject badges (120x120) -->
  <symbol id="b-pulse" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#ece4d5"/><rect x="18" y="30" width="84" height="60" rx="6" fill="#fbf7f0" stroke="#3a2e26" stroke-width="2.5"/><path d="M26 70 Q58 26 94 70" stroke="#9a4a22" stroke-width="3.5" fill="none"/><path d="M26 70 Q58 56 94 70" stroke="#3a2e26" stroke-width="2" stroke-dasharray="4 3" fill="none"/></symbol>
  <symbol id="b-ai" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#ece4d5"/><rect x="22" y="22" width="76" height="76" rx="10" fill="#3a2e26"/><path d="M34 46 h52 M34 62 h52 M34 78 h36" stroke="#e3b98f" stroke-width="4" stroke-linecap="round"/><circle cx="82" cy="78" r="7" fill="#9a4a22"/></symbol>
  <symbol id="b-stable" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#ece4d5"/><path d="M22 46 h76" stroke="#9a4a22" stroke-width="4.5" stroke-linecap="round"/><path d="M22 76 q12 -14 24 0 t24 0 t28 0" stroke="#3a2e26" stroke-width="3" stroke-dasharray="5 4" fill="none"/></symbol>
  <symbol id="b-human" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#ece4d5"/><rect x="20" y="24" width="22" height="22" rx="4" fill="#9a4a22"/><rect x="49" y="24" width="22" height="22" rx="4" fill="#9a4a22"/><rect x="78" y="24" width="22" height="22" rx="4" fill="#e3b98f"/><rect x="20" y="53" width="22" height="22" rx="4" fill="#9a4a22"/><rect x="49" y="53" width="22" height="22" rx="4" fill="#e3b98f"/><rect x="78" y="53" width="22" height="22" rx="4" fill="#e3b98f"/><rect x="20" y="82" width="80" height="14" rx="4" fill="#3a2e26"/></symbol>
  <symbol id="b-fusion" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#ece4d5"/><circle cx="46" cy="60" r="28" fill="#3a2e26" opacity=".88"/><circle cx="74" cy="60" r="28" fill="#9a4a22" opacity=".85"/></symbol>
  <symbol id="b-pay" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#ece4d5"/><rect x="22" y="64" width="22" height="34" rx="3" fill="#3a2e26"/><rect x="50" y="46" width="22" height="52" rx="3" fill="#6b5c4e"/><rect x="78" y="24" width="22" height="74" rx="3" fill="#9a4a22"/></symbol>
 </defs>
</svg>

<div class="topbar">
  <div style="display:flex;align-items:center;gap:12px;">
    <a href="../" style="color:#f3ede2;text-decoration:none;border:1px solid #6b5c4e;padding:4px 10px;border-radius:4px;font-size:12px;letter-spacing:.04em;">← Signal Desk</a>
    <a href="../booklet/" style="color:#e3b98f;text-decoration:none;font-size:12px;letter-spacing:.04em;">Whitepaper Booklet ↗</a>
    <span id="counter">SLIDE 01 / 08 · NeuroFlow Platform (Hand-Crafted SVG Edition)</span>
  </div>
  <div class="dots" id="dots"></div>
  <div class="btns">
    <button onclick="go(-1)">‹ Prev</button>
    <button onclick="go(1)">Next ›</button>
    <button onclick="toggleScroll()" id="scrollBtn">All Slides</button>
    <a href="neuroflow_deck.pdf" download style="color:#f3ede2;text-decoration:none;border:1px solid #9a4a22;background:#9a4a22;padding:5px 10px;border-radius:4px;font-size:12px;">Download PDF ↓</a>
    <button onclick="window.print()">Print</button>
  </div>
</div>

<div class="viewport" id="viewport">
"""

HTML_FOOT = """</div>
<script>
const wraps = Array.from(document.querySelectorAll('.slide-wrap'));
const dotsEl = document.getElementById('dots');
let cur = 0;

wraps.forEach((_, i) => {
  const b = document.createElement('button');
  b.className = 'dot' + (i === 0 ? ' on' : '');
  b.textContent = String(i + 1).padStart(2, '0');
  b.onclick = () => show(i);
  dotsEl.appendChild(b);
});

function rescale() {
  const availW = Math.min(window.innerWidth - 32, 1600);
  const availH = window.innerHeight - 86;
  const isAll = document.body.classList.contains('scroll-all');
  const s = isAll ? Math.min(1, availW / 1600) : Math.min(1, availW / 1600, availH / 900);
  wraps.forEach(w => {
    w.style.transform = `scale(${s})`;
    w.style.height = `${Math.round(900 * s)}px`;
    w.style.width = `${Math.round(1600 * s)}px`;
  });
}

function show(idx) {
  cur = (idx + wraps.length) % wraps.length;
  wraps.forEach((w, i) => w.classList.toggle('active', i === cur));
  Array.from(dotsEl.children).forEach((d, i) => d.classList.toggle('on', i === cur));
  document.getElementById('counter').textContent =
    `SLIDE ${String(cur + 1).padStart(2, '0')} / ${String(wraps.length).padStart(2, '0')} · NeuroFlow Platform (Hand-Crafted SVG Edition)`;
  rescale();
}
function go(d) { show(cur + d); }
function toggleScroll() {
  document.body.classList.toggle('scroll-all');
  document.getElementById('scrollBtn').textContent =
    document.body.classList.contains('scroll-all') ? 'Single Slide' : 'All Slides';
  rescale();
}

const params = new URLSearchParams(window.location.search);
if (params.has('slide')) {
  const n = parseInt(params.get('slide'), 10);
  if (!Number.isNaN(n) && n >= 1 && n <= wraps.length) cur = n - 1;
}
show(cur);
window.addEventListener('resize', rescale);
window.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  if (e.key === 'Home') show(0);
  if (e.key === 'End') show(wraps.length - 1);
});
</script>
</body>
</html>
"""


def build() -> None:
    root = Path(__file__).resolve().parents[1]
    out_path = root / "decks" / "neuroflow_deck.html"
    chunks = [HTML_HEAD]
    for i, sl in enumerate(SLIDES):
        has_badge = " has-badge" if sl["badge"] else ""
        badge_html = ""
        if sl["badge"]:
            sym, label = sl["badge"]
            badge_html = f'<div class="badge"><svg><use href="{sym}"/></svg><div>{label}</div></div>'
        next_txt = ""
        if i + 1 < len(SLIDES):
            nxt_key = SLIDES[i + 1]["step"]
            nxt_label = dict((k, lbl) for k, _, lbl in STEPS)[nxt_key]
            next_txt = f'<span class="nx">Next → {nxt_label}</span>'
        chunks.append(
            f'<div class="slide-wrap{" active" if i == 0 else ""}">\n'
            f'<section class="slide{has_badge}">\n'
            f'  {spine(sl["step"])}\n'
            f'  {badge_html}\n'
            f'  <div class="q">{sl["q"]}</div>\n'
            f'  <div class="a">{sl["a"]}</div>\n'
            f'  <div class="why"><b>WHY IT MATTERS</b><span>{sl["why"]}</span></div>\n'
            f'  <div class="stage">{sl["stage"]()}</div>\n'
            f'  <div class="duo">'
            f'<div class="w"><b class="k">WILL IT WORK?</b><span>{sl["work"]}</span></div>'
            f'<div class="p"><b class="k">WILL IT PAY?</b><span>{sl["pay"]}</span></div>'
            f"</div>\n"
            f'  <div class="src"><span>{sl["src"]}</span>{next_txt}<span>{i + 1} / {len(SLIDES)}</span></div>\n'
            f"</section>\n</div>\n"
        )
    chunks.append(HTML_FOOT)
    out_path.write_text("".join(chunks), encoding="utf-8")
    print(f"Built {len(SLIDES)}-slide hand-crafted SVG deck -> {out_path}")


if __name__ == "__main__":
    build()
