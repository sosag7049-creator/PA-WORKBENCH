import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { COURSE_MODULES, STAGE_ICONS, type CourseModuleGroup } from '../data/stageMeta';
import type { StageId } from '../types';
import './ClassesHubView.css';

interface ClassesHubViewProps {
  selectedModuleId: CourseModuleGroup['id'];
  onSelectModule: (id: CourseModuleGroup['id']) => void;
  completedStages: StageId[];
  onOpenStage: (id: StageId, tab: 'lab' | 'theory') => void;
}

export function ClassesHubView({
  selectedModuleId,
  onSelectModule,
  completedStages,
  onOpenStage,
}: ClassesHubViewProps) {
  const completedSet = new Set(completedStages);
  const activeModule = COURSE_MODULES.find((m) => m.id === selectedModuleId) ?? COURSE_MODULES[0];
  const moduleStages = CURRICULUM_STAGES.filter((s) => activeModule.stageIds.includes(s.id));
  const nextPending = CURRICULUM_STAGES.find((s) => !completedSet.has(s.id)) ?? null;
  const totalDone = CURRICULUM_STAGES.filter((s) => completedSet.has(s.id)).length;

  return (
    <div className="pa-classes">
      <header className="pa-classes-header">
        <h1 className="pa-classes-title">Plan de Clases</h1>
        <span className="pa-classes-meta">
          <Clock size={14} aria-hidden="true" />
          {totalDone}/{CURRICULUM_STAGES.length} sesiones · 40 min c/u
        </span>
      </header>

      {/* Module Selector Tabs */}
      <div className="pa-classes-tabs" role="tablist" aria-label="Módulos del curso">
        {COURSE_MODULES.map((mod, idx) => {
          const doneCount = mod.stageIds.filter((id) => completedSet.has(id)).length;
          const isModDone = doneCount === mod.stageIds.length;
          const isActive = mod.id === activeModule.id;
          return (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`pa-classes-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectModule(mod.id)}
            >
              <span className="pa-classes-tab-left">
                <span className="pa-classes-tab-idx">0{idx + 1}</span>
                <span className="pa-classes-tab-name">{mod.title}</span>
              </span>
              <span className={`pa-classes-tab-count ${isModDone ? 'is-done' : ''}`}>
                {doneCount}/{mod.stageIds.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Precision Syllabus Sheet */}
      <section className="pa-classes-sheet" aria-label={activeModule.title}>
        <div className="pa-classes-sheet-head">
          <p className="pa-classes-sheet-sub">{activeModule.subtitle}</p>
          <span className="pa-classes-sheet-dur">
            <Clock size={13} aria-hidden="true" />
            {moduleStages.length} × 40 min ({moduleStages.length * 40} min)
          </span>
        </div>

        <div>
          {moduleStages.map((stage) => {
            const StageIcon = STAGE_ICONS[stage.id];
            const done = completedSet.has(stage.id);
            const isNext = !done && nextPending?.id === stage.id;

            return (
              <article
                key={stage.id}
                className={`pa-classes-row ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''}`}
              >
                <div className="pa-classes-num" aria-hidden="true">
                  {String(stage.order).padStart(2, '0')}
                </div>

                <div style={{ minWidth: 0 }}>
                  <div className="pa-classes-row-meta">
                    <span className="pa-classes-pill">
                      <StageIcon size={12} aria-hidden="true" />
                      {stage.percentStart}% → {stage.percentEnd}%
                    </span>
                    <span className="pa-classes-pill">40 min</span>
                    {done && (
                      <span className="pa-classes-pill is-done">
                        <CheckCircle2 size={12} aria-hidden="true" /> Completada
                      </span>
                    )}
                    {isNext && <span className="pa-classes-pill is-next">Siguiente</span>}
                  </div>

                  <h2 className="pa-classes-row-title">{stage.humanTitle}</h2>
                  <p className="pa-classes-row-desc">{stage.subtitle}</p>
                </div>

                <div className="pa-classes-actions">
                  <button
                    type="button"
                    className="pa-classes-btn"
                    onClick={() => onOpenStage(stage.id, 'theory')}
                  >
                    Teoría
                  </button>
                  <button
                    type="button"
                    className={`pa-classes-btn ${isNext ? 'is-primary' : ''}`}
                    onClick={() => onOpenStage(stage.id, 'lab')}
                  >
                    Abrir Lab <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
