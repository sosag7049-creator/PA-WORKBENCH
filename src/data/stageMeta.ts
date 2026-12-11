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
    number: 'Módulo I',
    title: 'Fundamentos, Energía y Datos',
    subtitle: 'Piezas del gabinete (ATX), fuente de energía, seguridad antiestática (ESD) y lenguaje binario.',
    rangeLabel: '0% → 30% · Clases 1 a 3',
    accentColor: '#38bdf8',
    icon: Monitor,
    stageIds: ['anatomy', 'power-safety', 'binary-data'],
  },
  {
    id: 'mod2',
    number: 'Módulo II',
    title: 'Lógica, CPU y Refrigeración',
    subtitle: 'Compuertas lógicas, cómo ejecuta instrucciones el procesador (CPU) y control térmico.',
    rangeLabel: '30% → 60% · Clases 4 a 6',
    accentColor: '#a78bfa',
    icon: Cpu,
    stageIds: ['logic-gates', 'cpu-cycle', 'cooling-thermal'],
  },
  {
    id: 'mod3',
    number: 'Módulo III',
    title: 'Memoria, Gráficos y Armado',
    subtitle: 'Memoria RAM y caché, almacenamiento SSD NVMe, gráficos (GPU) y armado con diagnóstico.',
    rangeLabel: '60% → 100% · Clases 7 a 10',
    accentColor: '#10b981',
    icon: Wrench,
    stageIds: ['memory-ram', 'storage-nvme', 'buses-gpu', 'pc-builder'],
  },
];
