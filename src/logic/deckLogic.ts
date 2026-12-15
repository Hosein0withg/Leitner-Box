import type { Deck, Flashcard } from "../types/models";

export function isCardDue(card: Flashcard, now: number = Date.now()): boolean {
    return card.nextReviewAt <= now;
}

export function validateDeckName(
    name: string,
    decks: Deck[],
    excludeDeckId?: string,
): string | null {
    const trimmed = name.trim();
    if (!trimmed) {
        return "Deck name cannot be empty.";
    }

    const normalized = trimmed.toLowerCase();
    const isDuplicate = decks.some(
        (deck) =>
            deck.id !== excludeDeckId &&
            deck.name.trim().toLowerCase() === normalized,
    );

    if (isDuplicate) {
        return "A deck with this name already exists.";
    }

    return null;
}

export function validateCardFields(
    question: string,
    answer: string,
): string | null {
    if (!question.trim() || !answer.trim()) {
        return "Both question and answer are required.";
    }
    return null;
}

export function getDeckStats(
    deckId: string,
    cards: Flashcard[],
    now: number = Date.now(),
): { total: number; due: number } {
    const deckCards = cards.filter((card) => card.deckId === deckId);
    const due = deckCards.filter((card) => isCardDue(card, now)).length;
    return { total: deckCards.length, due };
}

export function createDeck(name: string): Deck {
    return {
        id: crypto.randomUUID(),
        name: name.trim(),
        createdAt: Date.now(),
    };
}

export function createFlashcard(
    deckId: string,
    question: string,
    answer: string,
): Flashcard {
    const now = Date.now();
    return {
        id: crypto.randomUUID(),
        deckId,
        question: question.trim(),
        answer: answer.trim(),
        box: 1,
        nextReviewAt: now,
        createdAt: now,
    };
}
