import { useEffect, useRef, useState } from 'react';
import { playClick } from '../utils/soundFx';
import './BitMascot.css';

export const BIT_HARDWARE_TIPS = [
  'Pulsa Ctrl+K para saltar a cualquier clase o falla.',
  'RAM Dual Channel: instala pares en A2 y B2.',
  'Laptop ESD: desconecta la batería antes de RAM/SSD.',
  'LEDs EZ-Debug: CPU → DRAM → VGA → BOOT.',
  'NVMe M.2 usa 4 carriles PCIe directos al CPU.',
  'Presiona G en cualquier vista para abrir el Glosario.',
];

interface BitMascotProps {
  size?: number;
  paused?: boolean;
  interactive?: boolean;
  trackPointer?: boolean;
  initialHop?: boolean;
  title?: string;
  onPoke?: () => void;
}

export function BitMascot({
  size = 64,
  paused = false,
  interactive = true,
  trackPointer = true,
  initialHop = false,
  title = 'Bit · Micro-CPU de PA Workbench (clic para saludar)',
  onPoke,
}: BitMascotProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [hopping, setHopping] = useState(initialHop);
  const [pupilOffset, setPupilOffset] = useState<{ x: number; y: number }>({ x: 0.6, y: -0.4 });

  useEffect(() => {
    if (!hopping) return;
    const t = window.setTimeout(() => setHopping(false), 540);
    return () => window.clearTimeout(t);
  }, [hopping]);

  // Subtle cartoon pupil tracking (clamped ±2.2px, disabled when paused or reduced motion)
  useEffect(() => {
    if (!trackPointer || paused) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onMove = (e: PointerEvent) => {
      const el = btnRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const mag = Math.min(1, dist / 240);
      setPupilOffset({
        x: Number(((dx / dist) * 2.2 * mag).toFixed(2)),
        y: Number(((dy / dist) * 1.8 * mag).toFixed(2)),
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [trackPointer, paused]);

  const handleClick = () => {
    if (!interactive) return;
    playClick();
    setHopping(false);
    window.requestAnimationFrame(() => setHopping(true));
    onPoke?.();
  };

  const svgContent = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className="pa-bit-svg"
      aria-hidden="true"
    >
      {/* Ground Contact Shadow */}
      <ellipse className="pa-bit-shadow" cx="56" cy="111" rx="25" ry="4.5" fill="#171614" opacity="0.15" />

      {/* Joyful Copper Spark Lines (burst on click/hop) */}
      <g className="pa-bit-sparks" stroke="#b94818" strokeWidth="2.6" strokeLinecap="round">
        <line x1="20" y1="22" x2="12" y2="14" />
        <line x1="56" y1="10" x2="56" y2="3" />
        <line x1="94" y1="18" x2="103" y2="11" />
        <circle cx="106" cy="30" r="2.2" fill="#b94818" stroke="none" />
        <circle cx="10" cy="35" r="2" fill="#c9962b" stroke="none" />
      </g>

      {/* Main Bouncing Character Group */}
      <g className="pa-bit-body">
        {/* Rubber-Hose Legs */}
        <path
          d="M44 83 C43 93, 41 97, 39 102"
          stroke="#171614"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <path
          d="M68 83 C69 93, 71 97, 73 102"
          stroke="#171614"
          strokeWidth="5.2"
          strokeLinecap="round"
        />

        {/* Chunky Retro-Cartoon Copper Sneakers */}
        <g>
          {/* Left Shoe */}
          <path
            d="M25 103 C25 97, 33 95, 43 97 L46 105 C46 107, 44 108, 42 108 L28 108 C26 108, 25 106, 25 103 Z"
            fill="#b94818"
            stroke="#171614"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M26 105 H45" stroke="#faf9f5" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34 99 L37 101" stroke="#faf9f5" strokeWidth="1.6" strokeLinecap="round" />

          {/* Right Shoe */}
          <path
            d="M87 103 C87 97, 79 95, 69 97 L66 105 C66 107, 68 108, 70 108 L84 108 C86 108, 87 106, 87 103 Z"
            fill="#b94818"
            stroke="#171614"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M67 105 H86" stroke="#faf9f5" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M78 99 L75 101" stroke="#faf9f5" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Left Arm on Hip (classic cartoon stance) */}
        <path
          d="M28 58 C16 60, 15 73, 27 75"
          stroke="#171614"
          strokeWidth="4.8"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="26" cy="75" r="5" fill="#faf9f5" stroke="#171614" strokeWidth="2.3" />

        {/* Right Waving Arm + Retro 4-Finger Glove */}
        <g className="pa-bit-arm-wave">
          <path
            d="M84 56 C94 53, 98 44, 100 35"
            stroke="#171614"
            strokeWidth="4.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* White Cartoon Waving Hand */}
          <g transform="translate(100 31) rotate(12)">
            <ellipse cx="0" cy="2" rx="6.5" ry="6" fill="#faf9f5" stroke="#171614" strokeWidth="2.3" />
            <line x1="-5" y1="-2" x2="-7" y2="-7" stroke="#171614" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="-1.5" y1="-3.5" x2="-2" y2="-9.5" stroke="#171614" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="2.5" y1="-3" x2="4" y2="-9" stroke="#171614" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="5.5" y1="0" x2="8.5" y2="-3.5" stroke="#171614" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="0" cy="2" rx="5.2" ry="4.6" fill="#faf9f5" />
          </g>
        </g>

        {/* Gold / Brass CPU Pins (Top, Bottom, Sides) */}
        <g stroke="#171614" strokeWidth="1.8" strokeLinecap="round">
          {/* Top pins */}
          <rect x="37" y="18" width="5" height="8" rx="1.5" fill="#c9962b" />
          <rect x="48" y="18" width="5" height="8" rx="1.5" fill="#c9962b" />
          <rect x="59" y="18" width="5" height="8" rx="1.5" fill="#c9962b" />
          <rect x="70" y="18" width="5" height="8" rx="1.5" fill="#c9962b" />
          {/* Left pins */}
          <rect x="20" y="34" width="8" height="4.8" rx="1.5" fill="#c9962b" />
          <rect x="20" y="45" width="8" height="4.8" rx="1.5" fill="#c9962b" />
          <rect x="20" y="65" width="8" height="4.8" rx="1.5" fill="#c9962b" />
          {/* Right pins */}
          <rect x="84" y="34" width="8" height="4.8" rx="1.5" fill="#c9962b" />
          <rect x="84" y="65" width="8" height="4.8" rx="1.5" fill="#c9962b" />
        </g>

        {/* CPU Outer Substrate Body (Warm Graphite + Copper Pin-1 Triangle) */}
        <rect
          x="26"
          y="25"
          width="60"
          height="60"
          rx="11"
          fill="#262420"
          stroke="#171614"
          strokeWidth="3"
        />

        {/* Copper Pin-1 Corner Indicator */}
        <polygon points="31,30 39,30 31,38" fill="#b94818" />

        {/* Brushed Cream IHS Faceplate */}
        <rect
          x="33"
          y="32"
          width="46"
          height="46"
          rx="7"
          fill="#faf9f5"
          stroke="#171614"
          strokeWidth="2.2"
        />

        {/* Expressive Eyebrows */}
        <path
          d="M42 42 Q47 38.5 52 41.5"
          stroke="#171614"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M60 41.5 Q65 38.5 70 42"
          stroke="#171614"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Big Cartoon Eyes */}
        <g>
          <ellipse cx="47" cy="51.5" rx="6.2" ry="7.8" fill="#ffffff" stroke="#171614" strokeWidth="2.2" />
          <ellipse cx="65" cy="51.5" rx="6.2" ry="7.8" fill="#ffffff" stroke="#171614" strokeWidth="2.2" />

          {/* Tracking Pupils + Specular Highlight */}
          <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
            <ellipse cx="47.5" cy="52" rx="3.1" ry="4.1" fill="#171614" />
            <circle cx="49" cy="50" r="1.2" fill="#ffffff" />

            <ellipse cx="65.5" cy="52" rx="3.1" ry="4.1" fill="#171614" />
            <circle cx="67" cy="50" r="1.2" fill="#ffffff" />
          </g>

          {/* Animated Eyelid Blink Overlay */}
          <ellipse className="pa-bit-eye-lid" cx="47" cy="51.5" rx="6.6" ry="8.1" fill="#ebe7de" />
          <ellipse className="pa-bit-eye-lid" cx="65" cy="51.5" rx="6.6" ry="8.1" fill="#ebe7de" />
        </g>

        {/* Cheerful Open Cartoon Smile + Copper Tongue */}
        <path
          d="M47 63.5 Q56 72.5 65 63.5 Z"
          fill="#171614"
          stroke="#171614"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M51 67.2 Q56 64.5 61 67.2 Q56 70.5 51 67.2 Z" fill="#d9612b" />

        {/* Subtle Rosy Copper Cheek Ticks */}
        <ellipse cx="39.5" cy="60.5" rx="2.4" ry="1.4" fill="#d9612b" opacity="0.32" />
        <ellipse cx="72.5" cy="60.5" rx="2.4" ry="1.4" fill="#d9612b" opacity="0.32" />
      </g>
    </svg>
  );

  if (!interactive) {
    return (
      <span className={`pa-bit-btn ${paused ? 'is-paused' : ''} ${hopping ? 'is-hopping' : ''}`}>
        {svgContent}
      </span>
    );
  }

  return (
    <button
      ref={btnRef}
      type="button"
      className={`pa-bit-btn ${paused ? 'is-paused' : ''} ${hopping ? 'is-hopping' : ''}`}
      onClick={handleClick}
      title={title}
      aria-label={title}
    >
      {svgContent}
    </button>
  );
}
