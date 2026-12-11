import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Gauge, Pause, Play, RotateCcw } from 'lucide-react';

interface ComponentInfo {
  id: string;
  name: string;
  role: string;
  analogy: string;
  specs: string;
  color: string;
}

const COMPONENTS: Record<string, ComponentInfo> = {
  psu: {
    id: 'psu',
    name: 'Fuente de Poder (PSU)',
    role: 'Convierte corriente alterna (AC 110–220V) del enchufe en voltajes regulados de corriente continua (12V, 5V, 3.3V).',
    analogy: 'Central eléctrica con transformadores de precisión.',
    specs: '650W – 850W · 80+ Gold · Rail 12V',
    color: '#df7e3e',
  },
  ssd: {
    id: 'ssd',
    name: 'SSD M.2 NVMe',
    role: 'Guarda permanentemente el sistema operativo, tus programas y archivos usando chips de memoria Flash NAND.',
    analogy: 'Despensa / archivero permanente de alta velocidad.',
    specs: '1 TB – 2 TB · PCIe 4.0 x4 · ~7,000 MB/s',
    color: '#2da96c',
  },
  ram: {
    id: 'ram',
    name: 'Memoria RAM (Dual Channel)',
    role: 'Mantiene activos los programas abiertos y datos en uso inmediato por el procesador.',
    analogy: 'Mesa de trabajo amplia y de acceso instantáneo.',
    specs: '2×16 GB DDR5 · 6000 MT/s · Volátil',
    color: '#4f8bff',
  },
  cpu: {
    id: 'cpu',
    name: 'Procesador (CPU)',
    role: 'Ejecuta instrucciones binarias, realiza cálculos y dirige la comunicación de toda la placa madre.',
    analogy: 'El Chef principal que coordina cada receta.',
    specs: '8 Núcleos / 16 Hilos · 5.0 GHz · Caché L1/L2/L3',
    color: '#8c86e8',
  },
  gpu: {
    id: 'gpu',
    name: 'Tarjeta Gráfica (GPU)',
    role: 'Procesa millones de píxeles, geometría 3D e IA en paralelo mediante miles de núcleos especializados.',
    analogy: 'Estudio con cientos de artistas pintando a la vez.',
    specs: 'PCIe x16 · 12–16 GB VRAM · Doble ventilador',
    color: '#f472b6',
  },
  monitor: {
    id: 'monitor',
    name: 'Monitor (Salida Digital)',
    role: 'Recibe la señal DisplayPort/HDMI de la GPU y enciende millones de subpíxeles RGB por segundo.',
    analogy: 'El lienzo final donde ves el resultado.',
    specs: '1440p / 4K · 144 Hz · DisplayPort / HDMI',
    color: '#e2e8f0',
  },
};

const FLOW_STEPS = [
  {
    step: 0,
    title: 'Paso 1: Alimentación Eléctrica (PSU → Placa Madre)',
    desc: 'Al presionar el botón de encendido, la Fuente de Poder envía 12V, 5V y 3.3V por el conector de 24 pines hacia los reguladores VRM de la Placa Madre.',
    activeNodes: ['psu'],
    activePaths: ['psu-mobo'],
  },
  {
    step: 1,
    title: 'Paso 2: Lectura y Carga (SSD NVMe → RAM)',
    desc: 'Al abrir una aplicación o juego, los datos salen de los chips NAND del SSD M.2 por pistas PCIe y se copian en los módulos RAM.',
    activeNodes: ['ssd', 'ram'],
    activePaths: ['ssd-ram'],
  },
  {
    step: 2,
    title: 'Paso 3: Procesamiento Activo (RAM ↔ CPU)',
    desc: 'El procesador lee instrucciones desde la RAM a gran velocidad, las calcula en sus núcleos y devuelve resultados temporales.',
    activeNodes: ['ram', 'cpu'],
    activePaths: ['ram-cpu'],
  },
  {
    step: 3,
    title: 'Paso 4: Renderizado Gráfico (CPU → GPU → Monitor)',
    desc: 'El CPU envía la geometría a la GPU por PCIe x16; la GPU renderiza cada cuadro y lo envía por HDMI/DisplayPort al monitor.',
    activeNodes: ['cpu', 'gpu', 'monitor'],
    activePaths: ['cpu-gpu', 'gpu-monitor'],
  },
];

