export type Part3DId =
  | 'overview'
  | 'cpu'
  | 'cooler'
  | 'ram'
  | 'gpu'
  | 'ssd'
  | 'mobo'
  | 'psu'
  | 'fans';

export type Flow3DMode = 'none' | 'power' | 'load' | 'compute' | 'graphics' | 'airflow';

export interface Part3DInfo {
  id: Part3DId;
  humanName: string;
  techName: string;
  dimensionsMm: string;
  color: string;
  role: string;
  analogy: string;
  specs: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const PC_PARTS_3D: Record<Part3DId, Part3DInfo> = {
  overview: {
    id: 'overview',
    humanName: 'PC Completa (Vista General)',
    techName: 'Torre ATX Mid-Tower',
    dimensionsMm: '450 × 215 × 465 mm',
    color: '#38bdf8',
    role: 'Inspección 3D de chasis ATX, flujo eléctrico 12V/5V y buses de alta velocidad.',
    analogy: 'Estación modular: energía abajo, placa central, cómputo arriba y gráficos PCIe x16.',
    specs: ['Chasis Mid-Tower ATX', 'Cristal Templado', 'Flujo Frente → Atrás'],
    cameraPos: [4.6, 2.5, 5.4],
    cameraTarget: [0, 0.1, 0],
  },
  cpu: {
    id: 'cpu',
    humanName: 'Procesador (CPU)',
    techName: 'CPU · Socket AM5 / LGA',
    dimensionsMm: '37.5 × 37.5 × 4.4 mm',
    color: '#a78bfa',
    role: 'Ejecuta miles de millones de instrucciones por segundo (ciclo Fetch → Decode → Execute) y coordina a todos los demás componentes.',
    analogy: 'El Chef principal que lee cada receta y dirige toda la cocina.',
    specs: ['8 Núcleos / 16 Hilos', '5.0 GHz de Reloj', 'Caché L1/L2/L3 interna'],
    cameraPos: [0.6, 1.5, 2.7],
    cameraTarget: [-0.35, 0.72, -0.32],
  },
  cooler: {
    id: 'cooler',
    humanName: 'Disipador Torre',
    techName: 'Disipador Torre + Tubos de Cobre',
    dimensionsMm: '125 × 100 × 158 mm',
    color: '#94a3b8',
    role: 'Absorbe el calor del procesador a través de la pasta térmica y tubos de cobre (heatpipes), y su ventilador lo empuja hacia la salida trasera.',
    analogy: 'El radiador y ventilador del motor de un auto.',
    specs: ['4 Heatpipes de Cobre', 'Aletas de Aluminio', '60–75 °C bajo carga'],
    cameraPos: [1.2, 1.8, 3.0],
    cameraTarget: [-0.35, 0.76, 0.05],
  },
  ram: {
    id: 'ram',
    humanName: 'Memoria RAM DDR5',
    techName: 'DIMM 288 pines (Dual Channel)',
    dimensionsMm: '133.35 × 31.25 × 7.2 mm',
    color: '#38bdf8',
    role: 'Guarda los programas y archivos abiertos en este instante para que el CPU acceda a ellos en nanosegundos. Es volátil: se vacía al apagar.',
    analogy: 'Tu escritorio: mientras más grande, más libros y apps puedes tener abiertos sin atorarte.',
    specs: ['32 GB (2×16 GB)', 'DDR5 6000 MT/s', 'Ranuras A2 y B2'],
    cameraPos: [2.2, 1.5, 2.7],
    cameraTarget: [0.58, 0.72, -0.2],
  },
  gpu: {
    id: 'gpu',
    humanName: 'Tarjeta Gráfica (GPU)',
    techName: 'GPU Dedicada · PCIe 4.0 x16',
    dimensionsMm: '304 × 137 × 61 mm (3-Slot)',
    color: '#f472b6',
    role: 'Contiene miles de núcleos paralelos especializados en dibujar millones de píxeles, videojuegos 3D, edición de video e Inteligencia Artificial.',
    analogy: 'Un ejército de cientos de artistas pintando el cuadro completo al mismo tiempo.',
    specs: ['Bus PCIe 4.0 x16', '12–16 GB VRAM', 'Doble ventilador activo'],
    cameraPos: [1.5, 0.35, 3.2],
    cameraTarget: [0.05, -0.25, 0.25],
  },
  ssd: {
    id: 'ssd',
    humanName: 'Almacenamiento SSD M.2',
    techName: 'SSD M.2 2280 NVMe Gen4',
    dimensionsMm: '22 × 80 × 2.3 mm',
    color: '#10b981',
    role: 'Almacena permanentemente Windows, tus fotos, proyectos y juegos en chips Flash NAND. No pierde los datos cuando apagas la PC.',
    analogy: 'Un archivero súper ordenado con cinta transportadora ultrarrápida.',
    specs: ['1 TB – 2 TB NVMe', '~7,000 MB/s lectura', 'Memoria No Volátil'],
    cameraPos: [0.7, 0.55, 2.3],
    cameraTarget: [-0.2, 0.16, -0.35],
  },
  mobo: {
    id: 'mobo',
    humanName: 'Placa Madre (ATX)',
    techName: 'Motherboard Estándar ATX',
    dimensionsMm: '305 × 244 × 1.6 mm',
    color: '#34d399',
    role: 'Interconecta física y eléctricamente al CPU, RAM, GPU, SSD y fuente mediante pistas de cobre (Buses de Datos, Direcciones y Control).',
    analogy: 'El sistema nervioso y las calles que unen todos los edificios de la ciudad.',
    specs: ['Formato ATX', 'Chipset + VRM 12V', 'UEFI / BIOS integrada'],
    cameraPos: [2.4, 1.0, 3.9],
    cameraTarget: [0, 0.3, -0.45],
  },
  psu: {
    id: 'psu',
    humanName: 'Fuente de Poder (PSU)',
    techName: 'PSU 750W · Estándar ATX',
    dimensionsMm: '150 × 140 × 86 mm',
    color: '#f59e0b',
    role: 'Transforma la corriente alterna (AC) del enchufe en voltajes exactos y seguros de corriente continua (12V, 5V, 3.3V) para toda la PC.',
    analogy: 'El transformador que reparte energía exacta sin quemar los aparatos.',
    specs: ['750W 80+ Gold', 'Cables 24p / CPU / PCIe', 'Protecciones OVP/OCP'],
    cameraPos: [-1.4, -0.8, 3.5],
    cameraTarget: [-0.7, -1.25, -0.1],
  },
  fans: {
    id: 'fans',
    humanName: 'Ventilación de Chasis',
    techName: 'Ventiladores 120 mm PWM',
    dimensionsMm: '120 × 120 × 25 mm (×4)',
    color: '#60a5fa',
    role: 'Los 3 ventiladores frontales meten aire fresco del cuarto y el ventilador trasero expulsa el aire caliente generado por CPU y GPU.',
    analogy: 'Abrir dos ventanas opuestas para crear corriente de aire constante.',
    specs: ['3× 120 mm Entrada (Frente)', '1× 120 mm Salida (Atrás)', 'Presión positiva'],
    cameraPos: [3.9, 1.2, 3.7],
    cameraTarget: [1.2, 0.0, 0],
  },
};

export const FLOW_3D_DESCRIPTIONS: Record<
  Flow3DMode,
  { label: string; color: string; summary: string }
> = {
  none: {
    label: 'Sin flujo',
    color: '#94a3b8',
    summary: 'Vista limpia de hardware. Elige un flujo abajo para ver señales viajando en 3D.',
  },
  power: {
    label: '1. Energía (PSU)',
    color: '#f59e0b',
    summary: 'La Fuente de Poder (abajo) envía 12V/5V hacia la Placa Madre, CPU y GPU.',
  },
  load: {
    label: '2. Carga (SSD → RAM)',
    color: '#10b981',
    summary: 'Al abrir un programa, los archivos viajan del SSD M.2 permanente hacia la RAM rápida.',
  },
  compute: {
    label: '3. Proceso (RAM ↔ CPU)',
    color: '#38bdf8',
    summary: 'El CPU lee instrucciones de la RAM y devuelve resultados miles de millones de veces/seg.',
  },
  graphics: {
    label: '4. Gráficos (CPU → GPU)',
    color: '#f472b6',
    summary: 'El CPU envía la escena por PCIe x16 a la GPU para renderizar millones de píxeles.',
  },
  airflow: {
    label: '5. Flujo Térmico',
    color: '#60a5fa',
    summary: 'Aire fresco (azul) entra por el frente, absorbe calor en CPU/GPU y sale caliente (rojo) por atrás.',
  },
};
