import { useCallback, useEffect, useState } from 'react';
import { BitMascot } from './BitMascot';
import { BrandLogo } from './BrandLogo';
import './IntroOverlay.css';

interface IntroOverlayProps {
  onDone: () => void;
}

export function IntroOverlay({ onDone }: IntroOverlayProps) {
  const [leaving, setLeaving] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState('POST · Verificando arquitectura');

  const finishNow = useCallback(() => {
    setLeaving((already) => {
      if (already) return true;
      window.setTimeout(onDone, 360);
      return true;
    });
  }, [onDone]);

  useEffect(() => {
    // Respect prefers-reduced-motion immediately
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return;
    }

    const tPhase = window.setTimeout(() => {
      setPhaseLabel('POST OK · Banco listo');
    }, 950);

    const tLeave = window.setTimeout(() => {
      setLeaving(true);
    }, 1520);

    const tEnd = window.setTimeout(() => {
      onDone();
    }, 1920);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finishNow();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(tPhase);
      window.clearTimeout(tLeave);
      window.clearTimeout(tEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onDone, finishNow]);

  return (
    <div
      className={`pa-intro ${leaving ? 'is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Introducción de PA Workbench"
      onClick={finishNow}
    >
      <button
        type="button"
        className="pa-intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          finishNow();
        }}
      >
        Saltar (Esc)
      </button>

      <div className="pa-intro-stage" onClick={(e) => e.stopPropagation()}>
        <div className="pa-intro-emblem">
          <BrandLogo size={54} showText={false} forceActive />
          <span className="pa-intro-divider" aria-hidden="true" />
          <BitMascot size={82} interactive={false} trackPointer={false} initialHop />
        </div>

        <div className="pa-intro-wordmark">
          <div className="pa-intro-title">PA Workbench</div>
          <div className="pa-intro-sub">Arquitectura de PC · Estudio 3D y Diagnóstico</div>
        </div>

        <div className="pa-intro-bar-wrap">
          <div className="pa-intro-track" aria-hidden="true">
            <div className="pa-intro-fill" />
          </div>
          <div className="pa-intro-status">
            <span>{phaseLabel}</span>
            <span>ATX · 14&quot;</span>
          </div>
        </div>
      </div>
    </div>
  );
}
