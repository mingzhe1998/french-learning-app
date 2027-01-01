# French Learning App — Interactive SPA (Vue 3 + TypeScript)

> Personal front-end engineering project built with **Vue 3**, **TypeScript**, **Vite**, **Pinia**, and **IndexedDB (Dexie)** for structured French language learning, spaced repetition (SRS), and interactive listening/grammar exercises.

---

## Key Features / Fonctionnalités principales

- **Structured Curriculum**: Multi-level curriculum navigation (`Home`, `Level`, `Unit`, `Grammar`, `Vocabulary`, `Reading`, `Flashcards`, `Review`, `Progress`).
- **Spaced Repetition System (SRS)**: Custom review scheduling engine (`src/utils/srs.ts`) tested with Vitest (`tests/srs.spec.ts`).
- **Interactive Exercise Engine**: Modular registry (`src/components/exercise/registry.ts`) supporting multiple exercise types:
  - Multiple Choice (`MCQExercise`), True/False (`TrueFalseExercise`), Fill-in-the-Blank (`FillBlankExercise`), Matching (`MatchingExercise`), Word Ordering (`OrderingExercise`), Typing (`TypingExercise`), Dictation (`DictationExercise`), and Listening Comprehension (`ListeningComprehensionExercise`).
- **Audio & TTS Playback**: Integrated audio bar powered by Howler.js (`src/stores/audio.ts`) and browser TTS composable (`src/composables/useTts.ts`).
- **Offline-First Local Persistence**: Client-side IndexedDB storage via **Dexie** and runtime schema validation with **Zod** (`src/types/schemas.ts`).
- **Automated Testing & CI**: Unit tests with **Vitest** (`exerciseEngine.spec.ts`, `srs.spec.ts`) and strict TypeScript type-checking (`vue-tsc`), automated via GitHub Actions.

---

## Tech Stack

| Category | Technologies |
|---|---|
| Framework & Language | Vue 3 (`<script setup>`), TypeScript |
| Build & Tooling | Vite, `vue-tsc` |
| State & Routing | Pinia, Vue Router |
| UI & Audio | Element Plus, Howler.js, markdown-it |
| Persistence & Validation | Dexie (IndexedDB), Zod |
| Testing & CI | Vitest, GitHub Actions |

---

## Project Structure

```text
french-learning-app/
├── src/
│   ├── components/
│   │   ├── exercise/        # Modular exercise components & registry
│   │   ├── grammar/         # Conjugation tables & grammar blocks
│   │   ├── reading/         # Interactive reading texts
│   │   ├── layout/          # Header, navigation & audio player bar
│   │   └── common/          # Shared UI components
│   ├── composables/         # Dictation, TTS, progress, file upload & text processing
│   ├── stores/              # Pinia stores (audio, progress, session, userLibrary)
│   ├── types/               # TypeScript interfaces & Zod schemas
│   ├── utils/               # Exercise engine & SRS scheduling algorithm
│   ├── data/                # Structured lesson/vocab/grammar JSON datasets
│   └── views/               # Page-level views
├── tests/
│   ├── exerciseEngine.spec.ts
│   └── srs.spec.ts
├── .github/workflows/ci.yml
└── package.json
```

---

## Quick Start / Lancer le projet

```bash
npm install
npm run dev
```

### Run Tests & Production Build

```bash
npm test
npm run build
```

---

## License

MIT License
