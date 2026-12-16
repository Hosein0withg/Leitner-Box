import { BOX_INTERVALS } from '../logic/leitnerLogic';
import type { AppSettings, BoxNumber } from '../types/models';

interface SettingsPageProps {
    settings: AppSettings;
    onUpdateSettings: (nextSettings: AppSettings) => void;
}

const BOX_NUMBERS: BoxNumber[] = [1, 2, 3, 4, 5];

export function SettingsPage({ settings, onUpdateSettings }: SettingsPageProps) {
    const unitLabel = settings.useMinutesForIntervals ? 'minutes' : 'days';

    const handleToggleTestMode = (checked: boolean) => {
        onUpdateSettings({
            ...settings,
            useMinutesForIntervals: checked,
        });
    };

    return (
        <main>
            <h1 className="page-title">Settings</h1>

            <section className="card">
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
        </main>
    );
}
