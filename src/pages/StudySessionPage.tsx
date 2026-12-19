import { useCallback, useEffect, useRef, useState } from 'react';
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

const TIMED_CARD_DURATION_MS = 15000;
const WARNING_THRESHOLD_SECONDS = 5;

interface StudySessionPageProps {
    decks: Deck[];
    cards: Flashcard[];
    activeSession: StudySession | null;
    canUndo: boolean;
    canRedo: boolean;
    onStartSession: (deckId: string, dueCards: Flashcard[], isTimed: boolean) => void;
    onAnswerCard: (
        cardId: string,
        isCorrect: boolean,
        isTimedOut?: boolean
    ) => StudySession | null;
    onUndo: () => void;
    onRedo: () => void;
    onEndSession: () => void;
}

export function StudySessionPage({
    decks,
    cards,
    activeSession,
    canUndo,
    canRedo,
    onStartSession,
    onAnswerCard,
    onUndo,
    onRedo,
    onEndSession,
}: StudySessionPageProps) {
    const { deckId } = useParams<{ deckId: string }>();
    const navigate = useNavigate();

    const [showAnswer, setShowAnswer] = useState(false);
    const [summary, setSummary] = useState<SessionSummary | null>(null);
    const [remainingMs, setRemainingMs] = useState(TIMED_CARD_DURATION_MS);

    const submittedIndexRef = useRef<number | null>(null);

    const deck = decks.find((item) => item.id === deckId);
    const isCurrentDeckSession = Boolean(
        deck && activeSession && activeSession.deckId === deck.id && !summary
    );
    const currentCardId =
        isCurrentDeckSession && activeSession
            ? activeSession.cardIds[activeSession.currentIndex]
            : undefined;
    const currentCard = currentCardId
        ? cards.find((card) => card.id === currentCardId)
        : undefined;

    const submitAnswer = useCallback(
        (isCorrect: boolean, isTimedOut: boolean = false) => {
            if (!activeSession || !currentCard) {
                return;
            }
            if (submittedIndexRef.current === activeSession.currentIndex) {
                return;
            }
            submittedIndexRef.current = activeSession.currentIndex;

            const nextSession = onAnswerCard(currentCard.id, isCorrect, isTimedOut);
            setShowAnswer(false);
            setRemainingMs(TIMED_CARD_DURATION_MS);

            if (!nextSession) {
                const finalSession: StudySession = {
                    ...activeSession,
                    correctCount: activeSession.correctCount + (isCorrect ? 1 : 0),
                    wrongCount: activeSession.wrongCount + (isCorrect ? 0 : 1),
                    timedOutCount: activeSession.timedOutCount + (isTimedOut ? 1 : 0),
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
        },
        [activeSession, currentCard, onAnswerCard]
    );

    useEffect(() => {
        submittedIndexRef.current = null;
    }, [activeSession?.currentIndex, activeSession?.startedAt]);

    useEffect(() => {
        if (!isCurrentDeckSession || !activeSession?.isTimed || !currentCard) {
            return;
        }

        const deadline = Date.now() + TIMED_CARD_DURATION_MS;

        const tick = () => {
            const left = Math.max(0, deadline - Date.now());
            setRemainingMs(left);
            if (left === 0) {
                window.clearInterval(intervalId);
                submitAnswer(false, true);
            }
        };

        const intervalId = window.setInterval(tick, 100);
        document.addEventListener('visibilitychange', tick);

        return () => {
            window.clearInterval(intervalId);
            document.removeEventListener('visibilitychange', tick);
        };
    }, [
        isCurrentDeckSession,
        activeSession?.isTimed,
        activeSession?.currentIndex,
        activeSession?.startedAt,
        currentCard,
        submitAnswer,
    ]);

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
        const totalCards = activeSession.cardIds.length;
        const remainingSeconds = Math.ceil(remainingMs / 1000);
        const isWarning =
            activeSession.isTimed && remainingSeconds <= WARNING_THRESHOLD_SECONDS;

        const handleEndEarly = () => {
            const finalSummary = buildSessionSummary(activeSession);
            onEndSession();
            setShowAnswer(false);
            setRemainingMs(TIMED_CARD_DURATION_MS);
            setSummary(finalSummary);
        };

        const handleUndoClick = () => {
            onUndo();
            setShowAnswer(false);
        };

        const handleRedoClick = () => {
            onRedo();
            setShowAnswer(false);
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
                    <div className="actions">
                        {!activeSession.isTimed && (
                            <>
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={!canUndo}
                                    onClick={handleUndoClick}
                                >
                                    Undo
                                </button>
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={!canRedo}
                                    onClick={handleRedoClick}
                                >
                                    Redo
                                </button>
                            </>
                        )}
                        <button
                            type="button"
                            className="btn btn-danger"
                            onClick={handleEndEarly}
                        >
                            End Session Early
                        </button>
                    </div>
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
                    {activeSession.isTimed && (
                        <span
                            className={
                                isWarning
                                    ? 'badge timer-badge timer-warning'
                                    : 'badge timer-badge'
                            }
                            role="timer"
                            aria-live="polite"
                        >
                            Time left: {remainingSeconds}s
                        </span>
                    )}
                </div>

                <section
                    className={
                        isWarning
                            ? 'card study-card study-card-warning'
                            : 'card study-card'
                    }
                >
                    <div className="study-question">{currentCard.question}</div>

                    {showAnswer ? (
                        <>
                            <div className="study-answer">{currentCard.answer}</div>
                            <div className="actions" style={{ justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => submitAnswer(true)}
                                >
                                    I knew it
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={() => submitAnswer(false)}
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
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                            setRemainingMs(TIMED_CARD_DURATION_MS);
                            onStartSession(deck.id, dueCards, true);
                        }}
                    >
                        Start Timed Session (15s)
                    </button>
                    <Link to="/" className="btn">
                        Back to Decks
                    </Link>
                </div>
            </section>
        </main>
    );
}