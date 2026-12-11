import * as THREE from 'three';

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function finalizeColorTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper so procedural PBR maps look crisp & identical across renders
function hash1D(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export interface PbrMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createBrushedMetalPbr(
  tone: 'titanium' | 'aluminum' | 'copper' | 'graphite',
  repeatX = 2,
  repeatY = 2
): PbrMapSet {
  const size = 256;
  const colorC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);

  const palettes: Record<
    typeof tone,
    { base: [number, number, number]; variance: number; roughBase: number }
  > = {
    titanium: { base: [42, 52, 68], variance: 14, roughBase: 92 },
    aluminum: { base: [212, 219, 228], variance: 16, roughBase: 76 },
    copper: { base: [224, 134, 72], variance: 18, roughBase: 62 },
    graphite: { base: [30, 36, 46], variance: 12, roughBase: 112 },
  };
  const pal = palettes[tone];

  colorC.ctx.fillStyle = `rgb(${pal.base[0]},${pal.base[1]},${pal.base[2]})`;
  colorC.ctx.fillRect(0, 0, size, size);

  bumpC.ctx.fillStyle = 'rgb(128,128,128)';
  bumpC.ctx.fillRect(0, 0, size, size);

  roughC.ctx.fillStyle = `rgb(${pal.roughBase},${pal.roughBase},${pal.roughBase})`;
  roughC.ctx.fillRect(0, 0, size, size);

  // Fine horizontal anisotropic brushed metal streaks
  for (let y = 0; y < size; y++) {
    const r1 = hash1D(y * 1.37 + (tone === 'copper' ? 19 : 3));
    const delta = (r1 - 0.5) * pal.variance;
    const cr = Math.max(0, Math.min(255, Math.round(pal.base[0] + delta)));
    const cg = Math.max(0, Math.min(255, Math.round(pal.base[1] + delta)));
    const cb = Math.max(0, Math.min(255, Math.round(pal.base[2] + delta)));
    colorC.ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
    colorC.ctx.fillRect(0, y, size, 1);

    const bVal = Math.max(0, Math.min(255, Math.round(128 + (r1 - 0.5) * 58)));
    bumpC.ctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bumpC.ctx.fillRect(0, y, size, 1);

    const roVal = Math.max(24, Math.min(230, Math.round(pal.roughBase + (0.5 - r1) * 44)));
    roughC.ctx.fillStyle = `rgb(${roVal},${roVal},${roVal})`;
    roughC.ctx.fillRect(0, y, size, 1);
  }

  // Secondary broken micro-grain dashes along brush direction
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(hash1D(i * 3.1) * size);
    const y = Math.floor(hash1D(i * 7.3) * size);
    const len = 18 + Math.floor(hash1D(i * 11.7) * 64);
    const bright = hash1D(i * 17.9) > 0.5;
    colorC.ctx.fillStyle = bright ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    colorC.ctx.fillRect(x, y, len, 1);

    bumpC.ctx.fillStyle = bright ? 'rgba(220,220,220,0.22)' : 'rgba(40,40,40,0.22)';
    bumpC.ctx.fillRect(x, y, len, 1);
  }

  const map = finalizeColorTexture(colorC.canvas, repeatX, repeatY);
  const bumpMap = finalizeDataTexture(bumpC.canvas, repeatX, repeatY);
  const roughnessMap = finalizeDataTexture(roughC.canvas, repeatX, repeatY);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createPerforatedMeshPbr(repeatX = 6, repeatY = 3): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 128;
  const colorC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);

  // Anodized dark steel plate
  colorC.ctx.fillStyle = '#252f3f';
  colorC.ctx.fillRect(0, 0, size, size);
  bumpC.ctx.fillStyle = '#d8d8d8';
  bumpC.ctx.fillRect(0, 0, size, size);

  // Staggered CNC circular ventilation perforations
  const step = 16;
  for (let row = 0; row < size / step; row++) {
    for (let col = 0; col < size / step; col++) {
      const cx = col * step + (row % 2 === 0 ? 4 : 12);
      const cy = row * step + 8;

      // Dark hole interior
      colorC.ctx.fillStyle = '#090c12';
      colorC.ctx.beginPath();
      colorC.ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
      colorC.ctx.fill();

      // Subtle machined rim highlight
      colorC.ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      colorC.ctx.lineWidth = 1;
      colorC.ctx.stroke();

      bumpC.ctx.fillStyle = '#181818';
      bumpC.ctx.beginPath();
      bumpC.ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
      bumpC.ctx.fill();
    }
  }

  const map = finalizeColorTexture(colorC.canvas, repeatX, repeatY);
  const bumpMap = finalizeDataTexture(bumpC.canvas, repeatX, repeatY);
  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createScrewHeadTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(26, 24, 4, 32, 32, 30);
  grad.addColorStop(0, '#f1f5f9');
  grad.addColorStop(0.7, '#94a3b8');
  grad.addColorStop(1, '#475569');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  // Outer machined bevel ring
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(32, 32, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Phillips #00 cross recess
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 14, 8, 36);
  ctx.fillRect(14, 28, 36, 8);

  return finalizeColorTexture(canvas);
}

