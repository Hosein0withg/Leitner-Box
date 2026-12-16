import type { Flashcard } from '../types/models';

export interface ClozeBlank {
    start: number;
    end: number;
    text: string;
}

export type ClozeParseResult =
    | { ok: true; blanks: ClozeBlank[] }
    | { ok: false; error: string };

export function parseClozeTemplate(template: string): ClozeParseResult {
    const trimmed = template.trim();
    if (!trimmed) {
        return { ok: false, error: 'Cloze text cannot be empty.' };
    }

    const blanks: ClozeBlank[] = [];
    let index = 0;
    let openIndex = -1;

    while (index < trimmed.length) {
        const pair = trimmed.slice(index, index + 2);

        if (pair === '[[') {
            if (openIndex !== -1) {
                return { ok: false, error: 'Nested or unclosed "[[" is not allowed.' };
            }
            openIndex = index;
            index += 2;
            continue;
        }

        if (pair === ']]') {
            if (openIndex === -1) {
                return { ok: false, error: 'Unexpected "]]" without matching "[[".' };
            }
            const rawBlank = trimmed.slice(openIndex + 2, index).trim();
            if (!rawBlank) {
                return { ok: false, error: 'Cloze blank inside "[[ ]]" cannot be empty.' };
            }
            blanks.push({
                start: openIndex,
                end: index + 2,
                text: rawBlank,
            });
            openIndex = -1;
            index += 2;
            continue;
        }

        index += 1;
    }

    if (openIndex !== -1) {
        return { ok: false, error: 'Unclosed "[[" found in cloze text.' };
    }

    if (blanks.length === 0) {
        return {
            ok: false,
            error: 'Cloze text must include at least one blank like [[word]].',
        };
    }

    return { ok: true, blanks };
}

function buildClozeQuestion(
    template: string,
    blanks: ClozeBlank[],
    targetIndex: number
): string {
    let result = '';
    let cursor = 0;

    blanks.forEach((blank, idx) => {
        result += template.slice(cursor, blank.start);
        result += idx === targetIndex ? '_____' : blank.text;
        cursor = blank.end;
    });

    result += template.slice(cursor);
    return result;
}

function buildClozeAnswer(template: string, blanks: ClozeBlank[]): string {
    let result = '';
    let cursor = 0;

    blanks.forEach((blank) => {
        result += template.slice(cursor, blank.start);
        result += blank.text;
        cursor = blank.end;
    });

    result += template.slice(cursor);
    return result;
}

export function createClozeCards(
    deckId: string,
    template: string,
    now: number = Date.now()
): { ok: true; cards: Flashcard[] } | { ok: false; error: string } {
    const trimmed = template.trim();
    const parsed = parseClozeTemplate(trimmed);
    if (!parsed.ok) {
        return parsed;
    }

    const groupId = crypto.randomUUID();
    const answer = buildClozeAnswer(trimmed, parsed.blanks);

    const cards: Flashcard[] = parsed.blanks.map((blank, idx) => ({
        id: crypto.randomUUID(),
        deckId,
        question: buildClozeQuestion(trimmed, parsed.blanks, idx),
        answer,
        box: 1,
        nextReviewAt: now,
        createdAt: now,
        clozeGroupId: groupId,
        clozeTemplate: trimmed,
        clozeBlankText: blank.text,
    }));

    return { ok: true, cards };
}

export function syncClozeGroupCards(
    existingGroupCards: Flashcard[],
    deckId: string,
    groupId: string,
    newTemplate: string,
    now: number = Date.now()
):
    | { ok: true; updatedCards: Flashcard[]; removedCardIds: string[] }
    | { ok: false; error: string } {
    const trimmed = newTemplate.trim();
    const parsed = parseClozeTemplate(trimmed);
    if (!parsed.ok) {
        return parsed;
    }

    const answer = buildClozeAnswer(trimmed, parsed.blanks);
    const availablePool = [...existingGroupCards];
    const updatedCards: Flashcard[] = [];

    parsed.blanks.forEach((blank, idx) => {
        const question = buildClozeQuestion(trimmed, parsed.blanks, idx);
        const matchIndex = availablePool.findIndex(
            (card) => card.clozeBlankText === blank.text
        );

        if (matchIndex !== -1) {
            const matched = availablePool.splice(matchIndex, 1)[0];
            updatedCards.push({
                ...matched,
                question,
                answer,
                clozeTemplate: trimmed,
                clozeBlankText: blank.text,
            });
        } else {
            updatedCards.push({
                id: crypto.randomUUID(),
                deckId,
                question,
                answer,
                box: 1,
                nextReviewAt: now,
                createdAt: now,
                clozeGroupId: groupId,
                clozeTemplate: trimmed,
                clozeBlankText: blank.text,
            });
        }
    });

    const removedCardIds = availablePool.map((card) => card.id);
    return { ok: true, updatedCards, removedCardIds };
}
