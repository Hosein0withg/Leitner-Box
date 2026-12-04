import { useParams } from 'react-router-dom';

export function StudySessionPage() {
  const { deckId } = useParams<{ deckId: string }>();

  return (
    <main>
      <h1>Study Session</h1>
      <p>Studying deck: {deckId ?? 'All'}</p>
    </main>
  );
}