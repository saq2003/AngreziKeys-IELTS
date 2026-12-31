// AngreziKeys — English First, Then IELTS. Original scratch-built app by Tuppers. MIT License.
// Interface language: English. Meanings and explanations: Hindi / Hinglish.
'use strict';

/* ============================== Helpers ============================== */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('ak-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ak-' + k, JSON.stringify(v)); } catch { /* private mode */ } }
};
const asArray = v => Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]);
const firstStr = (obj, keys) => {
  for (const k of keys) {
    const v = obj && obj[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
    if (typeof v === 'number') return String(v);
  }
  return '';
};
function speakText(text) {
  if (!text || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB'; u.rate = 0.85;
  speechSynthesis.speak(u);
}

/* ============================== Course path: English First, then IELTS ============================== */
const LEVELS = [
  { code: 'A0', phase: 1, name: 'Absolute Zero', band: 'Before IELTS',
    desc: 'Letters, sounds and your first 300 survival words. Make simple sentences without fear.',
    hint: 'Bilkul zero se shuruaat — akshar, awaaz aur pehle 300 words.',
    meta: ['Weeks 1–4', '300 words', 'First sentences'] },
  { code: 'A1', phase: 1, name: 'Beginner — Daily English', band: 'Before IELTS',
    desc: 'Introduce yourself, shop, travel and talk about your family, work and daily routine.',
    hint: 'Roz ki zindagi English mein — bazaar, safar, parivaar, kaam.',
    meta: ['Months 2–3', '800 words', 'Present + past basics'] },
  { code: 'A2', phase: 1, name: 'Elementary — Say Your Point', band: 'IELTS ≈ 3.5–4.0',
    desc: 'Tell stories, give reasons, make plans and write short paragraphs with confidence.',
    hint: 'Kahani sunana, wajah batana aur plan banana seekho.',
    meta: ['Months 4–5', '1,500 words', 'Opinions with reasons'] },
  { code: 'B1', phase: 2, name: 'Intermediate — IELTS Begins', band: 'IELTS ≈ 4.5–5.0',
    desc: 'The real IELTS format, step by step: academic words, essay structure and cue-card speaking.',
    hint: 'Asli IELTS format shuru — lekin dheere-dheere, bina ghabrahat.',
    meta: ['Months 6–8', '2,500 words', 'All 4 skills, exam shape'] },
  { code: 'B2', phase: 2, name: 'Upper-Intermediate — IELTS Focus', band: 'IELTS ≈ 5.5–6.5',
    desc: 'Exam speed and accuracy: paraphrasing, collocations, timed reading and full mock tests.',
    hint: 'Yahin se zyadaatar visas aur universities ke darwaze khulte hain.',
    meta: ['Months 9–11', '4,000 words', 'Timed mocks'] },
  { code: 'C1', phase: 2, name: 'Advanced — Band 7+', band: 'IELTS ≈ 7.0–7.5',
    desc: 'Precision and range: formal academic writing, dense reading and deep Part 3 discussion.',
    hint: 'Examiner ko impress karne wali natural, saaf English.',
    meta: ['Months 12–14+', '6,000+ words', 'Band 7 craft'] },
  { code: 'C2', phase: 2, name: 'Mastery — Band 8+', band: 'IELTS ≈ 8.0–9.0',
    desc: 'Near-native control: nuance, idiom used with care, and effortless accuracy under pressure.',
    hint: 'English par poori pakad — bareeki aur natural flow ke saath.',
    meta: ['Ongoing mastery', '8,000+ words', 'Nuance + fluency'] }
];
const LEVEL_ORDER = Object.fromEntries(LEVELS.map((l, i) => [l.code, i]));
const isIeltsLevel = code => LEVEL_ORDER[code] >= LEVEL_ORDER.B1;

function renderPath() {
  const done = new Set(store.get('doneLessons', []));
  const phaseHtml = phase => {
    const levels = LEVELS.filter(l => l.phase === phase);
    const head = phase === 1
      ? `<div class="phase-head"><span class="phase-badge">Phase 1</span><h3>English First</h3>
         <p>Build real, usable English from absolute zero. No exam pressure yet —
         <span class="hi-hint">pehle English mazboot karo.</span></p></div>`
      : `<div class="phase-head"><span class="phase-badge">Phase 2</span><h3>Then IELTS</h3>
         <p>Turn your English into a band score: exam technique, timing and mock tests —
         <span class="hi-hint">ab band score ki taiyaari.</span></p></div>`;
    const cards = levels.map(l => {
      const inLevel = lessons.filter(x => x.level === l.code);
      const doneCount = inLevel.filter(x => done.has(x.id)).length;
      const pct = inLevel.length ? Math.round(doneCount / inLevel.length * 100) : 0;
      const progress = inLevel.length
        ? `<div class="level-progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
           <div class="level-meta"><span>${doneCount} / ${inLevel.length} lessons done</span></div>`
        : `<div class="level-meta"><span>Lessons for this level are being prepared</span></div>`;
      return `<button type="button" class="level-card${phase === 2 ? ' ielts' : ''}" data-open-level="${l.code}"
                aria-label="Open ${l.code} lessons — ${esc(l.name)}">
        <span class="node" aria-hidden="true">${l.code.replace('A', '').replace('B', '').replace('C', '') || '0'}</span>
        <span class="level-top"><span class="level-code">${l.code}</span>
          <span class="level-name">${esc(l.name)}</span>
          <span class="level-band">${esc(l.band)}</span></span>
        <span class="level-desc">${esc(l.desc)}<span class="hi-hint">${esc(l.hint)}</span></span>
        <span class="level-meta">${l.meta.map(m => `<span>${esc(m)}</span>`).join('')}</span>
        ${progress}
      </button>`;
    }).join('');
    return `<div class="phase">${head}<div class="path">${cards}</div></div>`;
  };
  $('coursePath').innerHTML =
    phaseHtml(1) +
    `<p class="phase-arrow">English ready? ↓ &nbsp;Now IELTS begins</p>` +
    phaseHtml(2);
}

/* ============================== Lessons: data/course-lessons.json (graceful) ============================== */
// Built-in starter preview, shown only until data/course-lessons.json is available.
const STARTER_LESSONS = [
  { id: 'starter-a0-hello', level: 'A0', title: 'Lesson 1 — Hello! My Name Is…',
    hint: 'Aaj tum apna naam English mein bolna seekhoge.',
    desc: 'Your very first English sentences: greet someone, say your name and where you are from.',
    minutes: 20,
    words: [
      { en: 'hello', sound: 'he-lo', meaning: 'नमस्ते / salaam', example: 'Hello, I am Shadab.', exampleHi: 'Namaste, main Shadab hoon.' },
      { en: 'name', sound: 'naym', meaning: 'नाम / naam', example: 'My name is Shadab.', exampleHi: 'Mera naam Shadab hai.' },
      { en: 'student', sound: 'styoo-dent', meaning: 'विद्यार्थी / vidyarthi', example: 'I am a student.', exampleHi: 'Main ek vidyarthi hoon.' },
      { en: 'friend', sound: 'frend', meaning: 'दोस्त / dost', example: 'He is my friend.', exampleHi: 'Woh mera dost hai.' }
    ],
    grammar: { rule: 'I am + name / job', formula: 'I am + Shadab.  ·  I am + a student.',
      explain: "'I am' ka matlab hai 'main hoon'. Naam ya kaam se pehle hamesha 'I am' lagao.",
      mistake: { wrong: 'Myself Shadab.', right: 'I am Shadab.', why: "'Myself' se sentence shuru nahi hota." } },
    output: { title: 'Speak for 30 seconds', prompt: 'Hello. I am ____. I am from ____. Thank you.',
      hint: 'Phone par record karo aur apni awaaz suno — yahi sabse tez teacher hai.' }
  },
  { id: 'starter-a1-market', level: 'A1', title: 'At the Market — Prices and Shopping',
    hint: 'Bazaar mein daam poochhna aur kharidari karna.',
    desc: 'Ask prices, compare two things and buy what you need — in simple, polite English.',
    minutes: 25,
    words: [
      { en: 'expensive', sound: 'ik-spen-siv', meaning: 'महंगा / mehenga', example: 'This bag is expensive.', exampleHi: 'Yeh bag mehenga hai.' },
      { en: 'cheap', sound: 'cheep', meaning: 'सस्ता / sasta', example: 'That one is cheap.', exampleHi: 'Woh wala sasta hai.' },
      { en: 'price', sound: 'prys', meaning: 'कीमत / keemat', example: 'What is the price?', exampleHi: 'Keemat kya hai?' }
    ],
    grammar: { rule: 'Comparatives: bigger, more expensive', formula: 'A + is + comparative + than + B',
      explain: 'Do cheezon ki tulna karne ke liye comparative use karo: "This bag is more expensive than that one."',
      mistake: { wrong: 'more bigger', right: 'bigger', why: "Ek hi comparative kaafi hai — 'more' dobara mat lagao." } },
    output: { title: 'Role-play', prompt: 'Ask a shopkeeper the price of three things in English.',
      hint: 'Asli dukaan par try karo — galti ho toh bhi koi baat nahi.' }
  },
  { id: 'starter-b1-opinion', level: 'B1', title: 'Giving Your Opinion — IELTS Speaking Part 1',
    hint: 'Apni raay dena: opinion + wajah + example.',
    desc: 'Answer IELTS Speaking questions with more than one line: opinion, reason, example.',
    minutes: 30,
    words: [
      { en: 'opinion', sound: 'o-pin-yun', meaning: 'राय / raay', example: 'In my opinion, cities are exciting.', exampleHi: 'Meri raay mein, sheher romanchak hain.' },
      { en: 'because', sound: 'bi-koz', meaning: 'क्योंकि / kyunki', example: 'I like it because it is quiet.', exampleHi: 'Mujhe pasand hai kyunki yeh shaant hai.' },
      { en: 'for example', sound: 'for ig-zam-pul', meaning: 'उदाहरण के लिए / udaaharan ke liye', example: 'For example, my village has clean air.', exampleHi: 'Udaaharan ke liye, mere gaon ki hawa saaf hai.' }
    ],
    grammar: { rule: 'Opinion + because + example', formula: 'I think … because … . For example, … .',
      explain: 'Sirf jawab mat do — wajah aur example jodo. Examiner ko yahi lamba, saaf jawab pasand aata hai.',
      mistake: { wrong: 'I am agree.', right: 'I agree.', why: "'Agree' khud ek verb hai — uske pehle 'am' nahi lagta." } },
    output: { title: 'Speak for 1 minute', prompt: 'Do you prefer living in a city or a village? Why?',
      hint: 'Ruko mat — word yaad na aaye toh dusre words mein samjhao.' }
  }
];

let lessons = [];
let lessonsSource = 'starter'; // 'file' once data/course-lessons.json loads
let activeLevel = store.get('level', 'ALL');
let activeLessonId = null;

/* --- Flexible normalisation: accept the common shapes a course file may use ---
   [ lesson, … ] · { lessons:[…] } · { levels:[{ id, lessons:[…] }] } ·
   { modules/units/chapters:[{ lessons:[…] }] } · nested combinations.        */
function collectLessons(node, inheritedLevel, out, depth) {
  if (!node || depth > 6) return;
  if (Array.isArray(node)) { node.forEach(n => collectLessons(n, inheritedLevel, out, depth + 1)); return; }
  if (typeof node !== 'object') return;
  const levelHere = normaliseLevel(firstStr(node, ['level', 'cefr', 'level_code', 'id'])) || inheritedLevel;
  const childKeys = ['lessons', 'modules', 'units', 'chapters', 'levels', 'course', 'items', 'data'];
  const hasChildren = childKeys.some(k => Array.isArray(node[k]) || (node[k] && typeof node[k] === 'object'));
  const looksLikeLesson = firstStr(node, ['title', 'title_en', 'name', 'heading']) &&
    ['words', 'vocabulary', 'grammar', 'description', 'desc', 'summary', 'objective', 'objectives',
     'skill_block', 'output_task', 'quick_test', 'questions', 'exercises', 'sections', 'body', 'content']
      .some(k => node[k] != null);
  if (looksLikeLesson && !Array.isArray(node.lessons)) {
    out.push(normaliseLesson(node, levelHere, out.length));
    return;
  }
  if (hasChildren) {
    childKeys.forEach(k => { if (node[k]) collectLessons(node[k], levelHere, out, depth + 1); });
  }
}
function normaliseLevel(raw) {
  const m = String(raw || '').toUpperCase().match(/\b(A0|A1|A2|B1|B2|C1|C2)\b/);
  if (m) return m[1];
  if (/PRE[-\s]?A1|ZERO|BEGINNER.*0/.test(String(raw || '').toUpperCase())) return 'A0';
  return '';
}
function normaliseWord(w) {
  if (typeof w === 'string') return { en: w, sound: '', meaning: '', example: '', exampleHi: '' };
  if (!w || typeof w !== 'object') return null;
  const hindi = (w.hindi && typeof w.hindi === 'object') ? w.hindi : {};
  const meaning = firstStr(w, ['meaning_hi', 'meaning_hindi', 'hindi_meaning', 'hinglish', 'meaning', 'translation_hi', 'translation'])
    || [hindi.devanagari, hindi.hinglish].filter(Boolean).join(' · ');
  const en = firstStr(w, ['en', 'word', 'name', 'term', 'english']);
  if (!en) return null;
  return { en, sound: firstStr(w, ['sound_help', 'sound', 'phonetic', 'pronunciation', 'usphone', 'ukphone']),
    meaning, example: firstStr(w, ['example_en', 'example', 'sentence_en', 'sentence']),
    exampleHi: firstStr(w, ['example_hi', 'example_hinglish', 'sentence_hi']) };
}
function normaliseBlock(b, titleKeys, promptKeys) {
  if (!b) return null;
  if (typeof b === 'string') return { title: '', prompt: b, hint: '' };
  if (typeof b !== 'object') return null;
  const title = firstStr(b, titleKeys);
  const prompt = firstStr(b, promptKeys);
  const hint = firstStr(b, ['prompt_hi', 'hint_hi', 'explain_hi', 'explanation_hi', 'hint', 'note_hi']);
  return (title || prompt || hint) ? { title, prompt, hint } : null;
}
function normaliseLesson(raw, inheritedLevel, index) {
  const title = firstStr(raw, ['title_en', 'title', 'name', 'heading']) || `Lesson ${index + 1}`;
  const level = normaliseLevel(firstStr(raw, ['level', 'cefr', 'level_code'])) || inheritedLevel || 'A0';
  const grammarRaw = raw.grammar;
  const grammar = typeof grammarRaw === 'string'
    ? { rule: grammarRaw, formula: '', explain: '', mistake: null }
    : grammarRaw && typeof grammarRaw === 'object' ? {
        rule: firstStr(grammarRaw, ['rule_en', 'rule', 'title', 'name', 'topic']),
        formula: firstStr(grammarRaw, ['formula', 'structure', 'pattern']),
        explain: firstStr(grammarRaw, ['explain_hi', 'explanation_hi', 'explain', 'explanation', 'note_hi', 'description']),
        mistake: grammarRaw.common_mistake && typeof grammarRaw.common_mistake === 'object' ? {
          wrong: firstStr(grammarRaw.common_mistake, ['wrong', 'incorrect', 'mistake']),
          right: firstStr(grammarRaw.common_mistake, ['right', 'correct', 'fix']),
          why: firstStr(grammarRaw.common_mistake, ['why_hi', 'why', 'reason_hi', 'reason'])
        } : null
      } : null;
  const testRaw = (raw.quick_test && typeof raw.quick_test === 'object') ? raw.quick_test : {};
  const questions = asArray(raw.questions || raw.exercises || raw.practice || testRaw.questions || testRaw.items)
    .map(q => typeof q === 'string' ? { q, a: '', hint: '' } : (q && typeof q === 'object' ? {
        q: firstStr(q, ['question', 'prompt', 'q', 'text']),
        a: firstStr(q, ['answer', 'correct_answer', 'a', 'solution']),
        hint: firstStr(q, ['explain_hi', 'explanation_hi', 'hint_hi', 'hint'])
      } : null))
    .filter(q => q && q.q);
  const sections = asArray(raw.sections || raw.steps || raw.blocks)
    .map(s => (s && typeof s === 'object') ? {
        title: firstStr(s, ['title_en', 'title', 'heading', 'name']),
        body: firstStr(s, ['body', 'text', 'content', 'description', 'explain', 'explanation']),
        hint: firstStr(s, ['explain_hi', 'explanation_hi', 'hint_hi', 'body_hi', 'text_hi']),
        items: asArray(s.items || s.bullets || s.points).map(i =>
          typeof i === 'string' ? i : firstStr(i, ['text', 'en', 'title', 'item'])).filter(Boolean)
      } : null)
    .filter(s => s && (s.title || s.body || s.items.length));
  const order = Number(raw.order ?? raw.day ?? raw.lesson_number ?? index) || index;
  return {
    id: firstStr(raw, ['id', 'slug']) || `${level.toLowerCase()}-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`,
    level, title, order,
    week: firstStr(raw, ['week']), day: firstStr(raw, ['day']),
    hint: firstStr(raw, ['title_hint_hi', 'hint_hi', 'subtitle_hi', 'subtitle', 'hint']),
    desc: firstStr(raw, ['description_en', 'description', 'desc', 'summary', 'intro', 'objective', 'goal']),
    descHi: firstStr(raw, ['description_hi', 'desc_hi', 'summary_hi']),
    minutes: firstStr(raw, ['duration_minutes', 'minutes', 'duration', 'time_minutes', 'estimated_minutes']),
    objectives: asArray(raw.objectives || raw.goals || raw.learning_objectives)
      .map(o => typeof o === 'string' ? o : firstStr(o, ['text', 'en', 'title', 'objective'])).filter(Boolean),
    words: asArray(raw.words || raw.vocabulary || raw.new_words).map(normaliseWord).filter(Boolean),
    grammar: grammar && (grammar.rule || grammar.formula || grammar.explain) ? grammar : null,
    skill: normaliseBlock(raw.skill_block || raw.skill_practice || raw.skill,
      ['title_en', 'title', 'skill', 'type'], ['prompt_en', 'prompt', 'task', 'description', 'instructions']),
    output: normaliseBlock(raw.output_task || raw.output || raw.speaking_task || raw.writing_task,
      ['title_en', 'title', 'type'], ['prompt_en', 'prompt', 'task', 'description']),
    questions, sections,
    body: firstStr(raw, ['body', 'content', 'text'])
  };
}

async function loadLessons() {
  try {
    const r = await fetch('data/course-lessons.json');
    if (!r.ok) throw new Error('not available yet');
    const data = await r.json();
    const found = [];
    collectLessons(data, '', found, 0);
    if (!found.length) throw new Error('no lessons in file yet');
    lessons = found;
    lessonsSource = 'file';
  } catch {
    // File not present yet (or empty): keep the app fully usable with starter previews.
    lessons = STARTER_LESSONS.map((l, i) => normaliseLesson(
      { ...l, title_hint_hi: l.hint, description: l.desc, duration_minutes: l.minutes,
        words: l.words.map(w => ({ en: w.en, sound_help: w.sound, meaning_hi: w.meaning,
          example_en: w.example, example_hi: w.exampleHi })),
        grammar: l.grammar && { rule_en: l.grammar.rule, formula: l.grammar.formula,
          explain_hi: l.grammar.explain, common_mistake: l.grammar.mistake &&
            { wrong: l.grammar.mistake.wrong, right: l.grammar.mistake.right, why_hi: l.grammar.mistake.why } },
        output_task: l.output && { title: l.output.title, prompt_en: l.output.prompt, prompt_hi: l.output.hint } },
      l.level, i));
    lessonsSource = 'starter';
  }
  lessons.sort((a, b) => (LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]) || (a.order - b.order));
  if (!lessons.some(l => l.level === activeLevel) && activeLevel !== 'ALL') activeLevel = 'ALL';
  renderPath(); renderChips(); renderLessonList(); updateStats();
}

/* ============================== Lesson list + viewer ============================== */
function filteredLessons() {
  const q = ($('lessonSearch').value || '').trim().toLowerCase();
  return lessons.filter(l =>
    (activeLevel === 'ALL' || l.level === activeLevel) &&
    (!q || [l.title, l.hint, l.desc, l.level, ...l.words.map(w => w.en + ' ' + w.meaning)]
      .join(' ').toLowerCase().includes(q)));
}
function renderChips() {
  const counts = code => lessons.filter(l => l.level === code).length;
  $('levelChips').innerHTML =
    `<button type="button" data-chip="ALL" class="${activeLevel === 'ALL' ? 'active' : ''}">All levels</button>` +
    LEVELS.map(l => `<button type="button" data-chip="${l.code}" class="${activeLevel === l.code ? 'active' : ''}"
      aria-label="Show ${l.code} lessons">${l.code}${counts(l.code) ? ` · ${counts(l.code)}` : ''}</button>`).join('');
}
function lessonMeta(l) {
  return [l.week && `Week ${l.week}`, l.day && `Day ${l.day}`,
    l.minutes && `${String(l.minutes).replace(/[^0-9]/g, '') || l.minutes} min`,
    l.words.length && `${l.words.length} new words`].filter(Boolean).join(' · ');
}
function renderLessonList() {
  const list = filteredLessons();
  const done = new Set(store.get('doneLessons', []));
  $('lessonStatus').textContent = lessonsSource === 'file'
    ? `${lessons.length} lessons loaded · showing ${list.length}.`
    : `Full lesson library is being prepared — showing ${list.length} starter preview lesson${list.length === 1 ? '' : 's'} so you can begin today.`;
  if (!list.length) {
    $('lessonList').innerHTML = `<div class="empty-state"><b>No lessons here yet</b>
      ${activeLevel === 'ALL' ? 'Try a different search.' : `${activeLevel} lessons are being prepared. Start with an earlier level — every level builds on the one before it.`}
      <span class="hi-hint">Ghabrao mat — pehle wala level pakka karo, yeh bhi aa jayega.</span></div>`;
    $('lessonViewer').innerHTML = `<div class="empty-state"><b>Pick a lesson to begin</b>
      Your lesson will open here: words with Hindi meanings, one grammar rule, practice and a quick test.</div>`;
    activeLessonId = null;
    return;
  }
  if (!list.some(l => l.id === activeLessonId)) activeLessonId = list[0].id;
  $('lessonList').innerHTML = list.map(l => `
    <button type="button" class="lesson-item${l.id === activeLessonId ? ' active' : ''}" data-lesson="${esc(l.id)}">
      <span class="li-top"><span class="li-level${isIeltsLevel(l.level) ? ' ielts' : ''}">${l.level}</span>
        <span class="li-meta">${esc(lessonMeta(l))}</span>
        ${done.has(l.id) ? '<span class="li-done" aria-label="Completed">✓ Done</span>' : ''}</span>
      <h4>${esc(l.title)}</h4>
      ${l.hint ? `<p>${esc(l.hint)}</p>` : ''}
    </button>`).join('');
  renderLessonViewer();
}
function renderLessonViewer() {
  const l = lessons.find(x => x.id === activeLessonId);
  const box = $('lessonViewer');
  if (!l) { box.innerHTML = ''; return; }
  const done = new Set(store.get('doneLessons', []));
  const isDone = done.has(l.id);
  const list = filteredLessons();
  const pos = list.findIndex(x => x.id === l.id);
  const prev = pos > 0 ? list[pos - 1] : null;
  const next = pos >= 0 && pos < list.length - 1 ? list[pos + 1] : null;

  const wordsHtml = l.words.length ? `<div class="lv-section"><h4>New words — Hindi meanings</h4>
    <div class="lv-words">${l.words.map(w => `<div class="lv-word">
      <div class="w-top"><b>${esc(w.en)}</b>${w.sound ? `<span class="sound">(${esc(w.sound)})</span>` : ''}
        <button type="button" class="say" data-speak="${esc(w.en)}" aria-label="Listen to ${esc(w.en)}">🔊 Say it</button></div>
      ${w.meaning ? `<div class="w-meaning">${esc(w.meaning)}</div>` : ''}
      ${w.example ? `<div class="w-example">“${esc(w.example)}”</div>` : ''}
      ${w.exampleHi ? `<div class="w-example-hi">${esc(w.exampleHi)}</div>` : ''}
    </div>`).join('')}</div></div>` : '';

  const grammarHtml = l.grammar ? `<div class="lv-section"><h4>Grammar bite — one rule only</h4>
    ${l.grammar.rule ? `<p><b>${esc(l.grammar.rule)}</b></p>` : ''}
    ${l.grammar.formula ? `<p class="formula">${esc(l.grammar.formula)}</p>` : ''}
    ${l.grammar.explain ? `<p class="hi-hint">${esc(l.grammar.explain)}</p>` : ''}
    ${l.grammar.mistake && (l.grammar.mistake.wrong || l.grammar.mistake.right) ? `<div class="mistake">
      <b>Common mistake:</b>
      ${l.grammar.mistake.wrong ? `<span class="wrong">${esc(l.grammar.mistake.wrong)}</span>` : ''}
      ${l.grammar.mistake.right ? ` → <span class="right">${esc(l.grammar.mistake.right)}</span>` : ''}
      ${l.grammar.mistake.why ? `<br><span class="hi-hint">${esc(l.grammar.mistake.why)}</span>` : ''}
    </div>` : ''}</div>` : '';

  const blockHtml = (title, b) => b ? `<div class="lv-section"><h4>${title}</h4>
    ${b.title ? `<p><b>${esc(b.title)}</b></p>` : ''}
    ${b.prompt ? `<p>${esc(b.prompt)}</p>` : ''}
    ${b.hint ? `<p class="hi-hint">${esc(b.hint)}</p>` : ''}</div>` : '';

  const sectionsHtml = l.sections.map(s => `<div class="lv-section">
    ${s.title ? `<h4>${esc(s.title)}</h4>` : ''}
    ${s.body ? `<p>${esc(s.body)}</p>` : ''}
    ${s.hint ? `<p class="hi-hint">${esc(s.hint)}</p>` : ''}
    ${s.items.length ? `<ul class="lv-list">${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
  </div>`).join('');

  const questionsHtml = l.questions.length ? `<div class="lv-section"><h4>Quick test — check yourself</h4>
    <ol class="lv-list">${l.questions.map(q => `<li>${esc(q.q)}
      ${q.a ? `<details><summary>Show answer</summary><b>${esc(q.a)}</b>
        ${q.hint ? `<br><span class="hi-hint">${esc(q.hint)}</span>` : ''}</details>` : ''}
    </li>`).join('')}</ol></div>` : '';

  box.innerHTML = `
    <div class="lv-head">
      <div class="lv-kicker"><span class="li-level${isIeltsLevel(l.level) ? ' ielts' : ''}">${l.level}</span>
        <span>${esc(LEVELS[LEVEL_ORDER[l.level]].name)}</span>
        ${lessonMeta(l) ? `<span>· ${esc(lessonMeta(l))}</span>` : ''}
        ${isDone ? '<span class="done-badge">✓ Completed</span>' : ''}</div>
      <h3>${esc(l.title)}</h3>
      ${l.hint ? `<p class="lv-hint">${esc(l.hint)}</p>` : ''}
      ${l.desc ? `<p class="lv-desc">${esc(l.desc)}</p>` : ''}
      ${l.descHi ? `<p class="lv-desc hi-hint">${esc(l.descHi)}</p>` : ''}
      ${l.objectives.length ? `<ul class="lv-list">${l.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
    </div>
    ${wordsHtml}${grammarHtml}${sectionsHtml}
    ${l.body && !l.sections.length ? `<div class="lv-section"><p>${esc(l.body)}</p></div>` : ''}
    ${blockHtml('Skill practice', l.skill)}
    ${blockHtml('Speak / write — your output', l.output)}
    ${questionsHtml}
    <div class="lv-nav">
      <button type="button" data-lesson-nav="${prev ? esc(prev.id) : ''}" ${prev ? '' : 'disabled'}>← Previous lesson</button>
      <button type="button" data-toggle-done="${esc(l.id)}">${isDone ? '↩ Mark as not done' : '✓ Mark lesson complete'}</button>
      <button type="button" class="primary" data-lesson-nav="${next ? esc(next.id) : ''}" ${next ? '' : 'disabled'}>Next lesson →</button>
    </div>`;
}
function openLevel(code) {
  activeLevel = code; store.set('level', code);
  activeLessonId = null;
  renderChips(); renderLessonList();
  show('lessons');
}
function openLesson(id) {
  activeLessonId = id;
  renderLessonList();
  if (window.innerWidth <= 860) $('lessonViewer').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ============================== Navigation ============================== */
const VIEWS = [['path', 'Course Path'], ['lessons', 'Lessons'], ['learn', 'Learn Words'],
  ['flash', 'Flashcards'], ['dictation', 'Dictation'], ['dictionary', 'Dictionary'], ['book', 'Word Book']];
$('nav').innerHTML = VIEWS.map(([v, l]) =>
  `<button type="button" data-v="${v}" onclick="show('${v}')">${l}</button>`).join('');
function show(v) {
  document.querySelectorAll('.view').forEach(e => e.classList.remove('on'));
  const el = $('view-' + v);
  if (el) el.classList.add('on');
  document.querySelectorAll('nav button').forEach(b => { const on=b.dataset.v===v; b.classList.toggle('active',on); on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'); });
  if (v === 'book') renderBook();
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ============================== Word practice (dictionary data) ============================== */
let words = [], idx = 0, flashIdx = 0, dictWord = null;
let correct = 0, attempts = 0, countedThisWord = false;

function meaning(w) {
  const h = w.hindi || {};
  const hi = [h.devanagari, h.hinglish].filter(Boolean).join(' · ');
  return `${esc(hi)}${w.english ? `<br><small>${esc(w.english)}</small>` : ''}`;
}
async function loadWords() {
  const parts=await Promise.all([1,2,3,4,5,6,7,8,9].map(async p=>{try{const r=await fetch(`data/angrezikeys-ielts-part${p}.json`);return r.ok?await r.json():[]}catch{return[]}})); parts.forEach(a=>words.push(...a));
  words = words.filter(w => w && w.name);
  if (!words.length) {
    $('word').textContent = 'Word list unavailable';
    $('meaning').innerHTML = 'Please open this app through a local server or hosting so the word files can load.' +
      '<br><small>Lessons and the course path above still work.</small>';
    $('totalWords').textContent = '—';
    return;
  }
  $('totalWords').textContent = words.length.toLocaleString('en-IN');
  idx = store.get('idx', 0) % words.length;
  render(); flashRender(); nextDict(); updateStats();
}
function render() {
  const w = words[idx]; if (!w) return;
  countedThisWord = false;
  $('word').textContent = w.name;
  $('phon').textContent = `/${w.usphone || w.ukphone || ''}/ · ${w.pos || ''}`;
  $('meaning').innerHTML = meaning(w);
  $('example').textContent = w.example || '';
  $('typing').value = ''; $('typing').className = '';
  $('bar').style.width = ((idx % 100) + 1) + '%';
  $('counter').textContent = `Word ${idx + 1} of ${words.length}`;
}
function nextWord() { clearTimeout(window._akT); if (!words.length) return; idx = (idx + 1) % words.length; store.set('idx', idx); render(); }
function speak() { if (words[idx]) speakText(words[idx].name); }
function saveWord() {
  if (!words[idx]) return;
  const book = new Set(store.get('book', [])); book.add(words[idx].name);
  store.set('book', [...book]);
  alert('Saved to your Word Book ✓');
}
$('typing').addEventListener('input', e => {
  const w = words[idx]; if (!w) return;
  const typed = e.target.value.trim().toLowerCase();
  if (typed === w.name.toLowerCase()) {
    e.target.className = 'ok';
    if (!countedThisWord) { attempts++; correct++; countedThisWord = true; }
    const learned = new Set(store.get('learned', [])); learned.add(w.name);
    store.set('learned', [...learned]); updateStats();
    clearTimeout(window._akT); window._akT=setTimeout(nextWord,450);
  } else if (w.name.toLowerCase().startsWith(typed)) {
    e.target.className = '';
  } else {
    e.target.className = 'bad';
    if (!countedThisWord && typed.length >= w.name.length) { attempts++; countedThisWord = true; updateStats(); }
    const book = new Set(store.get('book', [])); book.add(w.name); store.set('book', [...book]);
  }
});

/* Flashcards */
function flashRender() {
  if (!words.length) { $('flashFront').textContent = 'Word list unavailable'; return; }
  const w = words[flashIdx % words.length];
  $('flashFront').textContent = w.name;
  $('flashBack').innerHTML = meaning(w) + (w.example ? `<br><small>${esc(w.example)}</small>` : '');
  $('flashBack').classList.add('hidden');
}
function flip() { $('flashBack').classList.toggle('hidden'); }
function flashNext(known) {
  if (!words.length) return;
  if (!known) {
    const b = new Set(store.get('book', [])); b.add(words[flashIdx % words.length].name);
    store.set('book', [...b]);
  }
  flashIdx++; flashRender();
}

/* Dictation */
function nextDict() {
  if (!words.length) return;
  dictWord = words[Math.floor(Math.random() * words.length)];
  $('dictInput').value = ''; $('dictResult').textContent = '';
}
function dictate() { if (dictWord) speakText(dictWord.name); }
function checkDict() {
  if (!dictWord) return;
  const ok = $('dictInput').value.trim().toLowerCase() === dictWord.name.toLowerCase();
  $('dictResult').innerHTML = (ok ? '✓ Correct! ' : '✗ Not quite. The word was ') +
    `<b>${esc(dictWord.name)}</b> — ${meaning(dictWord)}`;
}

/* Dictionary search */
let searchTimer; $('search').addEventListener('input', e => { clearTimeout(searchTimer); searchTimer=setTimeout(()=>{
  const q = e.target.value.trim().toLowerCase();
  if (q.length < 2) { $('results').innerHTML = ''; return; }
  $('results').innerHTML = words.filter(w => w.name.toLowerCase().includes(q)).slice(0, 30)
    .map(w => `<div><b>${esc(w.name)}</b> <small>/${esc(w.usphone || '')}/ ${esc(w.pos || '')}</small>
      <br>${meaning(w)}${w.example ? `<br><i>${esc(w.example)}</i>` : ''}</div>`).join('')
    || '<div>No word found. Try a shorter spelling.</div>'; },120); });

/* Word Book */
function renderBook() {
  const book = store.get('book', []);
  $('book').innerHTML = book.length
    ? book.slice(-100).reverse().map(n => {
        const w = words.find(x => x.name === n);
        return `<div><b>${esc(n)}</b>${w ? ' — ' + meaning(w) : ''}</div>`;
      }).join('')
    : '<div>Nothing saved yet. In Learn Words, tap “★ Save to Word Book” on any word you want to review.</div>';
}

/* ============================== Stats / streak ============================== */
function updateStats() {
  $('learned').textContent = store.get('learned', []).length;
  $('lessonsDone').textContent = store.get('doneLessons', []).length;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const lastRaw = store.get('lastDay', '');
  let streak = store.get('streak', 0);
  if (lastRaw !== today.toDateString()) {
    const last = lastRaw ? new Date(lastRaw) : null;
    const gapDays = last ? Math.round((today - last) / 864e5) : Infinity;
    streak = gapDays === 1 ? streak + 1 : 1;
    store.set('streak', streak); store.set('lastDay', today.toDateString());
  }
  $('streak').textContent = streak;
  $('accuracy').textContent = attempts ? Math.round(correct / attempts * 100) + '%' : '—';
}

/* ============================== Events ============================== */
document.addEventListener('click', e => {
  const levelBtn = e.target.closest('[data-open-level]');
  if (levelBtn) { openLevel(levelBtn.dataset.openLevel); return; }
  const chip = e.target.closest('[data-chip]');
  if (chip) { activeLevel = chip.dataset.chip; store.set('level', activeLevel); activeLessonId = null;
    renderChips(); renderLessonList(); return; }
  const say = e.target.closest('[data-speak]');
  if (say) { speakText(say.dataset.speak); return; }
  const nav = e.target.closest('[data-lesson-nav]');
  if (nav && nav.dataset.lessonNav) { openLesson(nav.dataset.lessonNav); return; }
  const doneBtn = e.target.closest('[data-toggle-done]');
  if (doneBtn) {
    const done = new Set(store.get('doneLessons', []));
    done.has(doneBtn.dataset.toggleDone) ? done.delete(doneBtn.dataset.toggleDone) : done.add(doneBtn.dataset.toggleDone);
    store.set('doneLessons', [...done]);
    renderPath(); renderLessonList(); updateStats();
    return;
  }
  const item = e.target.closest('[data-lesson]');
  if (item) openLesson(item.dataset.lesson);
});
$('lessonSearch').addEventListener('input', renderLessonList);

/* ============================== Boot ============================== */
renderPath();
renderChips();
show('path');
window.scrollTo(0, 0);
loadLessons();
loadWords();
updateStats();
