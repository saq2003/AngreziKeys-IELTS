# Design Spec: Port `RealKai42/qwerty-learner` UI & Engine into `AngreziKeys-IELTS`

**Date:** 2026-12-31
**Status:** Approved (Option A — GPLv3 Exact Code Port)
**Target repo:** `saq2003/AngreziKeys-IELTS` (local branch `feat/qwerty-learner-ui` — **do NOT open a Pull Request or push to `main`**)
**Upstream source:** `RealKai42/qwerty-learner` (`master`, GNU GPLv3)

---

## Intent & Why

`AngreziKeys-IELTS` already contains a strong English-first, IELTS-next dataset (700,000 words across 362 JSON parts with Devanagari Hindi, Hinglish, English definitions, IPA, POS, and example sentences) plus 70 structured A0–IELTS lessons (`data/course-lessons.json`), Electron Windows packaging, Capacitor Android packaging, and Vercel deployment. Its current UI is vanilla HTML/CSS/JS.

The user wants the **exact** `RealKai42/qwerty-learner` experience — React 18, TypeScript, Vite, Tailwind CSS v4, Radix UI, Tabler/Heroicons (`unplugin-icons`), desktop/mobile virtual keyboards, atomic dark mode, animations, and local IndexedDB (`dexie`) + `ts-fsrs` spaced-repetition engine — inside `saq2003/AngreziKeys-IELTS`, adapted strictly for English + Hinglish learners on Windows, Android, and Web, with zero Chinese UI/services and zero telemetry.

## Goals

1. **Exact UI/UX parity:** Port `RealKai42/qwerty-learner`'s React + Tailwind CSS v4 + Radix UI + `unplugin-icons` + desktop `FingerKeyboard`/`LetterKeyboard` + mobile touch `Keyboard` + no-flash atomic dark mode + animations (`tw-animate-css`, `motion.ts`, `useIndicator`, `magicui.css`, `NumberTicker`, `RemarkRing`, shake keyframes, confetti).
2. **Exact local backend parity:** Port Jotai state atoms, Dexie (`RecordDB`) IndexedDB storage, `ts-fsrs` spaced repetition, Error Book, Word Book, Known Words, Learned Words, Memorize, Daily Words, Analysis, Year Review, Sentence, Articles, OwnDict, ImportDict, and Howler key/hint sound effects (`public/sounds/key-sound/`, `beep.wav`, `correct.wav`).
3. **Preserve 700,000-word IELTS dataset untouched:** Keep all 362 `data/angrezikeys-ielts-part*.json` files, `data/dictionary-manifest.json`, `data/course-lessons.json`, and `course/*.md` intact. Load parts **lazily** on demand via `fetch()` — never bundle them in JS or fetch all 362 parts at startup.
4. **English + Hinglish (`hi-Latn`) only:** Remove Chinese UI (`src/locales/zh/`), Chinese dictionaries, Chinese docs/banners, Youdao audio API, Mixpanel telemetry, Vercel Analytics, Google Analytics, WeChat/Alipay/Xiaohongshu donation assets and friend links.
5. **Offline-safe pronunciation:** Keep `usePronunciationSound`'s hook contract while using the browser/OS **Web Speech API** (`en-US` / `en-GB` voices) instead of Youdao.
6. **Multi-target builds stay intact:** Electron Windows (NSIS + Portable `.exe` + silent auto-updater), Capacitor Android (`www/`), and Vercel web hosting all build from the Vite bundle (`dist-web/`) without colliding with `electron-builder`'s `dist/`.
7. **GPLv3 compliance:** Replace `LICENSE` (MIT) with GNU GPLv3 matching `RealKai42/qwerty-learner`, and credit RealKai42 in `LICENSE` notice / `README.md` / `NOTICE.md`.

## Non-Goals & Anti-Goals

- **No remote server backend:** `qwerty-learner` has no server backend; everything remains 100% local/offline.
- **No modifications to `saq2003/AngreziKeys`:** Only `saq2003/AngreziKeys-IELTS` is touched.
- **No edits or deletions to `data/angrezikeys-ielts-part*.json`:** All 362 dictionary JSON files remain byte-for-byte unchanged.
- **No Pull Request / no direct push to `main`:** Keep all work committed on local branch `feat/qwerty-learner-ui` (do not run `gh pr create` or push unless explicitly requested later).
- **No duplicate 400 MB JSON copy in repo:** Dev server serves root `data/`; Electron serves `APP_ROOT/data` on `/data/*`; Android preparation copies `data/` into `www/data/`; Vercel serves `data/` from build output copy step only at deploy time.

