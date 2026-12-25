// Гра шукає запис голосу за точним текстом: кожна фраза зі списку має бути в грі слово в слово.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'../p441'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const norm=t=>t.replace(/\s+/g,' ').trim(),forms=t=>[0,1].map(i=>norm(t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>i?b:a)));
test('список озвучення збігається з текстами гри',()=>{
 const have=new Set(),walk=o=>typeof o==='string'?forms(o).forEach(x=>have.add(x)):o&&typeof o==='object'&&Object.values(o).forEach(walk);
 walk(JSON.parse(read('scenarios.json')));
 const html=read('index.html'),js=[...html.matchAll(/src="([\w]+\.js)/g)].flatMap(m=>forms(read(m[1]))).join('\n');
 const lost=Object.entries(JSON.parse(read('voice.json'))).filter(([,v])=>!have.has(norm(v.text))&&!js.includes(norm(v.text)));
 assert.deepEqual(lost.map(([k,v])=>k+': '+v.text),[]);
});
test('список для запису й список гри однакові',()=>assert.equal(fs.readFileSync(path.join(__dirname,'../brief/voice.json'),'utf8'),read('voice.json')));
