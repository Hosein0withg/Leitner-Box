import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    buildSessionSummary,
    formatDateTime,
    formatDuration,
    getDueCardsForDeck,
    getNextReviewTimeForDeck,
    type SessionSummary,
} from '../logic/studyLogic';
import type { Deck, Flashcard, StudySession } from '../types/models';

interface StudySessionPageProps {
    decks: Deck[];
    cards: Flashcard[];
    activeSession: StudySession | null;
    onStartSession: (deckId: string, dueCards: Flashcard[], isTimed: boolean) => void;
    onAnswerCard: (cardId: string, isCorrect: boolean) => StudySession | null;
    onEndSession: () => void;
}

export function StudySessionPage({
    decks,
    cards,
    activeSession,
    onStartSession,
    onAnswerCard,
    onEndSession,
}: StudySessionPageProps) {
    const { deckId } = useParams<{ deckId: string }>();
    const navigate = useNavigate();

    const [showAnswer, setShowAnswer] = useState(false);
    const [summary, setSummary] = useState<SessionSummary | null>(null);

    const deck = decks.find((item) => item.id === deckId);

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

    if (summary) {
        return (
            <main>
                <h1 className="page-title">Session Summary: {deck.name}</h1>
                <section className="card">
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
                            <span className="summary-label">Success Rate</span>
                            <strong className="summary-value">{summary.successRate}%</strong>
                        </div>
                        <div className="summary-stat">
                            <span className="summary-label">Duration</span>
                            <strong className="summary-value">
                                {formatDuration(summary.durationMs)}
                            </strong>
                        </div>
                        <div className="summary-stat">
                            <span className="summary-label">Box Changes</span>
                            <strong className="summary-value">
                                {summary.boxChangedCount}
                            </strong>
                        </div>
                        {summary.isTimed && (
                            <div className="summary-stat">
                                <span className="summary-label">Timed Out</span>
                                <strong className="summary-value">
                                    {summary.timedOutCount}
                                </strong>
                            </div>
                        )}
                    </div>

                    <div className="actions" style={{ marginTop: '1.5rem' }}>
                        <Link to="/" className="btn btn-primary">
                            Back to Decks
                        </Link>
                        <Link to={`/decks/${deck.id}`} className="btn">
                            View Deck Cards
                        </Link>
                    </div>
                </section>
            </main>
        );
    }

    if (activeSession && activeSession.deckId !== deck.id) {
        const otherDeck = decks.find((item) => item.id === activeSession.deckId);

        return (
            <main>
                <h1 className="page-title">Unfinished Session in Progress</h1>
                <section className="card">
                    <p style={{ marginTop: 0 }}>
                        You already have an unfinished study session for{' '}
                        <strong>{otherDeck?.name ?? 'another deck'}</strong>. Only one
                        active session is allowed at a time.
                    </p>
                    <div className="actions">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => navigate(`/study/${activeSession.deckId}`)}
                        >
                            Resume Existing Session
                        </button>
                        <button
                            type="button"
                            className="btn btn-danger"
                            onClick={onEndSession}
                        >
                            Discard Existing Session
                        </button>
                    </div>
                </section>
            </main>
        );
    }

    if (activeSession && activeSession.deckId === deck.id) {
        const currentCardId = activeSession.cardIds[activeSession.currentIndex];
        const currentCard = cards.find((card) => card.id === currentCardId);
        const totalCards = activeSession.cardIds.length;

        const handleAnswer = (isCorrect: boolean) => {
            if (!currentCard) {
                return;
            }
            const nextSession = onAnswerCard(currentCard.id, isCorrect);
            setShowAnswer(false);

            if (!nextSession) {
                const finalSession: StudySession = {
                    ...activeSession,
                    correctCount: activeSession.correctCount + (isCorrect ? 1 : 0),
                    wrongCount: activeSession.wrongCount + (isCorrect ? 0 : 1),
                    boxChangedCount:
                        activeSession.boxChangedCount +
                        (isCorrect
                            ? currentCard.box < 5
                                ? 1
                                : 0
                            : currentCard.box > 1
                              ? 1
                              : 0),
                };
                setSummary(buildSessionSummary(finalSession));
            }
        };

        const handleEndEarly = () => {
            const finalSummary = buildSessionSummary(activeSession);
            onEndSession();
            setShowAnswer(false);
            setSummary(finalSummary);
        };

        if (!currentCard) {
            return (
                <main>
                    <h1 className="page-title">Study: {deck.name}</h1>
                    <section className="card">
                        <p>The current card is no longer available.</p>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleEndEarly}
                        >
                            Finish Session
                        </button>
                    </section>
                </main>
            );
        }

        return (
            <main>
                <div className="study-header">
                    <h1 className="page-title" style={{ marginBottom: 0 }}>
                        {deck.name}
                    </h1>
                    <button
                        type="button"
                        className="btn btn-danger"
                        onClick={handleEndEarly}
                    >
                        End Session Early
                    </button>
                </div>

                <div className="card-meta" style={{ marginBottom: '1rem' }}>
                    <span className="badge">
                        Card {activeSession.currentIndex + 1} of {totalCards}
                    </span>
                    <span className="badge">Box {currentCard.box}</span>
                    <span className="badge badge-due">
                        Correct: {activeSession.correctCount}
                    </span>
                    <span className="badge">Wrong: {activeSession.wrongCount}</span>
                </div>

                <section className="card study-card">
                    <div className="study-question">{currentCard.question}</div>

                    {showAnswer ? (
                        <>
                            <div className="study-answer">{currentCard.answer}</div>
                            <div className="actions" style={{ justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => handleAnswer(true)}
                                >
                                    I knew it
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={() => handleAnswer(false)}
                                >
                                    I didn&apos;t know it
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="actions" style={{ justifyContent: 'center' }}>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setShowAnswer(true)}
                            >
                                Show Answer
                            </button>
                        </div>
                    )}
                </section>
            </main>
        );
    }

    const dueCards = getDueCardsForDeck(deck.id, cards);
    const deckCardsCount = cards.filter((card) => card.deckId === deck.id).length;
    const nextReviewTime = getNextReviewTimeForDeck(deck.id, cards);

    if (dueCards.length === 0) {
        return (
            <main>
                <h1 className="page-title">Study: {deck.name}</h1>
                <div className="empty-state">
                    {deckCardsCount === 0 ? (
                        <p>This deck has no flashcards yet.</p>
                    ) : (
                        <>
                            <p>No cards are due for review right now.</p>
                            {nextReviewTime !== null && (
                                <p>
                                    Next review at:{' '}
                                    <strong>{formatDateTime(nextReviewTime)}</strong>
                                </p>
                            )}
                        </>
                    )}
                    <div className="actions" style={{ justifyContent: 'center' }}>
                        <Link to="/" className="btn">
                            Back to Decks
                        </Link>
                        <Link to={`/decks/${deck.id}`} className="btn btn-secondary">
                            Manage Cards
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main>
            <h1 className="page-title">Study: {deck.name}</h1>
            <section className="card">
                <p style={{ marginTop: 0 }}>
                    You have <strong>{dueCards.length}</strong> due{' '}
                    {dueCards.length === 1 ? 'card' : 'cards'} ready for review.
                </p>
                <div className="actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onStartSession(deck.id, dueCards, false)}
                    >
                        Start Study Session
                    </button>
                    <Link to="/" className="btn">
                        Back to Decks
                    </Link>
                </div>
            </section>
        </main>
    );
}
