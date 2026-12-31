<p align="center">
  <img src="logo.svg" width="150" alt="AngreziKeys logo">
</p>

<h1 align="center">AngreziKeys</h1>

<p align="center">
  <strong>English First. IELTS Next.</strong><br>
  A0 se C2 tak English seekho — phir IELTS ki taiyaari karo.<br>
  <em>Zero se shuru karo, band score tak jao. Koi shortcut ka jhooth nahi.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/words-19%2C700-2563eb" alt="19,700 words">
  <img src="https://img.shields.io/badge/levels-A0_to_C2-16a34a" alt="Levels A0 to C2">
  <img src="https://img.shields.io/badge/then-IELTS-d97706" alt="Then IELTS">
  <img src="https://img.shields.io/badge/Hindi_%2B_Hinglish-meanings-7c3aed" alt="Hindi and Hinglish meanings">
  <img src="https://img.shields.io/badge/no_build-vanilla_JS-f59e0b" alt="No build step, vanilla JavaScript">
  <img src="https://img.shields.io/badge/license-MIT-black" alt="MIT License">
</p>

<p align="center">
  Learn English from absolute zero (A0 to C2), then prepare for IELTS — 19,700 words with Hindi + Hinglish meanings, free Windows app.<br><strong>By Tuppers</strong> · Scratch-built, original software · MIT License
</p>

<p align="center">
  <a href="#why-english-first">Why English First</a> ·
  <a href="#the-path-a0--c2--ielts">The Path</a> ·
  <a href="#features">Features</a> ·
  <a href="#download--windows-software">Quick Start</a> ·
  <a href="#daily-plan">Daily Plan</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#license">License</a>
</p>

---

## Why English First?

Zyadaatar IELTS apps seedha exam se shuru karte hain. Lekin jise English
bilkul nahi aata, uske liye exam-first approach kaam nahi karta — pehle
**English** aana chahiye, phir **IELTS**.

AngreziKeys isi order mein chalta hai:

1. **Phase 1 — English First (A0 → C2):** Alphabet aur pehle shabdon se
   lekar advanced, natural, academic English tak. Har level ek saaf
   milestone hai — pata chalta hai tum kahan ho aur aage kya hai.
2. **Phase 2 — IELTS:** Jab English mazboot ho jaye, tab exam ki
   taiyaari — Listening, Reading, Writing aur Speaking, band score ke
   hisaab se, exam format aur timing ke saath.

Interface **English** mein hai taaki exam wali bhasha ki aadat bane, lekin
har word ka meaning **Hindi (Devanagari) + Hinglish** mein milta hai — jaise
`cancel = रद्द करना · radd karna`. Samajh apni bhasha mein, practice English mein.

## The Path: A0 → C2 → IELTS

| Level | Naam | Kya seekhoge | Milestone |
|---|---|---|---|
| **A0** | Pehla Kadam | Alphabet, sounds, numbers, apna introduction, 300 survival words | English ka dar khatm |
| **A1** | Roz Ki English | Daily routine, shopping, directions, family, simple present/past | Apni baat simple English mein |
| **A2** | Apni Baat Rakho | Kahani sunana, wajah batana, plans, opinions with reasons | Chhote paragraphs likhna |
| **B1** | Independent User | Academic words ki shuruaat, linking words, lambi baat-cheet | Bina ruke 2 minute bolna |
| **B2** | Confident English | Collocations, phrasal verbs, debate, formal writing | Exam-level English ki neev |
| **C1** | Advanced | Precise vocabulary, complex grammar, academic register | Natural aur accurate English |
| **C2** | Mastery | Nuance, idiom, subtle meaning, native-like control | English par poori pakad |
| **IELTS** | Exam Phase | Listening · Reading · Writing · Speaking — format, timing, band strategy | Band 6.0–7.5 target range |

> **Sach (honest timeline):** Roz 2 ghante padhne par zero se Band 6.0–6.5
> tak **9–12 mahine** lagte hain. 30 din mein fluent wala jhooth yahan nahi hai.
> *Roz thoda, roz pakka.*

Full course design: [`course/COURSE.md`](course/COURSE.md)

## Features

### 19,700 words, Hindi + Hinglish ke saath

- **19,700 words** — har word ke saath Hindi (Devanagari) meaning, Hinglish
  meaning, simple-English definition, part of speech, US/UK pronunciation
  (phonetics) aur ek example sentence
- Data 5 JSON parts mein hai (`data/angrezikeys-ielts-part1.json` …
  `part5.json`) — koi database nahi, koi server nahi

### Practice modes

| Mode | Kya hota hai |
|---|---|
| **Learn** | Word dekho, meaning samjho, word type karo — sahi/galat turant pata chalta hai. Galti wala word apne aap Word Book mein chala jata hai |
| **Flashcards** | Word dekho, meaning yaad karo, flip karke check karo — "Yaad hai" ya "Nahi aaya" |
| **Dictation** | Word suno, bina dekhe likho — Listening aur spelling dono ki practice |
| **Dictionary** | 19,700 words mein koi bhi word turant search karo |
| **Course** | A0 se IELTS tak ka roadmap aur roz ka 2-ghante ka plan, app ke andar |
| **Word Book** | Saved aur galti wale words ek jagah — review ke liye ready |

