import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Box,
  Compass,
  Database,
  Home,
  Pause,
  Play,
  RotateCw,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { BIT_HARDWARE_TIPS, BitMascot } from './BitMascot';
import { BrandLogo } from './BrandLogo';
import './AppSidebar.css';

/* Adapted from 21st.dev Collapsible sidebar (xevrion/xevrion-collapsible-sidebar, id: 50363)
 * Structure & motion choreography preserved; styled exclusively with PA Workbench P1 Light tokens. */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

export type SidebarRouteId =
  | 'home'
  | 'classes'
  | 'studio3d'
  | 'tech'
  | 'flashcards'
  | 'glossary'
  | 'certificate';

interface SidebarNavItem {
  id: SidebarRouteId;
  label: string;
  badge?: string;
  badgeSuccess?: boolean;
  icon: ReactNode;
}

interface SidebarNavGroup {
  id: string;
  title: string;
  items: SidebarNavItem[];
}

export interface AppSidebarProps {
  navId: string;
  activeId: SidebarRouteId;
  expanded: boolean;
  mobileOpen: boolean;
  teacherMode: boolean;
  totalPercent: number;
  muted: boolean;
  bitPaused?: boolean;
  onSelect: (id: SidebarRouteId) => void;
  onToggleExpanded: () => void;
  onCloseMobile: () => void;
  onToggleMute: () => void;
  onToggleBitPaused?: () => void;
  onOpenBackup: () => void;
  onOpenWelcome?: () => void;
}

const TOOLTIP_DELAY = 400;

export function SidebarToggleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.25" y="2.75" width="11.5" height="10.5" rx="2" />
      <path d="M6.25 2.75v10.5" />
    </svg>
  );
}