## Constraints

- **License:** GNU GPLv3 (replacing MIT).
- **Word schema (`data/angrezikeys-ielts-part*.json`):** Every word has `{ name, trans, usphone, ukphone, english, hindi: { devanagari, hinglish }, pos, example }`.
- **Zero Chinese characters** anywhere in shipped UI locales, source strings, or dictionary outputs (mirrors `tests/smoke.test.mjs`).
- **Node environment:** Repo CI uses Node 20; local machine has Node v26.13.1 / npm 11.20.0.
- **Routing across protocols:** Use `HashRouter` when `window.location.protocol` is `app:`, `file:`, or `capacitor:` (Electron / Android), and `BrowserRouter` on HTTP(S) (Vercel / dev).
- **Dark mode initialization:** Pre-paint inline script in `index.html` must read `localStorage.getItem('isOpenDarkModeAtom')` before React mounts, matching `applyTheme()` and `isOpenDarkModeAtom` to eliminate flash of wrong theme.

## Approaches Considered

| Approach | Trade-offs | Decision |
| --- | --- | --- |
| **A — Exact GPLv3 Code Port** | 100% exact `qwerty-learner` UI/components/Dexie/FSRS/keyboards; fastest & lowest bug risk; switches `LICENSE` from MIT → GPLv3 with RealKai42 attribution | **Selected by user** |
| **B — Clean-Room MIT Rebuild** | Preserves MIT license for potential future closed-source/commercial use, but slower and requires rebuilding/re-tuning complex UI/keyboard/FSRS edge cases from scratch | Rejected |
| **C — Vanilla CSS Restyle** | Keeps zero build step and MIT license, but cannot match React/Radix/Dexie/`ts-fsrs` parity | Rejected |

## Builder Calls (Documented Decisions)

- **Vite `outDir`:** `dist-web/` so `electron-builder`'s `dist/` output directory stays untouched.
- **Default dictionary & chapter:** `angrezikeys-ielts-part1` (`chapter: 0`), populated straight from `data/dictionary-manifest.json` (362 lazy-loaded parts mapped dynamically to `DictionaryResource` entries, grouped into clean shelves of 50 parts / CEFR-friendly bands). No hardcoded Chinese `firstChapter` fallback.
- **Course Lessons view:** Add a dedicated `/lessons` route (using `qwerty-learner`'s `PageShell` / `ColumnPagesRoute` + Radix `Disclosure`/`Card` styling) powered by `data/course-lessons.json` (70 A0–IELTS Hinglish lessons) so existing course content is preserved cleanly inside the new UI.
- **Telemetry & Donations:** Replace `src/utils/mixpanel.ts` with zero-network no-op exports (keeping hook/function signatures intact so upstream component diffs stay minimal), strip `@vercel/analytics` and `gtag`, and hide Chinese donation QR / WeChat / Alipay modals and links.
- **Sound assets:** Copy only the tiny 0.12 MB `public/sounds/key-sound/`, `beep.wav`, and `correct.wav` from `qwerty-learner`. Word pronunciation uses Web Speech API (`en-US` / `en-GB`).
- **Hinglish locale (`hi-Latn`):** Create `src/locales/hi-Latn/translation.json` with identical key structure to `src/locales/en/translation.json` (enforced via TypeScript type check `Record<InterfaceLanguage, typeof en>`). Default UI language is `en`, switchable to `hi-Latn` (Hinglish).
- **Rich word meaning rendering:** Show `hindi.devanagari`, `hindi.hinglish`, `english`, `pos`, and `example` seamlessly inside the WordPanel translation/example slots while keeping compatibility with `Word.trans` for custom imported dicts.
- **Sparse-checkout compatibility:** Keep local verification tests (`npm run test:unit`, `npm run type-check`, `npm run build:web`) passing without requiring all 362 JSON parts locally; keep `tests/smoke.test.mjs` untouched for full-checkout CI runs.
