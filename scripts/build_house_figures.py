"""House-style figures drawn from this repo's own content (Sense to Silicon house kit).

Two figures, both built at build time so pages ship plain SVG:
- system_figure(): an isometric drawing of the five layers, headset to browser (words from the architecture deck).
- stability_figure(): a hand-made bar chart of repeat-visit stability on 2 real people, read from
  dashboard/ds006545_reliability.json and dashboard/ds006545_finetuned.json (no number is typed here).

Evidence labels are exactly five: Measured, Simulated, Planning estimate, Assumed, Not known.
"Illustrative" is used only for drawings.

Run directly to write the React app's copy: apps/neuroflow-desk/src/house/figures.ts
"""

from __future__ import annotations

import json
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "vendor" / "house-kit"))

from drawkit.scene import Scene, defs  # noqa: E402

LABELS = ("Measured", "Simulated", "Planning estimate", "Assumed", "Not known")
DRAWING_LABELS = LABELS + ("Illustrative",)

# The five layers, in the architecture deck's own words (scripts/build_architecture_deck.py, slide 1).
LAYERS = [
    ("1", "Headset Ingest", "reads live frames at 3.76 Hz"),
    ("2", "Physics Cleanup", "splits brain light from heartbeat"),
    ("3", "3D Brain AI", "scores in 42 ms"),
    ("4", "Safe Web API", "checks file size and API key"),
    ("5", "Signal Desk UI", "charts, decks and booklet"),
]
FOCUS_LAYER = 2  # zero-based: the AI layer, the same focus the architecture deck gives it


def hatch_defs() -> str:
    """The drawkit hatch patterns; put once per page that shows a drawing."""
    return defs()


def system_figure(n: int | None = 1, first: bool = True) -> str:
    """Five layers lifted apart, headset at the bottom, browser at the top; the hospital trial is drawn as a gap."""
    S = Scene(15, gp=False)
    S.slab(-1.5, -1.5, 12, 19, .5, grid=2)
    S.shadow(0, 0, 9, 7, 1.2, 1.2)
    gap = 2.4
    z0 = .5
    for (px, py) in ((0, 7), (9, 7), (9, 0)):
        S.line((px, py, z0 + .5), (px, py, z0 + 4 * gap), "dash", key=-5)
    for k, (_, name, _) in enumerate(LAYERS):
        S.sub(f"layer {k + 1}: {name}")
        S.box(0, 0, z0 + k * gap, 9, 7, .5, cls="focus" if k == FOCUS_LAYER else "", key=k * 10)
        S.flat([(1, 1, z0 + k * gap + .501), (8, 1, z0 + k * gap + .501), (8, 6, z0 + k * gap + .501), (1, 6, z0 + k * gap + .501)],
               "ln-fill", key=k * 10 + 1)
    # The hospital trial has not been run: a dashed, hatched station in front of the stack, never left blank.
    S.sub("hospital trial (not run)")
    S.ghost(1, 10.5, z0, 5, 5, 3)
    for k, (key, name, value) in enumerate(LAYERS):
        S.callout((9, 3.5, z0 + k * gap + .25), 46, -8, key, name, value,
                  state="focus" if k == FOCUS_LAYER else "", side="right")
    S.callout((6, 13, z0 + 1.5), 40, 26, "H", "Hospital trial", "Not run", state="notrun", side="right")
    # keep room inside the drawing for the HTML labels, so none is clipped at the edge
    for c in S.cos:
        bx, by = c["b"]
        S.pts.append((bx + 300, by))
    return S.figure(
        "Five layers from the headset to the web browser, with the AI layer in focus; the hospital trial is not run",
        "Illustrative", n=n,
        caption="Five layers, each with one job. The hospital trial has not been run.",
        cls="hk-drawn--key", first=first, labels_ok=DRAWING_LABELS,
    )


def stability_values() -> dict:
    rel = json.loads((ROOT / "dashboard" / "ds006545_reliability.json").read_text(encoding="utf-8"))
    fin = json.loads((ROOT / "dashboard" / "ds006545_finetuned.json").read_text(encoding="utf-8"))
    return {
        "n_subjects": rel["n_subjects"],
        "visits": rel["visits_per_subject"],
        "bars": [
            ("Raw headset readings", rel["p75_raw_icc_2_1"], False),
            ("NeuroFlow, no tuning", rel["p75_fm_icc_2_1"], False),
            ("NeuroFlow, tuned on the same 2 people", fin["finetuned_p75_icc"], True),
        ],
    }


