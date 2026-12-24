// Behaviour for the Guide screens. Each binder receives the rendered view root, wires its
// controls, fills numbers from the live API, and returns a cleanup function.
// Request states drive the UI: loading shows a ghost, errors offer a retry, success fills values.
import * as api from './api';
import type { ViewId } from './views';

type Cleanup = () => void;
type Binder = (root: HTMLElement) => Cleanup;

const q = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => root.querySelector(sel) as T | null;
const qa = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => Array.from(root.querySelectorAll(sel)) as T[];
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const f3 = (v: number) => v.toFixed(3);

function fill(root: ParentNode, key: string, text: string) {
  qa(root, `[data-bind="${key}"]`).forEach((el) => {
    el.textContent = text;
    el.classList.remove('ghostnum');
  });
}

/** Shows a request state in a [data-state] slot: loading, error (with retry) or cleared. */
function stateSlot(root: ParentNode, key: string, state: 'loading' | 'error' | 'ok', msg = '', retry?: () => void) {
  const el = q(root, `[data-state="${key}"]`);
  if (!el) return;
  el.replaceChildren();
  if (state === 'loading') el.textContent = 'reading from the API…';
  if (state === 'error') {
    el.textContent = `${msg} `;
    if (retry) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn small';
      b.textContent = 'Retry';
      b.addEventListener('click', retry);
      el.append(b);
    }
  }
}

function errText(e: unknown) {
  return e instanceof api.ApiError ? e.message : 'Something went wrong talking to the API.';
}

function on<K extends keyof HTMLElementEventMap>(el: Element | null, ev: K, fn: (e: HTMLElementEventMap[K]) => void, bag: Cleanup[]) {
  if (!el) return;
  el.addEventListener(ev, fn as EventListener);
  bag.push(() => el.removeEventListener(ev, fn as EventListener));
}

// ---------------- Home ----------------
const bindHome: Binder = (root) => {
  const bag: Cleanup[] = [];
  const ac = new AbortController();
  let m1: { m10: number; m30: number } | null = null;
  const tog = q<HTMLButtonElement>(root, '#shallowTog');
  const path = q<SVGElement>(root, '#shallowPath');
  const paint = () => {
    const onState = tog?.getAttribute('aria-pressed') !== 'false';
    if (path) path.style.opacity = onState ? '1' : '0.06';
    const bar = q(root, '#shallowBar');
    if (bar) bar.style.width = onState && m1 ? `${((m1.m10 / m1.m30) * 100).toFixed(1)}%` : '0%';
    const val = q(root, '#shallowVal');
    if (val) {
      val.textContent = onState && m1 ? `${m1.m10.toFixed(1)} ps` : '—';
      val.classList.toggle('ghostnum', !(onState && m1));
    }
  };
  on(tog, 'click', () => {
    const next = tog!.getAttribute('aria-pressed') === 'false';
    tog!.setAttribute('aria-pressed', String(next));
    const b = tog!.querySelector('b');
    if (b) b.textContent = next ? 'on' : 'off';
    paint();
  }, bag);

  const loadPhysics = async () => {
    stateSlot(root, 'dtof', 'loading');
    try {
      const [a, b] = await Promise.all([api.dtof(10, ac.signal), api.dtof(30, ac.signal)]);
      m1 = { m10: a.m1_ps, m30: b.m1_ps };
      fill(root, 'm1_30', `${b.m1_ps.toFixed(1)} ps`);
      fill(root, 'card_m1', `${b.m1_ps.toFixed(1)} ps`);
      const deep = q(root, '#deepBar');
      if (deep) deep.style.width = '100%';
      stateSlot(root, 'dtof', 'ok');
      paint();
    } catch (e) {
      if (!api.isAbort(e)) stateSlot(root, 'dtof', 'error', errText(e), loadPhysics);
    }
  };
  const loadCards = async () => {
    try {
      const t = await api.telemetry(ac.signal);
      const n = t.ds006545?.recordings?.[0]?.n_channels;
      const icc = t.ds006545?.median_fm_icc_2_1;
      if (n != null) fill(root, 'card_nch', n.toLocaleString('en-US'));
      if (icc != null) {
        fill(root, 'card_icc', f3(icc));
        const flip = await api.flipPoint('icc', 0.05, 1, { icc, auc: 0.86, base: 0.4 }, ac.signal);
        fill(root, 'card_flip', flip == null ? '—' : f3(flip));
      }
    } catch {
      /* cards stay as ghosts; the photon figure shows the retry */
    }
  };
  loadPhysics();
  loadCards();
  return () => {
    ac.abort();
    bag.forEach((f) => f());
  };
};

