'use strict';
// Main screens, device preferences and debrief. No analytics or student data leave the browser.
const lines={
 home:'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z',heart:'M3 11C0 4 8 1 12 7c4-6 12-3 9 4l-9 10L3 11M5 12h4l2-3 2 6 2-3h4',
 chart:'M4 19V9M12 19V4M20 19v-6',arrow:'M4 12h15m-6-6 6 6-6 6',back:'M15 5l-7 7 7 7',check:'m4 12 5 5L20 6',share:'M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3',
 play:'M7 5v14l11-7Z',book:'M4 5q3-3 8 0 5-3 8 0v14q-3-3-8 0-5-3-8 0ZM12 5v14',
 arrowR:'m9 5 7 7-7 7',vol:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-6 8-6t8 6',
 checkup:'M5 4h14v17H5zM9 3h6v3H9zM8 13l3 3 5-6',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 target:'M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
 call:'M3 5q0-2 3-2h2l2 6-3 2q2 4 6 6l2-3 6 2v2q0 3-3 3C11 21 3 13 3 5Z',
 close:'m6 6 12 12M6 18 18 6',redo:'M4 11a8 8 0 1 1 2 7M4 5v6h6',watch:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0m9-5v5l3 2',
 hand:'M6 13V6a1.5 1.5 0 0 1 3 0v6-9a1.5 1.5 0 0 1 3 0v9-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9q0 7-6 7H9q-3 0-7-10 1-2 4 1Z',
 search:'M16 16l5 5m-3-10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 airway:'M5 6h11a2 2 0 1 0-2-2M3 11h16a2 2 0 1 1-2 2M6 16h6a2 2 0 1 1-2 2',
 breath:'M12 2v9l-4 3m4-3 4 3M9 7Q5 5 3 14t6 5V7m6 0q4-2 6 7t-6 5V7',
 shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5ZM8 12l3 3 5-6',signal:'M6 6a9 9 0 0 0 0 12M18 6a9 9 0 0 1 0 12M9 9a4 4 0 0 0 0 6m6-6a4 4 0 0 1 0 6M12 12v9',
 drop:'M12 2q7 10 7 13a7 7 0 0 1-14 0q0-3 7-13zM9 15q0 2 2 3',
 bag:'M3 7h18v13H3zM8 7V4h8v3m-4 4v6m-3-3h6',ward:'M4 5h16v15H4ZM7 8h5v9H7zM15 8h2m-2 4h2',
 radio:'M5 9Q12 2 19 9m-11 3q4-4 8 0m-6 3q2-2 4 0m-2 3v1',
 turn:'M6 16v-5a6 6 0 0 1 12 0v7m-4-4 4 4 4-4M2 20h9',report:'M4 4h16v13H9l-5 4ZM8 8h8m-8 4h5',cross:'M12 4v16M4 12h16',
 brace:'M3 17h18v3H3zM5 17V8h4v9m6 0V8h4v9M3 11h18',strip:'M3 8h18v8H3zM9 6h6v12H9zM12 12h4',mat:'M7 5h13v14H7a4 4 0 1 1 4-4V9a4 4 0 0 0-8 0v6M7 15h1',
 car:'M3 16v-5l3-6h12l3 6v5H3zm1-5h16M6 16v3h2v-3m8 0v3h2v-3M6 13h2m8 0h2',hazard:'M12 3 2 21h20zM12 9v5m0 3v.4',ice:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M6 19l1-4-4-1M21 10l-4-1 1-4',
 patch:'M4 4h16v16H4zM8 12h8m-4-4v8M15 4V2h3v2',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',heat:'M5 19q-2-2 0-6t0-7m7 13q-2-2 0-6t0-7m7 13q-2-2 0-6t0-7'
};
function glyph(k){return `<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24"><path d="${lines[k]||lines.target}"/></svg>`}
function brand(){return `<a href="#" class="insignia" aria-label="ВМП та МНС · На головну"><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="#ff623a"/><path d="M4 18h8l3-9 5 18 3-9h9" stroke="white" stroke-width="3" stroke-linejoin="round" fill="none"/></svg><span>ВМП та МНС<em>by DVas</em></span></a>`}
function soundButton(){const on=data('audio',false);return `<button class="circle sound" aria-label="Звук" aria-pressed="${on}" title="${on?'Вимкнути звук':'Увімкнути звук'}">${glyph(on?'vol':'mute')}</button>`}
function who(){return `<a class="profile" href="#profiles" aria-label="Змінити профіль · ${clean(users.name())}">${glyph('person')}<span>${clean(users.name())}</span>${glyph('arrowR')}</a>`}
function bar(){return `<header class="mast">${brand()}<div>${soundButton()}${who()}</div></header>`}
function header(label,href='#'){return `<header class="sub"><a class="circle" href="${href}" aria-label="Назад">${glyph('back')}</a><div><small>${label}</small><span>${clean(users.name())}</span></div>${soundButton()}<a class="circle" href="#" aria-label="На головну">${glyph('home')}</a></header>`}
function menu(which){
 return '<nav aria-label="Головне меню">'+[['','home','Головна'],['lessons','book','Заняття'],['441','heart','Домедична'],['me','chart','Прогрес']].map(([v,g,t])=>`<a href="#${v}" ${which===v?'aria-current="page"':''}>${glyph(g)}${t}</a>`).join('')+'</nav>'
}
let synth;
function tickSound(type='ok'){
 if(!data('audio',false))return;
 try{
  synth??=new (window.AudioContext||window.webkitAudioContext)();if(synth.state==='suspended')synth.resume();
  const tone=(f,t,d)=>{const o=synth.createOscillator(),g=synth.createGain(),at=synth.currentTime+t;o.connect(g);g.connect(synth.destination);o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.042,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.start(at);o.stop(at+d+.02)};
  if(type==='bad'){tone(205,0,.18);tone(154,.08,.18)}
  else if(type==='beat')tone(740,0,.065);
  else if(type==='end')[392,494,587,784].forEach((f,i)=>tone(f,.08*i,.32));
  else {tone(530,0,.095);tone(685,.05,.12)}
 }catch{}
}
function bindAudio(){
 const btn=$('.sound');if(!btn)return;
 btn.onclick=()=>{const on=!data('audio',false);put('audio',on);btn.setAttribute('aria-pressed',String(on));btn.title=on?'Вимкнути звук':'Увімкнути звук';btn.innerHTML=glyph(on?'vol':'mute');tickSound()}
}
function hero(img,k,h,p){return `<section class="hero"><img src="field/m${img}.webp" alt=""><small>${k}</small><h1>${h}</h1><p>${p}</p></section>`}
function action(href,text,icon='arrow',primary=true){return `<a class="btn ${primary?'gold':''}" href="${href}"><span>${text}</span>${glyph(icon)}</a>`}
function modeLink(){const e=data('exam',null);const state=e?e.results.length===7?e.results.filter(Boolean).length+' / 7 без помилок':'Продовжити · '+e.results.length+' / 7':'7 станцій без підказок';
 return `<a class="assess" href="#check"><i>${glyph('checkup')}</i><div><b>Контрольна зміна</b><span>${state}</span></div>${glyph('arrowR')}</a>`}
