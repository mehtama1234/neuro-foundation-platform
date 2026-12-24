import { useState } from 'react';
import { Card } from '@mehtama1234/signal-desk-ui';

type Lens = 'patient' | 'pharma';

/**
 * Bespoke Interactive SVG Two-Track Clinical Journey Plate.
 * Shows WHY objective wearable brain biomarkers matter for both everyday patients
 * (escaping 8-week blind trial-and-error) and CNS drug trials (shaving a year off Phase II/III).
 */
export function TrialTimelinePlate() {
  const [lens, setLens] = useState<Lens>('patient');

  const topNodes =
    lens === 'patient'
      ? [
          { x: 76, t: 'Day 1', sub: 'Paper checklist' },
          { x: 220, t: 'Week 2', sub: 'Blind wait' },
          { x: 364, t: 'Week 4', sub: 'Still guessing' },
          { x: 508, t: 'Week 6', sub: 'Side effects' },
          { x: 652, t: 'Week 8', sub: 'No relief → retry' },
        ]
      : [
          { x: 76, t: 'Month 0', sub: 'Enroll 390 pts' },
          { x: 220, t: 'Month 6', sub: 'Placebo noise' },
          { x: 364, t: 'Month 12', sub: 'High variance' },
          { x: 508, t: 'Month 18', sub: '$25.4M spent' },
          { x: 652, t: 'Month 24', sub: '>90% CNS fail' },
        ];

  const botNodes =
    lens === 'patient'
      ? [
          { x: 76, t: 'Day 1', sub: '5-min baseline scan', focal: false },
          { x: 220, t: 'Week 2', sub: 'Cortical response check', focal: true },
          { x: 364, t: 'Week 4', sub: 'Right therapy locked in', focal: false },
        ]
      : [
          { x: 76, t: 'Month 0', sub: 'Screen → 110 high-signal', focal: false },
          { x: 220, t: 'Month 6', sub: 'Clean biomarker signal', focal: true },
          { x: 364, t: 'Month 12', sub: '80% power · $18M saved', focal: false },
        ];

  return (
    <Card
      kicker="Bespoke Clinical Journey · Why Objective Brain Checks Change Outcomes"
      title={
        lens === 'patient'
          ? 'Escaping 8 Weeks of Blind Psychiatric Trial-and-Error'
          : 'Cutting Phase II/III Brain-Drug Timelines in Half'
      }
    >
      <div className="nf-mode-group" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`nf-theme-toggle ${lens === 'patient' ? 'active-mode' : ''}`}
          onClick={() => setLens('patient')}
        >
          Patient View (Depression / MDD)
        </button>
        <button
          type="button"
          className={`nf-theme-toggle ${lens === 'pharma' ? 'active-mode' : ''}`}
          onClick={() => setLens('pharma')}
        >
          Pharma Trial View (Phase II/III)
        </button>
      </div>

      <svg
        viewBox="0 0 728 242"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="Comparison of today's blind trial-and-error timeline versus objective wearable brain biomarker timeline"
      >
        {/* Top Track: Today (dashed muted taupe) */}
        <text x="16" y="24" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)" fontWeight="600">
          {lens === 'patient' ? 'TODAY · SUBJECTIVE CHECKLISTS (BLIND WAIT)' : 'TODAY · UNSTRATIFIED QUESTIONNAIRE TRIAL (390 PATIENTS)'}
        </text>
        <line x1="76" y1="62" x2="652" y2="62" stroke="var(--guide-mute)" strokeWidth="2" strokeDasharray="6 5" />
        {topNodes.map((n) => (
          <g key={n.t}>
            <circle cx={n.x} cy="62" r="10" fill="var(--guide-paper)" stroke="var(--guide-mute)" strokeWidth="2" />
            <text x={n.x} y="44" textAnchor="middle" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)" fontWeight="600">
              {n.t}
            </text>
            <text x={n.x} y="92" textAnchor="middle" fontSize="11.5" fill="var(--guide-mute)">
              {n.sub}
            </text>
          </g>
        ))}

        {/* Divider */}
        <line x1="16" y1="118" x2="712" y2="118" stroke="var(--guide-hair)" />

        {/* Bottom Track: With Objective Biomarkers (solid espresso + ONE rust focal milestone) */}
        <text x="16" y="146" fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-ink)" fontWeight="600">
          {lens === 'patient'
            ? 'WITH WEARABLE CORTICAL BIOMARKER · EARLY OBJECTIVE CHECK (TARGET)'
            : 'WITH NEUROFLOW BIOMARKER ENRICHMENT · 110 PATIENTS (MODELED)'}
        </text>
        <line x1="76" y1="184" x2="364" y2="184" stroke="var(--guide-ink)" strokeWidth="3" />
        {/* Time-saved bracket on the right */}
        <rect x="394" y="162" width="286" height="44" rx="6" fill="var(--guide-sand)" stroke="var(--guide-hair2)" strokeDasharray="4 3" />
        <text x="537" y="189" textAnchor="middle" fontSize="12.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-ink)" fontWeight="600">
          {lens === 'patient' ? '4+ weeks of blind guessing avoided' : '~12 months & $18.0M saved per trial'}
        </text>

        {botNodes.map((n) => (
          <g key={n.t}>
            <circle
              cx={n.x}
              cy="184"
              r={n.focal ? 13 : 10}
              fill={n.focal ? 'var(--guide-rust)' : 'var(--guide-ink)'}
            />
            <text
              x={n.x}
              y="164"
              textAnchor="middle"
              fontSize="11.5"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill={n.focal ? 'var(--guide-rust)' : 'var(--guide-ink)'}
              fontWeight="700"
            >
              {n.t}
            </text>
            <text x={n.x} y="218" textAnchor="middle" fontSize="12" fill={n.focal ? 'var(--guide-rust)' : 'var(--guide-ink)'} fontWeight={n.focal ? '600' : '400'}>
              {n.sub}
            </text>
          </g>
        ))}
      </svg>
    </Card>
  );
}