// ---------------- Answer sheet ----------------
const bindAnswer: Binder = (root) => {
  const bag: Cleanup[] = [];
  const ac = new AbortController();
  let fm: number | null = null;
  const tog = q<HTMLButtonElement>(root, '#tunedTog');
  const paint = () => {
    const tuned = tog?.getAttribute('aria-pressed') === 'true';
    const big = q(root, '#bigV');
    if (big) {
      big.textContent = tuned || fm == null ? '—' : f3(fm);
      big.classList.toggle('ghostnum', tuned || fm == null);
    }
    const note = q(root, '#bigNote');
    if (note) note.textContent = tuned ? 'tuned on the same 2 people · not wired: no API endpoint serves this score yet' : 'median, no tuning · n = 2';
    const stamp = q(root, '#inSample');
    if (stamp) stamp.hidden = !tuned;
    const src = q(root, '#bigSrc');
    if (src) src.textContent = tuned ? 'dashboard/ds006545_finetuned.json · not served by the API' : 'GET /api/telemetry · ds006545';
    const d = q(root, '#deltaNote');
    if (d) d.textContent = tuned ? 'tuned ICC · not wired' : fm == null ? 'median ICC —' : `median ICC ${f3(fm)}`;
  };
  on(tog, 'click', () => {
    const t = tog!.getAttribute('aria-pressed') !== 'true';
    tog!.setAttribute('aria-pressed', String(t));
    const b = tog!.querySelector('b');
    if (b) b.textContent = t ? 'on' : 'off';
    paint();
  }, bag);
  const setBar = (k: string, v: number | undefined) => {
    if (v == null) return;
    fill(root, k, f3(v));
    const bar = q(root, `[data-bar="${k}"]`);
    if (bar) bar.style.width = `${Math.max(0, Math.min(1, v)) * 100}%`;
  };
  (async () => {
    try {
      const t = await api.telemetry(ac.signal);
      const d = t.ds006545 ?? {};
      fm = d.median_fm_icc_2_1 ?? null;
      setBar('raw', d.median_raw_icc_2_1);
      setBar('fm', d.median_fm_icc_2_1);
      setBar('syn', t.telemetry?.evaluation?.combined?.icc_2_1);
      setBar('p75', d.p75_fm_icc_2_1);
      paint();
    } catch (e) {
      if (api.isAbort(e)) return;
      const note = q(root, '#bigNote');
      if (note) note.textContent = `${errText(e)} Reload the page to retry.`;
    }
  })();
  paint();
  return () => {
    ac.abort();
    bag.forEach((f) => f());
  };
};

