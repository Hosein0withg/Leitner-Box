import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    createQuizAttempt,
    summarizeQuizAttempts,
    type QuizAttemptRecord,
} from '../logic/quizLogic';
import type { Deck, Flashcard } from '../types/models';

interface WrittenQuizPageProps {
    decks: Deck[];
    cards: Flashcard[];
}

export function WrittenQuizPage({ decks, cards }: WrittenQuizPageProps) {
    const { deckId } = useParams<{ deckId: string }>();
    const deck = decks.find((item) => item.id === deckId);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswer, setUserAnswer] = useState('');
    const [currentAttempt, setCurrentAttempt] = useState<QuizAttemptRecord | null>(null);
    const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);
    const [isFinished, setIsFinished] = useState(false);

    if (!deck) {
        return (
            <main>
                <h1 className="page-title">Deck not found</h1>
                <Link to="/" className="btn">
                    Back to Decks
                </Link>
            </main>
        );
    }

    const deckCards = cards.filter((card) => card.deckId === deck.id);

    if (deckCards.length === 0) {
        return (
            <main>
                <h1 className="page-title">Written Quiz: {deck.name}</h1>
                <div className="empty-state">
                    <p>This deck has no flashcards for a written quiz.</p>
                    <div className="actions" style={{ justifyContent: 'center' }}>
                        <Link to={`/decks/${deck.id}`} className="btn btn-primary">
                            Add Flashcards
                        </Link>
                        <Link to="/" className="btn">
                            Back to Decks
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    if (isFinished) {
        const summary = summarizeQuizAttempts(attempts);

        const handleRestart = () => {
            setCurrentIndex(0);
            setUserAnswer('');
            setCurrentAttempt(null);
            setAttempts([]);
            setIsFinished(false);
        };

        return (
            <main>
                <h1 className="page-title">Written Quiz Results: {deck.name}</h1>

                <section className="card" style={{ marginBottom: '1.5rem' }}>
                    <div className="summary-grid">
                        <div className="summary-stat">
                            <span className="summary-label">Correct</span>
                            <strong className="summary-value">{summary.correctCount}</strong>
                        </div>
                        <div className="summary-stat">
                            <span className="summary-label">Wrong</span>
                            <strong className="summary-value">{summary.wrongCount}</strong>
                        </div>
                        <div className="summary-stat">
                            <span className="summary-label">Score</span>
                            <strong className="summary-value">{summary.successRate}%</strong>
                        </div>
                    </div>

                    <div className="actions" style={{ marginTop: '1.5rem' }}>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleRestart}
                        >
                            Retry Quiz
                        </button>
                        <Link to={`/decks/${deck.id}`} className="btn">
                            Back to Deck
                        </Link>
                        <Link to="/" className="btn">
                            Decks
                        </Link>
                    </div>
                </section>

                <section>
                    <h2 className="card-title">Mistakes ({summary.mistakes.length})</h2>
                    {summary.mistakes.length === 0 ? (
                        <div className="empty-state">
                            Great job! You had no mistakes.
                        </div>
                    ) : (
                        <ul className="card-list">
                            {summary.mistakes.map((item, idx) => (
                                <li key={`${item.cardId}-${idx}`} className="card">
                                    <p style={{ margin: '0 0 0.35rem 0' }}>
                                        <strong>Question:</strong> {item.question}
                                    </p>
                                    <p style={{ margin: '0 0 0.35rem 0' }}>
                                        <strong>Your answer:</strong>{' '}
                                        {item.userAnswer || '(empty)'}
                                    </p>
                                    <p style={{ margin: 0 }}>
                                        <strong>Correct answer:</strong> {item.correctAnswer}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>
        );
    }

    const currentCard = deckCards[currentIndex];
    const isLastCard = currentIndex === deckCards.length - 1;

    const handleCheckAnswer = (event: FormEvent) => {
        event.preventDefault();
        if (currentAttempt) {
            return;
        }
        const attempt = createQuizAttempt(currentCard, userAnswer);
        setCurrentAttempt(attempt);
        setAttempts((prev) => [...prev, attempt]);
    };

    const handleNext = () => {
        setCurrentAttempt(null);
        setUserAnswer('');
        if (isLastCard) {
            setIsFinished(true);
        } else {
            setCurrentIndex((prev) => prev + 1);
        }
    };

    return (
        <main>
            <div className="study-header">
                <h1 className="page-title" style={{ marginBottom: 0 }}>
                    Written Quiz: {deck.name}
                </h1>
                <Link to={`/decks/${deck.id}`} className="btn">
                    Exit Quiz
                </Link>
            </div>

            <div className="card-meta" style={{ marginBottom: '1rem' }}>
                <span className="badge">
                    Question {currentIndex + 1} of {deckCards.length}
                </span>
                <span className="badge">Practice Only (No Box Changes)</span>
            </div>

            <section className="card study-card">
                <div className="study-question">{currentCard.question}</div>

                {currentAttempt ? (
                    <>
                        <div
                            className="study-answer"
                            style={{
                                borderColor: currentAttempt.isCorrect
                                    ? 'var(--color-success-border)'
                                    : 'var(--color-danger-border)',
                                color: currentAttempt.isCorrect
                                    ? 'var(--color-success)'
                                    : 'var(--color-danger)',
                            }}
                        >
                            <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
                                {currentAttempt.isCorrect ? 'Correct' : 'Incorrect'}
                            </div>
                            <div style={{ color: 'var(--color-text)' }}>
                                <strong>Correct answer:</strong>{' '}
                                {currentAttempt.correctAnswer}
                            </div>
                            {!currentAttempt.isCorrect && (
                                <div
                                    style={{
                                        color: 'var(--color-text-muted)',
                                        marginTop: '0.25rem',
                                    }}
                                >
                                    <strong>Your answer:</strong>{' '}
                                    {currentAttempt.userAnswer || '(empty)'}
                                </div>
                            )}
                        </div>

                        <div className="actions" style={{ justifyContent: 'center' }}>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleNext}
                            >
                                {isLastCard ? 'See Results' : 'Next Question'}
                            </button>
                        </div>
                    </>
                ) : (
                    <form
                        onSubmit={handleCheckAnswer}
                        className="form-stack"
                        style={{ margin: '0 auto', textAlign: 'left' }}
                    >
                        <input
                            type="text"
                            className="input"
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                            placeholder="Type your answer..."
                            aria-label="Your answer"
                        />
                        <div className="actions" style={{ justifyContent: 'center' }}>
                            <button type="submit" className="btn btn-primary">
                                Check Answer
                            </button>
                        </div>
                    </form>
                )}
            </section>
        </main>
    );
}
