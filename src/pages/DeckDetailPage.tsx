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
        <h1>Deck not found</h1>
        <Link to="/">Back to Decks</Link>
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
      <p>
        <Link to="/">Back to Decks</Link>
      </p>
      <h1>{deck.name}</h1>

      <form
        onSubmit={handleCreateSubmit}
        style={{ display: 'grid', gap: '0.5rem', maxWidth: '420px', marginBottom: '1.5rem' }}
      >
        <input
          type="text"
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
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            if (createError) setCreateError(null);
          }}
          placeholder="Answer"
          aria-label="Answer"
        />
        <button type="submit">Add Flashcard</button>
        {createError && <p role="alert" style={{ color: 'crimson' }}>{createError}</p>}
      </form>

      {deckCards.length === 0 ? (
        <p>No flashcards in this deck yet.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.75rem' }}>
          {deckCards.map((card) => {
            const isEditing = editingId === card.id;
            const due = isCardDue(card);

            return (
              <li
                key={card.id}
                style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '6px' }}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleEditSubmit(e, card.id)}
                    style={{ display: 'grid', gap: '0.5rem', maxWidth: '420px' }}
                  >
                    <input
                      type="text"
                      value={editQuestion}
                      onChange={(e) => {
                        setEditQuestion(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      aria-label="Edit question"
                    />
                    <input
                      type="text"
                      value={editAnswer}
                      onChange={(e) => {
                        setEditAnswer(e.target.value);
                        if (editError) setEditError(null);
                      }}
                      aria-label="Edit answer"
                    />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="submit">Save</button>
                      <button type="button" onClick={cancelEditing}>
                        Cancel
                      </button>
                    </div>
                    {editError && <p role="alert" style={{ color: 'crimson' }}>{editError}</p>}
                  </form>
                ) : (
                  <div>
                    <p style={{ margin: '0 0 0.25rem 0' }}>
                      <strong>Q:</strong> {card.question}
                    </p>
                    <p style={{ margin: '0 0 0.5rem 0' }}>
                      <strong>A:</strong> {card.answer}
                    </p>
                    <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem' }}>
                      Box {card.box} | {due ? 'Due now' : 'Scheduled'}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" onClick={() => startEditing(card)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteClick(card)}>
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
