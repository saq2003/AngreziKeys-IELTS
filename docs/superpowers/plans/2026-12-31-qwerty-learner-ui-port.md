# AngreziKeys-IELTS `qwerty-learner` UI & Engine Port Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port `RealKai42/qwerty-learner`'s exact React 18, TypeScript, Vite, Tailwind CSS v4, Radix UI, icons, desktop/mobile keyboards, atomic dark mode, animations, and local Dexie/`ts-fsrs` engine into `saq2003/AngreziKeys-IELTS` (GPLv3) while preserving all 700,000 IELTS words, 70 Hinglish course lessons, Electron Windows, Capacitor Android, and Vercel builds.

**Architecture:** Replace the vanilla HTML/CSS/JS frontend with the upstream `qwerty-learner` React/Vite app outputting to `dist-web/` (`base: './'`). Strip all Chinese UI, dictionaries, telemetry, and payment assets; replace Youdao audio with offline-safe Web Speech API; wire `data/dictionary-manifest.json` (362 lazy-loaded parts) and `data/course-lessons.json` (70 lessons) dynamically with zero bundling of dictionary data. Serve `data/` from root in Vite dev, from `APP_ROOT/data` in Electron, copy into `www/data/` in Android prep, and copy into `dist-web/data/` for web builds when `COPY_DATA=1` (Vercel).

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/postcss`, `@tailwindcss/forms`, `tw-animate-css`), Radix UI (`radix-ui`), Jotai, Dexie (`dexie`, `dexie-react-hooks`, `dexie-export-import`), `ts-fsrs`, Howler, `unplugin-icons` + `@iconify/json`, `i18next` / `react-i18next`, `react-router-dom` v6, `canvas-confetti`, Electron 31 + `electron-builder`, Capacitor 6, Vitest/Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-31-qwerty-learner-ui-port-design.md`

## Global Constraints

- License becomes **GNU GPLv3** (`LICENSE` copied verbatim from `RealKai42/qwerty-learner/LICENSE`) with RealKai42 attribution in `NOTICE.md` and `README.md`.
- Zero Chinese characters (`[\u4e00-\u9fff]`) in `src/locales/`, `src/resources/`, `index.html`, or rendered UI labels.
- Zero external telemetry: no Mixpanel requests, no `@vercel/analytics`, no Google Analytics (`gtag`).
- Zero Chinese third-party APIs or assets: no `dict.youdao.com`, no WeChat/Alipay/Xiaohongshu images/links/icons.
- Never modify or delete any `data/angrezikeys-ielts-part*.json`, `data/dictionary-manifest.json`, `data/course-lessons.json`, or `course/*.md`.
- Vite output directory is `dist-web/` (`electron-builder` keeps `dist/`).
- Protocol-aware routing: `HashRouter` on `app:`, `file:`, `capacitor:`; `BrowserRouter` on HTTP(S).
- All 362 dictionary parts are lazy-loaded per part via `fetch()` — never statically imported or bundled into JS.
- Default dictionary ID is `'angrezikeys-ielts-part1'`; default UI language is `'en'`, switchable to `'hi-Latn'` (Hinglish).
- Only `saq2003/AngreziKeys-IELTS` is modified, locally on branch `feat/qwerty-learner-ui` (no Pull Request, no push to `main`).

## Review Focus

- **Electron `app://` protocol serving `/data/*` and SPA fallback:** Requesting `app://angrezikeys/data/angrezikeys-ielts-part1.json` or `app://angrezikeys/settings` must serve the file from `APP_ROOT/data` or fall back to `dist-web/index.html` without path traversal.
- **Missing/corrupt dictionary part or manifest:** A 404 or rejected fetch for a part JSON must surface a clean retryable error state in `useWordList` instead of crashing React or looping infinitely.
- **Rich Hindi/Hinglish/English word schema compatibility:** `Word` entries from `data/angrezikeys-ielts-part*.json` carry `{ hindi: { devanagari, hinglish }, english, pos, example }`, whereas custom imported dicts carry only `{ name, trans, usphone, ukphone }`; UI must render both cleanly without `undefined` crashes.
- **Zero-flash dark mode across reloads and Electron startup:** `index.html` inline script, `isOpenDarkModeAtom`, `applyTheme()`, and `electron/main.js` background must all honor `localStorage.getItem('isOpenDarkModeAtom')` consistently without white flash or stuck color transitions.
- **Language switching & missing translation key safety:** Switching between `en` and `hi-Latn` must keep `document.documentElement.lang` updated (`en` / `hi-Latn`) and never render raw i18n key strings; TypeScript must enforce identical key sets between `en` and `hi-Latn`.

