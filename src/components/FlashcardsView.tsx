import { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Layers, RotateCw, Shuffle } from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import type { StageId } from '../types';
import { playClick, playSuccess } from '../utils/soundFx';

interface FlashcardItem {
  id: string;
  stageId: StageId;
  stageLabel: string;
  color: string;
  question: string;
  answer: string;
  analogy: string;
}

const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    stageId: 'anatomy',
    stageLabel: 'Clase 01 · El Cuerpo de la PC',
    color: '#4f8bff',
    question: '¿Cuál es la diferencia fundamental entre RAM y SSD?',
    answer: 'La RAM guarda lo que estás usando ahora mismo y se borra al apagar la PC (volátil). El SSD guarda tus archivos, fotos y Windows de forma permanente (no volátil).',
    analogy: 'RAM = mesa de trabajo · SSD = despensa permanente.',
  },
  {
    id: 'fc-2',
    stageId: 'anatomy',
    stageLabel: 'Clase 01 · El Cuerpo de la PC',
    color: '#4f8bff',
    question: 'Si tienes una Tarjeta Gráfica dedicada (GPU), ¿dónde se conecta el cable HDMI del monitor?',
    answer: 'Directamente en los puertos traseros de la GPU dedicada (abajo), nunca en los puertos superiores de la Placa Madre.',
    analogy: 'La GPU es el proyector de cine; ahí va la pantalla.',
  },
  {
    id: 'fc-3',
    stageId: 'power-safety',
    stageLabel: 'Clase 2 · Energía y Cables',
    color: '#f59e0b',
    question: '¿Qué hace la Fuente de Poder (PSU) realmente?',
    answer: 'Convierte la corriente alterna (AC) del enchufe en voltajes regulados y seguros de corriente continua (12V, 5V y 3.3V) para cada componente.',
    analogy: 'Central eléctrica con transformadores de precisión.',
  },
  {
    id: 'fc-4',
    stageId: 'binary-data',
    stageLabel: 'Clase 3 · 0 y 1',
    color: '#818cf8',
    question: '¿Cuántos bits forman 1 Byte y cuántos valores posibles representa?',
    answer: '1 Byte = 8 bits. Permite 256 combinaciones (del 0 al 255), suficientes para números, letras ASCII o un canal de color RGB.',
    analogy: '8 focos en fila que valen 1, 2, 4, 8, 16, 32, 64 y 128.',
  },
  {
    id: 'fc-5',
    stageId: 'logic-gates',
    stageLabel: 'Clase 4 · Puertas Lógicas',
    color: '#a78bfa',
    question: '¿Cuál es la diferencia entre una puerta lógica OR y una XOR?',
    answer: 'OR da 1 si al menos una entrada es 1 (incluyendo A=1, B=1). XOR ("O exclusivo") da 1 únicamente cuando A y B son distintas.',
    analogy: 'XOR es el circuito clave para sumar números en binario.',
  },
  {
    id: 'fc-6',
    stageId: 'binary-data',
    stageLabel: 'Clase 3 · 0 y 1',
    color: '#818cf8',
    question: '¿Cómo guarda una computadora un píxel a color en binario?',
    answer: 'Usa 3 Bytes (24 bits) en formato RGB: un número de 0 a 255 para Rojo, otro para Verde y otro para Azul (16.7 millones de colores).',
    analogy: 'Una receta de 3 gotas de luz por cada puntito de tu pantalla.',
  },
  {
    id: 'fc-7',
    stageId: 'cpu-cycle',
    stageLabel: 'Clase 5 · El Cerebro (CPU)',
    color: '#ec4899',
    question: '¿Cuáles son las 4 fases del ciclo de instrucción del CPU?',
    answer: '1) Fetch (traer de RAM), 2) Decode (interpretar orden), 3) Execute (calcular en la ALU) y 4) Writeback (guardar resultado).',
    analogy: 'Leer una línea de receta → entenderla → mezclar → guardar el bol.',
  },
  {
    id: 'fc-8',
    stageId: 'cpu-cycle',
    stageLabel: 'Clase 5 · El Cerebro (CPU)',
    color: '#ec4899',
    question: '¿Para qué sirve el registro PC (Program Counter)?',
    answer: 'Guarda la dirección de memoria en la RAM de la siguiente instrucción que debe ejecutar el procesador.',
    analogy: 'El marcador de página que te dice qué línea toca leer ahora.',
  },
  {
    id: 'fc-9',
    stageId: 'cooling-thermal',
    stageLabel: 'Clase 6 · Calor y Flujo de Aire',
    color: '#06b6d4',
    question: '¿Por qué es obligatoria la pasta térmica entre el CPU y el disipador?',
    answer: 'Rellena los huecos microscópicos de aire entre ambos metales para transferir el calor eficientemente y evitar sobrecalentamiento (>95 °C).',
    analogy: 'Sin ella el calor queda atrapado en bolsas diminutas de aire.',
  },
  {
    id: 'fc-10',
    stageId: 'memory-ram',
    stageLabel: 'Clase 7 · Memoria y RAM',
    color: '#10b981',
    question: '¿Qué es un "Cache Hit" vs un "Cache Miss"?',
    answer: 'Hit: el CPU encontró el dato al instante en su caché (~1–4 ns). Miss: no estaba ahí y tuvo que viajar hasta la RAM (~65 ns) o el SSD (~50,000 ns).',
    analogy: 'Lápiz en tu escritorio (Hit) vs ir a buscarlo a otra habitación (Miss).',
  },
  {
    id: 'fc-11',
    stageId: 'memory-ram',
    stageLabel: 'Clase 7 · Memoria y RAM',
    color: '#10b981',
    question: '¿Por qué conviene instalar 2 módulos de RAM en ranuras A2 y B2?',
    answer: 'Para activar Dual Channel, duplicando el ancho de banda de comunicación entre la memoria RAM y el procesador.',
    analogy: 'Abrir dos carriles en la autopista en vez de uno solo.',
  },
  {
    id: 'fc-12',
    stageId: 'storage-nvme',
    stageLabel: 'Clase 8 · Almacenamiento SSD',
    color: '#14b8a6',
    question: '¿Por qué un SSD M.2 NVMe es tan superior a un HDD mecánico?',
    answer: 'El NVMe usa chips Flash directo al bus PCIe (~7,000 MB/s sin partes móviles), mientras el HDD tiene platos giratorios (~150 MB/s).',
    analogy: 'Arranca Windows en ~10 segundos en vez de ~90 segundos.',
  },
  {
    id: 'fc-13',
    stageId: 'buses-gpu',
    stageLabel: 'Clase 9 · Buses y GPU',
    color: '#f472b6',
    question: '¿Cuáles son los 3 buses fundamentales que conectan CPU y RAM?',
    answer: 'Bus de Direcciones (dónde está), Bus de Control (leer o escribir) y Bus de Datos (el contenido real, bidireccional).',
    analogy: 'Domicilio en la etiqueta + sello de orden + caja con el objeto.',
  },
  {
    id: 'fc-14',
    stageId: 'buses-gpu',
    stageLabel: 'Clase 9 · Buses y GPU',
    color: '#f472b6',
    question: '¿Por qué una GPU vence por goleada a una CPU en gráficos 3D e IA?',
    answer: 'Porque tiene miles de núcleos simples trabajando en paralelo sobre millones de píxeles o matrices a la vez.',
    analogy: 'CPU = coche Fórmula 1 · GPU = flota de 100 autobuses simultáneos.',
  },
  {
    id: 'fc-15',
    stageId: 'storage-nvme',
    stageLabel: 'Clase 8 · Almacenamiento SSD',
    color: '#14b8a6',
    question: '¿Qué hace la UEFI / BIOS durante el chequeo POST?',
    answer: 'Comprueba en los primeros segundos que CPU, RAM y video respondan sin fallos antes de entregar el control al sistema operativo.',
    analogy: 'Lista de chequeo de cabina antes de despegar.',
  },
  {
    id: 'fc-16',
    stageId: 'pc-builder',
    stageLabel: 'Clase 10 · Armado y Diagnóstico',
    color: '#6366f1',
    question: '¿Cuáles son las 3 reglas de compatibilidad antes de comprar piezas?',
    answer: '1) Mismo Socket (CPU ↔ Placa), 2) Misma generación de RAM (DDR4 o DDR5), 3) Fuente PSU con ~25–30% de margen sobre los Watts pico.',
    analogy: 'Tornillo y tuerca del mismo paso + tanque con reserva.',
  },
  {
    id: 'fc-17',
    stageId: 'pc-builder',
    stageLabel: 'Clase 10 · Armado y Diagnóstico',
    color: '#6366f1',
    question: 'Al armar una PC, ¿qué piezas conviene instalar primero sobre la caja de cartón?',
    answer: 'CPU, SSD M.2 NVMe, RAM y Disipador sobre la placa madre afuera, antes de atornillarla al gabinete y poner al final la GPU.',
    analogy: 'Decorar el pastel sobre la mesa amplia antes de meterlo a la caja.',
  },
  {
    id: 'fc-18',
    stageId: 'cooling-thermal',
    stageLabel: 'Clase 6 · Calor y Flujo de Aire',
    color: '#06b6d4',
    question: '¿Cuál es el flujo de aire correcto dentro de un gabinete ATX?',
    answer: 'Aire fresco entra por el frente/abajo y el aire caliente sale expulsado por la parte trasera y superior.',
    analogy: 'Ventilación cruzada constante de adelante hacia atrás.',
  },
];

