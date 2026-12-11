import { useEffect, useState } from 'react';
import { Cpu, Grid, Play, RotateCcw } from 'lucide-react';

type BusOp = 'read' | 'write';

export function BusesGpuLab() {
  const [busOp, setBusOp] = useState<BusOp>('read');
  const [raceRunning, setRaceRunning] = useState(false);
  const [cpuDone, setCpuDone] = useState(0);
  const [gpuDone, setGpuDone] = useState(0);

  const TOTAL_PIXELS = 32;

  useEffect(() => {
    if (!raceRunning) return;
    const timer = window.setInterval(() => {
      setCpuDone((prev) => Math.min(TOTAL_PIXELS, prev + 2));
      setGpuDone((prev) => Math.min(TOTAL_PIXELS, prev + 8));
    }, 260);
    return () => window.clearInterval(timer);
  }, [raceRunning]);

  useEffect(() => {
    if (cpuDone >= TOTAL_PIXELS && gpuDone >= TOTAL_PIXELS) {
      setRaceRunning(false);
    }
  }, [cpuDone, gpuDone]);

  const startRace = () => {
    setCpuDone(0);
    setGpuDone(0);
    setRaceRunning(true);
  };

  return (
    <div className="activity-stack">
      {/* Part 1: 3-Bus System */}
      <div className="lab-panel">
        <div className="lab-toolbar">
          <div>
            <strong style={{ fontSize: '0.92rem' }}>Diagrama 1: Los 3 Buses del Sistema (Dirección, Control y Datos)</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Cambia entre Lectura y Escritura para ver cómo se coordinan las 3 autopistas eléctricas.
            </div>
          </div>
          <div className="lab-controls">
            <button
              type="button"
              className={busOp === 'read' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setBusOp('read')}
            >
              Operación: LEER RAM
            </button>
            <button
              type="button"
              className={busOp === 'write' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setBusOp('write')}
            >
              Operación: ESCRIBIR RAM
            </button>
          </div>
        </div>

        <div className="lab-canvas">
          <svg viewBox="0 0 820 220" className="svg-interactive" role="img" aria-label="Diagrama animado de los tres buses del sistema">
            {/* CPU */}
            <rect x="30" y="34" width="160" height="152" rx="14" fill="#161920" stroke="#8c86e8" strokeWidth="2.5" />
            <text x="110" y="102" textAnchor="middle" fill="#c4b5fd" fontSize="18" fontWeight="800">CPU</text>
            <text x="110" y="126" textAnchor="middle" fill="#94a3b8" fontSize="11">Maestro del Bus</text>

            {/* RAM */}
            <rect x="630" y="34" width="160" height="152" rx="14" fill="#161920" stroke="#2da96c" strokeWidth="2.5" />
            <text x="710" y="102" textAnchor="middle" fill="#34d399" fontSize="18" fontWeight="800">RAM / E/S</text>
            <text x="710" y="126" textAnchor="middle" fill="#94a3b8" fontSize="11">Celda 0x7F2A</text>

            {/* Bus 1: Address (always CPU -> RAM) */}
            <path d="M 190 64 L 630 64" fill="none" stroke="#4f8bff" strokeWidth="4" className="data-flow-line running" />
            <text x="410" y="54" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700" fontFamily="monospace">
              BUS DE DIRECCIONES (→ 0x7F2A · Siempre sale del CPU)
            </text>

            {/* Bus 2: Control */}
            <path d="M 190 112 L 630 112" fill="none" stroke="#df7e3e" strokeWidth="4" className="data-flow-line running" />
            <text x="410" y="102" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700" fontFamily="monospace">
              BUS DE CONTROL (→ Señal: {busOp === 'read' ? 'MEM_READ = 1' : 'MEM_WRITE = 1'})
            </text>

            {/* Bus 3: Data (bidirectional) */}
            <path
              d={busOp === 'read' ? 'M 630 160 L 190 160' : 'M 190 160 L 630 160'}
              fill="none"
              stroke="#2da96c"
              strokeWidth="4.5"
              className="data-flow-line running-fast"
            />
            <text x="410" y="182" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700" fontFamily="monospace">
              BUS DE DATOS ({busOp === 'read' ? '← Dato 01001010 viaja de RAM a CPU' : '→ Dato 11010011 viaja de CPU a RAM'})
            </text>
          </svg>
        </div>
      </div>

      {/* Part 2: CPU vs GPU Parallelism Race */}
      <div className="lab-panel">
        <div className="lab-toolbar">
          <div>
            <strong style={{ fontSize: '0.92rem' }}>Demostración 2: CPU (Secuencial) vs GPU (Paralelo)</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Observa cómo ambos procesan 32 bloques de píxeles: la CPU procesa pocos a la vez; la GPU procesa muchos en paralelo.
            </div>
          </div>
          <div className="lab-controls">
            <button type="button" className="btn-primary" onClick={startRace}>
              <Play size={14} /> Iniciar Render (32 bloques)
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setRaceRunning(false);
                setCpuDone(0);
                setGpuDone(0);
              }}
            >
              <RotateCcw size={14} /> Reiniciar
            </button>
          </div>
        </div>

        <div className="lab-canvas">
          <div className="theory-grid">
            <div className="concept-card">
              <h4 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#c4b5fd' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Cpu size={16} /> CPU (4 Núcleos rápidos)
                </span>
                <span className="mono">{cpuDone}/{TOTAL_PIXELS}</span>
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 5, marginTop: 10 }}>
                {Array.from({ length: TOTAL_PIXELS }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 22,
                      borderRadius: 4,
                      background: i < cpuDone ? '#8c86e8' : '#13151a',
                      border: '1px solid rgba(167,139,250,0.35)',
                      transition: 'background-color 0.2s',
                    }}
                  />
                ))}
              </div>
              <p style={{ marginTop: 10, marginBottom: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Excelente para decisiones complejas paso a paso (SO, lógica de juego, navegador).
              </p>
            </div>

            <div className="concept-card">
              <h4 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#34d399' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Grid size={16} /> GPU (Miles de núcleos paralelos)
                </span>
                <span className="mono">{gpuDone}/{TOTAL_PIXELS}</span>
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 5, marginTop: 10 }}>
                {Array.from({ length: TOTAL_PIXELS }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 22,
                      borderRadius: 4,
                      background: i < gpuDone ? '#2da96c' : '#13151a',
                      border: '1px solid rgba(16,185,129,0.35)',
                      transition: 'background-color 0.2s',
                    }}
                  />
                ))}
              </div>
              <p style={{ marginTop: 10, marginBottom: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Termina 4× más rápido esta tarea masiva de píxeles porque calcula filas completas a la vez.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
