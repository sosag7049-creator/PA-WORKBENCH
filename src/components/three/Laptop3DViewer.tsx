import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Keyboard,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  ScanEye,
  ShieldAlert,
  Tag,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import {
  LAPTOP_PARTS_3D,
  createKeyboardDeckTexture,
  createLaptopBatteryTexture,
  createLaptopMoboPbr,
  createLaptopScreenTexture,
  createLaptopSsdTexture,
  type LaptopPartId,
} from './laptopParts3D';
import { createBrushedMetalPbr, createScrewHeadTexture } from './pcTextures3D';
import { playClick, playError, playPostBeep, playSnap, playSuccess } from '../../utils/soundFx';

interface Laptop3DViewerProps {
  compact?: boolean;
  theme?: 'light';
  onCompleteMaint?: () => void;
}

interface LaptopPartEntry {
  id: LaptopPartId;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodedOffset: THREE.Vector3;
  labelOffset: THREE.Vector3;
  highlightMeshes: THREE.Mesh[];
}

interface ThermalDot {
  mesh: THREE.Mesh;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
}

const LAPTOP_LABELS: { id: LaptopPartId; code: string; label: string; offsetPx: [number, number] }[] = [
  { id: 'cpu', code: '01', label: 'CPU BGA', offsetPx: [-54, -28] },
  { id: 'gpu', code: '02', label: 'GPU MÓVIL', offsetPx: [54, -28] },
  { id: 'cooling', code: '03', label: 'HEATPIPES', offsetPx: [-58, -14] },
  { id: 'ram', code: '04', label: 'SO-DIMM', offsetPx: [-58, 12] },
  { id: 'ssd', code: '05', label: 'SSD M.2', offsetPx: [56, 8] },
  { id: 'wifi', code: '06', label: 'WI-FI 6E', offsetPx: [54, -18] },
  { id: 'battery', code: '07', label: 'LI-PO 75WH', offsetPx: [46, 26] },
  { id: 'speakers', code: '08', label: 'AUDIO', offsetPx: [-52, 24] },
];

const LAPTOP_LABEL_MAP = Object.fromEntries(LAPTOP_LABELS.map((l) => [l.id, l])) as Record<
  string,
  (typeof LAPTOP_LABELS)[number]
>;

type MaintActionId =
  | 'disconnect-battery'
  | 'upgrade-ram'
  | 'upgrade-ssd'
  | 'reconnect-battery'
  | 'close-and-boot';

interface MaintStepSpec {
  id: MaintActionId;
  label: string;
  targetPart: LaptopPartId;
  prompt: string;
  why: string;
}

const MAINT_STEPS: MaintStepSpec[] = [
  {
    id: 'disconnect-battery',
    label: '1. Desconectar batería',
    targetPart: 'battery',
    prompt: 'Desconecta la batería de 75 Wh antes de tocar la placa',
    why: 'Regla #1 en laptops: trabajar con batería conectada puede causar un cortocircuito instantáneo en la placa madre.',
  },
  {
    id: 'upgrade-ram',
    label: '2. Cambiar RAM',
    targetPart: 'ram',
    prompt: 'Reemplaza la RAM SO-DIMM (16 GB → 32 GB DDR5)',
    why: 'El módulo SO-DIMM entra inclinado y se presiona hacia abajo hasta asegurar ambos clips laterales.',
  },
  {
    id: 'upgrade-ssd',
    label: '3. Instalar SSD M.2',
    targetPart: 'ssd',
    prompt: 'Instala el SSD M.2 2280 NVMe (2 TB PCIe 4.0)',
    why: 'El SSD NVMe entra en su conector M.2 y se fija con el micro-tornillo en el extremo opuesto.',
  },
  {
    id: 'reconnect-battery',
    label: '4. Reconectar batería',
    targetPart: 'battery',
    prompt: 'Reconecta el cable de la batería de 75 Wh',
    why: 'Reconecta la batería únicamente después de terminar toda manipulación sobre la placa.',
  },
  {
    id: 'close-and-boot',
    label: '5. Cerrar y probar POST',
    targetPart: 'overview',
    prompt: 'Cierra la cubierta de teclado y verifica el arranque POST',
    why: 'Comprueba que el chasis cierre sin presión y que las turbinas arranquen al encender.',
  },
];

function createBlowerFan() {
  const group = new THREE.Group();

  // Outer blower housing ring
  const shroudMat = new THREE.MeshStandardMaterial({ color: 0x333c4a, roughness: 0.45, metalness: 0.45 });
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.11, 20), shroudMat);
  group.add(housing);

  // Recessed intake cavity
  const cavity = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: 0x171d26, roughness: 0.6 })
  );
  cavity.position.y = 0.005;
  group.add(cavity);

  // Centrifugal multi-blade impeller rotor (shared blade geometry!)
  const rotor = new THREE.Group();
  rotor.position.y = 0.03;

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.07, 14),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
  );
  rotor.add(hub);

  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.35 });
  const sharedBladeGeo = new THREE.BoxGeometry(0.19, 0.045, 0.022);
  const bladeCount = 12;
  for (let i = 0; i < bladeCount; i++) {
    const a = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(sharedBladeGeo, bladeMat);
    blade.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2);
    blade.rotation.y = -a + 0.32;
    rotor.add(blade);
  }
  group.add(rotor);

  return { group, rotor };
}

function createSpeakerModule(xPos: number) {
  const spk = new THREE.Group();
  spk.position.set(xPos, 0.08, 0.84);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.1, 0.74),
    new THREE.MeshStandardMaterial({ color: 0x333b48, roughness: 0.55, metalness: 0.25 })
  );
  spk.add(body);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  for (const dz of [-0.18, 0.18]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 10, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.055, dz);
    spk.add(ring);

    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.05, 0.02, 20), coneMat);
    cone.position.set(0, 0.05, dz);
    spk.add(cone);
  }

  return { spk, body };
}

