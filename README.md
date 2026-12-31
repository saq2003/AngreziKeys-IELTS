<p align="center">
  <img src="logo.svg" width="150" alt="AngreziKeys logo">
</p>

<h1 align="center">AngreziKeys</h1>

<p align="center">
  <strong>English First. IELTS Next.</strong><br>
  Learn English from absolute zero (A0 to C2), then prepare for IELTS with confidence.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/words-700%2C000-2563eb" alt="700,000 words">
  <img src="https://img.shields.io/badge/levels-A0_to_C2-16a34a" alt="Levels A0 to C2">
  <img src="https://img.shields.io/badge/then-IELTS-d97706" alt="Then IELTS">
  <img src="https://img.shields.io/badge/Hindi_%2B_Hinglish-meanings-7c3aed" alt="Hindi and Hinglish meanings">
  <img src="https://img.shields.io/badge/platform-Windows-0ea5e9" alt="Windows">
  <img src="https://img.shields.io/badge/license-MIT-black" alt="MIT License">
</p>

<p align="center">
  <a href="https://saq2003.github.io/AngreziKeys-IELTS/"><strong>🌐 Open the free live website</strong></a> — no install needed, works on phone and computer.
</p>

<p align="center">
  <strong>By Tuppers</strong> · Original, scratch-built software · MIT License
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#why-english-first">Why English First</a> ·
  <a href="#learning-path">Learning Path</a> ·
  <a href="#features">Features</a> ·
  <a href="#download-for-windows">Download</a> ·
  <a href="#daily-study-plan">Daily Study Plan</a> ·
  <a href="#project-structure">Project Structure</a> ·
  <a href="#license">License</a>
</p>

---

## Overview

**AngreziKeys** is a free Windows application designed for Hindi-speaking learners who want to learn English from the very beginning and, in time, prepare for the IELTS examination.

Most IELTS resources assume that the learner already understands English. AngreziKeys takes a different approach: it builds strong English foundations first, from **A0 (absolute beginner) to C2 (mastery)**, and only then moves to IELTS-specific preparation for Listening, Reading, Writing, and Speaking.

The interface is in English, so learners become comfortable with the language of the exam. Every word, however, is explained with a **Hindi (Devanagari) meaning, a Hinglish meaning, a simple-English definition, pronunciation, and an example sentence** — for example, `cancel = रद्द करना · radd karna · to stop something that was planned`.

## Why English First?

An exam-first approach rarely works for a complete beginner. Without basic vocabulary, grammar, and listening ability, IELTS practice becomes memorisation without understanding.

AngreziKeys therefore follows two clear phases:

1. **Phase 1 — English First (A0 → C2).** From the alphabet and survival words to advanced academic and professional English. Each level has a clear milestone, so learners always know where they stand and what comes next.
2. **Phase 2 — IELTS Preparation.** Once the English foundation is strong, learners move to exam formats, timing, question types, and band-score strategy across all four modules.

## Learning Path

| Level | Focus | Milestone |
|---|---|---|
| **A0** | Alphabet, sounds, numbers, self-introduction, 300 survival words | The fear of English is gone |
| **A1** | Daily routines, shopping, directions, family, simple tenses | Express everyday needs in simple English |
| **A2** | Storytelling, reasons, plans, opinions | Write short, connected paragraphs |
| **B1** | Academic vocabulary, linking words, longer conversations | Speak for two minutes without stopping |
| **B2** | Collocations, phrasal verbs, debate, formal writing | A solid foundation for exam-level English |
| **C1** | Precise vocabulary, complex grammar, academic register | Natural, accurate, advanced English |
| **C2** | Nuance, idiom, subtle meaning, native-like control | Full command of the language |
| **IELTS** | Listening · Reading · Writing · Speaking — format, timing, strategy | Target Band 6.0–7.5 |

> **An honest timeline:** Studying two hours a day, a learner starting from zero can realistically reach Band 6.0–6.5 in **9 to 12 months**. There are no shortcuts and no false promises — only a clear path and consistent daily practice.

The complete course design is available in [`course/COURSE.md`](course/COURSE.md).

## Features

### A 700,000-word dictionary with Hindi and Hinglish support

- **700,000 words**, each with a Hindi (Devanagari) meaning, a Hinglish meaning, a simple-English definition, part of speech, US/UK pronunciation, and an example sentence.
- Dictionary data is stored in nine JSON files (`data/angrezikeys-ielts-part1.json` to `part9.json`). No database and no server are required.

### Practice modes

| Mode | Description |
|---|---|
| **Learn** | See a word, understand its meaning, and type it. Feedback is instant, and mistakes are saved to the Word Book automatically. |
| **Flashcards** | Recall the meaning, flip the card to check, and mark whether you knew it. |
| **Dictation** | Listen to a word and type it without seeing it — training listening and spelling together. |
| **Dictionary** | Search any of the 700,000 words instantly. |
| **Course** | The complete A0-to-IELTS roadmap and daily study plan, built into the app. |
| **Word Book** | Saved words and past mistakes in one place, ready for review. |

### Progress without an account

- Words learned, day streak, and typing accuracy are stored locally on the user's device.
- **No account, no tracking, and no analytics.** Learning data never leaves the device.
- Built-in pronunciation uses the Web Speech API, so every word can be heard aloud.

## Download for Windows

AngreziKeys is a proper Windows application — no browser, no local server, and no setup commands.

