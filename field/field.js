// Display and practice only. Graded progress remains in march.html.
const shot = L => 'field/m'+(LESSONS.indexOf(L)+1)+'.webp';
let speech, missing=new Set(), run=0;
function quiet(){if(speech){speech.pause(); speech=null}}
function cue(...codes){
 quiet();
 if(muted||!codes.length)return;
 const code=codes.shift();
 if(missing.has(code))return cue(...codes);
 const a=speech=new Audio('audio/'+code+'.m4a');
 a.onerror=()=>{if(speech===a){missing.add(code);cue(...codes)}};
 a.onended=()=>{if(speech===a)cue(...codes)};
 a.play().catch(()=>{});
}
function hero(n,nx){
 const L=nx?nx[0]:LESSONS[0];
 const stars=LESSONS.reduce((sum,l)=>{let s=lvState(l);return sum+['p','d','s'].reduce((a,k)=>a+Math.max(s[k],0),0)},0);
 return n?'<div class="rank"><span>Польовий курс</span><b>★ '+stars+' / 81</b></div>':
 '<section class="cover"><img src="field/m8.webp" alt=""><div><small>ВМП &nbsp; / &nbsp; 09 МІСІЙ</small><h1>Перші хвилини</h1><p>Оціни небезпеку. Допоможи постраждалому. Передай його бригаді.</p></div></section>';
}
function hub(n){
 const app=$('#app');
 if(!n){
  app.querySelector('.form p').textContent='Викладач отримує твоє ім’я, групу та результати після кожного уроку.';
  app.querySelector('.form').insertAdjacentHTML('afterend','<div class="brief">Спочатку вивчи картки й переглянь щонайменше 70% кожного відео. Потім потренуй рухи пальцем, пройди тест і розв’яжи ситуацію.</div>');
 }
 const active=LESSONS.filter(lessonDone);
 const section=app.querySelector('.sec');
 section.insertAdjacentHTML('beforebegin','<div class="modes"><a href="practicum/START.html"><b>Практикум ↗</b><span>3 вільні сценарії</span></a>'+(n&&active.length?'<button id="shift"><b>Чергування →</b><span>Випадкові виклики</span></button>':'<div><b>Чергування</b><span>Після першого уроку</span></div>')+'</div>');
 if($('#shift'))$('#shift').onclick=()=>dispatchRun(shuf(active.slice()).slice(0,3));
 app.querySelectorAll('.lsn').forEach((row,i)=>{
  const L=LESSONS[i], hd=row.querySelector('.hd');
  hd.querySelector('.num').outerHTML='<img class="thumb" loading="lazy" src="'+shot(L)+'" alt="">';
  const sync=()=>hd.setAttribute('aria-expanded',row.classList.contains('open'));
  sync(); hd.addEventListener('click',()=>{
   app.querySelectorAll('.hd').forEach(b=>b.setAttribute('aria-expanded',b.parentNode.classList.contains('open')));
   if(row.classList.contains('open'))row.scrollIntoView({block:'nearest'});
  });
 });
}
function dispatchRun(queue){
 document.body.classList.add('lock');
 const panel=$('#sto'), b=$('#stoB'), mistakes=[];
 let pos=0, correct=0, streak=0, best=0, total=0;
 panel.classList.add('on');
 function close(){quiet();stoClose();showMenu()}
 function summary(){
  panel.scrollTop=0;
  b.innerHTML='<div class="k">Зміна завершена</div><h2>'+correct+' з '+total+' рішень з першої спроби</h2><p>Найдовша серія без помилок — '+best+'. Це тренування не змінює оцінку за курс.</p>'+review(mistakes)+'<div class="ch"><button class="big" id="again">Повторити зміну</button><button class="ghost" id="leave">До курсу</button></div>';
  $('#leave').onclick=close;$('#again').onclick=()=>dispatchRun(queue);
 }
 function scene(id){
  const L=queue[pos],node=L.story[id];panel.scrollTop=0;
  if(node.end){
   b.innerHTML='<div class="k">Виклик '+(pos+1)+' завершено</div><img class="wide" src="'+shot(L)+'" alt=""><h2>'+esc(L.title)+'</h2><p>'+node.txt+'</p><button class="big" id="more">'+(pos+1<queue.length?'Наступний виклик':'Розбір зміни')+' →</button>';
   $('#more').onclick=()=>++pos===queue.length?summary():scene('n1');return;
  }
  let failed=false; total++;
  b.innerHTML='<div class="rank"><span>Виклик '+(pos+1)+' / '+queue.length+'</span><b>Серія '+streak+'</b></div><img class="wide" src="'+shot(L)+'" alt=""><div class="tx">'+node.txt+'</div>'+(node.pic?'<details><summary>Оглянути детальніше</summary>'+node.pic()+'</details>':'')+'<div class="ch"></div><div id="result" aria-live="polite"></div><button class="ghost" id="leave">Завершити достроково</button>';
  $('#leave').onclick=close;
  shuf(node.ch.slice()).forEach(c=>{
   const btn=document.createElement('button');btn.className='ghost';btn.textContent=c.t;
   b.querySelector('.ch').append(btn);
   btn.onclick=()=>{
    btn.disabled=true;
    if(!c.ok){streak=0;failed=true;SND.bad();mistakes.push([c.t,c.fb,node.ch.find(v=>v.ok).t]);b.querySelector('.rank b').textContent='Серія 0'}
    else{if(!failed){correct++;best=Math.max(best,++streak)}SND.ok();b.querySelectorAll('.ch button').forEach(x=>x.disabled=true)}
    $('#result').innerHTML='<div class="fb '+(c.ok?'ok':'no')+'">'+esc(c.fb||'')+'</div>'+(c.ok?'<button class="big" id="advance">Далі →</button>':'<p>Зміни рішення.</p>');
    if(c.ok)$('#advance').onclick=()=>scene(c.go);
    $('#result').scrollIntoView({block:'nearest'});
   };
  });
 }
 scene('n1');
}
function review(items){
 return items.length?'<h3>Що варто повторити</h3>'+items.map(([t,f,alt])=>'<div class="brief"><s>'+esc(t)+'</s><p>'+esc(f||'')+'</p><b>'+esc(alt)+'</b></div>').join(''):'<p>Усі рішення правильні з першої спроби.</p>';
}
// Shared device. Only a nickname and practice results, no graded-course records.
const users=(()=>{
 const memory={};
 function read(tab,k,d){try{return JSON.parse((tab?sessionStorage:localStorage).getItem('survival_'+k))??d}catch{return memory[k]??d}}
 function write(tab,k,v){try{(tab?sessionStorage:localStorage).setItem('survival_'+k,JSON.stringify(v));return true}catch{memory[k]=v;return false}}
 const ids=()=>read(false,'users',[]);
 const current=()=>{const i=read(true,'current','guest');return ids().some(p=>p.id===i)?i:'guest'};
 const name=()=>ids().find(p=>p.id===current())?.name||'Гість';
 const load=(k,d,p=current())=>read(p==='guest',p+'_'+k,d);
 const set=(k,v,p=current())=>write(p==='guest',p+'_'+k,v);
 const record=(k,score,p=current())=>{
  set('best_'+k,Math.max(load('best_'+k,0,p),score),p);set('last_'+k,score,p)
 };
 const switchTo=p=>write(true,'current',p);
 const guest=()=>{try{for(const k of Object.keys(sessionStorage))if(k.startsWith('survival_guest_'))sessionStorage.removeItem(k)}catch{}switchTo('guest')};
 const create=(nick)=>{
  const n=nick.trim().replace(/\s+/g,' ');
  if(!/^[\p{L}\p{N} .’'_-]{2,18}$/u.test(n))return 'Введи 2–18 символів. Можна літери, цифри, пробіл і дефіс.';
  if(['гість',...ids().map(x=>x.name.toLowerCase())].includes(n.toLowerCase()))return 'Таке ім’я вже є. Обери свій профіль або інший псевдонім.';
  const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  if(!write(false,'users',[...ids(),{id,name:n}])||!switchTo(id))return 'Браузер не дозволяє збереження. Відкрий звичайну вкладку.';
  return '';
 };
 const finish=(k,clean,token,p=current())=>{
  const run=load('exam',null,p);
  if(!run||run.token!==token||run.order[run.results.length]!==k)return false;
  run.results.push(Boolean(clean)&&!run.fault);run.fault=false;set('exam',run,p);return true
 };
 const fault=(token,p=current())=>{const x=load('exam',null,p);if(token&&x?.token===token){x.fault=true;set('exam',x,p)}};
 return {ids,current,name,load,set,record,guest,create,switchTo,finish,fault}
})();
// Retain pre-profile practice as one separate device history. Never assign it to a new student.
try{
 if(!localStorage.getItem('survival_migrated')){
  const list=[1,2,3,4,5,6,7,8,9,'tempo','splint','warm','kit','supply','water','shelter','meter','triage','repeat','camp','chem'];
  const old=list.filter(k=>Number(localStorage.getItem('vmp_drill_'+k))>0);
  if(old.length&&!users.ids().length){
   localStorage.setItem('survival_users',JSON.stringify([{id:'old',name:'Попередні спроби'}]));
   old.forEach(k=>{const n=Math.min(3,+localStorage.getItem('vmp_drill_'+k));users.record(k,n,'old');users.set('last_'+k,Math.min(3,+localStorage.getItem('vmp36_last_'+k)||n),'old')})
  }
  localStorage.setItem('survival_migrated','1')
 }
}catch{}

let activeTraining=null;
function beginField(L){
 const id=++run, idx=LESSONS.indexOf(L)+1,issue=new Set();
 const person=users.current(), token=drill&&query.get('check');
 const x=users.load('exam',null,person);
 const challenge=token&&token===x?.token&&x.order[x.results.length]===drill;
 if(challenge){
  $('#g2h').style.display='none';
  $('#g2x').style.flex='1';
 }
 cue('ІНС-'+idx);
 const pane=$('#g2');
 pane.style.setProperty('--scene','url('+shot(L)+')');
 pane.setAttribute('data-game',String(idx));
 $('#g2f').textContent='';
 $('#g2result').classList.remove('shown');
 $('#g2v').setAttribute('viewBox','0 0 400 520');
 $('#g2v').onpointermove=$('#g2v').onpointerup=null;
 let misses=0;
 return activeTraining={id,miss(){cue('ПОМ-'+idx+'.'+Math.min(++misses,2),'ПОМ-0')},
 record(t){issue.add(t);if(challenge)users.fault(token,person)},finish(score){
  if(!drill)return;
  users.record(drill,score,person);
  if(challenge){
   users.finish(drill,score===3&&!issue.size,token,person);
   $('#g2h').style.display='';$('#g2x').style.display='none';
   $('#g2h').textContent='До контрольної зміни →';
   $('#g2h').onclick=()=>location.replace('play.html#check');
  }
  const box=$('#g2result');
  const summary=['','Після накладання перевір кровотечу, запиши час і не послаблюй турнікет.','Після тампонування контролюй кровотечу й стан пов’язки.','Стеж за диханням після кожної зміни стану.','Після команди АЗД негайно відновлюй СЛР. На манекені перевір глибину й повне розправлення грудної клітки.','Оцінюй ефективність кашлю після кожної дії.','Продовжуй перевіряти дихання.','Захисти людину від втрати тепла й повторно оціни стан.','Після переміщення повторно перевір загрози життю.','Передай бригаді, як змінився стан і що вже зроблено.'][idx];
  box.innerHTML='<img src="'+shot(L)+'" alt=""><div class="award">'+'★'.repeat(score)+'<i>'+'★'.repeat(3-score)+'</i></div><h2>'+esc(L.title)+'</h2><p>'+summary+'</p>'+(issue.size?'<h3>Що варто повторити</h3>'+[...issue].map(v=>'<p class="why">'+esc(v)+'</p>').join(''):'<h3>Без помилок у цій спробі</h3>');
  box.classList.add('shown');box.scrollTop=0;
  $('#g2f').classList.remove('on');
  $('#g2v').onpointerdown=$('#g2v').onpointerup=$('#g2v').onpointermove=null;
 }};
}
new MutationObserver(()=>{
 if($('#g2f').classList.contains('no')&&$('#g2f').textContent)activeTraining?.record($('#g2f').textContent);
}).observe($('#g2f'),{childList:true});
new MutationObserver(()=>{
 const label=$('#g2s').textContent;
 if(drill)$('#g2s').setAttribute('data-person',users.name());
 $('#g2').setAttribute('data-step',label.split(' ')[1]||'');
 if(label==='РЕЗУЛЬТАТ'&&activeTraining?.id===run){
  const score=$('#g2u .stars')?.firstChild?.textContent?.length;
  if(score>=1&&score<=3)activeTraining.finish(score);
 }
 const m=$('#g2s').textContent.match(/(\d+)\D+(\d+)/);
 $('#g2').style.setProperty('--complete',m?(100*m[1]/m[2])+'%':'100%');
}).observe($('#g2s'),{childList:true});

// Vector materials stay outside the continuously redrawn playfield.
$('#g2v').insertAdjacentHTML('beforebegin',`<svg aria-hidden="true" style="position:absolute;width:0;height:0;pointer-events:none" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="skin" x1="0" x2="0" y1="0" y2="1">
<stop stop-color="#ab6c52"/><stop offset=".09" stop-color="#e9ad88"/><stop offset=".3" stop-color="#ffd0a6"/><stop offset=".58" stop-color="#de9875"/><stop offset=".87" stop-color="#ab674d"/><stop offset="1" stop-color="#73433a"/></linearGradient>
<linearGradient id="nylon"><stop stop-color="#0a121f"/><stop offset=".13" stop-color="#465362"/><stop offset=".22" stop-color="#1c2c3b"/><stop offset=".64" stop-color="#2a3c4f"/><stop offset=".9" stop-color="#152130"/><stop offset="1" stop-color="#060c16"/></linearGradient>
<radialGradient id="shell" cx=".43" cy=".25" r=".79"><stop stop-color="#ffe0be"/><stop offset=".67" stop-color="#d99c7f"/><stop offset="1" stop-color="#975d51"/></radialGradient>
<radialGradient id="pad"><stop stop-color="#2c4a60"/><stop offset="1" stop-color="#0a1926"/></radialGradient>
<pattern id="rug" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#bedfee" opacity=".15"/></pattern>
<pattern id="manikin" patternUnits="userSpaceOnUse" width="400" height="520"><g transform="translate(0 0)"><path fill="url(#shell)" d="M177 122h46l8 14q72 4 86 39l26 99-31 8-22-64 10 147-13 61H108L99 365l10-147-22 64-31-8 26-99q14-35 86-39Z"/>
  <path d="M109 186q48-24 83 0M291 186q-48-24-83 0M116 209q-9 58 14 67 44 12 65-6m89-61q9 58-14 67-44 12-65-6M200 194v103M129 313q36-7 71-30 35 23 71 30" fill="none" stroke="#ae705e" stroke-width="2" opacity=".65"/>
  <path d="M118 182q34-17 68 0m96 0q-34-17-68 0" fill="none" stroke="#ffe6c5" stroke-width="4" stroke-linecap="round"/>
  <path d="M94 359q106 14 212 0l-4 100H98Z" fill="#112738"/><path d="M95 374q104 15 210 0" fill="none" stroke="#315069" stroke-width="7"/></g>
  <g transform="rotate(0 200 96)"><ellipse cx="200" cy="88" rx="42" ry="50" fill="#0f2430"/><path d="M164 93Q154 45 200 47T236 93L221 127Q200 148 179 127Z" fill="url(#shell)"/><path d="M166 76q-4-39 34-36 41-2 35 38l-9-12q-27 5-48-1Z" fill="#46383a"/><path d="M176 86q6 4 14 0m20 0q7 4 14 0M200 90l-4 10h7m-11 12h16" fill="none" stroke="#874d40" stroke-width="2.2" stroke-linecap="round"/></g></pattern><pattern id="forearm" patternUnits="userSpaceOnUse" width="400" height="520"><rect y="135" width="400" height="70" fill="url(#skin)"/><g opacity=".55" fill="none" stroke="#955e4b" stroke-linecap="round"><path d="M106 148q18 14 10 40m-6-11q5-11 18-12M318 152q7 16 3 33m5-31q5 15 1 26"/><path stroke="#647982" opacity=".55" d="M149 151Q200 175 244 161T314 167m-109-5 12 13 54 11"/><path stroke="#ffd2ad" stroke-width="3" d="M5 149Q47 144 90 150M135 151Q200 151 244 157"/></g><path d="M0 128H59Q73 161 60 211H0Z" fill="#344e5b"/><path d="M32 128q13 40 2 83" stroke="#a9c0c3" stroke-width="12"/><path d="M57 128q13 40 1 83" stroke="#142532" stroke-width="5"/></pattern></defs></svg>
<div id="g2result"></div>`);
