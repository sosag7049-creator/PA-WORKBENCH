import { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2, X } from 'lucide-react';

interface WhiteboardOverlayProps {
  active: boolean;
  onClose: () => void;
}

const PEN_COLORS = [
  { name: 'Cian', value: '#38bdf8' },
  { name: 'Ámbar', value: '#f59e0b' },
  { name: 'Rosa', value: '#f43f5e' },
  { name: 'Verde', value: '#10b981' },
  { name: 'Blanco', value: '#f8fafc' },
];

export function WhiteboardOverlay({ active, onClose }: WhiteboardOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState('#f59e0b');
  const [eraser, setEraser] = useState(false);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const prev = document.createElement('canvas');
      prev.width = canvas.width;
      prev.height = canvas.height;
      const prevCtx = prev.getContext('2d');
      if (prevCtx && canvas.width > 0 && canvas.height > 0) {
        prevCtx.drawImage(canvas, 0, 0);
      }

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      if (ctx && prev.width > 0 && prev.height > 0) {
        ctx.drawImage(prev, 0, 0);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [active]);

  if (!active) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);

    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (eraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 22;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="whiteboard-layer" role="region" aria-label="Pizarra del Profesor">
      <canvas
        ref={canvasRef}
        className="whiteboard-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      <div className="whiteboard-toolbar">
        <span className="badge" style={{ color: 'var(--accent-power)', borderColor: 'rgba(245,158,11,0.45)' }}>
          <PenTool size={13} /> Pizarra activa
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {PEN_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              title={c.name}
              aria-label={`Color ${c.name}`}
              onClick={() => {
                setEraser(false);
                setColor(c.value);
              }}
              style={{
                width: 22,
                height: 22,
                borderRadius: '999px',
                background: c.value,
                border: !eraser && color === c.value ? '2.5px solid #fff' : '1px solid rgba(255,255,255,0.25)',
                padding: 0,
              }}
            />
          ))}
        </div>

        <button
          type="button"
          className={eraser ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setEraser((e) => !e)}
        >
          <Eraser size={14} /> Borrador
        </button>

        <button type="button" className="btn-secondary" onClick={clearCanvas}>
          <Trash2 size={14} /> Limpiar
        </button>

        <button type="button" className="btn-secondary" onClick={onClose}>
          <X size={14} /> Salir
        </button>
      </div>
    </div>
  );
}