// ---------------- Evidence ----------------
const bindEvidence: Binder = (root) => {
  const bag: Cleanup[] = [];
  const ac = new AbortController();
  const body = q<HTMLTableSectionElement>(root, '#evBody')!;
  const sel = q<HTMLSelectElement>(root, '#evFilter')!;
  const count = q(root, '#evCount')!;
  let rows: api.ProvenanceEntry[] = [];
  const cell = (tr: HTMLTableRowElement, text: string, cls = '') => {
    const td = document.createElement('td');
    if (cls) td.className = cls;
    td.textContent = text;
    tr.append(td);
    return td;
  };
  const render = () => {
    const f = sel.value;
    const shown = rows.filter((r) => f === 'all' || r.evidence_basis === f);
    body.replaceChildren();
    if (!shown.length) {
      const tr = document.createElement('tr');
      cell(tr, rows.length ? 'No entries match this filter.' : 'The registry has no entries yet.').colSpan = 4;
      body.append(tr);
    }
    for (const r of shown) {
      const tr = document.createElement('tr');
      const td = cell(tr, r.plain_label);
      if (r.source_script) {
        td.append(document.createElement('br'));
        const s = document.createElement('span');
        s.className = 'mono small';
        s.textContent = r.source_script;
        td.append(s);
      }
      cell(tr, r.value, 'v');
      cell(tr, r.evidence_basis, 'mono small');
      cell(tr, r.what_this_does_not_show ?? '—');
      body.append(tr);
    }
    count.textContent = `${shown.length} of ${rows.length} shown`;
  };
  const load = async () => {
    body.replaceChildren();
    for (let i = 0; i < 4; i++) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4;
      const sk = document.createElement('span');
      sk.className = 'skel';
      td.append(sk);
      tr.append(td);
      body.append(tr);
    }
    count.textContent = 'reading GET /api/provenance…';
    try {
      rows = (await api.provenance(ac.signal)).entries ?? [];
      const measured = rows.filter((r) => r.evidence_basis === 'Measured on real humans').length;
      const words = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
      const heading = q(root, '[data-bind="ev_measured"]');
      if (heading) heading.textContent = `${words[measured] ?? measured} ${measured === 1 ? 'is' : 'are'} measured on real people.`;
      const kinds = Array.from(new Set(rows.map((r) => r.evidence_basis)));
      sel.replaceChildren(new Option(`All entries (${rows.length})`, 'all'), ...kinds.map((k) => new Option(k, k)));
      render();
    } catch (e) {
      if (api.isAbort(e)) return;
      body.replaceChildren();
      const tr = document.createElement('tr');
      const td = cell(tr, `${errText(e)} `);
      td.colSpan = 4;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn small';
      b.textContent = 'Retry';
      b.addEventListener('click', load);
      td.append(b);
      body.append(tr);
      count.textContent = 'error';
    }
  };
  on(sel, 'change', render, bag);
  load();
  return () => {
    ac.abort();
    bag.forEach((f) => f());
  };
};