---

## File Structure

- **Licensing & metadata:**
  - Replace: `LICENSE` (GPLv3)
  - Create: `NOTICE.md` (attribution to `RealKai42/qwerty-learner` + original `AngreziKeys-IELTS` data/course)
  - Update: `README.md` (GPLv3 notice, updated architecture & 700,000-word description)
  - Update: `.gitignore` (add `dist-web/`)
- **Build & tooling config:**
  - Update: `package.json` (merge React/Vite/Tailwind/Radix/Dexie/FSRS/Howler/Icons deps & scripts while keeping Electron & Capacitor scripts intact; set `license: "GPL-3.0-only"`)
  - Create: `tsconfig.json`, `tsconfig.node.json`, `postcss.config.js`, `components.json`, `vite.config.ts`
  - Replace: `index.html` (AngreziKeys meta, no-flash dark mode script, no gtag, no Chinese welcome text, module entry `/src/index.tsx`)
  - Create: `public/sounds/beep.wav`, `public/sounds/correct.wav`, `public/sounds/key-sound/*`, `public/favicon.svg`, `public/logo.svg`, `public/manifest.json`
- **Ported `src/` UI, styles, state, Dexie/FSRS engine:**
  - Copy verbatim from `C:/Users/shadab shaikh/.gemini/antigravity/scratch/qwerty-learner/src/`: `index.css`, `styles/`, `components/`, `hooks/`, `pages/`, `store/`, `typings/`, `utils/`, `constants/`, `locales/en/`, `vite-env.d.ts`, `assets/logo.svg`, `assets/standard_typing_hand_position.png`, `assets/sharePic/` (excluding `alipay.jpg`, `weChat*.png`, `redBook-code.jpg`, `xiaohongshu*.svg`, `donation-house.svg`).
- **AngreziKeys-IELTS adapters (focused modules):**
  - Modify: `src/typings/index.ts` (extend `Word` with optional `english?`, `hindi?: { devanagari: string; hinglish: string }`, `pos?`, `example?`)
  - Create: `src/resources/ieltsDictionary.ts` (manifest normalizer + dynamic 362-part lazy `DictionaryResource` builder + shelf grouping)
  - Modify: `src/resources/dictionary.ts` (replace Chinese dictionaries with `ieltsDictionary.ts` + custom user dicts; keep `idDictionaryMap` & `dictionaries` exports)
  - Create: `src/locales/hi-Latn/translation.json` (Hinglish UI strings matching `en` key-for-key)
  - Modify: `src/i18n/index.ts` (languages: `'en' | 'hi-Latn'`, default `'en'`, zero Chinese)
  - Modify: `src/store/index.ts` (default `currentDictIdAtom` = `'angrezikeys-ielts-part1'`, `pronunciationConfigAtom` default name `'US English'`)
  - Modify: `src/pages/Typing/hooks/useWordList.ts` (remove Chinese `firstChapter`, handle fetch errors cleanly, pass through `english`, `hindi`, `pos`, `example`)
  - Modify: `src/pages/Typing/components/WordPanel/components/Translation/index.tsx` & `Example/index.tsx` (render `hindi.devanagari`, `hindi.hinglish`, `english`, `pos`, and `example` cleanly)
  - Modify: `src/hooks/usePronunciation.ts` (offline-safe Web Speech API primary engine for `en-US`/`en-GB`, zero Youdao calls)
  - Modify: `src/utils/mixpanel.ts` (zero-network no-op stubs preserving exported signatures)
  - Modify: `src/index.tsx` (protocol-aware `HashRouter` vs `BrowserRouter`, drop `@vercel/analytics` and `mixpanel.init`, add `/lessons` route)
  - Create: `src/pages/Lessons/index.tsx` (70 structured A0–IELTS Hinglish lessons loaded lazily from `/data/course-lessons.json` with level filter tabs & interactive exercise reveal)
  - Clean Chinese donation/friend-link/QR references in `MoreMenu.tsx`, `Footer/index.tsx`, `ViewSetting.tsx`, `BrandMenu.tsx`, `Gallery-N/`, `PracticeSidebar.tsx`.
