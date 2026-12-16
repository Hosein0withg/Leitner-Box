import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DecksPage } from './pages/DecksPage';
import { DeckDetailPage } from './pages/DeckDetailPage';
import { StudySessionPage } from './pages/StudySessionPage';
import { AllCardsPage } from './pages/AllCardsPage';
import { SettingsPage } from './pages/SettingsPage';
import { createClozeCards, syncClozeGroupCards } from './logic/clozeLogic';
import { createDeck, createFlashcard } from './logic/deckLogic';
import { reviewCard } from './logic/leitnerLogic';
import { createStudySession } from './logic/studyLogic';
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

    const handleAddClozeCards = (deckId: string, template: string): string | null => {
        const result = createClozeCards(deckId, template);
        if (!result.ok) {
            return result.error;
        }
        setCards((prev) => [...prev, ...result.cards]);
        return null;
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

    const handleEditClozeGroup = (
        deckId: string,
        groupId: string,
        newTemplate: string
    ): string | null => {
        const existingGroupCards = cards.filter((card) => card.clozeGroupId === groupId);
        const result = syncClozeGroupCards(
            existingGroupCards,
            deckId,
            groupId,
            newTemplate
        );
        if (!result.ok) {
            return result.error;
        }

        setCards((prev) => {
            const firstIndex = prev.findIndex((card) => card.clozeGroupId === groupId);
            const remaining = prev.filter((card) => card.clozeGroupId !== groupId);
            if (firstIndex === -1) {
                return [...remaining, ...result.updatedCards];
            }
            const next = [...remaining];
            next.splice(firstIndex, 0, ...result.updatedCards);
            return next;
        });

        if (result.removedCardIds.length > 0) {
            const removedSet = new Set(result.removedCardIds);
            setActiveSession((prev) => {
                if (!prev) {
                    return null;
                }
                const nextCardIds = prev.cardIds.filter((id) => !removedSet.has(id));
                if (nextCardIds.length === 0 || prev.currentIndex >= nextCardIds.length) {
                    return null;
                }
                return { ...prev, cardIds: nextCardIds };
            });
        }

        return null;
    };

    const handleDeleteCard = (cardId: string) => {
        setCards((prev) => prev.filter((card) => card.id !== cardId));
        setActiveSession((prev) => {
            if (!prev || !prev.cardIds.includes(cardId)) {
                return prev;
            }
            const nextCardIds = prev.cardIds.filter((id) => id !== cardId);
            if (nextCardIds.length === 0 || prev.currentIndex >= nextCardIds.length) {
                return null;
            }
            return {
                ...prev,
                cardIds: nextCardIds,
            };
        });
    };

    const handleStartSession = (
        deckId: string,
        dueCards: Flashcard[],
        isTimed: boolean
    ) => {
        if (dueCards.length === 0) {
            return;
        }
        setActiveSession(createStudySession(deckId, dueCards, isTimed));
    };

    const handleAnswerCard = (
        cardId: string,
        isCorrect: boolean,
        isTimedOut: boolean = false
    ): StudySession | null => {
        if (!activeSession) {
            return null;
        }

        if (activeSession.cardIds[activeSession.currentIndex] !== cardId) {
            return activeSession;
        }

        const targetCard = cards.find((card) => card.id === cardId);
        if (!targetCard) {
            return activeSession;
        }

        const { updatedCard, boxChanged } = reviewCard(targetCard, isCorrect, settings);
        setCards((prev) =>
            prev.map((card) => (card.id === cardId ? updatedCard : card))
        );

        const nextIndex = activeSession.currentIndex + 1;
        const updatedSession: StudySession = {
            ...activeSession,
            currentIndex: nextIndex,
            correctCount: activeSession.correctCount + (isCorrect ? 1 : 0),
            wrongCount: activeSession.wrongCount + (isCorrect ? 0 : 1),
            timedOutCount: activeSession.timedOutCount + (isTimedOut ? 1 : 0),
            boxChangedCount: activeSession.boxChangedCount + (boxChanged ? 1 : 0),
        };

        if (nextIndex >= updatedSession.cardIds.length) {
            setActiveSession(null);
            return null;
        }

        setActiveSession(updatedSession);
        return updatedSession;
    };

    const handleEndSession = () => {
        setActiveSession(null);
    };

    const handleImportData = (importedDecks: Deck[], importedCards: Flashcard[]) => {
        setDecks(importedDecks);
        setCards(importedCards);
        setActiveSession(null);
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
                                onAddClozeCards={handleAddClozeCards}
                                onEditCard={handleEditCard}
                                onEditClozeGroup={handleEditClozeGroup}
                                onDeleteCard={handleDeleteCard}
                            />
                        }
                    />
                    <Route
                        path="/study/:deckId"
                        element={
                            <StudySessionPage
                                decks={decks}
                                cards={cards}
                                activeSession={activeSession}
                                onStartSession={handleStartSession}
                                onAnswerCard={handleAnswerCard}
                                onEndSession={handleEndSession}
                            />
                        }
                    />
                    <Route
                        path="/cards"
                        element={<AllCardsPage decks={decks} cards={cards} />}
                    />
                    <Route
                        path="/settings"
                        element={
                            <SettingsPage
                                settings={settings}
                                decks={decks}
                                cards={cards}
                                onUpdateSettings={setSettings}
                                onImportData={handleImportData}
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
