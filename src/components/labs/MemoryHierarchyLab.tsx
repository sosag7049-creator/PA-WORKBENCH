import { useEffect, useState } from 'react';
import { HardDrive, Play, RotateCcw, Zap } from 'lucide-react';

interface MemoryTier {
  id: 'reg' | 'l1' | 'ram' | 'ssd';
  name: string;
  size: string;
  latencyNs: number;
  humanScale: string;
  volatile: boolean;
  color: string;
  desc: string;
}

const TIERS: MemoryTier[] = [
  {
    id: 'reg',
    name: 'Registros del CPU',
    size: '~1 KB',
    latencyNs: 0.3,
    humanScale: '1 segundo (en tu mano)',
    volatile: true,
    color: '#8c86e8',
    desc: 'Dentro del núcleo del CPU. Guarda los operandos del ciclo actual.',
  },
  {
    id: 'l1',
    name: 'Caché L1 / L2 / L3',
    size: '64 KB – 64 MB',
    latencyNs: 4,
    humanScale: '13 segundos (sobre tu escritorio)',
    volatile: true,
    color: '#4f8bff',
    desc: 'Memoria SRAM ultra rápida junto al CPU que guarda los datos más repetidos.',
  },
  {
    id: 'ram',
    name: 'Memoria RAM (DDR5)',
    size: '16 GB – 64 GB',
    latencyNs: 65,
    humanScale: '3.5 minutos (librero del cuarto)',
    volatile: true,
    color: '#2da96c',
    desc: 'Aloja el sistema operativo y programas abiertos actualmente.',
  },
  {
    id: 'ssd',
    name: 'Almacenamiento SSD NVMe',
    size: '500 GB – 4 TB',
    latencyNs: 50000,
    humanScale: '2 días (bodega en otra ciudad)',
    volatile: false,
    color: '#df7e3e',
    desc: 'Memoria flash permanente (no volátil) donde viven tus archivos y juegos.',
  },
];

type LookupScenario = 'l1' | 'ram' | 'ssd';

interface MemoryHierarchyLabProps {
  section?: 'ram' | 'storage' | 'all';
}

