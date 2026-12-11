import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
  Laptop,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  User,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { COURSE_MODULES } from '../data/stageMeta';
import { isValidRoomCode, normalizeRoomCode } from '../utils/cloudSync';
import { BIT_HARDWARE_TIPS, BitMascot } from './BitMascot';
import { BrandLogo } from './BrandLogo';
import { IntroOverlay } from './IntroOverlay';
import './WelcomeView.css';

interface WelcomeViewProps {
  playIntro?: boolean;
  bitPaused?: boolean;
  onToggleBitPaused?: () => void;
  onEnterStudent: () => void;
  onEnterTeacher: () => void;
  onEnterWithClassCode: (code: string) => void;
  onOpenStudioPreview: (device: 'desktop' | 'laptop') => void;
  onOpenDiagnosticsPreview: () => void;
}

type PreviewTab = 'atx' | 'laptop' | 'diag';

const PREVIEW_SPECS: Record<
  PreviewTab,
  {
    title: string;
    dim: string;
    desc: string;
    specs: [string, string][];
    hint: string;
    cta: string;
  }
> = {
  atx: {
    title: 'Estudio 3D · Torre PC ATX',
    dim: '450 × 210 × 460 mm',
    desc: 'Inspecciona, desarma y ensambla paso a paso placa madre, CPU, RAM Dual Channel, SSD NVMe, PSU y GPU con Rayos X y flujos de energía/térmico.',
    specs: [
      ['Componentes 3D', '6 módulos interactivos'],
      ['Modos de vista', 'Armado · Despiece · Rayos X'],
      ['Cotas físicas', 'Sistema métrico (mm)'],
      ['Rendimiento', '60 FPS WebGL ligero'],
    ],
    hint: 'Ideal para las Clases 01 a 10 sin hardware físico.',
    cta: 'Abrir Torre ATX 3D',
  },
  laptop: {
    title: 'Estudio 3D · Laptop 14"',
    dim: '314 × 220 × 17 mm',
    desc: 'Practica el protocolo seguro de mantenimiento eléctrico de 5 pasos: desconexión de batería antes de manipular SO-DIMM DDR5 y M.2 NVMe.',
    specs: [
      ['Protocolo ESD', '5 pasos guiados'],
      ['Subsistemas', 'Batería · VRM · Dual Fan'],
      ['Inspección', 'Teclado desmontable · Rayos X'],
      ['Seguridad', 'Validación de orden eléctrico'],
    ],
    hint: 'Entrena mantenimiento portátil sin riesgo de cortocircuito.',
    cta: 'Abrir Laptop 14" 3D',
  },
  diag: {
    title: 'Diagnóstico Técnico Real',
    dim: '9 fallas · 4:00 min',
    desc: 'Resuelve averías de escritorio y portátil interpretando LEDs EZ-Debug, telemetría de temperatura (°C), consumo (W) y modo examen cronometrado.',
    specs: [
      ['Casos prácticos', '5 Torre ATX + 4 Laptop'],
      ['Modo Examen', '5 fallas aleatorias sin pistas'],
      ['Indicadores', 'CPU · DRAM · VGA · BOOT'],
      ['Seguimiento', 'Guardado local y en Aula D1'],
    ],
    hint: 'Mide dominio real antes del Reto Final y Certificado.',
    cta: 'Probar Diagnóstico',
  },
};

