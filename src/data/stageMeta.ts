import {
  Binary,
  CircuitBoard,
  Cpu,
  HardDrive,
  Layers,
  MemoryStick,
  Monitor,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { StageId } from '../types';

export const STAGE_ICONS: Record<StageId, LucideIcon> = {
  anatomy: Monitor,
  'power-safety': Zap,
  'binary-data': Binary,
  'logic-gates': CircuitBoard,
  'cpu-cycle': Cpu,
  'cooling-thermal': Wind,
  'memory-ram': MemoryStick,
  'storage-nvme': HardDrive,
  'buses-gpu': Layers,
  'pc-builder': Wrench,
};

export interface CourseModuleGroup {
  id: 'mod1' | 'mod2' | 'mod3';
  number: string;
  title: string;
  subtitle: string;
  rangeLabel: string;
  accentColor: string;
  icon: LucideIcon;
  stageIds: StageId[];
}

export const COURSE_MODULES: CourseModuleGroup[] = [
  {
    id: 'mod1',
    number: 'Bloque I',
    title: 'Modelo Computacional, Energía y Representación',
    subtitle: 'Arquitectura de Von Neumann, conversión eléctrica, regulación de voltaje y codificación binaria de la información.',
    rangeLabel: '0% → 30% · Etapas 01 a 03',
    accentColor: '#b94818',
    icon: Monitor,
    stageIds: ['anatomy', 'power-safety', 'binary-data'],
  },
  {
    id: 'mod2',
    number: 'Bloque II',
    title: 'Lógica Digital, Microarquitectura y Termodinámica',
    subtitle: 'Álgebra de Boole, circuitos combinacionales, ciclo de instrucción del procesador y límites físicos de disipación térmica.',
    rangeLabel: '30% → 60% · Etapas 04 a 06',
    accentColor: '#b94818',
    icon: Cpu,
    stageIds: ['logic-gates', 'cpu-cycle', 'cooling-thermal'],
  },
  {
    id: 'mod3',
    number: 'Bloque III',
    title: 'Jerarquía de Memoria, Paralelismo e Integración',
    subtitle: 'Localidad de referencia, caché SRAM, persistencia NAND NVMe, buses PCIe, cómputo paralelo GPU y diagnóstico de sistema.',
    rangeLabel: '60% → 100% · Etapas 07 a 10',
    accentColor: '#1f693f',
    icon: Wrench,
    stageIds: ['memory-ram', 'storage-nvme', 'buses-gpu', 'pc-builder'],
  },
];
