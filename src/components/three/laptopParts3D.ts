import * as THREE from 'three';

export type LaptopPartId =
  | 'overview'
  | 'cpu'
  | 'gpu'
  | 'cooling'
  | 'ram'
  | 'ssd'
  | 'wifi'
  | 'battery'
  | 'speakers'
  | 'display';

export interface LaptopPartInfo {
  id: LaptopPartId;
  humanName: string;
  techName: string;
  dimensionsMm: string;
  color: string;
  role: string;
  vsDesktop: string;
  specs: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const LAPTOP_PARTS_3D: Record<LaptopPartId, LaptopPartInfo> = {
  overview: {
    id: 'overview',
    humanName: 'Anatomía 3D · Laptop 14"',
    techName: 'Chasis CNC · Perfil 16 mm',
    dimensionsMm: '312 × 221 × 16 mm',
    color: '#4f8bff',
    role: 'Inspección interna de arquitectura portátil: placa compacta, heatpipes duales de cobre, SO-DIMM DDR5, M.2 NVMe y batería Li-Po.',
    vsDesktop: 'Mismos bloques funcionales que una Torre ATX con TDP reducido (15–115 W) y empaquetado plano.',
    specs: ['Chasis Aluminio CNC', 'Heatpipes Duales', 'Batería 75 Wh'],
    cameraPos: [0.0, 4.1, 4.9],
    cameraTarget: [0, 0.35, 0.1],
  },
  cpu: {
    id: 'cpu',
    humanName: 'Procesador Móvil (CPU)',
    techName: 'CPU BGA Soldado · Bajo Consumo',
    dimensionsMm: '40 × 25 × 1.8 mm (BGA)',
    color: '#ea580c',
    role: 'Ejecuta todas las instrucciones del sistema y programas. En laptops suele ir soldado directamente a la placa madre y optimizado para ahorrar batería (15W–45W).',
    vsDesktop: 'En PC de escritorio el CPU va en un socket desmontable y consume 65W–170W; aquí es más eficiente y compacto.',
    specs: ['8–14 Núcleos Híbridos', '15W–45W TDP', 'Placa de cobre directa'],
    cameraPos: [-0.85, 2.15, 2.05],
    cameraTarget: [-0.55, 0.1, -0.25],
  },
  gpu: {
    id: 'gpu',
    humanName: 'Chip Gráfico Dedicado (GPU)',
    techName: 'GPU Móvil + Chips VRAM alrededor',
    dimensionsMm: '29 × 29 × 2.1 mm (Die + BGA)',
    color: '#e11d48',
    role: 'Acelera gráficos 3D, edición de video e IA. A diferencia de una torre, el silicio gráfico y sus chips de memoria VRAM van soldados directo sobre la placa madre.',
    vsDesktop: 'No existe una tarjeta grande con ranura PCIe x16; comparte los tubos de cobre con el CPU.',
    specs: ['VRAM GDDR6 soldada', '45W–115W móvil', 'Paralelismo 3D/IA'],
    cameraPos: [0.95, 2.15, 2.05],
    cameraTarget: [0.45, 0.1, -0.25],
  },
  cooling: {
    id: 'cooling',
    humanName: 'Turbinas Blower y Heatpipes',
    techName: 'Doble Ventilador + Tubos de Cobre',
    dimensionsMm: 'Ø 52 × 6.5 mm · Heatpipes 2.2 mm',
    color: '#d97706',
    role: 'Los tubos planos de cobre (heatpipes) transportan el calor desde CPU y GPU hacia los extremos traseros, donde 2 turbinas centrífugas lo expulsan fuera del chasis.',
    vsDesktop: 'En vez de una torre alta de aluminio o líquida, la laptop usa tubos planos de cobre y turbinas ultra delgadas.',
    specs: ['2 Turbinas Blower', '3 Heatpipes de Cobre', 'Salida trasera de aire'],
    cameraPos: [0.0, 2.8, 2.9],
    cameraTarget: [0.0, 0.15, -0.35],
  },
  ram: {
    id: 'ram',
    humanName: 'Memoria RAM Portátil',
    techName: 'Módulo SO-DIMM DDR5 (262 pines)',
    dimensionsMm: '69.6 × 30.0 × 3.8 mm',
    color: '#059669',
    role: 'Guarda los programas y pestañas abiertos actualmente. En laptops usa el formato reducido SO-DIMM (la mitad de largo que una RAM de escritorio) y se coloca acostada.',
    vsDesktop: 'Una PC de escritorio usa módulos DIMM largos puestos en vertical; la laptop usa SO-DIMM planos o memoria soldada.',
    specs: ['Formato SO-DIMM', '16 GB – 32 GB DDR5', 'Memoria Volátil'],
    cameraPos: [-1.15, 1.9, 2.1],
    cameraTarget: [-0.88, 0.08, 0.25],
  },
  ssd: {
    id: 'ssd',
    humanName: 'Almacenamiento NVMe',
    techName: 'SSD M.2 2280 PCIe 4.0',
    dimensionsMm: '22 × 80 × 2.3 mm',
    color: '#0284c7',
    role: 'Guarda permanentemente el sistema operativo, fotos y programas en chips Flash NAND sin partes móviles. Mismo estándar compacto M.2 que una torre moderna.',
    vsDesktop: 'Es una de las pocas piezas casi idénticas entre laptop y PC de escritorio (formato M.2 2280).',
    specs: ['NVMe PCIe 4.0 x4', '1 TB – 2 TB', '~7,000 MB/s · No Volátil'],
    cameraPos: [1.15, 1.9, 2.15],
    cameraTarget: [0.75, 0.08, 0.28],
  },
  wifi: {
    id: 'wifi',
    humanName: 'Tarjeta Wi-Fi y Bluetooth',
    techName: 'Módulo M.2 2230 Wi-Fi 6E / 7',
    dimensionsMm: '22 × 30 × 2.4 mm',
    color: '#7c3aed',
    role: 'Pequeño chip inalámbrico conectado a dos cables finos de antena que suben por la bisagra hasta detrás de la pantalla para lograr máxima señal.',
    vsDesktop: 'En escritorio suele ir integrada en la placa o por cable Ethernet directo.',
    specs: ['Wi-Fi 6E + BT 5.3', 'Antenas en la pantalla', 'Formato M.2 2230'],
    cameraPos: [1.85, 1.8, 1.65],
    cameraTarget: [1.38, 0.08, 0.08],
  },
  battery: {
    id: 'battery',
    humanName: 'Batería de Polímero de Litio',
    techName: 'Batería Li-Po · 75 Wh · 15.4V',
    dimensionsMm: '238 × 94 × 7.5 mm (4 Celdas)',
    color: '#475569',
    role: 'Ocupa casi un tercio del interior de la laptop. Reemplaza a la Fuente de Poder interna cuando estás desconectado, entregando corriente continua directa (DC).',
    vsDesktop: 'Una PC de escritorio usa una PSU de 550–850W conectada siempre a la pared; la laptop usa cargador externo + batería interna.',
    specs: ['75 Wh / 4870 mAh', '15.4V DC · 4 Celdas', 'Autonomía 8–12 h'],
    cameraPos: [0.0, 2.35, 2.85],
    cameraTarget: [0.0, 0.06, 0.85],
  },
  speakers: {
    id: 'speakers',
    humanName: 'Altavoces Estéreo Integrados',
    techName: 'Módulos Acústicos Izq / Der',
    dimensionsMm: '58 × 62 × 6.0 mm (c/u)',
    color: '#64748b',
    role: 'Dos cámaras acústicas ubicadas a los costados de la batería con pequeños parlantes afinados para reproducir sonido estéreo sin ocupar altura.',
    vsDesktop: 'En PC de escritorio el audio suele salir por bocinas externas o audífonos.',
    specs: ['Doble Driver Estéreo', 'Cámara de resonancia', 'Salida inferior/lateral'],
    cameraPos: [-1.75, 1.85, 2.35],
    cameraTarget: [-1.32, 0.06, 0.85],
  },
  display: {
    id: 'display',
    humanName: 'Pantalla IPS + Webcam',
    techName: 'Panel LCD/OLED + Cable eDP',
    dimensionsMm: '355 mm (14.0" 16:10 · 4.2 mm)',
    color: '#0f172a',
    role: 'Se conecta a la placa madre mediante un cable plano (eDP) oculto dentro de la bisagra central, junto a los cables de antena Wi-Fi y la cámara web superior.',
    vsDesktop: 'En escritorio el monitor es independiente y se conecta por HDMI o DisplayPort.',
    specs: ['14"–16" IPS / OLED', 'Conexión interna eDP', 'Webcam HD integrada'],
    cameraPos: [0.0, 2.35, 4.35],
    cameraTarget: [0.0, 1.35, -1.25],
  },
};

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function finalizeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createLaptopScreenTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 320);

  // Matte dark architectural blueprint screen (matching user reference!)
  ctx.fillStyle = '#252d3a';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y <= 320; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  return finalizeTexture(canvas);
}