export function WelcomeView({
  playIntro = true,
  bitPaused = false,
  onToggleBitPaused,
  onEnterStudent,
  onEnterTeacher,
  onEnterWithClassCode,
  onOpenStudioPreview,
  onOpenDiagnosticsPreview,
}: WelcomeViewProps) {
  const [introActive, setIntroActive] = useState<boolean>(playIntro);
  const [tipIdx, setTipIdx] = useState<number>(0);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('atx');
  const [classCode, setClassCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const activeSpec = PREVIEW_SPECS[previewTab];

  const handleJoinClass = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeRoomCode(classCode);
    if (!isValidRoomCode(clean)) {
      setCodeError('Ingresa un código válido de 4 a 24 caracteres (ej. CLS-4B01).');
      return;
    }
    setCodeError(null);
    onEnterWithClassCode(clean);
  };

  const handlePreviewJump = () => {
    if (previewTab === 'atx') onOpenStudioPreview('desktop');
    else if (previewTab === 'laptop') onOpenStudioPreview('laptop');
    else onOpenDiagnosticsPreview();
  };

  return (
    <div className="pa-welcome">
      {introActive && <IntroOverlay onDone={() => setIntroActive(false)} />}

      <header className="pa-welcome-nav">
        <div className="pa-welcome-nav-inner">
          <div className="pa-welcome-brand-cluster">
            <BrandLogo size={34} showText />
            <div className="pa-welcome-mascot-pill">
              <BitMascot
                size={46}
                paused={bitPaused}
                onPoke={() => setTipIdx((i) => (i + 1) % BIT_HARDWARE_TIPS.length)}
              />
              <span className="pa-welcome-mascot-bubble" title={BIT_HARDWARE_TIPS[tipIdx]}>
                {BIT_HARDWARE_TIPS[tipIdx]}
              </span>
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
          </div>

          <div className="pa-welcome-nav-actions">
            <button
              type="button"
              className="pa-welcome-skip"
              onClick={() => setIntroActive(true)}
              title="Repetir animación de introducción"
            >
              <RotateCcw size={13} aria-hidden="true" /> Intro
            </button>
            <button type="button" className="pa-welcome-skip" onClick={onEnterStudent}>
              Ir directo al tablero <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="pa-welcome-main">
        <section className="pa-welcome-hero" aria-labelledby="welcome-heading">
          <div className="pa-welcome-copy">
            <h1 id="welcome-heading" className="pa-welcome-h1">
              Arquitectura de PC práctica, de 0 % a armado y diagnóstico real.
            </h1>

            <p className="pa-welcome-lead">
              PA Workbench reúne 10 clases cronometradas de 40 min, visores 3D de Torre ATX y Laptop 14&quot;, simuladores interactivos y aula en vivo sin registro ni hardware físico.
            </p>

            <div className="pa-welcome-ctas">
              <button type="button" className="pa-welcome-btn-primary" onClick={onEnterStudent}>
                <User size={16} aria-hidden="true" />
                <span>Entrar como Estudiante</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>

              <button type="button" className="pa-welcome-btn-secondary" onClick={onEnterTeacher}>
                <GraduationCap size={16} aria-hidden="true" />
                <span>Entrar como Profesor</span>
              </button>
            </div>

            <form className="pa-welcome-join" onSubmit={handleJoinClass}>
              <label htmlFor="welcome-class-code" className="pa-welcome-join-label">
                ¿Tu docente compartió un código de aula?
              </label>
              <div className="pa-welcome-join-row">
                <input
                  id="welcome-class-code"
                  type="text"
                  className="pa-welcome-join-input"
                  value={classCode}
                  onChange={(e) => {
                    setClassCode(normalizeRoomCode(e.target.value));
                    if (codeError) setCodeError(null);
                  }}
                  placeholder="Ej. CLS-4B01"
                  maxLength={24}
                />
                <button type="submit" className="pa-welcome-join-btn">
                  Unirme al aula
                </button>
              </div>
              {codeError && (
                <span className="pa-welcome-join-err" role="alert">
                  {codeError}
                </span>
              )}
            </form>
          </div>

          {/* Interactive Hardware Blueprint Preview */}
          <aside className="pa-welcome-preview" aria-label="Vista previa de entornos prácticos">
            <div className="pa-welcome-preview-tabs" role="tablist" aria-label="Entornos del banco">
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'atx'}
                className={`pa-welcome-ptab ${previewTab === 'atx' ? 'is-active' : ''}`}
                onClick={() => setPreviewTab('atx')}
              >
                <Monitor size={14} aria-hidden="true" /> Torre ATX
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'laptop'}
                className={`pa-welcome-ptab ${previewTab === 'laptop' ? 'is-active' : ''}`}
                onClick={() => setPreviewTab('laptop')}
              >
                <Laptop size={14} aria-hidden="true" /> Laptop 14&quot;
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'diag'}
                className={`pa-welcome-ptab ${previewTab === 'diag' ? 'is-active' : ''}`}
                onClick={() => setPreviewTab('diag')}
              >
                <Wrench size={14} aria-hidden="true" /> Diagnóstico
              </button>
            </div>

            <div className="pa-welcome-preview-body">
              <div className="pa-welcome-blueprint">
                <div className="pa-welcome-bp-head">
                  <span className="pa-welcome-bp-title">{activeSpec.title}</span>
                  <span className="pa-welcome-bp-dim">{activeSpec.dim}</span>
                </div>
                <p className="pa-welcome-bp-desc">{activeSpec.desc}</p>
                <div className="pa-welcome-bp-specs">
                  {activeSpec.specs.map(([k, v]) => (
                    <div key={k} className="pa-welcome-spec-cell">
                      <span className="pa-welcome-spec-k">{k}</span>
                      <span className="pa-welcome-spec-v">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pa-welcome-preview-foot">
                <span className="pa-welcome-preview-hint">{activeSpec.hint}</span>
                <button type="button" className="pa-welcome-preview-link" onClick={handlePreviewJump}>
                  {activeSpec.cta} <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </section>

        {/* 3-Module Program Roadmap */}
        <section className="pa-welcome-roadmap" aria-labelledby="welcome-roadmap-heading">
          <div className="pa-welcome-roadmap-head">
            <h2 id="welcome-roadmap-heading" className="pa-welcome-roadmap-title">
              Recorrido académico
            </h2>
            <span className="pa-welcome-roadmap-meta">3 módulos · 10 sesiones · 400 min</span>
          </div>

          <div className="pa-welcome-pillars">
            {COURSE_MODULES.map((mod, idx) => {
              const shortRange = mod.rangeLabel.includes('·')
                ? mod.rangeLabel.split('·')[1].trim()
                : mod.rangeLabel;
              return (
                <div key={mod.id} className="pa-welcome-pillar">
                  <div className="pa-welcome-pillar-top">
                    <span className="pa-welcome-pillar-num">0{idx + 1}</span>
                    <span className="pa-welcome-pillar-range">
                      {shortRange} · {mod.stageIds.length * 40} min
                    </span>
                  </div>
                  <h3 className="pa-welcome-pillar-title">{mod.title}</h3>
                  <p className="pa-welcome-pillar-desc">{mod.subtitle}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="pa-welcome-footer">
        <div className="pa-welcome-footer-inner">
          <span>PA Workbench · Laboratorio técnico de Arquitectura de PC</span>
          <div className="pa-welcome-facts">
            <span className="pa-welcome-fact">
              <CheckCircle2 size={13} aria-hidden="true" /> Sin registro
            </span>
            <span className="pa-welcome-fact">
              <WifiOff size={13} aria-hidden="true" /> Modo offline (PWA)
            </span>
            <span className="pa-welcome-fact">
              <Award size={13} aria-hidden="true" /> Certificado PNG al 100 %
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
