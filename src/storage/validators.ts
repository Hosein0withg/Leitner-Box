import type {
    AppSettings,
    BoxNumber,
    Deck,
    Flashcard,
    StudySession,
} from '../types/models';

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

export function isOptionalNonEmptyString(value: unknown): value is string | undefined {
    return value === undefined || isNonEmptyString(value);
}

export function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

export function isValidBoxNumber(value: unknown): value is BoxNumber {
    return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function isValidDeck(value: unknown): value is Deck {
    if (!isRecord(value)) {
        return false;
    }
    return (
        isNonEmptyString(value.id) &&
        isNonEmptyString(value.name) &&
        isFiniteNumber(value.createdAt)
    );
}

export function isValidFlashcard(value: unknown): value is Flashcard {
    if (!isRecord(value)) {
        return false;
    }
    return (
        isNonEmptyString(value.id) &&
        isNonEmptyString(value.deckId) &&
        isNonEmptyString(value.question) &&
        isNonEmptyString(value.answer) &&
        isValidBoxNumber(value.box) &&
        isFiniteNumber(value.nextReviewAt) &&
        isFiniteNumber(value.createdAt) &&
        isOptionalNonEmptyString(value.clozeGroupId) &&
        isOptionalNonEmptyString(value.clozeTemplate) &&
        isOptionalNonEmptyString(value.clozeBlankText)
    );
}

export function isValidStudySession(value: unknown): value is StudySession {
    if (!isRecord(value)) {
        return false;
    }
    if (!Array.isArray(value.cardIds) || !value.cardIds.every(isNonEmptyString)) {
        return false;
    }
    return (
        isNonEmptyString(value.deckId) &&
        isFiniteNumber(value.currentIndex) &&
        value.currentIndex >= 0 &&
        isFiniteNumber(value.correctCount) &&
        value.correctCount >= 0 &&
        isFiniteNumber(value.wrongCount) &&
        value.wrongCount >= 0 &&
        isFiniteNumber(value.timedOutCount) &&
        value.timedOutCount >= 0 &&
        isFiniteNumber(value.boxChangedCount) &&
        value.boxChangedCount >= 0 &&
        typeof value.isTimed === 'boolean' &&
        isFiniteNumber(value.startedAt)
    );
}

export function isValidSettings(value: unknown): value is AppSettings {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value.useMinutesForIntervals === 'boolean';
}
