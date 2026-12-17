// Logic tests, no network or student records. Run from repository root.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const read=p=>fs.readFileSync(p,'utf8');
let clock=1,frame,timers=[],nodes={},db={};
const noop=()=>{};
function element(){return {
 style:{setProperty:noop},classList:{add:noop,remove:noop,contains:()=>false},setPointerCapture:noop,appendChild:noop,setAttribute:noop,querySelectorAll:()=>[],querySelector:find,focus:noop,insertAdjacentHTML:noop,
 getBoundingClientRect:()=>({width:400,height:520,left:0,top:0}),viewBox:{baseVal:{width:400,height:520}},createSVGPoint:()=>({matrixTransform(){return this}}),getScreenCTM:()=>({inverse:noop})
}}
function find(s){return nodes[s]??=element()}
const session={};const ctx={sessionStorage:{getItem:k=>session[k],setItem:(k,v)=>session[k]=v},console,assert,URLSearchParams,window:{scrollTo:noop,addEventListener:noop},navigator:{},location:{search:'?drill=1',hash:''},localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=String(v)},performance:{now:()=>clock},document:{querySelector:find,body:element(),createElementNS:element,querySelectorAll:()=>[]},MutationObserver:class{observe(){}},requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame:noop,setTimeout:(f,d)=>{timers.push([f,d]);return timers.length},clearTimeout:noop};
function tick(d){clock+=d}
const script=read('march.html').split('<script>')[1].split('</script>')[0];
const c=vm.createContext({...ctx,tick,step:()=>frame(clock),fire:d=>timers.filter(x=>x[1]===d).at(-1)[0]()});
vm.runInContext(script+'\n'+read('field/field.js')+`
muted=true;
assert.equal(LESSONS.length,9);
for(const L of LESSONS){
 assert(!lvUnlocked(L,'p')); const cards=L.learn||LEARN_L1;
 for(const card of cards)assert(card.svg());
 let node=L.story.n1,n=0;
 while(!node.end){assert(n++<30);node=L.story[node.ch.find(c=>c.ok).go]}
 L.game(L);step();assert($('#g2i').textContent);g2Close();
 console.log('start',L.id,cards.length,n);
}
const sv=$('#g2v'),ev=(x,y)=>({clientX:x,clientY:y,pointerId:1}),down=(x,y)=>sv.onpointerdown(ev(x,y)),up=(x,y)=>sv.onpointerup(ev(x,y)),move=(x,y)=>sv.onpointermove(ev(x,y)),drag=(a,b,x,y)=>{down(a,b);move(x,y);up(x,y)};
g2CAT(LESSONS[0]);drag(60,400,145,170);assert($('#g2s').textContent.includes('1 З'));drag(60,400,215,170);drag(215,230,215,340);down(260,380);
for(let i=1;i<=51;i++)move(200+60*Math.cos(i*.39),380+60*Math.sin(i*.39));
up(260,380);drag(160,340,292,380);down(324,156);fire(1800);up(324,156);down(215,170);$('#g2t').value=new Date().toTimeString().slice(0,5);$('#g2tok').onclick();fire(1400);assert.equal($('#g2s').textContent,'РЕЗУЛЬТАТ');g2Close();
g2CPR(LESSONS[3]);down(200,445);down(90,170);down(200,445);drag(200,80,200,150);down(200,445);tick(4000);down(280,320);
function compress(){for(let j=0;j<30;j++){tick(545);down(200,270)}}
compress();down(200,110);tick(1000);down(200,110);drag(330,440,140,190);drag(330,440,270,280);down(200,440);compress();fire(1800);assert.equal($('#g2s').textContent,'РЕЗУЛЬТАТ');g2Close();
`,c);
assert(!db.march_prog);
const lab=vm.createContext({...ctx,tick});
vm.runInContext(read('field/play.js')+`
for(const [i,L] of lessons.entries()){location.hash='#'+(i+1);route();assert(root.innerHTML.includes(L[0]));for(const k of L[3]){assert(title(k));if(tasks[k]){location.hash='#'+id+'/'+k;route();assert($('#goal').textContent)}}}
for(const [k,pts] of Object.entries({splint:[[294,128],[65,186,297],[79,140],[238,143],[294,128]],warm:[[57,203,307],[102,126,309],[55,123]],shelter:[[75,82],[266,51],[273,160],[123,203]]})){
 key=k;start();assert(!$('svg').onpointerdown);assert($('#board > svg').innerHTML.includes('defs'));for(const [x,y,X] of pts){$('#board > svg').onpointerdown({isPrimary:true,clientX:x,clientY:y});tick(1100);$('#board > svg').onpointerup({isPrimary:true,clientX:X||x,clientY:y})}assert.equal(get(k),3)}
key='tempo';start();for(let j=0;j<30;j++){tick(550);$('.beat').onpointerdown({isPrimary:true})}assert.equal(get(key),3);
save('kit',3);put('last_kit',1);location.hash='#me';route();assert.equal(get('kit'),3);assert.equal(last('kit'),1);assert(root.innerHTML.includes('Повтори сьогодні'));
assert.equal(users.create('Група 1'),'');assert.equal(get('kit'),0);save('kit',3);const one=users.current();
assert.equal(users.create('Група 2'),'');assert.equal(get('kit'),0);save('kit',1);const two=users.current();users.switchTo(one);assert.equal(get('kit'),3);users.switchTo(two);assert.equal(get('kit'),1);
put('exam',{order:['kit',1],results:[],token:'trial'});users.fault('trial');assert(users.finish('kit',true,'trial'));assert(!users.finish('kit',true,'trial'));assert(users.finish(1,true,'trial'));assert.equal(JSON.stringify(data('exam').results),'[false,true]');users.switchTo(one);assert.equal(data('exam',null),null);
console.log('OK: 10 practice routes, CAT, CPR/AED, splint, warmth, shelter, tempo');
`,lab);
