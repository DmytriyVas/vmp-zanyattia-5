// Deterministic clock and pointer harness for the offline logic. Run with node tests/check.cjs.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let tick=0,lastTimer,step;
const noop=()=>{},nodes={};
function elem(){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty:noop},classList:{contains:()=>false,add:noop,remove:noop,toggle:noop},setPointerCapture:noop,hasPointerCapture:()=>false,setAttribute:noop,hasAttribute:()=>false,insertAdjacentHTML:noop,remove:noop,querySelector:s=>find(s),getBoundingClientRect:()=>({left:0,top:0,width:100,height:100,bottom:100,right:100})}}
const find=s=>nodes[s]??=elem(),groups={};
function group(sel){
 if(sel==='.gear')sel='[data-gear]';const prop=sel.match(/^\[data-(\w+)\]$/)?.[1];if(!prop)return [];
 const tags=[...find(['pick','set'].includes(prop)?'#play':'#board').innerHTML.matchAll(new RegExp('data-'+prop+'="(.*?)"','g'))].map(x=>x[1]);
 if(!groups[sel]||groups[sel].map(e=>e.dataset[prop]).join()!==tags.join())groups[sel]=tags.map(v=>({...elem(),dataset:{[prop]:v}}));
 return groups[sel]
}
function storage(){const a={};return {getItem:k=>a[k],setItem:(k,v)=>a[k]=v,removeItem:k=>delete a[k]}}
const ctx=vm.createContext({console,document:{querySelector:find,querySelectorAll:group},navigator:{},localStorage:storage(),sessionStorage:storage(),location:{href:'https://example.test/play.html?v=41#share',hash:'',replace(v){this.hash=v}},window:{addEventListener:noop,scrollTo:noop},performance:{now:()=>tick},setTimeout:fn=>lastTimer=fn,clearTimeout:noop,clearInterval:noop,cancelAnimationFrame:noop,requestAnimationFrame:noop,observe:s=>step=s});
const run=s=>vm.runInContext(s,ctx);
run(['hub','calls','motion','scene','ward','logistics','guide','series','rescue','breath','max','lab','coach','play'].map(n=>fs.readFileSync('field/'+n+'.js','utf8')).join('\n').replace('action=step;','observe(step);action=step;').replace('const part=parts[i];','const part=parts[i];observe(part);'));
// Original proficiency suite runs in independent mode. The exercise below
// also tests the default setting of a newly created profile.
let forceSolo=true;
const open=hash=>{if(forceSolo)run("put('showGestures',false)");ctx.location.hash=hash;step=null;run('route()')};
const evt=([clientX,clientY])=>({clientX,clientY,isPrimary:true,pointerId:1,button:0});
function move(a,b=a,d=30){
 const frame=find('.frame');frame.onpointerdown(evt(a));tick+=d;frame.onpointermove?.(evt(b));frame.onpointerup(evt(b))
}
function turn(){
 const pad=find('#pad');pad.onpointerdown(evt([90,50]));
 for(let i=0;i<=32;i++)pad.onpointermove(evt([50+40*Math.cos(i/5),50+40*Math.sin(i/5)]));
 pad.onpointerup(evt([90,50]));
}
function dial(value){
 for(const v of [...String(value),'ok'])group('[data-digit]').find(e=>e.dataset.digit===v).onclick()
}
function gear(k){const b=group('[data-gear]').find(e=>e.dataset.gear===k);assert(b,k);b.onclick()}
function complete({direct=false,expectStars,slip=false,reload=false,wrong=false,tip=false,early=false}={}){
 let i=0,failed=false,clocks=0,decisions=0,checked=false;
 while(!find('#play').innerHTML.includes('class="recap"')){
  assert(step,ctx.location.hash);
  assert(++i<70,ctx.location.hash+' : '+step.text+' '+find('#msg').textContent);
  if(reload&&i%3===0){open(ctx.location.hash);assert(step)}
  if(step.entry){
   find('#stamp input').value=step.entry;find('#stamp').onsubmit({preventDefault:noop})
  }else if(step.dial||step.count){
   if(tip&&!checked){find('#helpCall').onclick();checked=true}
   dial(step.count||112)
  }else if(step.cars){
   if(!direct)gear('vehicle');if(!run('recall.carSide'))move([25,54]);move([80,55])
  }else if(step.tool){
   if(tip&&!checked){find('#helpCall').onclick();checked=true}
   if(direct){
    assert(find('#callClue').innerHTML.includes('moveCue'),step.tool);
    assert(!find('#board').innerHTML.includes('Показати цей крок'))
   }else gear(step.tool);
   move(step.zone,step.swipe||step.zone,step.ms||70)
  }else if(step.device){
   if(step.device==='clear'){find('#clearTeam').onclick();lastTimer()}
   else find(step.device==='on'?'#power':'#shock').onclick()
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
 assert.equal(last.st,expectStars??(failed||checked?2:3));
 if(last.k===1)assert(decisions>0);
 return last
}
assert.equal(run('lessons.length'),10);
assert.equal(run('all.length'),26);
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


function boardButton(type,value){
 const b=group('[data-'+type+']').find(el=>el.dataset[type]===String(value));assert(b,'missing '+type+' '+value);b.onclick({detail:0})
}
assert.equal(run('startPath({walk:false,rpm:30,radial:true,obeys:true}).tag'),1);
assert.equal(run('startPath({walk:false,rpm:31,radial:true,obeys:true}).seen.length'),2);
function doWard(wrong){
 for(let p=0;p<4;p++){
  const person=run('recall.rounds[recall.pos]');
  const count=person.walk?1:person.rpm>30?2:!person.radial?3:4;
  const tag=count===1?2:count<4||!person.obeys?0:1;
  if(wrong&&p===0)boardButton('ribbon',tag);
  for(let t=0;t<count;t++){
   boardButton('test',t);open(ctx.location.hash);
   assert.equal(run('recall.tested'),t+1);assert.equal(run('recall.rounds[recall.pos].img'),person.img)
  }
  if(wrong&&count===1)boardButton('test',1);
  boardButton('ribbon',tag);open(ctx.location.hash);assert(run('recall.tagged'));
  find('#further').onclick()
 }
 assert.equal(run("data('log')[0].err"),wrong?2:0)
}
function doKit(wrong){
 for(let p=0;p<4;p++){
  const dest=run('recall.batch[recall.pos]%2');boardButton('bin',dest);assert(!run('recall.packed'));
  find('.frame').onpointerdown(evt([50,50]));find('.frame').onpointerup();open(ctx.location.hash);
  if(wrong&&p===2)boardButton('bin',1-dest);
  boardButton('bin',dest);assert(run('recall.packed'));find('#further').onclick()
 }
 assert.equal(run("data('log')[0].err"),wrong?1:0)
}
for(const k of ['triage','repeat','kit'])for(const wrong of [true,false]){enter(k);if(k==='kit')doKit(wrong);else doWard(wrong)}
console.log('passed START and re-triage, magnification, reject, resume');


open('#share');assert.equal(run('courseLinks().length'),11);assert.equal(run("courseLinks()[10][1]"),"https://example.test/play.html#441");
open('#logbook');assert(find('#play').innerHTML.includes('Сокіл 1'));assert(!find('#play').innerHTML.includes('Сокіл 2'));
console.log('passed lecture links and profile report');

for(const k of ['chem','camp']){
 const routeMap=k==='chem'?[0,1,1,2,0,2]:[0,2,3,1,0,2];
 enter(k);
 for(let i=0;i<6;i++){
  const correct=routeMap[run('recall.order['+i+']')];
  if(!i)boardButton('area',(correct+1)%3);
  boardButton('area',correct);
  if(i<5){open(ctx.location.hash);assert.equal(run('recall.index'),i+1)}
 }
 assert.equal(run("data('log')[0].err"),1)
}
for(const k of ['supply','water']){
 const each=k==='water'?3:2;enter(k);
 const {count,have,change}=run('recall.job');
 find('#dispatchLoad').onclick();
 for(let i=0;i<2;i++){
  const diff=i?each*change:count*each-have;
  for(let j=0;j<Math.abs(diff);j++)boardButton(diff<0?'minus':'plus',2);
  open(ctx.location.hash);assert.equal(run('recall.round'),i);find('#dispatchLoad').onclick()
 }
 assert.equal(run("data('log')[0].err"),1)
}
enter('meter');
for(let i=0;i<3;i++){
 const submit=()=>find('#doseForm').onsubmit({preventDefault:noop});
 find('#readDose').onclick();submit();for(let j=0;j<3;j++)lastTimer();
 find('#doseForm input').value=find('#value').textContent;submit();
 if(i<2){open(ctx.location.hash);assert.equal(run('recall.readingsLog.length'),i+1)}
}
assert.equal(run("data('log')[0].err"),3);
console.log('passed receiving, adjusted orders and dose meter');
open('#check');find('#newExam').onclick();
for(const k of run("data('exam').order")){
 open('#station/'+run("data('exam').token")+'/'+k);
 if(k==='triage')doWard(false);
 else if(k==='kit')doKit(false);
 else complete({reload:true})
}
assert(run("data('exam').results.length===7 && data('exam').results.every(Boolean)"));
console.log('passed 7-station exam from start to finish');


open('#calls');assert.equal(run('caseDeck.length'),18);
for(const c of run('caseDeck.map(x=>x[0])')){
 open('#call/'+c);
 assert.equal(run('recall.caseId'),c);const result=complete({reload:true});
 assert.equal(result.scenario,c);assert(find('#play').innerHTML.includes('#profiles/call/'+c));
 assert.equal(run("data('caseBest_"+c+"')"),3)
}
open('#call/thrust');
gear(step.tool);move(step.zone,step.zone,step.ms);open('#call/arrest');
assert.equal(run('recall.stage'),0);
open('#call/thrust');assert.equal(run('recall.stage'),1);
open('#profiles/call/thrust');find('#nick').value='Сокіл 3';find('#newPlayer').onsubmit({preventDefault:noop});
assert.equal(ctx.location.hash,'call/thrust');open('#call/thrust');assert.equal(run('recall.stage'),0);assert.equal(run('users.name()'),'Сокіл 3');
enter('tempo');for(let j=0;j<30;j++){tick+=545;find('.beat').onpointerdown(evt([50,50]))}
assert.equal(run("data('log')[0].st"),3);assert.equal(run("data('log')[0].k"),'tempo');
console.log('passed all 18 direct calls, switching phones between students, and rhythm exercise');


// Play every required task via its own controls from an empty profile, with no credit stubs.
run("users.create('Перевірка 4')");
let countCompleted=0;
for(const l of [1,2,3,4,5,6,7,8,9,10,441]){
 for(const k of run('pool('+l+')')){
  open('#'+l+'/'+k);assert.equal(run('credited(id,key)'),0);
  if(step)complete({reload:true});
  else if(k==='kit')doKit(false);
  else if(k==='triage'||k==='repeat')doWard(false);
  else if(k==='tempo'){
   for(let j=0;j<30;j++){tick+=545;find('.beat').onpointerdown(evt([50,50]))}
  }else if(k==='chem'||k==='camp'){
   const ids=k==='chem'?[0,1,1,2,0,2]:[0,2,3,1,0,2];
   for(let i=0;i<6;i++)boardButton('area',ids[run('recall.order['+i+']')])
  }else if(k==='meter'){
   for(let i=0;i<3;i++){
    find('#readDose').onclick();for(let j=0;j<3;j++)lastTimer();
    find('#doseForm input').value=find('#value').textContent;find('#doseForm').onsubmit({preventDefault:noop})
   }
  }else if(k==='supply'||k==='water'){
   const each=k==='water'?3:2,{count,have,change}=run('recall.job');
   for(const delta of [count*each-have,each*change]){
    for(let j=0;j<Math.abs(delta);j++)boardButton(delta<0?'minus':'plus',2);
    find('#dispatchLoad').onclick()
   }
  }else assert.fail(k);
  assert.equal(run('credited(id,key)'),3,l+'/'+k);
  assert.equal(run('data("log")[0].k'),k);countCompleted++
 }
 assert(run('passed('+l+')'));
}
assert.equal(countCompleted,50);
assert.equal(run('progressTotal()'),10);
assert.equal(run('all.filter(get).length'),26);
assert.equal(run('aid.length'),15);
console.log('passed full simulated course · 50/50 completed through controls, 26 skills, 10 sessions, 15 civilian tasks');
for(const mode of [0,1,2]){
 run("put('packRound',"+mode+")");enter(2);
 move(step.a,step.a,step.ms);
 for(let j=0;j<3;j++)move(step.a,step.b);
 assert.equal(step.ms,mode===1?10000:3000);move(step.a,step.a,200);
 assert.equal(run('errors'),1);
 open(ctx.location.hash);assert.equal(run('errors'),1);run('restart()');complete({reload:true})
}
console.log('passed packing variants, short pressure detection, new attempt and resume');


run("users.create('Лелека 45');put('variant',2)");
enter(1);const original=complete({slip:true});
assert.equal(original.details.seed.initialMode,2);
open('#me');assert(find('#play').innerHTML.includes('#review/'+original.at));
open('#review/'+original.at);assert(find('#play').innerHTML.includes('Вороток розкрутився'));
open('#1/1');move(step.a,step.b);const normalRun=run('attemptId');
assert.equal(run('recall.cat.phase'),'pull');
open('#repeat/'+original.at);
assert.equal(run('errors'),0);assert.equal(run('recall.cat.mode'),2);
assert.equal(run('recall.cat.phase'),'place');
const fix=complete({reload:true});assert.equal(fix.details.previous.err,1);
assert.equal(fix.err,0);assert(find('#play').innerHTML.includes('Помилки　1 → 0'));
assert.equal(run('data('+JSON.stringify(normalRun)+').cat.phase'),'pull');
open('#call/stroke');const stroke=complete({reload:true});
open('#repeat/'+stroke.at);assert.equal(run('recall.onset'),stroke.details.seed.onset);assert.equal(run('recall.arm'),stroke.details.seed.arm);complete();
run("put('exam',{token:'verify45',results:[],order:[4],shock:false})");open('#station/verify45/4');
const station=complete();assert.equal(station.details.seed.shock,false);
open('#repeat/'+station.at);assert.equal(run('recall.shock'),false);complete();
assert.equal(run('credited(8,4)'),0);assert.equal(run("data('exam').results.length"),1);
run("users.create('Беркут 45')");open('#review/'+original.at);
assert(find('#play').innerHTML.includes('Спроба недоступна'));assert(!find('#play').innerHTML.includes('Вороток'));
run('users.switchTo(users.ids().at(-2).id)');
for(let i=0;i<13;i++){enter('tempo');for(let j=0;j<30;j++){tick+=545;find('.beat').onpointerdown(evt([50,50]))}}
assert.equal(run("data('log').filter(x=>x.details).length"),12);assert(!run('reviewById("'+original.at+'")'));
console.log('passed local debrief, repeat variant and comparison, existing run preserved, exam isolation, profile isolation and retention');


// The device arrives even if the trainee's first 30 compressions missed the tempo.
function reachAnalysis(shock,tempo=545){
 run("put('aedNext',"+shock+")");enter(4);move(step.a);
 for(let j=0;j<30;j++)move(step.a,step.a,tempo);
 assert.equal(step.device,'on');find('#power').onclick();
 for(let i=0;i<2;i++)move(step.a,step.b);
 assert.equal(step.device,'clear');
}
reachAnalysis(true,360);
assert.equal(run('errors'),1);assert(run('recall.rhythmDrill'));
find('#clearTeam').onclick();
const during=evt([50,64]);
find('.frame').onpointerdown(during);assert.equal(run('errors'),2);
find('.frame').onpointerup(during);lastTimer();assert.equal(step.device,'shock');
find('.frame').onpointerdown(during);find('#shock').onclick();
assert.equal(step.device,'shock');find('.frame').onpointerup(during);
find('#shock').onclick();move(step.a);
assert(find('#play').innerHTML.includes('Відпрацювати ритм'));
reachAnalysis(false);
find('#clearTeam').onclick();lastTimer();assert(!step.device);
find('#shock').onclick();assert.equal(run('errors'),1);move(step.a);
assert.equal(run("data('log')[0].err"),1);
console.log('passed AED hand contact, interrupted analysis, safe shock and no shock, prompt AED despite bad cadence');


function applyPart(){
 gear(step.tool);move(step.zone,step.swipe||step.zone,step.ms||100)
}
for(const ankleFirst of [true,false]){
 open('#call/trail');assert.equal(step.photo,48);
 applyPart();applyPart();
 const x=ankleFirst?71:13,other=84-x;
 gear('strip');move([x,39],[x,50]);assert(step.first);
 move([x,39],[x,63]);open('#call/trail');
 assert.equal(step.zone[0],other);assert(!step.first);
 gear('strip');move([x,39],[x,61]);assert.equal(run('errors'),2);
 move([other,39],[other,79]);assert.equal(step.photo,49);
 applyPart();open('#call/trail');assert.equal(step.tool,'notify');
 applyPart();assert.equal(step.tool,'adjust');assert.equal(step.zone[0],other);
 applyPart();assert.equal(step.tool,'pulse');applyPart();assert.equal(step.tool,'report');
 const r=complete({expectStars:1});assert.equal(r.err,3);assert.equal(r.scenario,'trail');
 open('#repeat/'+r.at);assert.equal(run('recall.tight'),undefined);
 assert.equal(complete().err,0)
}
open('#call/forest');applyPart();applyPart();
gear('heat');move([13,52],[92,53]);assert.equal(run('errors'),1);
applyPart();assert.equal(step.photo,51);assert.equal(complete({reload:true,expectStars:2}).err,1);
console.log('passed both splint strap orders, slack, excess tension, correction, pulse checks, replay and cold exposure');

open('#call/bridge');
dial('000');assert(step.dial);assert.equal(run('errors'),1);
dial(103);assert.equal(run('recall.dialed'),'103');applyPart();
gear('vehicle');move([83,51]);move([83,51]);assert.equal(run('errors'),2);
open('#call/bridge');assert.equal(run('recall.carSide'),2);
gear('vehicle');move([22,54]);applyPart();applyPart();assert.equal(step.count,2);
dial(1);assert.equal(run('errors'),3);dial(2);complete({expectStars:1});
open('#call/kitchen');applyPart();applyPart();assert(step.cool);
gear('ice');move(step.zone);assert.equal(run('errors'),1);assert(!run('recall.cooled'));
gear('faucet');move(step.zone,step.zone,2000);assert.equal(run('recall.cooled'),2000);
open('#call/kitchen');assert.equal(find('#elapsedCool').textContent,'08:00');
move(step.zone,step.zone,3000);assert.equal(step.tool,'gauze');
applyPart();assert.equal(step.photo,55);complete({expectStars:2});
assert(!/tel:|navigator\.geolocation|window\.open/.test(fs.readFileSync('field/calls.js','utf8')));
console.log('passed simulated calls, invalid digits, persistent car marks, interrupted cooling and dressing');


open('#call/paired');applyPart();applyPart();
gear('seal');move(step.zone,[30,46]);assert(step.sticker);
applyPart();applyPart();assert(step.pan);applyPart();assert.equal(step.photo,59);assert.equal(step.tool,'mark');
applyPart();applyPart();assert(step.sticker);open('#call/paired');assert.equal(step.photo,59);
applyPart();assert(step.rearSeal);complete({expectStars:2});
open('#call/decline');
for(let i=0;i<6;i++)applyPart();
assert(step.peeling);applyPart();assert.equal(step.photo,56);assert.equal(step.tool,'breath');
complete({reload:true});
assert.deepEqual(Array.from(run('caseDeck.map(c=>c[0])')).sort(),Object.keys(run('incidents')).sort());
for(const k of run('Object.keys(incidents)')){
 const steps=run("buildCase('"+k+"')");
 for(const part of steps){
  if(part.count||part.dial||part.entry)continue;
  assert(part.tools.includes(part.tool),k+': missing '+part.tool);
  assert(part.why,k);for(const t of part.tools)assert(run('toolsOfCare')[t],k+': unknown '+t)
 }
}
console.log('passed second chest wound, deterioration after dressing, tool and library consistency');

const assignment='stop.trail.kitchen';
open('#builder');assert.equal(group('[data-pick]').length,18);
const pick=k=>group('[data-pick]').find(b=>b.dataset.pick===k).onclick();
pick('stop');pick('change');pick('trail');pick('kitchen');pick('change');
find('#previewSet').onclick();assert.equal(ctx.location.hash,'#series/'+assignment);
assert.equal(run('groupUrl("stop.trail.kitchen")'),'https://example.test/play.html#series/'+assignment);
for(const bogus of ['constructor','__proto__','toString','stop.stop','stop%23','stop.','.','','notacase']){
 open('#series/'+bogus);assert(find('#play').innerHTML.includes('Неповне посилання'))
}
open('#profiles/series/'+assignment);find('#nick').value='Ліс 01';
find('#newPlayer').onsubmit({preventDefault:noop});assert.equal(ctx.location.hash,'series/'+assignment);
const leg=i=>'#leg/'+assignment+'/1-'+i;
open(leg(2));assert.equal(ctx.location.hash,'#series/'+assignment);
open('#call/stop');dial(103);applyPart();assert(step.cars);
open(leg(0));assert(step.dial);assert(!find('#play').innerHTML.includes('id="reset"'));
dial(112);assert.equal(run('recall.stage'),1);
open('#');assert(find('#play').innerHTML.includes('#series/'+assignment));
const who=run('users.current()');
run("users.create('Ліс 02')");open(leg(0));assert(step.dial);complete({reload:true});
assert.equal(run('readSeries("stop.trail.kitchen").results.length'),1);
run('users.switchTo('+JSON.stringify(who)+')');
open(leg(0));assert.equal(run('recall.stage'),1);complete({reload:true});
open('#call/stop');assert(step.cars);assert.equal(run('recall.dialed'),'103');
open(leg(1));complete({reload:true,tip:true});
open(leg(2));complete({reload:true});
open('#series/'+assignment);assert(find('#play').innerHTML.includes('Серію завершено'));
const score=run('seriesText(readSeries("stop.trail.kitchen"))');
assert(score.includes('2 / 3'));assert(score.includes('Ліс 01'));assert(!score.includes('Ліс 02'));
find('#anotherSeries').onclick();
assert.equal(run('readSeries("stop.trail.kitchen").round'),2);
open(leg(0));assert.equal(ctx.location.hash,'#series/'+assignment);
console.log('passed assignment creation, ordered play, two profiles, resume, report, round isolation and invalid links');


forceSolo=false;
run("users.create('Тренування А')");
open('#1/8');assert(run('training()'));assert.equal(step.tool,'radio');
assert(find('#callClue').innerHTML.includes('Рація'));
move([34,63],[34,63],160);assert.equal(run('recall.stage'),0);assert.equal(run('errors'),0);
move([34,63],[34,63],780);assert.equal(step.tool,'mark');open('#1/8');
assert.equal(step.tool,'mark');assert(run('recall.guided'));
find('#soloMove').onclick();assert(!run('training()'));
move(step.zone);assert.equal(step.tool,'mark');
find('#learnMove').onclick();assert(run('training()'));
complete({direct:true,expectStars:2});
for(const k of run('Object.keys(incidents)')){
 open('#call/'+k);const result=complete({direct:true,reload:true,expectStars:2});
 assert(result.guided);assert.equal(result.err,0);assert.equal(result.tips,0)
}
enter(1);assert(run('training()'));assert(find('#clue').innerHTML.includes('moveCue'));
find('#soloMove').onclick();assert(!find('#clue').innerHTML);
find('#learnMove').onclick();assert(find('#clue').innerHTML.includes('cueEnd'));
move(step.a,step.b);move(step.a,step.b);assert.equal(step.kind,'turn');
find('#pad').onpointerdown(evt([50,50]));
assert(find('#msg').textContent.includes('краю кола'));assert.equal(run('errors'),0);
const guidedRecord=complete({expectStars:2});assert(guidedRecord.guided);
assert(find('#play').innerHTML.includes('Повторити самостійно'));find('#tryAlone').onclick();
open('#repeat/'+guidedRecord.at);assert(!run('training()'));assert(!find('#clue').innerHTML);
assert(!complete({expectStars:3,reload:true}).guided);
assert(run("data('showGestures')"));
for(const k of ['kit','triage','repeat']){
 enter(k);
 if(k==='kit'){assert(find('#board').innerHTML.includes('lensCue'));doKit(false)}
 else{assert(find('#board').innerHTML.includes('learnMove'));doWard(false)}
 assert.equal(run("data('log')[0].st"),k==='kit'?3:2)
}
console.log('passed technical controls, guided sorting and independent replay without changing profile preferences');
for(const k of [2,4,6,7]){
 enter(k);assert(step);assert(find('#clue').innerHTML.includes('moveCue'));
 const result=complete({expectStars:2});assert(result.guided);assert.equal(result.err,0)
}
enter(1);find('#soloMove').onclick();assert(!complete({expectStars:3}).guided);
enter(1);assert(!run('training()'));find('#learnMove').onclick();
console.log('passed guided skills, independent restart, windlass centre recovery and mode persistence');
run("put('exam',{token:'guide',results:[],order:[8]})");
open('#station/guide/8');
assert(!run('training()'));assert(!/learnMove|helpCall/.test(find('#board').innerHTML));
assert(!run('recall.guided'));complete();
console.log('passed guided play in all 18 calls without gear selection, direct radio hold, mid-run switch, saved mode and unassisted exam');

// Independent state probes for the new post-application simulator.
const D=run('rescueLab');
for(const kind of D.states){
 const q=D.create(kind,true,'23:59'),perform=(verb,arg)=>D.act(q,verb,arg);
 perform('hint');assert.equal(q.tips,0);
 perform('transfer');assert(!q.done);assert(q.mistakes.length);
 perform('look');perform('feel');
 if(kind==='move'){
  perform('transfer');assert(q.moved);assert.equal(q.wound,null);assert.equal(q.pulse,null);
  assert(D.status(q).blood);perform('look');perform('feel')
 }
 if(kind==='pulse'){assert(!q.wound);assert(q.pulse)}
 if(kind==='tighten'||kind==='pulse'){
  perform('turn');assert.equal(q.wound,null);assert.equal(q.pulse,null);
  perform('look');perform('feel')
 }else if(kind!=='stable'){
  perform('turn');assert(!q.turned);
  for(const x of [45,65,26,4])assert(perform('place',x).bad);
  assert(perform('place',18).ok);perform('second');perform('look');perform('feel');
  if(kind==='pressure'){
   perform('interrupt');assert(!q.done);perform('press');assert(q.pressure)
  }else{
   perform('transfer');assert(!q.done);
   perform('clock','1212');assert(!q.secondTime);perform('clock','0001');assert(q.secondTime)
  }
 }
 perform('transfer');assert(q.done,kind)
}
for(const kind of ['tighten','pulse']){
 const q=D.create(kind);D.act(q,'second');D.act(q,'clock','1422');D.act(q,'feel');D.act(q,'look');D.act(q,'transfer');
 assert(q.done);assert.equal(q.mistakes.length,0)
}
const mxHit=id=>find('#mx_'+id).onclick();
run("users.create('Макс 1')");
open('#max');assert(find('#play').innerHTML.includes('squeeze'));find('#boardDemo').onclick();find('#swapDemo').onclick();
open('#max/bleed');mxHit('look');lastTimer();assert(run("data('mxRun').wound"));
run("users.create('Макс 2')");open('#max/bleed');assert.equal(run("data('mxRun').wound"),null);
mxHit('turn');for(let j=0;j<3;j++)mxHit('arc');mxHit('lock');mxHit('look');lastTimer();mxHit('feel');lastTimer();mxHit('transfer');
assert.equal(run("data('mxRun',null)"),null);assert.equal(run("data('mxLog')[0].mistakes.length"),0);
open('#max/solo');assert(!find('#play').innerHTML.includes('mx_hint'));
const replayKind=run("data('mxSelf').kind");
mxHit('transfer');assert.equal(run("data('mxSelf',null)"),null);assert(!run("data('mxLog')[0].done"));
find('#retryMx').onclick();assert.equal(run("data('mxSelf').kind"),replayKind);assert.equal(run("data('mxSelf').mistakes.length"),0);
open('#share');assert(find('#play').innerHTML.includes('#max/duty'));
console.log('passed six open simulations, alternative actions, movement, pulse, interrupted pressure, handover, midnight and shared-device profiles');

const airway=run('airLab');
assert(airway.breathing('change',false));assert(!airway.breathing('change',true));
assert.equal(airway.lift(airway.pattern('silent'),.44),0);
assert(airway.lift(airway.pattern('gasp'),1.43)>.95);
assert.equal(airway.lift(airway.pattern('gasp'),4),0);
const beatsAt=interval=>airway.rhythm(Array.from({length:30},(_,i)=>i*interval));
assert(beatsAt(500).passed&&beatsAt(600).passed);assert(!beatsAt(480).passed&&!beatsAt(660).passed);
open('#max/breath');find('#beginAir').onclick();
find('#forwardAir').onclick();find('#forwardAir').onclick();find('#goAir').onclick();
tick+=5200;find('#side').onclick();find('#followAir').onclick();
tick+=5400;find('#startCPR').onclick();
for(let t=0;t<30;t++){tick+=540;find('#model').onpointerdown(evt([50,50]));find('#model').onpointerup(evt([50,50]))}
lastTimer();assert.equal(run("data('mxLog')[0].name"),'Дихання');
assert.equal(run("data('mxLog')[0].mistakes.length"),0);
assert(find('#play').innerHTML.includes('29 з 29'));
open('#max/duty');find('#beginAir').onclick();find('#startCPR').onclick();assert(run("data('mxLog')[0].solo"));assert(run("data('mxLog')[0].mistakes.length"));
console.log('passed breath comparison, deterioration, supervised and independent decisions, 30 compressions and rhythm limits');

// Paired, independent cases. Reloading or using another student's phone must not
// leak an outcome, skip the debrief, or replace the first decision.
run("users.create('Практикум 01')");
open('#lab');assert(find('#play').innerHTML.includes('Почати першу'));
open('#lab/run');const labOne=run("data('labArm').kind");
mxHit('look');lastTimer();open('#lab/run');assert.equal(run("data('labArm').kind"),labOne);
assert.notEqual(run("data('labArm').wound"),null);
mxHit('transfer');assert.equal(run("practical.get().rows.length"),1);
assert.equal(run("practical.get().rows[0].complete"),false);
assert(!run("practical.record(practical.get(),0,{})"));
open('#lab/step/0');assert(find('#play').innerHTML.includes('Сцену зупинено'));
open('#lab/run');find('#beginAir').onclick();find('#side').onclick();
assert.equal(run("practical.get().rows.length"),2);
assert(!run("practical.record(practical.get(),2,{})"));
open('#lab/report');assert(find('#play').innerHTML.includes('labAgain'));
find('#labAgain').onclick();open('#lab/run');
assert.notEqual(run("data('labArm').kind"),labOne);
const beforeLab=run("users.current()");
run("users.create('Практикум 02')");assert.equal(run('practical.get()'),null);
open('#profiles/lab');assert(find('#play').innerHTML.includes('Новий профіль'));
open('#lab/run');assert.equal(run("practical.get().rows.length"),0);
run("users.switchTo('"+beforeLab+"')");
open('#lab/run');assert.equal(run("practical.get().rows.length"),2);
mxHit('look');lastTimer();mxHit('feel');lastTimer();
if(labOne==='pulse'){
 run("let trial=data('labArm');rescueLab.act(trial,'second');rescueLab.act(trial,'clock',rescueLab.nextTime(trial.stamp));put('labArm',trial)");
 open('#lab/run')
}else{mxHit('turn');for(let j=0;j<3;j++)mxHit('arc');mxHit('lock')}
mxHit('look');lastTimer();mxHit('feel');lastTimer();mxHit('transfer');
assert.equal(run("practical.get().rows[2].issues.length"),0);
open('#lab/run');find('#beginAir').onclick();
if(labOne==='second'){tick+=5100;find('#side').onclick();find('#followAir').onclick()}
tick+=5400;find('#startCPR').onclick();
for(let t=0;t<30;t++){tick+=540;find('#model').onpointerdown(evt([50,50]));find('#model').onpointerup(evt([50,50]))}
lastTimer();assert.equal(run("practical.get().rows[3].rate.good"),29);
open('#lab/report');assert(find('#play').innerHTML.includes('29 / 29'));assert(!find('#play').innerHTML.includes('labAgain'));
open('#lab');find('#labFresh').onclick();assert.equal(run('practical.get().rows.length'),0);
open('#lab/prior');assert.equal(run("data('labPrior').rows.length"),4);
open('#lab/teach');assert(find('#play').innerHTML.includes('giveLab'));
console.log('passed paired simulation, locked first outcomes, per-user resume, changed cases, report and archive');

const bench=run('coachBench'),q59=bench.start();
bench.rotate(q59,1);bench.act(q59,'slip');assert.equal(q59.angle,0);
bench.rotate(q59,4.1);assert(!bench.signs(q59).flow&&bench.signs(q59).pulse);
const do59=(a,n)=>bench.act(q59,a,n);
do59('lock');do59('feel');assert(!do59('watch'));do59('more');bench.rotate(q59,3);
do59('lock');do59('feel');do59('watch');do59('carry');assert(bench.signs(q59).flow);
do59('take');assert(!do59('place',[44,52]));do59('place',[18,49]);assert(!do59('pull',.35));do59('pull',1);
bench.rotate(q59,7);do59('lock');do59('feel');do59('watch');assert(!do59('time','1420'));do59('time','1422');assert.equal(q59.phase,'done');
open('#coach');assert(find('#play').innerHTML.includes('sWheel'));
console.log('passed coach tension, recurrent bleeding, pulse, placement, timing and start');

{
 run("put('bench59',null)");open('#coach');
 const click59=k=>find('#t_'+k).onclick(),turn59=n=>{for(let i=0;i<n;i++)click59('rotate')};
 const drag59=(e,pts)=>pts.forEach(([clientX,clientY],i)=>{const type=i===0?'pointerdown':i===pts.length-1?'pointerup':'pointermove';e['on'+type]({type,pointerId:4,clientX,clientY,preventDefault:noop})});
 const check59=()=>{click59('lock');find('#t_probe').onkeydown({key:' ',preventDefault:noop});lastTimer()};
 drag59(find('#sWheel'),[[95,50],[50,95],[5,50],[50,5],[50,5]]);
 check59();click59('more');turn59(2);check59();click59('watch');click59('carry');click59('take');
 open('#');assert(find('#play').innerHTML.includes('Продовжити з Максом'));open('#coach');
 drag59(find('#sArm'),[[61,82],[32,65],[18,49]]);
 drag59(find('#sArm'),[[35,52],[79,52],[80,52]]);
 turn59(6);check59();click59('watch');find('#sClock').value='14:22';find('#sTime').onsubmit({preventDefault:noop});
 assert(find('#play').innerHTML.includes('Зміна завершена'));click59('again');assert(find('#play').innerHTML.includes('sWheel'));
 console.log('passed coach pointer rotation, pulse, transfer, resume, drag, tension, report and replay');
}
