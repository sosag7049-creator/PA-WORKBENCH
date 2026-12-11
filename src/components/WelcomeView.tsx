import { useState } from 'react';
import { ArrowRight, Laptop, Monitor, Wrench } from 'lucide-react';
import { COURSE_MODULES } from '../data/stageMeta';
import { BIT_HARDWARE_TIPS, BitMascot } from './BitMascot';
import { BrandLogo } from './BrandLogo';
import { IntroOverlay } from './IntroOverlay';
import './WelcomeView.css';

interface WelcomeViewProps {
  playIntro?: boolean;
  onEnter: () => void;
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
    cta: string;
  }
> = {
  atx: {
    title: 'Estudio 3D · Torre PC ATX',
    dim: '450 × 210 × 460 mm',
    desc: 'Inspecciona, desarma y ensambla paso a paso placa madre, CPU, RAM Dual Channel, SSD NVMe, PSU y GPU con vista de Rayos X y flujos térmicos.',
    specs: [
      ['Componentes 3D', '6 módulos interactivos'],
      ['Modos de vista', 'Armado · Despiece · Rayos X'],
      ['Cotas físicas', 'Sistema métrico (mm)'],
      ['Motor gráfico', '60 FPS WebGL optimizado'],
    ],
    cta: 'Abrir Torre ATX 3D',
  },
  laptop: {
    title: 'Estudio 3D · Laptop 14"',
    dim: '314 × 220 × 17 mm',
    desc: 'Practica el protocolo seguro de mantenimiento eléctrico de 5 pasos: desconexión de batería antes de manipular módulos SO-DIMM DDR5 y M.2 NVMe.',
    specs: [
      ['Protocolo ESD', '5 pasos guiados'],
      ['Subsistemas', 'Batería · VRM · Dual Fan'],
      ['Inspección', 'Teclado desmontable · Rayos X'],
      ['Seguridad', 'Validación de orden eléctrico'],
    ],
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
      ['Telemetría', 'Temperatura (°C) y potencia (W)'],
    ],
    cta: 'Abrir Diagnóstico',
  },
};

export function WelcomeView({
  playIntro = true,
  onEnter,
  onOpenStudioPreview,
  onOpenDiagnosticsPreview,
}: WelcomeViewProps) {
  const [introActive, setIntroActive] = useState<boolean>(playIntro);
  const [tipIdx, setTipIdx] = useState<number>(0);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('atx');

  const activeSpec = PREVIEW_SPECS[previewTab];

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
          <BrandLogo size={34} showText />

          <div className="pa-welcome-mascot-pill">
            <BitMascot
              size={44}
              onPoke={() => setTipIdx((i) => (i + 1) % BIT_HARDWARE_TIPS.length)}
            />
            <span className="pa-welcome-mascot-bubble" title={BIT_HARDWARE_TIPS[tipIdx]}>
              {BIT_HARDWARE_TIPS[tipIdx]}
            </span>
          </div>
        </div>
      </header>

      <main className="pa-welcome-main">
        <section className="pa-welcome-hero" aria-labelledby="welcome-heading">
          <div className="pa-welcome-copy">
            <h1 id="welcome-heading" className="pa-welcome-h1">
              Arquitectura de PC práctica, de cero a armado y diagnóstico real.
            </h1>

            <p className="pa-welcome-lead">
              PA Workbench integra 10 sesiones de 40 min, modelos 3D interactivos de Torre ATX y Laptop 14&quot;, simuladores de lógica y diagnóstico de fallas técnicas en un solo entorno.
            </p>

            <div className="pa-welcome-ctas">
              <button type="button" className="pa-welcome-btn-primary" onClick={onEnter}>
                <span>Entrar a PA Workbench</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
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
                <button type="button" className="pa-welcome-preview-link" onClick={handlePreviewJump}>
                  {activeSpec.cta} <ArrowRight size={14} aria-hidden="true" />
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
          <span>PA Workbench · Laboratorio de Arquitectura de PC</span>
        </div>
      </footer>
    </div>
  );
}
