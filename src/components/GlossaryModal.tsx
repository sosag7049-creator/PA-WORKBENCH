import { useState } from 'react';
import { BookMarked, Search, X } from 'lucide-react';

interface GlossaryTerm {
  term: string;
  category: 'Hardware' | 'CPU & Lógica' | 'Memoria' | 'Energía & Buses';
  definition: string;
  analogy: string;
}

const TERMS: GlossaryTerm[] = [
  {
    term: 'GHz (Gigahercio)',
    category: 'CPU & Lógica',
    definition: 'Mil millones de ciclos de reloj por segundo. Indica cuántas veces por segundo late el "metrónomo" interno del procesador.',
    analogy: 'Las revoluciones por minuto (RPM) de un motor.',
  },
  {
    term: 'Socket (Zócalo)',
    category: 'Hardware',
    definition: 'Conector físico en la placa madre con cientos de pines/contactos donde se instala el CPU (ej. AMD AM5, Intel LGA1700).',
    analogy: 'Un enchufe con forma exacta: solo entra el procesador diseñado para él.',
  },
  {
    term: 'Dual Channel',
    category: 'Memoria',
    definition: 'Configuración que usa 2 módulos de RAM idénticos en ranuras emparejadas (usualmente 2 y 4) para duplicar el ancho de banda.',
    analogy: 'Abrir dos carriles en una autopista en lugar de uno solo.',
  },
  {
    term: 'PCIe (PCI Express)',
    category: 'Energía & Buses',
    definition: 'Autopista de alta velocidad punto a punto en la placa madre. La GPU usa x16 carriles y los SSD NVMe usan x4.',
    analogy: 'Un tren bala directo del procesador a la tarjeta gráfica.',
  },
  {
    term: 'NVMe (M.2)',
    category: 'Memoria',
    definition: 'Protocolo moderno de SSD que se conecta directo al bus PCIe en formato de tarjeta pequeña M.2, logrando 3,500 a 7,000+ MB/s.',
    analogy: 'Una despensa con cinta transportadora ultrarrápida.',
  },
  {
    term: 'VRAM',
    category: 'Hardware',
    definition: 'Memoria dedicada y ultra rápida soldada dentro de la GPU para almacenar texturas 3D, modelos y cuadros de video.',
    analogy: 'La paleta de pinturas que sostiene el artista en la mano.',
  },
  {
    term: 'POST (Power-On Self-Test)',
    category: 'CPU & Lógica',
    definition: 'Autodiagnóstico que ejecuta la UEFI/BIOS durante los primeros segundos al encender la PC para validar CPU, RAM y GPU.',
    analogy: 'La lista de chequeo del piloto antes de despegar.',
  },
  {
    term: 'TDP (Thermal Design Power)',
    category: 'Energía & Buses',
    definition: 'Potencia térmica medida en Watts (W) que un disipador debe evacuar de un CPU o GPU bajo carga sostenida.',
    analogy: 'Cuánto calor genera una estufa y qué tan grande debe ser el extractor.',
  },
  {
    term: 'Cache Hit / Cache Miss',
    category: 'Memoria',
    definition: 'Hit: el dato ya estaba en la caché del CPU (respuesta en ~1–4 ns). Miss: no estaba y hay que ir a buscarlo a la RAM (~65 ns).',
    analogy: 'Tener el lápiz sobre tu escritorio (Hit) vs levantarte a buscarlo a otro cuarto (Miss).',
  },
  {
    term: 'Cuello de Botella (Bottleneck)',
    category: 'Hardware',
    definition: 'Cuando un componente más lento limita el rendimiento máximo de otro más rápido (ej. CPU muy viejo con una GPU de gama alta).',
    analogy: 'Un embudo: aunque eches mucha agua arriba, solo sale lo que cabe por la punta.',
  },
  {
    term: 'Volátil vs No Volátil',
    category: 'Memoria',
    definition: 'Volátil (RAM, Caché): necesita electricidad constante y se borra al apagar. No volátil (SSD, HDD): conserva los datos sin corriente.',
    analogy: 'Pizarra que se borra al cerrar el salón (RAM) vs cuaderno escrito con pluma (SSD).',
  },
  {
    term: 'Certificación 80 Plus (PSU)',
    category: 'Energía & Buses',
    definition: 'Garantiza que la fuente de poder aprovecha al menos 80% de la electricidad que toma del enchufe sin desperdiciarla en calor.',
    analogy: 'Qué tan eficiente es un auto convirtiendo gasolina en movimiento.',
  },
];

interface GlossaryModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlossaryModal({ open, onClose }: GlossaryModalProps) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const filtered = TERMS.filter(
    (t) =>
      t.term.toLowerCase().includes(query.toLowerCase()) ||
      t.definition.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Glosario Técnico de Arquitectura de PC">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookMarked size={18} color="var(--accent-data)" />
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Glosario Técnico Rápido</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar glosario">
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: 12 }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar sigla o concepto (ej. PCIe, RAM, Socket, GHz, POST)..."
              style={{
                width: '100%',
                padding: '9px 12px 9px 36px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
                fontSize: '0.86rem',
              }}
            />
          </div>
        </div>

        <div className="modal-body">
          <div className="theory-grid">
            {filtered.map((item) => (
              <div key={item.term} className="concept-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <h4 style={{ margin: 0 }}>{item.term}</h4>
                  <span className="stage-pill">{item.category}</span>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: '0.84rem' }}>{item.definition}</p>
                <div style={{ fontSize: '0.78rem', color: 'var(--analogy-text)' }}>
                  <strong>Analogía:</strong> {item.analogy}
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              No se encontraron términos para "{query}".
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
