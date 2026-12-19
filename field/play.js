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
 ['Екстрена допомога при НС',4,'Почни реанімацію, працюй з АЗД і розподіли допомогу при масовій події.',['dispatch',4,'tempo',5,6,'triage']],
 ['Радіаційні та хімічні аварії',14,'Відпрацюй два окремі виклики. Спочатку укриття, потім хімічна аварія.',['shelter','meter','chem']],
 ['Протиепідемічні заходи й евакуація',15,'У пункті прийому перетинаються потоки людей. Розведи їх і повтори сортування.',['camp','triage','repeat']]
];
const games=['','Турнікет · контроль кровотечі','Тампонування та тиск','Поранення грудної клітки','СЛР та електроди АЗД','Обструкція дихальних шляхів','Стабільне бокове положення','Шок і захист від холоду','Поранений в укритті','ДТП · виклик допомоги'];
const tasks={
 dispatch:['Людина на тротуарі'],
 burn:['Термічний опік'],crush:['Тривале здавлення'],stress:['Контакт в укритті'],
 kit:['Комплектування IFAK','За відомістю видай один справний турнікет і один цілий перев’язувальний пакет. Решту відклади для перевірки.',['Видати в IFAK','Ізолювати'],[['Турнікет • справний',0],['Бинт • розірвана упаковка',1],['Пакет • цілий, чинний',0],['Турнікет • тріснув вороток',1]],'Пошкоджене майно не можна змішувати з готовим до видачі.'],
 chem:['Межа чистої зони','Працює спеціалізована команда в ЗІЗ. Перенеси людей і речі на відповідні ділянки.',['Пост деконтамінації','Чистий сектор','Ізоляція речей'],[['Одяг у двох закритих пакетах',2],['Залишки речовини на одязі',0],['Пройдено обробку та контроль',1],['Сумка зі слідами речовини',2]],'Є ризик вторинного забруднення. Не перенось забруднені речі й людей у чистий сектор.'],
 camp:['Розведення потоків','Розташуй людей, питну воду та відходи в пункті прийому.',['Окремий огляд','Зона очікування','Чистий склад','Майданчик відходів'],[['Кашель і гарячка',0],['Закритий бак відходів',3],['Вода в заводській тарі',2],['Здоровий супровід іншої родини',1]],'Розділи потік людей із симптомами й загальний потік. Відходи тримай окремо від запасів.'],
 triage:['START • роздай позначки','Дорослі. Первинне сортування в безпечній зоні. Перемісти картки до секторів.',['I • червоний','II • жовтий','III • зелений'],[['А • не ходить, 36 вдихів/хв',0],['Б • ходить самостійно',2],['В • не ходить, 20/хв, радіальний пульс є, виконує команди',1],['Г • не ходить, 24/хв, радіального пульсу немає',0]],'У цьому сценарії START перевір ходьбу, частоту дихання, перфузію та виконання команд. Понад 30/хв або відсутній радіальний пульс вимагають негайного пріоритету.'],
 repeat:['Повторне сортування','Після зміни стану онови позначки дорослих за START.',['I • червоний','II • жовтий','III • зелений'],[['В • раніше II, тепер не виконує команд, не ходить, дихає',0],['Б • раніше III, тепер не ходить, 34/хв',0],['Д • ходить, стан без змін',2],['Е • не ходить, 22/хв, радіальний пульс є, виконує команди',1]],'Оцінюй поточний стан. Стара позначка не визначає новий пріоритет.'],
 supply:['Поповнення запасів'],water:['Резерв питної води'],meter:['Дозиметр • журнал показів'],splint:['Шина на гомілку'],warm:['Теплоізоляція'],shelter:['Укриття під час аварії'],tempo:['Ритм компресій']
};
const aid=['dispatch',1,2,3,4,'tempo',5,6,7,'splint','warm',9,'burn','crush'];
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
const iconMap={dispatch:4,stress:7,crush:5,burn:11,1:2,2:3,3:7,4:4,5:8,6:7,7:6,8:12,9:14,kit:1,supply:12,splint:5,warm:6,meter:9,shelter:15,chem:10,water:11,camp:1,triage:13,repeat:16,tempo:4};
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
function profiles(){
 const list=users.ids();
 root.innerHTML=header('Спільний телефон','#'+previousMenu)+'<h1>Хто тренується?</h1><p>Зараз грає <b>'+clean(users.name())+'</b>. Обери свій профіль перед початком заняття.</p>'+
 '<form class="panel" id="newPlayer"><label for="nick">Новий профіль</label><input id="nick" autocomplete="off" maxlength="18" placeholder="Псевдонім, наприклад Сокіл 7"><p role="status" id="warn"></p><button class="gold">Створити й почати →</button></form>'+
 list.map((p,i)=>'<button data-profile="'+i+'">'+clean(p.name)+(users.current()===p.id?' ✓':'')+'<small>'+all.filter(k=>users.load('best_'+k,0,p.id)).length+' / '+all.length+'</small></button>').join('')+
 '<button id="guest">Завершити сеанс · Новий гість →</button><p>Новий гість починає з нуля. Профілі залишаються в цьому браузері. Гостьові результати тимчасові, до нового гостя або закриття вкладки.</p><p>Профілі на спільному телефоні відкриті всім, хто ним користується. Використовуй псевдоніми без персональних даних.</p>'+menu('');
 const back=()=>{location.hash=previousMenu||''};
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
let previousMenu='',examToken='',attemptId='',tips=0,startedAt=0,recall=null,acting='',inCall=false,logbook=[],metrics=[],wasNested=false;
function resumeKey(){return 'run_'+(examToken?'assessment_'+examToken:inCall?'call':id)+'_'+key}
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
 if(examToken)return;
 put(attemptId,null);
 if(inCall)put('challenge',null);
 route()
}
function shell(name,sub,back){
 root.className='active';document.title=name+' · ВМП та МНС by DVas';
 root.innerHTML=header(sub,back)+`<div class="titled"><h2>${name}</h2><span id="advance"></span></div><div class="dots" id="dots"></div><p id="goal"></p><div id="msg" role="status" aria-live="polite"></div><div id="board"></div>${examToken?'':'<button id="reset">'+glyph('redo')+' Почати заново</button>'}`;
 if(!examToken)$('#reset').onclick=restart;
 bindAudio();window.scrollTo(0,0)
}
function start(){
 acting=users.current();attemptId=resumeKey();recall=data(attemptId,null)||{};startedAt=recall.start||Date.now();
 errors=recall.errors||0;notes=new Set(recall.notes||[]);tips=recall.tips||0;logbook=recall.logbook||[];metrics=recall.metrics||[];
 if(!examToken&&!inCall)put('active',{k:key,l:id});
 shell(inCall?'Виклик':title(key),examToken?'Контрольна зміна':inCall?'Симуляція':id===441?'Домедична · № 441':'Заняття '+num(id),examToken?'#check':inCall?'#':'#'+id);
 if(key===8||key==='dispatch'||inCall)return incident();
 if(games[key]||['burn','crush','stress','splint','warm','shelter'].includes(key))return fieldMission();
 if(key==='triage'||key==='repeat')return triage();
 if(tasks[key].length>1)return sortGame(tasks[key]);
 if(key==='tempo')return tempo();
 if(key==='meter')return meter();
 if(['water','supply'].includes(key))return stocks();
 return home()
}
function end(desc){
 stop();stop=()=>{};
 if(!attemptId||acting!==users.current())return;
 const currentExam=examToken&&data('exam',null);
 if(currentExam&&currentExam.fault&&!errors){errors++;notes.add('Помилка в попередній частині цієї станції.')}
 const st=errors===0&&!tips?3:errors<=2?2:1,stamp=Date.now(),name=inCall?callTitle(recall.caseId):title(key);
 if(!inCall){
  save(key,st);
  if(!examToken){put('session38_'+id+'_'+key,Math.max(st,credited(id,key)));put('active',null)}
  else users.finish(key,!errors&&!tips,examToken)
 }else{put('challenge',null);put('lastScenario',recall.caseId)}
 const entry={name,k:key,l:id,err:errors,st,tips,at:stamp,call:inCall,exam:!!examToken};
 put('log',[entry,...data('log',[])].slice(0,60));put(attemptId,null);attemptId='';
 const ls=pool(id),idx=ls.indexOf(key),next=[...ls.slice(idx+1),...ls.slice(0,idx)].find(k=>!credited(id,k));
 root.className='active result';tickSound('end');
 const back=examToken?'#check':inCall?'#':'#'+id;
 const headline=st===3?'Самостійно й без помилок':errors?'Є що повторити':'З підказкою';
 root.innerHTML=header('Розбір',back)+`<section class="recap"><small>${clean(name)}</small><div class="shine">${'★'.repeat(st)}<i>${'★'.repeat(3-st)}</i></div><h1>${headline}</h1>
 <p>${clean(desc)}</p><div class="counts"><b>Помилок · ${errors}</b><b>Підказок · ${tips}</b></div></section>`+
 (metrics.length?'<div class="metrics">'+metrics.map(t=>'<span>'+clean(t)+'</span>').join('')+'</div>':'')+
 (notes.size?sectionHead('Розбір дій')+[...notes].slice(0,6).map(t=>'<div class="lessonNote">'+clean(t)+'</div>').join(''):'')+
 (logbook.length?'<details><summary>Послідовність дій · '+logbook.length+'</summary><ol>'+logbook.map(t=>'<li>'+clean(t)+'</li>').join('')+'</ol></details>':'')+
 (examToken?action('#check','До контрольної зміни'):inCall?'<button class="gold" id="again">Новий виклик '+glyph('arrow')+'</button>'+action('#me','Мій прогрес','chart',false):
 `<button id="redo" class="${st!==3?'gold':''}">Повторити вправу ${glyph('redo')}</button>`+action(next?dest(next):'#'+id,next?'Далі · '+curr(next):'До вправ','arrow',st===3))+
 action('#','На головну','home',false)+disclaimer;
 if(!examToken)$(inCall?'#again':'#redo').onclick=route;
 bindAudio();window.scrollTo(0,0)
}
function route(){
 if(typeof fieldMission!=='function'||typeof incident!=='function'||typeof bar!=='function'){
  if(location.search!=='?v=40')return location.replace('play.html?v=40'+location.hash);
  root.innerHTML='<p>Не вдалося завантажити сцени. Перевір з’єднання з інтернетом.</p><button id="retry">Спробувати ще раз</button>';
  $('#retry').onclick=()=>location.reload();return
 }
 stop();stop=()=>{};window.scrollTo(0,0);root.className='';
 const [a,t,k]=location.hash.slice(1).split('/');id=+a;document.title='ВМП та МНС · by DVas';
 examToken=attemptId='';inCall=wasNested=false;
 if(a==='profiles'){profiles();bindAudio();return}
 previousMenu=pool(id).length?String(id):(['check','me','lessons'].includes(a)?a:'');
 if(a==='station'){
  const x=data('exam',null);key=x?.order[x.results.length];
  if(x&&x.token===t&&all.includes(key)&&String(key)===k){
   examToken=x.token;id=linkFor(key);return start()
  }
  location.replace('#check');return
 }
 if(a==='call'){inCall=true;id=0;key='live';return start()}
 if(a==='check')checkPanel();
 else if(a==='me')stats();
 else if(a==='lessons')catalog();
 else if(pool(id).length){
  put('lesson',id);key=pool(id).find(x=>String(x)===t);
  if(key)return start();lessonView()
 }else home();
 bindAudio()
}
function sortGame([name,goal,targets,items,reason]){
 let selected=null,n=0,ghost;
 $('#goal').textContent=goal;msg('Перетягни картку в сектор або торкнися картки, а потім сектора.');dots(n,items.length);
 $('#board').innerHTML='<div class="slots">'+targets.map((t,i)=>'<button data-zone="'+i+'">'+t+'<em>0</em></button>').join('')+'</div><div class="stock">'+mix(items).map(([t,i])=>'<button data-to="'+i+'">'+kitIcon((key==='kit'?(t.includes('Турнікет')?2:3):key==='chem'?(i===2?12:10):[7,14,11,1][i]))+t+'</button>').join('')+'</div>';
 const clear=()=>{ghost?.remove();ghost=null;document.querySelectorAll("[data-zone]").forEach(z=>z.classList.remove("over"))};stop=clear;
 function select(b){selected?.classList.remove('sel');selected=b;b.classList.add('sel')}
 function drop(z){
  if(!selected)return msg('Вибери картку нижче.');
  if(z.dataset.zone!==selected.dataset.to){const detail=key==='kit'?(selected.dataset.to==='1'?'Пошкоджене спорядження слід ізолювати.':'За відомістю цей предмет придатний до видачі.'):reason;return msg(detail,true)}
  selected.disabled=true;selected.textContent='✓ '+z.firstChild.textContent;selected.classList.remove('sel');selected=null;
  const count=z.querySelector('em');count.textContent=+count.textContent+1;
  dots(++n,items.length);msg('Прийнято. Продовжуй розподіл.');
  if(n===items.length)end('Усі картки розподілено. '+reason);
 }
 document.querySelectorAll('[data-zone]').forEach(z=>z.onclick=()=>drop(z));
 document.querySelectorAll('[data-to]').forEach(b=>{
  b.onclick=()=>{if(!b.disabled)select(b)};
  b.onpointerdown=e=>{if(!e.isPrimary||b.disabled)return;select(b);b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{
   if(!b.hasPointerCapture(e.pointerId))return;
   document.querySelectorAll('[data-zone]').forEach(z=>z.classList.toggle('over',z.contains(document.elementFromPoint(e.clientX,e.clientY))));if(!ghost){ghost=document.createElement('div');ghost.className='float';ghost.textContent=b.textContent;document.body.append(ghost)}
   ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
  };
  b.onpointerup=e=>{clear();const z=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-zone]');if(z)drop(z)};
  b.onpointercancel=clear;
 });
}
function stocks(){
 const water=key==='water',unit=water?'л':'шт.',count=8+Math.floor(Math.random()*12),have=2+Math.floor(Math.random()*6),need=count*(water?3:2)-have;
 $('#goal').textContent=(water?'Заявка на зміну — '+count+' людей по 3 л питної води. Це умова вправи.':'Замовлено '+count+' укладок по 2 пакети.')+' На складі '+have+' '+unit+'. Поповни запас точно за заявкою.';
 msg('Перетягни повзунок. Для точності використовуй + і −.');
 $('#board').innerHTML='<div class="panel"><div class="bar">'+kitIcon(water?11:12)+'<div id="meter"></div></div><input type="range" min="0" max="64" value="0" aria-label="Поповнення"><div class="tools"><button>−</button><button>+</button></div><button class="gold">Оформити заявку</button></div>';
 const slider=$('input'),draw=()=>{$('#meter').textContent='+'+slider.value+' '+unit;dots(Math.ceil(+slider.value/4),16)};
 slider.oninput=draw;draw();$('.tools button').onclick=()=>{slider.stepDown();draw()};$('.tools button:last-child').onclick=()=>{slider.stepUp();draw()};
 $('.gold').onclick=()=>{let diff=need-slider.value;if(diff)return msg(diff>0?'Не вистачає ще '+diff+' '+unit:'Зайвий обсяг — '+(-diff)+' '+unit,true);end('До наявних '+have+' додано '+need+' '+unit+' Загалом '+(have+need)+' '+unit)};
}
function meter(){
 let n=0,timer,value,log=[];stop=()=>clearTimeout(timer);
 $('#goal').textContent='Умовний прилад пройшов самотестування. Зареєструй три стабільні покази потужності дози без зміни одиниць.';
 function read(){
  dots(n,3);msg('Точка '+['А','Б','В'][n]+' • дочекайся стабілізації.');
  $('#board').innerHTML='<div class="panel"><div class="bar">'+kitIcon(9)+'<div id="meter">••• мкЗв/год</div></div><p>'+log.join(' · ')+'</p><input inputmode="decimal" placeholder="0,00" aria-label="Показ приладу"><button class="gold" disabled>Записати • мкЗв/год</button></div>';
  timer=setTimeout(()=>{value=(10+Math.floor(Math.random()*70))/100;$('#meter').textContent=value.toFixed(2)+' мкЗв/год';$('.gold').disabled=false;msg('Показ стабільний. Занеси його в журнал.')},1300);
  $('.gold').onclick=()=>{if(Number($('input').value.replace(',','.'))!==value)return msg('Помилка запису. Звір десятковий роздільник і цифри.',true);log.push('АБВ'[n]+' — '+value.toFixed(2));if(++n<3)read();else end('Журнал у мкЗв/год. '+log.join(' · ')+'. Симуляція не визначає безпечність території.')};
 }read()
}
function triage(){
 const report=key==='repeat',cases=mix(tasks[key][3]);
 let pos=0;
 const reasons={
  А:'Частота дихання понад 30 за хвилину. Потрібна негайна допомога.',
  Б:report?'Стан змінився. Людина вже не ходить і дихає понад 30 разів за хвилину.':'Людина ходить самостійно. Спрямуй її до визначеного місця та переоціни стан.',
  В:report?'Людина дихає, але перестала виконувати прості команди. Це зміна пріоритету.':'Людина не ходить. Дихання до 30 за хвилину, променевий пульс є, команди виконує.',
  Г:'Пульс на променевій артерії не визначається. Це ознака недостатньої перфузії.',
  Д:'Людина може йти. Потрібні нагляд і повторна оцінка.',
  Е:'Людина не ходить. Дихання до 30 за хвилину, променевий пульс є, команди виконує.'
 };
 const labels=['І · Негайно','ІІ · Відкладено','ІІІ · Легкі'];
 $('#goal').textContent=report?'У пункті збору стан людей змінився. Онови позначки.':'Безпечна зона. Усі четверо дорослих дихають. Проведи сортування.';
 const show=()=>{
  const [txt,ok]=cases[pos], [who,info]=txt.split(' • ');
  dots(pos,4);msg('Перетягни позначку на картку або торкнися позначки.');
  $('#board').innerHTML='<article class="patient"><div class="casehead">'+kitIcon(13)+'<div><small>START  /  '+num(pos+1)+' з 04</small><h2>Постраждалий '+who+'</h2></div></div><p>'+info.replace('радіальн','променев')+'</p><div class="tagzone">Місце для позначки</div></article><div class="tags">'+labels.map((name,i)=>'<button data-p="'+i+'"><span></span>'+name+'</button>').join('')+'</div><div id="explain"></div>';
  let locked=false;
  const check=i=>{
   if(locked)return;
   const pass=i===ok;locked=pass;
   const note=reasons[who];
   const tag=$('.tagzone');tag.textContent=labels[i];tag.className='tagzone t'+i;
   msg(pass?'Правильно. '+note:'Зміни позначку. '+note,!pass);
   if(pass){
    dots(pos+1,4);$('.tags').innerHTML='<button class="gold">'+(pos===3?'Розбір':'Наступна людина')+' →</button>';
    $('.tags button').onclick=()=>{if(++pos<4)show();else end('Чотирьох людей розподілено. Після зміни стану проведи повторне сортування.')};
   }
  };
  document.querySelectorAll('[data-p]').forEach(b=>{
   let y=null;
   b.onpointerdown=e=>{if(!e.isPrimary)return;y=e.clientY;b.setPointerCapture(e.pointerId)};
   b.onpointermove=e=>{if(y===null)return;b.style.transform='translateY('+Math.min(0,e.clientY-y)+'px)';$('.tagzone').classList.toggle('over',e.clientY<$('.tags').getBoundingClientRect().top)};
   b.onpointercancel=()=>{y=null;b.style.transform='';$('.tagzone').classList.remove('over')};
   b.onpointerup=e=>{if(y===null)return;let r=$('.patient').getBoundingClientRect(),tap=Math.abs(e.clientY-y)<10;b.onpointercancel();if(tap||(e.clientY>=r.top&&e.clientY<=r.bottom&&e.clientX>=r.left&&e.clientX<=r.right))check(+b.dataset.p)};
   b.onclick=e=>{if(e.detail===0)check(+b.dataset.p)};
  });
 };show()
}
function tempo(){
 $('#goal').textContent='Дорослий. 30 натискань у темпі 100–120/хв. На манекені контролюй глибину 5–6 см і повне розправлення грудної клітки.';
 msg('Торкайся кола. Відлік почнеться з першого дотику.');dots(0,30);
 $('#board').innerHTML='<div class="pacer"><span>100</span><div><i></i></div><span>120</span></div><button class="beat" aria-label="Компресія"><b>0 / 30</b><span>Почати</span></button><div class="pulse"></div><button id="guide" aria-pressed="false">Візуальний метроном · 110/хв</button>';
 const stamps=[];let good=0,fast=0,slow=0,done=false;
 $('#guide').onclick=()=>{const b=$('#guide'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));$('.beat').classList.toggle('swing',on);if(on)coach();b.textContent=on?'Вимкнути метроном':'Візуальний метроном · 110/хв'};
 function hit(){
  if(done)return;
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
