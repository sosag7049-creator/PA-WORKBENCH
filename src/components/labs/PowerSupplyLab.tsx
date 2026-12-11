import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Pause, Play, ShieldAlert, Zap } from 'lucide-react';
import { playClick } from '../../utils/soundFx';

type EfficiencyTier = 'bronze' | 'gold' | 'platinum';

const EFFICIENCY_MAP: Record<EfficiencyTier, { label: string; factor: number }> = {
  bronze: { label: '80+ Bronze (85%)', factor: 0.85 },
  gold: { label: '80+ Gold (90%)', factor: 0.9 },
  platinum: { label: '80+ Platinum (92%)', factor: 0.92 },
};

const PSU_OPTIONS = [450, 650, 750, 850];

export function PowerSupplyLab() {
  const [cpuW, setCpuW] = useState(115);
  const [gpuW, setGpuW] = useState(240);
  const [psuCapacity, setPsuCapacity] = useState(650);
  const [efficiency, setEfficiency] = useState<EfficiencyTier>('gold');
  const [isPlaying, setIsPlaying] = useState(true);

  const rail5vW = 45; // Motherboard chipset, USB, fans
  const rail33vW = 20; // NVMe M.2, auxiliary logic
  const rail12vW = cpuW + gpuW;
  const totalDcW = rail12vW + rail5vW + rail33vW;

  const loadPct = Math.round((totalDcW / psuCapacity) * 100);
  const effFactor = EFFICIENCY_MAP[efficiency].factor;
  const wallAcW = Math.round(totalDcW / effFactor);
  const wastedHeatW = wallAcW - totalDcW;

  const isTripOcp = loadPct > 95;
  const isTight = !isTripOcp && loadPct > 78;
  const statusColor = isTripOcp ? '#e25563' : isTight ? '#df7e3e' : '#2da96c';
  const statusLabel = isTripOcp
    ? 'CORTE OCP — Sobrecarga'
    : isTight
    ? 'Margen ajustado (>78%)'
    : 'Margen óptimo y seguro';

  const applyPreset = (cpu: number, gpu: number) => {
    playClick();
    setCpuW(cpu);
    setGpuW(gpu);
  };

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <div className="lab-controls">
          <button type="button" className="btn-secondary" onClick={() => applyPreset(65, 60)}>
            Oficina (190 W)
          </button>
          <button type="button" className="btn-secondary" onClick={() => applyPreset(115, 240)}>
            Gaming 1440p (420 W)
          </button>
          <button type="button" className="btn-secondary" onClick={() => applyPreset(210, 340)}>
            Workstation (615 W)
          </button>
        </div>

        <div className="lab-controls">
          <span className={`badge ${!isTripOcp && !isTight ? 'done' : ''}`} style={{ color: statusColor, borderColor: `${statusColor}66` }}>
            {isTripOcp ? <ShieldAlert size={12} /> : isTight ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
            {loadPct}% de {psuCapacity} W
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pausar flujo eléctrico' : 'Reanudar flujo eléctrico'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
      </div>

      {/* Controls Strip */}
      <div
        style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Consumo CPU (+12 V)</span>
            <strong className="mono">{cpuW} W</strong>
          </div>
          <input
            type="range"
            min={35}
            max={250}
            step={5}
            value={cpuW}
            onChange={(e) => setCpuW(Number(e.target.value))}
            style={{ width: '100%' }}
            aria-label="Consumo CPU en Watts"
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Consumo GPU (+12 V)</span>
            <strong className="mono">{gpuW} W</strong>
          </div>
          <input
            type="range"
            min={30}
            max={400}
            step={10}
            value={gpuW}
            onChange={(e) => setGpuW(Number(e.target.value))}
            style={{ width: '100%' }}
            aria-label="Consumo GPU en Watts"
          />
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5 }}>
            Capacidad PSU
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {PSU_OPTIONS.map((w) => (
              <button
                key={w}
                type="button"
                className={psuCapacity === w ? 'btn-primary' : 'btn-secondary'}
                style={{ minBlockSize: 28, padding: '3px 9px', fontSize: '0.74rem' }}
                onClick={() => {
                  playClick();
                  setPsuCapacity(w);
                }}
              >
                {w} W
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5 }}>
            Certificación 80 Plus
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['bronze', 'gold', 'platinum'] as EfficiencyTier[]).map((tier) => (
              <button
                key={tier}
                type="button"
                className={efficiency === tier ? 'btn-primary' : 'btn-secondary'}
                style={{ minBlockSize: 28, padding: '3px 8px', fontSize: '0.72rem' }}
                onClick={() => {
                  playClick();
                  setEfficiency(tier);
                }}
              >
                {tier === 'bronze' ? 'Bronze' : tier === 'gold' ? 'Gold' : 'Platinum'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Schematic SVG: AC Wall -> PSU Conversion -> Regulated DC Rails */}
      <div className="lab-canvas">
        <svg viewBox="0 0 880 340" className="svg-interactive" role="img" aria-label="Esquema eléctrico AC a rieles DC de la fuente de poder">
          {/* Wall Outlet */}
          <rect x="24" y="108" width="126" height="118" rx="8" fill="#13151a" stroke="#363c48" strokeWidth="1.5" />
          <text x="87" y="138" textAnchor="middle" fill="#a1a7b3" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
            RED AC
          </text>
          <text x="87" y="166" textAnchor="middle" fill="#f2f3f5" fontSize="19" fontFamily="var(--font-mono)" fontWeight="700">
            {isTripOcp ? '0 W' : `${wallAcW} W`}
          </text>
          <text x="87" y="188" textAnchor="middle" fill="#767d8a" fontSize="11" fontFamily="var(--font-mono)">
            120 V · 60 Hz
          </text>
          <text x="87" y="210" textAnchor="middle" fill="#df7e3e" fontSize="10" fontFamily="var(--font-mono)">
            Calor PSU: {isTripOcp ? '—' : `${wastedHeatW} W`}
          </text>

          {/* AC Cable -> PSU */}
          <line
            x1="150"
            y1="167"
            x2="242"
            y2="167"
            stroke={isTripOcp ? '#e25563' : '#df7e3e'}
            strokeWidth="4"
            className={!isTripOcp && isPlaying ? 'data-flow-line running' : ''}
          />

          {/* PSU Block */}
          <rect
            x="242"
            y="64"
            width="216"
            height="206"
            rx="10"
            fill="#14171d"
            stroke={statusColor}
            strokeWidth="2"
          />
          <text x="350" y="96" textAnchor="middle" fill="#f2f3f5" fontSize="15" fontWeight="700">
            FUENTE PSU {psuCapacity} W
          </text>
          <text x="350" y="116" textAnchor="middle" fill="#a1a7b3" fontSize="11" fontFamily="var(--font-mono)">
            {EFFICIENCY_MAP[efficiency].label}
          </text>

          {/* Load Bar inside PSU */}
          <rect x="266" y="136" width="168" height="14" rx="3" fill="#0a0b0e" stroke="#2c313b" />
          <rect
            x="266"
            y="136"
            width={Math.min(168, (loadPct / 100) * 168)}
            height="14"
            rx="3"
            fill={statusColor}
          />
          <text x="350" y="170" textAnchor="middle" fill={statusColor} fontSize="13" fontFamily="var(--font-mono)" fontWeight="700">
            {totalDcW} W DC ({loadPct}%)
          </text>
          <text x="350" y="192" textAnchor="middle" fill="#a1a7b3" fontSize="11">
            {statusLabel}
          </text>

          {/* Protection badge */}
          <rect x="266" y="212" width="168" height="36" rx="5" fill="#0d0e11" stroke="#2a2f3a" />
          <text x="350" y="229" textAnchor="middle" fill="#767d8a" fontSize="10" fontFamily="var(--font-mono)">
            PROTECCIONES ACTIVAS
          </text>
          <text x="350" y="242" textAnchor="middle" fill={isTripOcp ? '#e25563' : '#2da96c'} fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
            {isTripOcp ? 'OCP DISPARADO (APAGADO)' : 'OVP · UVP · OCP · SCP OK'}
          </text>

          {/* Regulated DC Rails Output Lines */}
          {/* +12V CPU */}
          <path
            d="M 458 112 L 560 112 L 560 66 L 618 66"
            fill="none"
            stroke={isTripOcp ? '#4a3034' : '#4f8bff'}
            strokeWidth="3.5"
            className={!isTripOcp && isPlaying ? 'data-flow-line running-fast' : ''}
          />
          <text x="536" y="58" fill="#4f8bff" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
            +12 V (EPS 8-pin)
          </text>

          {/* +12V GPU */}
          <path
            d="M 458 152 L 618 152"
            fill="none"
            stroke={isTripOcp ? '#4a3034' : '#df7e3e'}
            strokeWidth="4"
            className={!isTripOcp && isPlaying ? 'data-flow-line running-fast' : ''}
          />
          <text x="536" y="142" fill="#df7e3e" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
            +12 V (PCIe 8-pin)
          </text>

          {/* +5V & +3.3V Board/Storage */}
          <path
            d="M 458 206 L 560 206 L 560 250 L 618 250"
            fill="none"
            stroke={isTripOcp ? '#4a3034' : '#2da96c'}
            strokeWidth="3"
            className={!isTripOcp && isPlaying ? 'data-flow-line running' : ''}
          />
          <text x="515" y="270" fill="#2da96c" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
            +5 V / +3.3 V (ATX 24-pin)
          </text>

          {/* Target Load Boxes */}
          <g>
            <rect x="618" y="34" width="236" height="64" rx="7" fill="#13151a" stroke="#2d3340" />
            <text x="634" y="58" fill="#f2f3f5" fontSize="13" fontWeight="600">
              Procesador (CPU)
            </text>
            <text x="634" y="79" fill="#a1a7b3" fontSize="11" fontFamily="var(--font-mono)">
              {cpuW} W · {(cpuW / 12).toFixed(1)} A en riel +12 V
            </text>
          </g>

          <g>
            <rect x="618" y="120" width="236" height="64" rx="7" fill="#13151a" stroke="#2d3340" />
            <text x="634" y="144" fill="#f2f3f5" fontSize="13" fontWeight="600">
              Tarjeta Gráfica (GPU)
            </text>
            <text x="634" y="165" fill="#a1a7b3" fontSize="11" fontFamily="var(--font-mono)">
              {gpuW} W · {(gpuW / 12).toFixed(1)} A en riel +12 V
            </text>
          </g>

          <g>
            <rect x="618" y="216" width="236" height="64" rx="7" fill="#13151a" stroke="#2d3340" />
            <text x="634" y="240" fill="#f2f3f5" fontSize="13" fontWeight="600">
              Placa Madre, RAM y NVMe
            </text>
            <text x="634" y="261" fill="#a1a7b3" fontSize="11" fontFamily="var(--font-mono)">
              {rail5vW + rail33vW} W (+5 V USB/fans · +3.3 V SSD)
            </text>
          </g>
        </svg>
      </div>

      <div className="lab-caption">
        <div style={{ maxWidth: '66ch', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Zap size={14} color="var(--accent-power)" /> Regla de ingeniería (margen del 25–30%):
          </strong>{' '}
          {isTripOcp
            ? `El equipo pide ${totalDcW} W a una fuente de ${psuCapacity} W (${loadPct}%). La protección OCP corta la energía para evitar daños. Sube a al menos ${Math.ceil((totalDcW * 1.28) / 50) * 50} W.`
            : `Para ${totalDcW} W de consumo pico, la fuente de ${psuCapacity} W trabaja al ${loadPct}%. Con ${EFFICIENCY_MAP[efficiency].label}, toma ${wallAcW} W de la pared y solo pierde ${wastedHeatW} W en calor.`}
        </div>
        <span className="stage-pill">
          Recomendada: ≥ {Math.ceil((totalDcW * 1.28) / 50) * 50} W
        </span>
      </div>
    </div>
  );
}
