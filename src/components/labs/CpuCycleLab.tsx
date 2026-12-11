import { useEffect, useState } from 'react';
import { Activity, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface CpuStateStep {
  phase: 'FETCH' | 'DECODE' | 'EXECUTE' | 'WRITEBACK';
  instructionLabel: string;
  pc: string;
  ir: string;
  r1: string;
  aluOp: string;
  ram04: string;
  activeBlock: 'RAM' | 'CU' | 'ALU' | 'REG';
  activeBus: 'ram-cu' | 'cu-alu' | 'alu-reg' | 'reg-ram';
  narration: string;
}

const CPU_TRACE: CpuStateStep[] = [
  {
    phase: 'FETCH',
    instructionLabel: 'Instrucción 1: LOAD R1, 5',
    pc: '0x00',
    ir: 'LOAD R1, 5',
    r1: '0',
    aluOp: 'En espera',
    ram04: '0',
    activeBlock: 'RAM',
    activeBus: 'ram-cu',
    narration: 'FETCH: El Program Counter (PC = 0x00) pide a la RAM la primera instrucción y la trae al Registro de Instrucción (IR).',
  },
  {
    phase: 'DECODE',
    instructionLabel: 'Instrucción 1: LOAD R1, 5',
    pc: '0x01',
    ir: 'LOAD R1, 5',
    r1: '0',
    aluOp: 'Preparar carga',
    ram04: '0',
    activeBlock: 'CU',
    activeBus: 'cu-alu',
    narration: 'DECODE: La Unidad de Control traduce "LOAD R1, 5" (guardar 5 en R1) e incrementa PC a 0x01.',
  },
  {
    phase: 'EXECUTE',
    instructionLabel: 'Instrucción 1: LOAD R1, 5',
    pc: '0x01',
    ir: 'LOAD R1, 5',
    r1: '5',
    aluOp: 'Transferir → 5',
    ram04: '0',
    activeBlock: 'REG',
    activeBus: 'alu-reg',
    narration: 'EXECUTE / WRITEBACK: El valor 5 queda almacenado dentro del registro rápido R1 del CPU.',
  },
  {
    phase: 'FETCH',
    instructionLabel: 'Instrucción 2: ADD R1, 3',
    pc: '0x01',
    ir: 'ADD R1, 3',
    r1: '5',
    aluOp: 'En espera',
    ram04: '0',
    activeBlock: 'RAM',
    activeBus: 'ram-cu',
    narration: 'FETCH: Usando PC = 0x01, el CPU trae la segunda instrucción desde la RAM: "ADD R1, 3".',
  },
  {
    phase: 'DECODE',
    instructionLabel: 'Instrucción 2: ADD R1, 3',
    pc: '0x02',
    ir: 'ADD R1, 3',
    r1: '5',
    aluOp: 'Orden: SUMAR',
    ram04: '0',
    activeBlock: 'CU',
    activeBus: 'cu-alu',
    narration: 'DECODE: La Unidad de Control activa el circuito sumador de la ALU e incrementa PC a 0x02.',
  },
  {
    phase: 'EXECUTE',
    instructionLabel: 'Instrucción 2: ADD R1, 3',
    pc: '0x02',
    ir: 'ADD R1, 3',
    r1: '5',
    aluOp: '5 + 3 = 8',
    ram04: '0',
    activeBlock: 'ALU',
    activeBus: 'cu-alu',
    narration: 'EXECUTE: La ALU toma R1 (5) y el número 3, sumándolos con puertas lógicas para obtener 8.',
  },
  {
    phase: 'WRITEBACK',
    instructionLabel: 'Instrucción 2: ADD R1, 3',
    pc: '0x02',
    ir: 'ADD R1, 3',
    r1: '8',
    aluOp: 'Resultado = 8',
    ram04: '0',
    activeBlock: 'REG',
    activeBus: 'alu-reg',
    narration: 'WRITEBACK: El resultado 8 se guarda de vuelta en el registro R1.',
  },
  {
    phase: 'WRITEBACK',
    instructionLabel: 'Instrucción 3: STORE R1, [0x04]',
    pc: '0x03',
    ir: 'STORE R1, [0x04]',
    r1: '8',
    aluOp: 'Escribir RAM',
    ram04: '8',
    activeBlock: 'RAM',
    activeBus: 'reg-ram',
    narration: 'STORE: Finalmente el CPU envía el valor de R1 (8) a la celda 0x04 de la memoria RAM. ¡Programa completado!',
  },
];

const PHASE_COLORS: Record<CpuStateStep['phase'], string> = {
  FETCH: '#4f8bff',
  DECODE: '#df7e3e',
  EXECUTE: '#8c86e8',
  WRITEBACK: '#2da96c',
};

const BUS_PATHS: Record<CpuStateStep['activeBus'], { d: string; color: string }> = {
  'ram-cu': { d: 'M 234 115 L 336 115', color: '#4f8bff' },
  'cu-alu': { d: 'M 546 115 L 606 115', color: '#df7e3e' },
  'alu-reg': { d: 'M 710 175 L 710 205', color: '#8c86e8' },
  'reg-ram': { d: 'M 606 250 L 234 250', color: '#2da96c' },
};

export function CpuCycleLab() {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % CPU_TRACE.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const st = CPU_TRACE[stepIdx];
  const phaseColor = PHASE_COLORS[st.phase];
  const activeBusMeta = BUS_PATHS[st.activeBus];

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <div>
          <strong style={{ fontSize: '0.92rem' }}>Simulador del Ciclo Fetch → Decode → Execute → Writeback</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Programa en ejecución: <span className="mono">LOAD R1, 5 → ADD R1, 3 → STORE R1, [0x04]</span>
          </div>
        </div>
        <div className="lab-controls">
          <span className="badge" style={{ color: 'var(--accent-power)' }}>
            <Activity size={13} /> Reloj: Ciclo #{stepIdx + 1}
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={stepIdx === 0}
          >
            <ChevronLeft size={15} /> Anterior
          </button>
          <button type="button" className="btn-primary" onClick={() => setIsPlaying((p) => !p)}>
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            {isPlaying ? 'Pausar Reloj' : 'Auto Reloj'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((i) => (i + 1) % CPU_TRACE.length);
            }}
          >
            Siguiente <ChevronRight size={15} />
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reiniciar simulador"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* 4-Phase Pipeline Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, padding: '10px 18px', background: 'rgba(15,23,42,0.7)', borderBottom: '1px solid var(--border-subtle)' }}>
        {(['FETCH', 'DECODE', 'EXECUTE', 'WRITEBACK'] as const).map((ph, i) => {
          const isCurr = st.phase === ph;
          const col = PHASE_COLORS[ph];
          return (
            <div
              key={ph}
              className="mono"
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                textAlign: 'center',
                fontSize: '0.76rem',
                fontWeight: 700,
                background: isCurr ? `${col}26` : '#111827',
                border: `1.5px solid ${isCurr ? col : '#334155'}`,
                color: isCurr ? col : '#64748b',
              }}
            >
              {i + 1}. {ph}
            </div>
          );
        })}
      </div>

      <div className="lab-canvas">
        <svg viewBox="0 0 860 330" className="svg-interactive" role="img" aria-label="Simulador animado interno del procesador CPU">
          {/* RAM Box on Left */}
          <rect
            x="24"
            y="30"
            width="210"
            height="270"
            rx="14"
            fill="#111827"
            stroke={st.activeBlock === 'RAM' ? '#2da96c' : '#334155'}
            strokeWidth={st.activeBlock === 'RAM' ? '2.5' : '1.5'}
          />
          <text x="42" y="58" fill="#34d399" fontSize="13" fontWeight="700" fontFamily="monospace">MEMORIA RAM</text>

          {[
            { addr: '0x00', val: 'LOAD R1, 5' },
            { addr: '0x01', val: 'ADD R1, 3' },
            { addr: '0x02', val: 'STORE R1,[0x04]' },
            { addr: '0x04', val: `DATO: ${st.ram04}` },
          ].map((row, idx) => {
            const isHighlighted =
              (st.pc === row.addr && st.phase === 'FETCH') ||
              (row.addr === '0x04' && st.activeBus === 'reg-ram');
            return (
              <g key={row.addr}>
                <rect
                  x="38"
                  y={76 + idx * 52}
                  width="182"
                  height="40"
                  rx="8"
                  fill={isHighlighted ? 'rgba(16,185,129,0.2)' : '#161920'}
                  stroke={isHighlighted ? '#2da96c' : '#334155'}
                />
                <text x="48" y={100 + idx * 52} fill="#94a3b8" fontSize="11" fontFamily="monospace">{row.addr}</text>
                <text x="90" y={100 + idx * 52} fill="#f1f5f9" fontSize="11" fontWeight="700" fontFamily="monospace">{row.val}</text>
              </g>
            );
          })}

          {/* CPU Outer Box */}
          <rect
            x="310"
            y="24"
            width="526"
            height="282"
            rx="16"
            fill="rgba(17,24,39,0.92)"
            stroke={phaseColor}
            strokeWidth="2"
          />
          <text x="332" y="50" fill={phaseColor} fontSize="13" fontWeight="700" fontFamily="monospace">
            CPU (PROCESADOR) · FASE ACTUAL: {st.phase}
          </text>

          {/* Animated Buses */}
          {(Object.keys(BUS_PATHS) as CpuStateStep['activeBus'][]).map((busId) => {
            const isActive = st.activeBus === busId;
            return (
              <path
                key={busId}
                d={BUS_PATHS[busId].d}
                fill="none"
                stroke={isActive ? BUS_PATHS[busId].color : '#334155'}
                strokeWidth={isActive ? '4.5' : '2.5'}
                className={`data-flow-line ${isActive ? 'running-fast' : ''}`}
              />
            );
          })}

          {/* Glowing moving packet on active bus */}
          <circle r="5.5" fill={activeBusMeta.color}>
            <animateMotion dur="1.1s" repeatCount="indefinite" path={activeBusMeta.d} />
          </circle>

          {/* Control Unit (CU) */}
          <rect
            x="336"
            y="72"
            width="210"
            height="112"
            rx="12"
            fill={st.activeBlock === 'CU' ? 'rgba(245,158,11,0.18)' : '#161920'}
            stroke={st.activeBlock === 'CU' ? '#df7e3e' : '#475569'}
            strokeWidth={st.activeBlock === 'CU' ? '2.5' : '1.5'}
          />
          <text x="352" y="96" fill="#fbbf24" fontSize="12" fontWeight="700">UNIDAD DE CONTROL (CU)</text>
          <text x="352" y="122" fill="#94a3b8" fontSize="11" fontFamily="monospace">PC: {st.pc}</text>
          <text x="352" y="146" fill="#f1f5f9" fontSize="11" fontFamily="monospace">IR: {st.ir}</text>
          <text x="352" y="168" fill="#64748b" fontSize="10">Decodifica y coordina el reloj</text>

          {/* ALU */}
          <rect
            x="606"
            y="72"
            width="206"
            height="103"
            rx="12"
            fill={st.activeBlock === 'ALU' ? 'rgba(167,139,250,0.22)' : '#161920'}
            stroke={st.activeBlock === 'ALU' ? '#8c86e8' : '#475569'}
            strokeWidth={st.activeBlock === 'ALU' ? '2.5' : '1.5'}
          />
          <text x="624" y="98" fill="#c4b5fd" fontSize="12" fontWeight="700">ALU (Cálculo y Lógica)</text>
          <text x="624" y="132" fill="#f1f5f9" fontSize="15" fontWeight="800" fontFamily="monospace">{st.aluOp}</text>
          <text x="624" y="156" fill="#94a3b8" fontSize="10">Sumas · Restas · Comparaciones</text>

          {/* Registers */}
          <rect
            x="606"
            y="205"
            width="206"
            height="82"
            rx="12"
            fill={st.activeBlock === 'REG' ? 'rgba(56,189,248,0.22)' : '#161920'}
            stroke={st.activeBlock === 'REG' ? '#4f8bff' : '#475569'}
            strokeWidth={st.activeBlock === 'REG' ? '2.5' : '1.5'}
          />
          <text x="624" y="230" fill="#7dd3fc" fontSize="12" fontWeight="700">REGISTROS INTERNOS</text>
          <text x="624" y="260" fill="#f1f5f9" fontSize="16" fontWeight="800" fontFamily="monospace">R1 = {st.r1}</text>
        </svg>
      </div>

      <div className="lab-caption">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <span className="badge" style={{ color: phaseColor, borderColor: `${phaseColor}66` }}>
              Paso {stepIdx + 1} / {CPU_TRACE.length} · {st.phase}
            </span>
            <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {st.instructionLabel}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>{st.narration}</p>
        </div>
      </div>
    </div>
  );
}
