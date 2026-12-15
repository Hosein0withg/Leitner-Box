import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DecksPage } from './pages/DecksPage';
import { DeckDetailPage } from './pages/DeckDetailPage';
import { StudySessionPage } from './pages/StudySessionPage';
import { AllCardsPage } from './pages/AllCardsPage';
import { SettingsPage } from './pages/SettingsPage';
import { createDeck, createFlashcard } from './logic/deckLogic';
import { loadAppState, saveAppState } from './storage/localStorage';
import type { AppSettings, Deck, Flashcard, StudySession } from './types/models';

export function App() {
    const [initialState] = useState(() => loadAppState());
    const [decks, setDecks] = useState<Deck[]>(initialState.decks);
    const [cards, setCards] = useState<Flashcard[]>(initialState.cards);
    const [activeSession, setActiveSession] = useState<StudySession | null>(
        initialState.activeSession
    );
    const [settings, setSettings] = useState<AppSettings>(initialState.settings);

    useEffect(() => {
        saveAppState({
            decks,
            cards,
            activeSession,
            settings,
        });
    }, [decks, cards, activeSession, settings]);

    const handleAddDeck = (name: string) => {
        setDecks((prev) => [...prev, createDeck(name)]);
    };

    const handleEditDeck = (deckId: string, newName: string) => {
        const trimmed = newName.trim();
        setDecks((prev) =>
            prev.map((deck) => (deck.id === deckId ? { ...deck, name: trimmed } : deck))
        );
    };

    const handleDeleteDeck = (deckId: string) => {
        setDecks((prev) => prev.filter((deck) => deck.id !== deckId));
        setCards((prev) => prev.filter((card) => card.deckId !== deckId));
        if (activeSession?.deckId === deckId) {
            setActiveSession(null);
        }
    };

    const handleAddCard = (deckId: string, question: string, answer: string) => {
        setCards((prev) => [...prev, createFlashcard(deckId, question, answer)]);
    };

    const handleEditCard = (cardId: string, question: string, answer: string) => {
        setCards((prev) =>
            prev.map((card) =>
                card.id === cardId
                    ? { ...card, question: question.trim(), answer: answer.trim() }
                    : card
            )
        );
    };

    const handleDeleteCard = (cardId: string) => {
        setCards((prev) => prev.filter((card) => card.id !== cardId));
    };

    return (
        <BrowserRouter>
            <Navbar />
            <div className="container">
                <Routes>
                    <Route
                        path="/"
                        element={
                            <DecksPage
                                decks={decks}
                                cards={cards}
                                onAddDeck={handleAddDeck}
                                onEditDeck={handleEditDeck}
                                onDeleteDeck={handleDeleteDeck}
                            />
                        }
                    />
                    <Route
                        path="/decks/:deckId"
                        element={
                            <DeckDetailPage
                                decks={decks}
                                cards={cards}
                                onAddCard={handleAddCard}
                                onEditCard={handleEditCard}
                                onDeleteCard={handleDeleteCard}
                            />
                        }
                    />
                    <Route path="/study/:deckId" element={<StudySessionPage />} />
                    <Route path="/cards" element={<AllCardsPage />} />
                    <Route
                        path="/settings"
                        element={
                            <SettingsPage
                                settings={settings}
                                onUpdateSettings={setSettings}
                            />
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;
