import type { Flashcard } from '../types/models';

export interface QuizAttemptRecord {
    cardId: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
}

export interface QuizSummary {
    totalCount: number;
    correctCount: number;
    wrongCount: number;
    successRate: number;
    mistakes: QuizAttemptRecord[];
}

export function evaluateWrittenAnswer(
    userAnswer: string,
    correctAnswer: string
): boolean {
    const normalizedUser = userAnswer.trim().toLowerCase();
    const normalizedCorrect = correctAnswer.trim().toLowerCase();
    return normalizedUser.length > 0 && normalizedUser === normalizedCorrect;
}

export function createQuizAttempt(
    card: Flashcard,
    userAnswer: string
): QuizAttemptRecord {
    const trimmedUser = userAnswer.trim();
    return {
        cardId: card.id,
        question: card.question,
        userAnswer: trimmedUser,
        correctAnswer: card.answer,
        isCorrect: evaluateWrittenAnswer(trimmedUser, card.answer),
    };
}

export function summarizeQuizAttempts(attempts: QuizAttemptRecord[]): QuizSummary {
    const correctCount = attempts.filter((item) => item.isCorrect).length;
    const wrongCount = attempts.length - correctCount;
    const successRate =
        attempts.length === 0
            ? 0
            : Math.round((correctCount / attempts.length) * 100);
    const mistakes = attempts.filter((item) => !item.isCorrect);

    return {
        totalCount: attempts.length,
        correctCount,
        wrongCount,
        successRate,
        mistakes,
    };
}