export function createMotherboardPbr(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const { canvas, ctx } = makeCanvas(512, 512);
  const bumpC = makeCanvas(512, 512);

  // Matte architectural dark charcoal-slate solder mask
  ctx.fillStyle = '#121b28';
  ctx.fillRect(0, 0, 512, 512);
  bumpC.ctx.fillStyle = '#707070';
  bumpC.ctx.fillRect(0, 0, 512, 512);

  // Subtle fiberglass FR-4 substrate cross-weave
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)';
  ctx.lineWidth = 1;
  bumpC.ctx.strokeStyle = 'rgba(150, 150, 150, 0.16)';
  bumpC.ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
    if (i % 16 === 0) {
      bumpC.ctx.beginPath();
      bumpC.ctx.moveTo(i, 0);
      bumpC.ctx.lineTo(i, 512);
      bumpC.ctx.stroke();
    }
  }

  // Ground plane copper pour polygons (subtle darker copper underneath solder mask)
  ctx.fillStyle = 'rgba(30, 54, 78, 0.35)';
  ctx.fillRect(36, 36, 220, 210);
  ctx.fillRect(285, 290, 188, 170);

  // Parallel differential-pair copper bus traces (45-degree mitered routing)
  const drawBus = (startX: number, startY: number, lines: number, spacing: number, dx1: number, dx2: number, dy2: number, dx3: number) => {
    for (let l = 0; l < lines; l++) {
      const off = l * spacing;
      const pts: [number, number][] = [
        [startX, startY + off],
        [startX + dx1, startY + off],
        [startX + dx1 + dx2, startY + off + dy2],
        [startX + dx1 + dx2 + dx3, startY + off + dy2],
      ];

      ctx.strokeStyle = l % 2 === 0 ? 'rgba(94, 166, 214, 0.36)' : 'rgba(56, 132, 184, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      bumpC.ctx.strokeStyle = '#c8c8c8';
      bumpC.ctx.lineWidth = 2;
      bumpC.ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? bumpC.ctx.moveTo(x, y) : bumpC.ctx.lineTo(x, y)));
      bumpC.ctx.stroke();

      // Gold via pad at end
      const last = pts[pts.length - 1];
      ctx.fillStyle = '#d4a13e';
      ctx.beginPath();
      ctx.arc(last[0], last[1], 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d14';
      ctx.beginPath();
      ctx.arc(last[0], last[1], 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  // CPU -> DIMM memory channels
  drawBus(205, 138, 8, 7, 75, 24, -24, 52);
  // CPU -> PCIe x16 lanes
  drawBus(180, 240, 6, 8, 20, 32, 82, 86);
  // Chipset -> M.2 / SATA / Rear I/O
  drawBus(82, 366, 5, 7, 74, 24, 24, 155);

  // Micro SMD capacitor & resistor arrays (solder pads + dark bodies)
  for (let i = 0; i < 85; i++) {
    const sx = 38 + Math.floor(hash1D(i * 4.3) * 432);
    const sy = 38 + Math.floor(hash1D(i * 9.1) * 432);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx, sy, 6, 3);
    ctx.fillStyle = i % 3 === 0 ? '#92400e' : '#1e293b';
    ctx.fillRect(sx + 1.5, sy, 3, 3);
    bumpC.ctx.fillStyle = '#f0f0f0';
    bumpC.ctx.fillRect(sx, sy, 6, 3);
  }

  // Technical silkscreen border lines & labels
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(12, 12, 488, 488);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  ctx.font = '700 14px Consolas, monospace';
  ctx.fillText('PA-Z790 WORKBENCH · REV 2.4', 36, 474);

  ctx.fillStyle = 'rgba(186, 198, 214, 0.65)';
  ctx.font = '700 10px Consolas, monospace';
  ctx.fillText('DIMM_A1 A2 B1 B2 · DDR5', 344, 58);
  ctx.fillText('M2_1 · PCIe 4.0 x4', 176, 286);
  ctx.fillText('PCIEX16_1 · GEN5', 124, 392);
  ctx.fillText('ATX_24P', 442, 154);

  // Grounded brass standoffs / mounting holes with tin pads
  const holes = [
    [24, 24],
    [488, 24],
    [24, 488],
    [488, 488],
    [256, 24],
    [256, 488],
  ];
  holes.forEach(([hx, hy]) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d14';
    ctx.beginPath();
    ctx.arc(hx, hy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // 6 perimeter ground vias around each mounting hole
    for (let v = 0; v < 6; v++) {
      const a = (v / 6) * Math.PI * 2;
      ctx.fillStyle = '#d4a13e';
      ctx.beginPath();
      ctx.arc(hx + Math.cos(a) * 9, hy + Math.sin(a) * 9, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    bumpC.ctx.fillStyle = '#202020';
    bumpC.ctx.beginPath();
    bumpC.ctx.arc(hx, hy, 7, 0, Math.PI * 2);
    bumpC.ctx.fill();
  });

  const map = finalizeColorTexture(canvas);
  const bumpMap = finalizeDataTexture(bumpC.canvas);
  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createMotherboardTexture(): THREE.CanvasTexture {
  return createMotherboardPbr().map;
}

export function createCpuIhsTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);

  // Nickel-plated copper heatspreader brushed gradient
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#c8d1dc');
  grad.addColorStop(0.45, '#e8eef5');
  grad.addColorStop(1, '#9aa5b5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Micro brushed lines
  for (let y = 0; y < 256; y += 2) {
    const a = 0.03 + hash1D(y * 2.1) * 0.05;
    ctx.fillStyle = y % 4 === 0 ? `rgba(15, 23, 42, ${a})` : `rgba(255, 255, 255, ${a})`;
    ctx.fillRect(0, y, 256, 1);
  }

  // Chamfered IHS perimeter step
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 224, 224);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 216, 216);

  // Laser-etched industrial CPU marking
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.font = '800 26px Consolas, monospace';
  ctx.fillText('ARCH-X8 PRO', 128, 98);

  ctx.fillStyle = '#334155';
  ctx.font = '700 15px Consolas, monospace';
  ctx.fillText('8C/16T · 5.00 GHz', 128, 132);
  ctx.font = '600 12px Consolas, monospace';
  ctx.fillText('L3 32MB · 105W TDP', 128, 158);

  // Tiny 2D DataMatrix laser code (real CPU touch)
  ctx.fillStyle = '#334155';
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if (hash1D(r * 13 + c * 7) > 0.42) {
        ctx.fillRect(190 + c * 5, 188 + r * 5, 4, 4);
      }
    }
  }

  // Pin-1 Golden Alignment Triangle (bottom-left corner)
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(26, 230);
  ctx.lineTo(54, 230);
  ctx.lineTo(26, 202);
  ctx.closePath();
  ctx.fill();

  return finalizeColorTexture(canvas);
}

