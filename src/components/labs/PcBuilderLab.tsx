import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface CpuOption {
  id: string;
  name: string;
  socket: 'AM5' | 'LGA1700';
  watts: number;
}

interface MoboOption {
  id: string;
  name: string;
  socket: 'AM5' | 'LGA1700';
  ramType: 'DDR4' | 'DDR5';
}

interface RamOption {
  id: string;
  name: string;
  ramType: 'DDR4' | 'DDR5';
}

interface GpuOption {
  id: string;
  name: string;
  watts: number;
}

interface PsuOption {
  id: string;
  name: string;
  watts: number;
}

const CPUS: CpuOption[] = [
  { id: 'r5', name: 'AMD Ryzen 5 7600 (AM5 · 65W)', socket: 'AM5', watts: 65 },
  { id: 'i5', name: 'Intel Core i5-14600K (LGA1700 · 125W)', socket: 'LGA1700', watts: 125 },
];

const MOBOS: MoboOption[] = [
  { id: 'b650', name: 'Placa B650 (Socket AM5 · DDR5)', socket: 'AM5', ramType: 'DDR5' },
  { id: 'b760', name: 'Placa B760 (Socket LGA1700 · DDR4)', socket: 'LGA1700', ramType: 'DDR4' },
];

const RAMS: RamOption[] = [
  { id: 'ddr5', name: '32 GB (2×16 GB) DDR5 6000 MHz', ramType: 'DDR5' },
  { id: 'ddr4', name: '16 GB (2×8 GB) DDR4 3200 MHz', ramType: 'DDR4' },
];

const GPUS: GpuOption[] = [
  { id: 'rtx4060', name: 'GPU Gama Media (115W)', watts: 115 },
  { id: 'rtx4080', name: 'GPU Gama Alta 4K (320W)', watts: 320 },
];

const PSUS: PsuOption[] = [
  { id: '450w', name: 'Fuente 450W 80+ White', watts: 450 },
  { id: '750w', name: 'Fuente 750W 80+ Gold', watts: 750 },
];

