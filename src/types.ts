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

export interface ConceptBlock {
  title: string;
  explanation: string;
  analogy: string;
  keyPoints: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TeacherReadingSection {
  heading: string;
  readAloud: string;
  deepTechNote: string;
}

export interface ClassTimelineStep {
  minuteRange: string;
  phase: string;
  activity: string;
}

export interface LiveChallenge {
  title: string;
  task: string;
  expectedAnswer: string;
}

export interface TeacherFaq {
  question: string;
  answer: string;
}

export interface TeacherRichContent {
  readingSections: TeacherReadingSection[];
  commonMistake: string;
  hardFaqs: TeacherFaq[];
  classTimeline: ClassTimelineStep[];
  liveChallenges: LiveChallenge[];
}

export interface TeacherGuide {
  estimatedMinutes: number;
  objectives: string[];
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
  teacher: TeacherGuide;
}
