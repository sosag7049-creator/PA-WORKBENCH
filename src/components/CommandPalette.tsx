import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Award, BookMarked, BookOpen, Box, Laptop, Monitor, RotateCw, Search, Wrench } from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { STAGE_ICONS } from '../data/stageMeta';
import type { StageId } from '../types';
import { DIAGNOSTIC_CASES_META } from './labs/TroubleshootingLab';
import { GLOSSARY_TERMS } from './GlossaryView';
import './CommandPalette.css';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  keywords: string;
  icon: ReactNode;
  run: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenStage: (id: StageId, tab: 'lab' | 'theory') => void;
  onOpenStudio3D: (model: 'tower' | 'laptop') => void;
  onOpenDiagnosticCase: (caseId: string) => void;
  onOpenGlossaryTerm: (term: string) => void;
  onOpenFlashcards: () => void;
  onOpenCertificate: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpenStage,
  onOpenStudio3D,
  onOpenDiagnosticCase,
  onOpenGlossaryTerm,
  onOpenFlashcards,
  onOpenCertificate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allItems = useMemo<CommandItem[]>(() => {
    const stageItems: CommandItem[] = CURRICULUM_STAGES.map((st) => {
      const Icon = STAGE_ICONS[st.id];
      const num = String(st.order).padStart(2, '0');
      return {
        id: `stage-${st.id}`,
        title: `Clase ${num} · ${st.humanTitle}`,
        subtitle: st.subtitle,
        tag: 'Clase',
        keywords: `clase ${num} ${st.order} ${st.humanTitle} ${st.shortTitle} ${st.subtitle}`.toLowerCase(),
        icon: <Icon size={15} aria-hidden="true" />,
        run: () => onOpenStage(st.id, 'lab'),
      };
    });

    const toolItems: CommandItem[] = [
      {
        id: 'studio-tower',
        title: 'Estudio 3D · Torre PC ATX',
        subtitle: 'Armado guiado 3D, flujos de energía/datos/térmico y Rayos X',
        tag: '3D',
        keywords: 'estudio 3d torre pc atx armado chasis gpu cpu placa'.toLowerCase(),
        icon: <Monitor size={15} aria-hidden="true" />,
        run: () => onOpenStudio3D('tower'),
      },
      {
        id: 'studio-laptop',
        title: 'Estudio 3D · Laptop 14"',
        subtitle: 'Mantenimiento eléctrico 5 pasos, batería, SO-DIMM y Rayos X',
        tag: '3D',
        keywords: 'estudio 3d laptop portatil mantenimiento bateria sodimm nvme'.toLowerCase(),
        icon: <Laptop size={15} aria-hidden="true" />,
        run: () => onOpenStudio3D('laptop'),
      },
      {
        id: 'flashcards',
        title: 'Flashcards de Repaso',
        subtitle: '18 tarjetas activas previas a cada sesión',
        tag: 'Repaso',
        keywords: 'flashcards tarjetas repaso estudio'.toLowerCase(),
        icon: <RotateCw size={15} aria-hidden="true" />,
        run: onOpenFlashcards,
      },
      {
        id: 'certificate',
        title: 'Reto Final y Certificado PNG',
        subtitle: 'Evaluación integradora de 8 preguntas y descarga de diploma',
        tag: 'Cierre',
        keywords: 'certificado diploma reto final examen evaluacion'.toLowerCase(),
        icon: <Award size={15} aria-hidden="true" />,
        run: onOpenCertificate,
      },
    ];

    const diagItems: CommandItem[] = DIAGNOSTIC_CASES_META.map((c, idx) => ({
      id: `diag-${c.id}`,
      title: c.title,
      subtitle: c.device === 'laptop' ? 'Caso de diagnóstico · Laptop 14"' : 'Caso de diagnóstico · Torre ATX',
      tag: `Falla 0${idx + 1}`,
      keywords: `diagnostico falla caso ${c.title} ${c.device} ez-debug`.toLowerCase(),
      icon: <Wrench size={15} aria-hidden="true" />,
      run: () => onOpenDiagnosticCase(c.id),
    }));

    const glossaryItems: CommandItem[] = GLOSSARY_TERMS.map((g) => ({
      id: `gloss-${g.term}`,
      title: g.term,
      subtitle: g.definition,
      tag: 'Glosario',
      keywords: `glosario ${g.term} ${g.category} ${g.definition}`.toLowerCase(),
      icon: <BookMarked size={15} aria-hidden="true" />,
      run: () => onOpenGlossaryTerm(g.term.split(' ')[0]),
    }));

    return [...stageItems, ...toolItems, ...diagItems, ...glossaryItems];
  }, [
    onOpenStage,
    onOpenStudio3D,
    onOpenDiagnosticCase,
    onOpenGlossaryTerm,
    onOpenFlashcards,
    onOpenCertificate,
  ]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    const tokens = q.split(/\s+/).filter(Boolean);
    return allItems.filter((item) => tokens.every((tok) => item.keywords.includes(tok))).slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const executeItem = (item: CommandItem) => {
    item.run();
    onClose();
  };

  return (
    <div
      className="pa-cmd-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="pa-cmd-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Buscador rápido PA Workbench"
      >
        <div className="pa-cmd-head">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="pa-cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ir a clase (01–10), modelo 3D, falla o término..."
            aria-label="Buscar en PA Workbench"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[selectedIdx]) {
                e.preventDefault();
                executeItem(results[selectedIdx]);
              }
            }}
          />
          <kbd className="pa-cmd-kbd">Esc</kbd>
        </div>

        <div className="pa-cmd-list" role="listbox" aria-label="Resultados rápidos">
          {results.length === 0 ? (
            <div className="pa-cmd-empty">Sin coincidencias para &ldquo;{query}&rdquo;.</div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === selectedIdx}
                className={`pa-cmd-item ${idx === selectedIdx ? 'is-selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => executeItem(item)}
              >
                <div className="pa-cmd-item-left">
                  <span className="pa-cmd-icon">{item.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <div className="pa-cmd-title">{item.title}</div>
                    <div className="pa-cmd-sub">{item.subtitle}</div>
                  </div>
                </div>
                <span className="pa-cmd-tag">{item.tag}</span>
              </button>
            ))
          )}
        </div>

        <div className="pa-cmd-foot">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={12} aria-hidden="true" />
            <span>↑↓ navegar · Enter abrir</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Box size={12} aria-hidden="true" />
            <span>{results.length} resultados</span>
          </span>
        </div>
      </div>
    </div>
  );
}