// ---------------- Trial calculator (dial) ----------------
const bindCalculator: Binder = (root) => {
  const bag: Cleanup[] = [];
  let ac = new AbortController();
  let flipAc = new AbortController();
  const S: api.TrialInputs = { icc: 0.268, auc: 0.86, base: 0.4 };
  const svg = q<SVGSVGElement>(root, '.dialbox svg')!;
  const txt = (s: string) => qa<SVGTextElement>(svg, 'text').find((t) => (t.textContent ?? '').trim().startsWith(s)) ?? null;
  const tH = txt('HOLDS'), tF = txt('FLIPS'), tBy = txt('by '), tBr = txt('BREAKS'), tMg = txt('margin');
  const band = q<SVGPolygonElement>(svg, 'polygon.nd');
  const wedge = q<SVGCircleElement>(svg, 'circle[r="0.46"]');
  const needles = qa<SVGLineElement>(svg, 'line[x2="0.9"]');
  const lead1 = q<SVGPolylineElement>(svg, 'polyline.nd');
  const lead2 = qa<SVGPolylineElement>(svg, 'polyline').find((p) => (p.getAttribute('points') ?? '').startsWith('445,100')) ?? null;
  const dot2 = lead2?.nextElementSibling as SVGCircleElement | null;
  const pt = (v: number, k: number) => {
    const t = ((150 + 240 * Math.max(0, Math.min(1, v))) * Math.PI) / 180;
    return [450 + 300 * k * Math.cos(t), 300 + 173 * k * Math.sin(t)];
  };
  let flips: { icc: number | null; auc: number | null; base: number | null } | null = null;

  const drawDial = (fI: number | null) => {
    const fv = fI ?? 0;
    const o: string[] = [], n: string[] = [];
    for (let i = 0; i <= 24; i++) {
      o.push(pt((fv * i) / 24, 0.84).map((x) => x.toFixed(1)).join(','));
      n.push(pt((fv * (24 - i)) / 24, 0.76).map((x) => x.toFixed(1)).join(','));
    }
    band?.setAttribute('points', o.concat(n).join(' '));
    const m = pt(fv, 0.84);
    lead1?.setAttribute('points', `165,122 ${m[0].toFixed(1)},${m[1].toFixed(1)}`);
    needles.forEach((l) => (l.style.transform = `rotate(${(150 + 240 * S.icc).toFixed(2)}deg)`));
    const lo = Math.min(S.icc, fv), hi = Math.max(S.icc, fv);
    if (wedge) {
      wedge.style.transform = `rotate(${(150 + 240 * lo).toFixed(2)}deg)`;
      wedge.style.strokeDasharray = `${((0.46 * 240 * (hi - lo) * Math.PI) / 180).toFixed(4)} 3`;
    }
    const wm = pt((lo + hi) / 2, 0.86);
    lead2?.setAttribute('points', `445,100 ${wm[0].toFixed(1)},${wm[1].toFixed(1)}`);
    dot2?.setAttribute('cx', String(wm[0]));
    dot2?.setAttribute('cy', String(wm[1]));
    const mg = fI == null ? null : S.icc - fI;
    if (tMg) tMg.textContent = mg == null ? 'no break in range' : `margin ${Math.abs(mg).toFixed(3)}`;
    if (tBr) tBr.textContent = `BREAKS HERE · ${fI == null ? 'none' : f3(fI)}`;
    if (tBy) tBy.textContent = mg == null ? '' : `${mg >= 0 ? 'by ' : 'short by '}${Math.abs(mg).toFixed(3)}`;
  };

  const paintInputs = () => {
    for (const k of ['icc', 'auc', 'base'] as const) {
      const out = q(root, `#${k}Out`);
      if (out) out.textContent = f3(S[k]);
      const inp = q<HTMLInputElement>(root, `#${k}`);
      if (inp && document.activeElement !== inp) inp.value = String(S[k]);
    }
    const preset = q<HTMLSelectElement>(root, '#preset');
    if (preset) preset.value = ['0.268', '0.85', '0.974'].find((p) => Math.abs(+p - S.icc) < 0.0005) ?? 'custom';
    const cond = q(root, '#cond');
    if (cond) cond.hidden = Math.abs(S.icc - 0.268) < 0.0005;
  };

  const showResult = (r: api.TrialResult) => {
    const holds = r.net_savings_musd > 0;
    if (tH) tH.style.opacity = holds ? '1' : '0';
    if (tF) tF.style.opacity = holds ? '0' : '1';
    q(root, '#stampTxt')!.textContent = holds ? 'HOLDS' : 'FLIPS';
    const h = q(root, '#ansH')!;
    h.replaceChildren(
      holds ? 'The smaller trial still pays. ' : 'The saving is gone. ',
      Object.assign(document.createElement('em'), { textContent: holds ? (r.net_savings_musd < 3 ? 'Only just.' : 'Comfortably.') : 'Below the band.' }),
    );
    q(root, '#ansP')!.textContent =
      `${r.unstratified_n_total} patients become ${r.enriched_n_total}. ` +
      (holds ? 'Drag the stability below the rust band and the scans cost more than the patients saved.' : 'At this stability the reading adds patients instead of removing them.');
    const sv = q(root, '#saving')!;
    const a = Math.abs(r.net_savings_musd);
    sv.textContent = `${r.net_savings_musd >= 0 ? '$' : '−$'}${a.toFixed(a < 10 ? 2 : 1)}M`;
    sv.classList.remove('ghostnum');
    q(root, '#nA')!.textContent = String(r.unstratified_n_total);
    q(root, '#nB')!.textContent = String(r.enriched_n_total);
    q(root, '#wA')!.style.width = `${Math.min(100, r.unstratified_n_total / 6)}%`;
    q(root, '#wB')!.style.width = `${Math.min(100, r.enriched_n_total / 6)}%`;
  };

  const paintFlips = () => {
    const fl = flips;
    const set = (id: string, text: string) => {
      const el = q(root, id);
      if (el) el.textContent = text;
    };
    if (!fl) {
      ['#iccFlip', '#aucFlip', '#baseFlip'].forEach((id) => set(id, 'finding the break point…'));
      return;
    }
    set('#iccFlip', `${fl.icc == null ? 'no break in range' : `breaks at ${f3(fl.icc)}`} · measured 0.268 on 2 people`);
    set('#aucFlip', `${fl.auc == null ? 'no break in range' : `breaks at ${f3(fl.auc)}`} · typed in 0.86, not measured`);
    set('#baseFlip', `${fl.base == null ? 'no break in range' : `breaks at ${f3(fl.base)}`} · typed in 0.40, no source`);
    drawDial(fl.icc);
  };

  let tResult: number | undefined, tFlip: number | undefined;
  const update = () => {
    paintInputs();
    if (flips) drawDial(flips.icc);
    window.clearTimeout(tResult);
    tResult = window.setTimeout(async () => {
      ac.abort();
      ac = new AbortController();
      stateSlot(root, 'trial', 'loading');
      try {
        showResult(await api.trialPower(S, ac.signal));
        stateSlot(root, 'trial', 'ok');
      } catch (e) {
        if (!api.isAbort(e)) stateSlot(root, 'trial', 'error', errText(e), update);
      }
    }, 120);
    window.clearTimeout(tFlip);
    tFlip = window.setTimeout(async () => {
      flipAc.abort();
      flipAc = new AbortController();
      flips = null;
      paintFlips();
      try {
        const s = { ...S };
        const [icc, auc, base] = await Promise.all([
          api.flipPoint('icc', 0.05, 1, s, flipAc.signal),
          api.flipPoint('auc', 0.5, 1, s, flipAc.signal),
          api.flipPoint('base', 0.05, 1, s, flipAc.signal),
        ]);
        flips = { icc, auc, base };
        paintFlips();
      } catch (e) {
        if (!api.isAbort(e)) ['#iccFlip', '#aucFlip', '#baseFlip'].forEach((id) => (q(root, id)!.textContent = 'break point unavailable · API error'));
      }
    }, 350);
  };
  for (const k of ['icc', 'auc', 'base'] as const) {
    on(q(root, `#${k}`), 'input', (e) => {
      S[k] = +(e.target as HTMLInputElement).value;
      update();
    }, bag);
  }
  on(q(root, '#preset'), 'change', (e) => {
    const v = (e.target as HTMLSelectElement).value;
    if (v !== 'custom') {
      S.icc = +v;
      update();
    }
  }, bag);
  on(q(root, '#resetCalc'), 'click', () => {
    Object.assign(S, { icc: 0.268, auc: 0.86, base: 0.4 });
    update();
  }, bag);
  update();
  return () => {
    ac.abort();
    flipAc.abort();
    window.clearTimeout(tResult);
    window.clearTimeout(tFlip);
    bag.forEach((f) => f());
  };
};