export function createLaptopBatteryTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(640, 256);

  // Matte dark graphite Li-Po pack
  ctx.fillStyle = '#2b3340';
  ctx.fillRect(0, 0, 640, 256);

  // Cell seam dividers
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(320, 0);
  ctx.lineTo(320, 256);
  ctx.stroke();

  // Left technical spec block (matching reference style!)
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '800 22px "Segoe UI", sans-serif';
  ctx.fillText('BATERÍA DE POLÍMERO DE LITIO', 36, 54);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 18px Consolas, monospace';
  ctx.fillText('75 Wh  ·  15.4 V  ·  4870 mAh', 36, 88);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 14px Consolas, monospace';
  ctx.fillText('MODELO: ARCH-LP4S  ·  Li-Polymer 4 Celdas', 36, 118);

  // Crisp barcode graphic bottom-left
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(36, 162, 168, 46);
  ctx.fillStyle = '#0f172a';
  for (let bx = 44; bx < 196; bx += 6) {
    const w = (bx * 7) % 3 === 0 ? 3.5 : 1.8;
    ctx.fillRect(bx, 168, w, 34);
  }

  // Right orange warning box (just like reference!)
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.strokeRect(390, 82, 210, 122);
  ctx.fillStyle = '#f59e0b';
  ctx.font = '800 16px "Segoe UI", sans-serif';
  ctx.fillText('PRECAUCIÓN', 410, 112);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 12px "Segoe UI", sans-serif';
  ctx.fillText('No perforar ni exponer', 410, 140);
  ctx.fillText('a temperaturas > 60 °C.', 410, 160);
  ctx.fillText('Desconectar antes de abrir.', 410, 180);

  return finalizeTexture(canvas);
}

