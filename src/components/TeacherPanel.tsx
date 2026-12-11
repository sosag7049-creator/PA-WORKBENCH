import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Eye,
  EyeOff,
  HelpCircle,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { TEACHER_RICH_CONTENT } from '../data/teacherContent';
import type { StageData } from '../types';

type TeacherTab = 'read' | 'plan' | 'challenges';

interface TeacherPanelProps {
  stage: StageData;
  checkedObjectives: string[];
  onToggleObjective: (obj: string) => void;
  notes: string;
  onChangeNotes: (val: string) => void;
  isCompleted: boolean;
  onToggleStageComplete: () => void;
  onHidePanel: () => void;
}

const CLASS_DURATION_SEC = 40 * 60;

export function TeacherPanel({
  stage,
  checkedObjectives,
  onToggleObjective,
  notes,
  onChangeNotes,
  isCompleted,
  onToggleStageComplete,
  onHidePanel,
}: TeacherPanelProps) {
  const [tab, setTab] = useState<TeacherTab>('read');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  // Live 40-minute class timer
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    setElapsedSec(0);
    setTimerRunning(false);
  }, [stage.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const t = window.setInterval(() => {
      setElapsedSec((prev) => Math.min(CLASS_DURATION_SEC, prev + 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning]);

  const remainingSec = Math.max(0, CLASS_DURATION_SEC - elapsedSec);
  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');
  const elapsedMin = Math.floor(elapsedSec / 60);

  const rich = TEACHER_RICH_CONTENT[stage.id];

  const toggleAnswer = (title: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className="teacher-panel view-enter" aria-label="Guía de Mentor">
      {/* Header */}
      <div className="teacher-header">
        <h3 className="teacher-title">
          <Compass size={18} /> Guía de Mentor
        </h3>
        <button
          type="button"
          className="icon-btn"
          style={{ padding: '5px 8px' }}
          onClick={onHidePanel}
          title="Ocultar guía de mentor"
          aria-label="Ocultar guía de mentor"
        >
          <EyeOff size={14} /> Ocultar
        </button>
      </div>

      {/* Live 40-Minute Class Timer Widget */}
      <div
        style={{
          padding: '10px 12px',
          borderRadius: 12,
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.32)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent-power)', textTransform: 'uppercase' }}>
            Clase {stage.order} · 40 min
          </div>
          <div className="mono" style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {mins}:{secs}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 9px', fontSize: '0.76rem' }}
            onClick={() => setTimerRunning((r) => !r)}
          >
            {timerRunning ? <Pause size={13} /> : <Play size={13} />}
            {timerRunning ? 'Pausa' : 'Iniciar'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 8px' }}
            onClick={() => {
              setTimerRunning(false);
              setElapsedSec(0);
            }}
            aria-label="Reiniciar reloj de clase"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Clean 3-Tab Switcher */}
      <div className="teacher-tabs" role="tablist" aria-label="Herramientas del instructor">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'read'}
          className={`teacher-tab-btn ${tab === 'read' ? 'active' : ''}`}
          onClick={() => setTab('read')}
        >
          <BookOpen size={13} /> Explicar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'plan'}
          className={`teacher-tab-btn ${tab === 'plan' ? 'active' : ''}`}
          onClick={() => setTab('plan')}
        >
          <ListChecks size={13} /> 40 min
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'challenges'}
          className={`teacher-tab-btn ${tab === 'challenges' ? 'active' : ''}`}
          onClick={() => setTab('challenges')}
        >
          <Trophy size={13} /> Retos
        </button>
      </div>

      {/* TAB 1: Instructor Script + Deep Technical Knowledge + Hard FAQs */}
      {tab === 'read' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rich.readingSections.map((sec) => (
            <div key={sec.heading} className="teacher-section">
              <h4>{sec.heading}</h4>
              <p style={{ margin: '0 0 9px', fontSize: '0.85rem', lineHeight: 1.56, color: 'var(--text-primary)' }}>
                "{sec.readAloud}"
              </p>
              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--accent-data)',
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'color-mix(in oklab, var(--accent-data) 8%, var(--bg-surface))',
                  border: '1px solid color-mix(in oklab, var(--accent-data) 26%, transparent)',
                  lineHeight: 1.56,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                  <Cpu size={12} /> Profundidad Técnica (Mentor)
                </div>
                {sec.deepTechNote}
              </div>
            </div>
          ))}

          <div
            className="teacher-section"
            style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.24)' }}
          >
            <h4 style={{ color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <AlertTriangle size={13} /> Error común al empezar desde 0
            </h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {rich.commonMistake}
            </p>
          </div>

          <div className="teacher-section">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <HelpCircle size={13} /> Dudas difíciles que puede preguntarte
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {rich.hardFaqs.map((faq) => (
                <div key={faq.question} style={{ fontSize: '0.81rem' }}>
                  <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: 2 }}>
                    P: {faq.question}
                  </strong>
                  <span style={{ color: 'var(--text-secondary)' }}>R: {faq.answer}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Minute-by-Minute 40-Min Plan + Objectives */}
      {tab === 'plan' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="teacher-section">
            <h4>Cronograma de 40 minutos</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {rich.classTimeline.map((item, idx) => {
                const startBounds = [0, 6, 18, 30];
                const endBounds = [6, 18, 30, 41];
                const isActiveBlock =
                  timerRunning && elapsedMin >= startBounds[idx] && elapsedMin < endBounds[idx];
                return (
                  <div
                    key={item.minuteRange}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 9,
                      background: isActiveBlock ? 'rgba(245, 158, 11, 0.16)' : 'var(--bg-canvas)',
                      border: `1px solid ${isActiveBlock ? 'var(--accent-power)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 3 }}>
                      <strong style={{ color: 'var(--text-primary)' }}>{item.phase}</strong>
                      <span className="mono" style={{ color: 'var(--accent-power)', fontSize: '0.72rem' }}>
                        {item.minuteRange}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      {item.activity}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="teacher-section">
            <h4>Objetivos de la sesión</h4>
            <div className="teacher-checklist">
              {stage.teacher.objectives.map((obj) => {
                const checked = checkedObjectives.includes(obj);
                return (
                  <label key={obj} className={`teacher-check-item ${checked ? 'checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleObjective(obj)}
                    />
                    <span>{obj}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Live Challenges + Private Session Notes */}
      {tab === 'challenges' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rich.liveChallenges.map((ch) => {
            const shown = !!revealedAnswers[ch.title];
            return (
              <div key={ch.title} className="teacher-section">
                <h4>{ch.title}</h4>
                <p style={{ margin: '0 0 10px', fontSize: '0.83rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {ch.task}
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 10px', fontSize: '0.76rem', width: '100%' }}
                  onClick={() => toggleAnswer(ch.title)}
                >
                  {shown ? <EyeOff size={13} /> : <Eye size={13} />}
                  {shown ? 'Ocultar respuesta esperada' : 'Ver respuesta esperada'}
                </button>
                {shown && (
                  <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: 'rgba(16,185,129,0.12)', fontSize: '0.79rem', color: 'var(--accent-mem)' }}>
                    <strong>Respuesta:</strong> {ch.expectedAnswer}
                  </div>
                )}
              </div>
            );
          })}

          <div className="teacher-section">
            <h4>Notas de esta sesión</h4>
            <textarea
              className="teacher-notes"
              value={notes}
              onChange={(e) => onChangeNotes(e.target.value)}
              placeholder="Registra puntos clave o temas a reforzar en la siguiente sesión..."
            />
          </div>
        </div>
      )}

      <button type="button" className={isCompleted ? 'btn-secondary' : 'btn-success'} onClick={onToggleStageComplete}>
        <CheckCircle2 size={15} />
        {isCompleted ? 'Desmarcar clase impartida' : 'Marcar Clase Completada (+10%)'}
      </button>
    </aside>
  );
}