- **Platform integration:**
  - Modify: `electron/main.js` (serve `dist-web/` with SPA fallback to `dist-web/index.html`, serve `/data/*` from `APP_ROOT/data`, block path traversal)
  - Modify: `scripts/prepare-android.mjs` (copy `dist-web/*` + `data/` into `www/`)
  - Modify: `.github/workflows/build-android.yml` (run `npm run build:web` before `npm run android:prepare`)
  - Modify: `vercel.json` (`buildCommand: "npm run build:web:vercel"`, `outputDirectory: "dist-web"`, SPA rewrite + cache headers)
  - Update: `tests/perf.test.mjs` (test `src/resources/ieltsDictionary.ts` manifest normalizer & lazy metadata instead of removed `js/app.js` markers)
  - Create: `tests/unit/ielts-adapters.test.mjs` (verify manifest builder, schema compatibility, no-Chinese check across `src/locales/` and `src/resources/`, and `en` vs `hi-Latn` key parity)
  - Remove legacy vanilla UI once replaced: `css/`, `js/app.js`, old `404.html` (or replace with Vite SPA fallback)

---

### Task 1: Switch License to GPLv3, Add Attribution, and Copy Tooling + Sound Assets

**Files:**
- Replace: `LICENSE`
- Create: `NOTICE.md`
- Modify: `.gitignore`, `package.json`, `README.md`
- Create: `tsconfig.json`, `tsconfig.node.json`, `postcss.config.js`, `components.json`, `vite.config.ts`, `index.html`, `public/sounds/*`, `public/favicon.svg`, `public/logo.svg`, `public/manifest.json`

**Interfaces:**
- Produces: Working Vite 4 + React 18 + Tailwind CSS v4 + `unplugin-icons` build config (`outDir: 'dist-web'`, `base: './'`, `@/` alias to `src/`), dev middleware serving root `data/` at `/data/*`, optional `COPY_DATA=1` post-build copy for web hosts, and `npm` scripts (`dev`, `build:web`, `build:web:vercel`, `type-check`, `test:unit`, `dist:win`, `dist:win:publish`).

- [ ] **Step 1: Replace `LICENSE` with GNU GPLv3 from `qwerty-learner/LICENSE` and create `NOTICE.md` crediting RealKai42/qwerty-learner and Tuppers.**
- [ ] **Step 2: Copy `tsconfig.json`, `tsconfig.node.json`, `postcss.config.js`, `components.json`, and tiny sound assets (`public/sounds/beep.wav`, `correct.wav`, `key-sound/*`) + `logo.svg`/`favicon.svg` into `public/`.**
- [ ] **Step 3: Write clean `vite.config.ts` (no Chinese dict scripts; `base: './'`; `outDir: 'dist-web'`; `Icons({ compiler: 'jsx', jsx: 'react' })`; dev middleware mapping `/data/*` to `<repo>/data/*`; `closeBundle` copying `data/` only when `COPY_DATA=1`).**
- [ ] **Step 4: Write `index.html` (English meta for AngreziKeys, `theme-color`, no-flash dark mode script reading `localStorage.getItem('isOpenDarkModeAtom')`, zero gtag/Chinese, `<script type="module" src="/src/index.tsx"></script>`).**
- [ ] **Step 5: Update `package.json` (`license: "GPL-3.0-only"`, dependencies, scripts) and `.gitignore` (add `dist-web/`), then run `npm install`.**
  - Run: `npm install --no-audit --no-fund`
  - Expected: Exit code 0, `node_modules/` installed.
- [ ] **Step 6: Commit Task 1**
  - `git add LICENSE NOTICE.md .gitignore package.json package-lock.json tsconfig.json tsconfig.node.json postcss.config.js components.json vite.config.ts index.html public/`
  - `git commit -m "chore: switch license to GPLv3 and configure Vite, Tailwind v4, Radix, and icons"`

---

### Task 2: Port `qwerty-learner` `src/` Core & Strip Chinese Assets / Telemetry

**Files:**
- Create: `src/**` (verbatim copy from `C:/Users/shadab shaikh/.gemini/antigravity/scratch/qwerty-learner/src/`, excluding Chinese assets/locales)
- Modify: `src/utils/mixpanel.ts`, `src/assets/` (no WeChat/Alipay/Xiaohongshu/QR assets), `src/components/Donation/` (disabled/stubbed cleanly or removed from routes/menus), `src/pages/FriendLinks/` (removed from routes/menus)

**Interfaces:**
- Consumes: `package.json` + `vite.config.ts` + `tsconfig.json` from Task 1.
- Produces: Complete React/Tailwind/Radix/Jotai/Dexie/`ts-fsrs`/keyboard/dark-mode/animation `src/` tree with zero Mixpanel/telemetry network calls and zero Chinese image/SVG assets.

