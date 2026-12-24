"""Shared house-style shell for the two slide decks (investor deck and architecture deck).

The slides stay fixed 1600 x 900 paper sheets (they print to PDF at that size). Around them, the page uses the
house kit's tokens and self-hosted fonts, follows the reader's light or dark setting, never scrolls sideways,
and gives every control a 44 px target with text of at least 14 px.
"""

from __future__ import annotations

SHELL_CSS = """
body{margin:0;background:var(--paper);color:var(--ink);min-height:100vh;display:flex;flex-direction:column;align-items:center;overflow-x:clip}
.dk-bar{position:sticky;top:0;z-index:40;width:100%;background:var(--bar);color:var(--on-bar);border-bottom:1px solid var(--bar-line)}
.dk-bar__in{max-width:1600px;margin:0 auto;padding:var(--s1) var(--gutter);display:flex;flex-wrap:wrap;align-items:center;gap:var(--s1) var(--s2)}
.dk-bar__nav{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--s1)}
.dk-bar__brand{font:400 var(--t-h3)/1 var(--font-display);margin-right:var(--s1)}
.dk-bar a,.dk-bar button{display:inline-flex;align-items:center;justify-content:center;min-height:var(--hit);min-width:var(--hit);padding:0 var(--s15);
  font:500 var(--t-label)/1 var(--font-ui);color:var(--on-bar);border-radius:var(--r);cursor:pointer}
.dk-bar a{text-decoration:underline;text-decoration-color:var(--bar-line);text-underline-offset:4px}
.dk-bar a:hover{text-decoration-color:var(--on-bar)}
.dk-bar button{background:transparent;border:1px solid var(--bar-line)}
.dk-bar button:hover{border-color:var(--on-bar-mute)}
.dk-bar :focus-visible{outline:2px solid var(--on-bar);outline-offset:2px}
.dk-bar__count{font:500 var(--t-label)/1.4 var(--font-mono);color:var(--on-bar-mute);letter-spacing:.04em;flex:1 1 200px;min-width:0}
.dk-bar .dots{display:flex;flex-wrap:wrap;gap:var(--s0)}
.dk-bar .dot{padding:0;font-family:var(--font-mono)}
.dk-bar .dot.on{background:var(--on-bar);color:var(--bar);border-color:var(--on-bar)}
.dk-bar .btns{display:flex;flex-wrap:wrap;gap:var(--s1);align-items:center}
@media (max-width:1679px){.dk-bar .dots{display:none}}
.viewport{width:100%;display:flex;flex-direction:column;align-items:center;gap:var(--s3);padding:var(--s3) var(--gutter) var(--s5)}
.slide-wrap{display:none;overflow:hidden;box-shadow:var(--shadow-sheet)}
.slide-wrap.active{display:block}
body.scroll-all .slide-wrap{display:block}
.slide-wrap>.slide{transform-origin:top left}
@media (max-width:700px){.dk-note{display:block}}
.dk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.dk-note{display:none;max-width:62ch;margin:0;font:400 var(--t-body)/1.5 var(--font-ui);color:var(--mute);text-align:center}
@media print{
  @page{size:1600px 900px;margin:0}
  body{background:#fff;display:block}
  .dk-bar,.dk-note{display:none}
  .viewport{padding:0;gap:0;display:block}
  .slide-wrap{display:block !important;width:1600px !important;height:900px !important;overflow:visible;box-shadow:none;page-break-after:always;break-after:page}
  .slide-wrap>.slide{transform:none !important}
}
"""


def head(title: str, slide_css: str) -> str:
    """Document head: the house kit (tokens, self-hosted fonts), the shell, then the deck's own slide styles."""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="../house-kit/fonts.css">
<link rel="stylesheet" href="../house-kit/fonts-sd.css">
<link rel="stylesheet" href="../house-kit/tokens.css">
<link rel="stylesheet" href="../house-kit/fonts-ui.css">
<style>
{SHELL_CSS}
{slide_css}
</style>
</head>
<body>
"""


def bar(links: list[tuple[str, str]], counter: str, pdf: str, heading: str = "NeuroFlow slide deck") -> str:
    """The dark app bar: links, the slide counter, slide dots (desk only) and the controls."""
    nav = "".join(f'<a href="{href}">{label}</a>' for href, label in links)
    return f"""<header class="dk-bar">