export function Laptop3DViewer({
  compact = false,
  theme = 'light',
  onCompleteMaint,
}: Laptop3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineRefs = useRef<Record<string, SVGPolylineElement | null>>({});
  const dotRefs = useRef<Record<string, SVGCircleElement | null>>({});

  const [selectedPart, setSelectedPart] = useState<LaptopPartId>('overview');
  const [exploded, setExploded] = useState<boolean>(false);
  const [showKeyboard, setShowKeyboard] = useState<boolean>(false);
  const [showThermal, setShowThermal] = useState<boolean>(false);
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(false);
  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [maintMode, setMaintMode] = useState<boolean>(false);
  const [maintStep, setMaintStep] = useState<number>(0);
  const [maintFeedback, setMaintFeedback] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const maintClickHandlerRef = useRef<(pid: LaptopPartId) => void>(() => {});

  const stateRef = useRef({
    selectedPart,
    exploded,
    showKeyboard,
    showThermal,
    xrayMode,
    showLabels,
    isPlaying,
    maintMode,
    maintStep,
    theme,
    ramSwapPulse: 0,
    ssdSwapPulse: 0,
    cameraNeedsLerp: false,
    desiredCamPos: new THREE.Vector3(...LAPTOP_PARTS_3D.overview.cameraPos),
    desiredTarget: new THREE.Vector3(...LAPTOP_PARTS_3D.overview.cameraTarget),
  });

  useEffect(() => {
    stateRef.current.theme = theme;
  }, [theme]);

  useEffect(() => {
    stateRef.current.maintMode = maintMode;
    stateRef.current.maintStep = maintStep;
  }, [maintMode, maintStep]);

  useEffect(() => {
    const info = LAPTOP_PARTS_3D[selectedPart];
    stateRef.current.selectedPart = selectedPart;
    stateRef.current.desiredCamPos.set(...info.cameraPos);
    stateRef.current.desiredTarget.set(...info.cameraTarget);
    stateRef.current.cameraNeedsLerp = true;
  }, [selectedPart]);

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  useEffect(() => {
    stateRef.current.showKeyboard = showKeyboard;
  }, [showKeyboard]);

  useEffect(() => {
    stateRef.current.showThermal = showThermal;
  }, [showThermal]);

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
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError('WebGL no está disponible para mostrar la Laptop 3D.');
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
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural PBR Textures (created once, zero per-frame allocations)
    const screenTex = createLaptopScreenTexture();
    const batteryTex = createLaptopBatteryTexture();
    const moboPbr = createLaptopMoboPbr();
    const aluPbr = createBrushedMetalPbr('aluminum', 2, 2);
    const copperPbr = createBrushedMetalPbr('copper', 2, 1);
    const screwTex = createScrewHeadTexture();
    const ssdTex = createLaptopSsdTexture();
    const keyboardTex = createKeyboardDeckTexture();

    // Studio Environment Reflections (crisp aluminum & polished copper!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTarget = pmrem.fromScene(room, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.95;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, viewW / viewH, 0.1, 50);
    camera.position.set(...LAPTOP_PARTS_3D.overview.cameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.085;
    controls.rotateSpeed = 0.88;
    controls.zoomSpeed = 0.95;
    controls.enablePan = false;
    controls.minDistance = 1.9;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.target.set(...LAPTOP_PARTS_3D.overview.cameraTarget);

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

    // Unified Studio Lighting (adapts smoothly to dark/light workbench theme)
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x334155, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    keyLight.position.set(4.0, 7.5, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.9);
    fillLight.position.set(-4.5, 4.0, 3.0);
    scene.add(fillLight);

    // Unified Studio Pedestal matching Tower 3D (adapts to dark/light theme)
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x181816,
      roughness: 0.54,
      metalness: 0.36,
    });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.38, 0.08, 48), pedestalMat);
    pedestal.position.y = -0.06;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const pedestalRingMat = new THREE.MeshStandardMaterial({
      color: 0xd9612b,
      emissive: 0xd9612b,
      emissiveIntensity: 0.32,
      roughness: 0.35,
      metalness: 0.6,
    });
    const pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(3.16, 0.011, 8, 56), pedestalRingMat);
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -0.018;
    scene.add(pedestalRing);

    const laptopRoot = new THREE.Group();
    scene.add(laptopRoot);

    const parts: LaptopPartEntry[] = [];
    const rotors: THREE.Object3D[] = [];
    const clickables: THREE.Object3D[] = [];

    const registerPart = (
      id: LaptopPartId,
      group: THREE.Group,
      explodedOffset: THREE.Vector3,
      labelOffset: THREE.Vector3,
      highlightMeshes: THREE.Mesh[]
    ) => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.userData.partId = id;
          clickables.push(obj);
        }
      });
      highlightMeshes.forEach((m) => {
        m.castShadow = true;
      });
      parts.push({
        id,
        group,
        basePos: group.position.clone(),
        explodedOffset,
        labelOffset,
        highlightMeshes,
      });
    };

    // --- 1. ALUMINUM UNIBODY LOWER CHASSIS (Brushed CNC PBR) ---
    const aluMat = new THREE.MeshStandardMaterial({
      map: aluPbr.map,
      bumpMap: aluPbr.bumpMap,
      bumpScale: 0.006,
      roughnessMap: aluPbr.roughnessMap,
      metalness: 0.76,
      roughness: 0.76,
    });
    const aluInnerMat = new THREE.MeshStandardMaterial({
      map: aluPbr.map,
      bumpMap: aluPbr.bumpMap,
      bumpScale: 0.005,
      color: 0xd0d7e2,
      metalness: 0.68,
      roughness: 0.36,
    });
    const screwMat = new THREE.MeshStandardMaterial({ map: screwTex, metalness: 0.9, roughness: 0.22 });

    const chassisGroup = new THREE.Group();
    const baseBottom = new THREE.Mesh(new RoundedBoxGeometry(3.96, 0.055, 2.7, 2, 0.022), aluMat);
    baseBottom.position.set(0, 0.025, 0);
    baseBottom.castShadow = true;
    baseBottom.receiveShadow = true;
    chassisGroup.add(baseBottom);

    // Inner recess tray
    const recessFloor = new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.02, 2.48), aluInnerMat);
    recessFloor.position.set(0, 0.055, 0);
    chassisGroup.add(recessFloor);

    // 4 Raised CNC aluminum perimeter rails (beveled chamfered edges!)
    const railFront = new THREE.Mesh(new RoundedBoxGeometry(3.96, 0.14, 0.1, 2, 0.024), aluMat);
    railFront.position.set(0, 0.11, 1.3);
    chassisGroup.add(railFront);

    const railBack = new THREE.Mesh(new RoundedBoxGeometry(3.96, 0.14, 0.1, 2, 0.024), aluMat);
    railBack.position.set(0, 0.11, -1.3);
    chassisGroup.add(railBack);

    const railLeft = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.14, 2.52, 2, 0.024), aluMat);
    railLeft.position.set(-1.93, 0.11, 0);
    chassisGroup.add(railLeft);

    const railRight = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.14, 2.52, 2, 0.024), aluMat);
    railRight.position.set(1.93, 0.11, 0);
    chassisGroup.add(railRight);

    // CAD X-Ray wireframe outline for CNC unibody
    const laptopXrayOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.98, 0.19, 2.72)),
      new THREE.LineBasicMaterial({ color: 0xd9612b, transparent: true, opacity: 0.45 })
    );
    laptopXrayOutline.position.set(0, 0.09, 0);
    laptopXrayOutline.visible = false;
    chassisGroup.add(laptopXrayOutline);

    // Hinge cylinder bar at back
    const hinge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 2.65, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
    );
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.18, -1.32);
    chassisGroup.add(hinge);

    laptopRoot.add(chassisGroup);

    // --- 2. DISPLAY LID (IPS Screen + Grid + Webcam) ---
    const displayGroup = new THREE.Group();
    displayGroup.position.set(0, 0.18, -1.32);
    displayGroup.rotation.x = -0.18;

    const lidBack = new THREE.Mesh(new RoundedBoxGeometry(3.96, 2.5, 0.068, 2, 0.028), aluMat);
    lidBack.position.set(0, 1.25, -0.02);
    displayGroup.add(lidBack);

    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.45 });
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(3.84, 2.38, 0.02), bezelMat);
    bezel.position.set(0, 1.25, 0.015);
    displayGroup.add(bezel);

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.68, 2.2),
      new THREE.MeshStandardMaterial({ map: screenTex, roughness: 0.32, metalness: 0.08 })
    );
    screenMesh.position.set(0, 1.24, 0.028);
    displayGroup.add(screenMesh);

    // Tiny webcam dot centered at top bezel
    const camDot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.01, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 })
    );
    camDot.rotation.x = Math.PI / 2;
    camDot.position.set(0, 2.39, 0.028);
    displayGroup.add(camDot);

    laptopRoot.add(displayGroup);
    registerPart('display', displayGroup, new THREE.Vector3(0, 0.22, -0.25), new THREE.Vector3(0, 1.35, 0.05), [lidBack]);

    // --- 3. COMPACT MOTHERBOARD PCB (HDI Bump-Mapped) ---
    const moboPlate = new THREE.Mesh(
      new THREE.BoxGeometry(3.56, 0.035, 1.48),
      new THREE.MeshStandardMaterial({
        map: moboPbr.map,
        bumpMap: moboPbr.bumpMap,
        bumpScale: 0.015,
        roughness: 0.46,
        metalness: 0.28,
      })
    );
    moboPlate.position.set(0, 0.075, -0.35);
    moboPlate.receiveShadow = true;
    laptopRoot.add(moboPlate);

    // 4 Micro Phillips mounting screws on laptop logic board
    const microScrewGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.018, 12);
    for (const [sx, sz] of [
      [-1.68, -0.98],
      [1.68, -0.98],
      [-1.68, 0.28],
      [1.68, 0.28],
    ]) {
      const s = new THREE.Mesh(microScrewGeo, screwMat);
      s.position.set(sx, 0.098, sz);
      laptopRoot.add(s);
    }

    // Silver CMOS Coin Battery in center of motherboard (just like reference!)
    const cmos = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.035, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.16 })
    );
    cmos.position.set(-0.04, 0.105, -0.04);
    laptopRoot.add(cmos);

    // --- 4. CPU BLOCK (Left Copper Coldplate) ---
    const cpuGroup = new THREE.Group();
    cpuGroup.position.set(-0.48, 0.105, -0.24);

    const cpuSub = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.03, 0.48),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 })
    );
    cpuGroup.add(cpuSub);

    const cpuCopperMat = new THREE.MeshStandardMaterial({
      map: copperPbr.map,
      bumpMap: copperPbr.bumpMap,
      bumpScale: 0.007,
      roughnessMap: copperPbr.roughnessMap,
      metalness: 0.9,
      roughness: 0.7,
    });
    const gpuCopperMat = cpuCopperMat.clone();
    const coolingCopperMat = cpuCopperMat.clone();

    const cpuPlate = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.052, 0.4, 2, 0.015), cpuCopperMat);
    cpuPlate.position.y = 0.035;
    cpuGroup.add(cpuPlate);

    laptopRoot.add(cpuGroup);
    registerPart('cpu', cpuGroup, new THREE.Vector3(0, 0.42, 0), new THREE.Vector3(-0.05, 0.22, 0), [cpuPlate]);

    // --- 5. GPU BLOCK (Right Copper Coldplate + VRAM Chips) ---
    const gpuGroup = new THREE.Group();
    gpuGroup.position.set(0.46, 0.105, -0.24);

    const gpuSub = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.03, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 })
    );
    gpuGroup.add(gpuSub);

    const gpuPlate = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.052, 0.42, 2, 0.015), gpuCopperMat);
    gpuPlate.position.y = 0.035;
    gpuGroup.add(gpuPlate);

    // Surrounding GDDR6 VRAM modules
    const vramMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });
    for (const vx of [-0.34, 0.34]) {
      for (const vz of [-0.14, 0.12]) {
        const vram = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.12), vramMat);
        vram.position.set(vx, 0.015, vz);
        gpuGroup.add(vram);
      }
    }

    laptopRoot.add(gpuGroup);
    registerPart('gpu', gpuGroup, new THREE.Vector3(0, 0.42, 0), new THREE.Vector3(0.05, 0.22, 0), [gpuPlate]);

    // --- 6. DUAL BLOWER FANS + SWEEPING POLISHED COPPER HEATPIPES ---
    const coolingGroup = new THREE.Group();
    coolingGroup.position.set(0, 0.12, 0);

    const leftBlower = createBlowerFan();
    leftBlower.group.position.set(-1.32, 0.01, -0.58);
    coolingGroup.add(leftBlower.group);
    rotors.push(leftBlower.rotor);

    const rightBlower = createBlowerFan();
    rightBlower.group.position.set(1.32, 0.01, -0.58);
    coolingGroup.add(rightBlower.group);
    rotors.push(rightBlower.rotor);

    // Rear copper exhaust fin arrays behind each blower
    const finBlockGeo = new THREE.BoxGeometry(0.84, 0.1, 0.16);
    const leftFin = new THREE.Mesh(finBlockGeo, coolingCopperMat);
    leftFin.position.set(-1.3, 0.02, -1.08);
    coolingGroup.add(leftFin);

    const rightFin = new THREE.Mesh(finBlockGeo, coolingCopperMat);
    rightFin.position.set(1.3, 0.02, -1.08);
    coolingGroup.add(rightFin);

    // Iconic Sweeping Copper Heatpipes (3 parallel flattened tubes like reference!)
    const heatpipeHighlights: THREE.Mesh[] = [leftFin, rightFin];
    const pipeOffsets = [-0.075, 0, 0.075];
    pipeOffsets.forEach((dz, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.45, 0.03, -1.05 + dz * 0.4),
        new THREE.Vector3(-0.98, 0.045, -0.92 + dz * 0.5),
        new THREE.Vector3(-0.74, 0.055, -0.44 + dz * 0.6),
        new THREE.Vector3(-0.48, 0.06, -0.24 + dz),
        new THREE.Vector3(0.0, 0.052, -0.18 + dz * 0.7),
        new THREE.Vector3(0.46, 0.06, -0.24 + dz),
        new THREE.Vector3(0.76, 0.055, -0.44 + dz * 0.6),
        new THREE.Vector3(1.0, 0.045, -0.92 + dz * 0.5),
        new THREE.Vector3(1.45, 0.03, -1.05 + dz * 0.4),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 38, idx === 1 ? 0.036 : 0.028, 8, false);
      tubeGeo.scale(1, 0.55, 1); // Flattened laptop heatpipe profile
      tubeGeo.translate(0, 0.034, 0); // Rest cleanly atop CPU & GPU copper coldplates
      const pipeMesh = new THREE.Mesh(tubeGeo, coolingCopperMat);
      coolingGroup.add(pipeMesh);
      heatpipeHighlights.push(pipeMesh);
    });

    laptopRoot.add(coolingGroup);
    registerPart('cooling', coolingGroup, new THREE.Vector3(0, 0.95, 0), new THREE.Vector3(-1.32, 0.28, -0.58), heatpipeHighlights);

    // --- 7. RAM SO-DIMM (Green PCB + 4 Black DRAM Chips) ---
    const ramGroup = new THREE.Group();
    ramGroup.position.set(-0.9, 0.105, 0.22);

    const ramPcbMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
    const ramPcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.03, 0.34),
      ramPcbMat
    );
    ramGroup.add(ramPcb);

    for (const rx of [-0.28, -0.09, 0.09, 0.28]) {
      const chip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.22), vramMat);
      chip.position.set(rx, 0.022, 0);
      ramGroup.add(chip);
    }

    // Gold contact pins strip along top edge
    const ramPins = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.015, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 })
    );
    ramPins.position.set(0, 0.015, -0.17);
    ramGroup.add(ramPins);

    laptopRoot.add(ramGroup);
    registerPart('ram', ramGroup, new THREE.Vector3(-0.15, 0.62, 0.1), new THREE.Vector3(0, 0.16, 0), [ramPcb]);

    // --- 8. SSD M.2 NVMe PCIe 4.0 + Mounting Screw ---
    const ssdGroup = new THREE.Group();
    ssdGroup.position.set(0.74, 0.105, 0.24);

    const ssdSide = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const ssdTop = new THREE.MeshStandardMaterial({ map: ssdTex, roughness: 0.36 });
    const ssdMesh = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.032, 0.28), [
      ssdSide,
      ssdSide,
      ssdTop,
      ssdSide,
      ssdSide,
      ssdSide,
    ]);
    ssdGroup.add(ssdMesh);

    const ssdScrew = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.024, 12),
      screwMat
    );
    ssdScrew.position.set(0.49, 0.022, 0);
    ssdGroup.add(ssdScrew);

    laptopRoot.add(ssdGroup);
    registerPart('ssd', ssdGroup, new THREE.Vector3(0.15, 0.62, 0.1), new THREE.Vector3(0, 0.16, 0), [ssdMesh]);

    // --- 9. WI-FI M.2 2230 + WHITE COAX ANTENNA WIRE ---
    const wifiGroup = new THREE.Group();
    wifiGroup.position.set(1.48, 0.105, 0.06);

    const wifiPcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.03, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.42 })
    );
    wifiGroup.add(wifiPcb);

    const wifiShield = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.025, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.9, roughness: 0.2 })
    );
    wifiShield.position.y = 0.022;
    wifiGroup.add(wifiShield);

    // Thin curved white antenna wire routing toward right hinge
    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.02, 0.08),
      new THREE.Vector3(0.22, 0.02, 0.14),
      new THREE.Vector3(0.26, 0.02, -0.45),
      new THREE.Vector3(0.15, 0.04, -1.12),
    ]);
    const antWire = new THREE.Mesh(
      new THREE.TubeGeometry(antCurve, 28, 0.011, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    wifiGroup.add(antWire);

    laptopRoot.add(wifiGroup);
    registerPart('wifi', wifiGroup, new THREE.Vector3(0.25, 0.55, 0), new THREE.Vector3(0, 0.18, 0), [wifiPcb]);

    // --- 10. LITHIUM-POLYMER BATTERY (75 Wh · Detailed Label) ---
    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(0, 0.095, 0.84);

    const batSide = new THREE.MeshStandardMaterial({ color: 0x222935, roughness: 0.55 });
    const batTop = new THREE.MeshStandardMaterial({ map: batteryTex, roughness: 0.42, metalness: 0.12 });
    const batBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.78), [
      batSide,
      batSide,
      batTop,
      batSide,
      batSide,
      batSide,
    ]);
    batteryGroup.add(batBody);

    laptopRoot.add(batteryGroup);
    registerPart('battery', batteryGroup, new THREE.Vector3(0, 0.48, 0.35), new THREE.Vector3(0, 0.16, 0), [batBody]);

    // Battery Power Connector Plug + Standby Power LED on Motherboard
    const batConnectorGroup = new THREE.Group();
    batConnectorGroup.position.set(-0.24, 0.12, 0.42);
    const plugBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.055, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
    );
    plugBody.userData.partId = 'battery';
    batConnectorGroup.add(plugBody);
    clickables.push(plugBody);

    const wireColors = [0xdc2626, 0xdc2626, 0x0f172a, 0x0f172a];
    for (let w = 0; w < 4; w++) {
      const wire = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.02, 0.12),
        new THREE.MeshStandardMaterial({ color: wireColors[w], roughness: 0.5 })
      );
      wire.position.set(-0.075 + w * 0.05, 0, 0.07);
      wire.userData.partId = 'battery';
      batConnectorGroup.add(wire);
      clickables.push(wire);
    }
    laptopRoot.add(batConnectorGroup);

    const standbyLedMat = new THREE.MeshStandardMaterial({
      color: 0x2da96c,
      emissive: 0x2da96c,
      emissiveIntensity: 1.4,
    });
    const standbyLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), standbyLedMat);
    standbyLed.position.set(-0.04, 0.108, 0.28);
    laptopRoot.add(standbyLed);

    // --- 11. STEREO SPEAKERS (Left + Right) ---
    const speakersGroup = new THREE.Group();
    const leftSpk = createSpeakerModule(-1.42);
    const rightSpk = createSpeakerModule(1.42);
    speakersGroup.add(leftSpk.spk, rightSpk.spk);
    laptopRoot.add(speakersGroup);
    registerPart('speakers', speakersGroup, new THREE.Vector3(0, 0.42, 0.32), new THREE.Vector3(-1.42, 0.18, 0.84), [
      leftSpk.body,
      rightSpk.body,
    ]);

    // --- 12. REMOVABLE KEYBOARD + TRACKPAD ALUMINUM DECK ---
    const deckSide = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0 });
    const deckTop = new THREE.MeshStandardMaterial({ map: keyboardTex, metalness: 0.35, roughness: 0.45, transparent: true, opacity: 0 });
    const keyboardDeck = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.04, 2.56), [
      deckSide,
      deckSide,
      deckTop,
      deckSide,
      deckSide,
      deckSide,
    ]);
    keyboardDeck.position.set(0, 1.5, 0);
    keyboardDeck.visible = false;
    laptopRoot.add(keyboardDeck);

    // --- 13. THERMAL AIRFLOW PARTICLES (CPU/GPU -> Copper Pipes -> Rear Exhaust) ---
    const thermalGroup = new THREE.Group();
    laptopRoot.add(thermalGroup);
    const thermalDots: ThermalDot[] = [];

    const addThermalLine = (pts: [number, number, number][], count: number) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const geo = new THREE.SphereGeometry(0.048, 8, 8);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.6,
        });
        const mesh = new THREE.Mesh(geo, mat);
        thermalGroup.add(mesh);
        thermalDots.push({ mesh, curve, speed: 0.42, offset: i / count });
      }
    };

    // Left blower path: cool intake -> CPU -> copper -> hot rear exhaust
    addThermalLine(
      [
        [-1.32, 0.24, -0.58],
        [-0.78, 0.22, -0.34],
        [-0.48, 0.22, -0.24],
        [-1.08, 0.22, -0.95],
        [-1.32, 0.24, -1.38],
      ],
      6
    );
    // Right blower path
    addThermalLine(
      [
        [1.32, 0.24, -0.58],
        [0.78, 0.22, -0.34],
        [0.46, 0.22, -0.24],
        [1.08, 0.22, -0.95],
        [1.32, 0.24, -1.38],
      ],
      6
    );

    // --- Zero-Lag Raycasting (No raycast while dragging to orbit + cached bounds) ---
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
      const stNow = stateRef.current;
      const deckLocked = (stNow.showKeyboard && !stNow.exploded && !stNow.maintMode) || (stNow.maintMode && stNow.maintStep >= 5);
      if (deckLocked) return;
      refreshRect();
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
      pointer.x = ((e.clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      pointer.y = -((e.clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.partId as LaptopPartId | undefined;
        if (pid) {
          if (stNow.maintMode) {
            maintClickHandlerRef.current(pid);
          } else {
            playClick();
            setSelectedPart(pid);
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isOrbitDragging || e.buttons !== 0) return;
      const stNow = stateRef.current;
      const deckLocked = (stNow.showKeyboard && !stNow.exploded && !stNow.maintMode) || (stNow.maintMode && stNow.maintStep >= 5);
      if (deckLocked) {
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      const now = performance.now();
      if (now - lastHoverRaycast < 85) return;
      lastHoverRaycast = now;
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
      pointer.x = ((e.clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      pointer.y = -((e.clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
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
    const coolCol = new THREE.Color(0x1b57d4);
    const warmCol = new THREE.Color(0xef4444);
    const greenRamCol = new THREE.Color(0x15803d);
    const cobaltRamCol = new THREE.Color(0x1d4ed8);
    const tmpCol = new THREE.Color();
    const tmpTarget = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lastLabelPos: Record<string, { x: number; y: number; visible: boolean }> = {};
    let lastShadowSig = '';
    let shadowSettlingFrames = 12;
    let lastAppliedTheme: 'light' | null = null;
    let lastXrayMode: boolean | null = null;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;

      if (st.xrayMode !== lastXrayMode) {
        lastXrayMode = st.xrayMode;
        const op = st.xrayMode ? 0.18 : 1.0;
        for (const m of [aluMat, aluInnerMat, bezelMat]) {
          m.transparent = st.xrayMode;
          m.opacity = op;
          m.depthWrite = !st.xrayMode;
          m.needsUpdate = true;
        }
        laptopXrayOutline.visible = st.xrayMode;
      }

      if (st.theme !== lastAppliedTheme) {
        lastAppliedTheme = st.theme;
        pedestalMat.color.setHex(0xe7e3da);
        pedestalMat.roughness = 0.68;
        pedestalMat.metalness = 0.12;
        pedestalRingMat.color.setHex(0xa69f93);
        pedestalRingMat.emissive.setHex(0x8c857a);
        pedestalRingMat.emissiveIntensity = 0.16;
        hemiLight.color.setHex(0xffffff);
        hemiLight.groundColor.setHex(0xd6d1c7);
        hemiLight.intensity = 1.1;
      }

      const batteryDisconnected = st.maintMode && st.maintStep >= 1 && st.maintStep < 4;
      const maintDeckClosed = st.maintMode && st.maintStep >= 5;

      const shadowSig = `${st.exploded}-${st.showKeyboard}-${st.maintMode}-${st.maintStep}`;
      if (shadowSig !== lastShadowSig) {
        lastShadowSig = shadowSig;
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

      const fansCanSpin = st.isPlaying && !reducedMotion && (!st.maintMode || st.maintStep >= 5);
      if (fansCanSpin) {
        const spinStep = dt * 9.0;
        for (let i = 0; i < rotors.length; i++) {
          rotors[i].rotation.y += spinStep;
        }
      }

      // Keyboard deck open / close smooth lift
      const wantDeck = (st.showKeyboard && !st.exploded && !st.maintMode) || maintDeckClosed;
      const targetDeckY = wantDeck ? 0.215 : 1.4;
      keyboardDeck.position.y = THREE.MathUtils.lerp(keyboardDeck.position.y, targetDeckY, 0.11);
      const nextOp = THREE.MathUtils.lerp(deckTop.opacity, wantDeck ? 1 : 0, 0.13);
      deckTop.opacity = nextOp;
      deckSide.opacity = nextOp;
      keyboardDeck.visible = nextOp > 0.02;

      // Battery connector plug & standby LED animation
      const targetPlugZ = batteryDisconnected ? 0.54 : 0.42;
      const targetPlugY = batteryDisconnected ? 0.18 : 0.12;
      batConnectorGroup.position.z = THREE.MathUtils.lerp(batConnectorGroup.position.z, targetPlugZ, 0.12);
      batConnectorGroup.position.y = THREE.MathUtils.lerp(batConnectorGroup.position.y, targetPlugY, 0.12);
      standbyLedMat.emissiveIntensity = batteryDisconnected ? 0 : 1.4;

      // Upgraded RAM visual cue (Cobalt 32 GB DDR5 vs standard Green 16 GB)
      const isRamUpgraded = st.maintMode && st.maintStep >= 2;
      ramPcbMat.color.copy(isRamUpgraded ? cobaltRamCol : greenRamCol);

      // RAM & SSD angled snap swap pulses
      if (st.ramSwapPulse > 0) {
        st.ramSwapPulse = Math.max(0, st.ramSwapPulse - dt * 2.2);
      }
      if (st.ssdSwapPulse > 0) {
        st.ssdSwapPulse = Math.max(0, st.ssdSwapPulse - dt * 2.2);
      }

      const maintTargetPart =
        st.maintMode && st.maintStep < MAINT_STEPS.length ? MAINT_STEPS[st.maintStep].targetPart : null;

      for (let i = 0; i < parts.length; i++) {
        const entry = parts[i];
        tmpTarget.copy(entry.basePos);
        if (st.exploded && !st.maintMode) {
          tmpTarget.add(entry.explodedOffset);
        } else if (st.maintMode) {
          if (entry.id === 'battery' && batteryDisconnected) {
            tmpTarget.z += 0.08;
            tmpTarget.y += 0.04;
          }
          if (entry.id === 'ram' && st.ramSwapPulse > 0) {
            const arc = Math.sin(st.ramSwapPulse * Math.PI);
            tmpTarget.y += arc * 0.34;
            entry.group.rotation.x = -arc * 0.32;
          } else if (entry.id === 'ram') {
            entry.group.rotation.x = THREE.MathUtils.lerp(entry.group.rotation.x, 0, 0.2);
          }
          if (entry.id === 'ssd' && st.ssdSwapPulse > 0) {
            const arc = Math.sin(st.ssdSwapPulse * Math.PI);
            tmpTarget.y += arc * 0.34;
            entry.group.rotation.z = arc * 0.24;
          } else if (entry.id === 'ssd') {
            entry.group.rotation.z = THREE.MathUtils.lerp(entry.group.rotation.z, 0, 0.2);
          }
        } else {
          if (entry.id === 'ram' && entry.group.rotation.x !== 0) entry.group.rotation.x = 0;
          if (entry.id === 'ssd' && entry.group.rotation.z !== 0) entry.group.rotation.z = 0;
        }

        if (entry.group.position.distanceToSquared(tmpTarget) > 0.00005) {
          entry.group.position.lerp(tmpTarget, 0.11);
        }

        const isSel = !st.maintMode && entry.id === st.selectedPart;
        const isMaintTarget = st.maintMode && maintTargetPart === entry.id;
        for (let h = 0; h < entry.highlightMeshes.length; h++) {
          const mesh = entry.highlightMeshes[h];
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (let mIdx = 0; mIdx < mats.length; mIdx++) {
            const mat = mats[mIdx] as THREE.MeshStandardMaterial;
            if (mat && 'emissiveIntensity' in mat) {
              if (isMaintTarget) {
                mat.emissive.setHex(st.maintStep === 0 ? 0xd97706 : 0xd9612b);
                mat.emissiveIntensity = 0.24 + Math.sin(elapsed * 5) * 0.1;
              } else if (isSel) {
                mat.emissive.set(LAPTOP_PARTS_3D[entry.id].color);
                mat.emissiveIntensity = 0.25 + Math.sin(elapsed * 4) * 0.08;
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
        const meta = LAPTOP_LABEL_MAP[entry.id];
        if (el && meta) {
          const prev = lastLabelPos[entry.id] ?? { x: -999, y: -999, visible: false };
          if (!st.showLabels || wantDeck || st.maintMode) {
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

      for (let i = 0; i < thermalDots.length; i++) {
        const d = thermalDots[i];
        d.mesh.visible = st.showThermal && !wantDeck;
        if (!d.mesh.visible) continue;
        const t = st.isPlaying && !reducedMotion ? (elapsed * d.speed + d.offset) % 1 : d.offset;
        d.curve.getPointAt(t, d.mesh.position);
        const mat = d.mesh.material as THREE.MeshStandardMaterial;
        tmpCol.copy(coolCol).lerp(warmCol, t);
        mat.color.copy(tmpCol);
        mat.emissive.copy(tmpCol);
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
      screenTex.dispose();
      batteryTex.dispose();
      moboPbr.dispose();
      aluPbr.dispose();
      copperPbr.dispose();
      screwTex.dispose();
      ssdTex.dispose();
      keyboardTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const activeInfo = LAPTOP_PARTS_3D[selectedPart];
  const isInspecting = selectedPart !== 'overview' && !maintMode;
  const activeMaintStep = MAINT_STEPS[maintStep] ?? null;

  const focusCameraOn = (partId: LaptopPartId) => {
    const info = LAPTOP_PARTS_3D[partId];
    stateRef.current.desiredCamPos.set(...info.cameraPos);
    stateRef.current.desiredTarget.set(...info.cameraTarget);
    stateRef.current.cameraNeedsLerp = true;
  };

  const resetCamera = () => {
    playClick();
    setExploded(false);
    setSelectedPart('overview');
    focusCameraOn('overview');
  };

  const toggleMaintMode = () => {
    playClick();
    if (!maintMode) {
      setMaintMode(true);
      setMaintStep(0);
      setMaintFeedback(null);
      setExploded(false);
      setShowKeyboard(false);
      setShowLabels(false);
      setSelectedPart('overview');
      setControlsVisible(true);
      focusCameraOn('overview');
    } else {
      setMaintMode(false);
      setMaintStep(0);
      setMaintFeedback(null);
      focusCameraOn('overview');
    }
  };

  const handleMaintAction = (actionId: MaintActionId) => {
    if (maintStep >= MAINT_STEPS.length) return;
    const expected = MAINT_STEPS[maintStep];

    if (maintStep === 0 && (actionId === 'upgrade-ram' || actionId === 'upgrade-ssd')) {
      playError();
      setMaintFeedback({
        type: 'error',
        text: 'Riesgo de cortocircuito: desconecta primero la batería (Paso 1) antes de tocar la RAM o el SSD.',
      });
      return;
    }

    if (actionId === expected.id) {
      const nextStep = maintStep + 1;
      setMaintStep(nextStep);
      if (nextStep >= MAINT_STEPS.length) {
        onCompleteMaint?.();
      }

      switch (actionId) {
        case 'disconnect-battery':
          playSnap();
          setMaintFeedback({
            type: 'ok',
            text: 'Batería desconectada. Placa sin energía: ya es seguro trabajar.',
          });
          break;
        case 'upgrade-ram':
          playSnap();
          stateRef.current.ramSwapPulse = 1;
          setMaintFeedback({
            type: 'ok',
            text: 'RAM SO-DIMM 32 GB DDR5 encajada correctamente.',
          });
          break;
        case 'upgrade-ssd':
          playSnap();
          stateRef.current.ssdSwapPulse = 1;
          setMaintFeedback({
            type: 'ok',
            text: 'SSD M.2 NVMe 2 TB fijado con tornillo.',
          });
          break;
        case 'reconnect-battery':
          playSnap();
          setMaintFeedback({
            type: 'ok',
            text: 'Batería reconectada. Listo para cerrar cubierta y probar arranque.',
          });
          break;
        case 'close-and-boot':
          playPostBeep();
          playSuccess();
          focusCameraOn('overview');
          setMaintFeedback({
            type: 'ok',
            text: 'POST OK · 32 GB DDR5 y SSD NVMe 2 TB detectados. Turbinas activas.',
          });
          break;
      }
      return;
    }

    playError();
    setMaintFeedback({
      type: 'error',
      text: `Orden incorrecto · Primero completa: ${expected.prompt}.`,
    });
  };

  const handleMaintPartClick = (pid: LaptopPartId) => {
    if (pid === 'battery') {
      if (maintStep === 0) {
        handleMaintAction('disconnect-battery');
      } else if (maintStep === 1 || maintStep === 2) {
        playClick();
        setMaintFeedback({
          type: 'ok',
          text: `La batería ya está desconectada de forma segura. Sigue con: ${MAINT_STEPS[maintStep].prompt}.`,
        });
      } else if (maintStep >= 3 && maintStep < 5) {
        handleMaintAction('reconnect-battery');
      }
      return;
    }
    if (pid === 'ram') {
      handleMaintAction('upgrade-ram');
      return;
    }
    if (pid === 'ssd') {
      handleMaintAction('upgrade-ssd');
      return;
    }
    if (maintStep < MAINT_STEPS.length) {
      playClick();
      setMaintFeedback({
        type: 'error',
        text: `Para avanzar ahora: ${MAINT_STEPS[maintStep].prompt}.`,
      });
    }
  };

  maintClickHandlerRef.current = handleMaintPartClick;

  return (
    <div className="studio3d-shell" data-studio-theme={theme}>
      <div className={`studio3d-viewport-wrap laptop-studio-wrap ${maintMode ? 'in-maint' : ''}`} style={{ height: compact ? 520 : 600 }}>
        {webglError ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>{webglError}</div>
        ) : (
          <div ref={mountRef} className="studio3d-canvas" />
        )}

        {/* CAD Leader Lines Overlay */}
        <svg className="studio3d-leaders-svg" aria-hidden="true">
          {LAPTOP_LABELS.map((item) => {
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

        {/* CAD Indexed Callouts */}
        <div
          className="studio3d-labels-layer"
          aria-hidden={!showLabels || maintMode}
        >
          {LAPTOP_LABELS.map((item) => {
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

        {/* Top-Left Unified Status Indicator OR Guided Maintenance Card */}
        {maintMode ? (
          <div className="laptop-maint-card view-enter" role="region" aria-label="Guía de mantenimiento 3D">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, color: maintStep >= 5 ? 'var(--accent-mem)' : 'var(--accent-data)' }}>
                {maintStep >= 5 ? 'COMPLETADO · POST OK' : `MANTENIMIENTO · PASO ${maintStep + 1}/5`}
              </span>
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--studio-muted)' }}>
                {maintStep >= 1 && maintStep < 4 ? 'Sin batería' : maintStep >= 4 ? 'Energía lista' : 'Con batería'}
              </span>
            </div>

            <div className="laptop-maint-segs" aria-hidden="true">
              {MAINT_STEPS.map((st, idx) => (
                <span
                  key={st.id}
                  className={`laptop-maint-seg ${idx < maintStep ? 'done' : idx === maintStep ? 'current' : ''}`}
                />
              ))}
            </div>

            {activeMaintStep ? (
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--studio-text)', marginBottom: 3 }}>
                  {activeMaintStep.prompt}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--studio-muted)', lineHeight: 1.42 }}>
                  {activeMaintStep.why}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--accent-mem)', marginBottom: 3 }}>
                  Mantenimiento completado
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--studio-muted)', lineHeight: 1.42 }}>
                  RAM 32 GB DDR5 y SSD NVMe 2 TB instalados con protocolo ESD y POST verificado.
                </div>
              </div>
            )}

            {maintFeedback && (
              <div className={`laptop-maint-feedback ${maintFeedback.type === 'error' ? 'is-error' : 'is-ok'}`}>
                {maintFeedback.type === 'error' ? (
                  <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                )}
                <span>{maintFeedback.text}</span>
              </div>
            )}

            {maintStep >= 5 && (
              <button
                type="button"
                className="studio3d-tool-btn"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  playClick();
                  setMaintStep(0);
                  setMaintFeedback(null);
                  focusCameraOn('overview');
                }}
              >
                <RotateCcw size={13} /> Repetir
              </button>
            )}
          </div>
        ) : (
          controlsVisible && (
            <div className="studio3d-float-tl">
              <span className="studio3d-hint-pill">
                {isInspecting ? activeInfo.humanName : 'Orbitar 360° · Clic en componente'}
              </span>
            </div>
          )
        )}

        {/* Top-Right Unified Hierarchical Toolbar */}
        {(controlsVisible || maintMode) && (
          <div className="studio3d-float-tr" role="toolbar" aria-label="Controles de Laptop 3D">
            <button
              type="button"
              className={`studio3d-tool-btn is-primary ${maintMode ? 'active' : ''}`}
              onClick={toggleMaintMode}
            >
              <Wrench size={13} /> {maintMode ? 'Salir mant.' : 'Mantenimiento'}
            </button>

            <span className="studio3d-tool-sep" aria-hidden="true" />

            {!maintMode && (
              <>
                <button
                  type="button"
                  className={`studio3d-tool-btn ${exploded ? 'active' : ''}`}
                  onClick={() => {
                    playClick();
                    setExploded((e) => !e);
                  }}
                >
                  <Layers size={13} /> {exploded ? 'Ensamblar' : 'Explotar'}
                </button>
                <button
                  type="button"
                  className={`studio3d-tool-btn ${showKeyboard ? 'active' : ''}`}
                  onClick={() => {
                    playClick();
                    setShowKeyboard((k) => !k);
                  }}
                >
                  <Keyboard size={13} /> {showKeyboard ? 'Abrir' : 'Teclado'}
                </button>
                <button
                  type="button"
                  className={`studio3d-tool-btn ${showThermal ? 'active' : ''}`}
                  onClick={() => {
                    playClick();
                    setShowThermal((t) => !t);
                  }}
                >
                  <Wind size={13} /> Térmico
                </button>
                <button
                  type="button"
                  className={`studio3d-tool-btn ${xrayMode ? 'active' : ''}`}
                  onClick={() => {
                    playClick();
                    setXrayMode((x) => !x);
                  }}
                >
                  <ScanEye size={13} /> Rayos X
                </button>
                <button
                  type="button"
                  className={`studio3d-tool-btn ${showLabels ? 'active' : ''}`}
                  onClick={() => {
                    playClick();
                    setShowLabels((l) => !l);
                  }}
                >
                  <Tag size={13} /> Callouts
                </button>
                <span className="studio3d-tool-sep" aria-hidden="true" />
              </>
            )}

            <button
              type="button"
              className="studio3d-tool-btn is-icon"
              onClick={() => {
                playClick();
                setIsPlaying((p) => !p);
              }}
              aria-label={isPlaying ? 'Pausar turbinas' : 'Reproducir turbinas'}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              type="button"
              className="studio3d-tool-btn is-icon"
              onClick={resetCamera}
              aria-label="Centrar cámara"
              title="Centrar vista"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        )}

        {/* On-Demand Unified Inspector Card */}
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
              <strong>vs Torre ATX:</strong> {activeInfo.vsDesktop}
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

        {/* Bottom Maintenance Action Dock OR Hide/Show Controls Pill */}
        {maintMode ? (
          <div className="laptop-maint-dock" role="toolbar" aria-label="Pasos de mantenimiento de laptop">
            {MAINT_STEPS.map((step, idx) => {
              const isDone = idx < maintStep;
              const isCurr = idx === maintStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  className={`laptop-maint-btn ${isDone ? 'done' : isCurr ? 'current' : ''}`}
                  onClick={() => handleMaintAction(step.id)}
                  disabled={isDone}
                >
                  {isDone ? <CheckCircle2 size={13} /> : null}
                  {step.label}
                </button>
              );
            })}
          </div>
        ) : (
          <button
            type="button"
            className="laptop-toggle-pill"
            onClick={() => {
              playClick();
              setControlsVisible((v) => !v);
            }}
          >
            {controlsVisible ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            {controlsVisible ? 'Ocultar HUD' : 'Mostrar HUD'}
          </button>
        )}
      </div>
    </div>
  );
}
