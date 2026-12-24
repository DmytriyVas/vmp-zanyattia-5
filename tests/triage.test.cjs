// node --test tests/triage.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const start=require('../p441/triage.js');

test('START ends the primary assessment at the first decisive finding',()=>{
 for(const [person,color] of [
  [{walk:true},'green'],
  [{rate:0,resumes:false},'black'],
  [{rate:0,resumes:true},'red'],
  [{rate:36,pulse:true,obeys:true},'red'],
  [{rate:18,pulse:false,obeys:true},'red'],
  [{rate:24,pulse:true,obeys:false},'red'],
  [{rate:18,pulse:true,obeys:true},'yellow']
 ])assert.equal(start.match(person)[0],color);
});
test('the walking command is first and an incorrect tag never advances the scene',()=>{
 const game=start.create(),state=game.s;
 assert.equal(state.stage,'call');
 game.assign('green');assert.equal(state.current,null);
 game.assess();assert.equal(state.current.walk,true);
 assert.ok(game.assign('yellow').why);assert.equal(state.current.tag,null);
 game.assign('green');assert.equal(state.stage,'check');assert.equal(state.correct,0);
});
test('100 rounds cover all findings, valid priorities, changed status and exact handoff totals',()=>{
 let seed=173,seen=new Set();
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let scene=0;scene<100;scene++){
  const game=start.create(random),s=game.s;
  game.assess();game.assign('green');
  assert.ok(s.group.every(p=>p.age>=18));
  for(let i=0;i<6;i++){
   const p=s.current;
   assert.equal(s.stage,'check');assert.equal(s.review,i===5);
   if(s.review)assert.equal(p.tag,'yellow');
   game.assess();
   if(!p.rate){
    seen.add(p.resumes?'resumes':'apnea');
    assert.equal(s.stage,'air');game.assess();
   }else{
    assert.equal(s.stage,'count');game.mark(0);game.mark(0);game.mark(-1);
    assert.equal(s.ticks.length,1);
    for(let k=1;k<p.rate/6;k++)game.mark(k);
    if(p.rate<30){
     assert.equal(s.stage,'pulse');game.assess();
     if(p.pulse){
      assert.equal(s.stage,'command');game.assess();seen.add(p.obeys?'obeys':'confused');
     }else seen.add('poorPerfusion');
    }else seen.add('rapid');
   }
   assert.equal(s.stage,'tag');
   game.assign(start.match(p)[0]);
   if(i===4){
    assert.equal(s.stage,'priority');assert.ok(game.assign('green').why);
    assert.equal(s.stage,'priority');game.assign('red');
    assert.equal(s.stage,'again');game.assess();
   }
  }
  assert.equal(s.stage,'done');assert.equal(s.correct,7);
  const totals=start.counts(s.group);
  assert.equal(totals.red,s.firstPass.red+1);
  assert.equal(totals.yellow,s.firstPass.yellow-1);
  assert.equal(totals.green,1);assert.equal(totals.black,1);
  assert.equal(Object.values(totals).reduce((a,b)=>a+b),6);
 }
 assert.deepEqual([...seen].sort(),['apnea','confused','obeys','poorPerfusion','rapid','resumes']);
});
test('UI completes a mixed drag and tap run, ignoring a drop outside the card',()=>{
 let nodes,summary='',wrong=0,button;
 function control(dataset={}){
  return {dataset,style:{},classList:{add(){},remove(){}},setAttribute(){},setPointerCapture(){},
   getBoundingClientRect:()=>({left:0,right:300,top:0,bottom:100})};
 }
 const context={
  document:{getElementById:id=>nodes[id],querySelectorAll:selector=>selector.includes('breath')?nodes.air:nodes.tags},
  say(){},drillError(){wrong++},stepOkDone:false,cleanup(){},nextButton:text=>{summary=text},
  exerciseTop(st,title,html){
   nodes={'tr-target':control(),'tr-meter':control(),air:[],tags:[]};
   if(html.includes('id="tr-act"'))nodes['tr-act']=control();
   for(const m of html.matchAll(/data-tr-breath="(\d+)"/g))nodes.air.push(control({trBreath:m[1]}));
   for(const m of html.matchAll(/data-tr-tag="(\w+)"/g))nodes.tags.push(control({trTag:m[1]}));
  }
 };
 const code=fs.readFileSync(require.resolve('../p441/triage.js'),'utf8');
 vm.runInNewContext(code+'\ntriage({})',context);
 nodes['tr-act'].onclick();button=nodes.tags.find(b=>b.dataset.trTag==='green');
 const drag=(x,y)=>{
  button.onpointerdown({pointerId:1,isPrimary:true,button:0,clientX:50,clientY:153});
  button.onpointermove({pointerId:1,clientX:x,clientY:y});
  button.onpointerup({pointerId:1,clientX:x,clientY:y});
  button.onclick({detail:1});
 };
 drag(380,90);assert.ok(nodes.tags.includes(button));assert.equal(wrong,0);
 drag(80,90);assert.ok(nodes['tr-act']);
 for(let k=0;k<50&&!summary;k++){
  if(nodes['tr-act'])nodes['tr-act'].onclick();
  else if(nodes.air.length)nodes.air.forEach(b=>b.onclick());
  else for(const b of nodes.tags){const prev=nodes;b.onclick({detail:1});if(nodes!==prev)break}
 }
 assert.ok(context.stepOkDone);assert.match(summary,/повторного огляду/);context.cleanup();
});