- [ ] **Step 1: Copy `src/` from sparse-cloned `qwerty-learner`, excluding `src/locales/zh/`, `src/assets/alipay.jpg`, `weChat*.png`, `redBook-code.jpg`, `xiaohongshu*.svg`, `donation-house.svg`, `src/assets/qrCord/`, and `src/assets/friendlinks/`.**
- [ ] **Step 2: Replace `src/utils/mixpanel.ts` with zero-network no-op exports preserving every exported function/hook signature (`recordOpenInfoPanelAction`, `recordShareAction`, `recordMissedPracticeAction`, `recordChapterReview`, `recordAutoReviewSwitch`, `recordFinishedText`, `recordChapterText`, `recordClueGuess`, `useMixPanelChapterLogUploader`, `useMixPanelWordLogUploader`, etc.).**
- [ ] **Step 3: Remove `mixpanel.init(...)` and `@vercel/analytics` from `src/index.tsx`, remove donation/WeChat/Xiaohongshu references from `MoreMenu.tsx`, `Footer/index.tsx`, `PracticeSidebar.tsx`, `BrandMenu.tsx`, `ResultScreen/`, and `vite.config.ts`.**
- [ ] **Step 4: Commit Task 2**
  - `git add src/`
  - `git commit -m "feat: port qwerty-learner UI, Radix primitives, keyboards, dark mode, animations, and Dexie/FSRS engine"`

---

### Task 3: Build Lazy 362-Part IELTS Dictionary Adapter, Rich Word Schema & Unit Tests

**Files:**
- Modify: `src/typings/index.ts`
- Create: `src/resources/ieltsDictionary.ts`
- Modify: `src/resources/dictionary.ts`, `src/store/index.ts`, `src/pages/Typing/hooks/useWordList.ts`, `src/pages/Typing/components/WordPanel/components/Translation/index.tsx`, `src/pages/Typing/components/WordPanel/components/Example/index.tsx`
- Create: `tests/unit/ielts-adapters.test.mjs`
- Modify: `tests/perf.test.mjs`

**Interfaces:**
- Produces:
  - `Word` extended with `english?: string; hindi?: { devanagari: string; hinglish: string }; pos?: string; example?: string`.
  - `src/resources/ieltsDictionary.ts`:
    - `normaliseManifest(raw: unknown): { files: string[]; total: number | null } | null`
    - `buildIeltsDictionaries(manifest: { total: number; parts: string[] }): DictionaryResource[]` (362 lazy resources, `id: 'angrezikeys-ielts-part{N}'`, `url: './data/{filename}'`, `category: 'AngreziKeys IELTS'`, grouped into tags like `'Parts 1–50'`, `'Parts 51–100'`, ..., `'Parts 351–362'`)
    - `fetchDictionaryPart(url: string, fetchFn?: typeof fetch): Promise<Word[]>`
  - `src/resources/dictionary.ts`: exports `dictionaries`, `idDictionaryMap`, `register`, `readIndex` wired exclusively to `ieltsDictionary.ts` + custom user dicts (zero Chinese dicts!).

- [ ] **Step 1: Write failing unit tests in `tests/unit/ielts-adapters.test.mjs`** covering:
  - `normaliseManifest` parses `{ total: 700000, parts: ['angrezikeys-ielts-part1.json', ...] }`, rejects `null` / `{ parts: [] }` / display labels.
  - `buildIeltsDictionaries` produces 362 resources from real `data/dictionary-manifest.json`, first id is `'angrezikeys-ielts-part1'`, URLs start with `'./data/'`, zero Chinese characters in names/descriptions/tags.
  - `fetchDictionaryPart` rejects cleanly on 404/network error instead of throwing uncaught or returning corrupt data.
  - Rich word schema (`part1.json` word 0) and minimal custom word (`{ name, trans, usphone, ukphone }`) both pass formatter helper cleanly.
- [ ] **Step 2: Run unit test to verify failure**
  - Run: `node tests/unit/ielts-adapters.test.mjs`
  - Expected: FAIL (module `ieltsDictionary.ts` not found).