export function PcBuilderLab() {
  // Start with one intentional mismatch so the student/teacher can inspect alerts and fix them
  const [cpuId, setCpuId] = useState('r5');
  const [moboId, setMoboId] = useState('b760');
  const [ramId, setRamId] = useState('ddr5');
  const [gpuId, setGpuId] = useState('rtx4080');
  const [psuId, setPsuId] = useState('450w');

  const cpu = CPUS.find((c) => c.id === cpuId)!;
  const mobo = MOBOS.find((m) => m.id === moboId)!;
  const ram = RAMS.find((r) => r.id === ramId)!;
  const gpu = GPUS.find((g) => g.id === gpuId)!;
  const psu = PSUS.find((p) => p.id === psuId)!;

  const estimatedWatts = cpu.watts + gpu.watts + 100; // +100W mobo/RAM/SSD/fans
  const recommendedPsu = Math.ceil((estimatedWatts * 1.25) / 50) * 50;

  const issues: string[] = [];
  if (cpu.socket !== mobo.socket) {
    issues.push(`Incompatibilidad física: el CPU usa socket ${cpu.socket}, pero la Placa Madre es ${mobo.socket}.`);
  }
  if (ram.ramType !== mobo.ramType) {
    issues.push(`Incompatibilidad de memoria: elegiste RAM ${ram.ramType}, pero la placa solo acepta ${mobo.ramType}.`);
  }
  if (psu.watts < recommendedPsu) {
    issues.push(
      `Fuente insuficiente: el equipo consume ~${estimatedWatts}W (se recomiendan ≥ ${recommendedPsu}W con margen) y elegiste ${psu.watts}W.`
    );
  }

  const isCompatible = issues.length === 0;

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <div>
          <strong style={{ fontSize: '0.92rem' }}>Simulador de Armado y Validación de Compatibilidad</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Corrige las piezas incompatibles hasta lograr luz verde en todo el gabinete (POST OK).
          </div>
        </div>
        <span className={`badge ${isCompatible ? 'done' : ''}`} style={!isCompatible ? { color: '#fda4af', borderColor: 'rgba(244,63,94,0.5)' } : undefined}>
          {isCompatible ? 'POST OK · 100% COMPATIBLE' : `${issues.length} ERROR(ES) DE COMPATIBILIDAD`}
        </span>
      </div>

      <div className="lab-canvas">
        <div className="theory-grid" style={{ alignItems: 'start' }}>
          {/* Left: Selectors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: '1. Procesador (CPU)', val: cpuId, set: setCpuId, opts: CPUS },
              { label: '2. Placa Madre (Motherboard)', val: moboId, set: setMoboId, opts: MOBOS },
              { label: '3. Memoria RAM (Dual Channel)', val: ramId, set: setRamId, opts: RAMS },
              { label: '4. Tarjeta Gráfica (GPU)', val: gpuId, set: setGpuId, opts: GPUS },
              { label: '5. Fuente de Poder (PSU)', val: psuId, set: setPsuId, opts: PSUS },
            ].map((field) => (
              <label key={field.label} style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{field.label}</strong>
                <select
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  style={{
                    padding: '9px 10px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-strong)',
                    background: '#111827',
                    color: '#f1f5f9',
                    fontSize: '0.84rem',
                  }}
                >
                  {field.opts.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          {/* Right: Animated PC Case & Airflow SVG */}
          <div>
            <svg viewBox="0 0 420 300" className="svg-interactive" role="img" aria-label="Gabinete de PC con indicadores de compatibilidad y flujo de aire">
              {/* Case Shell */}
              <rect
                x="40"
                y="18"
                width="340"
                height="264"
                rx="16"
                fill="#13151a"
                stroke={isCompatible ? '#2da96c' : '#e25563'}
                strokeWidth="2.5"
              />

              {/* Airflow arrows (Cool intake left -> Warm exhaust right) */}
              <path d="M 10 90 L 65 90" fill="none" stroke="#4f8bff" strokeWidth="3.5" className="data-flow-line running" />
              <path d="M 10 150 L 65 150" fill="none" stroke="#4f8bff" strokeWidth="3.5" className="data-flow-line running" />
              <path d="M 355 85 L 410 85" fill="none" stroke="#df7e3e" strokeWidth="3.5" className="data-flow-line running" />

              {/* Motherboard */}
              <rect x="85" y="42" width="235" height="170" rx="10" fill="#161920" stroke="#475569" strokeWidth="1.5" />
              <text x="98" y="60" fill="#94a3b8" fontSize="10" fontFamily="monospace">MOBO · {mobo.socket} · {mobo.ramType}</text>

              {/* CPU Socket */}
              <rect
                x="110"
                y="74"
                width="82"
                height="62"
                rx="8"
                fill={cpu.socket === mobo.socket ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.25)'}
                stroke={cpu.socket === mobo.socket ? '#2da96c' : '#e25563'}
                strokeWidth="2"
              />
              <text x="151" y="102" textAnchor="middle" fill="#f1f5f9" fontSize="11" fontWeight="700">CPU</text>
              <text x="151" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">{cpu.socket}</text>

              {/* RAM Slots */}
              <rect
                x="220"
                y="74"
                width="74"
                height="62"
                rx="8"
                fill={ram.ramType === mobo.ramType ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.25)'}
                stroke={ram.ramType === mobo.ramType ? '#2da96c' : '#e25563'}
                strokeWidth="2"
              />
              <text x="257" y="102" textAnchor="middle" fill="#f1f5f9" fontSize="11" fontWeight="700">RAM</text>
              <text x="257" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">{ram.ramType}</text>

              {/* GPU */}
              <rect x="108" y="154" width="190" height="40" rx="8" fill="rgba(167,139,250,0.2)" stroke="#8c86e8" strokeWidth="1.8" />
              <text x="203" y="178" textAnchor="middle" fill="#e9d5ff" fontSize="11" fontWeight="700" fontFamily="monospace">
                GPU · {gpu.watts}W (PCIe x16)
              </text>

              {/* PSU shroud */}
              <rect
                x="85"
                y="224"
                width="235"
                height="42"
                rx="8"
                fill={psu.watts >= recommendedPsu ? 'rgba(16,185,129,0.18)' : 'rgba(244,63,94,0.25)'}
                stroke={psu.watts >= recommendedPsu ? '#2da96c' : '#e25563'}
                strokeWidth="2"
              />
              <text x="202" y="249" textAnchor="middle" fill="#f1f5f9" fontSize="11" fontWeight="700" fontFamily="monospace">
                PSU: {psu.watts}W (Consumo: ~{estimatedWatts}W)
              </text>
            </svg>

            <div style={{ marginTop: 10 }}>
              {isCompatible ? (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: 'rgba(16,185,129,0.14)',
                    border: '1px solid rgba(16,185,129,0.45)',
                    color: '#a7f3d0',
                    fontSize: '0.84rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <CheckCircle2 size={18} />
                  <span>¡Excelente ensamble! Socket, RAM y margen de fuente ({psu.watts}W para ~{estimatedWatts}W) son 100% compatibles.</span>
                </div>
              ) : (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: 'rgba(244,63,94,0.12)',
                    border: '1px solid rgba(244,63,94,0.45)',
                    color: '#fecdd3',
                    fontSize: '0.83rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  {issues.map((err) => (
                    <div key={err} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                      <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
