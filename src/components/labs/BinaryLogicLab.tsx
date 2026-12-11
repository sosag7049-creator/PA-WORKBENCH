import { useState } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';

type GateType = 'AND' | 'OR' | 'XOR' | 'NOT';

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
const TARGET_CHALLENGES = [13, 42, 65, 99, 170];

function evaluateGate(gate: GateType, a: number, b: number): number {
  switch (gate) {
    case 'AND':
      return a && b ? 1 : 0;
    case 'OR':
      return a || b ? 1 : 0;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'NOT':
      return a ? 0 : 1;
  }
}

function renderGateSymbol(gate: GateType) {
  switch (gate) {
    case 'AND':
      return (
        <path
          d="M 295 62 L 352 62 A 48 48 0 0 1 352 158 L 295 158 Z"
          fill="#151820"
          stroke="#8c86e8"
          strokeWidth="2.6"
        />
      );
    case 'OR':
      return (
        <path
          d="M 288 62 Q 318 110 288 158 L 336 158 Q 388 156 410 110 Q 388 64 336 62 Z"
          fill="#151820"
          stroke="#8c86e8"
          strokeWidth="2.6"
        />
      );
    case 'XOR':
      return (
        <g>
          <path
            d="M 276 62 Q 306 110 276 158"
            fill="none"
            stroke="#8c86e8"
            strokeWidth="2.6"
          />
          <path
            d="M 290 62 Q 320 110 290 158 L 338 158 Q 390 156 412 110 Q 390 64 338 62 Z"
            fill="#151820"
            stroke="#8c86e8"
            strokeWidth="2.6"
          />
        </g>
      );
    case 'NOT':
      return (
        <g>
          <polygon
            points="298,64 298,156 392,110"
            fill="#151820"
            stroke="#8c86e8"
            strokeWidth="2.6"
          />
          <circle cx="402" cy="110" r="10" fill="#151820" stroke="#8c86e8" strokeWidth="2.6" />
        </g>
      );
  }
}

interface BinaryLogicLabProps {
  section?: 'binary' | 'gates' | 'all';
}

