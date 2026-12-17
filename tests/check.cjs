// Deterministic interaction tests. Run from repository root with node tests/check.cjs.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let tick=0,lastTimer,step;
const noop=()=>{},nodes={},find=s=>nodes[s]??={innerHTML:'',textContent:'',style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};
function storage(){const a={};return {getItem:k=>a[k],setItem:(k,v)=>a[k]=v}}
const ctx=vm.createContext({console,document:{querySelector:find,querySelectorAll:()=>[]},navigator:{},localStorage:storage(),sessionStorage:storage(),location:{hash:''},window:{addEventListener:noop,scrollTo:noop},performance:{now:()=>tick},setTimeout:fn=>lastTimer=fn,clearTimeout:noop,cancelAnimationFrame:noop,requestAnimationFrame:noop,observe:s=>step=s});
const run=s=>vm.runInContext(s,ctx);
run(fs.readFileSync('field/scene.js','utf8').replace('action=step;','observe(step);action=step;')+'\n'+fs.readFileSync('field/play.js','utf8'));
const open=hash=>{ctx.location.hash=hash;step=null;run('route()')};
const evt=([clientX,clientY])=>({clientX,clientY,isPrimary:true,pointerId:1,button:0});
function move(a,b=a,d=30){
 const frame=find('.frame');frame.onpointerdown(evt(a));tick+=d;frame.onpointermove(evt(b));frame.onpointerup(evt(b))
}
function turn(){
 const pad=find('#pad');pad.onpointerdown(evt([90,50]));
 for(let i=0;i<=32;i++)pad.onpointermove(evt([50+40*Math.cos(i/5),50+40*Math.sin(i/5)]));
 pad.onpointerup(evt([90,50]));
}
function complete(k,v=1,slip=false){
 run("put('variant',"+v+")");open('#'+run('linkFor('+JSON.stringify(k)+')')+'/'+k);assert(step);
 let i=0,failed=false,clocks=0;
 while(!find('#play').innerHTML.includes('class="recap"')){
   assert(++i<65,k+' : '+step.text+' '+find('#msg').textContent);
   if(step.kind==='turn')turn();
   else if(step.kind==='form'&&k===1){
    clocks++;find('#stamp input').value=step.text.match(/\d\d:\d\d/)[0];find('#stamp').onsubmit({preventDefault:noop})
   }else if(step.kind==='form')lastTimer();
   else if(step.beat)for(let t=0;t<30;t++)move(step.a,step.a,545);
   else if(slip&&!failed&&step.overlay?.includes('lockEnd')){
    move(step.a,[80,10]);failed=true;assert.equal(step.kind,'turn');assert(find('#msg').textContent.includes('розкрутився'))
   }else move(step.a,step.b||step.a,step.ms||60)
 }
 assert.equal(run('last(key)'),slip?2:3);
 if(k===1)assert.equal(clocks,v===2?2:v===3?0:1);
 assert(find('#play').innerHTML.includes('На головну'));
 console.log('passed',k,k===1?'case '+v+' slip '+slip:'');
}
assert.equal(run('lessons.length'),10);
assert.equal(run('all.length'),24);
for(const id of [1,2,3,4,5,6,7,8,9,10,441,'me','check','profiles']){
 open('#'+id);const html=find('#play').innerHTML;
 assert(html.includes('На головну'));assert(!/march\.html|practicum|урок|z\d+\.html/i.test(html));
}
for(const k of run('all')){open('#'+run('linkFor('+JSON.stringify(k)+')')+'/'+k);assert(find('#play').innerHTML.includes('На головну'));if(step)complete(k)}
for(let i=0;i<5;i++)complete(1,i,true);
run("users.create('Сокіл 1');save(1,3);users.create('Сокіл 2')");assert.equal(run('get(1)'),0);
run("put('exam',{token:'test',results:[],order:[1,8]})");open('#station/test/1');
move([61,82],[44,50]);assert.equal(run("data('exam').fault"),true);
assert(!find('#board').innerHTML.includes('Показати рух'));
run("users.finish(1,true,'test')");assert.equal(run("data('exam').results[0]"),false);
run('users.switchTo(users.ids()[0].id)');assert.equal(run('get(1)'),3);assert.equal(run("data('exam',null)"),null);
console.log('passed shared phone, practice and assessment');


complete(1,1);assert.equal(run('credited(1,1)'),3);assert.equal(run('credited(441,1)'),0);
open('#441/1');run("end('test')");assert.equal(run('credited(441,1)'),3);
for(let i=1;i<=10;i++){
 open('#'+i);for(const k of run('pool('+i+')')){open('#'+i+'/'+k);run("end('test')")}assert(run('passed('+i+')'))
}
open('#');assert(find('#play').innerHTML.includes("10 / 10"));assert(!run('passed(441)'));
console.log('verified separate credits for each session and 441');
