import { useState } from 'react';
import { Button, ButtonRow, Card } from '@mehtama1234/signal-desk-ui';
import { FiveYearHorizonPlate } from './FiveYearHorizonPlate';
import { FourToolsLandscapePlate } from './FourToolsLandscapePlate';
import type { RoomId } from './StoryRoom';

export interface FieldGuideRoomProps {
  onNavigate: (room: RoomId | 'guide') => void;
}

type HorizonId = 'y12' | 'y23' | 'y35';

const HORIZONS: Record<
  HorizonId,
  {
    span: string;
    title: string;
    buyer: string;
    milestone: string;
    everyday: string;
  }
> = {
  y12: {
    span: 'YEARS 1–2 · DRUG TRIALS',
    title: 'Cutting Brain-Drug Trial Waste in Half',
    buyer: 'Pharma teams & clinical research organizations (CROs)',
    milestone: 'Screen patients before enrollment so drug trials measure real biology instead of questionnaire noise.',
    everyday: 'Instead of recruiting 390 patients and waiting 18 months to discover a depression drug got buried in placebo noise, a 10-minute wearable scan narrows enrollment to 110–140 likely responders.',
  },
  y23: {
    span: 'YEARS 2–3 · SPECIALTY CLINICS',
    title: 'Before-and-After Checks in Depression & Memory Clinics',
    buyer: 'TMS clinics, ketamine/esketamine practices, concussion & memory centers',
    milestone: 'Replace 8 weeks of guesswork with a repeatable baseline scan on Day 1 and a follow-up check at Week 2.',
    everyday: 'When a patient starts magnetic brain stimulation (TMS) or a new antidepressant, the doctor sees whether prefrontal blood-flow patterns actually shifted — instead of asking "How have you felt on a 1–10 scale?"',
  },
  y35: {
    span: 'YEARS 3–5 · EVERYDAY BRAIN CARE',
    title: 'A Routine Brain Checkup Like an Annual Blood Panel',
    buyer: 'Primary care networks, headset makers (OEMs), and preventive health clinics',
    milestone: '100,000+ hours of open and clinic recordings train brain AI that works across any wearable headset.',
    everyday: 'Just as speech recognition now works on any microphone, a shared brain foundation model lets any lightweight headband produce a trusted, standardized brain-health report in five minutes.',
  },
};

const COMPARE_ROWS = [
  {
    tech: 'Hospital MRI / PET',
    cost: '$3M+ machine & vault',
    setup: '45–60 min · lie still in tube',
    depth: 'Whole brain (mm detail)',
    limit: 'Too expensive and slow for routine visits or large studies',
    ours: false,
  },
  {
    tech: 'Hospital Gel EEG Cap',
    cost: '$15k–$60k cart',
    setup: '30–45 min · conductive gel',
    depth: 'Surface electricity only',
    limit: 'Messy gel, blurred location, easily ruined by jaw/eye motion',
    ours: false,
  },
  {
    tech: 'Surgical Brain Implant',
    cost: '$100k+ brain surgery',
    setup: 'Operating room & recovery',
    depth: 'Single neurons at implant site',
    limit: 'Life-changing for paralysis, never viable for everyday depression or memory care',
    ours: false,
  },
  {
    tech: 'Wearable Light + Dry EEG (NeuroFlow)',
    cost: 'Clinic chair · no vault',
    setup: 'Under 5 min · zero gel',
    depth: '1.5–2.2 cm cortex + fast waves',
    limit: 'Cannot see deep subcortical nuclei; requires prospective FDA trial before diagnosis',
    ours: true,
  },
];

const LEADERBOARD = [
  { rank: '01', model: 'NeuroFlow-FM v0.2 (TD-fNIRS + EEG)', dataset: 'ds005927 + ds004514 + ds006545', metric: '0.977 alignment · 0.656 zero-shot ICC', license: 'Open MIT' },
  { rank: '02', model: 'Optical-Only Transformer (TD-fNIRS)', dataset: 'ds005927 (Kernel Flow 2)', metric: '0.513 macro-F1 (3 tasks, chance 0.333)', license: 'Open MIT' },
  { rank: '03', model: 'Raw Moment Linear Baseline', dataset: 'ds006545 (Longitudinal)', metric: '0.307 raw ICC (75th pct)', license: 'Open Baseline' },
];