export function MemoryHierarchyLab({ section = 'all' }: MemoryHierarchyLabProps) {
  const [selectedTier, setSelectedTier] = useState<MemoryTier>(TIERS[1]);
  const [scenario, setScenario] = useState<LookupScenario>('l1');
  const [dualChannel, setDualChannel] = useState<boolean>(true);

  const [benchRunning, setBenchRunning] = useState(false);
  const [hddPct, setHddPct] = useState(0);
  const [sataPct, setSataPct] = useState(0);
  const [nvmePct, setNvmePct] = useState(0);

  const showRam = section === 'all' || section === 'ram';
  const showStorage = section === 'all' || section === 'storage';

  useEffect(() => {
    if (!benchRunning) return;
    const timer = window.setInterval(() => {
      setNvmePct((p) => Math.min(100, p + 18));
      setSataPct((p) => Math.min(100, p + 5.5));
      setHddPct((p) => Math.min(100, p + 1.6));
    }, 120);
    return () => window.clearInterval(timer);
  }, [benchRunning]);

  useEffect(() => {
    if (hddPct >= 100 && sataPct >= 100 && nvmePct >= 100) {
      setBenchRunning(false);
    }
  }, [hddPct, sataPct, nvmePct]);

  const startBench = () => {
    setHddPct(0);
    setSataPct(0);
    setNvmePct(0);
    setBenchRunning(true);
  };

  const activeDepth = scenario === 'l1' ? 1 : scenario === 'ram' ? 2 : 3;

  return (
    <div className="activity-stack">
      {/* Part 1: Memory Pyramid & Dual-Channel Simulator (Clase 7) */}
      {showRam && (
        <>
          <div className="lab-panel">
            <div className="lab-toolbar">
              <div>
                <strong style={{ fontSize: '0.9rem' }}>Pirámide de Memoria y Cache Hit vs Miss</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Simula dónde encuentra el CPU un dato y observa el costo real en nanosegundos.
                </div>
              </div>
              <div className="lab-controls">
                <button
                  type="button"
                  className={scenario === 'l1' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => {
                    setScenario('l1');
                    setSelectedTier(TIERS[1]);
                  }}
                >
                  <Zap size={14} /> Cache Hit (4 ns)
                </button>
                <button
                  type="button"
                  className={scenario === 'ram' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => {
                    setScenario('ram');
                    setSelectedTier(TIERS[2]);
                  }}
                >
                  Miss → RAM (65 ns)
                </button>
                <button
                  type="button"
                  className={scenario === 'ssd' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => {
                    setScenario('ssd');
                    setSelectedTier(TIERS[3]);
                  }}
                >
                  Miss Total → SSD
                </button>
              </div>
            </div>

            <div className="lab-canvas">
              <svg viewBox="0 0 840 310" className="svg-interactive" role="img" aria-label="Pirámide interactiva de jerarquía de memoria">
                <text x="26" y="46" fill="#4f8bff" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">▲ MÁS RÁPIDA</text>
                <text x="26" y="64" fill="#a1a7b3" fontSize="10">Menor capacidad</text>
                <text x="26" y="80" fill="#a1a7b3" fontSize="10">Mayor costo/GB</text>

                <text x="26" y="254" fill="#df7e3e" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">▼ MÁS CAPACIDAD</text>
                <text x="26" y="272" fill="#a1a7b3" fontSize="10">Más lenta (ns)</text>
                <text x="26" y="288" fill="#a1a7b3" fontSize="10">Menor costo/GB</text>

                {TIERS.map((tier, idx) => {
                  const width = 180 + idx * 110;
                  const x = 420 - width / 2;
                  const y = 26 + idx * 68;
                  const isSelected = selectedTier.id === tier.id;
                  const isTraversed = idx <= activeDepth;

                  return (
                    <g key={tier.id} className="svg-node" onClick={() => setSelectedTier(tier)}>
                      <rect
                        x={x}
                        y={y}
                        width={width}
                        height="54"
                        rx="7"
                        fill={isSelected ? `${tier.color}28` : '#13151a'}
                        stroke={isTraversed ? tier.color : '#2e3340'}
                        strokeWidth={isSelected || isTraversed ? '2.2' : '1.4'}
                      />
                      <text x="420" y={y + 24} textAnchor="middle" fill="#f2f3f5" fontSize="13" fontWeight="600">
                        {tier.name}
                      </text>
                      <text x="420" y={y + 42} textAnchor="middle" fill="#b8bec9" fontSize="11" fontFamily="var(--font-mono)">
                        {tier.size} · ~{tier.latencyNs} ns · {tier.volatile ? 'Volátil' : 'No volátil'}
                      </text>
                    </g>
                  );
                })}

                <path
                  d={`M 730 50 L 730 ${50 + activeDepth * 68}`}
                  fill="none"
                  stroke={scenario === 'l1' ? '#4f8bff' : scenario === 'ram' ? '#2da96c' : '#df7e3e'}
                  strokeWidth="3.5"
                  className="data-flow-line running"
                />
                <circle
                  cx="730"
                  cy={50 + activeDepth * 68}
                  r="7"
                  fill={scenario === 'l1' ? '#4f8bff' : scenario === 'ram' ? '#2da96c' : '#df7e3e'}
                />
                <text x="746" y={54 + activeDepth * 68} fill="#f2f3f5" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">
                  {scenario === 'l1' ? 'HIT' : scenario === 'ram' ? 'RAM' : 'SSD'}
                </text>
              </svg>
            </div>

            <div className="lab-caption">
              <div style={{ flex: '1 1 320px' }}>
                <strong style={{ color: selectedTier.color, fontSize: '0.92rem' }}>{selectedTier.name}</strong>
                <p style={{ margin: '4px 0', fontSize: '0.85rem' }}>{selectedTier.desc}</p>
                <div style={{ fontSize: '0.81rem', color: 'var(--analogy-text)' }}>
                  <strong>Escala humana:</strong> {selectedTier.humanScale}
                </div>
              </div>
              <div style={{ flex: '1 1 260px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {scenario === 'l1' &&
                  'Cache Hit: el CPU encontró el dato al instante en L1/L2 (~4 ns). Máximo rendimiento sin esperas.'}
                {scenario === 'ram' &&
                  'Cache Miss: el dato no estaba en caché. El CPU esperó ~65 ns para traerlo desde la RAM.'}
                {scenario === 'ssd' &&
                  'Miss Total (Page Fault): el dato solo estaba en el SSD (~50,000 ns), más de 12,000× más lento que L1.'}
              </div>
            </div>
          </div>

          {section === 'ram' && (
            <div className="lab-panel">
              <div className="lab-toolbar">
                <div>
                  <strong style={{ fontSize: '0.9rem' }}>Single Channel vs Dual Channel (Ranuras A2 + B2)</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Compara instalar 1 módulo de 16 GB contra 2 módulos de 8 GB en ranuras alternadas.
                  </div>
                </div>
                <div className="lab-controls">
                  <button
                    type="button"
                    className={!dualChannel ? 'btn-primary' : 'btn-secondary'}
                    onClick={() => setDualChannel(false)}
                  >
                    1×16 GB (Single)
                  </button>
                  <button
                    type="button"
                    className={dualChannel ? 'btn-primary' : 'btn-secondary'}
                    onClick={() => setDualChannel(true)}
                  >
                    2×8 GB (Dual Channel)
                  </button>
                </div>
              </div>

              <div className="lab-canvas" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, alignItems: 'center' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {['A1', 'A2', 'B1', 'B2'].map((slot) => {
                    const filled = dualChannel ? slot === 'A2' || slot === 'B2' : slot === 'A2';
                    return (
                      <div
                        key={slot}
                        style={{
                          padding: '16px 8px',
                          borderRadius: 6,
                          border: `1.5px solid ${filled ? '#2da96c' : '#2d3340'}`,
                          background: filled ? 'rgba(45,169,108,0.16)' : '#13151a',
                          textAlign: 'center',
                        }}
                      >
                        <div className="mono" style={{ fontSize: '0.76rem', fontWeight: 700, color: filled ? '#2da96c' : '#767d8a' }}>
                          {slot}
                        </div>
                        <div className="mono" style={{ fontSize: '0.68rem', color: '#a1a7b3', marginTop: 6 }}>
                          {filled ? (dualChannel ? '8 GB' : '16 GB') : 'Vacía'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="mono" style={{ fontSize: '0.72rem', color: '#a1a7b3' }}>
                    ANCHO DE BANDA EFECTIVO (DDR5-5600)
                  </div>
                  <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: dualChannel ? '#2da96c' : '#df7e3e' }}>
                    {dualChannel ? '~89.6 GB/s (128-bit)' : '~44.8 GB/s (64-bit)'}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#a1a7b3' }}>
                    {dualChannel
                      ? 'Dos carriles independientes en paralelo: el controlador de memoria duplica el flujo hacia el CPU.'
                      : 'Un solo carril de 64 bits: misma capacidad total (16 GB), pero mitad de ancho de banda.'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Part 2: Real Storage Comparator (Clase 8: HDD vs SATA vs NVMe) */}
      {showStorage && (
        <div className="lab-panel">
          <div className="lab-toolbar">
            <div>
              <strong style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                <HardDrive size={15} color="var(--accent-mem)" /> Benchmark de Carga (10 GB): HDD vs SSD SATA vs SSD M.2 NVMe
              </strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Simula transferir 10 GB continuos para medir la diferencia real entre almacenamiento mecánico y PCIe 4.0.
              </div>
            </div>
            <div className="lab-controls">
              <button type="button" className="btn-primary" onClick={startBench}>
                <Play size={14} /> Simular 10 GB
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setBenchRunning(false);
                  setHddPct(0);
                  setSataPct(0);
                  setNvmePct(0);
                }}
              >
                <RotateCcw size={14} /> Reiniciar
              </button>
            </div>
          </div>

          <div className="lab-canvas" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { name: 'SSD M.2 NVMe (PCIe 4.0 x4)', speed: '~7,000 MB/s · Arranque ~9 s', pct: nvmePct, color: '#2da96c' },
              { name: 'SSD SATA 2.5" (Cable SATA III)', speed: '~550 MB/s · Arranque ~18 s', pct: sataPct, color: '#4f8bff' },
              { name: 'Disco Duro Mecánico (HDD 7200 RPM)', speed: '~150 MB/s · Arranque ~85 s', pct: hddPct, color: '#df7e3e' },
            ].map((drive) => (
              <div key={drive.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', marginBottom: 6, gap: 10, flexWrap: 'wrap' }}>
                  <strong>{drive.name}</strong>
                  <span className="mono" style={{ color: drive.color }}>
                    {drive.speed} · {Math.round(drive.pct)}%
                  </span>
                </div>
                <div className="progress-track" style={{ height: 10 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${drive.pct}%`,
                      background: drive.color,
                      borderRadius: 2,
                      transition: 'width 0.12s linear',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="lab-caption">
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', maxWidth: '68ch' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Clave técnica:</strong> el SSD M.2 NVMe elimina el cuello de botella del cable SATA conectándose directo a 4 carriles PCIe del procesador, logrando hasta 45× más velocidad secuencial que un HDD.
            </div>
            <span className="stage-pill">No volátil (Flash NAND)</span>
          </div>
        </div>
      )}
    </div>
  );
}
