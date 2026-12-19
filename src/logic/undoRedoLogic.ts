import type { Flashcard, StudySession } from '../types/models';

export interface SessionHistoryEntry {
    cardId: string;
    previousCard: Flashcard;
    updatedCard: Flashcard;
    previousSession: StudySession;
    nextSession: StudySession;
}

export interface SessionHistoryState {
    undoStack: SessionHistoryEntry[];
    redoStack: SessionHistoryEntry[];
}

export const EMPTY_SESSION_HISTORY: SessionHistoryState = {
    undoStack: [],
    redoStack: [],
};

export function pushSessionHistory(
    history: SessionHistoryState,
    entry: SessionHistoryEntry
): SessionHistoryState {
    return {
        undoStack: [...history.undoStack, entry],
        redoStack: [],
    };
}

export function popUndoHistory(
    history: SessionHistoryState
): { entry: SessionHistoryEntry; nextHistory: SessionHistoryState } | null {
    if (history.undoStack.length === 0) {
        return null;
    }

    const entry = history.undoStack[history.undoStack.length - 1];
    return {
        entry,
        nextHistory: {
            undoStack: history.undoStack.slice(0, -1),
            redoStack: [...history.redoStack, entry],
        },
    };
}

export function popRedoHistory(
    history: SessionHistoryState
): { entry: SessionHistoryEntry; nextHistory: SessionHistoryState } | null {
    if (history.redoStack.length === 0) {
        return null;
    }

    const entry = history.redoStack[history.redoStack.length - 1];
    return {
        entry,
        nextHistory: {
            undoStack: [...history.undoStack, entry],
            redoStack: history.redoStack.slice(0, -1),
        },
    };
}