export function createGpuBackplateTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);

  // Brushed dark gunmetal anodized aluminum backplate
  ctx.fillStyle = '#262d38';
  ctx.fillRect(0, 0, 512, 256);

  for (let y = 0; y < 256; y += 2) {
    const a = hash1D(y * 1.9) * 0.05;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(0, y, 512, 1);
  }

  // Subtle machined chamfer groove
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 236);

  // Precision diagonal structural rib
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(28, 222);
  ctx.lineTo(148, 38);
  ctx.lineTo(295, 38);
  ctx.stroke();

  // Pass-through flow-through fin cutouts (right side)
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#0c1017';
    ctx.fillRect(326 + i * 26, 48, 14, 160);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(326 + i * 26, 48, 14, 160);
  }

  // GPU die retention leaf-spring X-bracket (left-center)
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(126, 86, 84, 84);
  ctx.fillStyle = '#151b24';
  ctx.fillRect(138, 98, 60, 60);
  // 4 retention screws at bracket corners
  for (const [bx, by] of [
    [134, 94],
    [202, 94],
    [134, 162],
    [202, 162],
  ]) {
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clean technical silkscreen
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 20px Consolas, monospace';
  ctx.fillText('ARCH-RTX 16G', 32, 48);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 12px Consolas, monospace';
  ctx.fillText('GDDR6X · PCIe 4.0 x16 · 285W', 32, 228);

  return finalizeColorTexture(canvas);
}

export function createSsdLabelTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 140);

  // Dark matte black PCB base
  ctx.fillStyle = '#121a24';
  ctx.fillRect(0, 0, 512, 140);

  // Gold M.2 M-Key connector fingers on left edge
  ctx.fillStyle = '#d97706';
  for (let y = 14; y < 126; y += 11) {
    if (y > 46 && y < 64) continue; // M-Key notch gap
    ctx.fillRect(0, y, 36, 6);
  }

  // Graphene copper-foil thermal sticker
  ctx.fillStyle = '#161b22';
  ctx.fillRect(62, 14, 396, 112);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(62, 14, 396, 112);

  // Subtle metallic accent bar
  ctx.fillStyle = '#2da96c';
  ctx.fillRect(62, 14, 10, 112);

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 24px Consolas, monospace';
  ctx.fillText('NVMe GEN4 · 2280', 92, 58);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 17px Consolas, monospace';
  ctx.fillText('2 TB  ·  7,000 MB/s  ·  3.3V', 92, 96);

  return finalizeColorTexture(canvas);
}

export function createPsuLabelTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);

  ctx.fillStyle = '#181e27';
  ctx.fillRect(0, 0, 512, 256);

  // Brushed texture grain
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(0, y, 512, 1);
  }

  // Precision amber industrial band
  ctx.fillStyle = '#d98a1e';
  ctx.fillRect(0, 0, 16, 256);

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 48px Consolas, monospace';
  ctx.fillText('750W', 48, 108);

  ctx.fillStyle = '#d98a1e';
  ctx.font = '700 22px Consolas, monospace';
  ctx.fillText('80+ GOLD · ATX 3.0', 48, 152);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 16px Consolas, monospace';
  ctx.fillText('FULL MODULAR · +12V 62.5A · 100-240V', 48, 194);

  return finalizeColorTexture(canvas);
}
