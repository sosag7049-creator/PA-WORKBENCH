import { useState } from 'react';
import { BookMarked, Search } from 'lucide-react';

export interface GlossaryTerm {
  term: string;
  category: 'Hardware' | 'CPU & Lógica' | 'Memoria' | 'Energía & Buses';
  definition: string;
  analogy: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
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
    definition: 'Configuración que usa 2 módulos de RAM idénticos en ranuras alternadas (A2 y B2) para duplicar el ancho de banda.',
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
    definition: 'Protocolo moderno de SSD que se conecta directo al bus PCIe en formato compacto M.2, logrando 3,500 a 7,000+ MB/s.',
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
    definition: 'Hit: el dato ya estaba en la caché del CPU (~1–4 ns). Miss: no estaba y hay que ir a buscarlo a la RAM (~65 ns).',
    analogy: 'Tener el lápiz sobre tu escritorio (Hit) vs levantarte a buscarlo a otro cuarto (Miss).',
  },
  {
    term: 'Thermal Throttling',
    category: 'Hardware',
    definition: 'Mecanismo de seguridad por el cual el CPU o la GPU reducen su velocidad al acercarse a ~95–100 °C para evitar daños.',
    analogy: 'Un corredor que baja el paso en el desierto para no desmayarse.',
  },
  {
    term: 'Volátil vs No Volátil',
    category: 'Memoria',
    definition: 'Volátil (RAM, Caché): necesita electricidad constante y se borra al apagar. No volátil (SSD, HDD): conserva datos sin energía.',
    analogy: 'Pizarra que se borra al salir del salón (RAM) vs cuaderno escrito con tinta (SSD).',
  },
  {
    term: 'Certificación 80 Plus (PSU)',
    category: 'Energía & Buses',
    definition: 'Garantiza que la fuente de poder aprovecha al menos 80% de la electricidad que toma del enchufe sin desperdiciarla en calor.',
    analogy: 'Qué tan eficiente es un auto convirtiendo gasolina en movimiento.',
  },
];

const CATEGORIES: ('Todas' | GlossaryTerm['category'])[] = [
  'Todas',
  'Hardware',
  'CPU & Lógica',
  'Memoria',
  'Energía & Buses',
];

export function GlossaryView({ initialQuery = '' }: { initialQuery?: string } = {}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'Todas' | GlossaryTerm['category']>('Todas');

  const filtered = GLOSSARY_TERMS.filter((t) => {
    const matchesCat = category === 'Todas' || t.category === category;
    const matchesQuery =
      t.term.toLowerCase().includes(query.toLowerCase()) ||
      t.definition.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="activity-stack view-enter">
      <header className="workbench-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookMarked size={18} color="var(--accent-data)" />
          <h2 className="workbench-title" style={{ marginBlockEnd: 0 }}>Glosario</h2>
          <span className="stage-pill">{filtered.length}</span>
        </div>

        <div style={{ position: 'relative', width: 'min(320px, 100%)', display: 'flex', alignItems: 'center' }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 11 }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por sigla o concepto..."
            aria-label="Buscar término en el glosario"
            style={{
              width: '100%',
              minBlockSize: 36,
              padding: '6px 12px 6px 34px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              fontSize: '0.84rem',
            }}
          />
        </div>
      </header>

      <div className="underline-tabs" role="tablist" aria-label="Categorías del glosario">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`underline-tab ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="theory-grid">
        {filtered.map((item) => (
          <article key={item.term} className="concept-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <h4 className="mono" style={{ margin: 0, fontSize: '0.94rem' }}>{item.term}</h4>
              <span className="stage-pill">{item.category}</span>
            </div>
            <p style={{ margin: '0 0 11px', fontSize: '0.86rem' }}>{item.definition}</p>
            <div className="analogy-box" style={{ padding: '8px 11px', fontSize: '0.8rem' }}>
              <strong>Analogía:</strong> {item.analogy}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
