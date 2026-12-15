import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { isCardDue, validateCardFields } from '../logic/deckLogic';
import type { Deck, Flashcard } from '../types/models';

interface DeckDetailPageProps {
    decks: Deck[];
    cards: Flashcard[];
    onAddCard: (deckId: string, question: string, answer: string) => void;
    onEditCard: (cardId: string, question: string, answer: string) => void;
    onDeleteCard: (cardId: string) => void;
}

export function DeckDetailPage({
    decks,
    cards,
    onAddCard,
    onEditCard,
    onDeleteCard,
}: DeckDetailPageProps) {
    const { deckId } = useParams<{ deckId: string }>();
    const deck = decks.find((item) => item.id === deckId);

    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [createError, setCreateError] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editQuestion, setEditQuestion] = useState('');
    const [editAnswer, setEditAnswer] = useState('');
    const [editError, setEditError] = useState<string | null>(null);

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

    const handleCreateSubmit = (event: FormEvent) => {
        event.preventDefault();
        const error = validateCardFields(question, answer);
        if (error) {
            setCreateError(error);
            return;
        }
        onAddCard(deck.id, question, answer);
        setQuestion('');
        setAnswer('');
        setCreateError(null);
    };

    const startEditing = (card: Flashcard) => {
        setEditingId(card.id);
        setEditQuestion(card.question);
        setEditAnswer(card.answer);
        setEditError(null);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditQuestion('');
        setEditAnswer('');
        setEditError(null);
    };

    const handleEditSubmit = (event: FormEvent, cardId: string) => {
        event.preventDefault();
        const error = validateCardFields(editQuestion, editAnswer);
        if (error) {
            setEditError(error);
            return;
        }
        onEditCard(cardId, editQuestion, editAnswer);
        cancelEditing();
    };

    const handleDeleteClick = (card: Flashcard) => {
        const confirmed = window.confirm('Delete this flashcard?');
        if (confirmed) {
            onDeleteCard(card.id);
        }
    };

    return (
        <main>
            <div style={{ marginBottom: '1rem' }}>
                <Link to="/" className="btn">
                    Back to Decks
                </Link>
            </div>
            <h1 className="page-title">{deck.name}</h1>

            <form onSubmit={handleCreateSubmit} className="form-stack">
                <input
                    type="text"
                    className="input"
                    value={question}
                    onChange={(e) => {
                        setQuestion(e.target.value);
                        if (createError) setCreateError(null);
                    }}
                    placeholder="Question"
                    aria-label="Question"
                />
                <input
                    type="text"
                    className="input"
                    value={answer}
                    onChange={(e) => {
                        setAnswer(e.target.value);
                        if (createError) setCreateError(null);
                    }}
                    placeholder="Answer"
                    aria-label="Answer"
                />
                <div className="actions">
                    <button type="submit" className="btn btn-primary">
                        Add Flashcard
                    </button>
                </div>
                {createError && (
                    <p role="alert" className="error-text">
                        {createError}
                    </p>
                )}
            </form>

            {deckCards.length === 0 ? (
                <div className="empty-state">
                    No flashcards in this deck yet.
                </div>
            ) : (
                <ul className="card-list">
                    {deckCards.map((card) => {
                        const isEditing = editingId === card.id;
                        const due = isCardDue(card);

                        return (
                            <li key={card.id} className="card">
                                {isEditing ? (
                                    <form
                                        onSubmit={(e) => handleEditSubmit(e, card.id)}
                                        className="form-stack"
                                        style={{ marginBottom: 0 }}
                                    >
                                        <input
                                            type="text"
                                            className="input"
                                            value={editQuestion}
                                            onChange={(e) => {
                                                setEditQuestion(e.target.value);
                                                if (editError) setEditError(null);
                                            }}
                                            aria-label="Edit question"
                                        />
                                        <input
                                            type="text"
                                            className="input"
                                            value={editAnswer}
                                            onChange={(e) => {
                                                setEditAnswer(e.target.value);
                                                if (editError) setEditError(null);
                                            }}
                                            aria-label="Edit answer"
                                        />
                                        <div className="actions">
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                            >
                                                Save
                                            </button>
                                            <button
                                                type="button"
                                                className="btn"
                                                onClick={cancelEditing}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                        {editError && (
                                            <p role="alert" className="error-text">
                                                {editError}
                                            </p>
                                        )}
                                    </form>
                                ) : (
                                    <div>
                                        <p style={{ margin: '0 0 0.25rem 0' }}>
                                            <strong>Q:</strong> {card.question}
                                        </p>
                                        <p style={{ margin: '0 0 0.75rem 0' }}>
                                            <strong>A:</strong> {card.answer}
                                        </p>
                                        <div className="card-meta">
                                            <span className="badge">Box {card.box}</span>
                                            <span
                                                className={
                                                    due ? 'badge badge-due' : 'badge'
                                                }
                                            >
                                                {due ? 'Due now' : 'Scheduled'}
                                            </span>
                                        </div>
                                        <div className="actions">
                                            <button
                                                type="button"
                                                className="btn"
                                                onClick={() => startEditing(card)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => handleDeleteClick(card)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </main>
    );
}