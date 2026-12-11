import { useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, LayoutGrid, Lightbulb } from 'lucide-react';
import type { ConceptBlock } from '../types';

interface TheorySlidesProps {
  concepts: ConceptBlock[];
}

export function TheorySlides({ concepts }: TheorySlidesProps) {
  const [slideMode, setSlideMode] = useState(true);
  const [index, setIndex] = useState(0);

  const safeIndex = Math.min(index, Math.max(0, concepts.length - 1));
  const current = concepts[safeIndex];

  return (
    <div className="activity-stack view-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {slideMode
            ? `Idea clave ${safeIndex + 1} de ${concepts.length} — lee una a la vez sin saturarte`
            : `Vista resumida de las ${concepts.length} ideas clave`}
        </span>
        <div className="mode-switch">
          <button
            type="button"
            className={`mode-btn ${slideMode ? 'active-student' : ''}`}
            onClick={() => setSlideMode(true)}
          >
            <Layers size={14} /> Paso a paso
          </button>
          <button
            type="button"
            className={`mode-btn ${!slideMode ? 'active-student' : ''}`}
            onClick={() => setSlideMode(false)}
          >
            <LayoutGrid size={14} /> Ver todo
          </button>
        </div>
      </div>

      {slideMode && current ? (
        <article className="slide-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span className="badge">CONCEPTO {safeIndex + 1} / {concepts.length}</span>
            <div className="slide-dots" role="tablist" aria-label="Seleccionar concepto">
              {concepts.map((c, i) => (
                <button
                  key={c.title}
                  type="button"
                  aria-label={`Concepto ${i + 1}`}
                  className={`slide-dot ${i === safeIndex ? 'active' : ''}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </div>

          <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            {current.title}
          </h3>
          <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
            {current.explanation}
          </p>

          <div className="analogy-box" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent-power)' }} />
            <div>
              <strong>En palabras simples:</strong> {current.analogy}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
              Puntos clave para recordar
            </div>
            <ul className="key-points">
              {current.keyPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={safeIndex === 0}
            >
              <ChevronLeft size={16} /> Anterior
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setIndex((i) => Math.min(concepts.length - 1, i + 1))}
              disabled={safeIndex === concepts.length - 1}
            >
              Siguiente idea <ChevronRight size={16} />
            </button>
          </div>
        </article>
      ) : (
        <div className="theory-grid">
          {concepts.map((concept) => (
            <article key={concept.title} className="concept-card">
              <h4>{concept.title}</h4>
              <p>{concept.explanation}</p>
              <div className="analogy-box" style={{ marginBottom: 12 }}>
                <strong>En palabras simples:</strong> {concept.analogy}
              </div>
              <ul className="key-points">
                {concept.keyPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
