// node --test tests/aed.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const aed=require('../p441/aed.js');

function ready(variant){
 const m=aed.create(variant);
 m.input('power');
 m.input('place',115,74);
 m.input('place',218,130);
 assert.equal(m.state.phase,'clear');
 return m;
}

test('AED pads use patient orientation, reject overlap and can be placed in either order',()=>{
 assert.equal(aed.locate(115,74),0);
 assert.equal(aed.locate(218,130),1);
 assert.equal(aed.locate(154,107),-1);
 assert.equal(aed.locate(218,70),-1);
 assert.equal(aed.locate(105,130),-1);
 for(const first of [0,1]){
  const {state:s,input}=aed.create('shock');
  input('place',115,74);assert.equal(s.phase,'off');
  input('power');input('choose',first);
  assert.equal(input('place',154,107),'position');
  assert.deepEqual(s.pads,[null,null]);
  input('place',218,130);
  assert.equal(s.pads[first],1);
  assert.equal(input('place',218,130),'overlap');
  assert.equal(s.phase,'pads');
  input('place',115,74);
  assert.equal(s.pads[1-first],0);
  assert.equal(s.phase,'clear');
 }
});

test('no shock or analysis until people are clear, no shock before recheck',()=>{
 const {state:s,input}=ready('shock');
 input('scanFinished');input('shock');
 assert.equal(s.phase,'clear');
 input('clear');input('shock');
 assert.equal(s.phase,'scan');
 input('scanFinished');input('shock');
 assert.equal(s.phase,'inspect');
 input('inspect');input('shock');
 assert.equal(s.phase,'resume');
 assert.equal(input('touch',218,130),'sternum');
 assert.equal(s.phase,'resume');
 input('touch',154,107);
 assert.equal(s.phase,'done');
 input('power');input('shock');
 assert.equal(s.phase,'done');
});

test('contact invalidates active analysis and any pending shock',()=>{
 for(const steps of [[],['scanFinished'],['scanFinished','inspect']]){
  const {state:s,input}=ready('shock');
  input('clear');for(const step of steps)input(step);
  assert.equal(input('touch'),'contact');
  input('scanFinished');input('inspect');input('shock');
  assert.equal(s.phase,'clear');
  assert.deepEqual(s.pads,[0,1]);
  input('clear');assert.equal(s.phase,'scan');
 }
});

test('non-shockable rhythm prompts immediate CPR, with the pads still attached',()=>{
 const {state:s,input}=ready('no-shock');
 input('clear');input('scanFinished');
 assert.equal(s.phase,'resume');
 input('inspect');input('shock');
 assert.equal(s.phase,'resume');
 input('touch',150,106);
 assert.equal(s.phase,'done');
 assert.deepEqual(s.pads,[0,1]);
});

// Exercise pointer, keyboard and animation lifecycle without a network or a browser.
test('AED interaction handles dragging, tap, backgrounding, analysis and cleanup',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const src=fs.readFileSync(require.resolve('../p441/aed.js'),'utf8');
 for(const variant of ['shock','no-shock']){
  const nodes={},timers=new Map(),listeners={},errors=[],results=[];
  const noop=()=>{};
  let sequence=0;
  const fake=id=>({
   id,style:{},dataset:{},children:[],classList:{add:noop,remove:noop,toggle:noop},
   setAttribute:noop,querySelector:q=>nodes[q.slice(1)],contains(target){return this===target},
   getBoundingClientRect:()=>({left:0,top:0,width:336,height:200}),
   hasPointerCapture:()=>true,setPointerCapture:noop,releasePointerCapture:noop
  });
  const env={
   document:{
    hidden:false,getElementById:id=>nodes[id],
    addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k]
   },
   setTimeout:f=>{timers.set(++sequence,f);return sequence},
   clearTimeout:k=>timers.delete(k),say:noop,stepOkDone:false,cleanup:noop,variant,
   drillError:(st,wrong)=>errors.push(wrong),nextButton:x=>results.push(x),
   exerciseTop(st,title,html){
    for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes[id]=fake(id);
    nodes.aedKeyboard.children=[fake('right'),fake('flank')];
   }
  };
  vm.runInNewContext(src+'\naed({variant});',env);
  const scene=nodes.aedScene;
  const pt=(target,x,y)=>({isPrimary:true,button:0,pointerId:1,target,clientX:x,clientY:y});
  nodes.aedPower.onclick();
  scene.onpointerdown(pt(nodes.aedPad0,33,88));
  scene.onpointermove(pt(scene,115,74));scene.onpointerup(pt(scene,115,74));
  scene.onpointerdown(pt(scene,218,130));scene.onpointerup(pt(scene,218,130));
  assert.equal(nodes.aedLab.dataset.phase,'clear');
  nodes.aedCommand.onclick();assert.equal(timers.size,1);
  scene.onpointerdown(pt(scene,154,107));
  assert.equal(timers.size,0);assert.equal(errors.length,1);
  nodes.aedCommand.onclick();
  env.document.hidden=true;listeners.visibilitychange();
  assert.equal(timers.size,0);env.document.hidden=false;
  nodes.aedCommand.onclick();timers.get(sequence)();
  if(variant==='shock'){
   assert.equal(nodes.aedShock.disabled,true);
   nodes.aedCommand.onclick();assert.equal(nodes.aedShock.disabled,false);
   nodes.aedShock.onclick();
  }
  assert.equal(nodes.aedResume.hidden,false);
  nodes.aedResume.onclick({detail:0});assert.equal(env.stepOkDone,true);
  assert.equal(results.length,1);
  env.cleanup();assert.equal(timers.size,0);assert.deepEqual(listeners,{});
 }
});
