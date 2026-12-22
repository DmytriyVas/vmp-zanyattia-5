'use strict';
const $=s=>document.querySelector(s), root=$('#play');
const lessons=[
 ['Військово-медична допомога · MARCH',8,'Спочатку оціни загрозу. В укритті зупини кровотечу й оглянь груди.',[8,1,2,3,7,'warm']],
 ['Медичне майно',10,'На пункт забезпечення надійшла партія майна. Перевір її та збери укладку.',['kit','supply']],
 ['Поранення та евакуація',2,'Перевір кінцівку, зафіксуй її й підготуй постраждалого до транспортування.',['splint',2,9]],
 ['Шок, здавлення й опіки',7,'У ДТП є кілька постраждалих. Захисти їх від тепловтрати та надай допомогу.',[7,'crush','burn','warm']],
 ['Бойовий стрес і радіаційний захист',11,'Організуй підтримку в укритті й зафіксуй покази приладу.',['stress','meter','shelter']],
 ['Хімічне ураження',12,'Рятувальники вивели людей. Захисти чистий сектор і проведи сортування після деконтамінації.',['chem','triage']],
 ['Гігієна військ',13,'Забезпеч підрозділ водою та розділи чисті й забруднені потоки.',['water','camp']],
 ['Екстрена допомога при НС',4,'Розпізнай небезпечні зміни стану, почни СЛР за показаннями та проведи сортування при масовій події.',['dispatch',4,'tempo',5,6,'stroke','triage']],
 ['Радіаційні та хімічні аварії',14,'Відпрацюй два окремі виклики. Спочатку укриття, потім хімічна аварія.',['shelter','meter','chem']],
 ['Протиепідемічні заходи й евакуація',15,'У пункті прийому перетинаються потоки людей. Розведи їх і повтори сортування.',['camp','triage','repeat']]
];
const games=['','Турнікет · контроль кровотечі','Тампонування та тиск','Поранення грудної клітки','СЛР та електроди АЗД','Обструкція дихальних шляхів','Стабільне бокове положення','Шок і захист від холоду','Поранений в укритті','ДТП · виклик допомоги'];
const tasks={
 stroke:['Підозра на інсульт'],dispatch:['Людина на тротуарі'],
 burn:['Термічний опік'],crush:['Тривале здавлення'],stress:['Контакт в укритті'],
 kit:['Огляд майна · IFAK'],
 chem:['Межа чистої зони'],
 camp:['Розведення потоків'],
 triage:['Сортування START'],
 repeat:['Повторний огляд · START'],
 supply:['Поповнення запасів'],water:['Резерв питної води'],meter:['Дозиметр • журнал показів'],splint:['Шина на гомілку'],warm:['Теплоізоляція'],shelter:['Укриття під час аварії'],tempo:['Ритм компресій']
};
const aid=['dispatch',1,2,3,4,'tempo',5,6,7,'splint','warm',9,'burn','crush','stroke'];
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

