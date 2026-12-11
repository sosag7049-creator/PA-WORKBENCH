import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Play,
  Radio,
  RefreshCw,
  RotateCw,
  Search,
  Send,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { COURSE_MODULES, STAGE_ICONS, type CourseModuleGroup } from '../data/stageMeta';
import { TEACHER_RICH_CONTENT } from '../data/teacherContent';
import type { StageId } from '../types';
import {
  buildClassShareUrl,
  exportClassroomRosterCsv,
  fetchClassroomRoster,
  generateClassCode,
  isValidRoomCode,
  normalizeRoomCode,
  removeClassroomMember,
  type ClassroomBroadcast,
  type ClassroomMember,
} from '../utils/cloudSync';
import './TeacherDashboardView.css';

interface TeacherDashboardViewProps {
  studentName: string;
  completedStages: StageId[];
  totalPercent: number;
  teacherNotes: Record<string, string>;
  checkedObjectives: Record<string, string[]>;
  classroomCode: string;
  onChangeClassroomCode: (code: string) => void;
  onBroadcastStage?: (stageId: StageId, label: string) => void;
  onNotify: (msg: string) => void;
  onStartClass: (id: StageId) => void;
  onOpenFlashcards: () => void;
  onOpenTechMode: () => void;
}

type RosterFilter = 'all' | 'online' | 'behind';
type SortKey = 'updatedAt' | 'studentName' | 'totalPercent' | 'diagnosticsSolved';