function sectionHead(h,tag=''){return `<div class="heading"><h2>${h}</h2>${tag}</div>`}
function progressTotal(){return lessons.filter((l,i)=>passed(i+1)).length}
function courseTiles(){
 return lessons.map(([name,img,p,ls],i)=>{
  const n=ls.filter(k=>credited(i+1,k)).length;
  return `<a class="tile ${n===ls.length?'cleared':''}" href="#${i+1}"><img loading="lazy" src="field/m${img}.webp" alt=""><div><small>Заняття ${num(i+1)}<span>${n} / ${ls.length}</span></small><b>${name}</b>${track(n,ls.length)}</div>${glyph(n===ls.length?'check':'arrowR')}</a>`
 }).join('')
}
function catalog(){
 root.innerHTML=bar()+action('#lab','Практикум «Перші хвилини»','book',false)+`<section class="bookhead"><small>Навчальна програма</small><h1>Практичні заняття</h1><p>Завершено ${progressTotal()} із 10. Будь-яке заняття можна відкрити одразу.</p>${track(progressTotal(),10)}</section>${action("#share","Посилання для групи","share",false)}<div class="grid">${courseTiles()}</div>`+disclaimer+menu('lessons')
}
function home(){
 let current=Number(data('lesson',1));
 if(!pool(current).length||passed(current))current=lessons.findIndex((l,i)=>!passed(i+1))+1||441;
 let k=pool(current).find(k=>!credited(current,k));
 const played=all.filter(get).length,active=data('active',null);
 if(active&&pool(active.l).includes(active.k)){current=active.l;k=active.k}
 const n=aid.filter(k=>credited(441,k)).length;
 const choice=data('challenge',null);
 root.innerHTML=bar()+`<section class="splash">
 <img src="field/horizon.webp" alt="" fetchpriority="high">
 <div class="heroText"><small><i></i>Симулятор порятунку</small>
 <h1>Перші<br>хвилини</h1>
 <p>Оціни стан людини. Дій. <br>Перевір, чи допомогло.</p>
 <a class="join" href="${choice?'#call':'#lab'}" >${glyph('play')}${choice?'Повернутися до виклику':'До практикуму'}</a></div>
 <span class="heroTag">${glyph('signal')} ${choice?'Виклик у роботі':'Дві спроби'}</span></section>
 ${choice?action('#lab','Практикум «Перші хвилини»','book',false):''}
 <div class="mxShelves">${maxCard()}${airCard()}</div>
 ${seriesCard()}
 ${played||active?`<a class="resume2" href="${k?dest(k,current):'#me'}"><div><small>${k?(active?'Повернутися до вправи':current===441?'Далі · Домедична допомога':'Далі · Заняття '+num(current)):'Результати'}</small><b>${k?curr(k):'Програму завершено'}</b></div>${glyph('arrow')}</a>`:''}
 ${sectionHead('Тренування','<a href="#me" class="minor">Мій прогрес '+glyph('arrowR')+'</a>')}
 <div class="tracks"><a href="#1" class="sector"><img src="field/m8.webp" alt=""><span><small>Військово-медична допомога</small><b>MARCH</b><em>${pool(1).filter(k=>credited(1,k)).length} / ${pool(1).length} вправ</em></span>${glyph('arrowR')}</a>
 <a href="#441" class="sector aid"><img src="field/m4.webp" alt=""><span><small>Наказ МОЗ № 441</small><b>Домедична допомога</b><em>${n} / ${aid.length} вправ</em></span>${glyph('arrowR')}</a></div>
 <a class="assess" href="#calls"><i>${glyph('signal')}</i><div><b>Бібліотека викликів</b><span>${caseDeck.length} сценаріїв · тренуйся з напарником</span></div>${glyph('arrowR')}</a>
 ${modeLink()}
 ${sectionHead('Практичні заняття','<a href="#lessons" class="minor">'+progressTotal()+' / 10 '+glyph('arrowR')+'</a>')}
 <div class="grid">${courseTiles()}</div>`+disclaimer+menu('')
}
function lessonView(){
 const civil=id===441,[name,img,p,ls]=civil?['Домедична допомога',4,'Цивільні ситуації. У цьому блоці вправи зараховуються окремо від практичних занять.',aid]:lessons[id-1];
 const next=ls.find(k=>!credited(id,k)),done=ls.filter(k=>credited(id,k)).length;
 root.innerHTML=header(civil?'Наказ МОЗ № 441':'Практичне заняття '+num(id),civil?'#':'#lessons')+
 hero(img,done+' / '+ls.length+' вправ',name,p)+
 (next?action(dest(next),(done?'Далі · ':'Почати · ')+curr(next),'play'):action('#me','Заняття завершено','check'))+
 (ls.includes(1)?maxCard():'')+(ls.includes(4)?airCard():'')+
 sectionHead('Вправи','<button id="copy" class="minor" aria-label="Скопіювати посилання">Поділитися '+glyph('share')+'</button>')+
 '<div class="grid">'+ls.map((k,i)=>row(k,i)).join('')+'</div>'+who()+disclaimer+menu(civil?'441':'lessons');
 $('#copy').onclick=()=>copyNote(courseLinks()[id===441?10:id-1][1],$('#copy'));
}
function stats(){
 const played=all.filter(get),weak=played.filter(k=>last(k)<3),perfect=played.filter(k=>last(k)===3);
 const list=a=>a.map(k=>row(k,null,linkFor(k))).join(''),log=data('log',[]);
 const shifts=log.filter(x=>x.call),success=shifts.filter(x=>x.st===3);
 root.innerHTML=header('Моя практика')+who()+`<section class="dash"><small>Без помилок в останній спробі</small><h1>${perfect.length}<em> / ${all.length}</em></h1>${track(perfect.length,all.length)}
 <div><span>Пройдено вправ<b>${played.length}</b></span><span>Виклики без помилок<b>${success.length} / ${shifts.length}</b></span></div></section>`+
 seriesCard(true)+action('#logbook','Мій звіт','report',false)+action('#lessons','Практичні заняття · '+progressTotal()+' / 10','arrowR',false)+action('#441','Домедична допомога · '+aid.filter(k=>credited(441,k)).length+' / '+aid.length,'arrowR',false)+modeLink()+
 (weak.length?sectionHead('Повтори сьогодні')+'<p>В останній спробі були помилки або підказки. Зірки на картці показують найкращу спробу.</p><div class="grid">'+list(weak)+'</div>':'')+
 (log.length?sectionHead('Останні спроби')+'<p>Відкрий спробу, щоб переглянути розбір і повторити ситуацію. Тут зберігаються 12 останніх розборів на цьому пристрої.</p>'+'<div class="log">'+log.slice(0,12).map(x=>`<a href="${reviewLink(x)}"><div><small>${new Date(x.at).toLocaleString('uk-UA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${x.call?'Виклик':x.exam?'Контроль':x.l===441?'Домедична':'Заняття '+num(x.l)}</small><b>${clean(x.name)}</b><p>Помилок — ${x.err} · підказок — ${x.tips}${x.details?' · Розбір':' · До вправи'}</p></div>${badge(null,x.st)}</a>`).join('')+'</div>':'')+
 sectionHead('Ще не пройдено')+'<div class="grid">'+(list(all.filter(k=>!get(k)))||'<p>Усі вправи пройдено.</p>')+'</div>'+
 (perfect.length?sectionHead('Закріплено')+'<div class="grid">'+list(perfect)+'</div>':'')+
 '<p>Загальний результат враховує останню спробу кожної вправи. Статистика викликів охоплює останні 60 спроб у цьому профілі.</p>'+disclaimer+menu('me');
}