const get=k=>Math.max(0,Math.min(3,+users.load('best_'+k,0)||0));
const save=(k,v)=>users.record(k,v);
const title=k=>games[k]||tasks[k][0],mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let id,key,errors,notes,stop=()=>{};
const names={kit:'Комплектування IFAK',water:'Запас води',camp:'Пункт прийому',supply:'Медичний склад',meter:'Дозиметр',shelter:'Укриття',chem:'Чистий сектор',triage:'Сортування START',repeat:'Повторний огляд',splint:'Іммобілізація',warm:'Теплоізоляція',tempo:'Ритм компресій'};
const iconMap={stroke:14,dispatch:4,stress:7,crush:5,burn:11,1:2,2:3,3:7,4:4,5:8,6:7,7:6,8:12,9:14,kit:1,supply:12,splint:5,warm:6,meter:9,shelter:15,chem:10,water:11,camp:1,triage:13,repeat:16,tempo:4};
const kitIcon=n=>'<span aria-hidden="true" class="item" style="background-position:'+((n-1)%4*100/3)+'% '+Math.floor((n-1)/4)*100/3+'%"></span>';
const curr=k=>names[k]||title(k);
const data=users.load,put=users.set;
const all=[...new Set(lessons.flatMap(l=>l[3]))],pool=a=>a===441?aid:lessons[a-1]?.[3]||[];
const last=k=>data('last_'+k,get(k));
const dest=(k,l=id)=>'#'+l+'/'+k;
const num=x=>String(x).padStart(2,'0');
const credited=(l,k)=>data('session38_'+l+'_'+k,0);
const passed=l=>pool(l).every(k=>credited(l,k));
const linkFor=k=>lessons.findIndex(l=>l[3].includes(k))+1;
const track=(n,max)=>'<div class="track"><b style="width:'+n/max*100+'%"></b></div>';
const disclaimer='<footer>Профілі тренажера діють лише в цьому браузері. Відпрацюй техніку з інструктором на манекені. У реальній надзвичайній ситуації дзвони 103 або 112.<br><a href="sources.html">Джерела й межі вправ</a></footer>';
const badge=(k,v=get(k))=>v?'<span class="rating" aria-label="'+v+' з 3">'+'★'.repeat(v)+'<i>'+'★'.repeat(3-v)+'</i></span>':glyph('arrow');
const row=(k,i,l=id)=>'<a class="task" href="'+dest(k,l)+'">'+kitIcon(iconMap[k])+'<div><small>'+(i===null?'ПЗ '+num(l):'Етап '+num(i+1))+((i===null||credited(l,k))&&last(k)&&last(k)<3?' · Повтори':'')+'</small><b>'+title(k)+'</b></div>'+badge(k,i===null?get(k):credited(l,k))+'</a>';
const clean=t=>String(t).replace(/[&<>"']/g,s=>'&#'+s.charCodeAt(0)+';');
function profiles(nextRoute=""){
 const list=users.ids();
 root.innerHTML=header('Спільний телефон','#'+previousMenu)+'<h1>Хто тренується?</h1><p>Зараз грає <b>'+clean(users.name())+'</b>. Обери свій профіль перед початком заняття.</p>'+
 '<form class="panel" id="newPlayer"><label for="nick">Новий профіль</label><input id="nick" autocomplete="off" maxlength="18" placeholder="Псевдонім, наприклад Сокіл 7"><p role="status" id="warn"></p><button class="gold">Створити й почати →</button></form>'+
 list.map((p,i)=>'<button data-profile="'+i+'">'+clean(p.name)+(users.current()===p.id?' ✓':'')+'<small>'+all.filter(k=>users.load('best_'+k,0,p.id)).length+' / '+all.length+'</small></button>').join('')+
 '<button id="guest">Завершити сеанс · Новий гість →</button><p>Новий гість починає з нуля. Профілі залишаються в цьому браузері. Гостьові результати тимчасові, до нового гостя або закриття вкладки.</p><p>Профілі на спільному телефоні відкриті всім, хто ним користується. Використовуй псевдоніми без персональних даних.</p>'+menu('');
 const back=()=>{location.hash=nextRoute||previousMenu||''};
 $('#newPlayer').onsubmit=e=>{e.preventDefault();const problem=users.create($('#nick').value);if(problem)$('#warn').textContent=problem;else back()};
 document.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>{users.switchTo(list[+b.dataset.profile].id);back()});
 $('#guest').onclick=()=>{users.guest();back()};
}

function checkPanel(){
 const x=data('exam',null),n=x?.results.length||0,complete=x&&n===x.order.length;
 const count=x?.results.filter(Boolean).length||0;
 const active=x&&!complete,k=active?x.order[n]:null;
 root.innerHTML=header('ВМП та МНС')+who()+hero(8,'Самоперевірка','Контрольна зміна','Сім станцій навмання. Можна виправляти помилки й повертатися між станціями.')+
 (x?'<div class="panel"><small>'+(complete?'Підсумок':'Пройдено '+n+' / 7')+'</small><h2>'+count+' із 7 без помилок</h2>'+track(n,7)+(complete?'<p>'+(count===7?'Зміну пройдено. Наступний крок — демонстрація навичок інструктору.':'Зміна завершена. Повтори позначені вправи перед новою спробою.')+'</p>':'')+'</div>':'')+
 (active?'<a class="btn gold" href="'+('#station/'+x.token+'/'+k)+'">Станція '+(n+1)+' · '+curr(k)+' →</a>':'<button id="newExam" class="gold">'+(complete?'Нова зміна':'Розпочати зміну')+' →</button>')+
 '<p>Критерій проходження — усі сім станцій без помилок і без демонстрації рухів. Зупинитися можна між станціями. Після помилки повтор зберігає її в поточній зміні.</p>'+
 (x?x.results.map((ok,i)=>'<a class="btn" href="'+dest(x.order[i],linkFor(x.order[i]))+'">'+curr(x.order[i])+'<small>'+(ok?'✓ Готово':'Повтори')+'</small></a>').join(''):'<p>MARCH, турнікет, СЛР з АЗД, сортування START, іммобілізація, теплоізоляція та комплектація IFAK.</p>')+
 '<p>Це навчальна самоперевірка. Вона не дає сертифіката й не підтверджує якість роботи руками.</p>'+menu('me');
 if(!active)$('#newExam').onclick=()=>{put('exam',{token:Date.now().toString(36),results:[],shock:Math.random()<.5,catMode:Math.floor(Math.random()*5),order:mix([8,1,4,'triage','splint','warm','kit'])});route()};
}
let repeating=null,previousMenu='',examToken='',attemptId='',tips=0,startedAt=0,recall=null,acting='',inCall=false,logbook=[],metrics=[],wasNested=false;
function resumeKey(){if(seriesRun)return 'run_series_'+seriesRun.code+'_'+seriesRun.round+'_'+seriesRun.results.length;if(repeating)return "run_repeat_"+repeating.at;return 'run_'+(examToken?'assessment_'+examToken:inCall?'call':id)+'_'+key}
function remember(changes={}){
 if(!attemptId||acting!==users.current())return;
 recall={...recall,...changes,tips,errors,notes:[...notes].slice(-10),logbook:logbook.slice(-24),metrics:metrics.slice(-8),start:startedAt};
 put(attemptId,recall)
}
function coach(){tips++;remember();tickSound('beat')}
function logAction(t){if(logbook.at(-1)!==t)logbook.push(t);remember()}
function metric(t){metrics.push(t);remember()}
function msg(t,bad=false){
 const box=$('#msg');box.className=bad?'bad':'';box.textContent=t;
 if(bad){if(examToken)users.fault(examToken);errors++;notes.add(t);remember();navigator.vibrate?.(35);tickSound('bad')}
}
function dots(n,N){
 $('#dots').innerHTML=Array.from({length:N},(_,i)=>'<i class="'+(i<n?'ok':'')+'"></i>').join('');
 const meter=$('#advance');if(meter)meter.textContent=Math.min(n+1,N)+' / '+N;
}
function restart(){
 if(examToken||seriesRun)return;
 put(attemptId,null);
 if(inCall&&key==='live')put('challenge',null);
 route()
}
function shell(name,sub,back){
 if(seriesRun){sub='Серія · '+(seriesRun.results.length+1)+' / '+seriesRun.keys.length;back=seriesPath(seriesRun.code)}
 root.className='active';document.title=name+' · ВМП та МНС by DVas';
 root.innerHTML=header(repeating?'Повтор':sub,repeating?'#review/'+repeating.at:back)+`<div class="titled"><h2>${name}</h2><span id="advance"></span></div><div class="dots" id="dots"></div><p id="goal"></p><div id="msg" role="status" aria-live="polite"></div><div id="board"></div>${examToken||seriesRun?'':'<button id="reset">'+glyph('redo')+' Почати заново</button>'}`;
 if(!examToken&&!seriesRun)$('#reset').onclick=restart;
 bindAudio();window.scrollTo(0,0)
}
function zGame(){
 const fr=document.createElement('iframe');fr.src='zanyattia/gra.html?embed=1&l='+(key==='kit'?10:key);fr.title=title(key);fr.allow='autoplay';
 fr.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#151412';document.body.appendChild(fr);
 const on=e=>{const d=e.data;if(!d||!d.vmp||e.source!==fr.contentWindow)return;
  if(d.type==='done'){errors=d.stars>=3?0:d.stars===2?1:3;tips=0;if(recall)recall.guided=false;doneZ=true}
  if(d.type==='close'){removeEventListener('message',on);fr.remove();stop=()=>{};if(doneZ)end('Тренажер, рішення й ситуація пройдено.');else location.hash='#'+id}};
 let doneZ=false;addEventListener('message',on);stop=()=>{removeEventListener('message',on);fr.remove()}
}
function start(){
 acting=users.current();attemptId=resumeKey();recall=data(attemptId,null)||{...repeating?.details.seed};startedAt=recall.start||Date.now();
 errors=recall.errors||0;notes=new Set(recall.notes||[]);tips=recall.tips||0;logbook=recall.logbook||[];metrics=recall.metrics||[];
 if(!examToken&&!inCall&&!repeating)put('active',{k:key,l:id});
 shell(inCall?'Виклик':title(key),examToken?'Контрольна зміна':inCall?'Симуляція':id===441?'Домедична · № 441':'Заняття '+num(id),examToken?'#check':inCall?'#':'#'+id);
 if((typeof key==='number'&&key>=1&&key<=9||key==='kit')&&!inCall&&!examToken&&!repeating&&!seriesRun)return zGame();
 if(key===8||key===5||key==='dispatch'||key==='stroke'||key===3||key===9||key==='burn'||key==='splint'||key==='warm'||inCall)return incident();
 if(games[key]||['crush','stress','shelter'].includes(key))return fieldMission();
 if(key==='triage'||key==='repeat')return ward();
 if(key==='kit')return inspectKit();
 if(['chem','camp'].includes(key))return depot();
 if(key==='tempo')return tempo();
 if(key==='meter')return meter();
 if(['water','supply'].includes(key))return shipment();
 return home()
}
function end(desc){
 stop();stop=()=>{};
 if(!attemptId||acting!==users.current())return;
 const currentExam=examToken&&data('exam',null);
 if(currentExam&&currentExam.fault&&!errors){errors++;notes.add('Помилка в попередній частині цієї станції.')}
 const st=errors===0&&!tips&&!recall.guided?3:errors<=2?2:1,stamp=Date.now(),name=inCall?callTitle(recall.caseId):title(key);
 if(!inCall){
  save(key,st);
  if(examToken)users.finish(key,!errors&&!tips,examToken);
  else if(!repeating?.exam&&!repeating?.practice){put('session38_'+id+'_'+key,Math.max(st,credited(id,key)));if(!repeating)put('active',null)}
 }else{
  if(key==='live')put('challenge',null);
  put('lastScenario',recall.caseId);
  put('caseBest_'+recall.caseId,Math.max(st,data('caseBest_'+recall.caseId,0)));
 }
 const entry={name,guided:!!recall.guided,k:key,l:id,err:errors,st,tips,at:stamp,scenario:inCall?recall.caseId:null,call:inCall,exam:!!examToken,practice:!!(repeating?.exam||repeating?.practice)};
 if(seriesRun)entry.series=seriesRun.code;
 const saved=saveDebrief(entry,desc);if(seriesRun)finishLeg(saved);put(attemptId,null);attemptId='';
 const ls=pool(id),idx=ls.indexOf(key),next=[...ls.slice(idx+1),...ls.slice(0,idx)].find(k=>!credited(id,k));
 root.className='active result';tickSound('end');
 const back=seriesRun?seriesPath(seriesRun.code):examToken?'#check':inCall?'#':'#'+id;
 root.innerHTML=header('Розбір',back)+recapBody(saved)+
 (!examToken&&!seriesRun&&recall.guided?'<button id="tryAlone" class="gold">Повторити самостійно '+glyph('target')+'</button>':'')+
 (seriesRun?action(back,seriesRun.results.length+1===seriesRun.keys.length?'Підсумок серії':'До наступного виклику','arrow'):examToken?action('#check','До контрольної зміни'):inCall?'<button class="'+(recall.guided?'':'gold')+'" id="again">Повторити цей виклик '+glyph('redo')+'</button>'+action('#calls','Усі виклики','signal',false):
 `<button id="redo" class="${st!==3&&!recall.guided?'gold':''}">Повторити цю ситуацію ${glyph('redo')}</button>`+action(next?dest(next):'#'+id,next?'Далі · '+curr(next):'До вправ','arrow',st===3))+
 (!examToken&&!inCall&&[1,2,3,4,5,8,9,'stroke','dispatch','meter','triage','repeat','kit','supply','water'].includes(key)?'<button id="fresh">Нова спроба '+glyph('redo')+'</button>':'')+
 (!examToken&&recall.rhythmDrill?action(dest('tempo',id===441?441:8),'Відпрацювати ритм','heart',false):'')+
 (examToken||seriesRun?'':action('#profiles/'+(inCall?'call/'+recall.caseId:id+'/'+key),'Передати телефон','person',false))+
 action('#','На головну','home',false)+disclaimer;
 if(!examToken&&!inCall&&$('#fresh'))$('#fresh').onclick=()=>{
  if(repeating)location.hash=dest(key,id);else route()
 };
 if(!examToken&&!seriesRun&&recall.guided)$('#tryAlone').onclick=()=>{
  // Only this repeat is unassisted. Keep the next lesson in the student's preferred mode.
  put('run_repeat_'+saved.at,{...saved.details.seed,soloRepeat:true});
  location.hash='repeat/'+saved.at
 };
 if(!examToken&&!seriesRun)$(inCall?'#again':'#redo').onclick=()=>{
  location.hash='repeat/'+saved.at
 };
 bindAudio();window.scrollTo(0,0)
}
function route(){
 if(typeof coachBench==='undefined'||typeof practical==='undefined'||typeof breathPage!=='function'||typeof rescueLab==='undefined'||typeof maxPage!=='function'||typeof formGuide!=='function'||typeof sceneSupport!=='function'||typeof cueMarkup!=='function'||typeof seriesLobby!=='function'||typeof saveDebrief!=='function'||typeof caseBook!=='function'||typeof depot!=='function'||typeof ward!=='function'||typeof fieldMission!=='function'||typeof incident!=='function'||typeof bar!=='function'){
  if(location.search!=='?v=59')return location.replace('play.html?v=59'+location.hash);
  root.innerHTML='<p>Не вдалося завантажити сцени. Перевір з’єднання з інтернетом.</p><button id="retry">Спробувати ще раз</button>';
  $('#retry').onclick=()=>location.reload();return
 }
 stop();stop=()=>{};window.scrollTo(0,0);root.className='';
 const [a,t,k]=location.hash.slice(1).split('/');id=+a;document.title='ВМП та МНС · by DVas';
 examToken=attemptId='';inCall=wasNested=false;repeating=seriesRun=null;
 if(a==='coach')return coachBench.open();
 if(a==='lab')return practical.open(t,k);
 if(a==='profiles'&&t==='lab'){previousMenu='lab';profiles('lab');bindAudio();return}
 if(a==='max')return maxPage(t);
 if(a==='review'||a==='repeat'){
  const x=reviewById(t);
  if(a==='review'||!x){historicalReview(x);bindAudio();return}
  repeating=x;inCall=x.call;id=x.l;key=inCall?'live_'+x.scenario:x.k;
  return start()
 }
 if(a==='builder'||a==='series'||a==='leg'){
  if(a==='leg')return beginLeg(t,k);
  if(a==='series')seriesLobby(t);else seriesDraft(t);
  bindAudio();return
 }
 if(a==='profiles'){
  if(t==='max'&&['bleed','solo'].includes(k)){previousMenu='max';profiles('max/'+k);bindAudio();return}
  if(t==='series'&&seriesKeys(k).length){
   previousMenu=t+'/'+k;profiles(previousMenu);bindAudio();return
  }
  const same=t==='call'&&Object.hasOwn(incidents,k)||pool(+t).some(v=>String(v)===k);
  profiles(same?t+'/'+k:'');bindAudio();return
 }
 previousMenu=pool(id).length?String(id):(['check','me','lessons'].includes(a)?a:'');
 if(a==='station'){
  const x=data('exam',null);key=x?.order[x.results.length];
  if(x&&x.token===t&&all.includes(key)&&String(key)===k){
   examToken=x.token;id=linkFor(key);return start()
  }
  location.replace('#check');return
 }
 if(a==='call'){inCall=true;id=0;key=Object.hasOwn(incidents,t)?'live_'+t:'live';return start()}
 if(a==='calls')caseBook();
 else if(a==='share')teaching();
 else if(a==='logbook')logReport();
 else if(a==='check')checkPanel();
 else if(a==='me')stats();
 else if(a==='lessons')catalog();
 else if(pool(id).length){
  put('lesson',id);key=pool(id).find(x=>String(x)===t);
  if(key)return start();lessonView()
 }else home();
 bindAudio()
}
function tempo(){
 $('#goal').textContent='Дорослий. 30 натискань у темпі 100–120/хв. На манекені контролюй глибину 5–6 см і повне розправлення грудної клітки.';
 msg('Торкайся кола. Відлік почнеться з першого дотику.');dots(0,30);
 $('#board').innerHTML='<div class="pacer"><span>100</span><div><i></i></div><span>120</span></div><button class="beat awaitBeat" aria-label="Компресія"><b>0 / 30</b><span>Почати</span></button><div class="pulse"></div><button id="guide" aria-pressed="false">Метроном · 110/хв</button>';
 const stamps=[];let good=0,fast=0,slow=0,done=false,pacer;
 stop=()=>clearInterval(pacer);
 $('#guide').onclick=()=>{const b=$('#guide'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));$('.beat').classList.toggle('swing',on);clearInterval(pacer);if(on){coach();pacer=setInterval(()=>tickSound('beat'),60000/110)}b.textContent=on?'Вимкнути метроном':'Метроном · 110/хв'};
 function hit(){
  if(done)return;
  $('.beat').classList.remove('awaitBeat');
  const t=performance.now(),prev=stamps[stamps.length-1];stamps.push(t);const n=stamps.length;
  let sub='Тримай ритм';
  if(n>1){
   const gap=t-prev,rate=60000/Math.max(1,gap),ok=gap>=500&&gap<=600;
   if(ok)good++;else if(gap<500)fast++;else slow++;
   const j=Math.max(0,n-5),avg=Math.round(60000*(n-1-j)/Math.max(1,t-stamps[j]));
   $('.pulse').insertAdjacentHTML('beforeend','<i class="'+(ok?'ok':'')+'" style="height:'+Math.min(47,Math.max(5,rate/4))+'px"></i>');
   $('.pacer i').style.left=Math.max(0,Math.min(100,(avg-80)*100/60))+'%';
   sub=avg+'/хв';
   msg(avg<100?'Прискорся · орієнтир 100–120/хв':avg>120?'Сповільнись · орієнтир 100–120/хв':'Темп у межах цілі. Тримай ритм.');
  }
  $('.beat').innerHTML='<b>'+n+' / 30</b><span>'+sub+'</span>';dots(n,30);
  if(n===30){done=true;let mean=29*60000/Math.max(1,t-stamps[0]);errors+=29-good;metric('Середній темп · '+Math.round(mean)+'/хв');
   if(errors)notes.add('Надто швидких інтервалів — '+fast+', повільних — '+slow+'. '+(fast>slow?'Дай грудній клітці повністю розправитися.':'Використай метроном і зберігай рівні проміжки.'));
   end('Середній темп '+Math.round(mean)+'/хв. У цілі — '+good+' із 29 інтервалів. У реальній ситуації продовжуй СЛР. Екран не вимірює глибину натискань.')}
 }
 $('.beat').onpointerdown=e=>{if(e.isPrimary)hit()};$('.beat').onclick=e=>{if(e.detail===0)hit()};
}
window.addEventListener('hashchange',route);window.addEventListener('pageshow',e=>{if(e.persisted)route()});route();