def stability_figure(n: int | None = 2) -> str:
    """A to-scale bar chart (0 to 1) in the house ink. Words are HTML, so they stay 14px or more on a phone.
    The tuned bar is the one rust mark."""
    v = stability_values()
    rows = []
    for name, val, focus in v["bars"]:
        cls = "hk-bars__bar hk-bars__bar--focus" if focus else "hk-bars__bar"
        rows.append(
            f'<li><span class="hk-bars__name">{escape(name)}</span>'
            f'<span class="hk-bars__row"><svg class="hk-bars__track" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">'
            f'<rect class="hk-bars__q" x="25" y="0" width="0.4" height="10"/><rect class="hk-bars__q" x="50" y="0" width="0.4" height="10"/>'
            f'<rect class="hk-bars__q" x="75" y="0" width="0.4" height="10"/>'
            f'<rect class="{cls}" x="0" y="1" width="{val * 100:.1f}" height="8"/></svg>'
            f'<b class="hk-bars__v{" hk-bars__v--focus" if focus else ""}">{val:.3f}</b></span></li>'
        )
    scale = '<li class="hk-bars__scale" aria-hidden="true"><span></span><span class="hk-bars__row"><span class="hk-bars__ticks"><i>0</i><i>0.5</i><i>1</i></span><b class="hk-bars__v"></b></span></li>'
    caption = (f"Same score on a second visit? {v['n_subjects']} people, {v['visits']} visits each. "
               "The tuned score was tuned on the same 2 people.")
    plate = ('<figcaption class="hk-figplate">' + (f'<b class="hk-figplate__n">FIG. {n}</b>' if n is not None else "")
             + f'<span class="hk-figplate__t">{escape(caption)}</span>'
             + '<span class="hk-pill hk-label" data-hk-label>Measured</span></figcaption>')
    title = (f"Repeat-visit stability on {v['n_subjects']} real people, on a scale from 0 to 1: "
             + "; ".join(f"{name} {val:.3f}" for name, val, _ in v["bars"]))
    return (f'<figure class="hk-figure hk-chartfig" role="group" aria-label="{escape(title)}">'
            f'<ol class="hk-bars">{"".join(rows)}{scale}</ol>{plate}</figure>')


# Chart styles: tokens only, so light and dark both work.
FIGURE_CSS = """
.hk-bars{list-style:none;margin:0;padding:0;display:grid;gap:var(--s15)}
.hk-bars li{display:grid;gap:var(--s0)}
.hk-bars__name{font:500 var(--t-body)/1.35 var(--font-ui);color:var(--ink)}
.hk-bars__row{display:grid;grid-template-columns:1fr 4.5em;align-items:center;gap:var(--s1)}
.hk-bars__track{display:block;width:100%;height:28px;border-left:1.25px solid var(--ink);border-right:1px dashed var(--line-strong)}
.hk-bars__q{fill:var(--line)}
.hk-bars__bar{fill:var(--ink)}
.hk-bars__bar--focus{fill:url(#dk-focus);stroke:var(--rust);stroke-width:1.5;vector-effect:non-scaling-stroke}
.hk-bars__v{font:600 var(--t-body)/1 var(--font-mono);color:var(--ink)}
.hk-bars__v--focus{color:var(--rust)}
.hk-bars__ticks{display:flex;justify-content:space-between;font:400 var(--t-label)/1 var(--font-mono);color:var(--mute)}
.hk-bars__ticks i{font-style:normal}
/* On a phone the callouts would overlap: show the part list as a numbered key under the drawing instead. */
@media (max-width:700px){
  .hk-drawn--key .hk-cos,.hk-drawn--key .dk .co-l,.hk-drawn--key .dk .co-d{display:none}
  .hk-drawn--key .hk-sr{position:static;width:auto;height:auto;margin:var(--s15) 0 0;padding:0 0 0 var(--s3);overflow:visible;clip:auto;white-space:normal;
    font:400 var(--t-body)/1.5 var(--font-ui);color:var(--ink)}
}
"""


# The React app runs on signal-desk-ui's own tokens (src/tokens.css). Inside .nf-house this maps the house kit's
# drawing tokens onto them, so the drawing follows the app's light and dark themes with no second drawing.
APP_TOKEN_MAP = """
.nf-house{--card:var(--paper);--mute:var(--muted);--quiet:var(--muted);--face-top:var(--paper);--face-left:var(--sand);
  --face-right:color-mix(in srgb,var(--sand) 72%,var(--line-strong));--hatch-line:var(--line-strong);--hatch-ground:var(--sand);
  --rust-wash:var(--peach-soft);--hair-2:color-mix(in srgb,var(--ink) 28%,transparent);--shadow-lift:var(--shadow-float);
  --font-ui:var(--font-label);--t-label:.875rem;--t-body:1rem;--s0:4px;--s1:8px;--s15:12px;--s2:16px;--s3:24px;--track-kicker:.16em}
.nf-house .hk-figure{margin:0}
.nf-house .hk-pill{display:inline-flex;align-items:center;min-height:28px;padding:0 var(--s15);border:1.25px solid var(--ink);border-radius:999px;
  font:500 var(--t-label)/1 var(--font-ui);color:var(--ink);background:var(--paper)}
.nf-house .hk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
"""


def write_app_css() -> Path:
    out = ROOT / "apps" / "neuroflow-desk" / "src" / "house" / "figures.css"
    dk = (ROOT / "vendor" / "house-kit" / "drawkit" / "drawkit.css").read_text(encoding="utf-8")
    dk = dk.replace(":root{--dk-", ".nf-house{--dk-", 1)
    out.write_text("/* Generated by scripts/build_house_figures.py from vendor/house-kit. Do not edit by hand. */\n"
                   + APP_TOKEN_MAP + dk + FIGURE_CSS, encoding="utf-8")
    return out


def write_app_module() -> Path:
    out = ROOT / "apps" / "neuroflow-desk" / "src" / "house" / "figures.ts"
    out.parent.mkdir(parents=True, exist_ok=True)
    body = (
        "// Generated by scripts/build_house_figures.py. Do not edit by hand; rerun the script.\n"
        f"export const HATCH_DEFS = {json.dumps(hatch_defs())};\n"
        f"export const SYSTEM_FIGURE = {json.dumps(system_figure(n=1))};\n"
        f"export const STABILITY_FIGURE = {json.dumps(stability_figure(n=2))};\n"
    )
    out.write_text(body, encoding="utf-8")
    return out


if __name__ == "__main__":
    print(f"Wrote house figures -> {write_app_module()} and {write_app_css()}")
