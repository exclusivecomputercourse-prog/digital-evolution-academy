export type FoundationHelpMode = 'pandu' | 'contoh' | 'langsung';

export type FoundationDepthMode = 'fundamental' | 'standard';

export type FoundationPracticeEnvironment =
  | 'simulation'
  | 'real_workspace'
  | 'hybrid';

export interface FoundationHelpPreference {
  mode: FoundationHelpMode;
  depth: FoundationDepthMode;
  mentorSuggestedMode?: FoundationHelpMode;
  updatedAt?: string;
}

export interface FoundationGlossaryTerm {
  term: string;
  meaning: string;
}

export interface FoundationSessionGuide {
  code: string;
  level: 0 | 1 | 2 | 3;
  goalOneSentence: string;
  firstAction: string;
  exampleTitle: string;
  exampleBody: string;
  fundamentalSteps: string[];
  standardNotes: string[];
  glossary?: FoundationGlossaryTerm[];
  bridgeFromPrevious?: string;
  informaticsNote: string;
  characterNote: string;
  environment: FoundationPracticeEnvironment;
  environmentLabel: string;
  targetAppLabel?: string;
  targetAppUrl?: string;
}

export interface FoundationL1InformaticsNote {
  code: string;
  title: string;
  body: string;
}

export const REFLECTION_GUIDING_QUESTIONS = [
  '1. Apa yang kamu coba dan pelajari hari ini?',
  '2. Bagian mana yang paling menantang atau sempat salah?',
  '3. Bagaimana kamu memeriksa atau memperbaikinya agar benar?',
] as const;
