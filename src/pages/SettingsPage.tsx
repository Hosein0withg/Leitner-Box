import { useRef, useState, type ChangeEvent } from 'react';
import { BOX_INTERVALS } from '../logic/leitnerLogic';
import { parseImportData, serializeExportData } from '../storage/jsonTransfer';
import type { AppSettings, BoxNumber, Deck, Flashcard } from '../types/models';

interface SettingsPageProps {
    settings: AppSettings;
    decks: Deck[];
    cards: Flashcard[];
    onUpdateSettings: (nextSettings: AppSettings) => void;
    onImportData: (decks: Deck[], cards: Flashcard[]) => void;
}

const BOX_NUMBERS: BoxNumber[] = [1, 2, 3, 4, 5];

export function SettingsPage({
    settings,
    decks,
    cards,
    onUpdateSettings,
    onImportData,
}: SettingsPageProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [importError, setImportError] = useState<string | null>(null);
    const [importSuccess, setImportSuccess] = useState<string | null>(null);

    const unitLabel = settings.useMinutesForIntervals ? 'minutes' : 'days';

    const handleToggleTestMode = (checked: boolean) => {
        onUpdateSettings({
            ...settings,
            useMinutesForIntervals: checked,
        });
    };

    const handleExport = () => {
        const json = serializeExportData(decks, cards);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'leitner-box-backup.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }

        setImportError(null);
        setImportSuccess(null);

        try {
            const text = await file.text();
            const result = parseImportData(text);
            if (!result.ok) {
                setImportError(result.error);
                return;
            }
            onImportData(result.decks, result.cards);
            setImportSuccess(
                `Imported ${result.decks.length} decks and ${result.cards.length} flashcards.`
            );
        } catch {
            setImportError('Failed to read the selected file.');
        }
    };

    return (
        <main>
            <h1 className="page-title">Settings</h1>

            <section className="card" style={{ marginBottom: '1.5rem' }}>
                <h2 className="card-title">Review Schedule</h2>
                <label
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        marginBottom: '1rem',
                    }}
                >
                    <input
                        type="checkbox"
                        checked={settings.useMinutesForIntervals}
                        onChange={(e) => handleToggleTestMode(e.target.checked)}
                    />
                    <span>
                        Test mode: calculate review intervals in minutes instead of days
                    </span>
                </label>

                <div className="card-meta" style={{ marginBottom: 0 }}>
                    {BOX_NUMBERS.map((box) => (
                        <span key={box} className="badge">
                            Box {box}: {BOX_INTERVALS[box]}{' '}
                            {BOX_INTERVALS[box] === 1
                                ? unitLabel.slice(0, -1)
                                : unitLabel}
                        </span>
                    ))}
                </div>
            </section>

            <section className="card">
                <h2 className="card-title">Import &amp; Export (JSON)</h2>
                <p style={{ marginTop: 0, color: 'var(--color-text-muted)' }}>
                    Export your decks and flashcards to a JSON file, or restore them from
                    a valid backup.
                </p>

                <div className="actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleExport}
                    >
                        Export JSON
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Import JSON
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />
                </div>

                {importError && (
                    <p role="alert" className="error-text" style={{ marginTop: '0.75rem' }}>
                        {importError}
                    </p>
                )}
                {importSuccess && (
                    <p
                        role="status"
                        className="success-text"
                        style={{ marginTop: '0.75rem' }}
                    >
                        {importSuccess}
                    </p>
                )}
            </section>
        </main>
    );
}