import { isCardDue } from './deckLogic';
import { getNextBox } from './leitnerLogic';
import type { Flashcard, StudySession } from '../types/models';

export interface SessionSummary {
    correctCount: number;
    wrongCount: number;
    answeredCount: number;
    successRate: number;
    durationMs: number;
    boxChangedCount: number;
    timedOutCount: number;
    isTimed: boolean;
}

export function getDueCardsForDeck(
    deckId: string,
    cards: Flashcard[],
    now: number = Date.now()
): Flashcard[] {
    return cards
        .filter((card) => card.deckId === deckId && isCardDue(card, now))
        .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

export function getNextReviewTimeForDeck(
    deckId: string,
    cards: Flashcard[],
    now: number = Date.now()
): number | null {
    const upcoming = cards
        .filter((card) => card.deckId === deckId && card.nextReviewAt > now)
        .map((card) => card.nextReviewAt);

    if (upcoming.length === 0) {
        return null;
    }

    return Math.min(...upcoming);
}

export function createStudySession(
    deckId: string,
    dueCards: Flashcard[],
    isTimed: boolean = false,
    now: number = Date.now()
): StudySession {
    return {
        deckId,
        cardIds: dueCards.map((card) => card.id),
        currentIndex: 0,
        correctCount: 0,
        wrongCount: 0,
        timedOutCount: 0,
        boxChangedCount: 0,
        isTimed,
        startedAt: now,
    };
}

export function applyAnswerToSession(
    session: StudySession,
    card: Flashcard,
    isCorrect: boolean,
    isTimedOut: boolean = false
): StudySession {
    const nextBox = getNextBox(card.box, isCorrect);
    const boxChanged = nextBox !== card.box;

    return {
        ...session,
        currentIndex: session.currentIndex + 1,
        correctCount: session.correctCount + (isCorrect ? 1 : 0),
        wrongCount: session.wrongCount + (isCorrect ? 0 : 1),
        timedOutCount: session.timedOutCount + (isTimedOut ? 1 : 0),
        boxChangedCount: session.boxChangedCount + (boxChanged ? 1 : 0),
    };
}

export function removeCardsFromSession(
    session: StudySession | null,
    removedCardIds: Set<string>
): StudySession | null {
    if (!session) {
        return null;
    }
    const nextCardIds = session.cardIds.filter((id) => !removedCardIds.has(id));
    if (nextCardIds.length === 0 || session.currentIndex >= nextCardIds.length) {
        return null;
    }
    return {
        ...session,
        cardIds: nextCardIds,
    };
}

export function buildSessionSummary(
    session: StudySession,
    endedAt: number = Date.now()
): SessionSummary {
    const answeredCount = session.correctCount + session.wrongCount;
    const successRate =
        answeredCount === 0
            ? 0
            : Math.round((session.correctCount / answeredCount) * 100);

    return {
        correctCount: session.correctCount,
        wrongCount: session.wrongCount,
        answeredCount,
        successRate,
        durationMs: Math.max(0, endedAt - session.startedAt),
        boxChangedCount: session.boxChangedCount,
        timedOutCount: session.timedOutCount,
        isTimed: session.isTimed,
    };
}

export function formatDuration(durationMs: number): string {
    const totalSeconds = Math.floor(durationMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) {
        return `${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
}

export function formatDateTime(timestamp: number): string {
    return new Date(timestamp).toLocaleString();
}
