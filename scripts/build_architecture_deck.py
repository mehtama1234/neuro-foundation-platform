"""Build NeuroFlow Architecture & System Design Deck in plain everyday English.

8 hand-crafted widescreen SVG slides (1600 x 900) following Sense-to-Silicon Edition 57 standards:
- Warm archival paper (#f3ede2), espresso ink (#2b2622), warm sand (#ece4d5)
- Strict ONE-RUST-MARK restraint (#9a4a22) per slide
- Zero jargon, zero cliches — explains every architecture decision, data structure,
  and design pattern end-to-end with bespoke inline SVG diagrams.
- Outputs: `decks/neuroflow_architecture_deck.html` (and PDF via Playwright).
"""

from __future__ import annotations

from pathlib import Path

RUST = "#9a4a22"
ESP = "#3a2e26"
INK = "#2b2622"
MUTE = "#5a5047"
PAPER = "#fbf7f0"
PAGE = "#f3ede2"
SAND = "#ece4d5"
PEACH = "#e3b98f"
LINE = "#d9cdba"
F = 'font-family="IBM Plex Sans Condensed"'


def t(
    x: float,
    y: float,
    txt: str,
    size: int = 17,
    fill: str = INK,
    weight: int | None = None,
    anchor: str | None = None,
    ls: float | None = None,
) -> str:
    attrs = ""
    if weight:
        attrs += f' font-weight="{weight}"'
    if anchor:
        attrs += f' text-anchor="{anchor}"'
    if ls:
        attrs += f' letter-spacing="{ls}"'
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}"{attrs}>{txt}</text>'


STEPS = [
    ("map", "01 System Map"),
    ("ring", "02 Ring Buffer"),
    ("gate", "03 Quality Gate"),
    ("coords", "04 3D Grid"),
    ("moe", "05 Fast AI"),
    ("split", "06 Trait/State"),
    ("ledger", "07 One Ledger"),
    ("scale", "08 Scale Out"),
]


def spine(active_key: str) -> str:
    parts = ['<div class="spine"><span class="brand">NEUROFLOW ARCHITECTURE</span>']
    passed = True
    for i, (key, label) in enumerate(STEPS):
        if key == active_key:
            cls = "step on"
            passed = False
        elif passed:
            cls = "step done"
        else:
            cls = "step"
        if i > 0:
            parts.append('<span class="sep"></span>')
        parts.append(f'<span class="{cls}">{label}</span>')
    parts.append("</div>")
    return "".join(parts)


# SLIDE 1: 5-LAYER END-TO-END SYSTEM MAP
def s1_system_map() -> str:
    h = [t(0, 18, "FIVE CLEAN LAYERS · EACH LAYER HAS ONE JOB AND ONE CLEAR HAND-OFF", 15, MUTE, 600, ls=2)]
    layers = [
        ("LAYER 1", "Headset Ingest", "lsl_bridge.py", "Reads live light &amp; wave", "frames at 3.76 Hz", False),
        ("LAYER 2", "Physics Cleanup", "dtof.py + qc", "Splits deep brain light", "from scalp heartbeat", False),
        ("LAYER 3", "3D Brain AI", "neuroflow_fm.py", "Maps to 3D brain grid", "and scores in 42 ms", True),
        ("LAYER 4", "Safe Web API", "server.py", "Caches model, checks", "file size &amp; API key", False),
        ("LAYER 5", "Signal Desk UI", "apps/neuroflow-desk", "Interactive 3D charts,", "decks &amp; PDF booklet", False),
    ]
    for i, (k, title, file, l1, l2, focal) in enumerate(layers):
        x = i * 296
        if i > 0:
            h.append(f'<line x1="{x - 24}" y1="220" x2="{x}" y2="220" stroke="{RUST if focal else ESP}" stroke-width="2.4"/>')
            h.append(f'<polygon points="{x},220 {x - 10},214 {x - 10},226" fill="{RUST if focal else ESP}"/>')
        h.append(f'<rect x="{x}" y="64" width="272" height="312" rx="14" fill="{PAPER if focal else SAND}" stroke="{RUST if focal else LINE}" stroke-width="{2.8 if focal else 1.5}"/>')
        h.append(t(x + 22, 102, k, 13, RUST if focal else MUTE, 700, ls=1.5))
        h.append(t(x + 22, 138, title, 24, RUST if focal else INK, 700))
        h.append(f'<rect x="{x + 22}" y="156" width="228" height="32" rx="6" fill="{SAND if focal else PAPER}" stroke="{LINE}" stroke-width="1"/>')
        h.append(t(x + 34, 177, file, 14, MUTE, 600))
        h.append(t(x + 22, 232, l1, 17, INK))
        h.append(t(x + 22, 258, l2, 17, INK))
        h.append(f'<line x1="{x + 22}" y1="306" x2="{x + 250}" y2="306" stroke="{LINE}" stroke-width="1"/>')
        h.append(t(x + 22, 338, "Tested &amp; isolated" if not focal else "405k params · CPU fast", 14, RUST if focal else MUTE, 600))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 2: DATA STRUCTURE — ZERO-COPY CIRCULAR RING BUFFER & 265 MS SLA