export function TeacherDashboardView({
  studentName,
  completedStages,
  totalPercent,
  teacherNotes,
  checkedObjectives,
  classroomCode,
  onChangeClassroomCode,
  onBroadcastStage,
  onNotify,
  onStartClass,
  onOpenFlashcards,
  onOpenTechMode,
}: TeacherDashboardViewProps) {
  const [selectedMod, setSelectedMod] = useState<CourseModuleGroup['id']>('mod1');
  const [classInput, setClassInput] = useState<string>(classroomCode);
  const [roster, setRoster] = useState<ClassroomMember[]>([]);
  const [activeBroadcast, setActiveBroadcast] = useState<ClassroomBroadcast | null>(null);
  const [rosterLoading, setRosterLoading] = useState<boolean>(false);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [serverNow, setServerNow] = useState<number>(() => Date.now());

  // Live Data-Table Search, Filter & Sort
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  useEffect(() => {
    setClassInput(classroomCode);
  }, [classroomCode]);

  const loadRoster = useCallback(async (code: string, silent = false) => {
    if (!code || !isValidRoomCode(code)) {
      setRoster([]);
      setActiveBroadcast(null);
      return;
    }
    if (!silent) setRosterLoading(true);
    try {
      const res = await fetchClassroomRoster(code);
      setRoster(res.members);
      setActiveBroadcast(res.broadcast ?? null);
      setServerNow(res.serverTime || Date.now());
      setRosterError(null);
    } catch {
      setRosterError('Sin conexión con Cloudflare D1.');
    } finally {
      if (!silent) setRosterLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!classroomCode) {
      setRoster([]);
      setActiveBroadcast(null);
      setRosterError(null);
      return;
    }
    void loadRoster(classroomCode);
    const id = window.setInterval(() => {
      if (!document.hidden) {
        void loadRoster(classroomCode, true);
      }
    }, 8000);
    return () => window.clearInterval(id);
  }, [classroomCode, loadRoster]);

  const handleConnectClass = (raw: string) => {
    const clean = normalizeRoomCode(raw);
    if (!isValidRoomCode(clean)) {
      onNotify('Usa un código de grupo de 4 a 24 caracteres (ej. CLS-4B01).');
      return;
    }
    setClassInput(clean);
    onChangeClassroomCode(clean);
    onNotify(`Aula en vivo activa: ${clean}`);
  };

  const handleCreateClass = () => {
    const fresh = generateClassCode();
    handleConnectClass(fresh);
  };

  const handleCopyClassLink = async () => {
    if (!classroomCode) return;
    const url = buildClassShareUrl(classroomCode);
    try {
      await navigator.clipboard.writeText(url);
      onNotify('Enlace de aula copiado (?clase=...). Compártelo con tus alumnos.');
    } catch {
      onNotify(`Enlace de aula: ${url}`);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!classroomCode) return;
    try {
      await removeClassroomMember(classroomCode, studentId);
      setRoster((prev) => prev.filter((m) => m.studentId !== studentId));
    } catch {
      onNotify('No se pudo eliminar el registro.');
    }
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((d) => !d);
    } else {
      setSortKey(key);
      setSortDesc(key !== 'studentName');
    }
  };

  const activeMembersCount = roster.filter((m) => serverNow - m.updatedAt < 120_000).length;
  const behindMembersCount = roster.filter((m) => m.totalPercent < 50).length;
  const avgRosterPercent =
    roster.length > 0
      ? Math.round(roster.reduce((sum, m) => sum + m.totalPercent, 0) / roster.length)
      : 0;

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = roster.filter((m) => {
      if (rosterFilter === 'online' && serverNow - m.updatedAt >= 120_000) return false;
      if (rosterFilter === 'behind' && m.totalPercent >= 50) return false;
      if (q) {
        const hay = `${m.studentName} ${m.currentStage}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'studentName') {
        cmp = a.studentName.localeCompare(b.studentName, 'es');
      } else if (sortKey === 'totalPercent') {
        cmp = a.totalPercent - b.totalPercent;
      } else if (sortKey === 'diagnosticsSolved') {
        cmp = (a.diagnosticsSolved ?? 0) - (b.diagnosticsSolved ?? 0);
      } else {
        cmp = a.updatedAt - b.updatedAt;
      }
      return sortDesc ? -cmp : cmp;
    });
  }, [roster, rosterFilter, searchQuery, serverNow, sortKey, sortDesc]);

  const nextStage =
    CURRICULUM_STAGES.find((s) => !completedStages.includes(s.id)) ?? CURRICULUM_STAGES[0];
  const remainingMinutes = (CURRICULUM_STAGES.length - completedStages.length) * 40;
  const totalHours = ((CURRICULUM_STAGES.length * 40) / 60).toFixed(1);

  const activeModule = COURSE_MODULES.find((m) => m.id === selectedMod) ?? COURSE_MODULES[0];
  const moduleStages = CURRICULUM_STAGES.filter((s) => activeModule.stageIds.includes(s.id));

  return (
    <div className="pa-teacher">
      {/* Instructor Command Header */}
      <header className="pa-teacher-header">
        <h1 className="pa-teacher-title">
          Consola Docente{studentName.trim() ? ` · ${studentName.trim()}` : ''}
        </h1>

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
      <section className="pa-teacher-kpis" aria-label="Indicadores del curso">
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

      {/* Live Multi-Student Classroom Monitor (Cloudflare D1) */}
      <section className="workbench-sheet" aria-label="Aula en vivo multi-alumno">
        <div className="sheet-head">
          <span className="sheet-head-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: '0.78rem' }}>
            <Radio size={14} color={classroomCode ? 'var(--accent-mem)' : 'var(--text-muted)'} aria-hidden="true" />
            Aula en Vivo
          </span>
          <span className="sheet-head-meta" style={{ fontSize: '0.76rem' }}>
            {classroomCode
              ? `${roster.length} alumnos · ${activeMembersCount} activos · prom ${avgRosterPercent}%`
              : 'Sin grupo activo'}
          </span>
        </div>

        <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={classInput}
              onChange={(e) => setClassInput(normalizeRoomCode(e.target.value))}
              placeholder="Código de grupo (ej. CLS-4B01)"
              aria-label="Código de aula"
              className="mono"
              style={{
                flex: '1 1 180px',
                maxWidth: 240,
                minBlockSize: 38,
                padding: '6px 11px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-inset)',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
              }}
            />
            <button type="button" className="btn-primary" style={{ minBlockSize: 38 }} onClick={() => handleConnectClass(classInput)}>
              Conectar aula
            </button>
            <button type="button" className="btn-secondary" style={{ minBlockSize: 38 }} onClick={handleCreateClass}>
              Crear grupo
            </button>

            {classroomCode && (
              <>
                <button type="button" className="btn-secondary" style={{ minBlockSize: 38 }} onClick={handleCopyClassLink}>
                  <Copy size={13} aria-hidden="true" /> Copiar enlace
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minBlockSize: 38 }}
                  onClick={() => void loadRoster(classroomCode)}
                  disabled={rosterLoading}
                >
                  <RefreshCw size={13} aria-hidden="true" /> Actualizar
                </button>
                {roster.length > 0 && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ minBlockSize: 38 }}
                    onClick={() => exportClassroomRosterCsv(classroomCode, roster)}
                  >
                    <Download size={13} aria-hidden="true" /> CSV
                  </button>
                )}
              </>
            )}
          </div>

          {classroomCode && activeBroadcast && (
            <div className="pa-teacher-broadcast-banner">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Send size={13} color="var(--accent-data)" aria-hidden="true" />
                <span>
                  Emisión activa para el grupo: <strong>{activeBroadcast.label || activeBroadcast.route}</strong>
                </span>
              </span>
              <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {new Date(activeBroadcast.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}

          {rosterError && (
            <div style={{ fontSize: '0.82rem', color: 'var(--accent-danger)' }}>{rosterError}</div>
          )}

          {classroomCode && roster.length === 0 && !rosterLoading && !rosterError && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-inset)',
                border: '1px dashed var(--border-strong)',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Users size={15} color="var(--text-muted)" aria-hidden="true" />
              <span>
                Comparte el enlace <code className="mono">{buildClassShareUrl(classroomCode)}</code>. Cada alumno aparecerá aquí en tiempo real conforme avanza.
              </span>
            </div>
          )}

          {classroomCode && roster.length > 0 && (
            <>
              {/* Search + Quick Filters Toolbar */}
              <div className="pa-teacher-toolbar">
                <label className="pa-teacher-search">
                  <Search size={14} aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar alumno o sesión..."
                    aria-label="Buscar alumno"
                  />
                </label>

                <div className="pa-teacher-filters" role="group" aria-label="Filtrar listado de alumnos">
                  <button
                    type="button"
                    className={`pa-teacher-filter-btn ${rosterFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setRosterFilter('all')}
                  >
                    Todos ({roster.length})
                  </button>
                  <button
                    type="button"
                    className={`pa-teacher-filter-btn ${rosterFilter === 'online' ? 'is-active' : ''}`}
                    onClick={() => setRosterFilter('online')}
                  >
                    En línea ({activeMembersCount})
                  </button>
                  <button
                    type="button"
                    className={`pa-teacher-filter-btn ${rosterFilter === 'behind' ? 'is-active' : ''}`}
                    onClick={() => setRosterFilter('behind')}
                  >
                    &lt;50% ({behindMembersCount})
                  </button>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="pa-teacher-table">
                  <thead>
                    <tr>
                      <th>
                        <button type="button" className="pa-teacher-sort-btn" onClick={() => toggleSort('studentName')}>
                          Estudiante <ArrowUpDown size={12} aria-hidden="true" />
                        </button>
                      </th>
                      <th>
                        <button type="button" className="pa-teacher-sort-btn" onClick={() => toggleSort('totalPercent')}>
                          Avance <ArrowUpDown size={12} aria-hidden="true" />
                        </button>
                      </th>
                      <th>Sesión actual</th>
                      <th>
                        <button type="button" className="pa-teacher-sort-btn" onClick={() => toggleSort('diagnosticsSolved')}>
                          Diagnóstico <ArrowUpDown size={12} aria-hidden="true" />
                        </button>
                      </th>
                      <th>Examen</th>
                      <th>
                        <button type="button" className="pa-teacher-sort-btn" onClick={() => toggleSort('updatedAt')}>
                          Estado <ArrowUpDown size={12} aria-hidden="true" />
                        </button>
                      </th>
                      <th aria-label="Acciones" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRoster.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '18px 12px' }}>
                          Ningún alumno coincide con el filtro actual.
                        </td>
                      </tr>
                    ) : (
                      filteredRoster.map((m) => {
                        const isOnline = serverNow - m.updatedAt < 120_000;
                        const agoSec = Math.max(0, Math.round((serverNow - m.updatedAt) / 1000));
                        const agoLabel =
                          agoSec < 60
                            ? `hace ${agoSec}s`
                            : agoSec < 3600
                              ? `hace ${Math.floor(agoSec / 60)}m`
                              : `hace ${Math.floor(agoSec / 3600)}h`;
                        const diagSolved = m.diagnosticsSolved ?? 0;
                        return (
                          <tr key={m.studentId}>
                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m.studentName}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div className="pa-teacher-bar" aria-hidden="true">
                                  <div className="pa-teacher-bar-fill" style={{ width: `${m.totalPercent}%` }} />
                                </div>
                                <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                                  {m.totalPercent}% ({m.completedCount}/10)
                                </span>
                              </div>
                            </td>
                            <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                              {m.currentStage || 'Resumen'}
                            </td>
                            <td className="mono" style={{ fontSize: '0.78rem', color: diagSolved >= 9 ? 'var(--accent-mem)' : 'var(--text-secondary)' }}>
                              {diagSolved}/9
                            </td>
                            <td className="mono" style={{ fontSize: '0.78rem' }}>
                              {m.finalExamScore !== null ? `${m.finalExamScore}/8` : '—'}
                            </td>
                            <td>
                              <span className={`classroom-status ${isOnline ? 'online' : ''}`}>
                                <span className="classroom-dot" />
                                {isOnline ? 'Activo' : agoLabel}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className="icon-btn"
                                style={{ minBlockSize: 28, width: 28, padding: 0 }}
                                title="Quitar de la lista"
                                aria-label={`Quitar a ${m.studentName}`}
                                onClick={() => void handleRemoveStudent(m.studentId)}
                              >
                                <Trash2 size={13} aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Underline Module Tabs */}
      <div className="underline-tabs" role="tablist" aria-label="Módulos del plan docente">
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="stage-icon-badge">
                      <StageIcon size={16} aria-hidden="true" />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {String(stage.order).padStart(2, '0')}
                        </span>
                        <strong style={{ fontSize: '0.98rem' }}>{stage.humanTitle}</strong>
                        <span className="badge copper">
                          <Clock size={11} aria-hidden="true" /> 40 min
                        </span>
                        {done && (
                          <span className="badge done">
                            <CheckCircle2 size={11} aria-hidden="true" /> Impartida
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {stage.shortTitle} · Objetivos verificados: {doneObjs}/{stage.teacher.objectives.length}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {classroomCode && onBroadcastStage && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ minBlockSize: 36, padding: '5px 11px', fontSize: '0.8rem' }}
                        onClick={() =>
                          onBroadcastStage(
                            stage.id,
                            `Clase ${String(stage.order).padStart(2, '0')} · ${stage.humanTitle}`
                          )
                        }
                        title="Enviar esta clase a todos los alumnos conectados en el aula"
                      >
                        <Send size={13} aria-hidden="true" /> Enviar al grupo
                      </button>
                    )}
                    <button
                      type="button"
                      className={isNext ? 'btn-copper' : 'btn-secondary'}
                      style={{ minBlockSize: 36, padding: '5px 12px', fontSize: '0.8rem' }}
                      onClick={() => onStartClass(stage.id)}
                    >
                      Dar Clase {String(stage.order).padStart(2, '0')} <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* 4-Block Precision Session Timeline */}
                <div className="schedule-grid">
                  {rich.classTimeline.map((blk) => (
                    <div key={blk.minuteRange} className="schedule-slot">
                      <div className="mono" style={{ color: 'var(--accent-data)', fontWeight: 600, fontSize: '0.76rem', marginBottom: 3 }}>
                        {blk.minuteRange} · {blk.phase}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', lineHeight: 1.45, fontSize: '0.82rem' }}>
                        {blk.activity}
                      </div>
                    </div>
                  ))}
                </div>

                {note && (
                  <div className="analogy-box" style={{ padding: '8px 12px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <FileText size={14} style={{ flexShrink: 0 }} aria-hidden="true" />
                    <span>
                      <strong>Nota docente:</strong> {note}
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
