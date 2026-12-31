# AngreziKeys — Quality Check

Release se pehle ki checklist. Har release par poori list chalao, jo item
fail ho use pehle fix karo, phir hi deploy karo. *Jaldi se zyada, sahi
important hai.*

**Project:** AngreziKeys — English First (A0 → C2), then IELTS
**By:** Shadab Shaikh · **License:** MIT
**Data:** 19,700 words (5 JSON parts)

---

## 1. Kaise chalao (setup)

```bash
cd angrezikeys-ielts-scratch
python3 -m http.server 8000
# browser mein http://localhost:8000 kholo
```

- [ ] Server bina error ke start hota hai
- [ ] Page load par console mein koi red error nahi hai
- [ ] Saare 5 data parts load hote hain (Network tab: 5 JSON, sab `200`)
- [ ] Header mein total words **19,700** dikhta hai

## 2. Data integrity (sabse important)

Count verify karo — total hamesha 19,700 hona chahiye:

```bash
python3 - <<'PY'
import json, glob
total = 0
for f in sorted(glob.glob('data/*.json')):
    words = json.load(open(f, encoding='utf-8'))
    print(f, len(words))
    total += len(words)
print('TOTAL', total)
PY
```

Expected: part1 `4000`, part2 `4000`, part3 `4000`, part4 `3575`,
part5 `4125`, TOTAL `19700`.

- [ ] Upar wala count exact match karta hai
- [ ] Har JSON file valid hai (koi parse error nahi)
- [ ] Har word mein `name` khaali nahi hai
- [ ] Har word mein `hindi.devanagari` aur `hindi.hinglish` dono hain
- [ ] Har word mein `english` (simple definition) hai
- [ ] Har word mein `example` sentence hai aur woh usi word ko use karta hai
- [ ] `pos` (part of speech) har word mein hai
- [ ] Phonetics (`usphone` / `ukphone`) jahan missing hai, wahan jaan-boojh
      kar khaali hai — galti se blank nahi
- [ ] Duplicate words check kiye — same `name` do baar aaye toh wajah saaf hai
      (alag meaning / alag part of speech)
- [ ] Koi word adhoora ya kata hua (truncated) nahi hai

### Language rule: no Chinese characters

Poore project mein — code, data, docs, README — ek bhi Chinese (CJK)
character nahi hona chahiye. Hindi Devanagari aur Hinglish (Roman) hi
meaning ki bhasha hai.

```bash
python3 - <<'PY'
import os, re
cjk = re.compile('[\\u4e00-\\u9fff\\u3400-\\u4dbf\\uf900-\\ufaff]')
bad = []
for root, _, files in os.walk('.'):
    if '.git' in root:
        continue
    for name in files:
        path = os.path.join(root, name)
        try:
            text = open(path, encoding='utf-8').read()
        except (UnicodeDecodeError, IsADirectoryError):
            continue
        if cjk.search(text):
            bad.append(path)
print('CJK found in:', bad if bad else 'NONE - clean')
PY
```

- [ ] Upar wala scan `NONE - clean` deta hai

## 3. Content quality (A0 → C2 → IELTS)

- [ ] README aur app dono mein order saaf hai: **English First A0–C2, phir IELTS**
- [ ] Har level (A0, A1, A2, B1, B2, C1, C2) ka milestone ek line mein samajh aata hai
- [ ] IELTS phase mein chaaro skills hain: Listening, Reading, Writing, Speaking
- [ ] Band score ka koi jhootha vaada nahi hai — timeline honest hai
      (roz 2 ghante, Band 6.0–6.5 tak 9–12 mahine)
- [ ] Spot-check: random 20 words ke Hindi + Hinglish meaning sahi hain
- [ ] Spot-check: random 20 example sentences natural English mein hain
- [ ] Sab content original hai — kisi exam paper, book ya website se
      copied passage/question nahi hai
- [ ] Disclaimer maujood hai: project IELTS / IDP / British Council /
      Cambridge se affiliated nahi hai

## 4. Practice modes (functional test)

### Learn
- [ ] Word, phonetics, part of speech, Hindi + Hinglish meaning aur example dikhta hai
- [ ] Sahi word type karne par green signal milta hai aur agla word aata hai
- [ ] Galat type karne par red signal milta hai
- [ ] Galti wala word Word Book mein chala jata hai
- [ ] **Listen** button word ki pronunciation bolta hai
- [ ] **Next** button agla word lata hai; counter (`Word X / 19700`) sahi badhta hai
- [ ] **Save** button word ko Word Book mein daalta hai
- [ ] Page refresh ke baad wahi word wapas aata hai jahan chhoda tha

### Flashcards
- [ ] Card par pehle sirf word dikhta hai
- [ ] Click/tap par flip hokar meaning + example dikhta hai
- [ ] **Yaad hai** dabane par agla card aata hai
- [ ] **Nahi aaya** dabane par word Word Book mein jata hai aur agla card aata hai

