import { Suspense, lazy, useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Database,
  Download,
  FlaskConical,
  HelpCircle,
  Laptop,
  Layers,
  Menu,
  Monitor,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { CURRICULUM_STAGES } from './data/curriculum';
import { COURSE_MODULES, STAGE_ICONS, type CourseModuleGroup } from './data/stageMeta';
import type { StageId } from './types';
import { AnatomyLab } from './components/labs/AnatomyLab';
import { PowerSupplyLab } from './components/labs/PowerSupplyLab';
import { BinaryLogicLab } from './components/labs/BinaryLogicLab';
import { CpuCycleLab } from './components/labs/CpuCycleLab';
import { ThermalCoolingLab } from './components/labs/ThermalCoolingLab';
import { MemoryHierarchyLab } from './components/labs/MemoryHierarchyLab';
import { BusesGpuLab } from './components/labs/BusesGpuLab';
import { PcBuilderLab } from './components/labs/PcBuilderLab';
import { MotherboardAssemblyActivity } from './components/labs/MotherboardAssemblyActivity';
import { TroubleshootingLab } from './components/labs/TroubleshootingLab';
import { QuizPanel } from './components/QuizPanel';
import { CourseMapView } from './components/CourseMapView';
import { ClassesHubView } from './components/ClassesHubView';
import { GlossaryView } from './components/GlossaryView';
import { TheorySlides } from './components/TheorySlides';
import { FlashcardsView } from './components/FlashcardsView';
import { AppSidebar, SidebarToggleIcon, type SidebarRouteId } from './components/AppSidebar';
import { WelcomeView } from './components/WelcomeView';
import type { Flow3DMode, Part3DId } from './components/three/pcParts3D';
import { playClick, playSuccess, setSoundMuted } from './utils/soundFx';

const Pc3DViewer = lazy(() =>
  import('./components/three/Pc3DViewer').then((m) => ({ default: m.Pc3DViewer }))
);
const Laptop3DViewer = lazy(() =>
  import('./components/three/Laptop3DViewer').then((m) => ({ default: m.Laptop3DViewer }))
);

function Studio3DFallback({ label = 'Cargando motor WebGL 3D...' }: { label?: string }) {
  return (
    <div
      className="workbench-sheet"
      style={{
        minBlockSize: 520,
        display: 'grid',
        placeItems: 'center',
        color: 'var(--text-secondary)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.84rem',
      }}
    >
      {label}
    </div>
  );
}

type ViewTab = 'theory' | 'lab' | 'quiz';
type VisualDimension = '3d' | '2d';
type MainRoute = 'home' | 'classes' | 'stage' | 'studio3d' | 'flashcards' | 'tech' | 'glossary';
type ThemeMode = 'light';

interface PersistedState {
  theme: ThemeMode;
  muted: boolean;
  completedStages: StageId[];
  solvedDiagnostics: string[];
  completed3DTasks: string[];
}

const STORAGE_KEY = 'pc-arch-lab-progress-v1';

function loadProgress(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        theme: 'light',
        muted: false,
        completedStages: [],
        solvedDiagnostics: [],
        completed3DTasks: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validIds = new Set(CURRICULUM_STAGES.map((s) => s.id));
    return {
      theme: 'light',
      muted: Boolean(parsed.muted),
      completedStages: (parsed.completedStages ?? []).filter((id) => validIds.has(id)),
      solvedDiagnostics: Array.isArray(parsed.solvedDiagnostics)
        ? parsed.solvedDiagnostics.filter((id): id is string => typeof id === 'string')
        : [],
      completed3DTasks: Array.isArray(parsed.completed3DTasks)
        ? parsed.completed3DTasks.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return {
      theme: 'light',
      muted: false,
      completedStages: [],
      solvedDiagnostics: [],
      completed3DTasks: [],
    };
  }
}

function renderLab2D(stageId: StageId) {
  switch (stageId) {
    case 'anatomy':
      return <AnatomyLab />;
    case 'power-safety':
      return <PowerSupplyLab />;
    case 'binary-data':
      return <BinaryLogicLab section="binary" />;
    case 'logic-gates':
      return <BinaryLogicLab section="gates" />;
    case 'cpu-cycle':
      return <CpuCycleLab />;
    case 'cooling-thermal':
      return <ThermalCoolingLab />;
    case 'memory-ram':
      return <MemoryHierarchyLab section="ram" />;
    case 'storage-nvme':
      return <MemoryHierarchyLab section="storage" />;
    case 'buses-gpu':
      return <BusesGpuLab />;
    case 'pc-builder':
      return <PcBuilderLab />;
  }
}

const STAGE_3D_PRESETS: Record<StageId, { part: Part3DId; flow: Flow3DMode; defaultDim: VisualDimension }> = {
  anatomy: { part: 'overview', flow: 'none', defaultDim: '3d' },
  'power-safety': { part: 'psu', flow: 'power', defaultDim: '3d' },
  'binary-data': { part: 'cpu', flow: 'compute', defaultDim: '2d' },
  'logic-gates': { part: 'cpu', flow: 'compute', defaultDim: '2d' },
  'cpu-cycle': { part: 'cpu', flow: 'compute', defaultDim: '2d' },
  'cooling-thermal': { part: 'cooler', flow: 'airflow', defaultDim: '3d' },
  'memory-ram': { part: 'ram', flow: 'compute', defaultDim: '2d' },
  'storage-nvme': { part: 'ssd', flow: 'load', defaultDim: '3d' },
  'buses-gpu': { part: 'gpu', flow: 'graphics', defaultDim: '2d' },
  'pc-builder': { part: 'overview', flow: 'power', defaultDim: '3d' },
};

const VALID_ROUTES = new Set<MainRoute>([
  'home',
  'classes',
  'stage',
  'studio3d',
  'flashcards',
  'tech',
  'glossary',
]);

function parseHashLocation(): { route: MainRoute; stageId?: StageId } {
  if (typeof window === 'undefined') return { route: 'home' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home' };
  const [head, sub] = raw.split('/');
  if (head === 'stage' && sub) {
    const found = CURRICULUM_STAGES.find((s) => s.id === sub);
    if (found) return { route: 'stage', stageId: found.id };
  }
  if (VALID_ROUTES.has(head as MainRoute) && head !== 'stage') {
    return { route: head as MainRoute };
  }
  return { route: 'home' };
}

const WELCOMED_STORAGE_KEY = 'pa-workbench-welcomed-v1';

function shouldShowInitialWelcome(initialProgress: PersistedState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (hash === 'welcome') return true;
    if (hash && hash !== 'home') return false;
    if (initialProgress.completedStages.length > 0) return false;
    return window.localStorage.getItem(WELCOMED_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
}

export function App() {
  const initialHash = parseHashLocation();
  const [progress, setProgress] = useState<PersistedState>(() => loadProgress());
  const [showWelcome, setShowWelcome] = useState<boolean>(() => shouldShowInitialWelcome(progress));
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [route, setRoute] = useState<MainRoute>(initialHash.route);
  const [selectedModuleId, setSelectedModuleId] = useState<CourseModuleGroup['id']>('mod1');
  const [studioDevice, setStudioDevice] = useState<'desktop' | 'laptop'>('desktop');
  const [studioPreset, setStudioPreset] = useState<{ part: Part3DId; flow: Flow3DMode }>({
    part: 'overview',
    flow: 'none',
  });
  const [activeStageId, setActiveStageId] = useState<StageId>(initialHash.stageId ?? 'anatomy');
  const [activeTab, setActiveTab] = useState<ViewTab>('theory');
  const [visualDim, setVisualDim] = useState<VisualDimension>(
    STAGE_3D_PRESETS[initialHash.stageId ?? 'anatomy'].defaultDim
  );
  const [backupOpen, setBackupOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = 'light';
  }, []);

  useEffect(() => {
    setSoundMuted(progress.muted);
  }, [progress.muted]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    if (showWelcome) return;
    const desiredHash = route === 'stage' ? `#stage/${activeStageId}` : `#${route}`;
    if (window.location.hash !== desiredHash) {
      window.history.replaceState(null, '', desiredHash);
    }
  }, [route, activeStageId, showWelcome]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#welcome') {
        setShowWelcome(true);
        return;
      }
      const parsed = parseHashLocation();
      setShowWelcome(false);
      setRoute(parsed.route);
      if (parsed.stageId) {
        setActiveStageId(parsed.stageId);
        setVisualDim(STAGE_3D_PRESETS[parsed.stageId].defaultDim);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBackupOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeStage = CURRICULUM_STAGES.find((s) => s.id === activeStageId)!;
  const ActiveStageIcon = STAGE_ICONS[activeStage.id];
  const activeIndex = CURRICULUM_STAGES.findIndex((s) => s.id === activeStageId);
  const nextStage = CURRICULUM_STAGES[activeIndex + 1];

  const totalPercent = CURRICULUM_STAGES.reduce((sum, stage) => {
    if (!progress.completedStages.includes(stage.id)) return sum;
    return sum + (stage.percentEnd - stage.percentStart);
  }, 0);

  const isStageCompleted = progress.completedStages.includes(activeStage.id);

  const openStage = (id: StageId, tab: ViewTab = 'theory') => {
    playClick();
    setActiveStageId(id);
    setActiveTab(tab);
    setVisualDim(STAGE_3D_PRESETS[id].defaultDim);
    const parentMod = COURSE_MODULES.find((m) => m.stageIds.includes(id));
    if (parentMod) setSelectedModuleId(parentMod.id);
    setRoute('stage');
  };

  const openModule = (modId: CourseModuleGroup['id']) => {
    playClick();
    setSelectedModuleId(modId);
    setRoute('classes');
  };

  const navigateTo = (target: MainRoute) => {
    playClick();
    setMobileNavOpen(false);
    setRoute(target);
  };

  const markStageCompleted = (id: StageId) => {
    if (progress.completedStages.includes(id)) return;
    playSuccess();
    const st = CURRICULUM_STAGES.find((s) => s.id === id);
    setProgress((prev) => ({
      ...prev,
      completedStages: [...prev.completedStages, id],
    }));
    if (st) {
      setToastMessage(`Etapa ${String(st.order).padStart(2, '0')} completada (+10 % de avance).`);
    }
  };

  const toggleMute = () => {
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      setSoundMuted(nextMuted);
      if (!nextMuted) playClick();
      return { ...prev, muted: nextMuted };
    });
  };

  const exportBackupJson = () => {
    playSuccess();
    const payload = {
      app: 'PA Workbench',
      exportedAt: new Date().toISOString(),
      data: progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pa-workbench-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToastMessage('Respaldo local exportado (.json).');
    setBackupOpen(false);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as { data?: Partial<PersistedState> } & Partial<PersistedState>;
        const incoming = parsed.data ?? parsed;
        const validIds = new Set(CURRICULUM_STAGES.map((s) => s.id));
        setProgress((prev) => ({
          ...prev,
          theme: 'light',
          muted: Boolean(incoming.muted),
          completedStages: Array.isArray(incoming.completedStages)
            ? incoming.completedStages.filter((id) => validIds.has(id))
            : prev.completedStages,
          solvedDiagnostics: Array.isArray(incoming.solvedDiagnostics)
            ? incoming.solvedDiagnostics.filter((id): id is string => typeof id === 'string')
            : prev.solvedDiagnostics,
          completed3DTasks: Array.isArray(incoming.completed3DTasks)
            ? incoming.completed3DTasks.filter((id): id is string => typeof id === 'string')
            : prev.completed3DTasks,
        }));
        playSuccess();
        setToastMessage('Respaldo importado correctamente.');
        setBackupOpen(false);
      } catch {
        setToastMessage('Archivo de respaldo inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resetAllProgress = () => {
    if (window.confirm('¿Reiniciar todo el progreso a 0 %?')) {
      setProgress((prev) => ({
        ...prev,
        completedStages: [],
        solvedDiagnostics: [],
        completed3DTasks: [],
      }));
      setBackupOpen(false);
      setRoute('home');
    }
  };

  const currentBreadcrumb = (() => {
    switch (route) {
      case 'home':
        return 'Resumen';
      case 'classes':
        return 'Etapas';
      case 'stage':
        return `Etapa ${String(activeStage.order).padStart(2, '0')} · ${activeStage.humanTitle}`;
      case 'studio3d':
        return studioDevice === 'laptop' ? 'Estudio 3D · Laptop 14"' : 'Estudio 3D · Torre ATX';
      case 'tech':
        return 'Diagnóstico Técnico';
      case 'flashcards':
        return 'Flashcards';
      case 'glossary':
        return 'Glosario Técnico';
    }
  })();

  const markDiagnosticSolved = useCallback((caseId: string) => {
    setProgress((prev) =>
      prev.solvedDiagnostics.includes(caseId)
        ? prev
        : { ...prev, solvedDiagnostics: [...prev.solvedDiagnostics, caseId] }
    );
  }, []);

  const mark3DTaskCompleted = useCallback((taskId: 'atx-build' | 'laptop-maint') => {
    setProgress((prev) => {
      if (prev.completed3DTasks.includes(taskId)) return prev;
      return { ...prev, completed3DTasks: [...prev.completed3DTasks, taskId] };
    });
    setToastMessage(
      taskId === 'atx-build'
        ? 'Armado 3D Torre ATX registrado.'
        : 'Protocolo de mantenimiento Laptop 14" registrado.'
    );
  }, []);

  const sidebarNavId = useId();
  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((c) => !c);
  }, []);
  const handleCloseMobileNav = useCallback(() => {
    setMobileNavOpen(false);
  }, []);
  const activeSidebarId: SidebarRouteId = route === 'stage' ? 'classes' : route;

  const dismissWelcome = useCallback(() => {
    try {
      window.localStorage.setItem(WELCOMED_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setShowWelcome(false);
  }, []);

  if (showWelcome) {
    return (
      <WelcomeView
        playIntro
        onEnter={() => {
          playClick();
          setRoute('home');
          dismissWelcome();
        }}
        onOpenStudioPreview={(device) => {
          playClick();
          setStudioDevice(device);
          setStudioPreset({ part: 'overview', flow: 'none' });
          setRoute('studio3d');
          dismissWelcome();
        }}
        onOpenDiagnosticsPreview={() => {
          playClick();
          setRoute('tech');
          dismissWelcome();
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="desktop-frame">
        {mobileNavOpen && (
          <div
            className="mobile-nav-backdrop"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Collapsible Sidebar */}
        <AppSidebar
          navId={sidebarNavId}
          activeId={activeSidebarId}
          expanded={!sidebarCollapsed}
          mobileOpen={mobileNavOpen}
          totalPercent={totalPercent}
          muted={progress.muted}
          onSelect={(id) => {
            if (id === 'studio3d') {
              setStudioPreset({ part: 'overview', flow: 'none' });
            }
            navigateTo(id);
          }}
          onToggleExpanded={handleToggleSidebar}
          onCloseMobile={handleCloseMobileNav}
          onToggleMute={toggleMute}
          onOpenBackup={() => {
            playClick();
            setBackupOpen(true);
          }}
        />

        {/* Right Main Column */}
        <div className="app-main-column">
          {/* Precision Context Toolbar */}
          <header className="app-subbar">
            <div className="subbar-crumb">
              <button
                type="button"
                className="pa-sb-desktop-toggle"
                aria-expanded={!sidebarCollapsed}
                aria-controls={sidebarNavId}
                aria-label={sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
                onClick={handleToggleSidebar}
              >
                <SidebarToggleIcon />
              </button>
              <button
                type="button"
                className="icon-btn mobile-menu-btn"
                onClick={() => {
                  playClick();
                  setMobileNavOpen((o) => !o);
                }}
                aria-label="Abrir menú de navegación"
                aria-expanded={mobileNavOpen}
              >
                <Menu size={16} />
              </button>
              {route === 'stage' ? (
                <button
                  type="button"
                  className="icon-btn"
                  style={{ minBlockSize: 28, padding: '3px 8px' }}
                  onClick={() => navigateTo('classes')}
                >
                  <ArrowLeft size={13} /> Etapas
                </button>
              ) : (
                <span className="subbar-crumb-root">PA WORKBENCH /</span>
              )}
              <span>{currentBreadcrumb}</span>
            </div>

            <div className="topbar-actions">
              <button
                type="button"
                className="progress-chip"
                onClick={() => navigateTo('classes')}
                title="Avance del recorrido"
              >
                <div className="progress-chip-bar" aria-hidden="true">
                  <div className="progress-chip-fill" style={{ width: `${totalPercent}%` }} />
                </div>
                <span className="mono" style={{ color: 'var(--accent-mem)' }}>{totalPercent}%</span>
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <div className="workspace-body">
            <main className="main-content">
              {route === 'home' && (
                <CourseMapView
                  completedStages={progress.completedStages}
                  totalPercent={totalPercent}
                  solvedDiagnosticsCount={progress.solvedDiagnostics.length}
                  completed3DTasks={progress.completed3DTasks}
                  onOpenStage={(id, tab) => openStage(id, tab)}
                  onOpenModule={openModule}
                  onOpenStudio3D={() => {
                    setStudioPreset({ part: 'overview', flow: 'none' });
                    navigateTo('studio3d');
                  }}
                  onOpenFlashcards={() => navigateTo('flashcards')}
                  onOpenTechMode={() => navigateTo('tech')}
                  onOpenGlossary={() => navigateTo('glossary')}
                />
              )}

              {route === 'classes' && (
                <ClassesHubView
                  selectedModuleId={selectedModuleId}
                  onSelectModule={(m) => {
                    playClick();
                    setSelectedModuleId(m);
                  }}
                  completedStages={progress.completedStages}
                  onOpenStage={(id, tab) => openStage(id, tab)}
                />
              )}

              {route === 'studio3d' && (
                <div className="activity-stack view-enter">
                  <div className="visual-mode-bar" style={{ justifyContent: 'flex-end' }}>
                    <div className="mode-switch" role="group" aria-label="Elegir modelo 3D">
                      <button
                        type="button"
                        className={`mode-btn ${studioDevice === 'desktop' ? 'active-student' : ''}`}
                        onClick={() => {
                          playClick();
                          setStudioDevice('desktop');
                        }}
                      >
                        <Monitor size={14} /> Torre ATX
                      </button>
                      <button
                        type="button"
                        className={`mode-btn ${studioDevice === 'laptop' ? 'active-student' : ''}`}
                        onClick={() => {
                          playClick();
                          setStudioDevice('laptop');
                        }}
                      >
                        <Laptop size={14} /> Laptop 14&quot;
                      </button>
                    </div>
                  </div>

                  <Suspense fallback={<Studio3DFallback />}>
                    {studioDevice === 'desktop' ? (
                      <Pc3DViewer
                        key={`${studioPreset.part}-${studioPreset.flow}`}
                        initialPart={studioPreset.part}
                        initialFlow={studioPreset.flow}
                        theme={progress.theme}
                        onCompleteBuild={() => mark3DTaskCompleted('atx-build')}
                      />
                    ) : (
                      <Laptop3DViewer
                        theme={progress.theme}
                        onCompleteMaint={() => mark3DTaskCompleted('laptop-maint')}
                      />
                    )}
                  </Suspense>
                </div>
              )}

              {route === 'tech' && (
                <div className="activity-stack view-enter">
                  <TroubleshootingLab
                    persistedSolvedIds={progress.solvedDiagnostics}
                    onSolveCase={markDiagnosticSolved}
                  />
                </div>
              )}

              {route === 'flashcards' && <FlashcardsView />}

              {route === 'glossary' && <GlossaryView />}

              {route === 'stage' && (
                <div key={activeStage.id} className="activity-stack view-enter">
                  <section className="lesson-header-clean">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                      <div className="stage-icon-badge lg">
                        <ActiveStageIcon size={20} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--accent-data)', textTransform: 'uppercase' }}>
                            Etapa {String(activeStage.order).padStart(2, '0')} / {CURRICULUM_STAGES.length}
                          </span>
                          <span className="stage-pill">
                            {activeStage.percentStart}% → {activeStage.percentEnd}%
                          </span>
                          {isStageCompleted && (
                            <span className="badge done">
                              <CheckCircle2 size={12} /> Completada
                            </span>
                          )}
                        </div>
                        <h2 className="lesson-title">{activeStage.humanTitle}</h2>
                      </div>
                    </div>
                    <p className="lesson-summary">{activeStage.summary}</p>
                  </section>

                  {/* Guided 3-Step Bar */}
                  <div className="guided-stepper" role="tablist" aria-label="Secciones de la etapa">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'theory'}
                      className={`step-tab ${activeTab === 'theory' ? 'active' : ''}`}
                      onClick={() => {
                        playClick();
                        setActiveTab('theory');
                      }}
                    >
                      <span className="step-num-dot">01</span>
                      <BookOpen size={15} /> Teoría y Fundamentos
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'lab'}
                      className={`step-tab ${activeTab === 'lab' ? 'active' : ''}`}
                      onClick={() => {
                        playClick();
                        setActiveTab('lab');
                      }}
                    >
                      <span className="step-num-dot">02</span>
                      <FlaskConical size={15} /> Laboratorio
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'quiz'}
                      className={`step-tab ${activeTab === 'quiz' ? 'active' : ''}`}
                      onClick={() => {
                        playClick();
                        setActiveTab('quiz');
                      }}
                    >
                      <span className="step-num-dot">03</span>
                      <HelpCircle size={15} /> Comprobación
                    </button>
                  </div>

                  {activeTab === 'theory' && <TheorySlides key={activeStage.id} concepts={activeStage.concepts} />}

                  {activeTab === 'lab' && (
                    <div className="activity-stack view-enter">
                      <div className="visual-mode-bar">
                        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                          {visualDim === '3d'
                            ? 'Modelo 3D enfocado en el hardware de esta etapa'
                            : 'Simulador interactivo 2D de la etapa'}
                        </span>
                        <div className="mode-switch" role="group" aria-label="Cambiar entre 3D y 2D">
                          <button
                            type="button"
                            className={`mode-btn ${visualDim === '3d' ? 'active-student' : ''}`}
                            onClick={() => {
                              playClick();
                              setVisualDim('3d');
                            }}
                          >
                            <Box size={14} /> Vista 3D
                          </button>
                          <button
                            type="button"
                            className={`mode-btn ${visualDim === '2d' ? 'active-student' : ''}`}
                            onClick={() => {
                              playClick();
                              setVisualDim('2d');
                            }}
                          >
                            <Layers size={14} /> Simulador 2D
                          </button>
                        </div>
                      </div>

                      {visualDim === '3d' ? (
                        <Suspense fallback={<Studio3DFallback />}>
                          <Pc3DViewer
                            key={`stage3d-${activeStage.id}`}
                            initialPart={STAGE_3D_PRESETS[activeStage.id].part}
                            initialFlow={STAGE_3D_PRESETS[activeStage.id].flow}
                            compact
                            theme={progress.theme}
                            onCompleteBuild={() => mark3DTaskCompleted('atx-build')}
                          />
                        </Suspense>
                      ) : (
                        renderLab2D(activeStage.id)
                      )}
                    </div>
                  )}

                  {activeTab === 'quiz' && (
                    <div className="activity-stack view-enter">
                      {(activeStage.id === 'anatomy' || activeStage.id === 'pc-builder') && (
                        <MotherboardAssemblyActivity />
                      )}
                      <QuizPanel
                        key={activeStage.id}
                        stageTitle={activeStage.humanTitle}
                        questions={activeStage.quiz}
                        isCompleted={isStageCompleted}
                        onCompleteStage={() => markStageCompleted(activeStage.id)}
                      />
                    </div>
                  )}

                  {/* Footer Next Step */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {activeTab === 'theory' && 'Continúa al laboratorio interactivo para aplicar estos principios.'}
                      {activeTab === 'lab' && 'Valida tu dominio técnico en la comprobación de la etapa.'}
                      {activeTab === 'quiz' &&
                        (nextStage
                          ? `Siguiente: Etapa ${String(nextStage.order).padStart(2, '0')} · ${nextStage.humanTitle}.`
                          : 'Has completado las 10 etapas del recorrido.')}
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      {activeTab === 'theory' && (
                        <button type="button" className="btn-primary" onClick={() => setActiveTab('lab')}>
                          Ir al Laboratorio <ArrowRight size={15} />
                        </button>
                      )}
                      {activeTab === 'lab' && (
                        <button type="button" className="btn-primary" onClick={() => setActiveTab('quiz')}>
                          Ir a Comprobación <ArrowRight size={15} />
                        </button>
                      )}
                      {activeTab === 'quiz' &&
                        (nextStage ? (
                          <button type="button" className="btn-primary" onClick={() => openStage(nextStage.id, 'theory')}>
                            Etapa {String(nextStage.order).padStart(2, '0')}: {nextStage.shortTitle} <ArrowRight size={15} />
                          </button>
                        ) : (
                          <button type="button" className="btn-success" onClick={() => navigateTo('home')}>
                            Volver al Resumen <ArrowRight size={15} />
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Status Toast */}
      {toastMessage && (
        <div className="achievement-toast" role="status" aria-live="polite">
          <CheckCircle2 size={20} color="var(--accent-mem)" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{toastMessage}</div>
        </div>
      )}

      {/* Local Backup Modal */}
      {backupOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setBackupOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Respaldo local de progreso"
        >
          <div className="modal-card" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Database size={17} color="var(--accent-data)" />
                <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Respaldo Local</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setBackupOpen(false)} aria-label="Cerrar">
                <X size={15} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
                Exporta o restaura tu avance de etapas, prácticas 3D y diagnósticos en un archivo local `.json`.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button type="button" className="btn-secondary" onClick={exportBackupJson}>
                  <Download size={14} /> Exportar .json
                </button>
                <button type="button" className="btn-secondary" onClick={() => importInputRef.current?.click()}>
                  <Upload size={14} /> Importar .json
                </button>
              </div>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={handleImportBackup}
              />

              <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ width: '100%', borderColor: 'rgba(180, 35, 24, 0.35)', color: 'var(--accent-danger)' }}
                  onClick={resetAllProgress}
                >
                  <RotateCcw size={14} /> Reiniciar progreso a 0 %
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
