import type {
    AppSettings,
    BoxNumber,
    Deck,
    Flashcard,
    StudySession,
} from '../types/models';

export interface PersistedAppState {
    decks: Deck[];
    cards: Flashcard[];
    activeSession: StudySession | null;
    settings: AppSettings;
}

export const STORAGE_KEY = 'leitner_box_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
    useMinutesForIntervals: false,
};

export const DEFAULT_APP_STATE: PersistedAppState = {
    decks: [],
    cards: [],
    activeSession: null,
    settings: DEFAULT_SETTINGS,
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function isValidBoxNumber(value: unknown): value is BoxNumber {
    return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

function isValidDeck(value: unknown): value is Deck {
    if (!isRecord(value)) {
        return false;
    }
    return (
        isNonEmptyString(value.id) &&
        isNonEmptyString(value.name) &&
        isFiniteNumber(value.createdAt)
    );
}

function isOptionalNonEmptyString(value: unknown): value is string | undefined {
    return value === undefined || isNonEmptyString(value);
}

function isValidFlashcard(value: unknown): value is Flashcard {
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

function isValidStudySession(value: unknown): value is StudySession {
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

function isValidSettings(value: unknown): value is AppSettings {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value.useMinutesForIntervals === 'boolean';
}

export function loadAppState(): PersistedAppState {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return DEFAULT_APP_STATE;
        }

        const parsed: unknown = JSON.parse(raw);
        if (!isRecord(parsed)) {
            return DEFAULT_APP_STATE;
        }

        const decks = Array.isArray(parsed.decks)
            ? parsed.decks.filter(isValidDeck)
            : [];

        const deckIds = new Set(decks.map((deck) => deck.id));

        const cards = Array.isArray(parsed.cards)
            ? parsed.cards.filter(
                (item): item is Flashcard =>
                    isValidFlashcard(item) && deckIds.has(item.deckId)
            )
            : [];

        const activeSession =
            isValidStudySession(parsed.activeSession) &&
            deckIds.has(parsed.activeSession.deckId)
                ? parsed.activeSession
                : null;

        const settings = isValidSettings(parsed.settings)
            ? parsed.settings
            : DEFAULT_SETTINGS;

        return {
            decks,
            cards,
            activeSession,
            settings,
        };
    } catch {
        return DEFAULT_APP_STATE;
    }
}

export function saveAppState(state: PersistedAppState): void {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        return;
    }
}
