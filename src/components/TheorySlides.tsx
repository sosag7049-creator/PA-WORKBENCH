import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Layers,
} from 'lucide-react';
import type { ConceptBlock, MasteryLevel } from '../types';
import './TheorySlides.css';

interface TheorySlidesProps {
  concepts: ConceptBlock[];
}

type DepthFilter = 'all' | MasteryLevel;

const DEPTH_OPTIONS: { id: DepthFilter; label: string }[] = [
  { id: 'all', label: 'Progresivo (Todos)' },
  { id: 'beginner', label: 'Principiante' },
  { id: 'technical', label: 'Técnico' },
  { id: 'professional', label: 'Profesional' },
];

export function TheorySlides({ concepts }: TheorySlidesProps) {
  const [depth, setDepth] = useState<DepthFilter>('all');
  const [index, setIndex] = useState(0);

  const safeIndex = Math.min(index, Math.max(0, concepts.length - 1));
  const current = concepts[safeIndex];

  if (!current) return null;

  const showBeginner = depth === 'all' || depth === 'beginner';
  const showTechnical = depth === 'all' || depth === 'technical';
  const showProfessional = depth === 'all' || depth === 'professional';

  return (
    <div className="pa-theory view-enter">
      {/* Top Bar: Concept Tabs + Depth Filter */}
      <div className="pa-theory-bar">
        <div className="pa-theory-concepts" role="tablist" aria-label="Conceptos de la etapa">
          {concepts.map((c, i) => (
            <button
              key={c.title}
              type="button"
              role="tab"
              aria-selected={i === safeIndex}
              className={`pa-theory-ctab ${i === safeIndex ? 'is-active' : ''}`}
              onClick={() => setIndex(i)}
            >
              <span className="pa-theory-cnum">0{i + 1}</span>
              <span className="pa-theory-ctitle">{c.title}</span>
            </button>
          ))}
        </div>

        <div className="pa-theory-depth" role="group" aria-label="Nivel de profundidad">
          {DEPTH_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`pa-theory-dbtn ${depth === opt.id ? 'is-active' : ''}`}
              onClick={() => setDepth(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Concept Editorial Card */}
      <article className="pa-theory-card">
        <header className="pa-theory-card-head">
          <span className="pa-theory-step-meta">
            Concepto 0{safeIndex + 1} de 0{concepts.length}
          </span>
          <h3 className="pa-theory-h3">{current.title}</h3>
        </header>

        <div className="pa-theory-tiers">
          {showBeginner && (
            <section className="pa-theory-tier is-beginner" aria-label="Nivel Principiante">
              <div className="pa-theory-tier-head">
                <GraduationCap size={14} aria-hidden="true" />
                <span>Nivel 01 · Principiante (Fundamento)</span>
              </div>
              <p className="pa-theory-tier-text">{current.beginner}</p>
            </section>
          )}

          {showTechnical && (
            <section className="pa-theory-tier is-technical" aria-label="Nivel Técnico">
              <div className="pa-theory-tier-head">
                <Layers size={14} aria-hidden="true" />
                <span>Nivel 02 · Técnico (Arquitectura)</span>
              </div>
              <p className="pa-theory-tier-text">{current.technical}</p>
            </section>
          )}

          {showProfessional && (
            <section className="pa-theory-tier is-professional" aria-label="Nivel Profesional">
              <div className="pa-theory-tier-head">
                <Cpu size={14} aria-hidden="true" />
                <span>Nivel 03 · Profesional (Ingeniería y Límites)</span>
              </div>
              <p className="pa-theory-tier-text">{current.professional}</p>
            </section>
          )}
        </div>

        {current.pitfall && (
          <div className="pa-theory-pitfall" role="note">
            <AlertTriangle size={16} className="pa-theory-pitfall-icon" aria-hidden="true" />
            <div>
              <strong className="pa-theory-pitfall-label">Error frecuente: </strong>
              <span>{current.pitfall}</span>
            </div>
          </div>
        )}

        <div className="pa-theory-points-wrap">
          <div className="pa-theory-points-head">Síntesis técnica</div>
          <ul className="pa-theory-points">
            {current.keyPoints.map((pt) => (
              <li key={pt}>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <footer className="pa-theory-nav">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={safeIndex === 0}
          >
            <ChevronLeft size={16} aria-hidden="true" /> Anterior
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIndex((i) => Math.min(concepts.length - 1, i + 1))}
            disabled={safeIndex === concepts.length - 1}
          >
            Siguiente concepto <ChevronRight size={16} aria-hidden="true" />
          </button>
        </footer>
      </article>
    </div>
  );
}