// ---------------- Signals (live websocket) ----------------
const bindSignals: Binder = (root) => {
  const bag: Cleanup[] = [];
  const pegs = qa<SVGGElement>(root, '#chanSvg .peg');
  const btn = q<HTMLButtonElement>(root, '#playBtn')!;
  const frameOut = q(root, '#frameOut')!;
  const peakOut = q(root, '#peakOut')!;
  let ws: WebSocket | null = null;
  let lastDraw = 0;

  const draw = (fr: number[]) => {
    let m = 0;
    fr.forEach((v, i) => {
      if (Math.abs(v) > Math.abs(fr[m])) m = i;
    });
    for (const g of pegs) {
      const i = +(g.dataset.i ?? 0), cx = +(g.dataset.cx ?? 0), cy = +(g.dataset.cy ?? 0);
      if (fr[i] == null) continue;
      const h = 10 + Math.min(46, Math.abs(fr[i]) * 10), focus = i === m, c = focus ? '#9b4019' : '#211a16';
      const p = g.querySelector('path'), e = g.querySelector('ellipse');
      p?.setAttribute('d', `M${cx - 7} ${cy} A7 4 0 0 0 ${cx + 7} ${cy} L${cx + 7} ${cy - h} L${cx - 7} ${cy - h} Z`);
      p?.setAttribute('stroke', c);
      p?.setAttribute('fill', focus ? '#f1dccd' : '#ece4d5');
      p?.setAttribute('stroke-width', focus ? '2' : '1.5');
      e?.setAttribute('cx', String(cx));
      e?.setAttribute('cy', String(cy - h));
      e?.setAttribute('stroke', c);
    }
    qa<SVGGElement>(root, '#chanDetail .dpeg').forEach((d) => {
      const src = pegs.find((g) => g.dataset.i === d.dataset.i);
      if (src) d.innerHTML = src.innerHTML;
    });
    return m;
  };

  const setIdle = (msg: string, isError = false) => {
    btn.textContent = isError ? 'Retry' : 'Connect';
    btn.setAttribute('aria-pressed', 'false');
    stateSlot(root, 'ws', isError ? 'error' : 'ok', msg);
    const slot = q(root, '[data-state="ws"]');
    if (slot && !isError) slot.textContent = msg;
  };

  const connect = () => {
    if (ws) return;
    btn.textContent = 'Pause';
    btn.setAttribute('aria-pressed', 'true');
    stateSlot(root, 'ws', 'loading');
    q(root, '[data-state="ws"]')!.textContent = 'connecting to /ws/stream…';
    let gotFrame = false;
    const sock = new WebSocket(api.streamUrl(reducedMotion() ? 0.5 : 1));
    ws = sock;
    sock.onmessage = (ev) => {
      let msg: { frame?: number; time_sec?: number; hbo?: number[]; error?: string };
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (msg.error) {
        setIdle(msg.error, true);
        return;
      }
      if (!msg.hbo) return;
      if (!gotFrame) {
        gotFrame = true;
        q(root, '[data-state="ws"]')!.textContent = 'live from /ws/stream';
      }
      const now = performance.now();
      if (now - lastDraw < (reducedMotion() ? 600 : 120)) return;
      lastDraw = now;
      const m = draw(msg.hbo);
      frameOut.textContent = `Frame ${(msg.frame ?? 0) + 1}`;
      peakOut.textContent = `strongest: channel ${m + 1} · HbO ${msg.hbo[m].toFixed(2)} · t = ${(msg.time_sec ?? 0).toFixed(1)} s`;
    };
    sock.onerror = () => {
      /* onclose follows and reports */
    };
    sock.onclose = () => {
      if (ws === sock) {
        ws = null;
        if (!gotFrame) setIdle('Stream unavailable: the API is not answering on /ws/stream.', true);
        else setIdle('Paused.');
      }
    };
  };
  const disconnect = () => {
    const s = ws;
    ws = null;
    s?.close();
    setIdle('Paused.');
  };
  on(btn, 'click', () => (ws ? disconnect() : connect()), bag);
  setIdle('Not connected. Press Connect to stream from the server.');
  return () => {
    const s = ws;
    ws = null;
    s?.close();
    bag.forEach((f) => f());
  };
};

