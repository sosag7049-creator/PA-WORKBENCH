import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Flame, Pause, Play, Thermometer, Wind } from 'lucide-react';
import { playClick } from '../../utils/soundFx';

type WorkloadKey = 'idle' | 'gaming' | 'render';
type CoolerKey = 'stock' | 'tower' | 'aio240';

const WORKLOADS: Record<WorkloadKey, { label: string; watts: number; targetGhz: number }> = {
  idle: { label: 'Reposo (20 W)', watts: 20, targetGhz: 3.4 },
  gaming: { label: 'Gaming (125 W)', watts: 125, targetGhz: 4.9 },
  render: { label: 'Render 100% (210 W)', watts: 210, targetGhz: 5.1 },
};

const COOLERS: Record<CoolerKey, { label: string; thermalResist: number }> = {
  stock: { label: 'Disipador Stock', thermalResist: 0.42 },
  tower: { label: 'Torre Aire (4 Heatpipes)', thermalResist: 0.27 },
  aio240: { label: 'Líquida AIO 240 mm', thermalResist: 0.21 },
};

export function ThermalCoolingLab() {
  const [workload, setWorkload] = useState<WorkloadKey>('gaming');
  const [cooler, setCooler] = useState<CoolerKey>('tower');
  const [pasteGood, setPasteGood] = useState(true);
  const [airflowClean, setAirflowClean] = useState(true);
  const [fanPct, setFanPct] = useState(65);
  const [isPlaying, setIsPlaying] = useState(true);

  const ambientC = 24;
  const watts = WORKLOADS[workload].watts;
  const baseResist = COOLERS[cooler].thermalResist;
  // Fan speed modifier: 30% -> 1.25x resistance, 100% -> 0.85x resistance
  const fanFactor = 1.4 - (fanPct / 100) * 0.55;
  const pastePenalty = pasteGood ? 0 : Math.round(watts * 0.19 + 8);
  const airflowPenalty = airflowClean ? 0 : Math.round(watts * 0.08 + 4);

  const rawTempC = Math.round(ambientC + watts * baseResist * fanFactor + pastePenalty + airflowPenalty);
  const tempC = Math.min(104, Math.max(28, rawTempC));

  const isThrottling = tempC >= 95;
  const isWarm = !isThrottling && tempC >= 80;
  const effectiveGhz = isThrottling
    ? Math.max(2.1, WORKLOADS[workload].targetGhz - (tempC - 94) * 0.26)
    : WORKLOADS[workload].targetGhz;

  const fanRpm = Math.round(600 + (fanPct / 100) * 1650);
  const noiseDba = Math.round(21 + (fanPct / 100) * 21);

  const statusColor = isThrottling ? '#e25563' : isWarm ? '#df7e3e' : '#2da96c';
  const tempNorm = Math.min(1, Math.max(0, (tempC - 30) / 75));

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <div className="lab-controls">
          {(['idle', 'gaming', 'render'] as WorkloadKey[]).map((w) => (
            <button
              key={w}
              type="button"
              className={workload === w ? 'btn-primary' : 'btn-secondary'}
              onClick={() => {
                playClick();
                setWorkload(w);
              }}
            >
              {WORKLOADS[w].label}
            </button>
          ))}
        </div>

        <div className="lab-controls">
          <span className={`badge ${!isThrottling && !isWarm ? 'done' : ''}`} style={{ color: statusColor, borderColor: `${statusColor}66` }}>
            {isThrottling ? <Flame size={12} /> : isWarm ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
            {tempC} °C · {effectiveGhz.toFixed(2)} GHz
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pausar flujo térmico' : 'Reanudar flujo térmico'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
      </div>

      {/* Physical Cooling Controls */}
      <div
        style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 14,
        }}
      >
        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5 }}>
            Disipador instalado
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['stock', 'tower', 'aio240'] as CoolerKey[]).map((c) => (
              <button
                key={c}
                type="button"
                className={cooler === c ? 'btn-primary' : 'btn-secondary'}
                style={{ minBlockSize: 28, padding: '3px 8px', fontSize: '0.72rem' }}
                onClick={() => {
                  playClick();
                  setCooler(c);
                }}
              >
                {c === 'stock' ? 'Stock' : c === 'tower' ? 'Torre Aire' : 'AIO 240 mm'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5 }}>
            Pasta térmica (CPU ↔ Disipador)
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              type="button"
              className={pasteGood ? 'btn-primary' : 'btn-secondary'}
              style={{ minBlockSize: 28, padding: '3px 9px', fontSize: '0.72rem' }}
              onClick={() => {
                playClick();
                setPasteGood(true);
              }}
            >
              Correcta
            </button>
            <button
              type="button"
              className={!pasteGood ? 'btn-copper' : 'btn-secondary'}
              style={{ minBlockSize: 28, padding: '3px 9px', fontSize: '0.72rem' }}
              onClick={() => {
                playClick();
                setPasteGood(false);
              }}
            >
              Seca / Sin pasta
            </button>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5 }}>
            Flujo de aire del gabinete
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              type="button"
              className={airflowClean ? 'btn-primary' : 'btn-secondary'}
              style={{ minBlockSize: 28, padding: '3px 9px', fontSize: '0.72rem' }}
              onClick={() => {
                playClick();
                setAirflowClean(true);
              }}
            >
              Limpio
            </button>
            <button
              type="button"
              className={!airflowClean ? 'btn-copper' : 'btn-secondary'}
              style={{ minBlockSize: 28, padding: '3px 9px', fontSize: '0.72rem' }}
              onClick={() => {
                playClick();
                setAirflowClean(false);
              }}
            >
              Filtros con polvo
            </button>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Curva ventiladores</span>
            <strong className="mono">{fanPct}% ({fanRpm} RPM)</strong>
          </div>
          <input
            type="range"
            min={30}
            max={100}
            step={5}
            value={fanPct}
            onChange={(e) => setFanPct(Number(e.target.value))}
            style={{ width: '100%' }}
            aria-label="Velocidad de ventiladores"
          />
        </div>
      </div>

      {/* Cutaway Thermal Physics SVG */}
      <div className="lab-canvas">
        <svg viewBox="0 0 880 330" className="svg-interactive" role="img" aria-label="Simulación térmica del procesador y flujo de aire del gabinete">
          {/* Case Outline */}
          <rect x="34" y="24" width="540" height="282" rx="10" fill="#111318" stroke="#2d3340" strokeWidth="2" />
          <text x="54" y="48" fill="#767d8a" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
            SECCIÓN TRANSVERSAL DEL GABINETE (AMBIENTE: {ambientC} °C)
          </text>

          {/* Cool Intake (Left/Front) */}
          <rect x="44" y="76" width="22" height="196" rx="4" fill={airflowClean ? '#16243b' : '#33241c'} stroke={airflowClean ? '#4f8bff' : '#df7e3e'} />
          <text x="55" y="294" textAnchor="middle" fill={airflowClean ? '#4f8bff' : '#df7e3e'} fontSize="10" fontFamily="var(--font-mono)">
            {airflowClean ? 'ENTRADA FRÍA' : 'OBSTRUIDO'}
          </text>

          {/* Hot Exhaust (Right/Rear) */}
          <rect x="542" y="76" width="22" height="114" rx="4" fill="#2a161b" stroke="#e25563" />
          <text x="553" y="294" textAnchor="middle" fill="#e25563" fontSize="10" fontFamily="var(--font-mono)">
            EXTRACTOR
          </text>

          {/* Animated Airflow Streamlines */}
          <path
            d="M 74 118 C 165 118, 220 124, 290 124 C 380 124, 455 116, 534 116"
            fill="none"
            stroke={airflowClean ? '#4f8bff' : '#806a5a'}
            strokeWidth="3"
            opacity={airflowClean ? 0.85 : 0.45}
            className={isPlaying ? (fanPct >= 70 ? 'data-flow-line running-fast' : 'data-flow-line running') : ''}
          />
          <path
            d="M 74 176 C 175 176, 225 160, 305 160 C 395 160, 460 150, 534 150"
            fill="none"
            stroke={statusColor}
            strokeWidth="3.5"
            className={isPlaying ? (fanPct >= 70 ? 'data-flow-line running-fast' : 'data-flow-line running') : ''}
          />

          {/* Motherboard PCB Base */}
          <rect x="194" y="244" width="240" height="16" rx="3" fill="#1d222c" stroke="#363c48" />
          <text x="314" y="276" textAnchor="middle" fill="#767d8a" fontSize="10.5" fontFamily="var(--font-mono)">
            PLACA MADRE + SOCKET CPU
          </text>

          {/* CPU Silicon + IHS */}
          <rect x="260" y="218" width="108" height="26" rx="3" fill={statusColor} opacity="0.28" stroke={statusColor} strokeWidth="1.8" />
          <text x="314" y="235" textAnchor="middle" fill="#f2f3f5" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
            CPU · {watts} W
          </text>

          {/* Thermal Paste Layer */}
          {pasteGood ? (
            <rect x="266" y="211" width="96" height="6" rx="1.5" fill="#9ea4b0" />
          ) : (
            <g>
              <rect x="266" y="211" width="22" height="5" fill="#525866" />
              <rect x="336" y="211" width="18" height="5" fill="#525866" />
              <text x="314" y="207" textAnchor="middle" fill="#e25563" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="600">
                BOLSA DE AIRE (AISLANTE)
              </text>
            </g>
          )}

          {/* Cooler Structure */}
          {cooler === 'stock' && (
            <g>
              <rect x="256" y="168" width="116" height="42" rx="4" fill="#232834" stroke="#525866" />
              {[272, 288, 304, 320, 336, 352].map((fx) => (
                <line key={fx} x1={fx} y1="170" x2={fx} y2="208" stroke="#687080" strokeWidth="2" />
              ))}
              <text x="314" y="158" textAnchor="middle" fill="#a1a7b3" fontSize="10.5" fontFamily="var(--font-mono)">
                DISIPADOR STOCK COMPACTO
              </text>
            </g>
          )}

          {cooler === 'tower' && (
            <g>
              {/* Copper Heatpipes */}
              <rect x="284" y="110" width="8" height="101" rx="2" fill="#df7e3e" />
              <rect x="336" y="110" width="8" height="101" rx="2" fill="#df7e3e" />
              {/* Fin Stack */}
              <rect x="254" y="96" width="120" height="86" rx="4" fill="#1e232e" stroke="#646d7d" />
              {[108, 122, 136, 150, 164].map((fy) => (
                <line key={fy} x1="258" y1={fy} x2="370" y2={fy} stroke="#505868" strokeWidth="2" />
              ))}
              <text x="314" y="86" textAnchor="middle" fill="#a1a7b3" fontSize="10.5" fontFamily="var(--font-mono)">
                TORRE DE COBRE + ALETAS
              </text>
            </g>
          )}

          {cooler === 'aio240' && (
            <g>
              {/* Pump block */}
              <rect x="272" y="176" width="84" height="34" rx="5" fill="#1b2230" stroke="#4f8bff" strokeWidth="1.5" />
              {/* Liquid Tubes to top radiator */}
              <path d="M 294 176 C 294 128, 224 120, 224 88" fill="none" stroke="#4f8bff" strokeWidth="6" />
              <path d="M 334 176 C 334 128, 404 120, 404 88" fill="none" stroke="#df7e3e" strokeWidth="6" />
              {/* Top 240mm Radiator */}
              <rect x="184" y="62" width="260" height="26" rx="4" fill="#232834" stroke="#646d7d" />
              <text x="314" y="79" textAnchor="middle" fill="#e2e5eb" fontSize="10.5" fontFamily="var(--font-mono)">
                RADIADOR LÍQUIDO 240 mm
              </text>
            </g>
          )}

          {/* Right Telemetry Readout Panel */}
          <g>
            <rect x="602" y="24" width="246" height="282" rx="10" fill="#13151a" stroke="#2d3340" strokeWidth="1.5" />
            <text x="622" y="52" fill="#767d8a" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
              TELEMETRÍA TÉRMICA
            </text>

            {/* Temperature big readout */}
            <text x="622" y="96" fill={statusColor} fontSize="34" fontFamily="var(--font-mono)" fontWeight="700">
              {tempC} °C
            </text>
            <text x="748" y="92" fill="#a1a7b3" fontSize="11" fontFamily="var(--font-mono)">
              Límite: 95 °C
            </text>

            {/* Thermal Bar */}
            <rect x="622" y="112" width="206" height="12" rx="3" fill="#090a0d" stroke="#2a2f3a" />
            <rect x="622" y="112" width={Math.max(8, tempNorm * 206)} height="12" rx="3" fill={statusColor} />
            {/* 95°C Throttling threshold tick */}
            <line x1={622 + ((95 - 30) / 75) * 206} y1="108" x2={622 + ((95 - 30) / 75) * 206} y2="128" stroke="#e25563" strokeWidth="2" />

            {/* Clock Frequency */}
            <text x="622" y="158" fill="#767d8a" fontSize="10.5" fontFamily="var(--font-mono)">
              FRECUENCIA EFECTIVA CPU
            </text>
            <text x="622" y="182" fill={isThrottling ? '#e25563' : '#f2f3f5'} fontSize="20" fontFamily="var(--font-mono)" fontWeight="700">
              {effectiveGhz.toFixed(2)} GHz
            </text>
            <text x="738" y="181" fill={isThrottling ? '#e25563' : '#2da96c'} fontSize="10.5" fontFamily="var(--font-mono)">
              {isThrottling ? 'THROTTLING' : 'ESTABLE'}
            </text>

            {/* Acoustics & RPM */}
            <line x1="622" y1="202" x2="828" y2="202" stroke="#242933" />
            <text x="622" y="226" fill="#767d8a" fontSize="10.5" fontFamily="var(--font-mono)">
              VENTILACIÓN / ACÚSTICA
            </text>
            <text x="622" y="248" fill="#d1d5de" fontSize="14" fontFamily="var(--font-mono)" fontWeight="600">
              {fanRpm} RPM · ~{noiseDba} dBA
            </text>

            {/* Verdict */}
            <rect x="622" y="264" width="206" height="28" rx="4" fill="#0d0e11" stroke={statusColor} />
            <text x="725" y="282" textAnchor="middle" fill={statusColor} fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
              {isThrottling ? 'PELIGRO: BAJA RENDIMIENTO' : isWarm ? 'ALTA — REVISAR FLUJO' : 'RANGO TÉRMICO SEGURO'}
            </text>
          </g>
        </svg>
      </div>

      <div className="lab-caption">
        <div style={{ maxWidth: '66ch', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Thermometer size={14} color="var(--accent-data)" /> Diagnóstico térmico:
          </strong>{' '}
          {!pasteGood
            ? 'Sin pasta térmica funcional quedan micro-bolsas de aire aislante entre el IHS del CPU y el disipador, disparando la temperatura aunque el ventilador gire al máximo.'
            : isThrottling
            ? `A ${tempC} °C el procesador activa Thermal Throttling y reduce su reloj a ${effectiveGhz.toFixed(2)} GHz para proteger el silicio. Mejora el disipador o limpia el flujo de aire.`
            : `Con ${COOLERS[cooler].label} y pasta térmica correcta, el CPU disipa ${watts} W a ${tempC} °C sin perder frecuencia.`}
        </div>
        <span className="stage-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Wind size={12} /> {airflowClean ? 'Frente → Atrás' : 'Flujo restringido'}
        </span>
      </div>
    </div>
  );
}