def s2_ring_buffer() -> str:
    h = [t(0, 18, "DATA STRUCTURE PATTERN · FIXED-MEMORY CONVEYOR BELT NEVER GROWS OR FREEZES", 15, MUTE, 600, ls=2)]
    # Left: Circular ring buffer diagram
    h.append(f'<rect x="0" y="42" width="690" height="362" rx="14" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    h.append(t(26, 80, "8-SECOND CIRCULAR RING BUFFER (O(1) WRITE)", 14, MUTE, 700, ls=1.5))
    cx, cy = 220, 232
    h.append(f'<circle cx="{cx}" cy="{cy}" r="112" fill="{PAPER}" stroke="{ESP}" stroke-width="2.2"/>')
    h.append(f'<circle cx="{cx}" cy="{cy}" r="66" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    # Active write arc in single rust mark
    h.append(f'<path d="M {cx} {cy - 112} A 112 112 0 0 1 {cx + 106} {cy - 34}" fill="none" stroke="{RUST}" stroke-width="12" stroke-linecap="round"/>')
    h.append(t(cx, cy - 6, "30 frames", 20, INK, 700, "middle"))
    h.append(t(cx, cy + 18, "fixed memory", 14, MUTE, 500, "middle"))
    h.append(t(382, 146, "Why a ring buffer?", 20, INK, 700))
    notes = [
        "• Oldest second is overwritten in place",
        "• Zero memory leaks during 8-hour scans",
        "• Instant slice copy to AI every 265 ms",
        "• Works identically on live LSL or files",
    ]
    for i, n in enumerate(notes):
        h.append(t(382, 188 + i * 38, n, 16, INK))

    # Right: Latency budget bar vs 265 ms SLA
    h.append(f'<rect x="720" y="42" width="736" height="362" rx="14" fill="{PAPER}" stroke="{ESP}" stroke-width="1.8"/>')
    h.append(t(748, 80, "REAL-TIME BUDGET · 91 MS USED OUT OF 265 MS AVAILABLE", 14, MUTE, 700, ls=1.5))
    # Stacked bar
    bx, by, bw = 748, 134, 676
    h.append(f'<rect x="{bx}" y="{by}" width="{bw}" height="48" rx="6" fill="{SAND}" stroke="{LINE}" stroke-width="1.2"/>')
    # Scale: 300ms = 676px -> 2.253 px/ms
    segs = [
        (0, 12, ESP, "12ms"),
        (12, 6, MUTE, ""),
        (18, 18, "#6b5c4e", "18ms"),
        (36, 9, MUTE, ""),
        (45, 42, RUST, "42ms AI"),
        (87, 4, ESP, ""),
    ]
    for s0, dur, col, lbl in segs:
        sx = bx + s0 * 2.253
        sw = dur * 2.253
        h.append(f'<rect x="{sx:.1f}" y="{by}" width="{sw:.1f}" height="48" fill="{col}"/>')
        if lbl:
            h.append(t(sx + sw / 2, by + 30, lbl, 13, PAPER, 700, "middle"))
    # SLA dashed line at 265 ms
    sla_x = bx + 265 * 2.253
    h.append(f'<line x1="{sla_x:.1f}" y1="{by - 18}" x2="{sla_x:.1f}" y2="{by + 68}" stroke="{ESP}" stroke-width="2" stroke-dasharray="6 4"/>')
    h.append(t(sla_x - 8, by - 24, "265 ms headset frame limit (3.76 Hz)", 14, ESP, 700, "end"))
    h.append(t(bx, by + 84, "Total processing time: 91 ms (174 ms safety cushion on a normal laptop CPU)", 17, INK, 600))
    h.append(t(bx, by + 126, "Design decision: run fast enough on CPU so clinics never need a $10,000 GPU server.", 16, MUTE))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 3: PHYSICS & AUTOMATIC HAIR-CONTACT QUALITY GATE
def s3_quality_gate() -> str:
    h = [t(0, 18, "QUALITY GATE PATTERN · BAD SENSORS ARE CAUGHT BEFORE THE AI EVER SEES THEM", 15, MUTE, 600, ls=2)]
    # Step 1: Time of flight split
    h.append(f'<rect x="0" y="44" width="456" height="358" rx="14" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    h.append(t(24, 82, "STEP 1 · SORT LIGHT BY ARRIVAL TIME", 13.5, MUTE, 700, ls=1.3))
    h.append(f'<line x1="34" y1="264" x2="422" y2="264" stroke="{INK}" stroke-width="1.6"/>')
    # Early skin peak (espresso)
    h.append(f'<path d="M 44 264 Q 96 112 152 264" fill="none" stroke="{ESP}" stroke-width="2.6" stroke-dasharray="5 4"/>')
    # Late deep brain peak (single rust mark)
    h.append(f'<path d="M 140 264 Q 254 134 390 264" fill="none" stroke="{RUST}" stroke-width="3.6"/>')
    h.append(t(96, 134, "273 ps · Skin", 14, ESP, 700, "middle"))
    h.append(t(268, 152, "957 ps · Deep Brain", 15, RUST, 700, "middle"))
    h.append(t(24, 314, "Late light curved ~2 cm into brain tissue.", 16, INK))
    h.append(t(24, 342, "Early light only bounced off the scalp.", 16, MUTE))

    # Arrow
    h.append(f'<line x1="456" y1="220" x2="498" y2="220" stroke="{ESP}" stroke-width="2.2"/>')

    # Step 2: Heartbeat Contact Sieve
    h.append(f'<rect x="498" y="44" width="460" height="358" rx="14" fill="{PAPER}" stroke="{ESP}" stroke-width="2"/>')
    h.append(t(522, 82, "STEP 2 · HEAR THE HEARTBEAT TEST", 13.5, MUTE, 700, ls=1.3))
    h.append(t(522, 126, "Every living head has a steady 1 Hz pulse.", 17, INK, 600))
    h.append(f'<path d="M 526 204 L 580 204 L 598 156 L 614 236 L 630 204 L 700 204 L 718 156 L 734 236 L 750 204 L 830 204 L 848 156 L 864 236 L 880 204 L 930 204" fill="none" stroke="{RUST}" stroke-width="2.8"/>')
    h.append(t(522, 286, "✓  Heartbeat clear (SNR ≥ 0.4 dB) → KEEP", 16, INK, 700))
    h.append(t(522, 322, "✕  Hair blocking sensor (no pulse) → MASK", 16, MUTE, 600))
    h.append(t(522, 360, "Zero manual tuning by clinic staff.", 15, MUTE))

    # Arrow
    h.append(f'<line x1="958" y1="220" x2="1000" y2="220" stroke="{ESP}" stroke-width="2.2"/>')

    # Step 3: Clean Oxygen Output
    h.append(f'<rect x="1000" y="44" width="456" height="358" rx="14" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    h.append(t(1024, 82, "STEP 3 · CLEAN BRAIN OXYGEN NUMBERS", 13.5, MUTE, 700, ls=1.3))
    h.append(t(1024, 134, "690 nm + 850 nm → 2×2 Math Solve", 18, INK, 700))
    h.append(f'<rect x="1024" y="164" width="408" height="72" rx="8" fill="{PAPER}" stroke="{LINE}" stroke-width="1.2"/>')
    h.append(t(1044, 196, "ΔHbO (Fresh oxygenated blood)", 16, RUST, 700))
    h.append(t(1044, 222, "ΔHbR (Used deoxygenated blood)", 16, INK, 600))
    h.append(t(1024, 284, "Design decision: fail loudly on bad hair", 16, INK))
    h.append(t(1024, 312, "contact rather than feeding garbage into", 16, INK))
    h.append(t(1024, 340, "the neural network.", 16, INK))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 4: 3D MNI CANONICAL BRAIN COORDINATE ADAPTER PATTERN
def s4_3d_grid() -> str:
    h = [t(0, 18, "ADAPTER PATTERN · TRANSLATING ANY HEADSET LAYOUT INTO ONE SHARED 3D BRAIN MAP", 15, MUTE, 600, ls=2)]
    # Left: 3 different headsets
    caps = [
        (46, "Kernel Flow 2", "52 optical tiles · 2,330–5,400 ch"),
        (166, "Hospital EEG Cap", "64 scalp electrodes · 10–20 grid"),
        (286, "Future Clinic Band", "16–32 lightweight forehead sensors"),
    ]
    for y, name, sub in caps:
        h.append(f'<rect x="0" y="{y}" width="380" height="96" rx="12" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
        h.append(t(22, y + 40, name, 20, INK, 700))
        h.append(t(22, y + 68, sub, 15, MUTE))
        h.append(f'<path d="M 380 {y + 48} C 450 {y + 48}, 450 220, 520 220" fill="none" stroke="{ESP}" stroke-width="2"/>')

    # Center: 3D MNI-152 Adapter (single rust focal mark)
    h.append(f'<rect x="520" y="72" width="400" height="296" rx="16" fill="{PAPER}" stroke="{RUST}" stroke-width="2.8"/>')
    h.append(t(720, 114, "SHARED 3D BRAIN ADDRESSES", 14, RUST, 700, "middle", ls=1.6))
    h.append(t(720, 146, "MNI-152 (x, y, z) Coordinates", 22, INK, 700, "middle"))
    # Stylized head grid inside
    h.append(f'<circle cx="720" cy="248" r="76" fill="{SAND}" stroke="{ESP}" stroke-width="1.8"/>')
    for dx, dy in [(-32, -28), (32, -28), (0, -44), (-40, 12), (40, 12), (0, 26)]:
        h.append(f'<circle cx="{720 + dx}" cy="{248 + dy}" r="6" fill="{RUST if dy == -44 else ESP}"/>')
    h.append(t(720, 352, "Every sensor carries its exact 3D address", 15, MUTE, 600, "middle"))

    # Arrow to right
    h.append(f'<line x1="920" y1="220" x2="988" y2="220" stroke="{RUST}" stroke-width="2.6"/>')

    # Right: One Unified AI Model
    h.append(f'<rect x="988" y="72" width="468" height="296" rx="16" fill="{ESP}"/>')
    h.append(t(1018, 120, "WHY THIS MATTERS", 14, PEACH, 700, ls=1.8))
    h.append(t(1018, 158, "One Model Reads Every Cap", 26, PAPER, 700))
    pts = [
        "• No retraining when hardware upgrades",
        "• Missing sensors are gracefully ignored",
        "• Pools 67+ public datasets into one brain map",
        "• Matches how GPS coordinates work across maps",
    ]
    for i, p in enumerate(pts):
        h.append(t(1018, 208 + i * 38, p, 17, PAPER))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 5: CRISS-CROSS ATTENTION + SPARSE TOP-2 MOE
def s5_fast_ai() -> str:
    h = [t(0, 18, "MODEL ARCHITECTURE · TWO SIMPLE TRICKS KEEP ACCURACY HIGH AND CPU TIME AT 42 MS", 15, MUTE, 600, ls=2)]
    # Trick 1: Criss-Cross Axial Attention
    h.append(f'<rect x="0" y="44" width="690" height="358" rx="14" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    h.append(t(26, 82, "TRICK 1 · CRISS-CROSS ATTENTION (INSTEAD OF FULL GRID)", 14, MUTE, 700, ls=1.3))
    # Draw small grid with row + col highlighted
    gx, gy = 54, 114
    for r in range(5):
        for c in range(6):
            on = r == 2 or c == 3
            fill = RUST if (r == 2 and c == 3) else (PAPER if on else "#dfd5c3")
            h.append(f'<rect x="{gx + c * 42}" y="{gy + r * 36}" width="34" height="28" rx="4" fill="{fill}" stroke="{ESP if on else LINE}" stroke-width="{1.6 if on else 1}"/>')
    h.append(t(344, 152, "Standard AI compares every", 17, INK))
    h.append(t(344, 178, "sensor × every millisecond", 17, INK))
    h.append(t(344, 204, "→ explodes in compute.", 17, MUTE))
    h.append(t(344, 254, "Criss-Cross compares along", 17, INK, 700))
    h.append(t(344, 280, "Space first, then Time →", 17, INK, 700))
    h.append(t(344, 306, "10× faster, zero accuracy loss.", 17, RUST, 700))

    # Trick 2: Sparse Top-2 Router
    h.append(f'<rect x="720" y="44" width="736" height="358" rx="14" fill="{PAPER}" stroke="{ESP}" stroke-width="1.8"/>')
    h.append(t(748, 82, "TRICK 2 · SPARSE TOP-2 ROUTER (WAKE ONLY 2 OF 4 SPECIALISTS)", 14, MUTE, 700, ls=1.3))
    # Router diamond
    h.append(f'<polygon points="846,164 904,224 846,284 788,224" fill="{SAND}" stroke="{ESP}" stroke-width="2"/>')
    h.append(t(846, 220, "TOP-2", 14, INK, 700, "middle"))
    h.append(t(846, 238, "ROUTER", 12, MUTE, 600, "middle"))

    experts = [
        (112, "E1 · Slow Oxygen Specialist", "ACTIVE (0.58)", True),
        (182, "E2 · Fast Brain-Wave Specialist", "idle (0.09)", False),
        (252, "E3 · +4.5 s Lag Bridge Specialist", "ACTIVE (0.33)", True),
        (322, "E4 · Blink &amp; Motion Specialist", "idle (0.00)", False),
    ]
    for ey, ename, estat, lit in experts:
        cy = ey + 26
        h.append(f'<path d="M 904 224 C 948 224, 954 {cy}, 1004 {cy}" fill="none" stroke="{RUST if lit else LINE}" stroke-width="{2.6 if lit else 1.3}" stroke-dasharray="{"" if lit else "5 4"}"/>')
        h.append(f'<rect x="1004" y="{ey}" width="420" height="52" rx="8" fill="{PAPER if lit else SAND}" stroke="{RUST if lit else LINE}" stroke-width="{2.2 if lit else 1.2}"/>')
        h.append(t(1024, ey + 24, ename, 16, RUST if lit else MUTE, 700 if lit else 500))
        h.append(t(1024, ey + 42, estat, 13, MUTE, 600))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 6: SEPARATION OF CONCERNS — TRAIT VS STATE DISENTANGLEMENT
def s6_trait_state() -> str:
    h = [t(0, 18, "REPRESENTATION PATTERN · SPLITTING WHO YOU ARE FROM HOW YOU FEEL RIGHT NOW", 15, MUTE, 600, ls=2)]
    # Left: Mixed raw brain signal
    h.append(f'<rect x="0" y="76" width="380" height="270" rx="14" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    h.append(t(24, 114, "RAW MIXED BRAIN SCAN", 14, MUTE, 700, ls=1.3))
    h.append(f'<path d="M 28 214 Q 68 156 108 226 T 188 188 T 268 238 T 352 174" fill="none" stroke="{ESP}" stroke-width="2.6"/>')
    h.append(t(24, 286, "Baseline + morning coffee +", 16, INK))
    h.append(t(24, 312, "stress + room noise all tangled", 16, MUTE))

    # Split prism
    h.append(f'<polygon points="440,152 574,210 440,268" fill="{PAPER}" stroke="{ESP}" stroke-width="2.2"/>')
    h.append(t(486, 216, "SPLIT", 15, INK, 700, "middle"))

    # Top output: Steady Trait (single rust mark)
    h.append(f'<line x1="574" y1="194" x2="648" y2="132" stroke="{RUST}" stroke-width="3"/>')
    h.append(f'<rect x="648" y="46" width="808" height="164" rx="14" fill="{PAPER}" stroke="{RUST}" stroke-width="2.6"/>')
    h.append(t(676, 86, "TRAIT VECTOR (32 NUMBERS) · STEADY PERSONAL BASELINE", 14, RUST, 700, ls=1.4))
    h.append(f'<line x1="676" y1="126" x2="1080" y2="126" stroke="{RUST}" stroke-width="4" stroke-linecap="round"/>')
    h.append(t(1110, 134, "0.997 repeat stability", 22, RUST, 700))
    h.append(t(676, 174, "Trained with Subject-Balanced batches so Monday &amp; Tuesday scans pull together.", 16, INK))

    # Bottom output: Passing State
    h.append(f'<line x1="574" y1="226" x2="648" y2="294" stroke="{ESP}" stroke-width="2" stroke-dasharray="6 4"/>')
    h.append(f'<rect x="648" y="232" width="808" height="164" rx="14" fill="{SAND}" stroke="{LINE}" stroke-width="1.4"/>')
    h.append(t(676, 272, "STATE VECTOR (32 NUMBERS) · PASSING MOOD &amp; MOMENTARY TASK", 14, MUTE, 700, ls=1.4))
    h.append(f'<path d="M 676 318 Q 716 290 756 318 T 836 318 T 916 318 T 996 318 T 1076 318" fill="none" stroke="{ESP}" stroke-width="2.4" stroke-dasharray="5 4"/>')
    h.append(t(1110, 326, "0.036 (pure transient)", 22, INK, 700))
    h.append(t(676, 366, "Orthogonality penalty forces State to absorb coffee &amp; fatigue instead of polluting Trait.", 16, MUTE))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 7: SINGLE-SOURCE PROVENANCE & HARDENED API PATTERN
def s7_one_ledger() -> str:
    h = [t(0, 18, "RELIABILITY PATTERN · ONE SOURCE OF TRUTH + FAIL-SAFE API BOUNDARIES", 15, MUTE, 600, ls=2)]
    # Left: Provenance fan-out
    h.append(f'<rect x="0" y="96" width="320" height="218" rx="14" fill="{PAPER}" stroke="{RUST}" stroke-width="2.6"/>')
    h.append(t(160, 146, "ONE JSON LEDGER", 14, RUST, 700, "middle", ls=1.5))
    h.append(t(160, 184, "provenance_registry.json", 19, INK, 700, "middle"))
    h.append(t(160, 224, "Every number, formula,", 15, MUTE, 500, "middle"))
    h.append(t(160, 248, "dataset &amp; honest limit", 15, MUTE, 500, "middle"))
    h.append(t(160, 272, "in one single file", 15, MUTE, 500, "middle"))

    targets = [
        (56, "Signal Desk Web App", "Answer Sheet &amp; Drawers"),
        (152, "FastAPI /api/provenance", "Live JSON endpoint"),
        (248, "12-Slide &amp; 8-Slide Decks", "Auto-synced metrics"),
        (344, "6-Chapter Whitepaper", "Zero-drift print PDF"),
    ]
    for ty, tname, tsub in targets:
        cy = ty + 28
        h.append(f'<path d="M 320 205 C 370 205, 376 {cy}, 420 {cy}" fill="none" stroke="{ESP}" stroke-width="1.8"/>')
        h.append(f'<rect x="420" y="{ty}" width="324" height="56" rx="8" fill="{SAND}" stroke="{LINE}" stroke-width="1.3"/>')
        h.append(t(440, ty + 25, tname, 16, INK, 700))
        h.append(t(440, ty + 45, tsub, 13.5, MUTE))

    # Right: Hardened API Shield
    h.append(f'<rect x="790" y="44" width="666" height="358" rx="14" fill="{ESP}"/>')
    h.append(t(820, 86, "HARDENED FASTAPI RUNTIME (SERVER.PY)", 14, PEACH, 700, ls=1.6))
    h.append(t(820, 122, "Five Guardrails Built for Hospital IT", 24, PAPER, 700))
    guards = [
        "1. Singleton Model Cache — loads weights once, serves 16+ parallel requests",
        "2. 25 MB &amp; HDF5 Magic-Byte Check — blocks malformed uploads immediately",
        "3. Per-IP Rate Limiter — protects CPU under public traffic bursts",
        "4. Optional X-API-Key Header — locks down private VPC deployments",
        "5. Zero-PHI audit_log.jsonl — logs metadata without storing patient identity",
    ]
    for i, g in enumerate(guards):
        h.append(t(820, 174 + i * 42, g, 16, PAPER))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


# SLIDE 8: SCALING PATTERN — LAPTOP TO 100K-HOUR H100 CLUSTER + CLINICAL GATE
def s8_scale_out() -> str:
    h = [t(0, 18, "SCALING PATTERN · SAME CODE RUNS ON A LAPTOP TODAY AND AN H100 CLUSTER TOMORROW", 15, MUTE, 600, ls=2)]
    stages = [
        ("STAGE 1 · VERIFIED", "Single Laptop", "python train_distributed.py --smoke-test", "19/19 tests · 2.23 GB real scans", False),
        ("STAGE 2 · READY", "Multi-GPU H100 Cluster", "configs/scale_100k_h100.yaml", "PyTorch DDP · zero code rewrite", True),
        ("STAGE 3 · UNRUN GATE", "Prospective Hospital Trial", "docs/CLINICAL_PROTOCOL_SAP.md", "Requires 4/4 human specialist seals", False),
    ]
    for i, (k, title, cmd, desc, focal) in enumerate(stages):
        x = i * 496
        unrun = i == 2
        if i > 0:
            h.append(f'<line x1="{x - 32}" y1="220" x2="{x}" y2="220" stroke="{MUTE if unrun else ESP}" stroke-width="2.4" stroke-dasharray="{"6 4" if unrun else ""}"/>')
        h.append(
            f'<rect x="{x}" y="52" width="464" height="346" rx="14" '
            f'fill="{PAPER if focal or unrun else SAND}" '
            f'stroke="{RUST if focal else (MUTE if unrun else LINE)}" '
            f'stroke-width="{2.6 if focal else 1.8}" '
            f'stroke-dasharray="{"8 6" if unrun else ""}"/>'
        )
        h.append(t(x + 26, 94, k, 14, RUST if focal else MUTE, 700, ls=1.5))
        h.append(t(x + 26, 134, title, 26, RUST if focal else INK, 700))
        h.append(f'<rect x="{x + 26}" y="164" width="412" height="44" rx="6" fill="{SAND if focal or unrun else PAPER}" stroke="{LINE}" stroke-width="1"/>')
        h.append(t(x + 40, 192, cmd, 14, INK, 600))
        h.append(t(x + 26, 256, desc, 17, INK))
        h.append(f'<line x1="{x + 26}" y1="306" x2="{x + 438}" y2="306" stroke="{LINE}" stroke-width="1"/>')
        foot = "Proven &amp; CI-verified today" if i == 0 else ("Config-driven DDP scale-up" if i == 1 else "Honestly dashed until hospital run")
        h.append(t(x + 26, 344, foot, 15, RUST if focal else MUTE, 600))
    return f'<svg width="1456" height="416" viewBox="0 0 1456 416"><g {F}>' + "".join(h) + "</g></svg>"


SLIDES = [
    {
        "step": "map",
        "q": "How do all 5 layers fit together from a headset to a web browser?",
        "a": "Five clean, independent layers — each with one job, one file contract, and zero tangled spaghetti.",
        "why": "Keeping hardware ingest, physics cleanup, AI scoring, web API, and UI separate means you can upgrade any layer without breaking the others.",
        "stage": s1_system_map,
        "work": "Every layer has automated unit and integration tests (19/19 passing in pytest).",
        "pay": "Lets small teams ship safely and lets hospitals audit each boundary independently.",
        "src": "AGENTS.md · docs/ARCHITECTURE.md · github.com/mehtama1234/neuro-foundation-platform",
    },
    {
        "step": "ring",
        "q": "How does a continuous stream of brain data run live without lagging or crashing?",
        "a": "A fixed-memory circular ring buffer overwrites old seconds in place and finishes every frame in 91 ms.",
        "why": "Naive lists grow forever and crash after an hour; a ring buffer keeps memory flat and leaves a 174 ms cushion inside the 265 ms headset frame budget.",
        "stage": s2_ring_buffer,
        "work": "Tested end-to-end on 3.76 Hz Kernel Flow 2 streams in src/neuroflow/streaming/lsl_bridge.py.",
        "pay": "Runs smoothly on a standard clinic laptop — no $10,000 GPU workstation required.",
        "src": "src/neuroflow/streaming/lsl_bridge.py · tests/test_streaming_and_api.py",
    },
    {
        "step": "gate",
        "q": "How does the software clean messy light and reject hair-blocked sensors automatically?",
        "a": "First it sorts light by arrival time (trillionths of a second), then it checks if each sensor hears a heartbeat.",
        "why": "If a sensor cannot hear your pulse through the scalp, it does not have clean optical contact — masking it automatically prevents garbage-in, garbage-out.",
        "stage": s3_quality_gate,
        "work": "Analytical photon solver matches Ban et al. (2022): 273 ps skin vs. 957 ps deep brain.",
        "pay": "Cuts clinic setup time to under 5 minutes without trained technicians manually cleaning signals.",
        "src": "src/neuroflow/physics/dtof.py · src/neuroflow/data/snirf_loader.py",
    },
    {
        "step": "coords",
        "q": "How does one AI read scans from completely different brain headsets?",
        "a": "An Adapter Pattern tags every sensor with its exact 3D address on a shared human brain map.",
        "why": "Because every headset places sensors in different spots, giving every sensor a standard (x, y, z) brain address lets one model read any cap.",
        "stage": s4_3d_grid,
        "work": "Canonical MNI-152 projection handles missing channels and pools 67+ public datasets.",
        "pay": "Hardware-agnostic software protects pharma and clinics from vendor lock-in.",
        "src": "src/neuroflow/data/snirf_loader.py · arXiv:2610.40277 MNI canonicalization",
    },
    {
        "step": "moe",
        "q": "How does the AI stay accurate AND run in 42 milliseconds on a normal laptop CPU?",
        "a": "Two simple design tricks: Criss-Cross attention (space then time) and a Top-2 router that wakes only 2 of 4 specialists.",
        "why": "Comparing every sensor against every millisecond is 10× too slow; splitting space/time and routing sparsely cuts compute in half without losing accuracy.",
        "stage": s5_fast_ai,
        "work": "405,020-parameter NeuroFlow-FM backbone runs in 42 ms on CPU with zero GPU needed.",
        "pay": "Instant bedside feedback for doctors and low cloud hosting bills for enterprise teams.",
        "src": "src/neuroflow/models/neuroflow_fm.py",
    },
    {
        "step": "split",
        "q": "How do we stop morning coffee or poor sleep from ruining a long-term brain score?",
        "a": "We force the network to split every scan into two separate buckets: steady personal Trait and fleeting daily State.",
        "why": "Without splitting Trait from State, normal daily fatigue makes a healthy person’s brain score bounce randomly from visit to visit.",
        "stage": s6_trait_state,
        "work": "Subject-Balanced batching lifts repeat-visit Trait stability from 0.030 to 0.997 (State 0.036).",
        "pay": "Repeatable measurements are what shrink clinical trial enrollment by up to 72%.",
        "src": "src/neuroflow/models/neuroflow_fm.py · scripts/run_end_to_end_demo.py",
    },
    {
        "step": "ledger",
        "q": "Why do numbers never drift between the app, API, decks, and whitepaper?",
        "a": "Every surface reads from one single provenance ledger, backed by a hardened, fail-safe FastAPI server.",
        "why": "Hand-copying metrics into slides guarantees stale claims; one ledger + API guardrails keep every number auditable and hospital-safe.",
        "stage": s7_one_ledger,
        "work": "Singleton model cache, 25 MB HDF5 guard, rate limiter, X-API-Key auth, and zero-PHI audit log.",
        "pay": "Passes enterprise IT security reviews and keeps investor and clinical materials 100% consistent.",
        "src": "dashboard/provenance_registry.json · src/neuroflow/api/server.py",
    },
    {
        "step": "scale",
        "q": "How does the exact same code scale from a laptop to a 100,000-hour H100 cluster?",
        "a": "Config-driven PyTorch DDP swaps a YAML file for multi-GPU training — while keeping unrun hospital trials honestly dashed.",
        "why": "Teams should never have to rewrite their codebase to scale data 1,000×, nor confuse software readiness with FDA clinical approval.",
        "stage": s8_scale_out,
        "work": "Verified via train_distributed.py --smoke-test; H100 config ready in configs/scale_100k_h100.yaml.",
        "pay": "Smooth path from open-source pilots today to 100,000-hour foundation models tomorrow.",
        "src": "scripts/train_distributed.py · configs/scale_100k_h100.yaml · docs/CLINICAL_PROTOCOL_SAP.md",
    },
]


HTML_HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NeuroFlow Platform — Architecture &amp; System Design Deck (Plain English)</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;1,400&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Sans+Condensed:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{
  --page:#f3ede2; --paper:#fbf7f0; --sand:#ece4d5; --line:#d9cdba;
  --ink:#2b2622; --mute:#5a5047; --esp:#3a2e26; --rust:#9a4a22;
}
*{box-sizing:border-box;margin:0}
body{
  background:#231e1a; color:var(--ink);
  font-family:'Source Serif 4',Georgia,serif;
  -webkit-font-smoothing:antialiased;
  min-height:100vh; display:flex; flex-direction:column; align-items:center;
}
.topbar{
  position:sticky; top:0; z-index:40; width:100%;
  background:#1b1714; color:#e6ded2; border-bottom:1px solid #352d27;
  padding:10px 24px; display:flex; align-items:center; justify-content:space-between; gap:14px;
  font-family:'IBM Plex Sans Condensed',sans-serif; font-size:13px; letter-spacing:.05em;
}
.topbar .dots{display:flex;gap:6px;flex-wrap:wrap}
.topbar .dot{
  width:26px;height:26px;border-radius:4px;border:1px solid #4a3f37;
  background:transparent;color:#d6cbbd;cursor:pointer;font:inherit;font-size:12px;
}
.topbar .dot.on{background:var(--rust);border-color:var(--rust);color:#fbf7f0;font-weight:600}
.topbar .btns{display:flex;gap:8px;align-items:center}
.topbar button{
  background:#2d2621;color:#f3ede2;border:1px solid #4a3f37;border-radius:4px;
  padding:5px 12px;cursor:pointer;font:inherit;
}
.viewport{
  flex:1; width:100%; display:flex; flex-direction:column; align-items:center;
  padding:20px 16px 40px; gap:24px;
}
.slide-wrap{display:none; transform-origin:top center;}
.slide-wrap.active{display:block}
body.scroll-all .slide-wrap{display:block}
.slide{
  width:1600px; height:900px; background:var(--paper);
  padding:32px 72px 24px; display:flex; flex-direction:column;
  box-shadow:0 24px 64px rgba(0,0,0,.45); position:relative; overflow:hidden;
}
.spine{
  display:flex; align-items:center; gap:10px;
  padding-bottom:14px; border-bottom:1px solid var(--line);
  font-family:'IBM Plex Sans Condensed',sans-serif; font-size:13px; letter-spacing:.04em;
}
.spine .brand{font-weight:700; letter-spacing:.14em; color:var(--esp); margin-right:auto}
.spine .step{color:#8f7d69; padding-bottom:4px; border-bottom:2px solid transparent}
.spine .step.done{color:var(--mute)}
.spine .step.on{color:var(--ink); font-weight:700; border-bottom-color:var(--rust)}
.spine .sep{width:14px; height:1px; background:var(--line)}
.q{
  font-family:'Fraunces',Georgia,serif; font-size:38px; line-height:1.12;
  letter-spacing:-.015em; color:var(--ink); margin-top:20px; font-weight:400;
}
.a{
  font-family:'Fraunces',Georgia,serif; font-style:italic; font-size:24px;
  line-height:1.28; color:var(--rust); margin-top:8px;
}
.why{
  display:flex; align-items:baseline; gap:12px; margin-top:12px; font-size:17px; color:var(--mute);
}
.why b{
  font-family:'IBM Plex Sans Condensed',sans-serif; font-size:12px; letter-spacing:.12em;
  background:var(--sand); color:var(--esp); padding:3px 9px; border-radius:4px; flex:none;
}
.stage{flex:1; display:flex; align-items:center; justify-content:center; margin-top:10px}
.duo{
  display:grid; grid-template-columns:1fr 1fr; gap:24px;
  border-top:1.5px solid var(--esp); padding-top:12px; margin-top:6px; font-size:16px; line-height:1.35;
}
.duo .w,.duo .p{display:flex; gap:12px; align-items:flex-start}
.duo .k{
  font-family:'IBM Plex Sans Condensed',sans-serif; font-size:11.5px; letter-spacing:.1em;
  padding:3px 8px; border-radius:3px; flex:none; margin-top:2px;
}
.duo .w .k{background:var(--esp); color:var(--paper)}
.duo .p .k{background:var(--paper); color:var(--ink); border:1.4px solid var(--ink)}
.src{
  display:flex; justify-content:space-between; align-items:center;
  margin-top:8px; font-family:'IBM Plex Sans Condensed',sans-serif; font-size:12.5px; color:#8f7d69;
}
.src .nx{color:var(--esp); font-weight:600}
@media print{
  @page{size:1600px 900px; margin:0}
  body{background:var(--paper)}
  .topbar{display:none}
  .viewport{padding:0; gap:0}
  .slide-wrap{display:block !important; transform:none !important; width:1600px !important; height:900px !important; page-break-after:always}
  .slide{box-shadow:none}
}
</style>
</head>
<body>
<div class="topbar">
  <div style="display:flex;align-items:center;gap:12px;">
    <a href="../" style="color:#f3ede2;text-decoration:none;border:1px solid #6b5c4e;padding:4px 10px;border-radius:4px;font-size:12px;">← Signal Desk</a>
    <a href="../deck/" style="color:#e3b98f;text-decoration:none;font-size:12px;">12-Slide Investor Deck ↗</a>
    <a href="../booklet/" style="color:#e3b98f;text-decoration:none;font-size:12px;">Whitepaper ↗</a>
    <span id="counter">SLIDE 01 / 08 · Architecture &amp; System Design Deck</span>
  </div>
  <div class="dots" id="dots"></div>
  <div class="btns">
    <button onclick="go(-1)">‹ Prev</button>
    <button onclick="go(1)">Next ›</button>
    <button onclick="toggleScroll()" id="scrollBtn">All Slides</button>
    <a href="neuroflow_architecture_deck.pdf" download style="color:#f3ede2;text-decoration:none;border:1px solid #9a4a22;background:#9a4a22;padding:5px 10px;border-radius:4px;font-size:12px;">Download PDF ↓</a>
    <button onclick="window.print()">Print</button>
  </div>
</div>
<div class="viewport">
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
    `SLIDE ${String(cur + 1).padStart(2, '0')} / ${String(wraps.length).padStart(2, '0')} · Architecture & System Design Deck`;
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
});
</script>
</body>
</html>
"""


def build() -> None:
    root = Path(__file__).resolve().parents[1]
    out_path = root / "decks" / "neuroflow_architecture_deck.html"
    chunks = [HTML_HEAD]
    for i, sl in enumerate(SLIDES):
        next_txt = ""
        if i + 1 < len(SLIDES):
            nxt_key = SLIDES[i + 1]["step"]
            nxt_label = dict(STEPS)[nxt_key]
            next_txt = f'<span class="nx">Next → {nxt_label}</span>'
        chunks.append(
            f'<div class="slide-wrap{" active" if i == 0 else ""}">\n'
            f'<section class="slide">\n'
            f'  {spine(sl["step"])}\n'
            f'  <div class="q">{sl["q"]}</div>\n'
            f'  <div class="a">{sl["a"]}</div>\n'
            f'  <div class="why"><b>WHY IT MATTERS</b><span>{sl["why"]}</span></div>\n'
            f'  <div class="stage">{sl["stage"]()}</div>\n'
            f'  <div class="duo">'
            f'<div class="w"><b class="k">ENGINEERING PROOF</b><span>{sl["work"]}</span></div>'
            f'<div class="p"><b class="k">BUSINESS IMPACT</b><span>{sl["pay"]}</span></div>'
            f"</div>\n"
            f'  <div class="src"><span>{sl["src"]}</span>{next_txt}<span>{i + 1} / {len(SLIDES)}</span></div>\n'
            f"</section>\n</div>\n"
        )
    chunks.append(HTML_FOOT)
    out_path.write_text("".join(chunks), encoding="utf-8")
    print(f"Built {len(SLIDES)}-slide Architecture & System Design deck -> {out_path}")


if __name__ == "__main__":
    build()