export function AnatomyLab() {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [selectedId, setSelectedId] = useState<string>('cpu');

  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round(3800 / speed);
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % FLOW_STEPS.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed]);

  const currentFlow = FLOW_STEPS[stepIndex];
  const selected = COMPONENTS[selectedId];
  const isPathActive = (id: string) => currentFlow.activePaths.includes(id);
  const isNodeActive = (id: string) => currentFlow.activeNodes.includes(id);
  const packetDur = `${(1.8 / speed).toFixed(2)}s`;

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <div>
          <strong style={{ fontSize: '0.94rem' }}>Plano Técnico Interactivo: Hardware y Flujo de Señales</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Haz clic en cualquier pieza para inspeccionarla, cambia la velocidad o avanza paso a paso durante tu clase.
          </div>
        </div>
        <div className="lab-controls">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 2 : 0.5))}
            title="Cambiar velocidad de animación"
          >
            <Gauge size={14} /> {speed}x
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((prev) => (prev - 1 + FLOW_STEPS.length) % FLOW_STEPS.length);
            }}
          >
            <ChevronLeft size={15} /> Anterior
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIsPlaying((p) => !p)}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            {isPlaying ? 'Pausar' : 'Reproducir'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((prev) => (prev + 1) % FLOW_STEPS.length);
            }}
          >
            Siguiente <ChevronRight size={15} />
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            aria-label="Reiniciar pasos"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="lab-canvas">
        <svg viewBox="0 0 900 400" className="svg-interactive" role="img" aria-label="Plano técnico ilustrado de una PC">
          <defs>
            <linearGradient id="pcbGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f1b29" />
              <stop offset="100%" stopColor="#0b1320" />
            </linearGradient>
            <linearGradient id="ihsGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <filter id="glowSoft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Motherboard PCB */}
          <rect
            x="185"
            y="20"
            width="500"
            height="360"
            rx="16"
            fill="url(#pcbGrad)"
            stroke={isPathActive('psu-mobo') ? '#df7e3e' : '#334155'}
            strokeWidth={isPathActive('psu-mobo') ? '2.5' : '1.8'}
          />
          {/* PCB Mounting Holes */}
          {[
            [202, 36],
            [668, 36],
            [202, 364],
            [668, 364],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#090e17" stroke="#64748b" strokeWidth="1.5" />
          ))}

          {/* Decorative Copper Traces */}
          <path d="M 225 60 L 645 60" stroke="rgba(56,189,248,0.12)" strokeWidth="1" />
          <path d="M 225 210 L 645 210" stroke="rgba(56,189,248,0.12)" strokeWidth="1" />
          <text x="218" y="42" fill="#64748b" fontSize="11" fontWeight="700" fontFamily="monospace">
            PLACA MADRE ATX · PISTAS DE COBRE Y BUSES
          </text>

          {/* VRM Heatsink block near CPU */}
          <rect x="212" y="74" width="22" height="106" rx="4" fill="#1e293b" stroke="#475569" />
          <text x="223" y="130" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace" transform="rotate(-90 223 130)">
            VRM 12V
          </text>

          {/* Signal Paths + Glowing Animated Packets */}
          {/* 1. PSU -> Motherboard 24-pin */}
          <path
            id="path-psu"
            d="M 148 195 L 185 195 L 212 195"
            fill="none"
            stroke={isPathActive('psu-mobo') ? '#df7e3e' : '#334155'}
            strokeWidth={isPathActive('psu-mobo') ? '4.5' : '2.5'}
            className={`data-flow-line ${isPlaying && isPathActive('psu-mobo') ? 'running' : ''}`}
          />
          {isPlaying && isPathActive('psu-mobo') && (
            <circle r="5" fill="#fbbf24" filter="url(#glowSoft)">
              <animateMotion dur={packetDur} repeatCount="indefinite" path="M 148 195 L 185 195 L 212 195" />
            </circle>
          )}

          {/* 2. SSD -> RAM */}
          <path
            id="path-ssd-ram"
            d="M 358 228 L 435 228 L 435 140 L 478 140"
            fill="none"
            stroke={isPathActive('ssd-ram') ? '#2da96c' : '#334155'}
            strokeWidth={isPathActive('ssd-ram') ? '4' : '2.5'}
            className={`data-flow-line ${isPlaying && isPathActive('ssd-ram') ? 'running' : ''}`}
          />
          {isPlaying && isPathActive('ssd-ram') && (
            <circle r="5" fill="#34d399" filter="url(#glowSoft)">
              <animateMotion dur={packetDur} repeatCount="indefinite" path="M 358 228 L 435 228 L 435 140 L 478 140" />
            </circle>
          )}

          {/* 3. RAM <-> CPU */}
          <path
            id="path-ram-cpu"
            d="M 478 116 L 392 116"
            fill="none"
            stroke={isPathActive('ram-cpu') ? '#4f8bff' : '#334155'}
            strokeWidth={isPathActive('ram-cpu') ? '4.5' : '2.5'}
            className={`data-flow-line ${isPlaying && isPathActive('ram-cpu') ? 'running-fast' : ''}`}
          />
          {isPlaying && isPathActive('ram-cpu') && (
            <circle r="5" fill="#4f8bff" filter="url(#glowSoft)">
              <animateMotion dur={packetDur} repeatCount="indefinite" path="M 478 116 L 392 116" />
            </circle>
          )}

          {/* 4. CPU -> GPU (PCIe x16) */}
          <path
            id="path-cpu-gpu"
            d="M 322 182 L 322 265 L 440 265 L 440 282"
            fill="none"
            stroke={isPathActive('cpu-gpu') ? '#8c86e8' : '#334155'}
            strokeWidth={isPathActive('cpu-gpu') ? '4.5' : '2.5'}
            className={`data-flow-line ${isPlaying && isPathActive('cpu-gpu') ? 'running' : ''}`}
          />
          {isPlaying && isPathActive('cpu-gpu') && (
            <circle r="5" fill="#c4b5fd" filter="url(#glowSoft)">
              <animateMotion dur={packetDur} repeatCount="indefinite" path="M 322 182 L 322 265 L 440 265 L 440 282" />
            </circle>
          )}

          {/* 5. GPU -> Monitor */}
          <path
            id="path-gpu-mon"
            d="M 656 322 L 716 322 L 716 198 L 742 198"
            fill="none"
            stroke={isPathActive('gpu-monitor') ? '#f472b6' : '#334155'}
            strokeWidth={isPathActive('gpu-monitor') ? '4.5' : '2.5'}
            className={`data-flow-line ${isPlaying && isPathActive('gpu-monitor') ? 'running' : ''}`}
          />
          {isPlaying && isPathActive('gpu-monitor') && (
            <circle r="5" fill="#f9a8d4" filter="url(#glowSoft)">
              <animateMotion dur={packetDur} repeatCount="indefinite" path="M 656 322 L 716 322 L 716 198 L 742 198" />
            </circle>
          )}

          {/* PSU Block (Detailed Fan Grill) */}
          <g className="svg-node" onClick={() => setSelectedId('psu')}>
            <rect
              x="20"
              y="130"
              width="128"
              height="130"
              rx="12"
              fill={selectedId === 'psu' ? 'rgba(245,158,11,0.16)' : '#141c2c'}
              stroke={isNodeActive('psu') || selectedId === 'psu' ? '#df7e3e' : '#475569'}
              strokeWidth={isNodeActive('psu') ? '2.5' : '1.5'}
            />
            <circle cx="84" cy="184" r="34" fill="#090e17" stroke="#475569" strokeWidth="1.5" />
            <circle cx="84" cy="184" r="22" fill="none" stroke="#334155" strokeWidth="1" />
            <circle cx="84" cy="184" r="8" fill="#df7e3e" opacity="0.85" />
            <text x="84" y="148" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800" fontFamily="monospace">PSU 750W</text>
            <text x="84" y="242" textAnchor="middle" fill="#cbd5e1" fontSize="10">Fuente de Poder</text>
          </g>

          {/* CPU Socket + Metallic IHS */}
          <g className="svg-node" onClick={() => setSelectedId('cpu')}>
            <rect
              x="252"
              y="72"
              width="140"
              height="110"
              rx="12"
              fill={selectedId === 'cpu' ? 'rgba(167,139,250,0.2)' : '#161920'}
              stroke={isNodeActive('cpu') || selectedId === 'cpu' ? '#8c86e8' : '#475569'}
              strokeWidth={isNodeActive('cpu') ? '2.5' : '1.5'}
            />
            {/* Metallic heatspreader */}
            <rect x="278" y="84" width="88" height="62" rx="8" fill="url(#ihsGrad)" stroke="#cbd5e1" strokeWidth="1" />
            <text x="322" y="114" textAnchor="middle" fill="#090e17" fontSize="14" fontWeight="900" fontFamily="monospace">CPU</text>
            <text x="322" y="131" textAnchor="middle" fill="#13151a" fontSize="9" fontWeight="700" fontFamily="monospace">5.0 GHz</text>
            <text x="322" y="168" textAnchor="middle" fill="#c4b5fd" fontSize="10.5" fontWeight="700">Procesador (Socket)</text>
          </g>

          {/* RAM Dual Channel DIMM Sticks */}
          <g className="svg-node" onClick={() => setSelectedId('ram')}>
            <rect
              x="478"
              y="72"
              width="178"
              height="116"
              rx="12"
              fill={selectedId === 'ram' ? 'rgba(56,189,248,0.18)' : '#161920'}
              stroke={isNodeActive('ram') || selectedId === 'ram' ? '#4f8bff' : '#475569'}
              strokeWidth={isNodeActive('ram') ? '2.5' : '1.5'}
            />
            {/* Two DIMM sticks */}
            {[496, 540, 584, 620].map((xPos, i) => (
              <g key={xPos}>
                <rect
                  x={xPos}
                  y="84"
                  width="22"
                  height="74"
                  rx="3"
                  fill={i === 1 || i === 3 ? '#0ea5e9' : '#13151a'}
                  opacity={i === 1 || i === 3 ? 0.85 : 0.7}
                  stroke={i === 1 || i === 3 ? '#7dd3fc' : '#334155'}
                />
                {(i === 1 || i === 3) &&
                  [92, 108, 124, 140].map((chipY) => (
                    <rect key={chipY} x={xPos + 4} y={chipY} width="14" height="10" rx="1.5" fill="#090e17" />
                  ))}
              </g>
            ))}
            <text x="567" y="176" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">
              RAM DDR5 (Dual Channel)
            </text>
          </g>

          {/* M.2 NVMe SSD */}
          <g className="svg-node" onClick={() => setSelectedId('ssd')}>
            <rect
              x="212"
              y="206"
              width="146"
              height="54"
              rx="8"
              fill={selectedId === 'ssd' ? 'rgba(16,185,129,0.22)' : '#142622'}
              stroke={isNodeActive('ssd') || selectedId === 'ssd' ? '#2da96c' : '#334155'}
              strokeWidth={isNodeActive('ssd') ? '2.5' : '1.5'}
            />
            {/* NAND chips */}
            <rect x="224" y="216" width="24" height="22" rx="2" fill="#090e17" stroke="#2da96c" strokeWidth="0.9" />
            <rect x="254" y="216" width="24" height="22" rx="2" fill="#090e17" stroke="#2da96c" strokeWidth="0.9" />
            <rect x="284" y="216" width="24" height="22" rx="2" fill="#090e17" stroke="#2da96c" strokeWidth="0.9" />
            <circle cx="344" cy="233" r="4" fill="#94a3b8" />
            <text x="285" y="253" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="700" fontFamily="monospace">
              SSD M.2 NVMe
            </text>
          </g>

          {/* GPU Card with Dual Fans */}
          <g className="svg-node" onClick={() => setSelectedId('gpu')}>
            <rect
              x="408"
              y="282"
              width="248"
              height="80"
              rx="12"
              fill={selectedId === 'gpu' ? 'rgba(244,114,182,0.18)' : '#1a1628'}
              stroke={isNodeActive('gpu') || selectedId === 'gpu' ? '#f472b6' : '#475569'}
              strokeWidth={isNodeActive('gpu') ? '2.5' : '1.5'}
            />
            {/* Dual Fans */}
            {[462, 542].map((cx) => (
              <g key={cx} className={isPlaying ? 'gpu-fan-spin' : ''} style={{ transformOrigin: `${cx}px 322px` }}>
                <circle cx={cx} cy="322" r="24" fill="#090e17" stroke="#64748b" strokeWidth="1.5" />
                <line x1={cx - 18} y1="322" x2={cx + 18} y2="322" stroke="#f472b6" strokeWidth="2.5" opacity="0.7" />
                <line x1={cx} y1="304" x2={cx} y2="340" stroke="#f472b6" strokeWidth="2.5" opacity="0.7" />
                <circle cx={cx} cy="322" r="6" fill="#f472b6" />
              </g>
            ))}
            <text x="612" y="314" textAnchor="middle" fill="#f9a8d4" fontSize="13" fontWeight="800">GPU</text>
            <text x="612" y="330" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">PCIe x16</text>
            <text x="612" y="344" textAnchor="middle" fill="#94a3b8" fontSize="9">Gráficos</text>
          </g>

          {/* Monitor */}
          <g className="svg-node" onClick={() => setSelectedId('monitor')}>
            <rect
              x="742"
              y="134"
              width="136"
              height="118"
              rx="12"
              fill={selectedId === 'monitor' ? 'rgba(226,232,240,0.16)' : '#161920'}
              stroke={isNodeActive('monitor') || selectedId === 'monitor' ? '#e2e8f0' : '#475569'}
              strokeWidth={isNodeActive('monitor') ? '2.5' : '1.5'}
            />
            <rect x="754" y="146" width="112" height="72" rx="6" fill="#090e17" stroke="#334155" />
            <text x="810" y="178" textAnchor="middle" fill="#4f8bff" fontSize="12" fontWeight="700" fontFamily="monospace">
              {isNodeActive('monitor') ? '144 Hz OK' : 'DisplayPort'}
            </text>
            <text x="810" y="198" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="monospace">
              2560 × 1440
            </text>
            <text x="810" y="238" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700">Monitor</text>
          </g>
        </svg>
      </div>

      {/* Step Description + Selected Component Inspector */}
      <div className="lab-caption">
        <div style={{ flex: '1 1 320px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--accent-data)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            {currentFlow.title}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            {currentFlow.desc}
          </p>
        </div>

        <div
          style={{
            flex: '1 1 320px',
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'var(--bg-elevated)',
            border: `1px solid ${selected.color}55`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 8 }}>
            <strong style={{ color: selected.color, fontSize: '0.92rem' }}>Inspector: {selected.name}</strong>
            <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{selected.specs}</span>
          </div>
          <p style={{ margin: '0 0 6px', fontSize: '0.84rem', color: 'var(--text-primary)' }}>{selected.role}</p>
          <div style={{ fontSize: '0.8rem', color: 'var(--analogy-text)' }}>
            <strong>Analogía:</strong> {selected.analogy}
          </div>
        </div>
      </div>
    </div>
  );
}
