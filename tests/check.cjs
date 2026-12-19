// Deterministic clock and pointer harness for the offline logic. Run with node tests/check.cjs.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let tick=0,lastTimer,step;
const noop=()=>{},nodes={};
function elem(){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},setPointerCapture:noop,hasPointerCapture:()=>false,setAttribute:noop,hasAttribute:()=>false,insertAdjacentHTML:noop,querySelector:s=>find(s),getBoundingClientRect:()=>({left:0,top:0,width:100,height:100,bottom:100,right:100})}}
const find=s=>nodes[s]??=elem(),groups={};
function group(sel){
 if(sel==='.gear')sel='[data-gear]';const prop=sel.match(/^\[data-(\w+)\]$/)?.[1];if(!prop)return [];
 const tags=[...find('#board').innerHTML.matchAll(new RegExp('data-'+prop+'="(.*?)"','g'))].map(x=>x[1]);
 if(!groups[sel]||groups[sel].map(e=>e.dataset[prop]).join()!==tags.join())groups[sel]=tags.map(v=>({...elem(),dataset:{[prop]:v}}));
 return groups[sel]
}
function storage(){const a={};return {getItem:k=>a[k],setItem:(k,v)=>a[k]=v,removeItem:k=>delete a[k]}}
const ctx=vm.createContext({console,document:{querySelector:find,querySelectorAll:group},navigator:{},localStorage:storage(),sessionStorage:storage(),location:{hash:'',replace(v){this.hash=v}},window:{addEventListener:noop,scrollTo:noop},performance:{now:()=>tick},setTimeout:fn=>lastTimer=fn,clearTimeout:noop,clearInterval:noop,cancelAnimationFrame:noop,requestAnimationFrame:noop,observe:s=>step=s});
const run=s=>vm.runInContext(s,ctx);
run(['hub','calls','scene','play'].map(n=>fs.readFileSync('field/'+n+'.js','utf8')).join('\n').replace('action=step;','observe(step);action=step;').replace('const part=parts[i];','const part=parts[i];observe(part);'));
const open=hash=>{ctx.location.hash=hash;step=null;run('route()')};
const evt=([clientX,clientY])=>({clientX,clientY,isPrimary:true,pointerId:1,button:0});
function move(a,b=a,d=30){
 const frame=find('.frame');frame.onpointerdown(evt(a));tick+=d;frame.onpointermove?.(evt(b));frame.onpointerup(evt(b))
}
function turn(){
 const pad=find('#pad');pad.onpointerdown(evt([90,50]));
 for(let i=0;i<=32;i++)pad.onpointermove(evt([50+40*Math.cos(i/5),50+40*Math.sin(i/5)]));
 pad.onpointerup(evt([90,50]));
}
function gear(k){const b=group('[data-gear]').find(e=>e.dataset.gear===k);assert(b,k);b.onclick()}
function complete({slip=false,reload=false,wrong=false,tip=false,early=false}={}){
 let i=0,failed=false,clocks=0,decisions=0,checked=false;
 while(!find('#play').innerHTML.includes('class="recap"')){
  assert(step,ctx.location.hash);
  assert(++i<70,ctx.location.hash+' : '+step.text+' '+find('#msg').textContent);
  if(reload&&i%3===0){open(ctx.location.hash);assert(step)}
  if(step.tool){
   if(tip&&!checked){find('#helpCall').onclick();checked=true}
   gear(step.tool);move(step.zone,step.zone,step.ms||70)
  }else if(step.kind==='turn')turn();
  else if(step.kind==='form'&&step.controls?.includes('data-care')){
   const phase=run('recall.cat.phase').split('-')[1],select=k=>group('[data-care]').find(e=>e.dataset.care===k).onclick();
   if(wrong&&!failed){select(phase==='pulse'?'second':'pulse');failed=true;assert.equal(run('errors'),1)}
   select(early&&phase==='turn'?'second':phase);decisions++
  }else if(step.kind==='form'&&step.controls?.includes('stamp')){
   clocks++;find('#stamp input').value=step.text.match(/\d\d:\d\d/)[0];find('#stamp').onsubmit({preventDefault:noop})
  }else if(step.kind==='form')lastTimer();
  else if(step.beat)for(let t=0;t<30;t++)move(step.a,step.a,545);
  else if(slip&&!failed&&step.overlay?.includes('lockEnd')){
   move(step.a,[80,10]);failed=true;assert.equal(step.kind,'turn');assert(find('#msg').textContent.includes('розкрутився'))
  }else move(step.a,step.b||step.a,step.ms||60)
 }
 assert(find('#play').innerHTML.includes('На головну'));
 const last=run("data('log')[0]");
 assert.equal(last.st,failed||checked?2:3);
 if(last.k===1)assert(decisions>0);
 return last
}
assert.equal(run('lessons.length'),10);
assert.equal(run('all.length'),25);
for(const id of [1,2,3,4,5,6,7,8,9,10,441,'me','check','profiles','lessons']){
 open('#'+id);const html=find('#play').innerHTML;
 assert(html.includes('На головну'));assert(!/march\.html|practicum|урок|z\d+\.html/i.test(html));
}
const enter=k=>open('#'+run('linkFor('+JSON.stringify(k)+')')+'/'+k);
for(const k of run('all')){
 enter(k);assert(find('#play').innerHTML.includes('На головну'));if(step)complete();
 console.log('launched',k)
}
for(let i=0;i<5;i++)for(const opts of [{slip:true},{reload:true},{wrong:true},{early:true}]){
 run("put('variant',"+i+")");enter(1);const r=complete(opts);assert.equal(r.err,opts.slip||opts.wrong?1:0)
}
console.log('passed 20 branching tourniquet runs');
for(const c of run('Object.keys(incidents)')){
 run("put('run_call_live',{caseId:'"+c+"'})");open('#call');const test=complete({reload:true,tip:true});
 assert(test.call);assert.equal(test.tips,1);assert.equal(run("data('challenge',null)"),null);
 console.log('passed',c,'with resume')
}
run("users.create('Сокіл 1');save(1,3);users.create('Сокіл 2')");assert.equal(run('get(1)'),0);
run("put('exam',{token:'test',results:[],order:[1,8]})");open('#station/test/1');
move([61,82],[44,50]);assert.equal(run("data('exam').fault"),true);
assert(!find('#board').innerHTML.includes('Показати рух'));
open('#station/test/1');assert.equal(run('errors'),1);
run("users.finish(1,true,'test')");assert.equal(run("data('exam').results[0]"),false);
run('users.switchTo(users.ids()[0].id)');assert.equal(run('get(1)'),3);assert.equal(run("data('exam',null)"),null);
enter(1);complete();assert.equal(run('credited(1,1)'),3);assert.equal(run('credited(441,1)'),0);
open('#441/1');complete();assert.equal(run('credited(441,1)'),3);
for(let i=1;i<=10;i++){
 open('#'+i);for(const k of run('pool('+i+')')){open('#'+i+'/'+k);run("end('test')")}assert(run('passed('+i+')'))
}
open('#');assert(find('#play').innerHTML.includes("10 / 10"));assert(!run('passed(441)'));
console.log('passed separate device profiles, assessment and credits for 10 sessions + 441');