export function createLaptopMoboPbr(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const { canvas, ctx } = makeCanvas(512, 256);
  const bumpC = makeCanvas(512, 256);

  // Deep matte black-slate high-density mobile PCB
  ctx.fillStyle = '#151c26';
  ctx.fillRect(0, 0, 512, 256);
  bumpC.ctx.fillStyle = '#6c6c6c';
  bumpC.ctx.fillRect(0, 0, 512, 256);

  // Subtle substrate grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y < 256; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Routed differential copper buses with 45-deg bends
  ctx.strokeStyle = 'rgba(212, 161, 62, 0.28)';
  ctx.lineWidth = 1.4;
  bumpC.ctx.strokeStyle = '#c4c4c4';
  bumpC.ctx.lineWidth = 1.8;
  for (let i = 0; i < 14; i++) {
    const y = 24 + i * 15;
    const bend = (i % 3) * 14 - 10;
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(185, y);
    ctx.lineTo(205, y + bend);
    ctx.lineTo(482, y + bend);
    ctx.stroke();

    bumpC.ctx.beginPath();
    bumpC.ctx.moveTo(28, y);
    bumpC.ctx.lineTo(185, y);
    bumpC.ctx.lineTo(205, y + bend);
    bumpC.ctx.lineTo(482, y + bend);
    bumpC.ctx.stroke();
  }

  // Micro SMD capacitors, resistors & gold test vias
  for (let i = 0; i < 110; i++) {
    const x = 24 + ((i * 73) % 462);
    const y = 16 + ((i * 41) % 222);
    if (i % 5 === 0) {
      // Gold via
      ctx.fillStyle = '#d4a13e';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d14';
      ctx.beginPath();
      ctx.arc(x, y, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x, y, 6, 3);
      ctx.fillStyle = i % 3 === 0 ? '#92400e' : '#1e293b';
      ctx.fillRect(x + 1.5, y, 3, 3);
      bumpC.ctx.fillStyle = '#ededed';
      bumpC.ctx.fillRect(x, y, 6, 3);
    }
  }

  // Silkscreen reference markings
  ctx.fillStyle = 'rgba(203, 213, 225, 0.58)';
  ctx.font = '700 9px Consolas, monospace';
  ctx.fillText('ARCH-MB14 REV 3.1 · 10-LAYER HDI', 28, 240);
  ctx.fillText('BAT_CONN · 15.4V', 200, 240);

  const map = finalizeTexture(canvas);
  const bumpMap = new THREE.CanvasTexture(bumpC.canvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createLaptopMoboTexture(): THREE.CanvasTexture {
  return createLaptopMoboPbr().map;
}

export function createLaptopSsdTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 128);
  ctx.fillStyle = '#1e2430';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 108);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 30px Consolas, monospace';
  ctx.fillText('NVMe PCIe 4.0', 36, 62);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 20px Consolas, monospace';
  ctx.fillText('M.2 2280 · 2 TB · 7,000 MB/s', 36, 98);

  return finalizeTexture(canvas);
}

export function createKeyboardDeckTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 340);

  // Silver anodized aluminum deck
  ctx.fillStyle = '#d5dce4';
  ctx.fillRect(0, 0, 512, 340);

  // Recessed dark keyboard well
  ctx.fillStyle = '#1e2430';
  ctx.fillRect(36, 28, 440, 168);

  // Clean keycap grid
  ctx.fillStyle = '#2d3748';
  const rows = 6;
  const cols = 14;
  const kw = 26;
  const kh = 21;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 5 && c >= 4 && c <= 9) continue; // Spacebar slot
      ctx.fillRect(46 + c * 30.2, 36 + r * 25.8, kw, kh);
    }
  }
  // Spacebar
  ctx.fillRect(46 + 4 * 30.2, 36 + 5 * 25.8, 178, kh);

  // Glass trackpad centered below
  ctx.fillStyle = '#c1cbd7';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.fillRect(176, 218, 160, 100);
  ctx.strokeRect(176, 218, 160, 100);

  return finalizeTexture(canvas);
}