export function AppSidebar({
  navId,
  activeId,
  expanded,
  mobileOpen,
  teacherMode,
  totalPercent,
  muted,
  bitPaused = false,
  onSelect,
  onToggleExpanded,
  onCloseMobile,
  onToggleMute,
  onToggleBitPaused,
  onOpenBackup,
  onOpenWelcome,
}: AppSidebarProps) {
  const [bitTipIdx, setBitTipIdx] = useState(0);
  const reduceMotion = useReducedMotion();
  const navBodyRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Partial<Record<SidebarRouteId, HTMLButtonElement | null>>>({});
  const tipTimerRef = useRef<number | undefined>(undefined);

  const [indicator, setIndicator] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 40,
    ready: false,
  });

  const [tip, setTip] = useState<{ label: string; top: number; open: boolean }>({
    label: '',
    top: 0,
    open: false,
  });

  const groups: SidebarNavGroup[] = [
    {
      id: 'curriculum',
      title: 'Currículum',
      items: [
        {
          id: 'home',
          label: teacherMode ? 'Consola Docente' : 'Resumen',
          icon: <Home size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
        {
          id: 'classes',
          label: 'Plan de Clases',
          badge: '10',
          icon: <BookOpen size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
      ],
    },
    {
      id: 'labs',
      title: 'Laboratorios',
      items: [
        {
          id: 'studio3d',
          label: 'Estudio 3D',
          badge: '2',
          icon: <Box size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
        {
          id: 'tech',
          label: 'Diagnóstico',
          badge: '9',
          icon: <Wrench size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
      ],
    },
    {
      id: 'reference',
      title: 'Referencia',
      items: [
        {
          id: 'flashcards',
          label: 'Flashcards',
          badge: '18',
          icon: <RotateCw size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
        {
          id: 'glossary',
          label: 'Glosario',
          icon: <BookMarked size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
      ],
    },
    {
      id: 'eval',
      title: 'Evaluación',
      items: [
        {
          id: 'certificate',
          label: 'Certificado',
          badge: `${totalPercent}%`,
          badgeSuccess: totalPercent === 100,
          icon: <Award size={18} strokeWidth={1.75} aria-hidden="true" />,
        },
      ],
    },
  ];

  // Clear pending tooltip timers on unmount
  useEffect(() => () => window.clearTimeout(tipTimerRef.current), []);

  // Hide collapsed tooltip when expanding or opening mobile drawer
  useEffect(() => {
    if (expanded || mobileOpen) {
      window.clearTimeout(tipTimerRef.current);
      setTip((prev) => (prev.open ? { ...prev, open: false } : prev));
    }
  }, [expanded, mobileOpen]);

  // Global Cmd/Ctrl + B shortcut to toggle rail on desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        onToggleExpanded();
      } else if (e.key === 'Escape' && mobileOpen) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleExpanded, onCloseMobile, mobileOpen]);

  // Measure sliding active pill position relative to nav body (locked to activeId changes)
  const measureActive = useCallback(() => {
    const container = navBodyRef.current;
    const activeBtn = itemRefs.current[activeId];
    if (!container || !activeBtn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    setIndicator({
      top: bRect.top - cRect.top + container.scrollTop,
      height: bRect.height,
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measureActive();
  }, [measureActive, expanded, mobileOpen]);

  useEffect(() => {
    window.addEventListener('resize', measureActive);
    return () => window.removeEventListener('resize', measureActive);
  }, [measureActive]);

  const hideTip = useCallback(() => {
    window.clearTimeout(tipTimerRef.current);
    setTip((prev) => (prev.open ? { ...prev, open: false } : prev));
  }, []);

  const showTip = useCallback(
    (label: string, el: HTMLElement, immediate: boolean) => {
      if (expanded || mobileOpen) return;
      const rect = el.getBoundingClientRect();
      const top = rect.top + (rect.height - 32) / 2;
      window.clearTimeout(tipTimerRef.current);
      setTip((prev) => {
        if (immediate || prev.open) {
          return { label, top, open: true };
        }
        tipTimerRef.current = window.setTimeout(() => {
          setTip({ label, top, open: true });
        }, TOOLTIP_DELAY);
        return prev;
      });
    },
    [expanded, mobileOpen]
  );

  // Mobile drawer always displays full labels
  const labelsVisible = expanded || mobileOpen;

  return (
    <>
      <aside
        id={navId}
        className={`pa-sb ${expanded ? 'is-expanded' : 'is-collapsed'} ${mobileOpen ? 'is-mobile-open' : ''} ${reduceMotion ? 'is-reduced' : ''}`}
        aria-label="Navegación principal del programa"
        onPointerLeave={hideTip}
      >
        {/* Brand Header */}
        <div className="pa-sb-brand-bar">
          <button
            type="button"
            className="pa-sb-brand-btn"
            onClick={() => onSelect('home')}
            aria-label="PA Workbench — Ir al Inicio"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') showTip('PA Workbench · Inicio', e.currentTarget, false);
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) {
                showTip('PA Workbench · Inicio', e.currentTarget, true);
              }
            }}
            onBlur={hideTip}
          >
            <BrandLogo size={36} progressPercent={totalPercent} showText={false} />
            <span className={`pa-sb-brand-text ${labelsVisible ? 'is-visible' : ''}`}>
              <span className="pa-sb-brand-strong">PA</span>{' '}
              <span className="pa-sb-brand-light">Workbench</span>
            </span>
          </button>

          {mobileOpen && (
            <button
              type="button"
              className="pa-sb-mobile-close"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Scrollable Navigation Groups with Sliding Active Pill */}
        <nav className="pa-sb-scroll" aria-label="Secciones de PA Workbench">
          <div className="pa-sb-nav-body" ref={navBodyRef}>
            {indicator.ready && (
              <span
                className="pa-sb-active-pill"
                aria-hidden="true"
                style={{
                  transform: `translateY(${indicator.top}px)`,
                  height: `${indicator.height}px`,
                }}
              />
            )}

            {groups.map((group) => (
              <div key={group.id} className="pa-sb-group">
                <div
                  className={`pa-sb-group-title ${labelsVisible ? 'is-visible' : ''}`}
                  aria-hidden={!labelsVisible}
                >
                  {group.title}
                </div>

                <ul className="pa-sb-list">
                  {group.items.map((item) => {
                    const isCurrent = item.id === activeId;
                    const tooltipText = item.badge ? `${item.label} (${item.badge})` : item.label;
                    return (
                      <li key={item.id}>
                        <button
                          ref={(el) => {
                            itemRefs.current[item.id] = el;
                          }}
                          type="button"
                          aria-current={isCurrent ? 'page' : undefined}
                          aria-label={!labelsVisible ? tooltipText : undefined}
                          className={`pa-sb-item ${isCurrent ? 'is-active' : ''}`}
                          onClick={() => onSelect(item.id)}
                          onPointerEnter={(e) => {
                            if (e.pointerType !== 'touch') {
                              showTip(tooltipText, e.currentTarget, false);
                            }
                          }}
                          onFocus={(e) => {
                            if (e.currentTarget.matches(':focus-visible')) {
                              showTip(tooltipText, e.currentTarget, true);
                            }
                          }}
                          onBlur={hideTip}
                        >
                          <span className="pa-sb-icon">{item.icon}</span>
                          <span className={`pa-sb-label ${labelsVisible ? 'is-visible' : ''}`}>
                            {item.label}
                          </span>
                          {item.badge && (
                            <span
                              className={`pa-sb-badge ${item.badgeSuccess ? 'is-success' : ''} ${labelsVisible ? 'is-visible' : ''}`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* Micro-CPU Bit Companion Dock */}
        <div
          className="pa-bit-dock"
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') {
              showTip(`Bit · ${BIT_HARDWARE_TIPS[bitTipIdx]}`, e.currentTarget, false);
            }
          }}
        >
          <BitMascot
            size={labelsVisible ? 44 : 40}
            paused={bitPaused}
            onPoke={() => setBitTipIdx((i) => (i + 1) % BIT_HARDWARE_TIPS.length)}
            title="Bit · Clic para cambiar consejo técnico"
          />
          <div className={`pa-bit-dock-info ${labelsVisible ? 'is-visible' : ''}`}>
            <div className="pa-bit-dock-head">
              <span className="pa-bit-dock-name">Bit · CPU</span>
              {onToggleBitPaused && (
                <button
                  type="button"
                  className="pa-bit-pause-btn"
                  onClick={onToggleBitPaused}
                  aria-label={bitPaused ? 'Reanudar animación de Bit' : 'Pausar animación de Bit'}
                  title={bitPaused ? 'Reanudar animación' : 'Pausar animación'}
                >
                  {bitPaused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
                </button>
              )}
            </div>
            <span className="pa-bit-dock-tip">{BIT_HARDWARE_TIPS[bitTipIdx]}</span>
          </div>
        </div>

        {/* Utility Footer (Welcome + Audio + Backup) */}
        <div className="pa-sb-footer">
          {onOpenWelcome && (
            <button
              type="button"
              className="pa-sb-util"
              onClick={onOpenWelcome}
              aria-label="Ver pantalla de presentación"
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') {
                  showTip('Presentación', e.currentTarget, false);
                }
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) {
                  showTip('Presentación', e.currentTarget, true);
                }
              }}
              onBlur={hideTip}
            >
              <span className="pa-sb-icon">
                <Compass size={17} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className={`pa-sb-label ${labelsVisible ? 'is-visible' : ''}`}>Presentación</span>
            </button>
          )}
          <button
            type="button"
            className="pa-sb-util"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonidos' : 'Silenciar sonidos'}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') {
                showTip(muted ? 'Activar sonidos' : 'Silenciar sonidos', e.currentTarget, false);
              }
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) {
                showTip(muted ? 'Activar sonidos' : 'Silenciar sonidos', e.currentTarget, true);
              }
            }}
            onBlur={hideTip}
          >
            <span className="pa-sb-icon">
              {muted ? <VolumeX size={17} strokeWidth={1.75} aria-hidden="true" /> : <Volume2 size={17} strokeWidth={1.75} aria-hidden="true" />}
            </span>
            <span className={`pa-sb-label ${labelsVisible ? 'is-visible' : ''}`}>
              {muted ? 'Sonido desactivado' : 'Sonido activo'}
            </span>
          </button>

          <button
            type="button"
            className="pa-sb-util"
            onClick={onOpenBackup}
            aria-label="Respaldo de progreso y opciones"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') {
                showTip('Respaldo (.json)', e.currentTarget, false);
              }
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) {
                showTip('Respaldo (.json)', e.currentTarget, true);
              }
            }}
            onBlur={hideTip}
          >
            <span className="pa-sb-icon">
              <Database size={17} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className={`pa-sb-label ${labelsVisible ? 'is-visible' : ''}`}>Respaldo</span>
          </button>
        </div>
      </aside>

      {/* Unclipped Floating Tooltip for Collapsed Desktop Rail */}
      <span
        aria-hidden="true"
        className={`pa-sb-tooltip ${tip.open && !expanded && !mobileOpen ? 'is-open' : ''}`}
        style={{ top: `${tip.top}px` }}
      >
        {tip.label}
      </span>
    </>
  );
}
