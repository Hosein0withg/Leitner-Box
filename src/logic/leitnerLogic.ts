import type { AppSettings, BoxNumber, Flashcard } from '../types/models';

export const BOX_INTERVALS: Record<BoxNumber, number> = {
    1: 1,
    2: 2,
    3: 4,
    4: 8,
    5: 16,
};

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getNextBox(currentBox: BoxNumber, isCorrect: boolean): BoxNumber {
    if (!isCorrect) {
        return 1;
    }

    switch (currentBox) {
        case 1:
            return 2;
        case 2:
            return 3;
        case 3:
            return 4;
        case 4:
        case 5:
            return 5;
    }
}

export function getIntervalMs(
    box: BoxNumber,
    useMinutesForIntervals: boolean
): number {
    const unitMs = useMinutesForIntervals ? MS_PER_MINUTE : MS_PER_DAY;
    return BOX_INTERVALS[box] * unitMs;
}

export function calculateNextReviewAt(
    newBox: BoxNumber,
    useMinutesForIntervals: boolean,
    now: number = Date.now()
): number {
    return now + getIntervalMs(newBox, useMinutesForIntervals);
}

export function reviewCard(
    card: Flashcard,
    isCorrect: boolean,
    settings: AppSettings,
    now: number = Date.now()
): { updatedCard: Flashcard; boxChanged: boolean } {
    const nextBox = getNextBox(card.box, isCorrect);
    const nextReviewAt = calculateNextReviewAt(
        nextBox,
        settings.useMinutesForIntervals,
        now
    );

    return {
        updatedCard: {
            ...card,
            box: nextBox,
            nextReviewAt,
        },
        boxChanged: nextBox !== card.box,
    };
}