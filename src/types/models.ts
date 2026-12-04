export type BoxNumber = 1 | 2 | 3 | 4 | 5;

export interface Deck {
  id: string;
  name: string;
  createdAt: number;
}

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  box: BoxNumber;
  nextReviewAt: number;
  createdAt: number;
}

export interface StudySession {
  deckId: string;
  cardIds: string[];
  currentIndex: number;
  correctCount: number;
  wrongCount: number;
  timedOutCount: number;
  boxChangedCount: number;
  isTimed: boolean;
  startedAt: number;
}

export interface AppSettings {
  useMinutesForIntervals: boolean;
}