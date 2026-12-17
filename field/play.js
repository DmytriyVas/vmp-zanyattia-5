'use strict';
const $=s=>document.querySelector(s), root=$('#play');
const lessons=[
 ['Військово-медична допомога · MARCH',8,'Спочатку оціни загрозу. В укритті зупини кровотечу й оглянь груди.',[8,1,2,3,7,'warm']],
 ['Медичне майно',10,'На пункт забезпечення надійшла партія майна. Перевір її та збери укладку.',['kit','supply']],
 ['Поранення та евакуація',2,'Перевір кінцівку, зафіксуй її й підготуй постраждалого до транспортування.',['splint',2,9]],
 ['Шок, здавлення й опіки',7,'У ДТП є кілька постраждалих. Захисти їх від тепловтрати та надай допомогу.',[7,9,'warm']],
 ['Бойовий стрес і радіаційний захист',11,'Організуй підтримку в укритті й зафіксуй покази приладу.',['meter','shelter'],'index'],
 ['Хімічне ураження',12,'Рятувальники вивели людей. Захисти чистий сектор і проведи сортування після деконтамінації.',['chem','triage']],
 ['Гігієна військ',13,'Забезпеч підрозділ водою та розділи чисті й забруднені потоки.',['water','camp']],
 ['Екстрена допомога при НС',4,'Почни реанімацію, працюй з АЗД і розподіли допомогу при масовій події.',[4,'tempo',5,6,'triage'],'bls'],
 ['Радіаційні та хімічні аварії',14,'Відпрацюй два окремі виклики. Спочатку укриття, потім хімічна аварія.',['shelter','meter','chem']],
 ['Протиепідемічні заходи й евакуація',15,'У пункті прийому перетинаються потоки людей. Розведи їх і повтори сортування.',['camp','triage','repeat']]
];
const games=['','Турнікет і час накладання','Тампонування та тиск','Поранення грудної клітки','СЛР та електроди АЗД','Обструкція дихальних шляхів','Стабільне бокове положення','Шок і захист від холоду','Зони загрози та MARCH','ДТП і кілька постраждалих'];
const tasks={
 kit:['Комплектування IFAK','За відомістю видай один справний турнікет і один цілий перев’язувальний пакет. Решту відклади для перевірки.',['Видати в IFAK','Ізолювати'],[['Турнікет • справний',0],['Бинт • розірвана упаковка',1],['Пакет • цілий, чинний',0],['Турнікет • тріснув вороток',1]],'Пошкоджене майно не можна змішувати з готовим до видачі.'],
 chem:['Межа чистої зони','Працює спеціалізована команда в ЗІЗ. Перенеси людей і речі на відповідні ділянки.',['Пост деконтамінації','Чистий сектор','Ізоляція речей'],[['Одяг у двох закритих пакетах',2],['Залишки речовини на одязі',0],['Пройдено обробку та контроль',1],['Сумка зі слідами речовини',2]],'Є ризик вторинного забруднення. Не перенось забруднені речі й людей у чистий сектор.'],
 camp:['Розведення потоків','Розташуй людей, питну воду та відходи в пункті прийому.',['Окремий огляд','Зона очікування','Чистий склад','Майданчик відходів'],[['Кашель і гарячка',0],['Закритий бак відходів',3],['Вода в заводській тарі',2],['Здоровий супровід іншої родини',1]],'Розділи потік людей із симптомами й загальний потік. Відходи тримай окремо від запасів.'],
 triage:['START • роздай позначки','Дорослі. Первинне сортування в безпечній зоні. Перемісти картки до секторів.',['I • червоний','II • жовтий','III • зелений'],[['А • не ходить, 36 вдихів/хв',0],['Б • ходить самостійно',2],['В • не ходить, 20/хв, радіальний пульс є, виконує команди',1],['Г • не ходить, 24/хв, радіального пульсу немає',0]],'У цьому сценарії START перевір ходьбу, частоту дихання, перфузію та виконання команд. Понад 30/хв або відсутній радіальний пульс вимагають негайного пріоритету.'],
 repeat:['Повторне сортування','Після зміни стану онови позначки дорослих за START.',['I • червоний','II • жовтий','III • зелений'],[['В • раніше II, тепер не виконує команд, не ходить, дихає',0],['Б • раніше III, тепер не ходить, 34/хв',0],['Д • ходить, стан без змін',2],['Е • не ходить, 22/хв, радіальний пульс є, виконує команди',1]],'Оцінюй поточний стан. Стара позначка не визначає новий пріоритет.'],
 supply:['Поповнення запасів'],water:['Резерв питної води'],meter:['Дозиметр • журнал показів'],splint:['Шина на гомілку'],warm:['Теплоізоляція'],shelter:['Укриття під час аварії'],tempo:['Ритм компресій']
};
const aid=[1,2,3,4,'tempo',5,6,7,'splint','warm',9];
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
const iconMap={1:2,2:3,3:7,4:4,5:8,6:7,7:6,8:12,9:14,kit:1,supply:12,splint:5,warm:6,meter:9,shelter:15,chem:10,water:11,camp:1,triage:13,repeat:16,tempo:4};
const kitIcon=n=>'<span aria-hidden="true" class="item" style="background-position:'+((n-1)%4*100/3)+'% '+Math.floor((n-1)/4)*100/3+'%"></span>';
const curr=k=>names[k]||title(k);
const paths={home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',heart:'M3 11C0 4 8 1 12 7c4-6 12-3 9 4L12 21z M5 12h4l2-3 2 6 2-3h4',chart:'M5 20v-6m7 6V5m7 15V9',arrow:'M5 12h14m-6-6 6 6-6 6',back:'M15 5l-7 7 7 7',check:'m4 12 5 5L20 6',share:'M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3',play:'M7 4l13 8-13 8z',book:'M12 6C8 4 5 4 2 5v15q5-2 10 0 5-2 10 0V5q-5-1-10 1v14'};
const glyph=k=>'<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const data=users.load,put=users.set;
const all=[...new Set(lessons.flatMap(l=>l[3]))],pool=a=>a===441?aid:lessons[a-1]?.[3]||[];
const last=k=>data('last_'+k,get(k));
const dest=(k,l=id)=>games[k]?'march.html?v=37&drill='+k+'&lesson='+l:'#'+l+'/'+k;
const num=x=>String(x).padStart(2,'0');
const linkFor=k=>lessons.findIndex(l=>l[3].includes(k))+1;
const track=(n,max)=>'<div class="track"><b style="width:'+n/max*100+'%"></b></div>';
const menu=which=>'<nav>'+[['','home','Заняття'],['441','heart','Домедична'],['me','chart','Прогрес']].map(([v,g,t])=>'<a href="#'+v+'" '+(which===v?'aria-current="page"':'')+'>'+glyph(g)+t+'</a>').join('')+'</nav>';
const header=(label,href='#')=>'<header><a class="round" href="'+href+'" aria-label="Назад">'+glyph('back')+'</a><small>'+label+'</small><a class="round" href="#me" aria-label="Мій прогрес">'+glyph('chart')+'</a></header>';
const hero=(img,k,h,p)=>'<div class="hero"><img src="field/m'+img+'.webp" alt=""><small>'+k+'</small><h1>'+h+'</h1><p>'+p+'</p></div>';
const disclaimer='<footer>Профілі тренажера діють лише в цьому браузері. Для занять із журналом окремо перевір ім’я та групу. Зірки не впливають на оцінку в журналі. Відпрацюй техніку з інструктором на манекені. У реальній надзвичайній ситуації дзвони 103 або 112.<br><a href="sources.html">Джерела й межі вправ</a> · <a href="./">Головна курсу</a></footer>';
const badge=k=>get(k)?'<span class="rating" aria-label="'+get(k)+' з 3">'+'★'.repeat(get(k))+'<i>'+'★'.repeat(3-get(k))+'</i></span>':glyph('arrow');
const row=(k,i,l=id)=>'<a class="task" href="'+dest(k,l)+'">'+kitIcon(iconMap[k])+'<div><small>'+(i===null?'ПЗ '+num(l):'Етап '+num(i+1))+(last(k)&&last(k)<3?' · Повтори':'')+'</small><b>'+title(k)+'</b></div>'+badge(k)+'</a>';
const clean=t=>String(t).replace(/[&<>"']/g,s=>'&#'+s.charCodeAt(0)+';');
const who=()=>'<a class="journal switch" href="#profiles"><i></i><span>'+clean(users.name())+'</span>⌄</a>';
const modeLink=()=>'<a class="aid examLink" href="#check">'+kitIcon(13)+'<div><b>Контрольна зміна</b><small>7 станцій · самоперевірка</small></div>'+glyph('arrow')+'</a>';
function profiles(){
 const list=users.ids();
 root.innerHTML=header('Спільний телефон','#'+previousMenu)+'<h1>Хто тренується?</h1><p>Зараз грає <b>'+clean(users.name())+'</b>. Обери свій профіль перед початком заняття.</p>'+
 '<form class="panel" id="newPlayer"><label for="nick">Новий профіль</label><input id="nick" autocomplete="off" maxlength="18" placeholder="Псевдонім, наприклад Сокіл 7"><p role="status" id="warn"></p><button class="gold">Створити й почати →</button></form>'+
 list.map((p,i)=>'<button data-profile="'+i+'">'+clean(p.name)+(users.current()===p.id?' ✓':'')+'<small>'+all.filter(k=>users.load('best_'+k,0,p.id)).length+' / '+all.length+'</small></button>').join('')+
 '<button id="guest">Завершити сеанс · Новий гість →</button><p>Новий гість починає з нуля. Профілі залишаються в цьому браузері. Гостьові результати тимчасові, до нового гостя або закриття вкладки.</p><p>Усі, хто має пристрій, можуть відкрити будь-який профіль. Використовуй псевдоніми без персональних даних. Навчальний журнал працює окремо.</p>'+menu('');
 const back=()=>{location.hash=previousMenu||''};
 $('#newPlayer').onsubmit=e=>{e.preventDefault();const problem=users.create($('#nick').value);if(problem)$('#warn').textContent=problem;else back()};
 document.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>{users.switchTo(list[+b.dataset.profile].id);back()});
 $('#guest').onclick=()=>{users.guest();back()};
}
let previousMenu='',examToken='';
function checkPanel(){
 const x=data('exam',null),n=x?.results.length||0,complete=x&&n===x.order.length;
 const count=x?.results.filter(Boolean).length||0;
 const active=x&&!complete,k=active?x.order[n]:null;
 root.innerHTML=header('ВМП та МНС')+who()+hero(8,'Самоперевірка','Контрольна зміна','Сім практичних станцій у випадковому порядку. На кожній можна виправити помилку.')+
 (x?'<div class="panel"><small>'+(complete?'Підсумок':'Пройдено '+n+' / 7')+'</small><h2>'+count+' із 7 без помилок</h2>'+track(n,7)+(complete?'<p>'+(count===7?'Зміну пройдено. Наступний крок — демонстрація навичок інструктору.':'Зміна завершена. Повтори позначені вправи перед новою спробою.')+'</p>':'')+'</div>':'')+
 (active?'<a class="btn gold" href="'+(games[k]?dest(k,linkFor(k))+'&check='+x.token:'#station/'+x.token+'/'+k)+'">Станція '+(n+1)+' · '+curr(k)+' →</a>':'<button id="newExam" class="gold">'+(complete?'Нова зміна':'Розпочати зміну')+' →</button>')+
 '<p>Критерій проходження — усі сім станцій без помилок і без демонстрації рухів. Зупинитися можна між станціями. Після помилки повтор зберігає її в поточній зміні.</p>'+
 (x?x.results.map((ok,i)=>'<a class="btn" href="'+dest(x.order[i],linkFor(x.order[i]))+'">'+curr(x.order[i])+'<small>'+(ok?'✓ Готово':'Повтори')+'</small></a>').join(''):'<p>MARCH, турнікет, СЛР з АЗД, сортування START, іммобілізація, теплоізоляція та комплектація IFAK.</p>')+
 '<p>Це навчальна самоперевірка. Вона не дає сертифіката й не підтверджує якість роботи руками.</p>'+menu('me');
 if(!active)$('#newExam').onclick=()=>{put('exam',{token:Date.now().toString(36),results:[],order:mix([8,1,4,'triage','splint','warm','kit'])});route()};
}
function home(){
 let current=Number(data('lesson',1));if(!lessons[current-1]||pool(current).every(get))current=lessons.findIndex(l=>l[3].some(k=>!get(k)))+1||1;
 const played=all.filter(get).length,focus=pool(current).find(k=>!get(k))||all.find(k=>last(k)<3);
 root.innerHTML='<header class="brand"><span><b>✚</b> ВМП та МНС</span>'+who()+'</header>'+
 '<section class="coverart"><div><small>Тренажер виживання</small><h1>Перша<br>зміна</h1></div><a class="resume" href="'+(focus?dest(focus,pool(current).includes(focus)?current:linkFor(focus)):'#me')+'"><span><small>'+(played?'Продовжити':'Почати тренування')+'</small><b>'+(focus?curr(focus):'Результати')+'</b></span>'+glyph('play')+'</a></section>'+
 '<div class="paths"><a class="aid" href="#1">'+kitIcon(12)+'<div><b>Військово-медична допомога</b><small>MARCH</small></div>'+glyph('arrow')+'</a><a class="aid" href="#441">'+kitIcon(4)+'<div><b>Домедична допомога</b><small>Цивільні ситуації · № 441</small></div>'+glyph('arrow')+'</a></div>'+modeLink()+
 '<div class="heading"><h2>Практичні заняття</h2><span>'+lessons.filter(l=>l[3].every(get)).length+' / 10</span></div><div class="grid">'+lessons.map(([name,img,p,ls],i)=>{
 const n=ls.filter(get).length;
 return '<a class="tile" href="#'+(i+1)+'"><img loading="lazy" src="field/m'+img+'.webp" alt=""><div><small>ПЗ '+num(i+1)+' · '+n+' / '+ls.length+'</small><b>'+name+'</b>'+track(n,ls.length)+'</div>'+(n===ls.length?glyph('check'):glyph('arrow'))+'</a>'
 }).join('')+'</div>'+disclaimer+menu('');
}
function stats(){
 const played=all.filter(get),weak=played.filter(k=>last(k)<3),perfect=played.filter(k=>last(k)===3);
 const list=a=>a.map(k=>row(k,null,linkFor(k))).join('');
 root.innerHTML=header('Моя практика')+who()+modeLink()+'<div class="scorecard"><div class="dial" style="--pct:'+played.length/all.length*100+'%"><b>'+played.length+'<small>із '+all.length+'</small></b></div><div><small>Унікальні вправи</small><h2>'+perfect.length+' на три зірки</h2><p>За останньою спробою</p></div></div>'+
 (weak.length?'<h2>Повтори сьогодні</h2><p>В останній спробі були помилки. На картці видно найкращий результат.</p>'+list(weak):'<p>'+(played.length?'Усі пройдені вправи виконано на три зірки.':'Перша спроба відкриє тут твій результат.')+'</p>')+
 '<h2>Ще не пройдено</h2>'+(list(all.filter(k=>!get(k)))||'<p>Усі вправи пройдено.</p>')+(perfect.length?'<h2>Успішно пройдено</h2>'+list(perfect):'')+disclaimer+menu('me');
}
function route(){
 stop();stop=()=>{};window.scrollTo(0,0);root.className='';
 const [a,t]=location.hash.slice(1).split('/');id=+a;
 examToken='';
 if(a==='profiles')return profiles();
 previousMenu=(lessons[id-1]||id===441)?String(id):(['check','me'].includes(a)?a:'');
 if(a==='check')return checkPanel();
 if(a==='station'){
  const x=data('exam',null);key=x?.order[x.results.length];
  if(!x||x.token!==t||!tasks[key]||String(key)!==location.hash.split('/')[2])return checkPanel();
  examToken=x.token;id=linkFor(key);return start()
 }
 if(a==='me')return stats();
 if(!lessons[id-1]&&id!==441)return home();
 const [name,img,p,ls,extra]=id===441?['Домедична допомога',4,'Обери одну дію або пройди всі вправи поспіль.',aid]:lessons[id-1];
 if(id!==441)put('lesson',id);
 key=ls.find(k=>String(k)===t);
 if(key&&tasks[key])return start();
 const next=ls.find(k=>!get(k)),done=ls.filter(get).length;
 root.innerHTML=header(id===441?'МОЗ № 441':'Практичне заняття '+num(id))+who()+hero(img,done+' / '+ls.length+' вправ',name,p)+
 (id===1?'<a class="btn gold" href="practicum/march-training.html">Повний сценарій MARCH →</a><p>Окрема сцена без зірок. Нижче можна потренувати окремі дії.</p>':'')+
 (next?'<a class="btn '+(id===1?'':'gold')+'" href="'+dest(next)+'">'+(id===1?'Вправи · '+curr(next):done?'Продовжити':'Почати')+glyph('play')+'</a>':'<a href="#me" class="btn gold">Пройдено · До результатів'+glyph('check')+'</a>')+
 '<div class="heading"><h2>Вправи</h2><button class="round" id="copy" aria-label="Скопіювати посилання">'+glyph('share')+'</button></div><div class="grid">'+ls.map((k,i)=>row(k,i)).join('')+'</div>'+
 ([5,6,10].includes(id)?'<a class="btn" href="z'+id+'.html">Заняття '+id+' · контроль і тренування ↗</a>':'')+(extra?'<a class="btn" href="practicum/'+extra+'.html">Додаткова сцена · '+(id===5?'Психологічна підтримка':'СЛР')+' ↗</a>':'')+'<a class="btn" href="march.html?v=37">Окремий курс із журналом →</a>'+disclaimer+menu(id===441?'441':'');
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('#copy').innerHTML=glyph('check');$('.heading h2').textContent='Посилання скопійовано'}catch{prompt('Скопіюй посилання',location.href)}};
}
function msg(t,bad=false){if(bad&&examToken)users.fault(examToken);$('#msg').className=bad?'bad':'';$('#msg').textContent=t;if(bad){errors++;notes.add(t);navigator.vibrate?.(35)}}
function dots(n,N){$('#dots').innerHTML=Array.from({length:N},(_,i)=>'<i class="'+(i<n?'ok':'')+'"></i>').join('')}
function start(){
 root.className='active';errors=0;notes=new Set();root.innerHTML=header('Вправа • '+(id===441?'№ 441':'ПЗ '+id),'#'+id)+'<h2>'+title(key)+'</h2><div class="dots" id="dots"></div><p id="goal"></p><div id="msg" aria-live="polite"></div><div id="board"></div><button id="reset">Почати заново ↻</button>';
 $('#reset').onclick=route;
 if(examToken){$('#reset').hidden=true;$('#reset').style.display='none';$('header a').href='#check';$('header small').textContent='Контрольна зміна'}
 if(key==='triage'||key==='repeat')return triage();if(tasks[key].length>1)return sortGame(tasks[key]);
 if(key==='tempo')return tempo();
 if(key==='meter')return meter();
 if(['water','supply'].includes(key))return stocks();
 scene();
}
function end(desc){
 stop();stop=()=>{};const st=errors===0?3:errors<=2?2:1;save(key,st);put('last_'+key,st);
 const ls=pool(id),idx=ls.indexOf(key),next=[...ls.slice(idx+1),...ls.slice(0,idx)].find(k=>!get(k));
 root.innerHTML=header('Розбір','#'+id)+'<section class="recap">'+kitIcon(iconMap[key])+'<div class="shine">'+'★'.repeat(st)+'<i>'+'★'.repeat(3-st)+'</i></div><h2>'+title(key)+'</h2><p>'+desc+'</p><b>Помилок за спробу — '+errors+'</b></section>'+[...notes].map(t=>'<div class="lessonNote">'+t+'</div>').join('')+
 '<button id="redo" class="'+(errors?'gold':'')+'">Повторити вправу ↻</button><a class="btn '+(!errors?'gold':'')+'" href="'+(next?dest(next):'#'+id)+'">'+(next?'Далі · '+curr(next):'До вправ')+glyph('arrow')+'</a>'+disclaimer;
 if(examToken){
  users.finish(key,!errors,examToken);
  $('#redo').style.display='none';$('.recap ~ a.btn').href='#check';$('.recap ~ a.btn').textContent='До контрольної зміни →';$('header a').href='#check';
 }else $('#redo').onclick=route;window.scrollTo(0,0)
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
 $('#guide').onclick=()=>{const b=$('#guide'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));$('.beat').classList.toggle('swing',on);b.textContent=on?'Вимкнути метроном':'Візуальний метроном · 110/хв'};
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
  if(n===30){done=true;let mean=29*60000/Math.max(1,t-stamps[0]);errors=29-good;
   if(errors)notes.add('Надто швидких інтервалів — '+fast+', повільних — '+slow+'. '+(fast>slow?'Дай грудній клітці повністю розправитися.':'Використай метроном і зберігай рівні проміжки.'));
   end('Середній темп '+Math.round(mean)+'/хв. У цілі — '+good+' із 29 інтервалів. У реальній ситуації продовжуй СЛР. Екран не вимірює глибину натискань.')}
 }
 $('.beat').onpointerdown=e=>{if(e.isPrimary)hit()};$('.beat').onclick=e=>{if(e.detail===0)hit()};
}
function scene(){
 const leg=key==='splint',room=key==='shelter';
 const stages=leg?[
 ['Пульс до фіксації • затримай палець на тилі стопи',294,128,27,'Пульс є. Помічник стабілізує кінцівку.'],
 ['Протягни шину від стегна до стопи',65,186,35,'Коліно й гомілковостопний суглоб охоплено.',297,186],
 ['Закріпи ремінь на стегні',79,140,29,'Верхній ремінь зафіксовано.'],
 ['Закріпи ремінь вище щиколотки',238,143,26,'Нижній ремінь зафіксовано.'],
 ['Повторно перевір пульс на тилі стопи',294,128,27,'Пульс збережено. Передай результат бригаді.']
 ]:room?[
 ['Закрий вікно',75,82,48,'Вікно зачинене.'],['Вимкни приплив зовнішнього повітря',266,51,43,'Вентиляцію вимкнено.'],['Зачини зовнішні двері',273,160,38,'Двері зачинені.'],['Увімкни офіційні сповіщення',123,203,39,'Залишайся в укритті подалі від вікон. Калію йодид приймай лише після офіційного розпорядження.']
 ]:[
 ['Проведи килимок уздовж тіла під постраждалим',57,203,36,'Ізоляція від холодної поверхні є.',307,203],
 ['Розгорни суху ковдру від плечей до стоп',102,126,34,'Тіло вкрите. Обличчя відкрите.',309,126],
 ['Перевір дихання • затримай палець біля обличчя',55,123,30,'Дихання нормальне. Спостерігай до приїзду бригади.']
 ];
 $('#goal').textContent=leg?'Закрита травма гомілки. Місце безпечне, 103 викликано. Ти навчений іммобілізації. Не випрямляй кінцівку.':room?'Офіційне повідомлення про радіаційну аварію. Ти вже в укритті. Ізолюй приміщення.':'Людина при свідомості, у сухому одязі, травм немає. 103 викликано. Рухай обережно.';
 let i=0,from,stamp,hint=false,progress=0;
 $('#board').innerHTML='<svg viewBox="0 0 360 260" aria-label="Тренувальна сцена"></svg><div class="tools"><button id="hint">Показати рух</button></div>';
 const svg=$('#board > svg'),rect=(x,y,w,h,c,r=6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>',circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',text=(x,y,t)=>'<text x="'+x+'" y="'+y+'" fill="white" font-size="13" text-anchor="middle">'+t+'</text>';
 function draw(){
 const [label,x,y,r,fb,X,Y]=stages[i];dots(i,stages.length);
 const defs='<defs><linearGradient id="limb" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b17455"/><stop offset=".22" stop-color="#f1ba92"/><stop offset=".48" stop-color="#ffd4ac"/><stop offset=".85" stop-color="#bb7554"/><stop offset="1" stop-color="#7a4841"/></linearGradient><linearGradient id="foil"><stop stop-color="#b56b2b"/><stop offset=".45" stop-color="#ffe085"/><stop offset=".58" stop-color="#dfa23f"/><stop offset="1" stop-color="#8f5926"/></linearGradient><linearGradient id="glass" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#5081a0"/><stop offset="1" stop-color="#ffc88b"/></linearGradient><pattern id="mesh" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14L14 0" stroke="#ffffff26" stroke-width="2"/></pattern></defs>';
 const strap=x=>rect(x-11,102,22,99,'#102032',4)+rect(x-8,111,16,78,'#384f64',3)+rect(x-13,128,26,20,'#0a1521',4)+rect(x-8,133,16,10,'#7296a9',1);
 const radio='<svg x="88" y="163" width="72" height="72" viewBox="528 528 176 176"><image href="field/pack.webp" width="704" height="704" style="mix-blend-mode:screen"/></svg>';
 let art=defs+(leg?
 rect(18,95,104,81,'#20394c',19)+rect(18,95,104,81,'url(#mesh)',19)+
 '<path fill="url(#limb)" d="M101 105 Q129 95 151 111 Q212 119 255 125 Q268 125 273 103 L274 87 Q275 78 283 82 Q303 77 307 89 L306 147 Q305 168 286 169 L257 163 Q227 160 197 169 Q163 175 131 165 L101 167Z"/><path d="M146 121q13 16 1 27m17-17 95 7m11-5q14-11 10-30" stroke="#b16b4c" fill="none"/>'+
 rect(88,96,21,79,'#395876',5)+rect(90,101,5,68,'#6989a2',2)+circle(184,139,12,'#a0535599')+text(70,74,'Стегно')+text(285,61,'Стопа')+
 (i>=1?rect(47,178,i>1?268:32+220*progress,18,'#ff9745',4)+rect(47,191,i>1?268:32+220*progress,5,'#a35d38',2)+text(177,225,i===1?'Розгорни шину →':'Транспортна шина'):'')+(i>2?strap(79):'')+(i>3?strap(238):''):
 room?
 rect(0,0,360,216,'#304b5e',0)+rect(0,216,360,44,'#243844',0)+rect(0,212,360,6,'#1c3341',0)+rect(20,26,112,108,'#c2d9dd')+rect(26,32,100,96,'url(#glass)',1)+
 '<path d="M26 128V94h10V76h21v22h23V67h21v30h25v31Z" fill="#537085"/><path d="M24 85H128M76 26v103" stroke="#aacbd5" stroke-width="5"/>'+
 (i?'':'<path d="M76 32L110 15v124l-34-12Z" fill="#527d949e" stroke="#c4e2eb" stroke-width="4"/>')+rect(15,131,124,6,'#bcd2d9',2)+text(76,154,i?'Зачинено':'Вікно')+rect(215,22,114,48,'#162c3a')+rect(221,27,102,32,'#dce7eb')+rect(225,51,94,7,'#526473',1)+circle(313,37,4,i>1?'#56778a':'#e36b53')+text(272,85,i>1?'Вимкнено':'Приплив')+
 rect(229,95,88,123,'#102333',2)+rect(234,99,i>2?78:53,117,'#855943',1)+rect(240,107,i>2?65:40,51,'#70422b',1)+circle(246,164,5,'#ffd075')+text(274,239,i>2?'Зачинено':'Двері')+rect(50,220,146,8,'#865942',2)+rect(61,228,9,32,'#594136',0)+rect(177,228,9,32,'#594136',0)+radio+text(124,246,'Радіо'):
 (i?rect(17,74,326,111,'#2b8e83',16)+rect(17,74,326,111,'url(#mesh)',16):rect(31,193,43+245*progress,25,'#268478')+text(180,240,'Килимок →'))+
 rect(170,96,150,29,'#283b53',10)+rect(170,131,150,29,'#283b53',10)+rect(294,89,28,35,'#13212d')+rect(294,131,28,35,'#13212d')+rect(77,89,128,79,'#346192',29)+rect(94,86,108,17,'#4279a8')+rect(94,151,108,17,'#4279a8')+
 circle(55,127,29,'#32282a')+circle(61,127,24,'url(#limb)')+circle(55,117,2.5,'#422b25')+circle(55,137,2.5,'#422b25')+rect(70,122,2,10,'#984c42')+
 (i?rect(88,84,i===2?244:22+213*progress,89,'url(#foil)')+rect(88,84,i===2?244:22+213*progress,89,'url(#mesh)')+text(180,224,i===1?'Ковдра →':'Обличчя відкрите'):''));
 if(hint)art+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#ffda64" stroke-width="3" fill="#ffd05233" stroke-dasharray="5 4"/>'+(X?'<path d="M'+x+' '+y+' H'+X+' l-13 -10 m13 10 l-13 10" stroke="white" stroke-width="4" fill="none"/>':'');
 svg.innerHTML=art;
 }
 function promptStep(prefix=''){msg(prefix+' '+stages[i][0]);draw()}
 promptStep();if(examToken)$('#hint').style.display='none';$('#hint').onclick=()=>{hint=!hint;$('#hint').textContent=hint?'Сховати підказку':'Показати рух';draw()};
 function pos(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
 svg.onpointerdown=e=>{if(!e.isPrimary)return;svg.setPointerCapture(e.pointerId);from=pos(e);stamp=performance.now();if(/пульс|дихання/i.test(stages[i][0]))svg.insertAdjacentHTML('beforeend','<circle class="touchHold" cx="'+from.x+'" cy="'+from.y+'" r="24" fill="none" stroke="#82ffdf" stroke-width="5"/>')};
 svg.onpointermove=e=>{if(from&&stages[i][5]){const p=pos(e);progress=Math.min(1,Math.max(0,(p.x-from.x)/220));draw()}};
 svg.onpointercancel=()=>{from=null;progress=0;draw()};
 svg.onpointerup=e=>{
 if(!from||!e.isPrimary)return;
 const [label,x,y,r,fb,X,Y]=stages[i],p=pos(e),a=from;from=null;progress=0;
 const bad=t=>{msg(t+' '+label,true);draw()};
 if(Math.hypot(a.x-x,a.y-y)>r)return bad('Почни в іншій точці.');
 if(Math.hypot(p.x-(X||x),p.y-(Y||y))>(X?40:r))return bad(X?'Доведи рух до кінця.':'Палець змістився.');
 if(/пульс|дихання/i.test(label)&&performance.now()-stamp<900)return bad('Утримуй дотик одну ігрову секунду.');
 hint=false;$('#hint').textContent="Показати рух";if(++i===stages.length)return end(fb);promptStep(fb);
 };
}
window.addEventListener('hashchange',route);window.addEventListener('pageshow',e=>{if(e.persisted)route()});route();
