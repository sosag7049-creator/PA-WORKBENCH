import { useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Wrench } from 'lucide-react';

type PartId = 'cpu' | 'ram' | 'ssd' | 'gpu' | 'atx24';

interface AssemblyPart {
  id: PartId;
  label: string;
  hint: string;
  color: string;
  slotName: string;
}

const PARTS: AssemblyPart[] = [
  {
    id: 'cpu',
    label: 'Procesador (CPU)',
    hint: 'Cuadrado metálico con muesca triangular',
    color: '#8c86e8',
    slotName: 'Socket CPU',
  },
  {
    id: 'ram',
    label: 'Memoria RAM (2×16 GB)',
    hint: 'Módulos alargados verticales',
    color: '#4f8bff',
    slotName: 'Ranuras DIMM (Dual Channel)',
  },
  {
    id: 'ssd',
    label: 'SSD M.2 NVMe',
    hint: 'Tarjeta pequeña horizontal con chips NAND',
    color: '#2da96c',
    slotName: 'Ranura M.2 NVMe',
  },
  {
    id: 'gpu',
    label: 'Tarjeta Gráfica (GPU)',
    hint: 'Conector ancho PCIe x16',
    color: '#f472b6',
    slotName: 'Ranura PCIe x16',
  },
  {
    id: 'atx24',
    label: 'Cable ATX 24 pines',
    hint: 'Alimentación principal desde la PSU',
    color: '#df7e3e',
    slotName: 'Conector ATX 24 pines',
  },
];

