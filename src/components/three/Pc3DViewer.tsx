import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Layers,
  Pause,
  Play,
  Power,
  RotateCcw,
  Ruler,
  ScanEye,
  Tag,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import {
  FLOW_3D_DESCRIPTIONS,
  PC_PARTS_3D,
  type Flow3DMode,
  type Part3DId,
} from './pcParts3D';
import {
  createBrushedMetalPbr,
  createCpuIhsTexture,
  createGpuBackplateTexture,
  createMotherboardPbr,
  createPerforatedMeshPbr,
  createPsuLabelTexture,
  createScrewHeadTexture,
  createSsdLabelTexture,
} from './pcTextures3D';
import { playClick, playError, playPostBeep, playSnap } from '../../utils/soundFx';

interface Pc3DViewerProps {
  initialPart?: Part3DId;
  initialFlow?: Flow3DMode;
  compact?: boolean;
  theme?: 'light';
  onCompleteBuild?: () => void;
}

interface AnimatedPartEntry {
  id: Part3DId;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodedOffset: THREE.Vector3;
  labelOffset: THREE.Vector3;
  highlightMeshes: THREE.Mesh[];
}

interface ParticleRunner {
  mesh: THREE.Mesh;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  mode: Flow3DMode;
  isAirflow?: boolean;
}

const LABELED_PARTS: { id: Part3DId; code: string; label: string; offsetPx: [number, number] }[] = [
  { id: 'cpu', code: '01', label: 'CPU', offsetPx: [-58, -18] },
  { id: 'cooler', code: '02', label: 'DISIPADOR', offsetPx: [-44, -30] },
  { id: 'ram', code: '03', label: 'RAM DDR5', offsetPx: [46, -24] },
  { id: 'ssd', code: '04', label: 'SSD M.2', offsetPx: [52, -8] },
  { id: 'gpu', code: '05', label: 'GPU', offsetPx: [52, 22] },
  { id: 'psu', code: '06', label: 'PSU 750W', offsetPx: [-54, 16] },
  { id: 'fans', code: '07', label: 'FLUJO AIRE', offsetPx: [42, -20] },
];

const LABELED_PART_MAP = Object.fromEntries(LABELED_PARTS.map((p) => [p.id, p])) as Record<
  string,
  (typeof LABELED_PARTS)[number]
>;

const SHORT_FLOW_LABELS: Record<Flow3DMode, string> = {
  none: 'Off',
  power: 'Energía',
  load: 'SSD→RAM',
  compute: 'RAM↔CPU',
  graphics: 'CPU→GPU',
  airflow: 'Térmico',
};

const BUILD_ORDER: { id: Part3DId; label: string; prompt: string; whyOrder: string }[] = [
  {
    id: 'mobo',
    label: 'Placa Madre',
    prompt: 'Paso 1/7: Instala la Placa Madre dentro del gabinete',
    whyOrder: 'Primero va la Placa Madre: es la base donde se conectan CPU, RAM, SSD y GPU.',
  },
  {
    id: 'cpu',
    label: 'CPU',
    prompt: 'Paso 2/7: Instala el Procesador (CPU) en el socket',
    whyOrder: 'El CPU debe ir en el socket antes de taparlo con el Disipador.',
  },
  {
    id: 'ssd',
    label: 'SSD M.2',
    prompt: 'Paso 3/7: Instala el SSD M.2 NVMe en su ranura',
    whyOrder: 'Conviene instalar el SSD M.2 antes de que la GPU grande tape esa zona.',
  },
  {
    id: 'ram',
    label: 'RAM DDR5',
    prompt: 'Paso 4/7: Encaja los 2 módulos RAM (Dual Channel)',
    whyOrder: 'La RAM se instala cómodamente antes de que el disipador y la GPU ocupen espacio.',
  },
  {
    id: 'cooler',
    label: 'Disipador',
    prompt: 'Paso 5/7: Monta el Disipador Torre sobre el CPU',
    whyOrder: 'El disipador va justo después del CPU y RAM para evacuar el calor.',
  },
  {
    id: 'gpu',
    label: 'GPU',
    prompt: 'Paso 6/7: Instala la Tarjeta Gráfica en PCIe x16',
    whyOrder: 'La GPU es pesada y ancha: se coloca casi al final para no estorbar el resto.',
  },
  {
    id: 'psu',
    label: 'Fuente PSU',
    prompt: 'Paso 7/7: Instala la Fuente de Poder (750W) y cables',
    whyOrder: 'Por último se monta la Fuente de Poder y se conectan los cables de energía.',
  },
];

const BUILD_TRAY_ORDER: Part3DId[] = ['gpu', 'mobo', 'ram', 'psu', 'cpu', 'cooler', 'ssd'];

function createFanAssembly(radius: number, ringColor: number, bladeColor = 0x475569) {
  const container = new THREE.Group();

  const frameGeo = new THREE.TorusGeometry(radius, radius * 0.13, 8, 20);
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.36,
    metalness: 0.68,
  });
  container.add(new THREE.Mesh(frameGeo, frameMat));

  const ledGeo = new THREE.TorusGeometry(radius * 0.92, radius * 0.04, 6, 20);
  const ledMat = new THREE.MeshStandardMaterial({
    color: ringColor,
    emissive: ringColor,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  container.add(new THREE.Mesh(ledGeo, ledMat));

  const rotor = new THREE.Group();
  const hubGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, radius * 0.16, 12);
  hubGeo.rotateX(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.78,
    roughness: 0.24,
  });
  rotor.add(new THREE.Mesh(hubGeo, hubMat));

  const bladeMat = new THREE.MeshStandardMaterial({
    color: bladeColor,
    roughness: 0.34,
    metalness: 0.45,
  });
  const sharedBladeGeo = new THREE.BoxGeometry(radius * 0.68, radius * 0.2, radius * 0.045);

  const bladeCount = 7;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(sharedBladeGeo, bladeMat);
    blade.position.set(Math.cos(angle) * radius * 0.48, Math.sin(angle) * radius * 0.48, 0);
    blade.rotation.z = angle;
    blade.rotation.x = 0.35;
    rotor.add(blade);
  }

  container.add(rotor);
  return { container, rotor };
}

function createCableBundle(
  points: [number, number, number][],
  radius: number,
  color: number,
  strands = 3,
  spread = 0.042,
  addCombs = false
) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.25,
  });

  const centerCurve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));

  for (let s = 0; s < strands; s++) {
    const offset = (s - (strands - 1) / 2) * spread;
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x + offset * 0.35, y + offset, z + offset * 0.35))
    );
    const tubeGeo = new THREE.TubeGeometry(curve, 16, radius, 6, false);
    const mesh = new THREE.Mesh(tubeGeo, mat);
    group.add(mesh);
  }

  if (addCombs) {
    const combMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });
    const combGeo = new THREE.BoxGeometry(0.08, strands * spread + 0.05, 0.09);
    for (const t of [0.42, 0.72]) {
      const pos = centerCurve.getPointAt(t);
      const comb = new THREE.Mesh(combGeo, combMat);
      comb.position.copy(pos);
      group.add(comb);
    }
  }

  return group;
}

