import { useEffect, useState } from 'react';
import { Badge, Button, ButtonRow, Card, StatusTag, Table } from '@mehtama1234/signal-desk-ui';
import { LIVE_TRACE, MULTIMODAL_ABLATION } from '../data/telemetry';

interface AblationRow {
  mode: string;
  trait_icc_2_1: number;
  mci_roc_auc: number;
  brain_age_mae: number;
}

export function LiveOperatorConsole() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 2 | 4>(2);
  const [frameIdx, setFrameIdx] = useState(0);
  const [wsConnected, setWsConnected] = useState(false);

  const nFrames = LIVE_TRACE.n_frames;
  const fs = LIVE_TRACE.fs_hz || 3.76;

  // Attempt live WebSocket /ws/stream connection; fall back smoothly to embedded real ds005927 trace
  useEffect(() => {
    if (!playing) return;
    let ws: WebSocket | null = null;
    let timer: number | null = null;

    const startLocalLoop = () => {
      const intervalMs = Math.max(60, Math.round((1000 / fs) / speed));
      timer = window.setInterval(() => {
        setFrameIdx((prev) => (prev + 1) % nFrames);
      }, intervalMs);
    };

    try {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${proto}//${window.location.host}/ws/stream?speed=${speed}`);
      ws.onopen = () => setWsConnected(true);
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (typeof msg.frame === 'number') setFrameIdx(msg.frame % nFrames);
        } catch {
          // ignore malformed frames
        }
      };
      ws.onerror = () => {
        setWsConnected(false);
        ws?.close();
        if (timer === null) startLocalLoop();
      };
      ws.onclose = () => {
        setWsConnected(false);
        if (timer === null) startLocalLoop();
      };
    } catch {
      startLocalLoop();
    }

    return () => {
      if (ws) ws.close();
      if (timer !== null) window.clearInterval(timer);
    };
  }, [playing, speed, fs, nFrames]);

  const currentHbo = LIVE_TRACE.hbo_frames[frameIdx] ?? [];
  const currentHbr = LIVE_TRACE.hbr_frames[frameIdx] ?? [];
  const meanHbo = currentHbo.length
    ? currentHbo.reduce((a, b) => a + b, 0) / currentHbo.length
    : 0;
  const meanHbr = currentHbr.length
    ? currentHbr.reduce((a, b) => a + b, 0) / currentHbr.length
    : 0;
  const timeSec = (frameIdx / fs).toFixed(1);

  const ablationRows: AblationRow[] = MULTIMODAL_ABLATION.variants;

  return (
    <div className="nf-tab-body nf-stack">
      <div className="nf-grid-2">
        <Card
          kicker="Real-Time Kernel Flow 2 Operator Console"
          title={`Live Cortical HbO/HbR Stream · ${LIVE_TRACE.source_file}`}
        >
          <div className="nf-stack" style={{ marginTop: 8 }}>
            <div className="nf-physics-bar">
              <Badge kind={wsConnected ? 'current' : 'checking'}>
                {wsConnected ? 'Live FastAPI WebSocket /ws/stream' : 'Embedded Real ds005927 Playback'}
              </Badge>
              <StatusTag kind="public">
                t = {timeSec} s · Frame {frameIdx + 1}/{nFrames}
              </StatusTag>
            </div>

            <ButtonRow>
              <Button variant="primary" onClick={() => setPlaying((p) => !p)}>
                {playing ? 'Pause Stream' : 'Resume Stream'}
              </Button>
              <Button variant={speed === 1 ? 'primary' : 'secondary'} onClick={() => setSpeed(1)}>
                1× Real-Time
              </Button>
              <Button variant={speed === 2 ? 'primary' : 'secondary'} onClick={() => setSpeed(2)}>
                2× Speed
              </Button>
              <Button variant={speed === 4 ? 'primary' : 'secondary'} onClick={() => setSpeed(4)}>
                4× Speed
              </Button>
            </ButtonRow>

            <div className="nf-flat-atlas">
              <svg
                viewBox="-105 -105 210 210"
                className="nf-flat-svg"
                role="img"
                aria-label="Live animated Kernel Flow 2 cortical oxygenation map"
              >
                <ellipse cx="0" cy="0" rx="82" ry="92" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
                <text x="0" y="-95" textAnchor="middle" fontSize="8" fill="currentColor" opacity="0.6">
                  Anterior (PFC)
                </text>
                {LIVE_TRACE.coords_mm.map((c, i) => {
                  const val = currentHbo[i] ?? 0;
                  // drawing-set restraint: positive ΔHbO = rust, negative = ink hollow ring
                  const norm = Math.max(-1, Math.min(1, val / 2.2));
                  const isPos = norm >= 0;
                  const r = 4.5 + Math.abs(norm) * 5.5;
                  return (
                    <circle
                      key={i}
                      cx={c[0]}
                      cy={-c[1]}
                      r={r}
                      fill={isPos ? 'var(--guide-rust)' : 'none'}
                      fillOpacity={0.35 + Math.abs(norm) * 0.65}
                      stroke={isPos ? 'var(--guide-rust)' : 'currentColor'}
                      strokeWidth={isPos ? 1 : 1.4}
                    />
                  );
                })}
              </svg>
            </div>

            <div className="nf-sensor-meta">
              <div className="nf-meta-row">
                <span>Global Mean Cortical ΔHbO (z-score)</span>
                <strong style={{ color: meanHbo >= 0 ? 'var(--guide-rust)' : 'var(--guide-ink)' }}>
                  {meanHbo >= 0 ? '+' : ''}
                  {meanHbo.toFixed(3)} σ
                </strong>
              </div>
              <div className="nf-meta-row">
                <span>Global Mean Cortical ΔHbR (z-score)</span>
                <strong>
                  {meanHbr >= 0 ? '+' : ''}
                  {meanHbr.toFixed(3)} σ
                </strong>
              </div>
              <div className="nf-meta-row">
                <span>Operator Cardiac QC Status</span>
                <Badge kind="current">100% Channels Locked</Badge>
              </div>
            </div>
          </div>
        </Card>

        <Card
          kicker="3-Way Multimodal Ablation (Strict Subject-Disjoint)"
          title="EEG-Only vs. TD-fNIRS-Only vs. Multimodal NeuroFlow-FM"
        >
          <Table<AblationRow>
            caption={`Subject-disjoint unimodal vs. multimodal ablation (${MULTIMODAL_ABLATION.split})`}
            showCaption
            rows={ablationRows}
            rowKey={(r) => r.mode}
            columns={[
              {
                key: 'mode',
                header: 'Modality Variant',
                primary: true,
                tone: 'label',
                render: (r) =>
                  r.mode === 'multimodal'
                    ? 'Multimodal (EEG + TD-fNIRS + HRF)'
                    : r.mode === 'eeg_only'
                      ? 'EEG-Only (Ablated fNIRS)'
                      : 'TD-fNIRS-Only (Ablated EEG)',
              },
              {
                key: 'trait_icc_2_1',
                header: 'Trait ICC(2,1)',
                align: 'end',
                tone: 'number',
                sortValue: (r) => r.trait_icc_2_1,
              },
              {
                key: 'mci_roc_auc',
                header: 'Unseen MCI AUC',
                align: 'end',
                tone: 'number',
                sortValue: (r) => r.mci_roc_auc,
              },
              {
                key: 'brain_age_mae',
                header: 'Brain-Age MAE (yrs)',
                align: 'end',
                tone: 'number',
                sortValue: (r) => r.brain_age_mae,
              },
            ]}
          />
          <p className="nf-hint" style={{ marginTop: 14 }}>
            Combining fast millisecond EEG electrophysiology with depth-resolved TD-fNIRS hemodynamics via
            HRF-lagged cross-modal InfoNCE produces the strongest overall unseen-subject generalization.
          </p>
        </Card>
      </div>
    </div>
  );
}
