export type StageId =
  | 'anatomy'
  | 'power-safety'
  | 'binary-data'
  | 'logic-gates'
  | 'cpu-cycle'
  | 'cooling-thermal'
  | 'memory-ram'
  | 'storage-nvme'
  | 'buses-gpu'
  | 'pc-builder';

export type MasteryLevel = 'beginner' | 'technical' | 'professional';

export interface ConceptBlock {
  title: string;
  beginner: string;
  technical: string;
  professional: string;
  keyPoints: string[];
  pitfall?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StageData {
  id: StageId;
  order: number;
  percentStart: number;
  percentEnd: number;
  accentColor: string;
  humanTitle: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  summary: string;
  concepts: ConceptBlock[];
  quiz: QuizQuestion[];
}
