import { Suspense, lazy, useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Copy,
  Download,
  Eye,
  EyeOff,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Laptop,
  Layers,
  Menu,
  Monitor,
  Pause,
  PenTool,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Upload,
  User,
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
import { TeacherPanel } from './components/TeacherPanel';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import { WhiteboardOverlay } from './components/WhiteboardOverlay';
import { CourseMapView } from './components/CourseMapView';
import { ClassesHubView } from './components/ClassesHubView';
import { GlossaryView } from './components/GlossaryView';
import { TheorySlides } from './components/TheorySlides';
import { CertificateView } from './components/CertificateView';
import { FlashcardsView } from './components/FlashcardsView';
import { AppSidebar, SidebarToggleIcon, type SidebarRouteId } from './components/AppSidebar';
import { CommandPalette } from './components/CommandPalette';
import { WelcomeView } from './components/WelcomeView';
import type { Flow3DMode, Part3DId } from './components/three/pcParts3D';
import { playClick, playSuccess, setSoundMuted } from './utils/soundFx';
import {
  CLASSROOM_CODE_STORAGE_KEY,
  CLOUD_ROOM_STORAGE_KEY,
  broadcastClassroomView,
  buildClassShareUrl,
  buildShareUrl,
  fetchClassroomBroadcast,
  generateClassCode,
  generateRoomCode,
  getOrCreateStudentUid,
  isValidRoomCode,
  normalizeRoomCode,
  pullCloudRoom,
  pushCloudRoom,
  reportClassroomProgress,
  type ClassroomBroadcast,
  type CloudSyncStatus,
} from './utils/cloudSync';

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

type ViewTab = 'lab' | 'theory' | 'quiz';
type VisualDimension = '3d' | '2d';
type MainRoute = 'home' | 'classes' | 'stage' | 'studio3d' | 'flashcards' | 'tech' | 'glossary' | 'certificate';
type ThemeMode = 'light';

interface PersistedState {
  studentName: string;
  theme: ThemeMode;
  muted: boolean;
  completedStages: StageId[];
  finalExamScore: number | null;
  solvedDiagnostics: string[];
  completed3DTasks: string[];
  teacherNotes: Record<string, string>;
  checkedObjectives: Record<string, string[]>;
}

const STORAGE_KEY = 'pc-arch-lab-progress-v1';

function loadProgress(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        studentName: '',
        theme: 'light',
        muted: false,
        completedStages: [],
        finalExamScore: null,
        solvedDiagnostics: [],
        completed3DTasks: [],
        teacherNotes: {},
        checkedObjectives: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validIds = new Set(CURRICULUM_STAGES.map((s) => s.id));
    return {
      studentName: parsed.studentName ?? '',
      theme: 'light',
      muted: Boolean(parsed.muted),
      completedStages: (parsed.completedStages ?? []).filter((id) => validIds.has(id)),
      finalExamScore: typeof parsed.finalExamScore === 'number' ? parsed.finalExamScore : null,
      solvedDiagnostics: Array.isArray(parsed.solvedDiagnostics)
        ? parsed.solvedDiagnostics.filter((id): id is string => typeof id === 'string')
        : [],
      completed3DTasks: Array.isArray(parsed.completed3DTasks)
        ? parsed.completed3DTasks.filter((id): id is string => typeof id === 'string')
        : [],
      teacherNotes: parsed.teacherNotes ?? {},
      checkedObjectives: parsed.checkedObjectives ?? {},
    };
  } catch {
    return {
      studentName: '',
      theme: 'light',
      muted: false,
      completedStages: [],
      finalExamScore: null,
      solvedDiagnostics: [],
      completed3DTasks: [],
      teacherNotes: {},
      checkedObjectives: {},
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
  'certificate',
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

function getInitialCloudRoom(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalizeRoomCode(params.get('sala') ?? '');
    if (isValidRoomCode(fromUrl)) {
      window.localStorage.setItem(CLOUD_ROOM_STORAGE_KEY, fromUrl);
      const cleanUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState(null, '', cleanUrl);
      return fromUrl;
    }
    const saved = normalizeRoomCode(window.localStorage.getItem(CLOUD_ROOM_STORAGE_KEY) ?? '');
    return isValidRoomCode(saved) ? saved : '';
  } catch {
    return '';
  }
}

function getInitialClassroomCode(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalizeRoomCode(params.get('clase') ?? '');
    if (isValidRoomCode(fromUrl)) {
      window.localStorage.setItem(CLASSROOM_CODE_STORAGE_KEY, fromUrl);
      params.delete('clase');
      const remaining = params.toString();
      const cleanUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', cleanUrl);
      return fromUrl;
    }
    const saved = normalizeRoomCode(window.localStorage.getItem(CLASSROOM_CODE_STORAGE_KEY) ?? '');
    return isValidRoomCode(saved) ? saved : '';
  } catch {
    return '';
  }
}

const WELCOMED_STORAGE_KEY = 'pa-workbench-welcomed-v1';

function shouldShowInitialWelcome(initialProgress: PersistedState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (hash === 'welcome') return true;
    // Deep links (?clase=, ?sala=, or specific #routes) skip welcome for zero classroom friction
    const params = new URLSearchParams(window.location.search);
    if (params.has('clase') || params.has('sala')) return false;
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
  const [bitPaused, setBitPaused] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('pa-workbench-bit-paused') === '1';
    } catch {
      return false;
    }
  });
  const toggleBitPaused = useCallback(() => {
    setBitPaused((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('pa-workbench-bit-paused', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);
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
  const [activeTab, setActiveTab] = useState<ViewTab>('lab');
  const [visualDim, setVisualDim] = useState<VisualDimension>(
    STAGE_3D_PRESETS[initialHash.stageId ?? 'anatomy'].defaultDim
  );
  const [teacherMode, setTeacherMode] = useState<boolean>(false);
  const [teacherScriptVisible, setTeacherScriptVisible] = useState<boolean>(true);
  const [whiteboardOpen, setWhiteboardOpen] = useState<boolean>(false);
  const [backupOpen, setBackupOpen] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [selectedDiagCaseId, setSelectedDiagCaseId] = useState<string | null>(null);
  const [glossaryInitialQuery, setGlossaryInitialQuery] = useState<string>('');
  const [classTimerSec, setClassTimerSec] = useState<number>(40 * 60);
  const [classTimerRunning, setClassTimerRunning] = useState<boolean>(false);
  const [followTeacher, setFollowTeacher] = useState<boolean>(true);
  const lastBroadcastTsRef = useRef<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Real-time Cloudflare D1 Cloud Sync & Live Classroom state
  const [cloudRoom, setCloudRoom] = useState<string>(() => getInitialCloudRoom());
  const [roomInput, setRoomInput] = useState<string>(() => getInitialCloudRoom());
  const [classroomCode, setClassroomCode] = useState<string>(() => getInitialClassroomCode());
  const [classInputModal, setClassInputModal] = useState<string>(() => getInitialClassroomCode());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(() =>
    getInitialCloudRoom() ? 'syncing' : 'offline'
  );
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const studentUidRef = useRef<string>(getOrCreateStudentUid());
  const isApplyingRemoteRef = useRef<boolean>(false);
  const lastRevisionRef = useRef<number>(0);
  const hasHydratedRoomRef = useRef<boolean>(false);
  const progressRef = useRef<PersistedState>(progress);
  progressRef.current = progress;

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

  // Keep URL hash in sync with current route & stage for browser refresh & back/forward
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

  const applyRemotePayload = (incoming: Partial<PersistedState>, revision?: number) => {
    const validIds = new Set(CURRICULUM_STAGES.map((s) => s.id));
    isApplyingRemoteRef.current = true;
    if (typeof revision === 'number') {
      lastRevisionRef.current = revision;
    }
    setProgress((prev) => ({
      ...prev,
      studentName: typeof incoming.studentName === 'string' ? incoming.studentName : prev.studentName,
      theme: 'light',
      muted: typeof incoming.muted === 'boolean' ? incoming.muted : prev.muted,
      completedStages: Array.isArray(incoming.completedStages)
        ? incoming.completedStages.filter((id) => validIds.has(id as StageId)) as StageId[]
        : prev.completedStages,
      finalExamScore: typeof incoming.finalExamScore === 'number' ? incoming.finalExamScore : null,
      solvedDiagnostics: Array.isArray(incoming.solvedDiagnostics)
        ? incoming.solvedDiagnostics.filter((id): id is string => typeof id === 'string')
        : prev.solvedDiagnostics,
      completed3DTasks: Array.isArray(incoming.completed3DTasks)
        ? incoming.completed3DTasks.filter((id): id is string => typeof id === 'string')
        : prev.completed3DTasks,
      teacherNotes:
        incoming.teacherNotes && typeof incoming.teacherNotes === 'object'
          ? incoming.teacherNotes
          : prev.teacherNotes,
      checkedObjectives:
        incoming.checkedObjectives && typeof incoming.checkedObjectives === 'object'
          ? incoming.checkedObjectives
          : prev.checkedObjectives,
    }));
    window.setTimeout(() => {
      isApplyingRemoteRef.current = false;
    }, 60);
  };

  const formatSyncClock = () =>
    new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

  // Initial pull when connecting to a Cloud Room + 12s visibility-aware background polling
  useEffect(() => {
    if (!cloudRoom) {
      setCloudStatus('offline');
      hasHydratedRoomRef.current = false;
      lastRevisionRef.current = 0;
      return;
    }

    let cancelled = false;
    hasHydratedRoomRef.current = false;

    const initialSync = async () => {
      setCloudStatus('syncing');
      try {
        const res = await pullCloudRoom(cloudRoom);
        if (cancelled) return;
        if (res.exists && res.data) {
          applyRemotePayload(res.data as Partial<PersistedState>, res.revision ?? 1);
          setLastSyncTime(formatSyncClock());
          setCloudStatus('synced');
        } else {
          // Initialize brand-new cloud room with current local progress
          const pushed = await pushCloudRoom(cloudRoom, progressRef.current);
          if (cancelled) return;
          lastRevisionRef.current = pushed.revision;
          setLastSyncTime(formatSyncClock());
          setCloudStatus('synced');
        }
        hasHydratedRoomRef.current = true;
      } catch {
        if (!cancelled) {
          setCloudStatus('error');
          hasHydratedRoomRef.current = true;
        }
      }
    };

    void initialSync();

    const pollId = window.setInterval(async () => {
      if (cancelled || document.hidden || !hasHydratedRoomRef.current) return;
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      try {
        const res = await pullCloudRoom(cloudRoom);
        if (cancelled || !res.exists || !res.data) return;
        if (typeof res.revision === 'number' && res.revision > lastRevisionRef.current) {
          applyRemotePayload(res.data as Partial<PersistedState>, res.revision);
          setLastSyncTime(formatSyncClock());
          setCloudStatus('synced');
        }
      } catch {
        // Keep last state silently during transient offline polling
      }
    }, 12000);

    return () => {
      cancelled = true;
      window.clearInterval(pollId);
    };
  }, [cloudRoom]);

  // Debounced auto-push on local progress edits when connected to Cloud Room
  useEffect(() => {
    if (!cloudRoom || !hasHydratedRoomRef.current || isApplyingRemoteRef.current) return;
    if (!isOnline) {
      setCloudStatus('offline');
      return;
    }
    setCloudStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        const pushed = await pushCloudRoom(cloudRoom, progress);
        lastRevisionRef.current = pushed.revision;
        setLastSyncTime(formatSyncClock());
        setCloudStatus('synced');
      } catch {
        setCloudStatus('error');
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [progress, cloudRoom, isOnline]);

  // Network online/offline listeners (PWA offline resilience + auto-flush on reconnect)
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      if (cloudRoom) {
        void pushCloudRoom(cloudRoom, progressRef.current)
          .then((res) => {
            lastRevisionRef.current = res.revision;
            setLastSyncTime(formatSyncClock());
            setCloudStatus('synced');
          })
          .catch(() => setCloudStatus('error'));
      }
    };
    const onOffline = () => {
      setIsOnline(false);
      if (cloudRoom) setCloudStatus('offline');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [cloudRoom]);

  // Live Classroom progress reporter (Student -> Teacher Roster in Cloudflare D1)
  useEffect(() => {
    if (!classroomCode || teacherMode || !isOnline) return;
    const stageObj = CURRICULUM_STAGES.find((s) => s.id === activeStageId);
    const currentStageLabel =
      route === 'stage' && stageObj
        ? `Clase ${String(stageObj.order).padStart(2, '0')} · ${stageObj.shortTitle}`
        : route === 'studio3d'
        ? `Estudio 3D · ${studioDevice === 'desktop' ? 'Torre ATX' : 'Laptop'}`
        : route === 'tech'
        ? 'Diagnóstico'
        : route === 'flashcards'
        ? 'Flashcards'
        : route === 'certificate'
        ? 'Certificado'
        : route === 'classes'
        ? 'Plan de Clases'
        : 'Resumen';

    const pct = CURRICULUM_STAGES.reduce((sum, st) => {
      if (!progress.completedStages.includes(st.id)) return sum;
      return sum + (st.percentEnd - st.percentStart);
    }, 0);

    const applyTeacherBroadcast = (b?: ClassroomBroadcast | null) => {
      if (!b || !followTeacher || teacherMode) return;
      if (b.updatedAt <= lastBroadcastTsRef.current) return;
      lastBroadcastTsRef.current = b.updatedAt;
      const validRoute = b.route as MainRoute;
      if (validRoute === 'stage' && b.stageId) {
        const st = CURRICULUM_STAGES.find((s) => s.id === b.stageId);
        if (st) {
          setActiveStageId(st.id);
          setActiveTab(b.tab ?? 'lab');
          setVisualDim(STAGE_3D_PRESETS[st.id].defaultDim);
          setRoute('stage');
          setToastMessage(`Docente sincronizó: ${b.label || st.humanTitle}`);
          return;
        }
      }
      if (['home', 'classes', 'studio3d', 'flashcards', 'tech', 'glossary', 'certificate'].includes(validRoute)) {
        setRoute(validRoute);
        setToastMessage(`Docente sincronizó: ${b.label || validRoute}`);
      }
    };

    const sendReport = () => {
      if (document.hidden) return;
      void reportClassroomProgress(classroomCode, {
        studentId: studentUidRef.current,
        studentName: progress.studentName,
        completedCount: progress.completedStages.length,
        totalPercent: pct,
        currentStage: currentStageLabel,
        finalExamScore: progress.finalExamScore,
        diagnosticsSolved: progress.solvedDiagnostics.length,
      })
        .then((res) => applyTeacherBroadcast(res.broadcast))
        .catch(() => {
          // Retry on next heartbeat
        });
    };

    const debounceId = window.setTimeout(sendReport, 800);
    const heartbeatId = window.setInterval(sendReport, 20_000);
    const followId = followTeacher
      ? window.setInterval(() => {
          if (document.hidden) return;
          void fetchClassroomBroadcast(classroomCode)
            .then((res) => applyTeacherBroadcast(res.broadcast))
            .catch(() => {});
        }, 6_000)
      : undefined;

    return () => {
      window.clearTimeout(debounceId);
      window.clearInterval(heartbeatId);
      if (followId !== undefined) window.clearInterval(followId);
    };
  }, [classroomCode, teacherMode, isOnline, route, activeStageId, studioDevice, progress, followTeacher]);

  // 40-minute live session timer for Instructor Mode
  useEffect(() => {
    if (!classTimerRunning) return;
    const id = window.setInterval(() => {
      setClassTimerSec((sec) => {
        if (sec <= 1) {
          setClassTimerRunning(false);
          setToastMessage('Bloque de 40 minutos completado.');
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [classTimerRunning]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'escape') {
        setWhiteboardOpen(false);
        setBackupOpen(false);
        setCommandOpen(false);
        setMobileNavOpen(false);
      } else if (key === 'g') {
        setRoute('glossary');
      } else if (key === 'm') {
        setTeacherMode((v) => !v);
      } else if (key === 'p' && teacherMode) {
        setWhiteboardOpen((v) => !v);
      } else if (key === 's' && teacherMode) {
        setTeacherScriptVisible((v) => !v);
      } else if (key === 'h') {
        setRoute('home');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [teacherMode]);

  const activeStage = CURRICULUM_STAGES.find((s) => s.id === activeStageId)!;
  const ActiveStageIcon = STAGE_ICONS[activeStage.id];
  const activeIndex = CURRICULUM_STAGES.findIndex((s) => s.id === activeStageId);
  const nextStage = CURRICULUM_STAGES[activeIndex + 1];

  const totalPercent = CURRICULUM_STAGES.reduce((sum, stage) => {
    if (!progress.completedStages.includes(stage.id)) return sum;
    return sum + (stage.percentEnd - stage.percentStart);
  }, 0);

  const isStageCompleted = progress.completedStages.includes(activeStage.id);

  const openStage = (id: StageId, tab: ViewTab = 'lab') => {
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

  const connectCloudRoom = (rawCode: string) => {
    const clean = normalizeRoomCode(rawCode);
    if (!isValidRoomCode(clean)) {
      setToastMessage('Usa un código de 4 a 24 letras/números (ej. ARCH-2026).');
      return;
    }
    playSuccess();
    try {
      window.localStorage.setItem(CLOUD_ROOM_STORAGE_KEY, clean);
    } catch {
      // ignore
    }
    setRoomInput(clean);
    setCloudRoom(clean);
    setToastMessage(`Conectado a sala en la nube: ${clean}`);
  };

  const createNewCloudRoom = () => {
    const fresh = generateRoomCode();
    connectCloudRoom(fresh);
  };

  const disconnectCloudRoom = () => {
    playClick();
    try {
      window.localStorage.removeItem(CLOUD_ROOM_STORAGE_KEY);
    } catch {
      // ignore
    }
    setCloudRoom('');
    setCloudStatus('offline');
    setLastSyncTime(null);
    setToastMessage('Sincronización en la nube desconectada (modo local).');
  };

  const syncCloudNow = async () => {
    if (!cloudRoom) return;
    playClick();
    setCloudStatus('syncing');
    try {
      const pushed = await pushCloudRoom(cloudRoom, progress);
      lastRevisionRef.current = pushed.revision;
      setLastSyncTime(formatSyncClock());
      setCloudStatus('synced');
      setToastMessage(`Sala ${cloudRoom} sincronizada en Cloudflare.`);
    } catch {
      setCloudStatus('error');
      setToastMessage('No se pudo conectar con Cloudflare. Revisa tu conexión.');
    }
  };

  const updateClassroomCode = (rawCode: string) => {
    const clean = normalizeRoomCode(rawCode);
    if (!clean) {
      try {
        window.localStorage.removeItem(CLASSROOM_CODE_STORAGE_KEY);
      } catch {
        // ignore
      }
      setClassroomCode('');
      setClassInputModal('');
      return;
    }
    if (!isValidRoomCode(clean)) {
      setToastMessage('Usa 4 a 24 letras/números para el código de aula (ej. CLS-4B01).');
      return;
    }
    try {
      window.localStorage.setItem(CLASSROOM_CODE_STORAGE_KEY, clean);
    } catch {
      // ignore
    }
    setClassroomCode(clean);
    setClassInputModal(clean);
  };

  const copyClassShareLink = async () => {
    if (!classroomCode) return;
    const url = buildClassShareUrl(classroomCode);
    try {
      await navigator.clipboard.writeText(url);
      playSuccess();
      setToastMessage('Enlace de aula (?clase=...) copiado.');
    } catch {
      setToastMessage(`Enlace de aula: ${url}`);
    }
  };

  const copyCloudShareLink = async () => {
    if (!cloudRoom) return;
    const url = buildShareUrl(cloudRoom);
    try {
      await navigator.clipboard.writeText(url);
      playSuccess();
      setToastMessage('Enlace de sala copiado. Ábrelo en otro dispositivo para sincronizar.');
    } catch {
      setToastMessage(`Comparte este enlace: ${url}`);
    }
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
      setToastMessage(`¡Clase ${st.order} completada! +10% de dominio.`);
    }
  };

  const toggleStageCompleted = (id: StageId) => {
    if (!progress.completedStages.includes(id)) {
      markStageCompleted(id);
    } else {
      setProgress((prev) => ({
        ...prev,
        completedStages: prev.completedStages.filter((s) => s !== id),
      }));
    }
  };

  const toggleObjective = (stageId: StageId, objective: string) => {
    setProgress((prev) => {
      const current = prev.checkedObjectives[stageId] ?? [];
      const updated = current.includes(objective)
        ? current.filter((o) => o !== objective)
        : [...current, objective];
      return {
        ...prev,
        checkedObjectives: { ...prev.checkedObjectives, [stageId]: updated },
      };
    });
  };

  const updateNotes = (stageId: StageId, value: string) => {
    setProgress((prev) => ({
      ...prev,
      teacherNotes: { ...prev.teacherNotes, [stageId]: value },
    }));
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
    setToastMessage('Respaldo (.json) exportado con progreso y notas.');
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
          studentName: typeof incoming.studentName === 'string' ? incoming.studentName : prev.studentName,
          theme: 'light',
          muted: Boolean(incoming.muted),
          completedStages: Array.isArray(incoming.completedStages)
            ? incoming.completedStages.filter((id) => validIds.has(id))
            : prev.completedStages,
          finalExamScore: typeof incoming.finalExamScore === 'number' ? incoming.finalExamScore : null,
          solvedDiagnostics: Array.isArray(incoming.solvedDiagnostics)
            ? incoming.solvedDiagnostics.filter((id): id is string => typeof id === 'string')
            : prev.solvedDiagnostics,
          completed3DTasks: Array.isArray(incoming.completed3DTasks)
            ? incoming.completed3DTasks.filter((id): id is string => typeof id === 'string')
            : prev.completed3DTasks,
          teacherNotes: incoming.teacherNotes && typeof incoming.teacherNotes === 'object' ? incoming.teacherNotes : {},
          checkedObjectives:
            incoming.checkedObjectives && typeof incoming.checkedObjectives === 'object'
              ? incoming.checkedObjectives
              : {},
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
    if (window.confirm('¿Reiniciar todo el progreso (0%) y notas de clase?')) {
      setProgress((prev) => ({
        ...prev,
        completedStages: [],
        finalExamScore: null,
        solvedDiagnostics: [],
        completed3DTasks: [],
        teacherNotes: {},
        checkedObjectives: {},
      }));
      setBackupOpen(false);
      setRoute('home');
    }
  };

  const showTeacherDrawer = teacherMode && teacherScriptVisible && route === 'stage';

  const currentBreadcrumb = (() => {
    switch (route) {
      case 'home':
        return teacherMode ? 'Consola Docente' : 'Resumen';
      case 'classes':
        return 'Plan de Clases (10 × 40 min)';
      case 'stage':
        return `Clase ${String(activeStage.order).padStart(2, '0')}: ${activeStage.humanTitle}`;
      case 'studio3d':
        return studioDevice === 'laptop' ? 'Estudio 3D · Laptop' : 'Estudio 3D · Torre PC';
      case 'tech':
        return 'Diagnóstico Técnico';
      case 'flashcards':
        return 'Flashcards Técnicas';
      case 'glossary':
        return 'Glosario Técnico';
      case 'certificate':
        return 'Certificado y Evaluación Final';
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
        ? 'Armado 3D Torre ATX registrado en tu progreso.'
        : 'Protocolo de mantenimiento Laptop 14" registrado.'
    );
  }, []);

  const broadcastCurrentView = useCallback(
    async (override?: { route: MainRoute; stageId?: StageId | null; tab?: ViewTab | null; label?: string }) => {
      if (!classroomCode) {
        setToastMessage('Conecta o crea un grupo en Consola Docente para emitir.');
        return;
      }
      const targetRoute = override?.route ?? route;
      const targetStage = override?.stageId !== undefined ? override.stageId : targetRoute === 'stage' ? activeStageId : null;
      const targetTab = override?.tab !== undefined ? override.tab : targetRoute === 'stage' ? activeTab : null;
      const targetLabel = override?.label ?? currentBreadcrumb;
      try {
        await broadcastClassroomView(classroomCode, {
          route: targetRoute,
          stageId: targetStage,
          tab: targetTab,
          label: targetLabel,
        });
        playSuccess();
        setToastMessage(`Grupo ${classroomCode} sincronizado → ${targetLabel}`);
      } catch {
        setToastMessage('No se pudo emitir la vista al aula.');
      }
    },
    [classroomCode, route, activeStageId, activeTab, currentBreadcrumb]
  );

  const formattedClassTimer = `${String(Math.floor(classTimerSec / 60)).padStart(2, '0')}:${String(classTimerSec % 60).padStart(2, '0')}`;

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
        bitPaused={bitPaused}
        onToggleBitPaused={toggleBitPaused}
        onEnterStudent={() => {
          playClick();
          setTeacherMode(false);
          setRoute('home');
          dismissWelcome();
        }}
        onEnterTeacher={() => {
          playClick();
          setTeacherMode(true);
          setTeacherScriptVisible(true);
          setRoute('home');
          dismissWelcome();
        }}
        onEnterWithClassCode={(code) => {
          playSuccess();
          setTeacherMode(false);
          updateClassroomCode(code);
          setFollowTeacher(true);
          setRoute('home');
          dismissWelcome();
          setToastMessage(`Conectado al aula ${code}. Siguiendo al docente.`);
        }}
        onOpenStudioPreview={(device) => {
          playClick();
          setTeacherMode(false);
          setStudioDevice(device);
          setStudioPreset({ part: 'overview', flow: 'none' });
          setRoute('studio3d');
          dismissWelcome();
        }}
        onOpenDiagnosticsPreview={() => {
          playClick();
          setTeacherMode(false);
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

        {/* Collapsible Sidebar (21st.dev xevrion-collapsible-sidebar #50363 · P1 Light) */}
        <AppSidebar
          navId={sidebarNavId}
          activeId={activeSidebarId}
          expanded={!sidebarCollapsed}
          mobileOpen={mobileNavOpen}
          teacherMode={teacherMode}
          totalPercent={totalPercent}
          muted={progress.muted}
          bitPaused={bitPaused}
          onSelect={(id) => {
            if (id === 'studio3d') {
              setStudioPreset({ part: 'overview', flow: 'none' });
            }
            navigateTo(id);
          }}
          onToggleExpanded={handleToggleSidebar}
          onCloseMobile={handleCloseMobileNav}
          onToggleMute={toggleMute}
          onToggleBitPaused={toggleBitPaused}
          onOpenWelcome={() => {
            playClick();
            setMobileNavOpen(false);
            setShowWelcome(true);
          }}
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
                title={sidebarCollapsed ? 'Expandir menú (Ctrl+B)' : 'Contraer menú (Ctrl+B)'}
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
                  <ArrowLeft size={13} /> Clases
                </button>
              ) : (
                <span className="subbar-crumb-root">PA WORKBENCH /</span>
              )}
              <span>{currentBreadcrumb}</span>
            </div>

            <div className="topbar-actions">
              <button
                type="button"
                className="pa-topbar-chip"
                onClick={() => {
                  playClick();
                  setCommandOpen(true);
                }}
                title="Buscador rápido (Ctrl+K)"
                aria-label="Abrir buscador rápido (Ctrl+K)"
              >
                <Search size={13} aria-hidden="true" />
                <span>Ctrl+K</span>
              </button>

              {!teacherMode && classroomCode && (
                <button
                  type="button"
                  className={`pa-topbar-chip ${followTeacher ? 'is-ok' : ''}`}
                  onClick={() => {
                    playClick();
                    setFollowTeacher((f) => !f);
                  }}
                  title={
                    followTeacher
                      ? 'Siguiendo la vista del profesor en tiempo real (clic para pausar)'
                      : 'Seguimiento pausado (clic para volver a seguir al profesor)'
                  }
                >
                  <Radio size={13} aria-hidden="true" />
                  <span>{followTeacher ? 'Siguiendo' : 'Libre'}</span>
                </button>
              )}

              <button
                type="button"
                className={`cloud-chip ${cloudRoom ? `is-${cloudStatus}` : ''}`}
                onClick={() => {
                  playClick();
                  setBackupOpen(true);
                }}
                title={
                  cloudRoom
                    ? `Sincronización Cloudflare activa · Sala ${cloudRoom}${lastSyncTime ? ` (${lastSyncTime})` : ''}`
                    : 'Activar sincronización en la nube entre dispositivos'
                }
              >
                {(!isOnline || (!cloudRoom && !classroomCode) || cloudStatus === 'error') ? (
                  <CloudOff size={14} />
                ) : (
                  <Cloud size={14} />
                )}
                <span className="mono">
                  {!isOnline
                    ? 'Offline'
                    : cloudRoom
                    ? cloudStatus === 'syncing'
                      ? 'Sincronizando...'
                      : cloudStatus === 'error'
                      ? 'Sin red'
                      : cloudRoom
                    : classroomCode
                    ? `Aula ${classroomCode}`
                    : 'Nube'}
                </span>
              </button>
              {teacherMode && (
                <>
                  <button
                    type="button"
                    className={`pa-topbar-chip ${classTimerSec <= 300 ? 'is-warn' : classTimerRunning ? 'is-active' : ''}`}
                    onClick={(e) => {
                      playClick();
                      if (e.shiftKey || classTimerSec === 0) {
                        setClassTimerRunning(false);
                        setClassTimerSec(40 * 60);
                        return;
                      }
                      setClassTimerRunning((r) => !r);
                    }}
                    title="Cronómetro de bloque de 40 min (clic: iniciar/pausar · Shift+clic: reiniciar)"
                    aria-label={`Cronómetro de sesión: ${formattedClassTimer}`}
                  >
                    {classTimerRunning ? (
                      <Pause size={12} aria-hidden="true" />
                    ) : classTimerSec < 40 * 60 ? (
                      <Play size={12} aria-hidden="true" />
                    ) : (
                      <Clock size={12} aria-hidden="true" />
                    )}
                    <span>{formattedClassTimer}</span>
                  </button>

                  {classroomCode && (
                    <button
                      type="button"
                      className="pa-topbar-chip is-active"
                      onClick={() => void broadcastCurrentView()}
                      title={`Enviar tu pantalla actual a los alumnos del aula ${classroomCode}`}
                    >
                      <Send size={12} aria-hidden="true" />
                      <span>Emitir</span>
                    </button>
                  )}

                  {route === 'stage' && (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setTeacherScriptVisible((v) => !v)}
                      title="Ocultar o mostrar cabina privada (Tecla S)"
                    >
                      {teacherScriptVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span>Cabina</span>
                      <span className="kbd-hint">S</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ borderColor: 'color-mix(in oklab, var(--accent-power) 45%, transparent)', color: 'var(--accent-power)' }}
                    onClick={() => setWhiteboardOpen(true)}
                    title="Abrir pizarra de dibujo en vivo (Tecla P)"
                  >
                    <PenTool size={14} />
                    <span>Pizarra</span>
                    <span className="kbd-hint">P</span>
                  </button>
                </>
              )}

              <button
                type="button"
                className="progress-chip"
                onClick={() => navigateTo('certificate')}
                title="Progreso global del curso"
              >
                <div className="progress-chip-bar" aria-hidden="true">
                  <div className="progress-chip-fill" style={{ width: `${totalPercent}%` }} />
                </div>
                <span className="mono" style={{ color: 'var(--accent-mem)' }}>{totalPercent}%</span>
              </button>

              <div className="mode-switch" role="group" aria-label="Modo de uso">
                <button
                  type="button"
                  className={`mode-btn ${!teacherMode ? 'active-student' : ''}`}
                  onClick={() => {
                    playClick();
                    setTeacherMode(false);
                    setWhiteboardOpen(false);
                  }}
                >
                  <User size={14} /> Estudiante
                </button>
                <button
                  type="button"
                  className={`mode-btn ${teacherMode ? 'active-teacher' : ''}`}
                  onClick={() => {
                    playClick();
                    setTeacherMode(true);
                    setTeacherScriptVisible(true);
                  }}
                >
                  <GraduationCap size={14} /> Profesor
                </button>
              </div>
            </div>
          </header>

          {/* Main Workspace + Optional Teacher Panel inside a Class */}
          <div className={`workspace-body ${showTeacherDrawer ? 'teacher-visible' : ''}`}>
            <main className="main-content">
              {route === 'home' &&
                (teacherMode ? (
                  <TeacherDashboardView
                    studentName={progress.studentName}
                    completedStages={progress.completedStages}
                    totalPercent={totalPercent}
                    teacherNotes={progress.teacherNotes}
                    checkedObjectives={progress.checkedObjectives}
                    classroomCode={classroomCode}
                    onChangeClassroomCode={updateClassroomCode}
                    onBroadcastStage={(stageId, label) => {
                      void broadcastCurrentView({ route: 'stage', stageId, tab: 'lab', label });
                    }}
                    onNotify={(msg) => setToastMessage(msg)}
                    onStartClass={(id) => openStage(id, 'lab')}
                    onOpenFlashcards={() => navigateTo('flashcards')}
                    onOpenTechMode={() => navigateTo('tech')}
                  />
                ) : (
                  <CourseMapView
                    studentName={progress.studentName}
                    onChangeStudentName={(name) => setProgress((prev) => ({ ...prev, studentName: name }))}
                    completedStages={progress.completedStages}
                    totalPercent={totalPercent}
                    finalExamScore={progress.finalExamScore}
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
                    onOpenCertificate={() => navigateTo('certificate')}
                  />
                ))}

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
                    initialCaseId={selectedDiagCaseId}
                  />
                </div>
              )}

              {route === 'flashcards' && <FlashcardsView />}

              {route === 'glossary' && (
                <GlossaryView key={glossaryInitialQuery} initialQuery={glossaryInitialQuery} />
              )}

              {route === 'certificate' && (
                <div className="activity-stack view-enter">
                  <CertificateView
                    studentName={progress.studentName}
                    completedStages={progress.completedStages}
                    totalPercent={totalPercent}
                    finalExamScore={progress.finalExamScore}
                    onSaveFinalExamScore={(score) => {
                      setProgress((prev) => ({ ...prev, finalExamScore: score }));
                      if (score >= 6) {
                        playSuccess();
                        setToastMessage(`¡Reto Final aprobado con ${score}/8! Ya puedes descargar tu certificado.`);
                      }
                    }}
                    onGoToMap={() => navigateTo('home')}
                  />
                </div>
              )}

              {route === 'stage' && (
                <div key={activeStage.id} className="activity-stack view-enter">
                  <section className="lesson-header-clean">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div className="stage-icon-badge lg">
                        <ActiveStageIcon size={20} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
                          <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--accent-data)', textTransform: 'uppercase' }}>
                            Sesión {String(activeStage.order).padStart(2, '0')} / {CURRICULUM_STAGES.length} · 40 min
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
                  <div className="guided-stepper" role="tablist" aria-label="Pasos de esta clase">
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
                      <span className="step-num-dot">01</span>
                      <FlaskConical size={15} /> Laboratorio Interactivo
                    </button>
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
                      <span className="step-num-dot">02</span>
                      <BookOpen size={15} /> Fundamentos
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

                  {/* Single Focused Canvas: 3D or 2D */}
                  {activeTab === 'lab' && (
                    <div className="activity-stack view-enter">
                      <div className="visual-mode-bar">
                        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          {visualDim === '3d'
                            ? 'Vista 3D enfocada en el hardware de esta clase'
                            : 'Esquema 2D interactivo paso a paso'}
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
                            <Layers size={14} /> Esquema 2D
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

                  {activeTab === 'theory' && <TheorySlides key={activeStage.id} concepts={activeStage.concepts} />}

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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {activeTab === 'lab' && 'Siguiente paso: revisa las ideas clave explicadas con analogías.'}
                      {activeTab === 'theory' && 'Siguiente paso: pon a prueba lo aprendido con el mini quiz.'}
                      {activeTab === 'quiz' &&
                        (nextStage
                          ? `Siguiente sesión de 40 min: Clase ${nextStage.order} (${nextStage.humanTitle}).`
                          : '¡Última clase completada! Ve al Certificado 100%.')}
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      {activeTab === 'lab' && (
                        <button type="button" className="btn-primary" onClick={() => setActiveTab('theory')}>
                          Paso 2: Entiende la Idea <ArrowRight size={15} />
                        </button>
                      )}
                      {activeTab === 'theory' && (
                        <button type="button" className="btn-primary" onClick={() => setActiveTab('quiz')}>
                          Paso 3: Ponlo a Prueba <ArrowRight size={15} />
                        </button>
                      )}
                      {activeTab === 'quiz' &&
                        (nextStage ? (
                          <button type="button" className="btn-primary" onClick={() => openStage(nextStage.id, 'lab')}>
                            Ir a Clase {nextStage.order}: {nextStage.humanTitle} <ArrowRight size={15} />
                          </button>
                        ) : (
                          <button type="button" className="btn-success" onClick={() => navigateTo('certificate')}>
                            <Award size={16} /> Ver mi Certificado 100%
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </main>

            {showTeacherDrawer && (
              <TeacherPanel
                stage={activeStage}
                checkedObjectives={progress.checkedObjectives[activeStage.id] ?? []}
                onToggleObjective={(obj) => toggleObjective(activeStage.id, obj)}
                notes={progress.teacherNotes[activeStage.id] ?? ''}
                onChangeNotes={(val) => updateNotes(activeStage.id, val)}
                isCompleted={isStageCompleted}
                onToggleStageComplete={() => toggleStageCompleted(activeStage.id)}
                onHidePanel={() => setTeacherScriptVisible(false)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Achievement Toast */}
      {toastMessage && (
        <div className="achievement-toast" role="status" aria-live="polite">
          <Award size={22} color="var(--accent-mem)" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{toastMessage}</div>
        </div>
      )}

      {/* Overlays */}
      <WhiteboardOverlay active={whiteboardOpen} onClose={() => setWhiteboardOpen(false)} />

      {/* Cloud Sync & Backup Modal */}
      {backupOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setBackupOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Sincronización en la nube y respaldo"
        >
          <div className="modal-card" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Cloud size={17} color="var(--accent-data)" />
                <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Nube y Respaldo</h3>
              </div>
              <button type="button" className="icon-btn" onClick={() => setBackupOpen(false)} aria-label="Cerrar">
                <X size={15} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Cloud Sync Section */}
              <div
                style={{
                  padding: '13px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--accent-data)' }}>
                    SALA PERSONAL · CLOUDFLARE D1
                  </span>
                  <span className={`badge ${cloudStatus === 'synced' ? 'done' : ''}`}>
                    {!cloudRoom
                      ? 'Local'
                      : cloudStatus === 'syncing'
                      ? 'Sincronizando...'
                      : cloudStatus === 'error'
                      ? 'Sin red'
                      : `${lastSyncTime ?? 'Activa'}`}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(normalizeRoomCode(e.target.value))}
                    placeholder="Ej. ARCH-7K4M"
                    aria-label="Código de sala en la nube"
                    className="mono"
                    style={{
                      flex: '1 1 160px',
                      minBlockSize: 36,
                      padding: '6px 11px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-inset)',
                      color: 'var(--text-primary)',
                      fontSize: '0.86rem',
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => connectCloudRoom(roomInput)}
                  >
                    Conectar
                  </button>
                  <button type="button" className="btn-secondary" onClick={createNewCloudRoom}>
                    Crear código
                  </button>
                </div>

                {cloudRoom && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
                    <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={copyCloudShareLink}>
                      <Copy size={14} /> Copiar enlace de sala
                    </button>
                    <button type="button" className="btn-secondary" onClick={syncCloudNow}>
                      <RefreshCw size={14} /> Sincronizar ahora
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={disconnectCloudRoom}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Desconectar
                    </button>
                  </div>
                )}
              </div>

              {/* Live Multi-Student Classroom Section */}
              <div
                style={{
                  padding: '13px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--accent-mem)' }}>
                    AULA GRUPAL · MULTI-ALUMNO
                  </span>
                  <span className={`badge ${classroomCode ? 'done' : ''}`}>
                    {classroomCode ? classroomCode : 'Sin grupo'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={classInputModal}
                    onChange={(e) => setClassInputModal(normalizeRoomCode(e.target.value))}
                    placeholder="Ej. CLS-4B01"
                    aria-label="Código de aula en vivo"
                    className="mono"
                    style={{
                      flex: '1 1 150px',
                      minBlockSize: 36,
                      padding: '6px 11px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-inset)',
                      color: 'var(--text-primary)',
                      fontSize: '0.86rem',
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      updateClassroomCode(classInputModal);
                      if (isValidRoomCode(normalizeRoomCode(classInputModal))) {
                        playSuccess();
                        setToastMessage(`Conectado al aula: ${normalizeRoomCode(classInputModal)}`);
                      }
                    }}
                  >
                    Unirme
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      const code = generateClassCode();
                      updateClassroomCode(code);
                      playSuccess();
                      setToastMessage(`Aula creada: ${code}`);
                    }}
                  >
                    Crear aula
                  </button>
                </div>
                {classroomCode && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={copyClassShareLink}>
                      <Copy size={14} /> Copiar enlace (?clase=)
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        updateClassroomCode('');
                        setToastMessage('Saliste del aula en vivo.');
                      }}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Salir
                    </button>
                  </div>
                )}
              </div>

              {/* Local JSON Backup & Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  RESPALDO LOCAL (.JSON) Y OPCIONES
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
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
              </div>

              <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ width: '100%', borderColor: 'rgba(244,63,94,0.45)', color: 'var(--accent-danger)' }}
                  onClick={resetAllProgress}
                >
                  <RotateCcw size={14} /> Reiniciar todo el progreso a 0%
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onOpenStage={(id, tab) => openStage(id, tab)}
        onOpenStudio3D={(model) => {
          setStudioDevice(model === 'laptop' ? 'laptop' : 'desktop');
          setStudioPreset({ part: 'overview', flow: 'none' });
          navigateTo('studio3d');
        }}
        onOpenDiagnosticCase={(caseId) => {
          setSelectedDiagCaseId(caseId);
          navigateTo('tech');
        }}
        onOpenGlossaryTerm={(term) => {
          setGlossaryInitialQuery(term);
          navigateTo('glossary');
        }}
        onOpenFlashcards={() => navigateTo('flashcards')}
        onOpenCertificate={() => navigateTo('certificate')}
      />
    </div>
  );
}

export default App;
