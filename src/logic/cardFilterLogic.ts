import { isCardDue } from './deckLogic';
import type { Flashcard } from '../types/models';

export type ReviewStatusFilter = 'all' | 'due' | 'not-due';

export function filterCards(
    cards: Flashcard[],
    query: string,
    status: ReviewStatusFilter,
    now: number = Date.now()
): Flashcard[] {
    const normalizedQuery = query.trim().toLowerCase();

    return cards.filter((card) => {
        const due = isCardDue(card, now);

        if (status === 'due' && !due) {
            return false;
        }
        if (status === 'not-due' && due) {
            return false;
        }

        if (!normalizedQuery) {
            return true;
        }

        const matchesQuestion = card.question.toLowerCase().includes(normalizedQuery);
        const matchesAnswer = card.answer.toLowerCase().includes(normalizedQuery);
        return matchesQuestion || matchesAnswer;
    });
}
