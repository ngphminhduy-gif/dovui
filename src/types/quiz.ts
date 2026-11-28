export type Testament = 'Cựu Ước' | 'Tân Ước';

export interface Round2Item {
  id: string;
  number: number;
  answers: string[];
}

export interface Round3Question {
  id: string;
  image: string; // Local path (/assets/aistudio/...) or compressed base64 Data URL or ''
  hint: string;
  answer: string;
  reference: string;
  testament: Testament;
}

export type OperatorView = 'menu' | 'round1' | 'round2' | 'round3' | 'editor';

export type ActiveRound = 'idle' | 'round1' | 'round2' | 'round3';

export interface PresentationState {
  activeRound: ActiveRound;
  round2Index: number;
  round2RevealedIndices: number[];
  round3Index: number;
  round3RevealStep: 0 | 1 | 2;
}

export interface QuizBackupData {
  version: 1;
  round2: Round2Item[];
  round3: Round3Question[];
}

export interface SyncPayload {
  presentation: PresentationState;
  round2: Round2Item[];
  round3: Round3Question[];
  updatedAt: number;
}