export function MotherboardAssemblyActivity() {
  const [installed, setInstalled] = useState<PartId[]>([]);
  const [selectedPart, setSelectedPart] = useState<PartId | null>('cpu');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'info'; text: string }>({
    type: 'info',
    text: 'Arrastra una pieza (o haz clic en ella y luego clic en su ranura) para ensamblar la placa madre.',
  });

  const handlePlace = (slotId: PartId, draggedId?: PartId) => {
    const partId = draggedId ?? selectedPart;
    if (!partId) {
      setFeedback({ type: 'info', text: 'Primero selecciona una pieza de la bandeja izquierda.' });
      return;
    }
    if (installed.includes(slotId)) {
      setFeedback({ type: 'info', text: 'Esa ranura ya tiene su componente instalado.' });
      return;
    }

    const part = PARTS.find((p) => p.id === partId)!;
    const slot = PARTS.find((p) => p.id === slotId)!;

    if (partId === slotId) {
      const next = [...installed, partId];
      setInstalled(next);
      const remaining = PARTS.find((p) => !next.includes(p.id));
      setSelectedPart(remaining ? remaining.id : null);
      setFeedback({
        type: 'ok',
        text: `¡Perfecto! ${part.label} encajó correctamente en ${slot.slotName}.`,
      });
    } else {
      setFeedback({
        type: 'err',
        text: `¡Cuidado! No puedes instalar "${part.label}" en "${slot.slotName}". Sus pines y forma física no coinciden.`,
      });
    }
  };

  const resetAssembly = () => {
    setInstalled([]);
    setSelectedPart('cpu');
    setFeedback({
      type: 'info',
      text: 'Placa reiniciada. Vuelve a instalar los 5 componentes en sus ranuras correctas.',
    });
  };

  const allDone = installed.length === PARTS.length;

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <div>
          <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Wrench size={16} color="var(--accent-data)" /> Taller Práctico: Ensambla la Placa Madre (Drag & Drop)
          </strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Arrastra cada pieza a su ranura correcta (o selecciónala y haz clic en el zócalo de la placa).
          </div>
        </div>
        <div className="lab-controls">
          <span className={`badge ${allDone ? 'done' : ''}`}>
            Instalados: {installed.length} / {PARTS.length}
          </span>
          <button type="button" className="btn-secondary" onClick={resetAssembly}>
            <RotateCcw size={14} /> Reiniciar
          </button>
        </div>
      </div>

      <div className="lab-canvas">
        <div className="assembly-grid">
          {/* Tray of parts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Bandeja de Componentes
            </div>
            {PARTS.map((part) => {
              const isPlaced = installed.includes(part.id);
              const isSelected = selectedPart === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  draggable={!isPlaced}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', part.id);
                    setSelectedPart(part.id);
                  }}
                  onClick={() => !isPlaced && setSelectedPart(part.id)}
                  disabled={isPlaced}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: `1.5px solid ${isPlaced ? 'rgba(16,185,129,0.4)' : isSelected ? part.color : 'var(--border-subtle)'}`,
                    background: isPlaced
                      ? 'rgba(16,185,129,0.08)'
                      : isSelected
                      ? `${part.color}22`
                      : '#111827',
                    opacity: isPlaced ? 0.65 : 1,
                    cursor: isPlaced ? 'default' : 'grab',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.86rem', color: isPlaced ? 'var(--accent-mem)' : part.color }}>
                      {part.label}
                    </strong>
                    {isPlaced && <CheckCircle2 size={15} color="var(--accent-mem)" />}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {isPlaced ? 'Instalado correctamente' : part.hint}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive SVG Motherboard Target */}
          <svg viewBox="0 0 560 350" className="svg-interactive" role="img" aria-label="Placa madre interactiva para ensamblar componentes">
            <rect x="16" y="14" width="528" height="322" rx="16" fill="#0d1724" stroke="#334155" strokeWidth="2" />
            <text x="34" y="38" fill="#64748b" fontSize="11" fontWeight="700" fontFamily="monospace">
              PLACA MADRE · HAZ CLIC O SUELTA CADA PIEZA EN SU ZÓCALO
            </text>

            {/* Slot 1: CPU Socket */}
            <g
              className="svg-node"
              onClick={() => handlePlace('cpu')}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handlePlace('cpu', e.dataTransfer.getData('text/plain') as PartId);
              }}
            >
              <rect
                x="62"
                y="62"
                width="145"
                height="112"
                rx="10"
                fill={installed.includes('cpu') ? 'rgba(167,139,250,0.28)' : 'rgba(15,23,42,0.9)'}
                stroke={installed.includes('cpu') ? '#8c86e8' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={installed.includes('cpu') ? undefined : '6 4'}
              />
              <text x="134" y="112" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700" fontFamily="monospace">
                {installed.includes('cpu') ? 'CPU INSTALADO ✓' : 'SOCKET CPU'}
              </text>
              <text x="134" y="132" textAnchor="middle" fill="#94a3b8" fontSize="10">
                (Zócalo cuadrado con pines)
              </text>
            </g>

            {/* Slot 2: RAM DIMM Slots */}
            <g
              className="svg-node"
              onClick={() => handlePlace('ram')}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handlePlace('ram', e.dataTransfer.getData('text/plain') as PartId);
              }}
            >
              <rect
                x="275"
                y="62"
                width="145"
                height="112"
                rx="10"
                fill={installed.includes('ram') ? 'rgba(56,189,248,0.25)' : 'rgba(15,23,42,0.9)'}
                stroke={installed.includes('ram') ? '#4f8bff' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={installed.includes('ram') ? undefined : '6 4'}
              />
              <text x="347" y="112" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700" fontFamily="monospace">
                {installed.includes('ram') ? 'RAM INSTALADA ✓' : 'RANURAS DIMM'}
              </text>
              <text x="347" y="132" textAnchor="middle" fill="#94a3b8" fontSize="10">
                (Ranuras verticales A2 / B2)
              </text>
            </g>

            {/* Slot 5: ATX 24-pin */}
            <g
              className="svg-node"
              onClick={() => handlePlace('atx24')}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handlePlace('atx24', e.dataTransfer.getData('text/plain') as PartId);
              }}
            >
              <rect
                x="456"
                y="62"
                width="62"
                height="136"
                rx="8"
                fill={installed.includes('atx24') ? 'rgba(245,158,11,0.28)' : 'rgba(15,23,42,0.9)'}
                stroke={installed.includes('atx24') ? '#df7e3e' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={installed.includes('atx24') ? undefined : '6 4'}
              />
              <text
                x="487"
                y="130"
                textAnchor="middle"
                fill="#fde68a"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="monospace"
                transform="rotate(-90 487 130)"
              >
                {installed.includes('atx24') ? 'ATX 24P ✓' : 'ATX 24 PINES'}
              </text>
            </g>

            {/* Slot 3: M.2 NVMe */}
            <g
              className="svg-node"
              onClick={() => handlePlace('ssd')}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handlePlace('ssd', e.dataTransfer.getData('text/plain') as PartId);
              }}
            >
              <rect
                x="62"
                y="198"
                width="206"
                height="46"
                rx="8"
                fill={installed.includes('ssd') ? 'rgba(16,185,129,0.26)' : 'rgba(15,23,42,0.9)'}
                stroke={installed.includes('ssd') ? '#2da96c' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={installed.includes('ssd') ? undefined : '6 4'}
              />
              <text x="165" y="225" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="700" fontFamily="monospace">
                {installed.includes('ssd') ? 'SSD M.2 NVMe INSTALADO ✓' : 'RANURA M.2 NVMe'}
              </text>
            </g>

            {/* Slot 4: PCIe x16 */}
            <g
              className="svg-node"
              onClick={() => handlePlace('gpu')}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handlePlace('gpu', e.dataTransfer.getData('text/plain') as PartId);
              }}
            >
              <rect
                x="62"
                y="262"
                width="358"
                height="52"
                rx="8"
                fill={installed.includes('gpu') ? 'rgba(244,114,182,0.24)' : 'rgba(15,23,42,0.9)'}
                stroke={installed.includes('gpu') ? '#f472b6' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={installed.includes('gpu') ? undefined : '6 4'}
              />
              <text x="241" y="292" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700" fontFamily="monospace">
                {installed.includes('gpu') ? 'GPU INSTALADA EN PCIe x16 ✓' : 'RANURA PCIe x16 (TARJETA GRÁFICA)'}
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div className="lab-caption">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.86rem',
            color:
              feedback.type === 'ok'
                ? '#a7f3d0'
                : feedback.type === 'err'
                ? '#fecdd3'
                : 'var(--text-secondary)',
          }}
        >
          {feedback.type === 'ok' && <CheckCircle2 size={16} color="var(--accent-mem)" />}
          {feedback.type === 'err' && <AlertCircle size={16} color="var(--accent-danger)" />}
          <span>{allDone ? '¡Ensamble completado al 100%! Todas las piezas están en su zócalo físico correcto.' : feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