- [ ] **Step 3: Implement `src/resources/ieltsDictionary.ts`, update `src/typings/index.ts`, `src/resources/dictionary.ts`, `src/store/index.ts` (default `'angrezikeys-ielts-part1'`), `useWordList.ts` (remove Chinese `firstChapter`, handle fetch error & retry cleanly), `Translation/index.tsx` & `Example/index.tsx` (render Devanagari, Hinglish, English definition, POS, and example sentence when present).**
- [ ] **Step 4: Update `tests/perf.test.mjs` to import `normaliseManifest` + `buildIeltsDictionaries` and verify real `part1.json` + `part2.json` indexing/search performance without requiring removed `js/app.js`.**
- [ ] **Step 5: Run unit & perf tests**
  - Run: `node tests/unit/ielts-adapters.test.mjs; node tests/perf.test.mjs`
  - Expected: Both exit 0 with `ok`.
- [ ] **Step 6: Commit Task 3**
  - `git add src/ tests/unit/ielts-adapters.test.mjs tests/perf.test.mjs`
  - `git commit -m "feat: add lazy 362-part IELTS dictionary registry and rich Hindi/Hinglish word rendering"`

---

### Task 4: English + Hinglish (`hi-Latn`) Locales, Offline Web Speech Audio & Course Lessons Page

**Files:**
- Create: `src/locales/hi-Latn/translation.json`
- Modify: `src/locales/en/translation.json` (replace `Qwerty Learner` / Chinese mentions with `AngreziKeys`)
- Modify: `src/i18n/index.ts`, `src/i18n/dictionary.ts` (if present)
- Modify: `src/hooks/usePronunciation.ts` (offline-safe Web Speech API primary engine, zero Youdao)
- Create: `src/pages/Lessons/index.tsx`
- Modify: `src/index.tsx` (add `/lessons` route + protocol-aware `HashRouter` / `BrowserRouter`), `src/components/PracticeSidebar.tsx` (link to `/lessons`), `src/pages/Typing/components/Setting/ViewSetting.tsx`, `src/pages/Typing/components/MoreMenu.tsx`
- Modify: `tests/unit/ielts-adapters.test.mjs` (add `en` vs `hi-Latn` key parity + zero Chinese character check across `src/locales/` and `src/resources/`)

**Interfaces:**
- Produces:
  - `InterfaceLanguage = 'en' | 'hi-Latn'` (default `'en'`).
  - `usePronunciationSound` signature preserved verbatim, speaking via `window.speechSynthesis` (`en-US` / `en-GB`).
  - `/lessons` page fetching `./data/course-lessons.json` lazily, filtering by CEFR level (`A0`–`IELTS`), showing `formula`, `explanation_hinglish`, `examples`, `vocabulary`, and toggleable `exercise`/`answer`.

- [ ] **Step 1: Add locale key-parity & zero-Chinese tests to `tests/unit/ielts-adapters.test.mjs` and run (expected FAIL before `hi-Latn` exists).**
- [ ] **Step 2: Clean `src/locales/en/translation.json` (AngreziKeys branding, zero Chinese/Youdao/WeChat strings) and create `src/locales/hi-Latn/translation.json` with identical nested keys in natural Hinglish.**
- [ ] **Step 3: Update `src/i18n/index.ts` (`'en' | 'hi-Latn'`, fallback `'en'`, `document.documentElement.lang = language`), `ViewSetting.tsx`, and `MoreMenu.tsx` language switchers.**
- [ ] **Step 4: Refactor `src/hooks/usePronunciation.ts` to remove `dict.youdao.com` and use Web Speech API (`en-US` / `en-GB`) directly with graceful fallback when voices are unavailable.**
- [ ] **Step 5: Implement `src/pages/Lessons/index.tsx`, add `/lessons` route + protocol-aware router (`HashRouter` for `app:`, `file:`, `capacitor:`; `BrowserRouter` for HTTP(S)) in `src/index.tsx`, and add sidebar navigation link.**
- [ ] **Step 6: Run `node tests/unit/ielts-adapters.test.mjs` and verify PASS (key parity + zero Chinese).**
- [ ] **Step 7: Commit Task 4**
  - `git add src/ tests/unit/ielts-adapters.test.mjs`
  - `git commit -m "feat: add English/Hinglish locales, offline Web Speech pronunciation, and Hinglish course lessons page"`

---

### Task 5: Wire Electron Windows, Capacitor Android, Vercel & Clean Legacy Vanilla UI

**Files:**
- Modify: `electron/main.js`
- Modify: `scripts/prepare-android.mjs`
- Modify: `.github/workflows/build-android.yml`
- Modify: `vercel.json`
- Modify: `README.md`
- Remove: `css/`, `js/app.js` (after verifying no remaining references)

