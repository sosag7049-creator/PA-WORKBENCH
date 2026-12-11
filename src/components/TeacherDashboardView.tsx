import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Play,
  RotateCw,
  Wrench,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { COURSE_MODULES, STAGE_ICONS, type CourseModuleGroup } from '../data/stageMeta';
import { TEACHER_RICH_CONTENT } from '../data/teacherContent';
import type { StageId } from '../types';
import './TeacherDashboardView.css';

interface TeacherDashboardViewProps {
  completedStages: StageId[];
  totalPercent: number;
  teacherNotes: Record<string, string>;
  checkedObjectives: Record<string, string[]>;
  onStartClass: (id: StageId) => void;
  onOpenFlashcards: () => void;
  onOpenTechMode: () => void;
}

export function TeacherDashboardView({
  completedStages,
  totalPercent,
  teacherNotes,
  checkedObjectives,
  onStartClass,
  onOpenFlashcards,
  onOpenTechMode,
}: TeacherDashboardViewProps) {
  const [selectedMod, setSelectedMod] = useState<CourseModuleGroup['id']>('mod1');

  const nextStage =
    CURRICULUM_STAGES.find((s) => !completedStages.includes(s.id)) ?? CURRICULUM_STAGES[0];
  const remainingMinutes = (CURRICULUM_STAGES.length - completedStages.length) * 40;
  const totalHours = ((CURRICULUM_STAGES.length * 40) / 60).toFixed(1);

  const activeModule = COURSE_MODULES.find((m) => m.id === selectedMod) ?? COURSE_MODULES[0];
  const moduleStages = CURRICULUM_STAGES.filter((s) => activeModule.stageIds.includes(s.id));

  return (
    <div className="pa-teacher">
      {/* Mentor Command Header */}
      <header className="pa-teacher-header">
        <h1 className="pa-teacher-title">Panel de Mentor</h1>

        <div className="pa-teacher-actions">
          <button type="button" className="btn-secondary" onClick={onOpenFlashcards}>
            <RotateCw size={14} aria-hidden="true" /> Repaso
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenTechMode}>
            <Wrench size={14} aria-hidden="true" /> Diagnóstico
          </button>
          <button
            type="button"
            className="btn-copper"
            onClick={() => onStartClass(nextStage.id)}
          >
            <Play size={14} aria-hidden="true" /> Clase {String(nextStage.order).padStart(2, '0')}
          </button>
        </div>
      </header>

      {/* 4-Cell Precision Telemetry Strip */}
      <section className="pa-teacher-kpis" aria-label="Indicadores del programa">
        <div className="pa-teacher-kpi">
          <span className="pa-teacher-kpi-label">Dominio</span>
          <span className="pa-teacher-kpi-val is-mem">{totalPercent}%</span>
          <span className="pa-teacher-kpi-sub">{totalHours} h totales</span>
        </div>
        <div className="pa-teacher-kpi">
          <span className="pa-teacher-kpi-label">Sesiones</span>
          <span className="pa-teacher-kpi-val">
            {completedStages.length}/{CURRICULUM_STAGES.length}
          </span>
          <span className="pa-teacher-kpi-sub">40 min c/u</span>
        </div>
        <div className="pa-teacher-kpi">
          <span className="pa-teacher-kpi-label">Restante</span>
          <span className="pa-teacher-kpi-val">{remainingMinutes} min</span>
          <span className="pa-teacher-kpi-sub">{(remainingMinutes / 60).toFixed(1)} h</span>
        </div>
        <div className="pa-teacher-kpi">
          <span className="pa-teacher-kpi-label">Siguiente</span>
          <span className="pa-teacher-kpi-val is-copper">
            Clase {String(nextStage.order).padStart(2, '0')}
          </span>
          <span className="pa-teacher-kpi-sub">{nextStage.shortTitle}</span>
        </div>
      </section>

      {/* Underline Module Tabs */}
      <div className="underline-tabs" role="tablist" aria-label="Módulos del plan de mentor">
        {COURSE_MODULES.map((mod, idx) => {
          const isActive = mod.id === selectedMod;
          const doneCount = mod.stageIds.filter((id) => completedStages.includes(id)).length;
          return (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`underline-tab teacher-accent ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedMod(mod.id)}
            >
              <span className="mono" style={{ fontSize: '0.76rem', color: isActive ? 'var(--accent-data)' : 'var(--text-muted)' }}>
                0{idx + 1}
              </span>
              <span>{mod.title}</span>
              <span className="stage-pill">
                {doneCount}/{mod.stageIds.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Focused Module Session Schedules */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {moduleStages.map((stage) => {
          const StageIcon = STAGE_ICONS[stage.id];
          const done = completedStages.includes(stage.id);
          const isNext = !done && stage.id === nextStage.id;
          const rich = TEACHER_RICH_CONTENT[stage.id];
          const note = teacherNotes[stage.id]?.trim();
          const doneObjs = (checkedObjectives[stage.id] ?? []).length;

          return (
            <article
              key={stage.id}
              className="workbench-sheet"
              style={
                isNext
                  ? { borderColor: 'color-mix(in oklab, var(--accent-data) 55%, transparent)' }
                  : undefined
              }
            >
              <div
                style={{
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div className="stage-icon-badge">
                      <StageIcon size={16} aria-hidden="true" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {String(stage.order).padStart(2, '0')}
                        </span>
                        <strong style={{ fontSize: '1rem' }}>{stage.humanTitle}</strong>
                        <span className="badge copper">
                          <Clock size={11} aria-hidden="true" /> 40 min
                        </span>
                        {done && (
                          <span className="badge done">
                            <CheckCircle2 size={11} aria-hidden="true" /> Impartida
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {stage.shortTitle} · Objetivos verificados: {doneObjs}/{stage.teacher.objectives.length}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={isNext ? 'btn-copper' : 'btn-secondary'}
                    style={{ minBlockSize: 40, padding: '6px 14px', fontSize: '0.82rem' }}
                    onClick={() => onStartClass(stage.id)}
                  >
                    Abrir Clase {String(stage.order).padStart(2, '0')} <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>

                {/* 4-Block Precision Session Timeline */}
                <div className="schedule-grid">
                  {rich.classTimeline.map((blk) => (
                    <div key={blk.minuteRange} className="schedule-slot">
                      <div className="mono" style={{ color: 'var(--accent-data)', fontWeight: 600, fontSize: '0.78rem', marginBottom: 6 }}>
                        {blk.minuteRange} · {blk.phase}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', lineHeight: 1.56, fontSize: '0.84rem' }}>
                        {blk.activity}
                      </div>
                    </div>
                  ))}
                </div>

                {note && (
                  <div className="analogy-box" style={{ padding: '10px 14px', fontSize: '0.84rem', lineHeight: 1.55, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileText size={14} style={{ flexShrink: 0 }} aria-hidden="true" />
                    <span>
                      <strong>Nota de mentor:</strong> {note}
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