// ---------------- Results console (real upload) ----------------
const bindConsole: Binder = (root) => {
  const bag: Cleanup[] = [];
  let ac = new AbortController();
  const st = (id: string) => ['stEmpty', 'stLoad', 'stErr', 'stOk'].forEach((s) => (q(root, `#${s}`)!.hidden = s !== id));
  const file = q<HTMLInputElement>(root, '#file')!;
  const fileErr = q(root, '#fileErr')!;
  const tile = (value: string, label: string, cls = '') => {
    const li = document.createElement('li');
    if (cls) li.className = cls;
    const b = document.createElement('b');
    b.className = 'num';
    b.textContent = value;
    const s = document.createElement('span');
    s.textContent = label;
    li.append(b, s);
    return li;
  };
  on(q(root, '#upForm'), 'submit', async (e) => {
    e.preventDefault();
    fileErr.hidden = true;
    const f = file.files?.[0];
    if (!f) {
      fileErr.textContent = 'Choose a .snirf file first.';
      fileErr.hidden = false;
      return;
    }
    if (!/\.snirf$/i.test(f.name)) {
      st('stErr');
      q(root, '#errMsg')!.textContent = `Not a .snirf file: ${f.name}. Nothing was sent.`;
      return;
    }
    if (f.size > api.MAX_UPLOAD_BYTES) {
      st('stErr');
      q(root, '#errMsg')!.textContent = 'Upload refused: the file is over the 25 MB limit. Nothing was sent.';
      return;
    }
    ac.abort();
    ac = new AbortController();
    st('stLoad');
    try {
      const r = await api.inferSnirf(f, ac.signal);
      q(root, '#okHead')!.textContent = `Read by the server · ${r.filename}`;
      q(root, '#okTiles')!.replaceChildren(
        tile(r.n_channels_raw.toLocaleString('en-US'), 'channels in the file'),
        tile(r.n_timepoints.toLocaleString('en-US'), 'time points'),
        tile(`${r.sampling_rate_hz} Hz`, 'sampling rate'),
        tile(`${r.qc_pass_rate_pct}%`, 'channels passing quality check', 'r'),
        tile(`${r.median_cardiac_snr_db} dB`, 'median cardiac SNR'),
        tile(r.checkpoint_loaded ? 'loaded' : '—', r.checkpoint_loaded ? 'trained weights' : 'no trained weights on this server · attention is from an untrained model', r.checkpoint_loaded ? '' : 'g'),
      );
      st('stOk');
    } catch (err) {
      if (api.isAbort(err)) return;
      st('stErr');
      q(root, '#errMsg')!.textContent = `Upload refused: ${errText(err)}`;
    }
  }, bag);
  on(q(root, '#retry'), 'click', () => {
    st('stEmpty');
    file.value = '';
    file.focus();
  }, bag);
  on(q(root, '#clearBtn'), 'click', () => {
    st('stEmpty');
    file.value = '';
  }, bag);
  return () => {
    ac.abort();
    bag.forEach((f) => f());
  };
};