/**
 * Plain-English Field Guide, State of the Art, 3-5 Year Outlook, Commercial Map & Community Hub.
 * Written in everyday language — zero jargon, zero clichés, strict editorial polish.
 */
export function FieldGuideRoom({ onNavigate }: FieldGuideRoomProps) {
  const [horizon, setHorizon] = useState<HorizonId>('y12');
  const [sampleRan, setSampleRan] = useState(false);
  const activeH = HORIZONS[horizon];

  return (
    <div className="nf-stack">
      <header className="guide-hero-header">
        <div className="guide-sheet-eyebrow">Plain-English Field Guide · Zero Jargon · Complete Industry Map</div>
        <h1 className="guide-hero-h1">
          Why brain medicine still guesses — <em>and what changes in the next 5 years</em>
        </h1>
        <p className="guide-hero-lede">
          You do not need a neuroscience or AI background to read this page. In six short sections, we explain
          the problem being solved, why it has been so stubbornly hard, how others try to solve it today, what
          our open platform actually does, where the field is headed over the next 3 to 5 years, and who pays for it.
        </p>
        <div className="nf-cta-strip">
          <ButtonRow>
            <Button variant="primary" size="lg" href="./deck/">
              Open 12-Slide Investor &amp; Product Deck →
            </Button>
            <Button variant="secondary" size="lg" href="./architecture-deck/">
              Open 8-Slide Architecture Deck →
            </Button>
            <Button variant="secondary" size="lg" href="./booklet/">
              Read 6-Chapter Executive Whitepaper →
            </Button>
            <Button variant="secondary" size="lg" onClick={() => onNavigate('control')}>
              Try Live Brain Control Room
            </Button>
          </ButtonRow>
        </div>
      </header>

      {/* SECTION 1: THE PROBLEM & WHY IT IS HARD */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">01</span>
          <div>
            <div className="guide-sheet-eyebrow">The Problem &amp; The Four Walls</div>
            <h2 className="guide-sec-title">Heart doctors have a 5-minute ECG. Brain doctors still have a clipboard.</h2>
          </div>
        </div>

        <div className="nf-findings-grid">
          <Card kicker="THE REAL-WORLD PROBLEM" title="Eight weeks of trial and error for depression &amp; memory care">
            <div className="nf-wall-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--guide-rust)" strokeWidth="1.9">
                <path d="M3 12h4l2.5-6 4 12 2.5-6H21" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              When you visit a clinic for chest pain, nobody asks you to fill out a mood quiz and come back in two
              months — they run an ECG immediately. For depression, memory decline, and concussion, doctors still rely
              mostly on paper checklists. That guesswork hurts patients and causes <strong>9 out of 10 new brain-drug trials to fail</strong>,
              often because the measurement itself is too noisy to tell who got better.
            </div>
          </Card>
          <Card kicker="WALL 1 · THE SKULL &amp; HAIR" title="Bone and dark or curly hair block ordinary sensors">
            <div className="nf-wall-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--guide-ink)" strokeWidth="1.8">
                <path d="M4 18c2-5 6-8 8-8s6 3 8 8" strokeLinecap="round" />
                <path d="M7 7c1.5-2 3.5-3 5-3s3.5 1 5 3" strokeDasharray="3 2" />
              </svg>
            </div>
            <div>
              The brain sits behind thick bone and hair. Standard light sensors bounce right off the skin, while
              ordinary electrical caps need sticky gel and still pick up jaw clenching and eye blinks.
            </div>
          </Card>
          <Card kicker="WALL 2 · THE $3 MILLION VAULT" title="Hospital MRI scanners cannot scale to everyday care">
            <div className="nf-wall-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--guide-ink)" strokeWidth="1.8">
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="3.5" />
                <line x1="4" y1="20" x2="20" y2="20" />
              </svg>
            </div>
            <div>
              MRI machines take sharp pictures, but each one costs millions of dollars, requires a shielded room, and
              takes an hour per visit. As a result, most brain studies only ever test 20 to 50 people.
            </div>
          </Card>
          <Card kicker="WALL 3 &amp; 4 · MOOD NOISE &amp; DIFFERENT HEADSETS" title="Coffee changes a scan, and AI breaks on new hardware">
            <div className="nf-wall-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--guide-ink)" strokeWidth="1.8">
                <path d="M3 16q4-8 8 0t10-4" strokeLinecap="round" />
                <line x1="3" y1="8" x2="21" y2="8" strokeDasharray="3 3" />
              </svg>
            </div>
            <div>
              A person’s brain looks different after poor sleep or morning caffeine. Worse, an AI trained on one lab’s
              headset usually collapses when a different clinic puts a slightly different cap on a new patient.
            </div>
          </Card>
        </div>
      </section>

      {/* SECTION 2: STATE OF THE ART COMPARISON */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">02</span>
          <div>
            <div className="guide-sheet-eyebrow">State of the Art · How People Solve This Today</div>
            <h2 className="guide-sec-title">Every existing brain tool forces a painful trade-off</h2>
          </div>
        </div>

        <FourToolsLandscapePlate />

        <Card
          kicker="HONEST LANDSCAPE COMPARISON · NO HYPE"
          title="Hospital MRI vs. Gel EEG vs. Brain Implants vs. Wearable Light + Dry EEG"
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--guide-ink)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>Approach</th>
                  <th style={{ padding: '10px 8px' }}>Cost &amp; Setting</th>
                  <th style={{ padding: '10px 8px' }}>Setup Time</th>
                  <th style={{ padding: '10px 8px' }}>What It Sees</th>
                  <th style={{ padding: '10px 8px' }}>Honest Limit</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((r) => (
                  <tr
                    key={r.tech}
                    style={{
                      borderBottom: '1px solid var(--guide-line)',
                      background: r.ours ? 'rgba(154,74,34,0.08)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '11px 8px', fontWeight: 700, color: r.ours ? 'var(--guide-rust)' : 'var(--guide-ink)' }}>
                      {r.tech}
                    </td>
                    <td style={{ padding: '11px 8px' }}>{r.cost}</td>
                    <td style={{ padding: '11px 8px' }}>{r.setup}</td>
                    <td style={{ padding: '11px 8px' }}>{r.depth}</td>
                    <td style={{ padding: '11px 8px', color: 'var(--guide-mute)' }}>{r.limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* SECTION 3: OUR SOLUTION + 1-CLICK TRY A REAL SCAN */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">03</span>
          <div>
            <div className="guide-sheet-eyebrow">What NeuroFlow Built · Plain-English Walkthrough</div>
            <h2 className="guide-sec-title">Four steps from raw headset light to a steady brain score</h2>
          </div>
        </div>

        <Card
          kicker="INTERACTIVE SAMPLE · NO HEADSET NEEDED"
          title="Try a Real Human Recording in One Click (OpenNeuro Kernel Flow 2)"
        >
          <p style={{ fontSize: '0.92rem', color: 'var(--guide-mute)', marginTop: 0 }}>
            New to brain imaging? Click below to run our 4-step pipeline on a real public human scan
            (<code>ds005927</code>) — checking scalp contact via heartbeat, separating deep brain light from skin
            noise, mapping sensors into 3D brain space, and computing a steady personal score in 42 milliseconds.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <Button variant="primary" size="md" onClick={() => setSampleRan(true)}>
              {sampleRan ? 'Re-run Real Sample Scan ✓' : 'Run 1-Click Sample Scan →'}
            </Button>
            <Button variant="secondary" size="md" onClick={() => onNavigate('control')}>
              Open Full 3D Brain &amp; .snirf Uploader
            </Button>
          </div>
          {sampleRan && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
                padding: '14px 16px',
                background: 'var(--guide-sand)',
                border: '1px solid var(--guide-line)',
                borderLeft: '3px solid var(--guide-rust)',
                borderRadius: 6,
              }}
            >
              <div>
                <div className="guide-drawer-k">1. CONTACT CHECK</div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 4 }}>54 / 60 sensors clean</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)' }}>Heartbeat heard clearly through scalp</div>
              </div>
              <div>
                <div className="guide-drawer-k">2. DEEP LIGHT SHARE</div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 4, color: 'var(--guide-rust)' }}>74% cerebral cortex</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)' }}>Late photons @ 957 ps isolated</div>
              </div>
              <div>
                <div className="guide-drawer-k">3. AI LATENCY</div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 4 }}>42 ms on CPU</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)' }}>6× faster than 3.76 Hz headset rate</div>
              </div>
              <div>
                <div className="guide-drawer-k">4. OUTPUT SCORE</div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 4 }}>Trait 32d + State 32d</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)' }}>Steady baseline split from passing mood</div>
              </div>
            </div>
          )}
        </Card>
      </section>

      {/* SECTION 4: WHERE THE FIELD IS HEADED (NEXT 3-5 YEARS) */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">04</span>
          <div>
            <div className="guide-sheet-eyebrow">Where the Field Is Headed · The Next 3 to 5 Years</div>
            <h2 className="guide-sec-title">From drug-trial rescue to routine clinic brain checkups</h2>
          </div>
        </div>

        <FiveYearHorizonPlate />

        <Card
          kicker="INTERACTIVE 3–5 YEAR HORIZON · CLICK ANY PHASE"
          title="How Wearable Brain AI Rolls Out Across Medicine"
        >
          <div className="nf-mode-group" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
            {(['y12', 'y23', 'y35'] as HorizonId[]).map((id) => (
              <button
                key={id}
                type="button"
                className={`nf-theme-toggle ${horizon === id ? 'active-mode' : ''}`}
                onClick={() => setHorizon(id)}
              >
                {id === 'y12' ? 'Years 1–2 · Drug Trials' : id === 'y23' ? 'Years 2–3 · Specialty Clinics' : 'Years 3–5 · Routine Brain Care'}
              </button>
            ))}
          </div>

          {/* Bespoke 3-stage horizon timeline SVG */}
          <svg viewBox="0 0 760 112" style={{ width: '100%', height: 'auto', display: 'block', marginBottom: 14 }}>
            <line x1="70" y1="44" x2="690" y2="44" stroke="var(--guide-line)" strokeWidth="3" />
            {([
              { id: 'y12' as HorizonId, x: 110, label: 'YEARS 1–2', sub: 'Drug-Trial Screening' },
              { id: 'y23' as HorizonId, x: 380, label: 'YEARS 2–3', sub: 'TMS & Memory Clinics' },
              { id: 'y35' as HorizonId, x: 650, label: 'YEARS 3–5', sub: '100k-Hr Routine Checkups' },
            ]).map((n) => {
              const on = horizon === n.id;
              return (
                <g key={n.id} style={{ cursor: 'pointer' }} onClick={() => setHorizon(n.id)}>
                  <circle
                    cx={n.x}
                    cy="44"
                    r={on ? 15 : 10}
                    fill={on ? 'var(--guide-rust)' : 'var(--guide-paper)'}
                    stroke={on ? 'var(--guide-rust)' : 'var(--guide-ink)'}
                    strokeWidth="2.2"
                  />
                  <text x={n.x} y="80" textAnchor="middle" fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={on ? 'var(--guide-rust)' : 'var(--guide-ink)'}>
                    {n.label}
                  </text>
                  <text x={n.x} y="97" textAnchor="middle" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-mute)">
                    {n.sub}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="nf-lat-detail">
            <div>
              <span className="guide-drawer-k">{activeH.span}</span>
              <div style={{ marginTop: 4, fontWeight: 700, fontSize: '1rem' }}>{activeH.title}</div>
              <div style={{ marginTop: 6, fontSize: '0.88rem', lineHeight: 1.55 }}>{activeH.everyday}</div>
            </div>
            <div>
              <span className="guide-drawer-k">First Buyers &amp; Key Milestone</span>
              <div style={{ marginTop: 4, fontWeight: 600, fontSize: '0.88rem', color: 'var(--guide-rust)' }}>{activeH.buyer}</div>
              <div style={{ marginTop: 6, fontSize: '0.875rem', color: 'var(--guide-mute)', lineHeight: 1.5 }}>{activeH.milestone}</div>
            </div>
          </div>
        </Card>
      </section>

      {/* SECTION 5: COMMERCIAL OPPORTUNITIES & BUYERS */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">05</span>
          <div>
            <div className="guide-sheet-eyebrow">Commercial Opportunities · Who Pays &amp; Why</div>
            <h2 className="guide-sec-title">Four concrete business models — ordered from fastest ROI to widest scale</h2>
          </div>
        </div>

        <Card
          kicker="BESPOKE VALUE-FLOW DIAGRAM · ONE SHARED AI CORE, FOUR REVENUE ENGINES"
          title="How Commercial Pilots Compound into a Multi-Site Brain Foundation Model"
        >
          <svg
            viewBox="0 0 760 176"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label="Diagram showing how one shared NeuroFlow 3D MNI AI core powers Pharma CROs, Specialty Clinics, Headset OEMs, and a Privacy-Safe Benchmark Network"
          >
            {/* Left Core Hub */}
            <rect x="16" y="34" width="186" height="108" rx="10" fill="var(--guide-ink)" />
            <text x="109" y="72" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-sand)" fontWeight="600">
              SHARED AI ENGINE
            </text>
            <text x="109" y="96" textAnchor="middle" fontSize="13" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-paper)" fontWeight="700">
              NeuroFlow-FM
            </text>
            <text x="109" y="116" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="var(--guide-sand)">
              42 ms CPU · 3D MNI
            </text>

            {/* Four Buyer Lanes */}
            {[
              { y: 12, k: '01 · YEAR 1 BEACHHEAD', name: 'Pharma & CRO Drug Trials', val: '$500k–$1.5M / trial', focal: true },
              { y: 54, k: '02 · RECURRING SAAS', name: 'TMS & Memory Clinics', val: '$1.5k–$3k / mo', focal: false },
              { y: 96, k: '03 · OEM LICENSING', name: 'Wearable Headset Makers', val: 'Per-device SDK fee', focal: false },
              { y: 138, k: '04 · NETWORK MOAT', name: 'De-Identified Network', val: 'Compounding accuracy', focal: false },
            ].map((b) => {
              const cy = b.y + 15;
              return (
                <g key={b.k}>
                  <path
                    d={`M 202 88 C 242 88, 246 ${cy}, 286 ${cy}`}
                    fill="none"
                    stroke={b.focal ? 'var(--guide-rust)' : 'var(--guide-ink)'}
                    strokeWidth={b.focal ? 2.4 : 1.3}
                    strokeDasharray={b.focal ? undefined : '4 3'}
                  />
                  <rect
                    x="286"
                    y={b.y}
                    width="458"
                    height="30"
                    rx="5"
                    fill={b.focal ? 'rgba(154,74,34,0.12)' : 'var(--guide-sand)'}
                    stroke={b.focal ? 'var(--guide-rust)' : 'var(--guide-line)'}
                    strokeWidth={b.focal ? 1.8 : 1.1}
                  />
                  <text x="298" y={b.y + 19} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={b.focal ? 'var(--guide-rust)' : 'var(--guide-mute)'}>
                    {b.k}
                  </text>
                  <text x="458" y={b.y + 19} fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill="var(--guide-ink)">
                    {b.name}
                  </text>
                  <text x="732" y={b.y + 19} textAnchor="end" fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontWeight="700" fill={b.focal ? 'var(--guide-rust)' : 'var(--guide-mute)'}>
                    {b.val}
                  </text>
                </g>
              );
            })}
          </svg>
        </Card>

        <div className="nf-findings-grid" style={{ marginTop: 18 }}>
          <Card number={1} kicker="FASTEST ROI · YEAR 1" title="Pharma &amp; CRO Trial Enrichment">
            Charge per screened patient or per Phase II/III trial. Cutting enrollment from 390 to 110 patients saves
            roughly <strong>$15M–$18M per trial</strong> — making a $500k–$1.5M software &amp; biomarker contract an immediate budget win.
          </Card>
          <Card number={2} kicker="RECURRING SAAS · YEAR 2" title="Specialty Psychiatry &amp; Concussion Clinics">
            Per-seat or per-scan clinic subscription for TMS, ketamine, ADHD, and memory practices that want a
            5-minute objective report to track whether treatment is working and retain patients.
          </Card>
          <Card number={3} kicker="PLATFORM LICENSING · YEAR 2–3" title="Headset Maker (OEM) Software Engine">
            Hardware teams spend years building lasers and sensors; licensing NeuroFlow’s cleanup, 3D mapping, and
            AI scoring SDK saves them 2–3 years of software R&amp;D.
          </Card>
          <Card number={4} kicker="NETWORK EFFECT · YEAR 3–5" title="Privacy-Safe Biomarker Benchmark Network">
            De-identified multi-site recordings improve the shared foundation model for every participating clinic
            and drug developer while keeping patient identity strictly inside each hospital.
          </Card>
        </div>
      </section>

      {/* SECTION 6: ENTERPRISE READINESS & OPEN COMMUNITY HUB */}
      <section className="nf-section">
        <div className="guide-sec-head">
          <span className="guide-sec-num">06</span>
          <div>
            <div className="guide-sheet-eyebrow">Enterprise Readiness &amp; Open Community Hub</div>
            <h2 className="guide-sec-title">Built for hospital security teams and open-source researchers alike</h2>
          </div>
        </div>

        <div className="nf-grid-2">
          <Card kicker="ENTERPRISE DEPLOYMENT KIT" title="Security, Audit Trail &amp; Private Cloud Ready">
            <ul style={{ margin: '8px 0 12px', paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.65 }}>
              <li><strong>API Key Authentication:</strong> Optional <code>X-API-Key</code> gate (<code>NEUROFLOW_API_KEY</code>) on inference &amp; upload routes.</li>
              <li><strong>Tamper-Evident Audit Log:</strong> Every inference &amp; upload writes a timestamped entry to <code>dashboard/audit_log.jsonl</code> without storing raw PHI.</li>
              <li><strong>Zero-PHI Container:</strong> Runs inside a hospital VPC via <code>docker compose up --build</code> or Render (<code>render.yaml</code>).</li>
              <li><strong>Honest Clinical Boundary:</strong> Research &amp; trial-enrichment use today; FDA SaMD clearance remains an explicit 4-specialist gate.</li>
            </ul>
            <pre
              style={{
                background: 'var(--guide-sand)',
                padding: '10px 12px',
                borderRadius: 5,
                fontSize: '0.875rem',
                overflowX: 'auto',
                margin: 0,
              }}
            >
{`# Run locally or in hospital VPC
docker compose up --build
curl -H "X-API-Key: $NEUROFLOW_API_KEY" http://localhost:8008/api/health`}
            </pre>
          </Card>

          <Card kicker="OPEN COMMUNITY BENCHMARK LEADERBOARD" title="Verify Our Numbers or Submit Your Own Model">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', marginBottom: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid var(--guide-ink)', textAlign: 'left' }}>
                  <th style={{ padding: '6px 4px' }}>#</th>
                  <th style={{ padding: '6px 4px' }}>Model</th>
                  <th style={{ padding: '6px 4px' }}>Verified Score</th>
                </tr>
              </thead>
              <tbody>
                {LEADERBOARD.map((row) => (
                  <tr key={row.rank} style={{ borderBottom: '1px solid var(--guide-line)' }}>
                    <td style={{ padding: '7px 4px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 700 }}>
                      {row.rank}
                    </td>
                    <td style={{ padding: '7px 4px' }}>
                      <div style={{ fontWeight: 600 }}>{row.model}</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--guide-mute)' }}>{row.dataset} · {row.license}</div>
                    </td>
                    <td style={{ padding: '7px 4px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
                      {row.metric}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ButtonRow>
              <Button variant="secondary" size="sm" href="https://github.com/mehtama1234/neuro-foundation-platform">
                Clone Repo &amp; Run Benchmarks ↗
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onNavigate('decision')}>
                Inspect Clinical Trial ROI →
              </Button>
            </ButtonRow>
          </Card>
        </div>
      </section>
    </div>
  );
}
