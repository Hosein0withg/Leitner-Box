import { useState } from 'react';
import { Link } from 'react-router-dom';
import { filterCards, type ReviewStatusFilter } from '../logic/cardFilterLogic';
import { isCardDue } from '../logic/deckLogic';
import type { Deck, Flashcard } from '../types/models';

interface AllCardsPageProps {
    decks: Deck[];
    cards: Flashcard[];
}

const FILTER_OPTIONS: { value: ReviewStatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'due', label: 'Due' },
    { value: 'not-due', label: 'Not Due' },
];

export function AllCardsPage({ decks, cards }: AllCardsPageProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>('all');

    const deckNameById = new Map(decks.map((deck) => [deck.id, deck.name]));
    const filteredCards = filterCards(cards, searchQuery, statusFilter);

    return (
        <main>
            <h1 className="page-title">All Cards</h1>

            <div className="form-row">
                <input
                    type="search"
                    className="input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by question or answer..."
                    aria-label="Search flashcards"
                />
                <div className="actions">
                    {FILTER_OPTIONS.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            className={
                                statusFilter === option.value
                                    ? 'btn btn-primary'
                                    : 'btn'
                            }
                            onClick={() => setStatusFilter(option.value)}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card-meta" style={{ marginBottom: '1rem' }}>
                <span className="badge">
                    Showing {filteredCards.length} of {cards.length} cards
                </span>
            </div>

            {cards.length === 0 ? (
                <div className="empty-state">
                    No flashcards exist yet. Create a deck and add cards first.
                </div>
            ) : filteredCards.length === 0 ? (
                <div className="empty-state">
                    No flashcards match your current search and filter.
                </div>
            ) : (
                <ul className="card-list">
                    {filteredCards.map((card) => {
                        const due = isCardDue(card);
                        const deckName = deckNameById.get(card.deckId) ?? 'Unknown Deck';

                        return (
                            <li key={card.id} className="card">
                                <p style={{ margin: '0 0 0.25rem 0' }}>
                                    <strong>Q:</strong> {card.question}
                                </p>
                                <p style={{ margin: '0 0 0.75rem 0' }}>
                                    <strong>A:</strong> {card.answer}
                                </p>
                                <div className="card-meta">
                                    <span className="badge">{deckName}</span>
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
                                    <Link
                                        to={`/decks/${card.deckId}`}
                                        className="btn btn-secondary"
                                    >
                                        Open Deck
                                    </Link>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </main>
    );
}