// ---------------- Offer form (no endpoint in the repo: nothing is sent) ----------------
const bindOffer: Binder = (root) => {
  const bag: Cleanup[] = [];
  const form = q<HTMLFormElement>(root, '#offerForm')!;
  const ok = q(root, '#offerOk')!;
  const val = (id: string) => (q<HTMLInputElement>(root, `#${id}`)?.value ?? '').trim();
  const fe = (id: string, msg: string) => {
    const el = q(root, `#${id}Err`)!;
    el.textContent = msg;
    el.hidden = !msg;
    q(root, `#${id}`)?.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };
  const validate = () => {
    const p = Number(val('people')), v = Number(val('visits'));
    const results = [
      fe('org', val('org') ? '' : 'Choose who holds the recordings.'),
      fe('people', !val('people') ? 'Enter how many people.' : p < 1 || !Number.isInteger(p) ? 'Use a whole number of 1 or more.' : ''),
      fe('visits', v < 2 || !Number.isInteger(v) ? 'Repeat visits need 2 or more.' : ''),
      fe('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email')) ? '' : 'Enter a work email like name@organisation.org.'),
      fe('consent', q<HTMLInputElement>(root, '#consent')!.checked ? '' : 'Confirm the consent terms allow sharing.'),
    ];
    return results.every(Boolean);
  };
  for (const id of ['org', 'people', 'visits', 'email', 'consent']) {
    const el = q(root, `#${id}`);
    on(el, el?.tagName === 'SELECT' || id === 'consent' ? 'change' : 'input', () => {
      if (form.dataset.tried) validate();
    }, bag);
  }
  on(form, 'submit', (e) => {
    e.preventDefault();
    form.dataset.tried = '1';
    if (!validate()) {
      q(root, '[aria-invalid="true"]')?.focus();
      return;
    }
    q(root, '#offerSum')!.textContent = `${val('org')} · ${val('people')} people × ${val('visits')} visits · ${val('mod')}. This form is not connected to the server yet, so nothing left this page.`;
    form.hidden = true;
    ok.hidden = false;
    ok.tabIndex = -1;
    ok.focus();
  }, bag);
  on(q(root, '#offerAgain'), 'click', () => {
    form.reset();
    delete form.dataset.tried;
    ['org', 'people', 'visits', 'email', 'consent'].forEach((id) => fe(id, ''));
    form.hidden = false;
    ok.hidden = true;
    q(root, '#org')?.focus();
  }, bag);
  return () => bag.forEach((f) => f());
};

