// node --test tests/p441.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../p441/practice.js');
const {story,scenarios}=require('../p441/scenarios.json');
const find=id=>scenarios.find(x=>x.id===id);
test('all story routes, frames, actions and briefings are playable',()=>{
 assert.equal(story.ch.length,14);
 assert.equal(new Set(story.ch.map(x=>x.id)).size,14);
 for(const c of story.ch){
  const sc=find(c.id);
  assert.equal(c.choice[1].length,2);
  const images=new Set(sc.frames.map(x=>x[0]));
  for(const st of sc.steps){
   assert.ok(images.has(st.f),sc.id+'/'+st.f);
   assert.equal(st.o.filter(o=>o[1]).length,1);
   for(const o of st.o){assert.ok(o[0]&&o[2]&&o[3]);if(o[4])assert.ok(images.has(o[4]),o[4])}
  }
 }
});
test('rhythm is a single explicit step even after translation',()=>{
 for(const [id,n] of [['slr',30],['slrdity',15]]){
  const s=find(id);
  const l=P.list({...s,steps:s.steps.map(st=>({...st,q:'updated text'}))});
  assert.deepEqual(l.filter(x=>x.drill).map(x=>x.rhythm),[n]);
  assert.equal(l.length,s.steps.length+1);
 }
 assert.equal(P.list(find('krov')).filter(x=>x.drill==='band').length,1);
});
test('half-star hints accumulate independently of errors',()=>{
 assert.deepEqual([0,1,2,3,4,5,6,8].map(n=>P.points(0,n)),[3,2.5,2,1.5,1,.5,0,0]);
 assert.deepEqual([0,1,2,3,4,5,6].map(n=>P.points(n,1)),[2.5,1.5,1.5,.5,.5,0,0]);
});
test('profiles are scoped by normalized student, group and mode',()=>{
 const key=(n,gr,mode='story')=>P.profileKey({n,gr},mode);
 assert.equal(key(' ТеСт  А ','І-Б '),key('тест а','і-б'));
 assert.equal(new Set([key('A','1'),key('B','1'),key('A','2'),key('A','1','free')]).size,4);
});
test('both cadence boundaries pass, irregular, paused and fast tapping fail',()=>{
 const beat=d=>P.cadence(Array.from({length:15},(_,i)=>i*d)).ok;
 assert.deepEqual([499,500,545,600,601].map(beat),[false,true,true,true,false]);
 assert.equal(P.cadence([0,400,1100,1500,2200]).ok,false);
 assert.equal(P.cadence([0,500,1000,1500,2500,3000,3500,4000,4500,5000]).ok,false);
});
test('placement, joint exclusion and a loose windlass',()=>{
 for(const w of [7,8,9,10]){
  for(let i=0;i<=34;i++){
   const t=P.tourniquet(w,'single',.7);t.state.pos=i;t.place();
   assert.equal(t.state.phase==='belt',i>=w+5&&i<=w+7);
  }
 }
 const t=P.tourniquet(9,'single',.55),s=t.state;
 s.pos=15;t.place();t.move(1);t.move(.2);assert.ok(t.lock());t.move(.5);
 assert.equal(s.bleeding,false);assert.ok(t.check());assert.equal(s.bleeding,true);
 t.move(.8);t.lock();t.check();assert.equal(s.phase,'record');
});
test('continued bleeding requires reassessment and a second proximal band',()=>{
 const t=P.tourniquet(9,'double',.55),s=t.state;
 s.pos=15;t.place();t.move(1);t.move(1);t.lock();t.check();
 assert.equal(s.phase,'next');assert.equal(s.bleeding,true);t.add();
 for(const bad of [10,15,17,29]){s.pos=bad;assert.ok(t.place())}
 s.pos=19;t.place();t.move(1);t.move(.8);t.lock();t.check();
 assert.equal(s.first,15);assert.equal(s.phase,'record');assert.equal(s.bleeding,false);
});