<div class="dk-bar__in">
  <nav class="dk-bar__nav" aria-label="NeuroFlow pages"><span class="dk-bar__brand">NeuroFlow</span>{nav}</nav>
  <span id="counter" class="dk-bar__count" aria-live="polite">{counter}</span>
  <div class="dots" id="dots" role="group" aria-label="Go to slide"></div>
  <div class="btns">
    <button type="button" onclick="go(-1)">‹ Prev</button>
    <button type="button" onclick="go(1)">Next ›</button>
    <button type="button" onclick="toggleScroll()" id="scrollBtn">All Slides</button>
    <a href="{pdf}" download>Download PDF ↓</a>
    <button type="button" onclick="window.print()">Print</button>
  </div>
</div>
</header>
<main class="viewport" id="viewport">
<h1 class="dk-sr">{heading}</h1>
<p class="dk-note">On a phone the slides shrink to fit; the PDF keeps them full size.</p>
"""


def foot(counter_label: str, extra_keys: bool = False) -> str:
    """Slide switching and the scaling that keeps each 1600 x 900 sheet inside the column (no sideways scroll)."""
    label = counter_label.replace("\\", "").replace("'", "’")
    keys = ("\n  if (e.key === 'Home') show(0);\n  if (e.key === 'End') show(wraps.length - 1);" if extra_keys else "")
    return f"""</main>
<script>
const wraps = Array.from(document.querySelectorAll('.slide-wrap'));
const dotsEl = document.getElementById('dots');
let cur = 0;
wraps.forEach((_, i) => {{
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dot' + (i === 0 ? ' on' : '');
  b.textContent = String(i + 1).padStart(2, '0');
  b.setAttribute('aria-label', 'Slide ' + (i + 1));
  b.onclick = () => show(i);
  dotsEl.appendChild(b);
}});
function rescale() {{
  const vp = document.getElementById('viewport');
  const cs = getComputedStyle(vp);
  const availW = Math.min(vp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), 1600);
  const barH = document.querySelector('.dk-bar').offsetHeight;
  const note = document.querySelector('.dk-note');
  const noteH = note && note.offsetHeight ? note.offsetHeight + parseFloat(cs.rowGap || 0) : 0;
  const availH = Math.max(320, window.innerHeight - barH - noteH - parseFloat(cs.paddingTop) - 16);
  const isAll = document.body.classList.contains('scroll-all');
  const s = isAll ? Math.min(1, availW / 1600) : Math.min(1, availW / 1600, Math.max(availW / 1600 * 0.5, availH / 900));
  wraps.forEach(w => {{
    w.style.width = Math.floor(1600 * s) + 'px';
    w.style.height = Math.floor(900 * s) + 'px';
    w.firstElementChild.style.transform = 'scale(' + s + ')';
  }});
}}
function show(idx) {{
  cur = (idx + wraps.length) % wraps.length;
  wraps.forEach((w, i) => w.classList.toggle('active', i === cur));
  Array.from(dotsEl.children).forEach((d, i) => {{ d.classList.toggle('on', i === cur); d.setAttribute('aria-current', i === cur ? 'true' : 'false'); }});
  document.getElementById('counter').textContent =
    'SLIDE ' + String(cur + 1).padStart(2, '0') + ' / ' + String(wraps.length).padStart(2, '0') + ' · {label}';
  rescale();
}}
function go(d) {{ show(cur + d); }}
function toggleScroll() {{
  document.body.classList.toggle('scroll-all');
  document.getElementById('scrollBtn').textContent =
    document.body.classList.contains('scroll-all') ? 'Single Slide' : 'All Slides';
  rescale();
}}
const params = new URLSearchParams(window.location.search);
if (params.has('slide')) {{
  const n = parseInt(params.get('slide'), 10);
  if (!Number.isNaN(n) && n >= 1 && n <= wraps.length) cur = n - 1;
}}
show(cur);
window.addEventListener('resize', rescale);
window.addEventListener('keydown', e => {{
  if (e.key === 'ArrowRight' || e.key === ' ') {{ e.preventDefault(); go(1); }}
  if (e.key === 'ArrowLeft') {{ e.preventDefault(); go(-1); }}{keys}
}});
</script>
</body>
</html>
"""
