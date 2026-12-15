import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getDeckStats, validateDeckName } from "../logic/deckLogic";
import type { Deck, Flashcard } from "../types/models";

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
    const [newName, setNewName] = useState("");
    const [createError, setCreateError] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState("");
    const [editError, setEditError] = useState<string | null>(null);

    const handleCreateSubmit = (event: FormEvent) => {
        event.preventDefault();
        const error = validateDeckName(newName, decks);
        if (error) {
            setCreateError(error);
            return;
        }
        onAddDeck(newName);
        setNewName("");
        setCreateError(null);
    };

    const startEditing = (deck: Deck) => {
        setEditingId(deck.id);
        setEditingName(deck.name);
        setEditError(null);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditingName("");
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
            `Delete "${deck.name}"? All flashcards and any unfinished study session in this deck will also be deleted.`,
        );
        if (confirmed) {
            onDeleteDeck(deck.id);
        }
    };

    return (
        <main>
            <h1>Decks</h1>

            <form
                onSubmit={handleCreateSubmit}
                style={{ marginBottom: "1.5rem" }}
            >
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => {
                        setNewName(e.target.value);
                        if (createError) setCreateError(null);
                    }}
                    placeholder="New deck name"
                    aria-label="New deck name"
                />
                <button type="submit">Add Deck</button>
                {createError && (
                    <p role="alert" style={{ color: "crimson" }}>
                        {createError}
                    </p>
                )}
            </form>

            {decks.length === 0 ? (
                <p>No decks yet. Create your first deck above.</p>
            ) : (
                <ul
                    style={{
                        listStyle: "none",
                        padding: 0,
                        display: "grid",
                        gap: "0.75rem",
                    }}
                >
                    {decks.map((deck) => {
                        const stats = getDeckStats(deck.id, cards);
                        const isEditing = editingId === deck.id;

                        return (
                            <li
                                key={deck.id}
                                style={{
                                    border: "1px solid #ddd",
                                    padding: "1rem",
                                    borderRadius: "6px",
                                }}
                            >
                                {isEditing ? (
                                    <form
                                        onSubmit={(e) =>
                                            handleEditSubmit(e, deck.id)
                                        }
                                    >
                                        <input
                                            type="text"
                                            value={editingName}
                                            onChange={(e) => {
                                                setEditingName(e.target.value);
                                                if (editError)
                                                    setEditError(null);
                                            }}
                                            aria-label="Edit deck name"
                                        />
                                        <button type="submit">Save</button>
                                        <button
                                            type="button"
                                            onClick={cancelEditing}
                                        >
                                            Cancel
                                        </button>
                                        {editError && (
                                            <p
                                                role="alert"
                                                style={{ color: "crimson" }}
                                            >
                                                {editError}
                                            </p>
                                        )}
                                    </form>
                                ) : (
                                    <div>
                                        <h2 style={{ margin: "0 0 0.5rem 0" }}>
                                            {deck.name}
                                        </h2>
                                        <p style={{ margin: "0 0 0.75rem 0" }}>
                                            Total cards: {stats.total} | Due for
                                            review: {stats.due}
                                        </p>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "0.5rem",
                                            }}
                                        >
                                            <Link to={`/decks/${deck.id}`}>
                                                View Cards
                                            </Link>
                                            <Link to={`/study/${deck.id}`}>
                                                Study
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    startEditing(deck)
                                                }
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteClick(deck)
                                                }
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
