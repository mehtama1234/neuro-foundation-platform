import { useMemo, useState } from 'react';
import { Scene3D } from '@mehtama1234/signal-desk-ui/three';
import { ChipGroup, Card, Badge, StatusTag } from '@mehtama1234/signal-desk-ui';
import { OPENNEURO, TELEMETRY } from '../data/telemetry';

type AtlasMode = 'both' | 'fnirs' | 'eeg' | 'openneuro';

interface SensorPoint {
  id: string;
  label: string;
  modality: 'TD-fNIRS' | 'EEG' | 'Flow 2 Real';
  coords: [number, number, number];
  metric: number;
  metricUnit: string;
}

export function CorticalAtlas3D() {
  const [mode, setMode] = useState<AtlasMode>('both');
  const [pickedId, setPickedId] = useState<string | null>(null);

  const sensors = useMemo<SensorPoint[]>(() => {
    const out: SensorPoint[] = [];
    const cm = TELEMETRY.cortical_map;

    if (mode === 'both' || mode === 'fnirs') {
      cm.fnirs_coords_mm.forEach((c, i) => {
        out.push({
          id: `fnirs-${i + 1}`,
          label: `TD-fNIRS Optode #${i + 1}`,
          modality: 'TD-fNIRS',
          coords: [c[0], c[1], c[2]],
          metric: Number((cm.fnirs_attribution[i] * 100).toFixed(2)),
          metricUnit: '% spatial attn',
        });
      });
    }
    if (mode === 'both' || mode === 'eeg') {
      cm.eeg_coords_mm.forEach((c, i) => {
        out.push({
          id: `eeg-${i + 1}`,
          label: `EEG Electrode #${i + 1}`,
          modality: 'EEG',
          coords: [c[0], c[1], c[2]],
          metric: Number((cm.eeg_attribution[i] * 100).toFixed(2)),
          metricUnit: '% spatial attn',
        });
      });
    }
    if (mode === 'openneuro' && OPENNEURO?.coords_sample_mni) {
      const coords = OPENNEURO.coords_sample_mni;
      const maxAbs = Math.max(...coords.flat().map(Math.abs), 1e-6);
      const mult = maxAbs < 2.0 ? 75.0 / maxAbs : 1.0;
      coords.forEach((c, i) => {
        out.push({
          id: `flow2-${i + 1}`,
          label: `Kernel Flow 2 Ch #${i + 1} (ds005927)`,
          modality: 'Flow 2 Real',
          coords: [
            Number((c[0] * mult).toFixed(1)),
            Number((c[1] * mult).toFixed(1)),
            Number((c[2] * mult).toFixed(1)),
          ],
          metric: Number((OPENNEURO.cardiac_snr_sample_db[i] ?? 0).toFixed(2)),
          metricUnit: 'dB cardiac SNR',
        });
      });
    }
    return out;
  }, [mode]);

  const pickedSensor = sensors.find((s) => s.id === pickedId) ?? sensors[0];

  const flatView = (
    <div className="nf-flat-atlas">
      <svg viewBox="-105 -105 210 210" className="nf-flat-svg" role="img" aria-label="Top-down MNI cortical sensor map">
        <ellipse cx="0" cy="0" rx="82" ry="92" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
        <line x1="0" y1="-96" x2="0" y2="96" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
        <line x1="-88" y1="0" x2="88" y2="0" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
        <text x="0" y="-96" textAnchor="middle" fontSize="8" fill="currentColor" opacity="0.6">Anterior (PFC)</text>
        <text x="0" y="103" textAnchor="middle" fontSize="8" fill="currentColor" opacity="0.6">Posterior</text>
        {sensors.map((s) => {
          const isPicked = pickedSensor?.id === s.id;
          // Sense-to-Silicon restraint: ink for EEG/Flow2, single rust accent for TD-fNIRS focus
          const isRust = s.modality === 'TD-fNIRS';
          return (
            <circle
              key={s.id}
              cx={s.coords[0]}
              cy={-s.coords[1]}
              r={isPicked ? 6 : 4}
              fill={isRust ? 'var(--s2s-rust)' : s.modality === 'EEG' ? 'none' : 'currentColor'}
              fillOpacity={isPicked ? 1 : 0.8}
              stroke={isRust ? 'var(--s2s-rust)' : 'currentColor'}
              strokeWidth={isPicked ? 2 : 1.35}
              style={{ cursor: 'pointer' }}
              onClick={() => setPickedId(s.id)}
            />
          );
        })}
      </svg>
    </div>
  );

  return (
    <div className="nf-stack">
      <div className="nf-toolbar">
        <ChipGroup
          label="Cortical Modality Layer"
          value={mode}
          onChange={(v) => {
            setMode(v as AtlasMode);
            setPickedId(null);
          }}
          options={[
            { value: 'both', label: 'EEG + TD-fNIRS (36 ch)' },
            { value: 'fnirs', label: 'TD-fNIRS Optodes (20 ch)' },
            { value: 'eeg', label: 'EEG Electrodes (16 ch)' },
            { value: 'openneuro', label: 'Real Kernel Flow 2 (ds005927)' },
          ]}
        />
      </div>

      <div className="nf-atlas-grid">
        <div className="nf-atlas-stage">
          <Scene3D
            label={`3D MNI cortical sensor map showing ${sensors.length} channels in ${mode} mode`}
            flat={flatView}
            loadThree={() => import('three')}
            height={380}
            buildKey={`${mode}-${sensors.length}`}
            home={{ theta: 0.7, phi: 1.05, distance: 4.8, target: [0, 0.2, 0] }}
            onPick={(id) => setPickedId(id)}
            note="Scale: MNI 3D cortical coordinates (1 unit = 50 mm). Click any sensor sphere to inspect coordinates and attribution."
            build={({ THREE, scene }) => {
              // Translucent cortical shell
              const shellGeo = new THREE.SphereGeometry(1.55, 28, 20);
              shellGeo.scale(1.0, 0.92, 1.12);
              const shellMat = new THREE.MeshStandardMaterial({
                color: 0xd6cfc2,
                transparent: true,
                opacity: 0.22,
                wireframe: true,
              });
              const shell = new THREE.Mesh(shellGeo, shellMat);
              shell.position.set(0, 0.15, 0);
              scene.add(shell);

              const pickables: unknown[] = [];
              const maxMetric = Math.max(...sensors.map((s) => Math.abs(s.metric)), 1);

              sensors.forEach((s) => {
                const normSize = 0.065 + 0.055 * (Math.abs(s.metric) / maxMetric);
                const geo = new THREE.SphereGeometry(normSize, 16, 16);
                const colorHex =
                  s.modality === 'TD-fNIRS' ? 0x9b4019 : s.modality === 'EEG' ? 0x54493f : 0x211a16;
                const mat = new THREE.MeshStandardMaterial({
                  color: colorHex,
                  roughness: 0.3,
                  metalness: 0.15,
                });
                const mesh = new THREE.Mesh(geo, mat);
                // Map MNI (x=R, y=Ant, z=Sup) -> Three.js (x, y=up, z=-y)
                mesh.position.set(s.coords[0] / 50, s.coords[2] / 50, -s.coords[1] / 50);
                mesh.userData = { pick: s.id };
                scene.add(mesh);
                pickables.push(mesh);
              });

              return { pickables };
            }}
          />
        </div>

        <Card
          kicker="Selected 3D MNI Sensor"
          title={pickedSensor ? pickedSensor.label : 'Select a channel'}
          chips={pickedSensor ? [pickedSensor.modality, `MNI 3D`, `${sensors.length} visible`] : []}
        >
          {pickedSensor && (
            <div className="nf-sensor-meta">
              <div className="nf-meta-row">
                <span>MNI Coordinates (X, Y, Z)</span>
                <strong>
                  ({pickedSensor.coords[0].toFixed(1)}, {pickedSensor.coords[1].toFixed(1)},{' '}
                  {pickedSensor.coords[2].toFixed(1)}) mm
                </strong>
              </div>
              <div className="nf-meta-row">
                <span>Measured Weight / SNR</span>
                <strong>
                  {pickedSensor.metric} {pickedSensor.metricUnit}
                </strong>
              </div>
              <div className="nf-meta-row">
                <span>Provenance</span>
                <StatusTag kind={pickedSensor.modality === 'Flow 2 Real' ? 'public' : 'reading'}>
                  {pickedSensor.modality === 'Flow 2 Real' ? 'OpenNeuro ds005927' : 'NeuroFlow-FM v0.2'}
                </StatusTag>
              </div>
              <p className="nf-hint">
                Click <strong>Show in 3D</strong> above the cortical map to launch the interactive Three.js WebGL
                stage, orbit with mouse or keyboard buttons, and click any optode/electrode sphere.
              </p>
              <Badge kind="current">MNI-152 Canonical Space</Badge>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
