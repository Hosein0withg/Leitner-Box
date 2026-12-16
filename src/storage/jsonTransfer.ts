import type { BoxNumber, Deck, Flashcard } from '../types/models';

export interface ExportPayload {
    version: 1;
    exportedAt: number;
    decks: Deck[];
    cards: Flashcard[];
}

export type ImportResult =
    | { ok: true; decks: Deck[]; cards: Flashcard[] }
    | { ok: false; error: string };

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

export function serializeExportData(decks: Deck[], cards: Flashcard[]): string {
    const payload: ExportPayload = {
        version: 1,
        exportedAt: Date.now(),
        decks,
        cards,
    };
    return JSON.stringify(payload, null, 4);
}

export function parseImportData(rawText: string): ImportResult {
    let parsed: unknown;
    try {
        parsed = JSON.parse(rawText);
    } catch {
        return { ok: false, error: 'Invalid JSON file format.' };
    }

    if (!isRecord(parsed)) {
        return { ok: false, error: 'JSON root must be an object.' };
    }

    if (!Array.isArray(parsed.decks) || !Array.isArray(parsed.cards)) {
        return {
            ok: false,
            error: 'JSON file must contain "decks" and "cards" arrays.',
        };
    }

    const decks: Deck[] = [];
    const deckIds = new Set<string>();
    const deckNames = new Set<string>();

    for (const item of parsed.decks) {
        if (!isValidDeck(item)) {
            return { ok: false, error: 'One or more decks have invalid fields.' };
        }
        const normalizedName = item.name.trim().toLowerCase();
        if (deckIds.has(item.id) || deckNames.has(normalizedName)) {
            return { ok: false, error: 'Duplicate deck ID or name found in file.' };
        }
        deckIds.add(item.id);
        deckNames.add(normalizedName);
        decks.push({
            id: item.id,
            name: item.name.trim(),
            createdAt: item.createdAt,
        });
    }

    const cards: Flashcard[] = [];
    const cardIds = new Set<string>();

    for (const item of parsed.cards) {
        if (!isValidFlashcard(item)) {
            return { ok: false, error: 'One or more flashcards have invalid fields.' };
        }
        if (cardIds.has(item.id)) {
            return { ok: false, error: 'Duplicate flashcard ID found in file.' };
        }
        if (!deckIds.has(item.deckId)) {
            return {
                ok: false,
                error: 'A flashcard references a deck ID that does not exist in the file.',
            };
        }
        cardIds.add(item.id);
        cards.push({
                    id: item.id,
                    deckId: item.deckId,
                    question: item.question.trim(),
                    answer: item.answer.trim(),
                    box: item.box,
                    nextReviewAt: item.nextReviewAt,
                    createdAt: item.createdAt,
                    ...(item.clozeGroupId ? { clozeGroupId: item.clozeGroupId } : {}),
                    ...(item.clozeTemplate ? { clozeTemplate: item.clozeTemplate.trim() } : {}),
                    ...(item.clozeBlankText ? { clozeBlankText: item.clozeBlankText.trim() } : {}),
                });
    }

    return { ok: true, decks, cards };
}