// Only course URLs are copied from this view. No tokens, profile IDs or progress in links.
function courseLinks(){
 const base=location.href.split(/[?#]/)[0];
 return [...lessons.map(([n],i)=>[num(i+1)+' · '+n,base+'#'+(i+1)]),['Домедична допомога · Наказ МОЗ № 441',base+'#441']]
}
async function copyNote(content,button){
 try{await navigator.clipboard.writeText(content);button.innerHTML=(button.classList.contains('circle')?'':'Скопійовано ')+glyph('check')}
 catch{
  const box=document.createElement('textarea');box.readOnly=true;box.value=content;box.setAttribute('aria-label','Скопіюй текст вручну');
  button.after(box);box.focus();box.select()
 }
}
function teaching(){
 const rows=courseLinks(),base=location.href.split(/[?#]/)[0];
 const labLinks=[['Кровотеча · з Максом','#max'],['Кровотеча · самостійно','#max/solo'],['Дихання й СЛР · з Максом','#max/breath'],['Дихання й СЛР · самостійно','#max/duty']].map(([name,hash])=>[name,base+hash]);
 root.innerHTML=header('Для викладача','#lessons')+`<section class="bookhead"><small>Заняття 01–10 і домедична</small><h1>Посилання для групи</h1><p>Студент відкриває потрібне заняття зі свого телефона. На спільному пристрої спочатку оберіть окремі профілі.</p></section>
 ${action('#lab/teach','Практикум · посилання та методика','book',false)}
 <h2>Симуляції</h2>
 <div class="linkList">${labLinks.map(([label,url],i)=>`<div><a href="${url}">${label}</a><button aria-label="Скопіювати · ${label}" data-link="${rows.length+i}">${glyph('share')}</button></div>`).join('')}</div>
 <h2>Програма занять</h2>
 ${action('#builder','Зібрати серію викликів','signal',false)}
 <button class="gold" id="copyAll">Скопіювати всі 11 посилань ${glyph('share')}</button>
 <div class="linkList">${rows.map(([label,url],i)=>`<div><a href="${url}">${label}</a><button aria-label="Скопіювати · ${label}" data-link="${i}">${glyph('share')}</button></div>`).join('')}</div>`+
 action('#calls','Посилання на окремі виклики','signal',false)+action('#logbook','Відкрити мій звіт','chart',false)+disclaimer+menu('lessons');
 $('#copyAll').onclick=()=>copyNote(rows.map(row=>row.join('\n')).join('\n\n'),$('#copyAll'));
 document.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>copyNote(rows.concat(labLinks)[+b.dataset.link][1],b))
}
function logReport(){
 const x=data('exam',null),date=new Date().toLocaleDateString('uk-UA'),rows=courseLinks().map(([label],i)=>{
  const l=i===10?441:i+1,keys=pool(l),graded=keys.map(k=>credited(l,k));
  return {l,label,n:keys.length,done:graded.filter(Boolean).length,exact:graded.filter(g=>g===3).length}
 });
 const who=users.name(),passedExam=x?.results.length===7&&x.results.every(Boolean);
 const grade=x?x.results.filter(Boolean).length+' / 7 без помилок'+(x.results.length<7?' · ще триває':passedExam?' · пройдено':' · потрібне повторення'):'ще не розпочато';
 const description='Найкращі спроби в кожному занятті. Локальний звіт без перевірки особи. Практичні навички оцінює інструктор.';
 const note=['ВМП та МНС · by DVas',who+' · '+date,'Завершено занять — '+progressTotal()+' / 10',...rows.map(r=>r.label+' — '+r.done+'/'+r.n+', без помилок і підказок — '+r.exact),'Контрольна зміна — '+grade,description].join('\n');
 root.innerHTML=header('Звіт про практику','#me')+`<article class="paper">
 <small>ВМП та МНС · by DVas · ${date}</small><h1>${clean(who)}</h1>
 <p>Завершено занять · ${progressTotal()} / 10</p>
 <div class="records"><div><strong>Розділ</strong><span>Пройдено</span><span>★★★</span></div>
 ${rows.map(r=>`<div><a href="#${r.l}">${r.label}</a><span>${r.done} / ${r.n}</span><span>${r.exact}</span></div>`).join('')}</div>
 <p>★★★ · без помилок і підказок</p><h2>Контрольна зміна</h2><p>${grade}</p><p>${description}</p></article>
 <button id="printReport" class="gold">Друк або PDF ${glyph('report')}</button><button id="copyReport">Скопіювати звіт ${glyph('share')}</button>`+
 action('#profiles','Змінити профіль','person',false)+menu('me');
 $('#printReport').onclick=()=>window.print();
 $('#copyReport').onclick=()=>copyNote(note,$('#copyReport'))
}


// Practice the same call with another student or start an unannounced challenge.
const caseDeck=[
 ['stable',20,'На тротуарі','Перехожий опустив людину на землю.'],
 ['arrest',22,'Біля вокзалу','Поруч свідок. В аптечці немає маски.'],
 ['change',21,'До прибуття бригади','Ти залишаєшся поряд. Стан може змінитися.'],
 ['shelter',10,'Виклик з укриття','На зв’язку поранений. Чути обстріл.'],
 ['returning',24,'Перенесення на ношах','Треба підготувати пораненого до передачі.'],
 ['cough',40,'Обідня перерва','За сусіднім столиком почувся кашель.'],
 ['backblow',41,'За сусіднім столиком','Відвідувач раптово схопився за горло.'],
 ['thrust',40,'У кафе','Ти підійшов до столика. Чоловік ще говорить.'],
 ['collapse',42,'Складний виклик','Відвідувач не може вдихнути. Помічник поруч.'],
 ['stroke',44,'Виклик додому','Під час розмови жінці раптом стало зле.'],
 ['trail',48,'Падіння на стежці','У туриста болить гомілка. Поруч напарник із шиною.'],
 ['forest',50,'На холодному камені','Людина чекає рятувальників. Стан може змінитися.'],
 ['stop',52,'На міській вулиці','Зіткнулися два авто. Над капотом дим.'],
 ['bridge',53,'За містом','Біля мосту фургон зіткнувся з легковиком.'],
 ['kitchen',54,'На кухні','Гарячий чай потрапив на передпліччя.'],
 ['single',56,'У майстерні','Чути свист. Постраждалий говорить.'],
 ['paired',59,'На складі','Одяг пошкоджено. Напарник допомагає з оглядом.'],
 ['decline',57,'Поки їде бригада','Стеж за диханням після кожної дії.']
];
function caseBook(){
 const n=caseDeck.filter(([k])=>data('caseBest_'+k,0)).length;
 root.innerHTML=header('Сценарії')+`<section class="bookhead"><small>Відпрацьовано · ${n} / ${caseDeck.length}</small><h1>Бібліотека викликів</h1>
 <p>Торкнися інструмента, потім застосуй його на сцені. Для тривалих дій утримуй палець до повного кільця. Кожен виклик зберігається окремо від занять.</p>${track(n,caseDeck.length)}</section>`+
 seriesCard(true)+action('#builder','Зібрати серію для групи','book',false)+action('#call',data('challenge',null)?'Повернутися до виклику':'Виклик навмання','play')+
 caseDeck.map(([k,img,name,text],i)=>{
  const st=data('caseBest_'+k,0),resume=data('run_call_live_'+k,null);
  return (i===0||i===3||i===5||i===9||i===10||i===12||i===14||i===15?sectionHead(i===15?'Травма грудей':i===12?'На дорозі':i===14?'У побуті':i===10?'На природі':i===0?'Місто':i===3?'MARCH':i===9?'Удома':'Кафе'): '')+
   `<div class="caseLine"><a href="#call/${k}"><i style="${frameStyle(img)}"></i><div><small>${resume?'Продовжити':st?'Найкраще · '+'★'.repeat(st):'Виклик '+num(i+1)}</small><b>${name}</b><p>${text}</p></div></a><button class="circle" aria-label="Скопіювати · ${name}" data-mission="${k}">${glyph('share')}</button></div>`
 }).join('')+disclaimer+menu('');
 document.querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>copyNote(location.href.split(/[?#]/)[0]+'#call/'+b.dataset.mission,b))
}


// Store just the starting conditions. Never seed a replay with a previous student's actions.
function practiceSeed(state,k){
 const seed={};
 for(const prop of ['caseId','arm','onset','rounds','batch','packing','shock','order','job','readings'])
  if(Object.hasOwn(state,prop))seed[prop]=state[prop];
 if(k===1&&state.cat)seed.initialMode=state.cat.mode;
 return seed
}
function saveDebrief(entry,desc){
 const history=data('log',[]);
 // Monotonic even for two fast finishes on the same clock tick.
 entry.at=Math.max(entry.at,(Number(history[0]?.at)||0)+1);
 const drop=history[11];
 if(drop?.details)put('run_repeat_'+drop.at,null);
 const details={desc,notes:[...notes].slice(0,6),metrics:metrics.slice(-8),actions:logbook.slice(-24),seed:practiceSeed(recall,key)};
 if(repeating)details.previous={err:repeating.err,tips:repeating.tips};
 const allEntries=[{...entry,details},...history].slice(0,60);
 for(const old of allEntries.slice(12))delete old.details;
 if(!put('log',allEntries))put('log',allEntries.map(({details,...short})=>short));
 return allEntries[0]
}
function reviewLink(x){
 if(x.details)return '#review/'+x.at;
 return x.call?(Object.hasOwn(incidents,x.scenario)?'#call/'+x.scenario:'#call'):dest(x.k,x.l)
}
function reviewById(t){
 return data('log',[]).find(x=>x.details&&String(x.at)===t&&
  (x.call?Object.hasOwn(incidents,x.scenario):pool(x.l).includes(x.k)))
}
function recapBody(x){
 const {name,st,err,tips,details:d}=x;
 const heading=st===3?'Самостійно й без помилок':err?'Є що повторити':x.guided?'Навчання завершено':'З підказкою';
 const comparison=d.previous?`<div class="change"><small>Попередня спроба → ця спроба</small><div><b>Помилки　${d.previous.err} → ${err}</b><b>Підказки　${d.previous.tips} → ${tips}</b></div></div>`:'';
 return `<section class="recap"><small>${clean(name)}</small><div class="shine" aria-label="Оцінка ${st} з 3">${'★'.repeat(st)}<i>${'★'.repeat(3-st)}</i></div><h1>${heading}</h1>
 <p>${clean(d.desc)}</p>${x.guided?'<p class="learned">Спроба з орієнтирами. Для третьої зірки повтори самостійно без помилок і підказок.</p>':''}<div class="counts"><b>Помилок · ${err}</b><b>Підказок · ${tips}</b></div></section>`+comparison+
 (d.metrics.length?'<div class="metrics">'+d.metrics.map(t=>'<span>'+clean(t)+'</span>').join('')+'</div>':'')+
 (d.notes.length?sectionHead('Що варто виправити')+d.notes.map(t=>'<div class="lessonNote">'+clean(t)+'</div>').join(''):'')+
 (d.actions.length?'<details><summary>Послідовність дій · '+d.actions.length+'</summary><ol>'+d.actions.map(t=>'<li>'+clean(t)+'</li>').join('')+'</ol></details>':'')
}
function historicalReview(x){
 root.className='active result';
 if(!x){
  root.innerHTML=header('Розбір','#me')+'<h2>Спроба недоступна</h2><p>Розбори зберігаються в профілі на пристрої, де ти тренувався.</p>'+action('#me','До моїх спроб');return
 }
 const status=x.exam?'Контрольна зміна':x.call?'Виклик':x.l===441?'Домедична допомога':'Заняття '+num(x.l);
 const resume=data('run_repeat_'+x.at,null);
 const toSeries=seriesKeys(x.series).length?seriesPath(x.series):null;
 root.innerHTML=header('Розбір',toSeries||'#me')+`<p class="reviewAt">${status} · ${new Date(x.at).toLocaleString('uk-UA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</p>`+
 recapBody(x)+(toSeries?action(toSeries,'До серії','book',false):'')+action('#repeat/'+x.at,resume?'Продовжити повтор':'Повторити цю ситуацію','redo')+
 (x.exam?'<p>Це окреме тренування. Результат контрольної зміни зберігається.</p>':'')+
 action('#me','Мій прогрес','chart',false)+action('#','На головну','home',false)
}

