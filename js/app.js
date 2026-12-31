// AngreziKeys IELTS — original scratch-built app by Shadab Shaikh. MIT License.
const VIEWS=[['learn','Learn'],['flash','Flashcards'],['dictation','Dictation'],['dictionary','Dictionary'],['course','Course'],['book','Word Book']];
let words=[],idx=0,flashIdx=0,dictWord=null,correct=0,attempts=0;
const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('ak-'+k))??d}catch{return d}},set(k,v){localStorage.setItem('ak-'+k,JSON.stringify(v))}};
$('nav').innerHTML=VIEWS.map(([v,l])=>`<button data-v="${v}" onclick="show('${v}')">${l}</button>`).join('');
function show(v){document.querySelectorAll('.view').forEach(e=>e.classList.remove('on'));$('view-'+v).classList.add('on');
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.v===v));
if(v==='book')renderBook();window.scrollTo({top:document.querySelector('.hero').offsetHeight,behavior:'smooth'})}
async function load(){const parts=[1,2,3,4,5];for(const p of parts){try{const r=await fetch(`data/angrezikeys-ielts-part${p}.json`);words.push(...await r.json())}catch(e){}}
words=words.filter(w=>w.name);$('totalWords').textContent=words.length.toLocaleString('en-IN');
idx=store.get('idx',0)%words.length;render();flashRender();nextDict();renderCourse();updateStats()}
function meaning(w){const h=w.hindi||{};return `${h.devanagari||''} · ${h.hinglish||''}<br><small>${w.english||''}</small>`}
function render(){const w=words[idx];if(!w)return;$('word').textContent=w.name;$('phon').textContent=`/${w.usphone||w.ukphone||''}/ · ${w.pos||''}`;
$('meaning').innerHTML=meaning(w);$('example').textContent=w.example||'';$('typing').value='';$('typing').className='';
$('bar').style.width=((idx%100)+1)+'%';$('counter').textContent=`Word ${idx+1} / ${words.length}`}
function nextWord(){idx=(idx+1)%words.length;store.set('idx',idx);render()}
function speak(){const u=new SpeechSynthesisUtterance(words[idx].name);u.lang='en-GB';u.rate=.85;speechSynthesis.speak(u)}
$('typing').addEventListener('input',e=>{const w=words[idx];attempts++;
if(e.target.value.trim().toLowerCase()===w.name.toLowerCase()){e.target.className='ok';correct++;
const learned=new Set(store.get('learned',[]));learned.add(w.name);store.set('learned',[...learned]);updateStats();
setTimeout(nextWord,450)}else if(w.name.toLowerCase().startsWith(e.target.value.trim().toLowerCase()))e.target.className='';
else{e.target.className='bad';const book=new Set(store.get('book',[]));book.add(w.name);store.set('book',[...book])}});
function saveWord(){const book=new Set(store.get('book',[]));book.add(words[idx].name);store.set('book',[...book]);alert('Saved to Word Book ✓')}
function flashRender(){const w=words[flashIdx%words.length];if(!w)return;$('flashFront').textContent=w.name;
$('flashBack').innerHTML=meaning(w)+`<br><small>${w.example||''}</small>`;$('flashBack').classList.add('hidden')}
function flip(){$('flashBack').classList.toggle('hidden')}
function flashNext(known){if(!known){const b=new Set(store.get('book',[]));b.add(words[flashIdx%words.length].name);store.set('book',[...b])}
flashIdx++;flashRender()}
function nextDict(){dictWord=words[Math.floor(Math.random()*words.length)];$('dictInput').value='';$('dictResult').textContent=''}
function dictate(){if(!dictWord)return;const u=new SpeechSynthesisUtterance(dictWord.name);u.lang='en-GB';u.rate=.8;speechSynthesis.speak(u)}
function checkDict(){const ok=$('dictInput').value.trim().toLowerCase()===dictWord.name.toLowerCase();
$('dictResult').innerHTML=ok?'✓ Sahi! <b>'+dictWord.name+'</b> — '+meaning(dictWord):'✗ Galat. Sahi word: <b>'+dictWord.name+'</b> — '+meaning(dictWord)}
$('search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(q.length<2){$('results').innerHTML='';return}
$('results').innerHTML=words.filter(w=>w.name.toLowerCase().includes(q)).slice(0,30)
.map(w=>`<div><b>${w.name}</b> <small>/${w.usphone||''}/ ${w.pos||''}</small><br>${meaning(w)}<br><i>${w.example||''}</i></div>`).join('')||'<div>Word nahi mila.</div>'});
const COURSE=[['Pre-A1 · Pehle Kadam','Alphabet, numbers, apna introduction. Roz 20 naye words.','Band —'],
['A1 · Basic English','800 words, present tense, roz ki baatein, phone par baat.','Band 3.0'],
['A2 · Roz ka English','1,500 words, past/future, shopping, travel, lab/college words.','Band 4.0'],
['B1 · IELTS Shuruaat','3,000 words, opinions dena, Listening Part 1-2, Reading basics.','Band 5.0'],
['B2 · IELTS Focus','IELTS dictionary, Writing Task 1-2 structure, Speaking Part 1-3.','Band 6.0–6.5'],
['C1 · Advanced','7,000+ words, academic writing, mock tests, galtiyon par kaam.','Band 7.0–8.5']];
function renderCourse(){$('course').innerHTML=COURSE.map(([t,d,b])=>`<div class="level"><h3>${t} <small>· ${b}</small></h3><p>${d}</p></div>`).join('')
+'<div class="level"><h3>Roz ka Plan — 2 Ghante</h3><p>30 min naye words · 30 min listening/dictation · 30 min reading · 30 min speaking/writing. Sach: Band 6.0–6.5 tak 9–12 mahine lagenge, shortcut nahi hai.</p></div>'}
function renderBook(){const book=store.get('book',[]);$('book').innerHTML=book.length?book.slice(-100).map(n=>{const w=words.find(x=>x.name===n);
return `<div><b>${n}</b>${w?' — '+meaning(w):''}</div>`}).join(''):'<div>Abhi koi word save nahi hai. Learn mein ★ Save dabao.</div>'}
function updateStats(){$('learned').textContent=store.get('learned',[]).length;
const today=new Date().toDateString(),last=store.get('lastDay','');let streak=store.get('streak',0);
if(last!==today){streak=(Date.now()-new Date(last||0)<1728e5)?streak+1:1;store.set('streak',streak);store.set('lastDay',today)}
$('streak').textContent=streak;$('accuracy').textContent=attempts?Math.round(correct/Math.max(attempts,1)*100)+'%':'—'}
load();show('learn');