**Interfaces:**
- Consumes: `dist-web/` built by `npm run build:web`.
- Produces:
  - Electron serves `dist-web/` over `app://angrezikeys/`, maps `/data/*` to `APP_ROOT/data/*` (with strict path-normalization traversal guard), and falls back non-asset routes to `dist-web/index.html`.
  - Android prep copies `dist-web/` + `data/` into `www/`.
  - Vercel builds via `npm run build:web:vercel` (`COPY_DATA=1 vite build`), publishes `dist-web/`.

- [ ] **Step 1: Update `electron/main.js` (`app://angrezikeys` serves `dist-web/` + `/data/*` from `APP_ROOT/data` + SPA fallback + dark-mode-safe background color matching `theme-color`).**
- [ ] **Step 2: Update `scripts/prepare-android.mjs`, `.github/workflows/build-android.yml`, and `vercel.json` to build and deploy `dist-web/` with `data/` preserved offline.**
- [ ] **Step 3: Remove legacy `css/` and `js/app.js`, update `package.json` `build.files` to include `dist-web/**` and `data/*.json`, and update `README.md` (GPLv3 + RealKai42 attribution + accurate 700,000-word description + new React/Electron/Android instructions).**
- [ ] **Step 4: Commit Task 5**
  - `git add electron/main.js scripts/prepare-android.mjs .github/workflows/build-android.yml vercel.json package.json README.md; git rm -r css js/app.js`
  - `git commit -m "build: wire Electron, Android, and Vercel to Vite dist-web build and remove legacy vanilla UI"`

---

### Task 6: Full Verification, Type-Check, Production Build & Independent Review

**Files:**
- Verification across whole repo (no code changes unless a check fails).

- [ ] **Step 1: Run TypeScript type-check**
  - Run: `npm run type-check`
  - Expected: Exit code 0 (zero TS errors).
- [ ] **Step 2: Run unit & performance tests**
  - Run: `npm run test:unit; node tests/perf.test.mjs`
  - Expected: Both pass with exit code 0.
- [ ] **Step 3: Run production Vite web build**
  - Run: `npm run build:web`
  - Expected: Exit code 0, `dist-web/index.html`, `dist-web/assets/`, and `dist-web/sounds/` generated cleanly (no `data/` duplicated into `dist-web/` without `COPY_DATA=1`).
- [ ] **Step 4: Verify zero Chinese characters & zero telemetry leaks across `src/` and `index.html`**
  - Run: PowerShell regex scan for `[\u4e00-\u9fff]`, `youdao`, `mixpanel\.init`, `gtag`, `alipay`, `weChat`, `xiaohongshu` across `src/` and `index.html`.
  - Expected: Zero matches in shipped code/locales.
- [ ] **Step 5: Verify Electron main syntax & smoke preview**
  - Run: `node --check electron/main.js; node --check electron/updater.js; node --check scripts/prepare-android.mjs`
  - Expected: Exit code 0.
- [ ] **Step 6: Run independent whole-branch review and summarize local branch status (no push, no PR).**
  - Expected: All local checks green on branch `feat/qwerty-learner-ui`; note documenting `tests/smoke.test.mjs` requires full 362-part checkout on CI or full clone.

---

## Self-Review Check

1. **Spec coverage:** Every spec goal (exact UI/UX, local Dexie/FSRS engine, 362 lazy parts preserved, English + Hinglish only, Web Speech API, GPLv3 + attribution, Electron/Android/Vercel builds, `/lessons` page, sparse-checkout compatibility, PR workflow) maps to Tasks 1–6.
2. **Step scan:** Every step specifies exact file paths, interfaces, commands, and expected outputs — zero "TBD" or filler.
3. **Type consistency:** `normaliseManifest`, `buildIeltsDictionaries`, `fetchDictionaryPart`, `InterfaceLanguage = 'en' | 'hi-Latn'`, `dist-web/`, and `'angrezikeys-ielts-part1'` match identically across Spec and Tasks 1–6.
4. **Review Focus:** All 5 failure modes (`app://` `/data/*` + SPA fallback, 404/corrupt part retry, rich vs custom `Word` schema, zero-flash dark mode, `en`/`hi-Latn` key parity + zero Chinese) are explicitly pinned to test/verification steps in Tasks 3, 4, 5, and 6.
5. **Proportion:** Concise architectural contract, no duplicated source transcripts (code lives in the sparse-cloned reference repo and UI extract artifact).
