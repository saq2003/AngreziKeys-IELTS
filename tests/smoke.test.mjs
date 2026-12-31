import assert from 'node:assert'; import fs from 'node:fs';
const parts=[1,2,3,4,5].map(p=>JSON.parse(fs.readFileSync(`data/angrezikeys-ielts-part${p}.json`,'utf8')));
const words=parts.flat(); assert.equal(words.length,19700);
assert.equal(new Set(words.map(w=>w.name.toLowerCase())).size,19700);
assert.ok(!/[\u4e00-\u9fff]/.test(JSON.stringify(words)),'no Chinese');
const lessons=JSON.parse(fs.readFileSync('data/course-lessons.json','utf8'));
assert.ok(JSON.stringify(lessons).length>1000);
console.log('smoke ok',words.length);
