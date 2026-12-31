<p align="center">
  <img src="logo.svg" width="140" alt="AngreziKeys logo">
</p>

<h1 align="center">AngreziKeys</h1>

<p align="center">
  <strong>English First, IELTS Next.</strong><br>
  Learn English from A0 to C2 and prepare for IELTS with <strong>700,000 words</strong>, Hindi/Hinglish meanings, typing muscle memory, dictation, spaced repetition, and 70 Hinglish course lessons.
</p>

## What's New (GPLv3 Qwerty Learner UI Port)

The desktop, web, and mobile UI now uses the exact **React 18 + TypeScript + Vite + Tailwind CSS v4 + Radix UI** interface and local engine ported from [`RealKai42/qwerty-learner`](https://github.com/RealKai42/qwerty-learner) (GNU GPLv3), adapted for Hindi/Hinglish learners:

- **Exact Qwerty Learner UI & UX:** Typing panel, desktop `FingerKeyboard` / `LetterKeyboard`, mobile touch `Keyboard`, no-flash atomic dark mode, sliding tab/segment indicators, Radix dialogs/menus/switches/sliders, Tabler/Heroicons (`unplugin-icons`), wrong-word shake, result ring animations, and celebration confetti.
- **Local-only Engine (Zero Server Backend):** Progress, Error Book, Word Book, Known Words, Learned Words, Memorize (`ts-fsrs` spaced repetition), Daily 5, Analysis, and backups run 100% locally in **IndexedDB (`dexie`)**.
- **700,000-Word Lazy Dataset:** All 362 `data/angrezikeys-ielts-part*.json` files (`hindi.devanagari`, `hindi.hinglish`, `english`, `pos`, `example`) stay intact and load lazily on demand.
- **70 Hinglish Course Lessons (`/lessons`):** Structured A0–IELTS grammar, formulas, examples, vocabulary, and exercises from `data/course-lessons.json`.
- **English & Hinglish (`hi-Latn`) Only:** Zero Chinese UI, zero Chinese audio APIs (uses offline-safe OS **Web Speech API**), zero analytics/telemetry (no Mixpanel, Google Analytics, or Vercel Analytics), and zero payment/QR popups.

## Development & Build Commands

```bash
npm install
npm run dev              # Vite dev server (serves root data/ lazily)
npm run type-check       # TypeScript check
npm run test:unit        # IELTS dictionary adapter & locale parity tests
node tests/perf.test.mjs # Index & search benchmark on available parts
npm run build:web        # Production web bundle -> dist-web/
npm run build:web:vercel # Web bundle + copy data/ into dist-web/data/
npm run dist:win         # Build Windows NSIS Setup & Portable .exe -> dist/
npm run android:sync     # Build web bundle & prepare Capacitor Android www/
```

## License & Attribution

Distributed under the **GNU General Public License v3.0 (GPLv3)** — see [`LICENSE`](LICENSE) and [`NOTICE.md`](NOTICE.md).

- UI, keyboard components, Tailwind v4 design system, animations, Jotai store, Dexie database layer, and `ts-fsrs` engine are ported from **[RealKai42/qwerty-learner](https://github.com/RealKai42/qwerty-learner)** (GPLv3).
- The 700,000-word Hindi/Hinglish/English IELTS dataset, 70-lesson Hinglish course, Electron Windows installer, and Capacitor Android packaging are from **AngreziKeys-IELTS** by **Tuppers / saq2003**.
