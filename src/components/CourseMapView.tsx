import {
  ArrowRight,
  BookMarked,
  Box,
  Check,
  ChevronRight,
  RotateCw,
  Wrench,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { COURSE_MODULES, STAGE_ICONS, type CourseModuleGroup } from '../data/stageMeta';
import type { StageId } from '../types';
import './CourseMapView.css';

interface CourseMapViewProps {
  completedStages: StageId[];
  totalPercent: number;
  solvedDiagnosticsCount?: number;
  completed3DTasks?: string[];
  onOpenStage: (id: StageId, tab: 'lab' | 'theory') => void;
  onOpenModule: (moduleId: CourseModuleGroup['id']) => void;
  onOpenStudio3D: () => void;
  onOpenFlashcards: () => void;
  onOpenTechMode: () => void;
  onOpenGlossary: () => void;
}

export function CourseMapView({
  completedStages,
  totalPercent,
  solvedDiagnosticsCount = 0,
  completed3DTasks = [],
  onOpenStage,
  onOpenModule,
  onOpenStudio3D,
  onOpenFlashcards,
  onOpenTechMode,
  onOpenGlossary,
}: CourseMapViewProps) {
  const completedSet = new Set(completedStages);
  const completedValidStages = CURRICULUM_STAGES.filter((s) => completedSet.has(s.id));
  const completedCount = completedValidStages.length;
  const totalCount = CURRICULUM_STAGES.length;
  const isComplete = completedCount >= totalCount;

  const nextPending = CURRICULUM_STAGES.find((s) => !completedSet.has(s.id)) ?? null;
  const NextIcon = nextPending ? STAGE_ICONS[nextPending.id] : Wrench;

  const handlePrimaryAction = () => {
    if (isComplete) {
      onOpenTechMode();
      return;
    }
    if (nextPending) {
      onOpenStage(nextPending.id, 'theory');
    }
  };

  const atxDone = completed3DTasks.includes('atx-build');
  const laptopDone = completed3DTasks.includes('laptop-maint');
  const studioDoneCount = (atxDone ? 1 : 0) + (laptopDone ? 1 : 0);
  const studioLabel =
    studioDoneCount === 2
      ? '2/2 prácticas'
      : studioDoneCount === 1
        ? atxDone
          ? 'ATX OK · 1/2'
          : 'Laptop OK · 1/2'
        : 'ATX · Laptop 14"';
  const diagnosticsAllDone = solvedDiagnosticsCount >= 9;
  const diagnosticsLabel =
    solvedDiagnosticsCount > 0 ? `${solvedDiagnosticsCount}/9 resueltos` : '9 casos';

  return (
    <div className="pa-dashboard">
      <header className="pa-dash-header">
        <div className="pa-dash-title-group">
          <h1 className="pa-dash-title">Teoría de la Computación y Arquitectura de PC</h1>
          {completedCount === 0 && (
            <p className="pa-dash-subtitle">
              10 etapas progresivas de nivel principiante a profesional con laboratorio interactivo 3D/2D y diagnóstico técnico.
            </p>
          )}
        </div>

        <div className="pa-dash-actions">
          <button
            type="button"
            className="pa-dash-cta"
            onClick={handlePrimaryAction}
          >
            <NextIcon size={16} aria-hidden="true" />
            <span>
              {isComplete
                ? 'Practicar Diagnóstico'
                : completedCount === 0
                  ? 'Comenzar Etapa 01'
                  : `Continuar Etapa ${String(nextPending!.order).padStart(2, '0')}`}
            </span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="pa-dash-grid">
        <div className="pa-dash-col">
          <section className="pa-dash-sheet" aria-labelledby="dash-modules-heading">
            <div className="pa-dash-sheet-head">
              <h2 id="dash-modules-heading" className="pa-dash-sheet-title">
                Bloques del recorrido
              </h2>
              <span className="pa-dash-sheet-meta">
                {completedCount} de {totalCount} etapas
              </span>
            </div>

            <div>
              {COURSE_MODULES.map((mod, idx) => {
                const doneCount = mod.stageIds.filter((id) => completedSet.has(id)).length;
                const isModDone = doneCount === mod.stageIds.length;
                const shortRange = mod.rangeLabel.includes('·')
                  ? mod.rangeLabel.split('·')[1].trim()
                  : mod.rangeLabel;

                return (
                  <button
                    key={mod.id}
                    type="button"
                    className="pa-dash-module"
                    onClick={() => onOpenModule(mod.id)}
                  >
                    <span className={`pa-dash-module-index ${isModDone ? 'is-done' : ''}`}>
                      0{idx + 1}
                    </span>

                    <div className="pa-dash-module-body">
                      <div className="pa-dash-module-title">{mod.title}</div>
                      <p className="pa-dash-module-sub">{mod.subtitle}</p>

                      <div className="pa-dash-module-foot">
                        <div className="pa-dash-gauge" aria-hidden="true">
                          {mod.stageIds.map((sid) => {
                            const isDone = completedSet.has(sid);
                            const isNext = !isDone && nextPending?.id === sid;
                            return (
                              <span
                                key={sid}
                                className={`pa-dash-pip ${isDone ? 'is-done' : isNext ? 'is-next' : ''}`}
                              />
                            );
                          })}
                        </div>
                        <span className="pa-dash-meta-tag">{shortRange}</span>
                      </div>
                    </div>

                    <div className="pa-dash-module-right">
                      <span
                        className={`pa-dash-fraction ${isModDone ? 'is-done' : ''}`}
                        aria-label={`${doneCount} de ${mod.stageIds.length} etapas completadas`}
                      >
                        {doneCount}/{mod.stageIds.length}
                      </span>
                      <ChevronRight size={16} className="pa-dash-chevron" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="pa-dash-col">
          <section className="pa-dash-sheet" aria-labelledby="dash-progress-heading">
            <div className="pa-dash-sheet-head">
              <h2 id="dash-progress-heading" className="pa-dash-sheet-title">
                Progreso por etapa
              </h2>
              <span className="pa-dash-sheet-meta">
                {isComplete ? 'Recorrido completo' : 'Principiante → Profesional'}
              </span>
            </div>

            <div className="pa-dash-telemetry">
              <div className="pa-dash-kpi-row">
                <span className="pa-dash-percent">{totalPercent}%</span>
                <span className="pa-dash-minutes">
                  {completedCount}/{totalCount} etapas
                </span>
              </div>

              <div
                className="pa-dash-progress-track"
                role="progressbar"
                aria-label="Avance total del recorrido"
                aria-valuenow={totalPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="pa-dash-progress-fill"
                  style={{ width: `${Math.min(100, Math.max(0, totalPercent))}%` }}
                />
              </div>

              <div
                className="pa-dash-sessions-grid"
                role="group"
                aria-label="Acceso directo a etapas 01 a 10"
              >
                {CURRICULUM_STAGES.map((st) => {
                  const isDone = completedSet.has(st.id);
                  const isNext = !isDone && nextPending?.id === st.id;
                  const stateLabel = isDone ? 'Completada' : isNext ? 'Actual' : 'Pendiente';
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`pa-dash-session-btn ${isDone ? 'is-done' : isNext ? 'is-next' : ''}`}
                      onClick={() => onOpenStage(st.id, 'theory')}
                      title={`Etapa ${String(st.order).padStart(2, '0')}: ${st.humanTitle} (${stateLabel})`}
                      aria-label={`Etapa ${st.order}: ${st.humanTitle} — ${stateLabel}`}
                      aria-current={isNext ? 'step' : undefined}
                    >
                      {isDone && <Check size={11} aria-hidden="true" />}
                      <span>{String(st.order).padStart(2, '0')}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pa-dash-legend" aria-hidden="true">
                <span className="pa-dash-legend-item">
                  <span className="pa-dash-swatch is-done" />
                  Completada
                </span>
                <span className="pa-dash-legend-item">
                  <span className="pa-dash-swatch is-next" />
                  Actual
                </span>
                <span className="pa-dash-legend-item">
                  <span className="pa-dash-swatch" />
                  Pendiente
                </span>
              </div>

              <div className="pa-dash-next-row">
                <div className="pa-dash-next-meta">
                  <div className="pa-dash-next-label">
                    {isComplete ? 'Recorrido finalizado' : 'Próxima etapa'}
                  </div>
                  <div className="pa-dash-next-title">
                    {isComplete
                      ? '10 de 10 etapas completadas'
                      : `${String(nextPending!.order).padStart(2, '0')} · ${nextPending!.shortTitle}`}
                  </div>
                </div>
                {nextPending && (
                  <button
                    type="button"
                    className="pa-dash-btn-secondary"
                    onClick={() => onOpenStage(nextPending.id, 'lab')}
                  >
                    Abrir Lab
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="pa-dash-sheet" aria-labelledby="dash-workbench-heading">
            <div className="pa-dash-sheet-head">
              <h2 id="dash-workbench-heading" className="pa-dash-sheet-title">
                Banco práctico
              </h2>
              <span className="pa-dash-sheet-meta">Laboratorios y referencia</span>
            </div>

            <div>
              <button type="button" className="pa-dash-tool" onClick={onOpenStudio3D}>
                <div className="pa-dash-tool-left">
                  <div className="pa-dash-tool-icon">
                    <Box size={16} aria-hidden="true" />
                  </div>
                  <span className="pa-dash-tool-name">Estudio 3D</span>
                </div>
                <div className="pa-dash-tool-right">
                  <span className={`pa-dash-pill ${studioDoneCount === 2 ? 'is-done' : ''}`}>
                    {studioLabel}
                  </span>
                  <ChevronRight size={15} className="pa-dash-chevron" aria-hidden="true" />
                </div>
              </button>

              <button type="button" className="pa-dash-tool" onClick={onOpenTechMode}>
                <div className="pa-dash-tool-left">
                  <div className="pa-dash-tool-icon">
                    <Wrench size={16} aria-hidden="true" />
                  </div>
                  <span className="pa-dash-tool-name">Diagnóstico</span>
                </div>
                <div className="pa-dash-tool-right">
                  <span className={`pa-dash-pill ${diagnosticsAllDone ? 'is-done' : ''}`}>
                    {diagnosticsLabel}
                  </span>
                  <ChevronRight size={15} className="pa-dash-chevron" aria-hidden="true" />
                </div>
              </button>

              <button type="button" className="pa-dash-tool" onClick={onOpenFlashcards}>
                <div className="pa-dash-tool-left">
                  <div className="pa-dash-tool-icon">
                    <RotateCw size={16} aria-hidden="true" />
                  </div>
                  <span className="pa-dash-tool-name">Flashcards</span>
                </div>
                <div className="pa-dash-tool-right">
                  <span className="pa-dash-pill">18 tarjetas</span>
                  <ChevronRight size={15} className="pa-dash-chevron" aria-hidden="true" />
                </div>
              </button>

              <button type="button" className="pa-dash-tool" onClick={onOpenGlossary}>
                <div className="pa-dash-tool-left">
                  <div className="pa-dash-tool-icon">
                    <BookMarked size={16} aria-hidden="true" />
                  </div>
                  <span className="pa-dash-tool-name">Glosario</span>
                </div>
                <div className="pa-dash-tool-right">
                  <span className="pa-dash-pill">Referencia</span>
                  <ChevronRight size={15} className="pa-dash-chevron" aria-hidden="true" />
                </div>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
