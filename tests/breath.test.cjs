const {test}=require('node:test');
const assert=require('node:assert/strict');
const B=require('../p441/breath.js');
test('cough: distinguish effective coughing and check the effect after each push',()=>{
 const m=B.cough(true),s=m.state;
 assert.equal(m.input('back'),'partial');
 m.input('encourage');assert.equal(m.input('abdomen'),'prepare');
 m.input('prepare');assert.equal(m.input('abdomen'),'back');
 for(let n=0;n<11;n++){
  const action=n>=5&&n<10?'abdomen':'back';
  if(n===5)assert.equal(m.input('back'),'abdomen');
  if(n===10)assert.equal(m.input('abdomen'),'back');
  m.input(action);assert.equal(m.input(action),'check');
  assert.equal(s.total,n+1);assert.ok(s.n>=1&&s.n<=5);
  m.input('check');
 }
 assert.equal(s.phase,'collapse');assert.equal(m.input('back'),'collapse');
 m.input('help');assert.equal(s.phase,'done');
});
test('cough: successful clearance stops the sequence before ten pushes',()=>{
 const m=B.cough(false,'clear');
 m.input('encourage');m.input('prepare');
 for(let n=0;n<10&&m.state.phase!=='clear';n++){
  m.input(n<5?'back':'abdomen');m.input('check');
 }
 assert.equal(m.state.phase,'clear');assert.ok(m.state.total<10);
 assert.equal(m.input('abdomen'),'clear');
 m.input('help');assert.equal(m.state.phase,'done');
});
test('seal: the usable interval starts only after the modeled exhalation',()=>{
 const phase=t=>B.cycle(t).phase;
 assert.deepEqual([0,1799,1800,4499,4500,5999,6000].map(phase),['in','in','out','out','end','end','in']);
 assert.ok(B.cycle(1900).amount>B.cycle(3500).amount);
 assert.equal(B.cycle(4500).amount,0);
});
