# Leitner Box

A lightweight, browser-based flashcard app built with React, TypeScript, and Vite. Organize decks and flashcards, study with spaced repetition (5 Leitner boxes), and track progress locally — with zero backend dependencies.

## Features

- **Decks & Flashcards** — Create, rename, and delete decks; add, edit, and delete standard flashcards with form validation
- **Cloze Cards** — `[[blank]]` syntax generating separate cards per blank, with non-destructive group editing that preserves existing boxes and review times
- **Leitner Scheduling** — 5-box progression (1, 2, 4, 8, and 16 intervals) with a minute-based demo mode toggle in settings
- **Study Sessions** — Persistent active sessions across reloads, plus a 15-second timed mode with `visibilitychange` awareness, 5s warning state, and duplicate-submit protection
- **Undo / Redo** — In-memory history stack for normal (non-timed) sessions that restores card state and session stats; cleared on reload or session end
- **Written Quiz** — Independent practice mode with trimmed comparison and a mistake summary that leaves Leitner boxes untouched
- **Search & Filter** — Combined case-insensitive search and due/scheduled status filtering across all cards
- **Import / Export** — JSON export and schema-validated import with duplicate checks and corrupt-data resilience
- **Theming & Layout** — CSS-variable dark styling, responsive layout, empty/error states, and `prefers-reduced-motion` support

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI | React |
| Language | TypeScript (strict, no `any` or `@ts-ignore`) |
| Build Tool | Vite |
| Routing | React Router |
| Styling | CSS variables & utility classes |
| Persistence | `localStorage` with runtime schema guards |
| Linting | ESLint (`react-hooks`, `typescript-eslint`) |

## Architecture & How It Works

1. **Logic separated from UI** — Pure scheduling, validation, filtering, Cloze parsing, quiz grading, and Undo/Redo helpers live in `src/logic/`, isolated from `src/pages/` and `src/components/`.
2. **Shared runtime validators** — Type guards in `src/storage/validators.ts` power both `localStorage` rehydration (`src/storage/localStorage.ts`) and JSON imports (`src/storage/jsonTransfer.ts`), falling back safely on malformed data.
3. **Centralized state in `App.tsx`** — Holds `decks`, `cards`, `activeSession`, `settings`, and in-memory `sessionHistory`, syncing persistent state to `localStorage` via `useEffect`.
4. **Leitner transitions** — `reviewCard` in `src/logic/leitnerLogic.ts` computes the next box (`1`–`5`) and `nextReviewAt` timestamp without mutating input cards.
5. **Session helpers** — `applyAnswerToSession` and `removeCardsFromSession` in `src/logic/studyLogic.ts` keep session counters and deleted-card cleanup out of components.
6. **Timed & normal sessions** — `StudySessionPage.tsx` drives card timers off a `deadline` timestamp with `useRef` submit guards, while exposing `Undo`/`Redo` only for non-timed sessions.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- `pnpm` (or `npm` / `yarn`)

### Installation

```bash
# Clone the repository
git clone [https://github.com/Hosein0withg/Leitner-Box.git](https://github.com/Hosein0withg/Leitner-Box.git)
cd Leitner-Box

# Install dependencies
pnpm install
```

### Running the App

```bash
pnpm dev
```