### Progress, bina account ke

- **Words learned, day streak aur typing accuracy** — sab browser ke
  `localStorage` mein save hota hai
- **Koi account nahi, koi tracking nahi, koi analytics nahi** — tumhara
  data tumhare browser se bahar nahi jata
- **Listen button** — browser ki built-in speech (Web Speech API) se har
  word ki pronunciation suno

### Zero setup

- **No build step, no dependencies** — plain HTML, CSS aur vanilla JavaScript
- Kisi bhi static host (GitHub Pages, Netlify, apna server) par daal do

## Download — Windows Software

AngreziKeys ab proper **Windows software** hai. Koi localhost, koi server nahi:

1. [**Releases page**](https://github.com/saq2003/AngreziKeys-IELTS/releases) kholo
2. **AngreziKeys-Setup-1.0.0.exe** download karo
3. Double-click karke install karo — Desktop par AngreziKeys icon ban jayega

Bina install chalana hai toh **AngreziKeys-Portable-1.0.0.exe** chalao.

> Installer code-signed nahi hai, isliye Windows SmartScreen pehle
> "More info → Run anyway" maang sakta hai. Ye normal hai.

### Developers ke liye

```bash
npm install
npm start          # Electron app local chalao
npm run dist:win   # Windows .exe installer banao (dist/ folder mein)
```

Har `v*` tag push par GitHub Actions
([`build-windows.yml`](.github/workflows/build-windows.yml)) Windows
installer khud banakar Release mein publish kar deta hai.

## Daily Plan

Roz **2 ghante**, chaar hisso mein:

| Block | Time | Kaam |
|---|---|---|
| Naye words | 30 min | Learn mode — naye words type karke seekho |
| Listening | 30 min | Dictation — suno aur bina dekhe likho |
| Reading / Dictionary | 30 min | Example sentences padho, naye words search karo |
| Review | 30 min | Flashcards + Word Book ke galti wale words |

Ek din miss ho gaya? Koi guilt nahi. Agle din wahi se continue karo jahan
chhoda tha — streak se zyada important hai wapas aana.

## Project Structure

```text
angrezikeys-ielts-scratch/
├── index.html                  # App shell — saare views
├── logo.svg                    # AngreziKeys logo
├── css/
│   └── style.css               # Styling
├── js/
│   └── app.js                  # App logic (vanilla JS, no framework)
├── data/
│   ├── angrezikeys-ielts-part1.json   # 4,000 words
│   ├── angrezikeys-ielts-part2.json   # 4,000 words
│   ├── angrezikeys-ielts-part3.json   # 4,000 words
│   ├── angrezikeys-ielts-part4.json   # 3,575 words
│   └── angrezikeys-ielts-part5.json   # 4,125 words
├── course/
│   └── COURSE.md               # Full course design (A0 se IELTS tak)
├── docs/
│   └── QUALITY-CHECK.md        # Release se pehle ki quality checklist
├── LICENSE                     # MIT License
└── README.md
```

Total: 4,000 + 4,000 + 4,000 + 3,575 + 4,125 = **19,700 words**.

## Tech Stack

- **HTML5 + CSS3 + Vanilla JavaScript** — koi framework nahi, koi build nahi
- **Web Speech API** — pronunciation aur dictation ke liye browser ki awaaz
- **`localStorage`** — progress, streak aur Word Book, sirf tumhare browser mein
- **JSON data files** — 19,700 words, static hosting par bhi tez load

## Quality

Har release se pehle [`docs/QUALITY-CHECK.md`](docs/QUALITY-CHECK.md) ki
checklist chalti hai — data integrity (19,700 count, har word ke fields),
saare practice modes, mobile layout, accessibility, privacy aur content
accuracy. Kuch galat mile toh issue kholo: word, galti aur sahi meaning
likhna kaafi hai.

## Contributing

- **Word correction:** Kisi word ka Hindi/Hinglish meaning ya example galat
  lage toh issue mein word + sahi version bhejo
- **Code:** Chhota, saaf, dependency-free rakho — ye project jaan-boojh kar
  vanilla hai
- **Content rule:** Sab kuch original. Kisi exam, book ya website se copied
  material nahi chalega

## Disclaimer

AngreziKeys ek independent learning project hai. Ye IELTS, IDP, British
Council ya Cambridge University Press & Assessment se affiliated nahi hai.
IELTS naam sirf exam ke public format ki taraf ishara karne ke liye use
hota hai. Band score ki koi guarantee nahi — sirf sahi raasta aur roz ki
mehnat kaam karti hai.

## License

[MIT](LICENSE) — Copyright (c) 2026 **Tuppers**.

Ye software scratch se banaya gaya hai; iska code aur dictionary data is
project ke apne hain. Use karo, seekho, aage badhao — bas license notice
saath rakho.

---

<p align="center">
  <strong>AngreziKeys</strong> · English First (A0 → C2), IELTS Next · By Tuppers<br>
  <em>Roz thoda, roz pakka.</em>
</p>