export function FlashcardsView() {
  const [filter, setFilter] = useState<StageId | 'all'>('all');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState<string[]>([]);
  const [orderSeed, setOrderSeed] = useState<number>(0);

  const filteredBase = filter === 'all' ? FLASHCARDS : FLASHCARDS.filter((f) => f.stageId === filter);
  const deck =
    orderSeed === 0
      ? filteredBase
      : [...filteredBase].sort((a, b) => {
          const ha = (a.id.charCodeAt(3) * 31 + orderSeed * 17) % 97;
          const hb = (b.id.charCodeAt(3) * 31 + orderSeed * 17) % 97;
          return ha - hb;
        });

  const safeIdx = Math.min(idx, Math.max(0, deck.length - 1));
  const current = deck[safeIdx];
  const knownInDeck = deck.filter((c) => knownIds.includes(c.id)).length;

  const changeFilter = (next: StageId | 'all') => {
    playClick();
    setFilter(next);
    setIdx(0);
    setFlipped(false);
  };

  const handleFlip = () => {
    playClick();
    setFlipped((f) => !f);
  };

  const markKnown = () => {
    if (!current) return;
    playSuccess();
    if (!knownIds.includes(current.id)) {
      setKnownIds((prev) => [...prev, current.id]);
    }
    setFlipped(false);
    setIdx((prev) => (prev + 1) % deck.length);
  };

  const nextCard = () => {
    playClick();
    setFlipped(false);
    setIdx((prev) => (prev + 1) % deck.length);
  };

  const prevCard = () => {
    playClick();
    setFlipped(false);
    setIdx((prev) => (prev - 1 + deck.length) % deck.length);
  };

  return (
    <div className="activity-stack view-enter">
      {/* Header & Stage Filter */}
      <header className="workbench-header">
        <h2 className="workbench-title" style={{ marginBlockEnd: 0 }}>Flashcards</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge done">
            Dominadas: {knownInDeck}/{deck.length}
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              playClick();
              setOrderSeed((s) => s + 1);
              setIdx(0);
              setFlipped(false);
            }}
          >
            <Shuffle size={14} /> Mezclar
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={filter === 'all' ? 'btn-primary' : 'btn-secondary'}
          style={{ minBlockSize: 30, padding: '4px 10px', fontSize: '0.76rem' }}
          onClick={() => changeFilter('all')}
        >
          <Layers size={12} /> Todas ({FLASHCARDS.length})
        </button>
        {CURRICULUM_STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            className={filter === st.id ? 'btn-primary' : 'btn-secondary'}
            style={{ minBlockSize: 30, padding: '4px 10px', fontSize: '0.76rem' }}
            onClick={() => changeFilter(st.id)}
          >
            Clase {String(st.order).padStart(2, '0')}
          </button>
        ))}
      </div>

      {/* 3D Flip Card Stage */}
      {current && (
        <div className="flashcard-stage">
          <div
            className={`flashcard-3d ${flipped ? 'is-flipped' : ''}`}
            onClick={handleFlip}
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Mostrar pregunta' : 'Voltear tarjeta para ver respuesta'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleFlip();
              }
            }}
          >
            {/* Front: Question */}
            <div className="flashcard-face flashcard-front">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span className="badge accent">{current.stageLabel}</span>
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {String(safeIdx + 1).padStart(2, '0')} / {String(deck.length).padStart(2, '0')}
                </span>
              </div>

              <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '16px 0' }}>
                <h3 style={{ margin: 0, fontSize: '1.32rem', fontWeight: 600, textAlign: 'center', maxWidth: '38ch', lineHeight: 1.4 }}>
                  {current.question}
                </h3>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <RotateCw size={13} /> Clic o Espacio para voltear
              </div>
            </div>

            {/* Back: Answer */}
            <div className="flashcard-face flashcard-back" style={{ borderColor: 'color-mix(in oklab, var(--accent-mem) 50%, transparent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span className="badge done">RESPUESTA VERIFICADA</span>
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {String(safeIdx + 1).padStart(2, '0')} / {String(deck.length).padStart(2, '0')}
                </span>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, maxWidth: '52ch', margin: '0 auto', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '1.04rem', fontWeight: 500, lineHeight: 1.55, color: 'var(--text-primary)' }}>
                  {current.answer}
                </p>
                <div className="analogy-box" style={{ textAlign: 'start' }}>
                  <strong>Referencia rápida:</strong> {current.analogy}
                </div>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Clic para volver a la pregunta
              </div>
            </div>
          </div>

          {/* Card Navigation Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-secondary" onClick={prevCard}>
              <ChevronLeft size={16} /> Anterior
            </button>

            <button type="button" className="btn-secondary" onClick={handleFlip}>
              <RotateCw size={15} /> {flipped ? 'Ver pregunta' : 'Voltear respuesta'}
            </button>

            <button type="button" className="btn-success" onClick={markKnown}>
              <CheckCircle2 size={16} /> Ya lo sé ✓
            </button>

            <button type="button" className="btn-secondary" onClick={nextCard}>
              Siguiente <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