1. Open the [**Releases page**](https://github.com/saq2003/AngreziKeys-IELTS/releases).
2. Download **AngreziKeys-Setup-1.0.0.exe**.
3. Double-click the file to install. A desktop shortcut will be created automatically.

To run the app without installing, download **AngreziKeys-Portable-1.0.0.exe** instead.

> The installer is not code-signed, so Windows SmartScreen may show a warning on first launch. Select **More info → Run anyway** to continue. This is expected for independent open-source software.

### For developers

```bash
npm install
npm start          # Run the Electron app locally
npm run dist:win   # Build the Windows installer into dist/
npm test           # Run the smoke test suite
```

Every `v*` tag triggers the GitHub Actions workflow in [`.github/workflows/build-windows.yml`](.github/workflows/build-windows.yml), which builds the Windows installer and publishes it to Releases automatically.

## Download for Android

AngreziKeys is also available as an Android app (APK), built with Capacitor. The full 700,000-word dictionary is bundled inside the app, so it works fully offline.

1. Open the [**Releases page**](https://github.com/saq2003/AngreziKeys-IELTS/releases).
2. Download **AngreziKeys.apk**.
3. Tap the file to install. Android may ask you to allow installs from your browser/files app, and may show an "Install anyway" prompt — the APK is not Play Store signed. This is expected for independent open-source software.

Every `v*` tag also triggers [`.github/workflows/build-android.yml`](.github/workflows/build-android.yml), which builds the APK and attaches it to the same GitHub Release automatically.

## Daily Study Plan

Two hours a day, in four focused blocks:

| Block | Time | Activity |
|---|---|---|
| New words | 30 min | Learn mode — type and memorise new vocabulary |
| Listening | 30 min | Dictation — listen and write without looking |
| Reading | 30 min | Example sentences and dictionary exploration |
| Review | 30 min | Flashcards and Word Book mistakes |

Missed a day? Simply continue from where you stopped. Returning matters more than maintaining a perfect streak.

## Project Structure

```text
angrezikeys-ielts/
├── index.html                  # Application shell and views
├── logo.svg                    # AngreziKeys logo
├── css/
│   └── style.css               # Styling
├── js/
│   └── app.js                  # Application logic (vanilla JavaScript)
├── electron/
│   └── main.js                 # Windows desktop application entry point
├── data/
│   ├── angrezikeys-ielts-part1.json   # 4,000 words
│   ├── angrezikeys-ielts-part2.json   # 4,000 words
│   ├── angrezikeys-ielts-part3.json   # 4,000 words
│   ├── angrezikeys-ielts-part4.json   # 3,575 words
│   ├── angrezikeys-ielts-part5.json   # 4,125 words
│   ├── angrezikeys-ielts-part6.json   # 800 phrases (A-D)
│   ├── angrezikeys-ielts-part7.json   # 800 phrases (E-K)
│   ├── angrezikeys-ielts-part8.json   # 800 phrases (L-R)
│   ├── angrezikeys-ielts-part9.json   # 800 phrases (S-Z)
│   └── course-lessons.json            # Structured lesson content
├── course/
│   ├── COURSE.md               # Complete course design (A0 to IELTS)
│   ├── ENGLISH-FROM-ZERO.md    # Beginner English curriculum
│   ├── GRAMMAR-ROADMAP.md      # Grammar progression
│   ├── SPEAKING-LISTENING.md   # Speaking and listening guide
│   └── READING-WRITING.md      # Reading and writing guide
├── docs/
│   ├── QUALITY-CHECK.md        # Pre-release quality checklist
│   ├── REPOSITORY-PROFILE.md   # Repository description and topics
│   └── RELEASE-NOTES-v1.0.0.md # Release notes
├── LICENSE                     # MIT License
└── README.md
```

Total dictionary size: **700,000 words** (parts 1-362).

## Technology

- **Electron** — native Windows desktop application with installer and portable builds.
- **HTML5, CSS3, and vanilla JavaScript** — no framework and no build step for the interface.
- **Web Speech API** — pronunciation and dictation audio.
- **Local storage** — progress, streaks, and the Word Book, kept entirely on the device.
- **JSON data files** — fast, offline-friendly access to all 700,000 words.

## Quality

Before every release, the checklist in [`docs/QUALITY-CHECK.md`](docs/QUALITY-CHECK.md) is run, covering data integrity (700,000 words, complete fields, no duplicates), all practice modes, layout, accessibility, privacy, and content accuracy. The automated smoke test (`npm test`) verifies the dictionary and lesson data.

Found an incorrect meaning or example? Please open an issue with the word, the error, and the correct version.

## Contributing

Contributions are welcome:

- **Vocabulary corrections** — report any inaccurate Hindi/Hinglish meaning or example sentence.
- **Code improvements** — keep changes small, clean, and dependency-free; the project is intentionally vanilla.
- **Original content only** — material copied from examinations, books, or websites will not be accepted.

## Disclaimer

AngreziKeys is an independent learning project. It is not affiliated with IELTS, IDP, the British Council, or Cambridge University Press & Assessment. The name IELTS is used only to refer to the public format of the examination. No band score is guaranteed; results depend on consistent study and practice.

## License

Released under the [MIT License](LICENSE) — Copyright (c) 2026 **Tuppers**.

AngreziKeys was built from scratch, and its code and dictionary data are original to this project. You are free to use, study, and build upon it, provided the license notice is retained.

---

<p align="center">
  <strong>AngreziKeys</strong> · English First (A0 → C2), IELTS Next · By Tuppers<br>
  <em>A little every day, every day without fail.</em>
</p>