// ---------------- Whitepaper reader ----------------
const bindWhitepaper: Binder = (root) => {
  const bag: Cleanup[] = [];
  const pages = qa(root, '.wppage');
  const sel = q<HTMLSelectElement>(root, '#wpSel')!;
  let i = 0;
  const show = (n: number) => {
    i = Math.max(0, Math.min(pages.length - 1, n));
    pages.forEach((p, j) => (p.hidden = j !== i));
    sel.value = String(i);
    q<HTMLButtonElement>(root, '#wpPrev')!.disabled = i === 0;
    q<HTMLButtonElement>(root, '#wpNext')!.disabled = i === pages.length - 1;
  };
  on(q(root, '#wpPrev'), 'click', () => show(i - 1), bag);
  on(q(root, '#wpNext'), 'click', () => show(i + 1), bag);
  on(sel, 'change', () => show(+sel.value), bag);
  show(0);
  return () => bag.forEach((f) => f());
};

// ---------------- Deck (arrow keys, full screen with F / Esc) ----------------
const bindDeck: Binder = (root) => {
  const bag: Cleanup[] = [];
  const deck = q(root, '#deck')!;
  const slides = qa(root, '.slide');
  const stage = q(root, '#deckStage')!;
  const fsb = q<HTMLButtonElement>(root, '#fsBtn')!;
  let si = 0;
  const label = () => {
    q(root, '#dkCount')!.textContent = `${si + 1} / ${slides.length}`;
    q<HTMLButtonElement>(root, '#dkPrev')!.disabled = si === 0;
    q<HTMLButtonElement>(root, '#dkNext')!.disabled = si === slides.length - 1;
  };
  const go = (n: number) => {
    si = Math.max(0, Math.min(slides.length - 1, n));
    deck.scrollTo({ left: slides[si].offsetLeft - deck.offsetLeft, behavior: reducedMotion() ? 'auto' : 'smooth' });
    label();
  };
  let t: number | undefined;
  on(deck, 'scroll', () => {
    window.clearTimeout(t);
    t = window.setTimeout(() => {
      const w = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : deck.clientWidth;
      const n = Math.round(deck.scrollLeft / w);
      if (n !== si && n >= 0 && n < slides.length) {
        si = n;
        label();
      }
    }, 150);
  }, bag);
  const setFs = (onFs: boolean) => {
    stage.classList.toggle('fs', onFs);
    fsb.setAttribute('aria-pressed', String(onFs));
    if (fsb.firstChild) fsb.firstChild.textContent = onFs ? 'Exit full screen ' : 'Full screen ';
    document.body.style.overflow = onFs ? 'hidden' : '';
    requestAnimationFrame(() => go(si));
    (onFs ? deck : fsb).focus();
  };
  on(q(root, '#dkPrev'), 'click', () => go(si - 1), bag);
  on(q(root, '#dkNext'), 'click', () => go(si + 1), bag);
  on(fsb, 'click', () => setFs(!stage.classList.contains('fs')), bag);
  const onKey = (e: KeyboardEvent) => {
    if (/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(si + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(si - 1);
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      setFs(!stage.classList.contains('fs'));
    } else if (e.key === 'Escape' && stage.classList.contains('fs')) setFs(false);
  };
  const onResize = () => go(si);
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  go(0);
  return () => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    window.clearTimeout(t);
    document.body.style.overflow = '';
    bag.forEach((f) => f());
  };
};

export const BINDERS: Partial<Record<ViewId, Binder>> = {
  home: bindHome,
  answer: bindAnswer,
  evidence: bindEvidence,
  calculator: bindCalculator,
  signals: bindSignals,
  console: bindConsole,
  offer: bindOffer,
  whitepaper: bindWhitepaper,
  deck: bindDeck,
};
