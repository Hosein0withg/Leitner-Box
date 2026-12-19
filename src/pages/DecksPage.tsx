import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getDeckStats, validateDeckName } from '../logic/deckLogic';
import type { Deck, Flashcard } from '../types/models';

interface DecksPageProps {
    decks: Deck[];
    cards: Flashcard[];
    onAddDeck: (name: string) => void;
    onEditDeck: (deckId: string, newName: string) => void;
    onDeleteDeck: (deckId: string) => void;
}

export function DecksPage({
    decks,
    cards,
    onAddDeck,
    onEditDeck,
    onDeleteDeck,
}: DecksPageProps) {
    const [newName, setNewName] = useState('');
    const [createError, setCreateError] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [editError, setEditError] = useState<string | null>(null);

    const handleCreateSubmit = (event: FormEvent) => {
        event.preventDefault();
        const error = validateDeckName(newName, decks);
        if (error) {
            setCreateError(error);
            return;
        }
        onAddDeck(newName);
        setNewName('');
        setCreateError(null);
    };

    const startEditing = (deck: Deck) => {
        setEditingId(deck.id);
        setEditingName(deck.name);
        setEditError(null);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditingName('');
        setEditError(null);
    };

    const handleEditSubmit = (event: FormEvent, deckId: string) => {
        event.preventDefault();
        const error = validateDeckName(editingName, decks, deckId);
        if (error) {
            setEditError(error);
            return;
        }
        onEditDeck(deckId, editingName);
        cancelEditing();
    };

    const handleDeleteClick = (deck: Deck) => {
        const confirmed = window.confirm(
            `Delete "${deck.name}"? All flashcards and any unfinished study session in this deck will also be deleted.`
        );
        if (confirmed) {
            onDeleteDeck(deck.id);
        }
    };

    return (
        <main>
            <h1 className="page-title">Decks</h1>

            <form onSubmit={handleCreateSubmit} className="form-row">
                <input
                    type="text"
                    className="input"
                    value={newName}
                    onChange={(e) => {
                        setNewName(e.target.value);
                        if (createError) setCreateError(null);
                    }}
                    placeholder="New deck name"
                    aria-label="New deck name"
                />
                <button type="submit" className="btn btn-primary">
                    Add Deck
                </button>
                {createError && (
                    <p role="alert" className="error-text">
                        {createError}
                    </p>
                )}
            </form>

            {decks.length === 0 ? (
                <div className="empty-state">
                    No decks yet. Create your first deck above.
                </div>
            ) : (
                <ul className="card-list">
                    {decks.map((deck) => {
                        const stats = getDeckStats(deck.id, cards);
                        const isEditing = editingId === deck.id;

                        return (
                            <li key={deck.id} className="card">
                                {isEditing ? (
                                    <form
                                        onSubmit={(e) => handleEditSubmit(e, deck.id)}
                                        className="form-row"
                                        style={{ marginBottom: 0 }}
                                    >
                                        <input
                                            type="text"
                                            className="input"
                                            value={editingName}
                                            onChange={(e) => {
                                                setEditingName(e.target.value);
                                                if (editError) setEditError(null);
                                            }}
                                            aria-label="Edit deck name"
                                        />
                                        <button type="submit" className="btn btn-primary">
                                            Save
                                        </button>
                                        <button
                                            type="button"
                                            className="btn"
                                            onClick={cancelEditing}
                                        >
                                            Cancel
                                        </button>
                                        {editError && (
                                            <p role="alert" className="error-text">
                                                {editError}
                                            </p>
                                        )}
                                    </form>
                                ) : (
                                    <div>
                                        <h2 className="card-title">{deck.name}</h2>
                                        <div className="card-meta">
                                            <span className="badge">
                                                Total: {stats.total}
                                            </span>
                                            <span
                                                className={
                                                    stats.due > 0
                                                        ? 'badge badge-due'
                                                        : 'badge'
                                                }
                                            >
                                                Due: {stats.due}
                                            </span>
                                        </div>
                                        <div className="actions">
                                            <Link
                                                to={`/decks/${deck.id}`}
                                                className="btn btn-secondary"
                                            >
                                                View Cards
                                            </Link>
                                            <Link
                                                to={`/study/${deck.id}`}
                                                className="btn btn-primary"
                                            >
                                                Study
                                            </Link>
                                            <Link
                                                to={`/quiz/${deck.id}`}
                                                className="btn"
                                            >
                                                Written Quiz
                                            </Link>
                                            <button
                                                type="button"
                                                className="btn"
                                                onClick={() => startEditing(deck)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => handleDeleteClick(deck)}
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