export function BinaryLogicLab({ section = 'all' }: BinaryLogicLabProps) {
  const [bits, setBits] = useState<number[]>([0, 1, 0, 0, 0, 0, 0, 1]); // 65 = 'A'
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [rgbR, setRgbR] = useState(79);
  const [rgbG, setRgbG] = useState(139);
  const [rgbB, setRgbB] = useState(255);
  const [gate, setGate] = useState<GateType>('AND');
  const [inA, setInA] = useState<number>(1);
  const [inB, setInB] = useState<number>(0);

  const showBinary = section === 'all' || section === 'binary';
  const showGates = section === 'all' || section === 'gates';

  const decimalValue = bits.reduce((acc, bit, idx) => acc + bit * BIT_WEIGHTS[idx], 0);
  const hexValue = '0x' + decimalValue.toString(16).toUpperCase().padStart(2, '0');
  const asciiChar =
    decimalValue >= 32 && decimalValue <= 126
      ? `"${String.fromCharCode(decimalValue)}"`
      : 'Control / No imprimible';

  const target = TARGET_CHALLENGES[challengeIdx];
  const challengeSolved = decimalValue === target;
  const gateOut = evaluateGate(gate, inA, inB);

  const truthRows =
    gate === 'NOT'
      ? [
          { a: 0, b: null, out: evaluateGate('NOT', 0, 0) },
          { a: 1, b: null, out: evaluateGate('NOT', 1, 0) },
        ]
      : [
          { a: 0, b: 0, out: evaluateGate(gate, 0, 0) },
          { a: 0, b: 1, out: evaluateGate(gate, 0, 1) },
          { a: 1, b: 0, out: evaluateGate(gate, 1, 0) },
          { a: 1, b: 1, out: evaluateGate(gate, 1, 1) },
        ];

  const toggleBit = (index: number) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b ? 0 : 1) : b)));
  };

  return (
    <div className="activity-stack">
      {/* Part 1: 8-bit Binary Playground + 24-bit RGB Pixel Lab */}
      {showBinary && (
        <>
          <div className="lab-panel">
            <div className="lab-toolbar">
              <div>
                <strong style={{ fontSize: '0.9rem' }}>Interruptores de 1 Byte (8 bits)</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Enciende (1 = 3.3 V) o apaga (0 = 0 V) cada bit para ver cómo el voltaje forma números, hexadecimal y texto ASCII.
                </div>
              </div>
              <div className="lab-controls">
                <button type="button" className="btn-secondary" onClick={() => setBits([0, 0, 0, 0, 0, 0, 0, 0])}>
                  Poner a 0
                </button>
                <button type="button" className="btn-secondary" onClick={() => setBits([0, 1, 0, 0, 0, 0, 0, 1])}>
                  Letra "A" (65)
                </button>
              </div>
            </div>

            <div className="lab-canvas">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
                  gap: '8px',
                  marginBottom: '16px',
                }}
              >
                {bits.map((bit, idx) => (
                  <button
                    key={BIT_WEIGHTS[idx]}
                    type="button"
                    onClick={() => toggleBit(idx)}
                    style={{
                      padding: '12px 6px',
                      borderRadius: '7px',
                      border: `1px solid ${bit ? 'var(--accent-data)' : 'var(--border-strong)'}`,
                      background: bit
                        ? 'color-mix(in oklab, var(--accent-data) 12%, var(--bg-surface))'
                        : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {BIT_WEIGHTS[idx]}
                    </span>
                    <span
                      className="mono"
                      style={{
                        fontSize: '1.42rem',
                        fontWeight: 700,
                        color: bit ? 'var(--accent-data)' : 'var(--text-muted)',
                      }}
                    >
                      {bit}
                    </span>
                    <span className="mono" style={{ fontSize: '0.74rem', color: bit ? 'var(--accent-data)' : 'var(--text-secondary)' }}>
                      {bit ? '3.3 V' : '0 V'}
                    </span>
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '10px',
                }}
              >
                <div className="concept-card" style={{ padding: '12px' }}>
                  <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>DECIMAL (BASE 10)</div>
                  <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--accent-data)' }}>
                    {decimalValue}
                  </div>
                </div>
                <div className="concept-card" style={{ padding: '12px' }}>
                  <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>HEXADECIMAL (BASE 16)</div>
                  <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--accent-cpu)' }}>
                    {hexValue}
                  </div>
                </div>
                <div className="concept-card" style={{ padding: '12px' }}>
                  <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>CARÁCTER ASCII</div>
                  <div className="mono" style={{ fontSize: '1.22rem', fontWeight: 700, color: 'var(--accent-mem)' }}>
                    {asciiChar}
                  </div>
                </div>
              </div>
            </div>

            <div className="lab-caption">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span className="badge accent">RETO PRÁCTICO</span>
                <span style={{ fontSize: '0.86rem' }}>
                  Forma el número decimal <strong className="mono" style={{ color: 'var(--accent-power)' }}>{target}</strong> usando los bits de arriba.
                </span>
                {challengeSolved && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent-mem)', fontWeight: 600, fontSize: '0.84rem' }}>
                    <CheckCircle2 size={15} /> Correcto.
                  </span>
                )}
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setChallengeIdx((i) => (i + 1) % TARGET_CHALLENGES.length)}
              >
                <RefreshCw size={14} /> Siguiente reto
              </button>
            </div>
          </div>

          {section === 'binary' && (
            <div className="lab-panel">
              <div className="lab-toolbar">
                <div>
                  <strong style={{ fontSize: '0.9rem' }}>Cómo 3 Bytes (24 bits) forman 1 píxel de color RGB</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Cada canal (Rojo, Verde, Azul) es un Byte de 0 a 255. Combinados generan 16.7 millones de colores.
                  </div>
                </div>
                <span className="badge">
                  #{[rgbR, rgbG, rgbB].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}
                </span>
              </div>

              <div className="lab-canvas" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) 160px', gap: 18, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Byte Rojo (R)', val: rgbR, set: setRgbR, color: '#e25563' },
                    { label: 'Byte Verde (G)', val: rgbG, set: setRgbG, color: '#2da96c' },
                    { label: 'Byte Azul (B)', val: rgbB, set: setRgbB, color: '#4f8bff' },
                  ].map((ch) => (
                    <div key={ch.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                        <span style={{ color: ch.color, fontWeight: 600 }}>{ch.label}</span>
                        <span className="mono" style={{ color: '#d1d5de' }}>
                          {ch.val} · {ch.val.toString(2).padStart(8, '0')}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={255}
                        value={ch.val}
                        onChange={(e) => ch.set(Number(e.target.value))}
                        style={{ width: '100%' }}
                        aria-label={ch.label}
                      />
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    height: 126,
                    borderRadius: 8,
                    background: `rgb(${rgbR}, ${rgbG}, ${rgbB})`,
                    border: '1px solid rgba(255,255,255,0.2)',
                    display: 'grid',
                    placeItems: 'end center',
                    padding: 8,
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.72rem', padding: '2px 7px', borderRadius: 4, background: 'rgba(13,14,17,0.82)', color: '#f2f3f5' }}>
                    rgb({rgbR}, {rgbG}, {rgbB})
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Part 2: IEEE Logic Gate SVG Simulator + Live Truth Table */}
      {showGates && (
        <div className="lab-panel">
          <div className="lab-toolbar">
            <div>
              <strong style={{ fontSize: '0.9rem' }}>Simulador de Puertas Lógicas (Símbolos IEEE) y Tabla de Verdad</strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Haz clic en las entradas A y B para observar cómo decide el circuito y qué fila se activa en la tabla de verdad.
              </div>
            </div>
            <div className="lab-controls">
              {(['AND', 'OR', 'XOR', 'NOT'] as GateType[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={gate === g ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setGate(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="lab-canvas">
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(210px, 0.75fr)', gap: 16, alignItems: 'center' }}>
              <svg viewBox="0 0 640 220" className="svg-interactive" role="img" aria-label={`Simulador de puerta lógica ${gate}`}>
                {/* Input A */}
                <g className="svg-node" onClick={() => setInA((v) => (v ? 0 : 1))}>
                  <rect
                    x="24"
                    y={gate === 'NOT' ? 84 : 44}
                    width="92"
                    height="50"
                    rx="7"
                    fill={inA ? 'rgba(79,139,255,0.2)' : '#13151a'}
                    stroke={inA ? '#4f8bff' : '#4a505e'}
                    strokeWidth="2"
                  />
                  <text x="70" y={gate === 'NOT' ? 114 : 74} textAnchor="middle" fill="#f2f3f5" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)">
                    A = {inA}
                  </text>
                </g>

                {/* Input B */}
                {gate !== 'NOT' && (
                  <g className="svg-node" onClick={() => setInB((v) => (v ? 0 : 1))}>
                    <rect
                      x="24"
                      y="126"
                      width="92"
                      height="50"
                      rx="7"
                      fill={inB ? 'rgba(79,139,255,0.2)' : '#13151a'}
                      stroke={inB ? '#4f8bff' : '#4a505e'}
                      strokeWidth="2"
                    />
                    <text x="70" y="156" textAnchor="middle" fill="#f2f3f5" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)">
                      B = {inB}
                    </text>
                  </g>
                )}

                {/* Wire A + Electron */}
                <path
                  d={gate === 'NOT' ? 'M 116 109 L 298 109' : 'M 116 69 L 208 69 L 208 90 L 296 90'}
                  fill="none"
                  stroke={inA ? '#4f8bff' : '#2e3340'}
                  strokeWidth={inA ? '3.5' : '2.2'}
                  className={`data-flow-line ${inA ? 'running' : ''}`}
                />
                {inA === 1 && (
                  <circle r="4.2" fill="#9ec2ff">
                    <animateMotion
                      dur="1.2s"
                      repeatCount="indefinite"
                      path={gate === 'NOT' ? 'M 116 109 L 298 109' : 'M 116 69 L 208 69 L 208 90 L 296 90'}
                    />
                  </circle>
                )}

                {/* Wire B + Electron */}
                {gate !== 'NOT' && (
                  <>
                    <path
                      d="M 116 151 L 208 151 L 208 130 L 296 130"
                      fill="none"
                      stroke={inB ? '#4f8bff' : '#2e3340'}
                      strokeWidth={inB ? '3.5' : '2.2'}
                      className={`data-flow-line ${inB ? 'running' : ''}`}
                    />
                    {inB === 1 && (
                      <circle r="4.2" fill="#9ec2ff">
                        <animateMotion dur="1.2s" repeatCount="indefinite" path="M 116 151 L 208 151 L 208 130 L 296 130" />
                      </circle>
                    )}
                  </>
                )}

                {/* IEEE Gate Symbol */}
                {renderGateSymbol(gate)}
                <text x="345" y="116" textAnchor="middle" fill="#e6e5fb" fontSize="15" fontWeight="700" fontFamily="var(--font-mono)">
                  {gate}
                </text>

                {/* Output Wire */}
                <path
                  d="M 412 110 L 520 110"
                  fill="none"
                  stroke={gateOut ? '#2da96c' : '#2e3340'}
                  strokeWidth={gateOut ? '4' : '2.2'}
                  className={`data-flow-line ${gateOut ? 'running-fast' : ''}`}
                />
                {gateOut === 1 && (
                  <circle r="4.5" fill="#63d69b">
                    <animateMotion dur="0.9s" repeatCount="indefinite" path="M 412 110 L 520 110" />
                  </circle>
                )}

                {/* Output LED */}
                <circle
                  cx="568"
                  cy="110"
                  r="34"
                  fill={gateOut ? 'rgba(45,169,108,0.22)' : '#13151a'}
                  stroke={gateOut ? '#2da96c' : '#4a505e'}
                  strokeWidth="2.5"
                  className={`pulse-ring ${gateOut ? 'running' : ''}`}
                />
                <text x="568" y="107" textAnchor="middle" fill={gateOut ? '#63d69b' : '#646b78'} fontSize="18" fontWeight="700" fontFamily="var(--font-mono)">
                  {gateOut}
                </text>
                <text x="568" y="125" textAnchor="middle" fill="#a1a7b3" fontSize="9.5" fontFamily="var(--font-mono)">
                  {gateOut ? 'SALIDA 1' : 'SALIDA 0'}
                </text>
              </svg>

              {/* Live Truth Table */}
              <div className="concept-card" style={{ padding: '12px', background: '#13151a', borderColor: 'rgba(255,255,255,0.09)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#8c86e8', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
                  TABLA DE VERDAD ({gate})
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#a1a7b3' }}>
                      <th style={{ padding: '5px 6px', textAlign: 'center' }}>A</th>
                      {gate !== 'NOT' && <th style={{ padding: '5px 6px', textAlign: 'center' }}>B</th>}
                      <th style={{ padding: '5px 6px', textAlign: 'center' }}>Salida</th>
                    </tr>
                  </thead>
                  <tbody>
                    {truthRows.map((r, i) => {
                      const isActive = r.a === inA && (gate === 'NOT' || r.b === inB);
                      return (
                        <tr
                          key={i}
                          style={{
                            background: isActive ? 'rgba(79,139,255,0.2)' : 'transparent',
                            color: isActive ? '#f2f3f5' : '#a1a7b3',
                            fontWeight: isActive ? 700 : 400,
                          }}
                        >
                          <td style={{ padding: '6px', textAlign: 'center' }}>{r.a}</td>
                          {gate !== 'NOT' && <td style={{ padding: '6px', textAlign: 'center' }}>{r.b}</td>}
                          <td style={{ padding: '6px', textAlign: 'center', color: r.out ? '#2da96c' : '#767d8a' }}>
                            {r.out}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
