import { useParams } from 'react-router-dom';

export function DeckDetailPage() {
  const { deckId } = useParams<{ deckId: string }>();

  return (
    <main>
      <h1>Deck Flashcards</h1>
      <p>Deck ID: {deckId ?? 'Unknown'}</p>
    </main>
  );
}