import assert from 'node:assert'; import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('data/dictionary-manifest.json','utf8'));
const parts=manifest.parts.map(p=>JSON.parse(fs.readFileSync(`data/${p}`,'utf8')));
const words=parts.flat(); assert.equal(words.length,manifest.total);
assert.equal(new Set(words.map(w=>w.name.toLowerCase())).size,manifest.total);
assert.ok(!/[\u4e00-\u9fff]/.test(JSON.stringify(words)),'no Chinese');
for(const w of words){assert.ok(w.hindi&&w.hindi.devanagari&&w.hindi.hinglish&&w.english&&w.example,w.name);}
const lessons=JSON.parse(fs.readFileSync('data/course-lessons.json','utf8'));
assert.ok(JSON.stringify(lessons).length>1000);
console.log('smoke ok',words.length);
