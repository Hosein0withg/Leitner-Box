import type { AppSettings, Deck, Flashcard, StudySession } from '../types/models';
import {
    isRecord,
    isValidDeck,
    isValidFlashcard,
    isValidSettings,
    isValidStudySession,
} from './validators';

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
