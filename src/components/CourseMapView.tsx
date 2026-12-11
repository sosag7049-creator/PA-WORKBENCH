import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  Box,
  Check,
  ChevronRight,
  Clock,
  RotateCw,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { COURSE_MODULES, STAGE_ICONS, type CourseModuleGroup } from '../data/stageMeta';
import type { StageId } from '../types';
import './CourseMapView.css';

interface CourseMapViewProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  completedStages: StageId[];
  totalPercent: number;
  finalExamScore?: number | null;
  solvedDiagnosticsCount?: number;
  completed3DTasks?: string[];
  onOpenStage: (id: StageId, tab: 'lab' | 'theory') => void;
  onOpenModule: (moduleId: CourseModuleGroup['id']) => void;
  onOpenStudio3D: () => void;
  onOpenFlashcards: () => void;
  onOpenTechMode: () => void;
  onOpenGlossary: () => void;
  onOpenCertificate?: () => void;
}

export function CourseMapView({
  studentName,
  onChangeStudentName,
  completedStages,
  totalPercent,
  finalExamScore = null,
  solvedDiagnosticsCount = 0,
  completed3DTasks = [],
  onOpenStage,
  onOpenModule,
  onOpenStudio3D,
  onOpenFlashcards,
  onOpenTechMode,
  onOpenGlossary,
  onOpenCertificate,
}: CourseMapViewProps) {
  const [nameSaved, setNameSaved] = useState(false);

  const completedSet = new Set(completedStages);
  const completedValidStages = CURRICULUM_STAGES.filter((s) => completedSet.has(s.id));
  const completedCount = completedValidStages.length;
  const totalCount = CURRICULUM_STAGES.length;
  const isComplete = completedCount >= totalCount;

  const nextPending = CURRICULUM_STAGES.find((s) => !completedSet.has(s.id)) ?? null;
  const NextIcon = nextPending ? STAGE_ICONS[nextPending.id] : Award;

  const totalMinutes = CURRICULUM_STAGES.reduce(
    (acc, st) => acc + (st.teacher?.estimatedMinutes ?? 40),
    0
  );
  const completedMinutes = completedValidStages.reduce(
    (acc, st) => acc + (st.teacher?.estimatedMinutes ?? 40),
    0
  );
  const remainingMinutes = Math.max(0, totalMinutes - completedMinutes);

  useEffect(() => {
    if (!nameSaved) return;
    const t = window.setTimeout(() => setNameSaved(false), 1800);
    return () => window.clearTimeout(t);
  }, [nameSaved]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === '1' && COURSE_MODULES[0]) {
        onOpenModule(COURSE_MODULES[0].id);
      } else if (e.key === '2' && COURSE_MODULES[1]) {
        onOpenModule(COURSE_MODULES[1].id);
      } else if (e.key === '3' && COURSE_MODULES[2]) {
        onOpenModule(COURSE_MODULES[2].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpenModule]);

  const handlePrimaryAction = () => {
    if (isComplete && onOpenCertificate) {
      onOpenCertificate();
      return;
    }
    if (nextPending) {
      onOpenStage(nextPending.id, 'lab');
    }
  };

  const handleNameInput = (value: string) => {
    onChangeStudentName(value);
    setNameSaved(true);
  };

  const examPassed = finalExamScore !== null && finalExamScore >= 6;
  const certificateLabel = examPassed
    ? `Aprobado (${finalExamScore}/8)`
    : finalExamScore !== null
      ? `Intento ${finalExamScore}/8`
      : isComplete
        ? 'Listo para reto'
        : `${completedCount}/${totalCount} clases`;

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
    solvedDiagnosticsCount > 0 ? `${solvedDiagnosticsCount}/9 resueltos` : '0/9 · Examen';

  return (
    <div className="pa-dashboard">
      <header className="pa-dash-header">
        <div className="pa-dash-title-group">
          <h1 className="pa-dash-title">Arquitectura de PC</h1>
          {completedCount === 0 && (
            <p className="pa-dash-subtitle">
              10 sesiones de 40 min con simulador, teoría y evaluación práctica. Completa el recorrido para habilitar tu Certificado.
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
                ? 'Evaluación y Certificado'
                : completedCount === 0
                  ? 'Iniciar Clase 01 · Lab'
                  : `Continuar Clase ${String(nextPending!.order).padStart(2, '0')} · Lab`}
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
                Módulos
              </h2>
              <span className="pa-dash-sheet-meta">
                {completedCount} de {totalCount} sesiones
              </span>
            </div>

            <div>
              {COURSE_MODULES.map((mod, idx) => {
                const doneCount = mod.stageIds.filter((id) => completedSet.has(id)).length;
                const isModDone = doneCount === mod.stageIds.length;
                const modMin = mod.stageIds.reduce((sum, id) => {
                  const st = CURRICULUM_STAGES.find((c) => c.id === id);
                  return sum + (st?.teacher?.estimatedMinutes ?? 40);
                }, 0);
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
                        <span className="pa-dash-meta-tag">
                          <Clock size={12} aria-hidden="true" />
                          {modMin} min
                        </span>
                      </div>
                    </div>

                    <div className="pa-dash-module-right">
                      <span
                        className={`pa-dash-fraction ${isModDone ? 'is-done' : ''}`}
                        aria-label={`${doneCount} de ${mod.stageIds.length} sesiones completadas`}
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
                Progreso
              </h2>
              <span className="pa-dash-sheet-meta">
                {isComplete ? 'Programa completo' : `${remainingMinutes} min restantes`}
              </span>
            </div>

            <div className="pa-dash-telemetry">
              <div className="pa-dash-kpi-row">
                <span className="pa-dash-percent">{totalPercent}%</span>
                <span className="pa-dash-minutes">
                  {completedCount}/{totalCount} sesiones
                </span>
              </div>

              <div
                className="pa-dash-progress-track"
                role="progressbar"
                aria-label="Avance total del programa"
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
                aria-label="Acceso directo a sesiones 01 a 10"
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
                      onClick={() => onOpenStage(st.id, 'lab')}
                      title={`Clase ${String(st.order).padStart(2, '0')}: ${st.humanTitle} (${stateLabel})`}
                      aria-label={`Clase ${st.order}: ${st.humanTitle} — ${stateLabel}`}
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
                    {isComplete ? 'Recorrido finalizado' : 'Próxima sesión'}
                  </div>
                  <div className="pa-dash-next-title">
                    {isComplete
                      ? '10 de 10 sesiones completadas'
                      : `${String(nextPending!.order).padStart(2, '0')} · ${nextPending!.humanTitle}`}
                  </div>
                </div>
                {isComplete && onOpenCertificate ? (
                  <button
                    type="button"
                    className="pa-dash-btn-secondary"
                    onClick={onOpenCertificate}
                  >
                    Certificado
                  </button>
                ) : (
                  nextPending && (
                    <button
                      type="button"
                      className="pa-dash-btn-secondary"
                      onClick={() => onOpenStage(nextPending.id, 'theory')}
                    >
                      Ver teoría
                    </button>
                  )
                )}
              </div>

              <div className="pa-dash-profile">
                <div className="pa-dash-profile-head">
                  <label htmlFor="pa-dash-student-name" className="pa-dash-profile-label">
                    Certificado a nombre de
                  </label>
                  {nameSaved && (
                    <span className="pa-dash-saved" role="status" aria-live="polite">
                      Guardado
                    </span>
                  )}
                </div>
                <div className="pa-dash-input-wrap">
                  <UserRound size={15} aria-hidden="true" />
                  <input
                    id="pa-dash-student-name"
                    type="text"
                    maxLength={60}
                    value={studentName}
                    onChange={(e) => handleNameInput(e.target.value)}
                    placeholder="Opcional · tu nombre completo"
                    autoComplete="name"
                  />
                  {studentName.length > 0 && (
                    <button
                      type="button"
                      className="pa-dash-clear-btn"
                      onClick={() => handleNameInput('')}
                      aria-label="Limpiar nombre de estudiante"
                      title="Limpiar nombre"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="pa-dash-sheet" aria-labelledby="dash-workbench-heading">
            <div className="pa-dash-sheet-head">
              <h2 id="dash-workbench-heading" className="pa-dash-sheet-title">
                Banco práctico
              </h2>
              <span className="pa-dash-sheet-meta">Hardware y cierre</span>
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
                  <kbd className="pa-dash-kbd">G</kbd>
                  <ChevronRight size={15} className="pa-dash-chevron" aria-hidden="true" />
                </div>
              </button>

              {onOpenCertificate && (
                <button type="button" className="pa-dash-tool" onClick={onOpenCertificate}>
                  <div className="pa-dash-tool-left">
                    <div className="pa-dash-tool-icon">
                      <Award size={16} aria-hidden="true" />
                    </div>
                    <span className="pa-dash-tool-name">Reto Final y Certificado</span>
                  </div>
                  <div className="pa-dash-tool-right">
                    <span className={`pa-dash-pill ${examPassed ? 'is-done' : ''}`}>
                      {certificateLabel}
                    </span>
                    <ChevronRight size={15} className="pa-dash-chevron" aria-hidden="true" />
                  </div>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
