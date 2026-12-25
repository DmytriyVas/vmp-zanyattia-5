// Обов'язкова дія: без жодного поштовху розділ не може бути зарахований.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'../p441',f),'utf8');
test('бездіяльність при непрохідності обмежує оцінку',()=>{
 assert.match(read('obstruct.js'),/if\(!S\.total\)\{drillError\([\s\S]*?errs\.at\(-1\)\.must=true\}/);
 assert.match(read('game.js'),/errs\.some\(x=>x\.must\)\?1:3/);
});
test('кадри «до» існують і відрізняються від кадрів-відповідей',()=>{
 for(const s of JSON.parse(read('scenarios.json')).scenarios)for(const st of s.steps)if(st.b){
  assert.notEqual(st.b,st.f,s.id);
  assert.ok(fs.existsSync(path.join(__dirname,'../field/p441',s.id,st.b+'.webp')),s.id+'/'+st.b);
 }
});
