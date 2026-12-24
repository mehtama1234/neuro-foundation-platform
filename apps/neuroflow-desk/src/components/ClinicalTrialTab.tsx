import { useMemo, useState } from 'react';
import { Card, KeyFigure, StatStrip, StatusTag } from '@mehtama1234/signal-desk-ui';
import { Dumbbell } from '@mehtama1234/signal-desk-ui/charts';

function reqNPerArm(d: number): number {
  const safeD = Math.max(Math.abs(d), 0.05);
  // Two-sided alpha = 0.05 (z=1.96), power = 0.80 (z=0.8416) -> z_sum = 2.8016
  return Math.ceil(2.0 * Math.pow(2.8016 / safeD, 2));
}

export function ClinicalTrialTab() {
  const [trueD, setTrueD] = useState(0.45);
  const [baselineIcc, setBaselineIcc] = useState(0.40);
  const [biomarkerIcc, setBiomarkerIcc] = useState(0.88);
  const [biomarkerAuc, setBiomarkerAuc] = useState(0.86);
  const [costPerPatientK, setCostPerPatientK] = useState(65);

  const econ = useMemo(() => {
    const dUnstrat = trueD * Math.sqrt(Math.max(baselineIcc, 0.05));
    const nUnstrat = 2 * reqNPerArm(dUnstrat);

    const boost = 1.0 + 1.2 * Math.max(0, biomarkerAuc - 0.5) * 0.65;
    const dEnriched = trueD * Math.sqrt(Math.max(biomarkerIcc, 0.05)) * boost;
    const nEnriched = 2 * reqNPerArm(dEnriched);

    const saved = Math.max(0, nUnstrat - nEnriched);
    const pct = (saved / Math.max(1, nUnstrat)) * 100;
    const costUnstratM = (nUnstrat * costPerPatientK) / 1000;
    const costEnrichedM = (nEnriched * costPerPatientK + nEnriched * 1.8 * 1.2) / 1000;
    const netSavingsM = costUnstratM - costEnrichedM;

    return {
      nUnstrat,
      nEnriched,
      saved,
      pct: Math.round(pct * 10) / 10,
      costUnstratM: Math.round(costUnstratM * 100) / 100,
      costEnrichedM: Math.round(costEnrichedM * 100) / 100,
      netSavingsM: Math.round(netSavingsM * 100) / 100,
      dUnstrat: Math.round(dUnstrat * 1000) / 1000,
      dEnriched: Math.round(dEnriched * 1000) / 1000,
    };
  }, [trueD, baselineIcc, biomarkerIcc, biomarkerAuc, costPerPatientK]);

  const testFailure = () => {
    setBiomarkerAuc(0.50);
    setBiomarkerIcc(0.32);
  };
  const resetBaseline = () => {
    setBiomarkerAuc(0.86);
    setBiomarkerIcc(0.88);
    setBaselineIcc(0.40);
    setTrueD(0.45);
    setCostPerPatientK(65);
  };
  const isConflict = econ.netSavingsM <= 0;

  return (
    <div className="nf-tab-body nf-stack">
      <div className="guide-fail-bar">
        <span className="nf-muted">
          Prove honesty — break the assumptions to see where wearable screening stops paying off:
        </span>
        <div className="nf-mode-group">
          <button type="button" className="nf-theme-toggle" onClick={testFailure}>
            Test a failure (noisy scan)
          </button>
          <button type="button" className="nf-theme-toggle" onClick={resetBaseline}>
            Reset Flow 2 baseline
          </button>
        </div>
      </div>

      {isConflict && (
        <div className="guide-conflict-banner" role="alert">
          <strong>CONFLICT · SCREENING DOES NOT PAY AT THESE INPUTS:</strong> With noisy stability ({biomarkerIcc.toFixed(2)}) and near-chance responder accuracy ({biomarkerAuc.toFixed(2)}), screening adds cost without shrinking the trial ({econ.netSavingsM.toFixed(1)}M net). Do not deploy.
        </div>
      )}

      <StatStrip
        label="CNS Clinical Trial Enrichment ROI"
        items={[
          {
            value: `-${econ.pct}%`,
            label: 'Required Trial Sample Size',
            tag: <StatusTag kind="reading">{econ.saved} patients saved</StatusTag>,
          },
          {
            value: `$${econ.netSavingsM.toFixed(1)}M`,
            label: 'Net Savings per Phase II/III Trial',
            tag: <StatusTag kind="reading">After scan screening cost</StatusTag>,
          },
          {
            value: `${econ.nEnriched}`,
            label: 'Enriched Trial N (80% Power)',
            tag: <StatusTag kind="reading">vs. {econ.nUnstrat} unstratified</StatusTag>,
          },
          {
            value: `${econ.dEnriched.toFixed(2)}`,
            label: 'Effective Cohen’s d (Enriched)',
            tag: <StatusTag kind="reading">vs. {econ.dUnstrat.toFixed(2)} subjective</StatusTag>,
          },
        ]}
      />

      <div className="nf-grid-2">
        <Card kicker="Biostatistical Parameters · Engraved Instrument" title="Phase II/III CNS Trial Enrichment Controls">
          <div className="nf-sliders">
            <label className="nf-slider-row">
              <span>NeuroFlow Responder Accuracy (ROC-AUC): <strong>{biomarkerAuc.toFixed(2)}</strong></span>
              <div className="guide-slider-wrap">
                <input type="range" className="guide-range" min={0.50} max={0.96} step={0.01} value={biomarkerAuc} onChange={(e) => setBiomarkerAuc(Number(e.target.value))} />
                <div className="guide-detents">
                  <span>0.55 · coin flip</span>
                  <span style={{ color: 'var(--guide-rust)' }}>◆ 0.62 break-even</span>
                  <span>0.96 · ceiling</span>
                </div>
              </div>
            </label>
            <label className="nf-slider-row">
              <span>NeuroFlow Repeat-Visit Stability (ICC): <strong>{biomarkerIcc.toFixed(2)}</strong></span>
              <div className="guide-slider-wrap">
                <input type="range" className="guide-range" min={0.30} max={0.99} step={0.01} value={biomarkerIcc} onChange={(e) => setBiomarkerIcc(Number(e.target.value))} />
                <div className="guide-detents">
                  <span>0.40 · checklist</span>
                  <span style={{ color: 'var(--guide-rust)' }}>◆ 0.52 break-even</span>
                  <span>0.98 · Flow 2</span>
                </div>
              </div>
            </label>
            <label className="nf-slider-row">
              <span>Paper Questionnaire Baseline Stability (ICC): <strong>{baselineIcc.toFixed(2)}</strong></span>
              <input type="range" className="guide-range" min={0.20} max={0.70} step={0.02} value={baselineIcc} onChange={(e) => setBaselineIcc(Number(e.target.value))} />
            </label>
            <label className="nf-slider-row">
              <span>True Drug / Therapy Strength (Cohen’s d): <strong>{trueD.toFixed(2)}</strong></span>
              <input type="range" className="guide-range" min={0.25} max={0.75} step={0.05} value={trueD} onChange={(e) => setTrueD(Number(e.target.value))} />
            </label>
            <label className="nf-slider-row">
              <span>Trial Cost per Enrolled Patient: <strong>${costPerPatientK}k</strong></span>
              <input type="range" className="guide-range" min={25} max={120} step={5} value={costPerPatientK} onChange={(e) => setCostPerPatientK(Number(e.target.value))} />
            </label>
          </div>
          <KeyFigure size="sm" value={`$${econ.netSavingsM.toFixed(2)}M`} tag={<StatusTag kind="reading">Modeled Trial ROI</StatusTag>}>
            Net Phase II/III cost reduction combining higher endpoint stability and responder screening (includes $1.2k/scan screening cost).
          </KeyFigure>
        </Card>

        <Card kicker="Unstratified vs. NeuroFlow-Enriched" title="Sample Size & Trial Cost Comparison">
          <Dumbbell
            title="Required total patients (N) and total trial budget ($M) at 80% statistical power, α = 0.05"
            unit=""
            better="lower"
            beforeLabel="Subjective Endpoint"
            afterLabel="NeuroFlow-Enriched"
            min={0}
            max={Math.max(econ.nUnstrat, econ.nEnriched, 200) + 40}
            rows={[
              { label: 'Total Enrolled Patients (N)', before: econ.nUnstrat, after: econ.nEnriched, status: 'reading' },
            ]}
          />
          <div style={{ marginTop: 18 }}>
            <Dumbbell
              title="Total Phase II/III CNS trial budget ($M)"
              unit="$M"
              better="lower"
              beforeLabel="Subjective Endpoint"
              afterLabel="NeuroFlow-Enriched"
              min={0}
              max={Math.max(Math.ceil(Math.max(econ.costUnstratM, econ.costEnrichedM) * 1.15), 10)}
              rows={[
                { label: 'Total Trial Cost ($M)', before: econ.costUnstratM, after: econ.costEnrichedM, status: 'reading' },
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