export function Pc3DViewer({
  initialPart = 'overview',
  initialFlow = 'none',
  compact = false,
  theme = 'light',
  onCompleteBuild,
}: Pc3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineRefs = useRef<Record<string, SVGPolylineElement | null>>({});
  const dotRefs = useRef<Record<string, SVGCircleElement | null>>({});

  const [selectedPart, setSelectedPart] = useState<Part3DId>(initialPart);
  const [flowMode, setFlowMode] = useState<Flow3DMode>(initialFlow);
  const [exploded, setExploded] = useState<boolean>(false);
  const [glassClosed, setGlassClosed] = useState<boolean>(false);
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [buildMode, setBuildMode] = useState<boolean>(false);
  const [installedParts, setInstalledParts] = useState<Part3DId[]>([]);
  const [pcPoweredOn, setPcPoweredOn] = useState<boolean>(false);
  const [buildHint, setBuildHint] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    selectedPart,
    flowMode,
    exploded,
    glassClosed,
    xrayMode,
    showLabels,
    isPlaying,
    buildMode,
    installedParts,
    pcPoweredOn,
    theme,
    cameraNeedsLerp: false,
    desiredCamPos: new THREE.Vector3(...PC_PARTS_3D[initialPart].cameraPos),
    desiredTarget: new THREE.Vector3(...PC_PARTS_3D[initialPart].cameraTarget),
  });

  useEffect(() => {
    stateRef.current.theme = theme;
  }, [theme]);

  useEffect(() => {
    const info = PC_PARTS_3D[selectedPart];
    stateRef.current.selectedPart = selectedPart;
    stateRef.current.desiredCamPos.set(...info.cameraPos);
    stateRef.current.desiredTarget.set(...info.cameraTarget);
    stateRef.current.cameraNeedsLerp = true;
  }, [selectedPart]);

  useEffect(() => {
    stateRef.current.flowMode = flowMode;
  }, [flowMode]);

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.glassClosed = glassClosed;
  }, [glassClosed]);

  useEffect(() => {
    stateRef.current.xrayMode = xrayMode;
  }, [xrayMode]);

  useEffect(() => {
    stateRef.current.showLabels = showLabels;
  }, [showLabels]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.buildMode = buildMode;
    stateRef.current.installedParts = installedParts;
    stateRef.current.pcPoweredOn = pcPoweredOn;
  }, [buildMode, installedParts, pcPoweredOn]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError('Tu entorno no tiene aceleración WebGL disponible para renderizar el estudio 3D.');
      return;
    }

    let viewW = container.clientWidth || 960;
    let viewH = container.clientHeight || 560;
    renderer.setSize(viewW, viewH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural Studio PBR Textures (created once, zero runtime allocation)
    const moboPbr = createMotherboardPbr();
    const titaniumPbr = createBrushedMetalPbr('titanium', 2, 2);
    const copperPbr = createBrushedMetalPbr('copper', 2, 1);
    const perfPbr = createPerforatedMeshPbr(8, 3);
    const screwTex = createScrewHeadTexture();
    const cpuTex = createCpuIhsTexture();
    const gpuBackTex = createGpuBackplateTexture();
    const ssdTex = createSsdLabelTexture();
    const psuTex = createPsuLabelTexture();

    // Real studio reflections (RoomEnvironment via PMREM — 100% offline)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.88;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(39, viewW / viewH, 0.1, 55);
    camera.position.set(...PC_PARTS_3D[initialPart].cameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.085;
    controls.rotateSpeed = 0.88;
    controls.zoomSpeed = 0.95;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 11.0;
    controls.maxPolarAngle = Math.PI * 0.84;
    controls.target.set(...PC_PARTS_3D[initialPart].cameraTarget);

    let isOrbitDragging = false;
    const onControlStart = () => {
      isOrbitDragging = true;
      stateRef.current.cameraNeedsLerp = false;
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onControlEnd = () => {
      isOrbitDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Clean Studio 3-Point + Hemisphere + Interior Case Top LED
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x334155, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(4.5, 6.8, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.6;
    keyLight.shadow.camera.right = 3.6;
    keyLight.shadow.camera.top = 3.6;
    keyLight.shadow.camera.bottom = -3.6;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.92);
    fillLight.position.set(-5.0, 2.5, 4.5);
    scene.add(fillLight);

    const caseInteriorLight = new THREE.PointLight(0xf8fafc, 2.5, 8);
    caseInteriorLight.position.set(0.1, 1.55, 0.35);
    scene.add(caseInteriorLight);

    const rimCyan = new THREE.PointLight(0xe8c7b0, 1.15, 14);
    rimCyan.position.set(3.4, 1.8, 2.4);
    scene.add(rimCyan);

    // Clean Studio Showroom Pedestal (theme-reactive)
    const pedestalGeo = new THREE.CylinderGeometry(3.2, 3.45, 0.12, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x181816,
      roughness: 0.54,
      metalness: 0.36,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -2.01;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const pedestalRingMat = new THREE.MeshStandardMaterial({
      color: 0xd9612b,
      emissive: 0xd9612b,
      emissiveIntensity: 0.32,
      roughness: 0.35,
      metalness: 0.6,
    });
    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.21, 0.011, 8, 56),
      pedestalRingMat
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -1.946;
    scene.add(pedestalRing);

    const pcRoot = new THREE.Group();
    scene.add(pcRoot);

    const interactiveParts: AnimatedPartEntry[] = [];
    const spinningRotors: THREE.Object3D[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    const registerPart = (
      id: Part3DId,
      group: THREE.Group,
      explodedOffset: THREE.Vector3,
      labelOffset: THREE.Vector3,
      highlightMeshes: THREE.Mesh[]
    ) => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.userData.partId = id;
          clickableMeshes.push(obj);
        }
      });
      // Only major silhouette meshes cast shadows (massive GPU speedup!)
      highlightMeshes.forEach((m) => {
        m.castShadow = true;
      });
      interactiveParts.push({
        id,
        group,
        basePos: group.position.clone(),
        explodedOffset,
        labelOffset,
        highlightMeshes,
      });
    };

    // --- 1. ATX CASE SHELL (Brushed Titanium + Perforated Steel Ventilation) ---
    const caseGroup = new THREE.Group();
    const metalTitanium = new THREE.MeshStandardMaterial({
      map: titaniumPbr.map,
      bumpMap: titaniumPbr.bumpMap,
      bumpScale: 0.008,
      roughnessMap: titaniumPbr.roughnessMap,
      roughness: 0.85,
      metalness: 0.72,
    });
    const metalAccent = new THREE.MeshStandardMaterial({
      map: titaniumPbr.map,
      bumpMap: titaniumPbr.bumpMap,
      bumpScale: 0.006,
      color: 0xcbd5e1,
      roughness: 0.34,
      metalness: 0.8,
    });
    const perforatedSteelMat = new THREE.MeshStandardMaterial({
      map: perfPbr.map,
      bumpMap: perfPbr.bumpMap,
      bumpScale: 0.018,
      roughness: 0.48,
      metalness: 0.72,
    });
    const portSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.22 });
    const screwMat = new THREE.MeshStandardMaterial({ map: screwTex, metalness: 0.88, roughness: 0.24 });

    const backWall = new THREE.Mesh(new RoundedBoxGeometry(3.4, 3.6, 0.1, 2, 0.03), metalTitanium);
    backWall.position.set(0, 0, -0.82);
    caseGroup.add(backWall);

    const topPanel = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.1, 1.72, 2, 0.03), metalTitanium);
    topPanel.position.set(0, 1.8, 0);
    caseGroup.add(topPanel);

    // CNC perforated magnetic dust-filter mesh panel on top of ATX chassis
    const topVentMesh = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.016, 1.05), perforatedSteelMat);
    topVentMesh.position.set(0.05, 1.855, 0);
    caseGroup.add(topVentMesh);

    const topLedStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.03, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe0f2fe, emissiveIntensity: 2.0 })
    );
    topLedStrip.position.set(0, 1.73, 0.45);
    caseGroup.add(topLedStrip);

    const bottomPanel = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.12, 1.72, 2, 0.03), metalTitanium);
    bottomPanel.position.set(0, -1.8, 0);
    caseGroup.add(bottomPanel);

    const rearWall = new THREE.Mesh(new RoundedBoxGeometry(0.1, 3.6, 1.72, 2, 0.03), metalTitanium);
    rearWall.position.set(-1.7, 0, 0);
    caseGroup.add(rearWall);

    // Subtle CAD wireframe shell shown only in X-Ray mode
    const xrayOutlineMat = new THREE.LineBasicMaterial({
      color: 0xd9612b,
      transparent: true,
      opacity: 0.45,
    });
    const caseXrayOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.42, 3.62, 1.74)),
      xrayOutlineMat
    );
    caseXrayOutline.visible = false;
    caseGroup.add(caseXrayOutline);

    // Rear external I/O panel (USB 3.0 blue ports + Ethernet)
    const rearIoPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.86, 0.34), portSilver);
    rearIoPlate.position.set(-1.74, 0.78, -0.38);
    caseGroup.add(rearIoPlate);

    const usbBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
    for (let u = 0; u < 4; u++) {
      const usb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.14), usbBlue);
      usb.position.set(-1.75, 0.56 + u * 0.14, -0.38);
      caseGroup.add(usb);
    }

    const frontPostBack = new THREE.Mesh(new RoundedBoxGeometry(0.12, 3.6, 0.16, 2, 0.025), metalAccent);
    frontPostBack.position.set(1.66, 0, -0.76);
    caseGroup.add(frontPostBack);

    const frontPostFront = new THREE.Mesh(new RoundedBoxGeometry(0.12, 3.6, 0.16, 2, 0.025), metalAccent);
    frontPostFront.position.set(1.66, 0, 0.76);
    caseGroup.add(frontPostFront);

    for (const fx of [-1.35, 1.35]) {
      for (const fz of [-0.62, 0.62]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 16), metalAccent);
        foot.position.set(fx, -1.88, fz);
        caseGroup.add(foot);
      }
    }

    const shroudTop = new THREE.Mesh(new RoundedBoxGeometry(3.26, 0.06, 1.56, 2, 0.02), metalAccent);
    shroudTop.position.set(0, -0.92, -0.02);
    caseGroup.add(shroudTop);

    const shroudVent = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.012, 0.88), perforatedSteelMat);
    shroudVent.position.set(0.35, -0.885, 0.02);
    caseGroup.add(shroudVent);

    pcRoot.add(caseGroup);

    // Tempered Glass Side Panel (IBL reflection, zero expensive transmission pass!)
    const glassGroup = new THREE.Group();
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.35,
      depthWrite: false,
    });
    const glassBoxGeo = new THREE.BoxGeometry(3.32, 3.48, 0.04);
    glassGroup.add(new THREE.Mesh(glassBoxGeo, glassMat));
    glassGroup.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(glassBoxGeo),
        new THREE.LineBasicMaterial({ color: 0xd9612b, transparent: true, opacity: 0.38 })
      )
    );
    glassGroup.position.set(0, 0, 0.86);
    pcRoot.add(glassGroup);

    // --- 2. MOTHERBOARD (ATX with Silkscreen Texture + Solid Metallic Capacitors) ---
    const moboGroup = new THREE.Group();
    moboGroup.position.set(-0.22, 0.34, -0.62);

    const pcbEdgeMat = new THREE.MeshStandardMaterial({ color: 0x0f1824, roughness: 0.52, metalness: 0.28 });
    const pcbFrontMat = new THREE.MeshStandardMaterial({
      map: moboPbr.map,
      bumpMap: moboPbr.bumpMap,
      bumpScale: 0.016,
      roughness: 0.44,
      metalness: 0.28,
    });
    const moboBoard = new THREE.Mesh(new THREE.BoxGeometry(2.22, 2.38, 0.07), [
      pcbEdgeMat,
      pcbEdgeMat,
      pcbEdgeMat,
      pcbEdgeMat,
      pcbFrontMat,
      pcbEdgeMat,
    ]);
    moboGroup.add(moboBoard);

    // 4 Phillips mounting screws on motherboard corners
    const moboScrewGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.025, 12);
    moboScrewGeo.rotateX(Math.PI / 2);
    for (const [sx, sy] of [
      [-1.0, 1.07],
      [1.0, 1.07],
      [-1.0, -1.07],
      [1.0, -1.07],
    ]) {
      const mScrew = new THREE.Mesh(moboScrewGeo, screwMat);
      mScrew.position.set(sx, sy, 0.044);
      moboGroup.add(mScrew);
    }

    const heatsinkMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.86, roughness: 0.22 });
    const vrmLeft = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.92, 0.24, 2, 0.03), heatsinkMat);
    vrmLeft.position.set(-0.74, 0.42, 0.14);
    moboGroup.add(vrmLeft);

    const vrmTop = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.2, 0.22, 2, 0.03), heatsinkMat);
    vrmTop.position.set(-0.14, 0.96, 0.13);
    moboGroup.add(vrmTop);

    // Row of realistic metallic solid capacitors next to VRM
    const capGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.12, 14);
    capGeo.rotateX(Math.PI / 2);
    for (let c = 0; c < 6; c++) {
      const cap = new THREE.Mesh(capGeo, portSilver);
      cap.position.set(-0.56, 0.08 + c * 0.13, 0.08);
      moboGroup.add(cap);
    }

    const ioShield = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.86, 0.36), metalAccent);
    ioShield.position.set(-1.0, 0.44, 0.2);
    moboGroup.add(ioShield);

    const chipset = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.14), heatsinkMat);
    chipset.position.set(0.66, -0.68, 0.09);
    moboGroup.add(chipset);

    const chipsetAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.045, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.3 })
    );
    chipsetAccent.position.set(0.66, -0.68, 0.09);
    moboGroup.add(chipsetAccent);

    const cmosGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24);
    cmosGeo.rotateX(Math.PI / 2);
    const cmos = new THREE.Mesh(cmosGeo, portSilver);
    cmos.position.set(0.15, -0.82, 0.06);
    moboGroup.add(cmos);

    const pcieSlot = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.12), portSilver);
    pcieSlot.position.set(-0.22, -0.6, 0.08);
    moboGroup.add(pcieSlot);

    const atxHeader = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.56, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    atxHeader.position.set(1.02, 0.28, 0.09);
    moboGroup.add(atxHeader);

    pcRoot.add(moboGroup);
    registerPart('mobo', moboGroup, new THREE.Vector3(0, 0, -0.4), new THREE.Vector3(0.65, -0.7, 0.2), [moboBoard]);

    // --- 3. PROCESSOR (CPU with Laser-Etched IHS & Golden Alignment Triangle) ---
    const cpuGroup = new THREE.Group();
    cpuGroup.position.set(-0.35, 0.72, -0.52);

    const socketBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.6, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.26 })
    );
    cpuGroup.add(socketBase);

    const cpuSubstrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.48, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.35, metalness: 0.35 })
    );
    cpuSubstrate.position.z = 0.04;
    cpuGroup.add(cpuSubstrate);

    const ihsEdge = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
    const ihsFront = new THREE.MeshStandardMaterial({ map: cpuTex, metalness: 0.78, roughness: 0.22 });
    const cpuIhs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.065), [
      ihsEdge,
      ihsEdge,
      ihsEdge,
      ihsEdge,
      ihsFront,
      ihsEdge,
    ]);
    cpuIhs.position.z = 0.085;
    cpuGroup.add(cpuIhs);

    pcRoot.add(cpuGroup);
    registerPart('cpu', cpuGroup, new THREE.Vector3(0, 0.25, 0.46), new THREE.Vector3(-0.52, 0.34, 0.05), [cpuIhs]);

    // --- 4. CPU TOWER COOLER ---
    const coolerGroup = new THREE.Group();
    coolerGroup.position.set(-0.35, 0.72, -0.02);

    const finMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.22 });
    const sharedFinGeo = new THREE.BoxGeometry(0.58, 0.032, 0.54);
    for (let f = 0; f < 10; f++) {
      const fin = new THREE.Mesh(sharedFinGeo, finMat);
      fin.position.y = -0.34 + f * 0.075;
      coolerGroup.add(fin);
    }

    const coreBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.72, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.32 })
    );
    coolerGroup.add(coreBlock);

    const topCap = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.78, 0.055, 2, 0.02), metalTitanium);
    topCap.position.z = 0.28;
    coolerGroup.add(topCap);

    const copperMat = new THREE.MeshStandardMaterial({
      map: copperPbr.map,
      bumpMap: copperPbr.bumpMap,
      bumpScale: 0.008,
      roughnessMap: copperPbr.roughnessMap,
      metalness: 0.9,
      roughness: 0.72,
    });
    for (const cy of [-0.24, -0.08, 0.08, 0.24]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.66, 12), copperMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(-0.14, cy, 0.02);
      coolerGroup.add(pipe);

      const pipe2 = pipe.clone();
      pipe2.position.x = 0.14;
      coolerGroup.add(pipe2);
    }

    const cpuFan = createFanAssembly(0.32, 0xa78bfa, 0x64748b);
    cpuFan.container.rotation.y = Math.PI / 2;
    cpuFan.container.position.set(0.34, 0, 0);
    coolerGroup.add(cpuFan.container);
    spinningRotors.push(cpuFan.rotor);

    pcRoot.add(coolerGroup);
    registerPart('cooler', coolerGroup, new THREE.Vector3(0, 0.38, 1.38), new THREE.Vector3(0.08, 0.68, 0.32), [coreBlock, topCap]);

    // --- 5. RAM DUAL CHANNEL ---
    const ramGroup = new THREE.Group();
    ramGroup.position.set(0.56, 0.72, -0.4);

    const ramHighlightMeshes: THREE.Mesh[] = [];
    const slotXs = [-0.18, -0.06, 0.06, 0.18];
    slotXs.forEach((sx, idx) => {
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.96, 0.09),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 })
      );
      slot.position.set(sx, 0, -0.14);
      ramGroup.add(slot);

      if (idx === 1 || idx === 3) {
        const stick = new THREE.Mesh(
          new THREE.BoxGeometry(0.058, 0.92, 0.34),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.22 })
        );
        stick.position.set(sx, 0, 0.04);
        ramGroup.add(stick);
        ramHighlightMeshes.push(stick);

        const rgbBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.064, 0.9, 0.068),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x38bdf8,
            emissiveIntensity: 1.55,
          })
        );
        rgbBar.position.set(sx, 0, 0.22);
        ramGroup.add(rgbBar);
      }
    });

    pcRoot.add(ramGroup);
    registerPart('ram', ramGroup, new THREE.Vector3(0.58, 0.35, 0.85), new THREE.Vector3(0.18, 0.56, 0.2), ramHighlightMeshes);

    // --- 6. SSD M.2 NVMe (with Printed Tech Label & Gold Fingers) ---
    const ssdGroup = new THREE.Group();
    ssdGroup.position.set(-0.22, 0.14, -0.53);

    const ssdSide = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 });
    const ssdFront = new THREE.MeshStandardMaterial({ map: ssdTex, roughness: 0.35, metalness: 0.2 });
    const ssdPcb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.22, 0.036), [
      ssdSide,
      ssdSide,
      ssdSide,
      ssdSide,
      ssdFront,
      ssdSide,
    ]);
    ssdGroup.add(ssdPcb);

    pcRoot.add(ssdGroup);
    registerPart('ssd', ssdGroup, new THREE.Vector3(0, 0, 0.74), new THREE.Vector3(0.1, 0.22, 0.16), [ssdPcb]);

    // --- 7. GRAPHICS CARD (GPU · Textured Backplate, Gold PCIe Fingers & Rear Bracket) ---
    const gpuGroup = new THREE.Group();
    gpuGroup.position.set(-0.08, -0.28, -0.02);

    const gpuShroud = new THREE.Mesh(
      new RoundedBoxGeometry(2.14, 0.36, 0.96, 2, 0.045),
      new THREE.MeshStandardMaterial({
        map: titaniumPbr.map,
        bumpMap: titaniumPbr.bumpMap,
        bumpScale: 0.007,
        roughnessMap: titaniumPbr.roughnessMap,
        metalness: 0.74,
        roughness: 0.78,
      })
    );
    gpuGroup.add(gpuShroud);

    const bpEdge = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.25 });
    const bpTop = new THREE.MeshStandardMaterial({ map: gpuBackTex, metalness: 0.65, roughness: 0.28 });
    const backplate = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.045, 0.98), [
      bpEdge,
      bpEdge,
      bpTop,
      bpEdge,
      bpEdge,
      bpEdge,
    ]);
    backplate.position.y = 0.19;
    gpuGroup.add(backplate);

    // Gold PCIe x16 edge connector (visible cleanly when exploded!)
    const pcieGoldConnector = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.06, 0.11),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.92, roughness: 0.22 })
    );
    pcieGoldConnector.position.set(-0.36, 0.02, -0.52);
    gpuGroup.add(pcieGoldConnector);

    // Metal Rear I/O Bracket with HDMI/DisplayPort slots
    const gpuBracket = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.98), portSilver);
    gpuBracket.position.set(-1.08, 0.0, 0);
    gpuGroup.add(gpuBracket);

    const gpuFins = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 0.11, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 })
    );
    gpuFins.position.set(0, -0.06, 0.475);
    gpuGroup.add(gpuFins);

    const gpuStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.045, 0.036),
      new THREE.MeshStandardMaterial({
        color: 0xe68854,
        emissive: 0xd9612b,
        emissiveIntensity: 0.9,
      })
    );
    gpuStrip.position.set(0.05, 0.08, 0.485);
    gpuGroup.add(gpuStrip);

    const gpuPwrHeader = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.1, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    gpuPwrHeader.position.set(0.55, 0.06, 0.49);
    gpuGroup.add(gpuPwrHeader);

    for (const gx of [-0.48, 0.46]) {
      const gFan = createFanAssembly(0.36, 0xf472b6, 0x475569);
      gFan.container.rotation.x = Math.PI / 2;
      gFan.container.position.set(gx, -0.19, 0);
      gpuGroup.add(gFan.container);
      spinningRotors.push(gFan.rotor);
    }

    pcRoot.add(gpuGroup);
    registerPart('gpu', gpuGroup, new THREE.Vector3(0.25, -0.35, 1.38), new THREE.Vector3(0.3, 0.28, 0.48), [gpuShroud, backplate]);

    // --- 8. POWER SUPPLY (PSU with 750W 80+ Gold Label Texture) ---
    const psuGroup = new THREE.Group();
    psuGroup.position.set(-0.82, -1.35, -0.05);

    const psuMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
    const psuFront = new THREE.MeshStandardMaterial({ map: psuTex, roughness: 0.36, metalness: 0.3 });
    const psuBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 1.18), [
      psuMetal,
      psuMetal,
      psuMetal,
      psuMetal,
      psuFront,
      psuMetal,
    ]);
    psuGroup.add(psuBody);

    const psuGrill = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.03, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 })
    );
    psuGrill.rotation.x = Math.PI / 2;
    psuGrill.position.set(0, 0.37, 0);
    psuGroup.add(psuGrill);

    pcRoot.add(psuGroup);
    registerPart('psu', psuGroup, new THREE.Vector3(-0.65, -0.35, 0.95), new THREE.Vector3(-0.42, -0.34, 0.66), [psuBody]);

    // --- 9. CASE FANS ---
    const fansGroup = new THREE.Group();
    const fanHighlightMeshes: THREE.Mesh[] = [];

    for (const fy of [-0.52, 0.28, 1.08]) {
      const intake = createFanAssembly(0.36, 0x38bdf8, 0x475569);
      intake.container.rotation.y = Math.PI / 2;
      intake.container.position.set(1.54, fy, 0.02);
      fansGroup.add(intake.container);
      spinningRotors.push(intake.rotor);
      intake.container.traverse((o) => {
        if (o instanceof THREE.Mesh) fanHighlightMeshes.push(o);
      });
    }

    const exhaust = createFanAssembly(0.34, 0xf43f5e, 0x475569);
    exhaust.container.rotation.y = Math.PI / 2;
    exhaust.container.position.set(-1.58, 0.76, 0.02);
    fansGroup.add(exhaust.container);
    spinningRotors.push(exhaust.rotor);

    pcRoot.add(fansGroup);
    registerPart('fans', fansGroup, new THREE.Vector3(0.75, 0, 0), new THREE.Vector3(1.62, 1.68, 0.15), fanHighlightMeshes);

    // --- 10. REAL 3D BRAIDED CABLES WITH CABLE COMBS ---
    const cablesGroup = new THREE.Group();
    cablesGroup.add(
      createCableBundle(
        [
          [-0.1, -1.25, -0.35],
          [0.95, -0.85, -0.62],
          [1.08, 0.15, -0.58],
          [0.95, 0.62, -0.42],
          [0.82, 0.62, -0.52],
        ],
        0.022,
        0x334155,
        4,
        0.036,
        true
      )
    );
    cablesGroup.add(
      createCableBundle(
        [
          [-1.1, -1.1, -0.65],
          [-1.18, 0.45, -0.72],
          [-0.92, 1.42, -0.64],
          [-0.78, 1.38, -0.52],
        ],
        0.02,
        0x475569,
        2,
        0.035,
        false
      )
    );
    cablesGroup.add(
      createCableBundle(
        [
          [-0.15, -1.15, 0.22],
          [0.42, -0.88, 0.45],
          [0.52, -0.56, 0.62],
          [0.47, -0.24, 0.48],
        ],
        0.022,
        0x38bdf8,
        3,
        0.032,
        true
      )
    );
    pcRoot.add(cablesGroup);

    // --- 11. 3D SIGNAL & AIRFLOW PARTICLE STREAMS ---
    const flowGroup = new THREE.Group();
    pcRoot.add(flowGroup);
    const particles: ParticleRunner[] = [];

    const addStream = (
      mode: Flow3DMode,
      points: [number, number, number][],
      colorHex: number,
      count: number,
      speed: number,
      isAirflow = false
    ) => {
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.SphereGeometry(isAirflow ? 0.058 : 0.068, 8, 8);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 2.2,
          roughness: 0.2,
        });
        const mesh = new THREE.Mesh(geo, mat);
        flowGroup.add(mesh);
        particles.push({ mesh, curve, speed, offset: i / count, mode, isAirflow });
      }
    };

    addStream('power', [[-0.5, -1.1, 0.1], [0.8, -0.8, -0.2], [0.8, 0.55, -0.45], [-0.25, 0.72, -0.4]], 0xf59e0b, 6, 0.34);
    addStream('power', [[-0.3, -1.0, 0.25], [0.35, -0.65, 0.38], [0.45, -0.28, 0.35]], 0xfbbf24, 4, 0.4);
    addStream('load', [[-0.22, 0.14, -0.42], [0.22, 0.34, -0.35], [0.56, 0.72, -0.26]], 0x10b981, 6, 0.45);
    addStream('compute', [[0.56, 0.78, -0.24], [0.12, 0.86, -0.2], [-0.35, 0.76, -0.32]], 0x38bdf8, 6, 0.6);
    addStream('compute', [[-0.35, 0.66, -0.32], [0.12, 0.58, -0.2], [0.56, 0.66, -0.24]], 0xa78bfa, 5, 0.55);
    addStream('graphics', [[-0.35, 0.66, -0.32], [-0.35, 0.12, -0.28], [-0.15, -0.24, 0.15], [0.65, -0.24, 0.32]], 0xf472b6, 7, 0.46);
    addStream('airflow', [[1.65, 1.05, 0.05], [0.55, 0.92, 0.05], [-0.35, 0.82, 0.05], [-1.62, 0.8, 0.05]], 0x38bdf8, 6, 0.38, true);
    addStream('airflow', [[1.65, 0.2, 0.15], [0.4, 0.05, 0.22], [-0.6, 0.35, 0.15], [-1.62, 0.72, 0.08]], 0x38bdf8, 6, 0.35, true);

    // --- Zero-Lag Raycasting (No raycast while orbiting + cached bounds) ---
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverRaycast = 0;
    let cachedRect = renderer.domElement.getBoundingClientRect();

    const refreshRect = () => {
      cachedRect = renderer.domElement.getBoundingClientRect();
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      refreshRect();
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
      pointer.x = ((e.clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      pointer.y = -((e.clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.partId as Part3DId | undefined;
        if (pid) setSelectedPart(pid);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Never raycast during mouse drag / orbit!
      if (isOrbitDragging || e.buttons !== 0) return;
      const now = performance.now();
      if (now - lastHoverRaycast < 85) return;
      lastHoverRaycast = now;
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
      pointer.x = ((e.clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      pointer.y = -((e.clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', refreshRect, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        viewW = w;
        viewH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        refreshRect();
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const coolColor = new THREE.Color(0x4f8bff);
    const warmColor = new THREE.Color(0xe25563);
    const tmpColor = new THREE.Color();
    const tmpTarget = new THREE.Vector3();
    const liftCpuVec = new THREE.Vector3(0, 0.3, 1.45);
    const parkBuildVec = new THREE.Vector3(0, 0.25, 2.2);
    const projVec = new THREE.Vector3();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lastLabelPos: Record<string, { x: number; y: number; visible: boolean }> = {};
    let lastShadowSignature = '';
    let shadowSettlingFrames = 12;
    let lastAppliedTheme: 'light' | null = null;
    let lastXrayMode: boolean | null = null;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;

      // X-Ray Chassis translucency toggle (zero per-frame material rebuilds)
      if (st.xrayMode !== lastXrayMode) {
        lastXrayMode = st.xrayMode;
        const opacity = st.xrayMode ? 0.14 : 1.0;
        for (const m of [metalTitanium, metalAccent, perforatedSteelMat]) {
          m.transparent = st.xrayMode;
          m.opacity = opacity;
          m.depthWrite = !st.xrayMode;
          m.needsUpdate = true;
        }
        caseXrayOutline.visible = st.xrayMode;
      }

      // Apply warm paper studio pedestal & lighting once
      if (st.theme !== lastAppliedTheme) {
        lastAppliedTheme = st.theme;
        pedestalMat.color.setHex(0xe7e3da);
        pedestalMat.roughness = 0.65;
        pedestalMat.metalness = 0.12;
        pedestalRingMat.color.setHex(0xa69f93);
        pedestalRingMat.emissive.setHex(0x8c857a);
        pedestalRingMat.emissiveIntensity = 0.16;
        hemiLight.color.setHex(0xffffff);
        hemiLight.groundColor.setHex(0xd6d1c7);
        hemiLight.intensity = 1.12;
        rimCyan.intensity = 0.4;
      }

      // Re-bake shadow map only when geometry layout changes, never while orbiting!
      const shadowSig = `${st.exploded}-${st.buildMode}-${st.installedParts.length}-${st.selectedPart === 'cpu'}`;
      if (shadowSig !== lastShadowSignature) {
        lastShadowSignature = shadowSig;
        shadowSettlingFrames = 45;
      }
      if (shadowSettlingFrames > 0) {
        shadowSettlingFrames--;
        if (shadowSettlingFrames % 3 === 0) {
          renderer.shadowMap.needsUpdate = true;
        }
      }

      if (st.cameraNeedsLerp) {
        camera.position.lerp(st.desiredCamPos, 0.09);
        controls.target.lerp(st.desiredTarget, 0.09);
        if (camera.position.distanceTo(st.desiredCamPos) < 0.04) {
          st.cameraNeedsLerp = false;
        }
      }
      controls.update();

      const fansCanSpin = st.isPlaying && !reducedMotion && (!st.buildMode || st.pcPoweredOn);
      if (fansCanSpin) {
        const spinStep = dt * 6.5;
        for (let i = 0; i < spinningRotors.length; i++) {
          spinningRotors[i].rotation.z -= spinStep;
        }
      }

      caseInteriorLight.intensity = st.buildMode && !st.pcPoweredOn ? 1.1 : 2.5;
      cablesGroup.visible = st.buildMode ? st.installedParts.includes('psu') : !st.exploded;

      for (let i = 0; i < interactiveParts.length; i++) {
        const entry = interactiveParts[i];
        const isInstalledInBuild =
          !st.buildMode || entry.id === 'fans' || st.installedParts.includes(entry.id);

        if (st.buildMode && entry.id !== 'fans') {
          if (!isInstalledInBuild) {
            entry.group.visible = false;
            entry.group.position.copy(entry.basePos).add(parkBuildVec);
          } else {
            entry.group.visible = true;
            if (entry.group.position.distanceToSquared(entry.basePos) > 0.0001) {
              entry.group.position.lerp(entry.basePos, 0.12);
            }
          }
        } else {
          entry.group.visible = true;
          tmpTarget.copy(entry.basePos);
          if (st.exploded) {
            tmpTarget.add(entry.explodedOffset);
          } else if (entry.id === 'cooler' && st.selectedPart === 'cpu') {
            tmpTarget.add(liftCpuVec);
          }
          if (entry.group.position.distanceToSquared(tmpTarget) > 0.00005) {
            entry.group.position.lerp(tmpTarget, 0.1);
          }
        }

        const isSelected = entry.id === st.selectedPart;
        for (let h = 0; h < entry.highlightMeshes.length; h++) {
          const mesh = entry.highlightMeshes[h];
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (let mIdx = 0; mIdx < mats.length; mIdx++) {
            const mat = mats[mIdx] as THREE.MeshStandardMaterial;
            if (mat && 'emissiveIntensity' in mat) {
              if (isSelected) {
                mat.emissive.set(PC_PARTS_3D[entry.id].color);
                mat.emissiveIntensity = 0.22 + Math.sin(elapsed * 4) * 0.06;
              } else if (mat.emissiveIntensity !== 0) {
                mat.emissive.setHex(0x000000);
                mat.emissiveIntensity = 0;
              }
            }
          }
        }

        const el = labelRefs.current[entry.id];
        const lineEl = lineRefs.current[entry.id];
        const dotEl = dotRefs.current[entry.id];
        const meta = LABELED_PART_MAP[entry.id];
        if (el && meta) {
          const prev = lastLabelPos[entry.id] ?? { x: -999, y: -999, visible: false };
          if (!st.showLabels || st.buildMode) {
            if (prev.visible) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
              if (lineEl) lineEl.style.opacity = '0';
              if (dotEl) dotEl.style.opacity = '0';
              prev.visible = false;
              lastLabelPos[entry.id] = prev;
            }
          } else {
            entry.group.getWorldPosition(projVec);
            projVec.add(entry.labelOffset);
            projVec.project(camera);

            const inView = projVec.z < 1 && projVec.x > -0.92 && projVec.x < 0.92 && projVec.y > -0.84 && projVec.y < 0.84;
            if (inView) {
              const ax = (projVec.x * 0.5 + 0.5) * viewW;
              const ay = (-projVec.y * 0.5 + 0.5) * viewH;
              if (!prev.visible || Math.abs(ax - prev.x) > 0.35 || Math.abs(ay - prev.y) > 0.35) {
                const [dx, dy] = meta.offsetPx;
                const tx = Math.max(96, Math.min(viewW - 96, ax + dx));
                const ty = Math.max(54, Math.min(viewH - 64, ay + dy));
                const ex = ax + (tx - ax) * 0.45;
                const alignLeft = tx >= ax;
                el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) translate(${alignLeft ? '0%' : '-100%'}, -50%)`;
                if (lineEl) {
                  lineEl.setAttribute(
                    'points',
                    `${ax.toFixed(1)},${ay.toFixed(1)} ${ex.toFixed(1)},${ty.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`
                  );
                }
                if (dotEl) {
                  dotEl.setAttribute('cx', ax.toFixed(1));
                  dotEl.setAttribute('cy', ay.toFixed(1));
                }
                prev.x = ax;
                prev.y = ay;
              }
              if (!prev.visible) {
                el.style.opacity = '1';
                el.style.pointerEvents = 'auto';
                if (lineEl) lineEl.style.opacity = '1';
                if (dotEl) dotEl.style.opacity = '1';
                prev.visible = true;
              }
              lastLabelPos[entry.id] = prev;
            } else if (prev.visible) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
              if (lineEl) lineEl.style.opacity = '0';
              if (dotEl) dotEl.style.opacity = '0';
              prev.visible = false;
              lastLabelPos[entry.id] = prev;
            }
          }
        }
      }

      const targetGlassZ = st.glassClosed && !st.exploded ? 0.86 : 2.35;
      glassGroup.position.z = THREE.MathUtils.lerp(glassGroup.position.z, targetGlassZ, 0.1);
      glassMat.opacity = THREE.MathUtils.lerp(glassMat.opacity, st.glassClosed && !st.exploded ? 0.16 : 0.0, 0.12);
      glassGroup.visible = glassMat.opacity > 0.012;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const active = p.mode === st.flowMode;
        p.mesh.visible = active;
        if (!active) continue;

        const t = st.isPlaying && !reducedMotion
          ? (elapsed * p.speed + p.offset) % 1
          : p.offset;
        p.curve.getPointAt(t, p.mesh.position);

        if (p.isAirflow) {
          const mat = p.mesh.material as THREE.MeshStandardMaterial;
          tmpColor.copy(coolColor).lerp(warmColor, t);
          mat.color.copy(tmpColor);
          mat.emissive.copy(tmpColor);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', refreshRect);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      moboPbr.dispose();
      titaniumPbr.dispose();
      copperPbr.dispose();
      perfPbr.dispose();
      screwTex.dispose();
      cpuTex.dispose();
      gpuBackTex.dispose();
      ssdTex.dispose();
      psuTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [initialPart]);

  const activeInfo = PC_PARTS_3D[selectedPart];
  const isInspecting = selectedPart !== 'overview' && !buildMode;
  const nextBuildStep = BUILD_ORDER[installedParts.length] ?? null;
  const allPartsInstalled = installedParts.length === BUILD_ORDER.length;

  const resetCamera = () => {
    playClick();
    setExploded(false);
    setSelectedPart('overview');
    stateRef.current.desiredCamPos.set(...PC_PARTS_3D.overview.cameraPos);
    stateRef.current.desiredTarget.set(...PC_PARTS_3D.overview.cameraTarget);
    stateRef.current.cameraNeedsLerp = true;
  };

  const toggleBuildMode = () => {
    playClick();
    if (!buildMode) {
      setBuildMode(true);
      setExploded(false);
      setGlassClosed(false);
      setSelectedPart('overview');
      setFlowMode('none');
      setInstalledParts([]);
      setPcPoweredOn(false);
      setBuildHint(null);
      stateRef.current.desiredCamPos.set(...PC_PARTS_3D.overview.cameraPos);
      stateRef.current.desiredTarget.set(...PC_PARTS_3D.overview.cameraTarget);
      stateRef.current.cameraNeedsLerp = true;
    } else {
      setBuildMode(false);
      setPcPoweredOn(false);
      setBuildHint(null);
    }
  };

  const handleInstallBuildPart = (partId: Part3DId) => {
    if (installedParts.includes(partId) || !nextBuildStep) return;
    if (partId === nextBuildStep.id) {
      playSnap();
      setInstalledParts((prev) => {
        const next = [...prev, partId];
        if (next.length === BUILD_ORDER.length) {
          onCompleteBuild?.();
        }
        return next;
      });
      setBuildHint(null);
    } else {
      playError();
      setBuildHint(`Orden incorrecto · ${nextBuildStep.whyOrder}`);
    }
  };

  const handlePowerOnBuiltPc = () => {
    playPostBeep();
    setPcPoweredOn(true);
    setFlowMode('power');
    setBuildHint('¡POST OK! Todos los ventiladores y voltajes 12V/5V están activos.');
  };

  return (
    <div className="studio3d-shell" data-studio-theme={theme}>
      <div className="studio3d-viewport-wrap" style={{ height: compact ? 520 : 600 }}>
        {webglError ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>{webglError}</div>
        ) : (
          <div ref={mountRef} className="studio3d-canvas" />
        )}

        {/* CAD Leader Lines Overlay (Zero per-frame React renders) */}
        <svg className="studio3d-leaders-svg" aria-hidden="true">
          {LABELED_PARTS.map((item) => {
            const isSel = selectedPart === item.id;
            return (
              <g key={item.id}>
                <polyline
                  ref={(el) => {
                    lineRefs.current[item.id] = el;
                  }}
                  className={`cad-leader-line ${isSel ? 'active' : ''}`}
                  fill="none"
                  style={{ opacity: 0 }}
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[item.id] = el;
                  }}
                  className={`cad-anchor-dot ${isSel ? 'active' : ''}`}
                  r={isSel ? 3.5 : 2.6}
                  style={{ opacity: 0 }}
                />
              </g>
            );
          })}
        </svg>

        {/* CAD Technical Indexed Callouts */}
        <div className="studio3d-labels-layer" aria-hidden={!showLabels || buildMode}>
          {LABELED_PARTS.map((item) => {
            const isSel = selectedPart === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  labelRefs.current[item.id] = el;
                }}
                type="button"
                className={`cad-callout ${isSel ? 'active' : ''}`}
                style={{ opacity: 0 }}
                onClick={() => {
                  playClick();
                  setSelectedPart(item.id);
                }}
              >
                <span className="cad-callout-idx">{item.code}</span>
                <span className="cad-callout-label">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Top-Left Minimal Status Indicator */}
        <div className="studio3d-float-tl">
          <span
            className="studio3d-hint-pill"
            style={
              buildHint
                ? {
                    borderColor: pcPoweredOn ? 'var(--accent-mem)' : 'var(--accent-power)',
                    color: pcPoweredOn ? 'var(--accent-mem)' : 'var(--accent-power)',
                  }
                : undefined
            }
          >
            {buildMode
              ? buildHint ??
                (allPartsInstalled
                  ? pcPoweredOn
                    ? 'POST OK · Sistema activo'
                    : 'Ensamble completo · Pulsa Encender PC'
                  : nextBuildStep?.prompt)
              : isInspecting
              ? activeInfo.humanName
              : 'Orbitar 360° · Clic en componente'}
          </span>
        </div>

        {/* Top-Right Hierarchical Toolbar */}
        <div className="studio3d-float-tr" role="toolbar" aria-label="Controles 3D">
          <button
            type="button"
            className={`studio3d-tool-btn is-primary ${buildMode ? 'active' : ''}`}
            onClick={toggleBuildMode}
            title="Modo interactivo: arma la PC pieza por pieza en 3D"
          >
            <Wrench size={13} /> {buildMode ? 'Salir armado' : 'Armar 3D'}
          </button>

          <span className="studio3d-tool-sep" aria-hidden="true" />

          {!buildMode && (
            <>
              <button
                type="button"
                className={`studio3d-tool-btn ${exploded ? 'active' : ''}`}
                onClick={() => {
                  playClick();
                  setExploded((e) => !e);
                }}
                title="Vista explotada"
              >
                <Layers size={13} /> {exploded ? 'Ensamblar' : 'Explotar'}
              </button>
              <button
                type="button"
                className={`studio3d-tool-btn ${showLabels ? 'active' : ''}`}
                onClick={() => {
                  playClick();
                  setShowLabels((l) => !l);
                }}
                title="Mostrar u ocultar callouts CAD"
              >
                <Tag size={13} /> Callouts
              </button>
            </>
          )}

          <button
            type="button"
            className={`studio3d-tool-btn ${xrayMode ? 'active' : ''}`}
            onClick={() => {
              playClick();
              setXrayMode((x) => !x);
            }}
            title="Modo Rayos X del chasis"
          >
            <ScanEye size={13} /> Rayos X
          </button>

          <button
            type="button"
            className={`studio3d-tool-btn ${glassClosed ? 'active' : ''}`}
            onClick={() => {
              playClick();
              setGlassClosed((g) => !g);
            }}
            title="Panel lateral de cristal"
          >
            {glassClosed ? <Eye size={13} /> : <EyeOff size={13} />} Panel
          </button>

          <span className="studio3d-tool-sep" aria-hidden="true" />

          <button
            type="button"
            className="studio3d-tool-btn is-icon"
            onClick={() => {
              playClick();
              setIsPlaying((p) => !p);
            }}
            title={isPlaying ? 'Pausar rotación' : 'Reproducir'}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
          </button>

          <button
            type="button"
            className="studio3d-tool-btn is-icon"
            onClick={resetCamera}
            title="Centrar vista"
            aria-label="Centrar cámara"
          >
            <RotateCcw size={13} />
          </button>
        </div>

        {/* On-Demand Compact Inspector Card */}
        {isInspecting && (
          <div className="studio3d-hud-card view-enter">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
              <span className="mono" style={{ fontSize: '0.67rem', fontWeight: 700, color: 'var(--accent-data)', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Cpu size={12} /> {activeInfo.techName}
              </span>
              <button
                type="button"
                className="studio3d-close-btn"
                onClick={resetCamera}
                title="Cerrar ficha"
                aria-label="Cerrar inspector"
              >
                <X size={13} />
              </button>
            </div>
            <h4 className="studio3d-hud-title">{activeInfo.humanName}</h4>
            <div className="studio3d-dim-badge mono">
              <Ruler size={11} /> {activeInfo.dimensionsMm}
            </div>
            <p className="studio3d-hud-role">{activeInfo.role}</p>
            <div className="studio3d-hud-note">
              <strong>Ref:</strong> {activeInfo.analogy}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {activeInfo.specs.map((sp) => (
                <span key={sp} className="studio3d-spec-tag mono">
                  {sp}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Dock: Either Step-by-Step 3D Build Tray OR Compact Flow Selector */}
        {buildMode ? (
          <div className="studio3d-flow-dock" role="group" aria-label="Bandeja de armado 3D">
            {BUILD_TRAY_ORDER.map((partId) => {
              const stepMeta = BUILD_ORDER.find((b) => b.id === partId)!;
              const isInstalled = installedParts.includes(partId);
              return (
                <button
                  key={partId}
                  type="button"
                  disabled={isInstalled}
                  className={`studio3d-flow-btn ${isInstalled ? 'active' : ''}`}
                  style={
                    isInstalled
                      ? { background: 'rgba(16,185,129,0.22)', color: '#34d399', opacity: 0.8 }
                      : undefined
                  }
                  onClick={() => handleInstallBuildPart(partId)}
                >
                  {isInstalled && <CheckCircle2 size={12} />}
                  {stepMeta.label}
                </button>
              );
            })}

            {allPartsInstalled && !pcPoweredOn && (
              <button
                type="button"
                className="studio3d-flow-btn"
                style={{ background: '#10b981', color: '#041b13', fontWeight: 800 }}
                onClick={handlePowerOnBuiltPc}
              >
                <Power size={13} /> Encender PC
              </button>
            )}

            {pcPoweredOn && (
              <button
                type="button"
                className="studio3d-flow-btn"
                style={{ background: 'rgba(56,189,248,0.22)', color: '#7dd3fc' }}
                onClick={() => {
                  playClick();
                  setInstalledParts([]);
                  setPcPoweredOn(false);
                  setFlowMode('none');
                  setBuildHint(null);
                }}
              >
                <RotateCcw size={12} /> Armar otra vez
              </button>
            )}
          </div>
        ) : (
          <div className="studio3d-flow-dock" role="group" aria-label="Simular flujo 3D">
            {(Object.keys(FLOW_3D_DESCRIPTIONS) as Flow3DMode[]).map((mode) => {
              const meta = FLOW_3D_DESCRIPTIONS[mode];
              const isActive = flowMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  className={`studio3d-flow-btn ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    playClick();
                    setFlowMode(mode);
                  }}
                  title={meta.summary}
                >
                  {mode === 'airflow' && <Wind size={12} />}
                  {SHORT_FLOW_LABELS[mode]}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