### Dictation
- [ ] **Play Word** dabane par word sunaai deta hai, screen par dikhta nahi
- [ ] Sahi likhne par "Sahi" ke saath word + meaning dikhta hai
- [ ] Galat likhne par sahi word + meaning dikhta hai
- [ ] **Next** naya random word lata hai aur input saaf ho jata hai

### Dictionary
- [ ] 2+ letters type karte hi results aane lagte hain
- [ ] Result mein word, phonetics, part of speech, Hindi + Hinglish meaning
      aur example — sab dikhta hai
- [ ] Jo word nahi hai, uspar "Word nahi mila" jaisa saaf message aata hai
- [ ] Search tez hai — type karte waqt page atakna nahi chahiye

### Course
- [ ] A0 se IELTS tak ke saare levels sahi order mein dikhte hain
- [ ] Roz ka 2-ghante ka plan dikhta hai
- [ ] Honest timeline wali line maujood hai

### Word Book
- [ ] Saved aur galti wale words meaning ke saath dikhte hain
- [ ] Khaali Word Book par saaf message aata hai ("Abhi koi word save nahi hai")
- [ ] Refresh ke baad bhi Word Book ke words bache rehte hain

### Progress
- [ ] Words learned ki ginti sahi badhti hai
- [ ] Day streak aaj ke din ke hisaab se sahi hai
- [ ] Typing accuracy percentage sahi calculate hoti hai
- [ ] Browser data clear karne par progress reset ho jata hai (ye expected hai)

## 5. UI, mobile aur accessibility

- [ ] Mobile width (360px) par koi horizontal scroll nahi hai
- [ ] Saare buttons ungli se aaram se dabte hain (chhote target nahi)
- [ ] Nav ke saare views (Learn, Flashcards, Dictation, Dictionary,
      Course, Word Book) khulte hain aur active view highlight hota hai
- [ ] Logo dikhta hai aur uspar `alt` text hai
- [ ] Page ka `<title>` aur meta description sahi hai
- [ ] Text ka contrast padhne layak hai (halka text safed par nahi)
- [ ] Keyboard se Tab dabakar saare buttons/inputs tak pahuncha ja sakta hai
- [ ] Input fields mein autocomplete band hai jahan jawab type hota hai
- [ ] Devanagari text sahi render hota hai — toote hue akshar (boxes) nahi aate

## 6. Browser aur device check

- [ ] Chrome (desktop + Android) — sab modes kaam karte hain
- [ ] Edge — sab modes kaam karte hain
- [ ] Firefox — sab modes kaam karte hain; speech voice available hai ya
      nahi, ye note kiya
- [ ] Safari (iPhone/Mac) — page khulta hai, speech ke liye user tap
      chahiye toh woh flow kaam karta hai
- [ ] Speech (Listen/Dictation) English voice mein bolta hai, rate samajh
      aane layak hai

## 7. Performance

- [ ] Pehla load slow network (Fast 3G throttle) par bhi usable hai
- [ ] 5 JSON parts (kul lagbhag 6.4 MB) load hone ke baad app atakti nahi
- [ ] Dictionary search type karte waqt lag nahi karta
- [ ] Koi bahari font/script page ko block nahi karta

## 8. Privacy aur security

- [ ] Koi analytics, tracker ya third-party script nahi hai
- [ ] Progress sirf `localStorage` mein hai — koi data server par nahi jata
- [ ] Koi API key, password ya personal data code/data mein nahi hai
- [ ] Search results aur meanings screen par dikhate waqt HTML injection
      ka risk check kiya (data apna hai, phir bhi escape karna surakshit hai)
- [ ] README mein privacy wali baat saaf likhi hai

## 9. Docs aur release

- [ ] `README.md` updated hai: English First A0–C2 → IELTS, 19,700 words,
      features, **By Shadab Shaikh**, MIT
- [ ] README ke saare links kaam karte hain (`course/COURSE.md`,
      `docs/QUALITY-CHECK.md`, `LICENSE`, logo)
- [ ] README ka project-structure tree asal files se match karta hai
- [ ] `LICENSE` file maujood hai aur MIT text sahi hai
      (Copyright (c) 2026 Shadab Shaikh)
- [ ] `index.html` ke title/footer mein Shadab Shaikh ka naam sahi hai
- [ ] Deploy ke baad live URL par smoke test: page khula, 19,700 words
      load hue, ek Learn word type karke dekha, ek Dictation suna

## 10. Sign-off

| Check | Naam | Date | Result |
|---|---|---|---|
| Data integrity (Section 2) | | | Pass / Fail |
| Functional modes (Section 4) | | | Pass / Fail |
| Mobile + browsers (Section 5–6) | | | Pass / Fail |
| Docs + license (Section 9) | | | Pass / Fail |

**Release ready tabhi hai jab upar ki har line Pass ho.**

---

*AngreziKeys Quality Check · By Shadab Shaikh · MIT License ·
Roz thoda, roz pakka.*
