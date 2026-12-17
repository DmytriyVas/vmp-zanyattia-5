(() => {
'use strict';
const by = id => document.getElementById(id);
const graph = {
 safety:{skill:'Безпека місця',speaker:'Свідок',line:'«Я встиг його підхопити. Він не вдарився»',title:'Що зробиш першим?',text:'Дорослий лежить на спині у вестибюлі. Ти надаєш домедичну допомогу. Поруч є свідок і телефон.',
  picks:[['Одразу почну компресії','safety','Стан ще не оцінений. Поспіх може наразити на небезпеку тебе та постраждалого.','critical'],
   ['Огляну місце. Якщо безпечно, підійду','response','Рятувальник теж має залишатися в безпеці. Прохід вільний.'],
   ['Спочатку піду шукати аптечку','safety','Ти відкладаєш первинну оцінку. На чистій підлозі ознак небезпеки немає.','error']]},
 response:{skill:'Перевірка реакції',speaker:'Свідок',line:'«Він раптово осів і досі не відповідає»',title:'Як перевіриш стан?',text:'Ти вже біля людини. Вона не рухається.',
  picks:[['Піднесу воду до рота','response','Не давай нічого через рот, поки людина не реагує.','critical'],
   ['Голосно звернуся й обережно потрясу за плече','breath','Він не реагує. Свідок підходить на твій заклик і готовий допомогти.'],
   ['Запитаю свідка про діагнози й зачекаю','response','Історія може стати в пригоді потім. Зараз треба самому коротко перевірити реакцію.','error']]},
 breath:{skill:'Оцінка дихання',speaker:'Свідок',line:'«Я тут. Скажіть, що робити»',title:'Як оціниш дихання?',text:'Людина не реагує. У цій ситуації ознак травми немає.',
  picks:[['Відновлю прохідність дихальних шляхів і перевірю, чи дихання нормальне, до 10 секунд','@breath','Коротка перевірка дає змогу обрати гілку без затримки.'],
   ['Рахуватиму вдихи цілу хвилину','breath','Свідок усе ще не знає, що робити. Підрахунок частоти затримує рішення: тут потрібна коротка оцінка нормальності дихання.','critical'],
   ['Шукатиму пульс, доки не буду впевнений','breath','У цій домедичній ролі не затримуй допомогу пошуком пульсу: оцінюй реакцію та нормальне дихання.','critical']]},
 gasps:{skill:'Розпізнавання зупинки кровообігу',speaker:'Свідок',line:'«Він щойно хрипко вдихнув. Тобто дихає?»',title:'Як діятимеш?',text:'Ти бачиш лише поодинокі, нерівні хрипкі вдихи. Реакції немає.',
  picks:[['Раз є вдихи, покладу на бік і почекаю','gasps','Виклику ще немає. Поодинокі агональні вдихи не є нормальним диханням.','critical'],
   ['Доручу конкретному свідку викликати 103 та попросити АЗД. Одразу почну СЛР','press','«Викликаю 103. Працівник іде по АЗД», відповідає свідок. Ти не чекаєш на прилад.'],
   ['Побіжу по АЗД сам, а тоді почну СЛР','gasps','Людина лишається без допомоги. Поруч є свідок: розподіли дії та починай СЛР.','critical']]},
 regular:{skill:'Ведення при нормальному диханні',speaker:'Свідок',line:'«Груди піднімаються рівномірно. Що тепер?»',title:'Який наступний крок?',text:'Дорослий досі не реагує, але дихає нормально. Свідок підтверджує, що чоловік не падав і не вдарявся.',
  picks:[['Почну компресії, бо він не відповідає','regular','У цій гілці дихання нормальне. Не починай компресії лише через відсутність реакції.','critical'],
   ['Залишу його самого, щоб відійшов','regular','Дихання може змінитися. Нагляд і виклик допомоги потрібні.','critical'],
   ['Покладу у стабільне бокове положення, доручу викликати 103 і стежитиму за диханням','recheck','«103 на гучному», відповідає свідок. Ти залишаєшся поруч і контролюєш дихання.']]},
 recheck:{skill:'Повторна оцінка після зміни стану',speaker:'Свідок',line:'«Раніше дихав рівно. Зараз знову щось не так»',title:'Що змінює нова ознака?',text:'Під час нагляду ти бачиш, що регулярні рухи грудей зникли. Після короткої повторної оцінки — лише нерівні поодинокі вдихи. Людина не реагує.',
  picks:[['Залишу на боці: ми вже перевірили дихання','recheck','Стара оцінка більше не описує теперішній стан. Це вже не нормальне дихання.','critical'],
   ['Повідомлю диспетчера через свідка, поверну на спину й негайно почну СЛР. Свідок організує АЗД','press','Диспетчер отримує оновлення. Свідок просить працівника принести АЗД, ти починаєш СЛР.'],
   ['Спершу порахую вдихи за хвилину','recheck','Це затримує СЛР після вже виявленої зміни стану.','critical']]},
 press:{skill:'Початок компресій',speaker:'Свідок · 103 на гучному',line:'«Виклик прийняли. АЗД ще несуть»',title:'Обери техніку компресій',text:'Тверда рівна підлога. Захисної маски для вдихів зараз немає. Це вибір техніки, не вимір якості натискань.',
  picks:[['Почну безперервні натискання посередині грудної клітки, 100–120/хв, 5–6 см, із повним розправленням грудної клітки','pads','Без захисних засобів у цьому сценарії допустимі самі натискання. Поки ти продовжуєш, працівник приносить АЗД.'],
   ['Натискатиму приблизно 70 разів за хвилину, щоб берегти сили','press','Темп недостатній. Тренувальний діапазон — 100–120/хв.','error'],
   ['Дочекаюся АЗД, тоді розпочну','press','Прилад ще в дорозі, а СЛР можна почати зараз.','critical']]},
 pads:{skill:'Увімкнення АЗД',speaker:'Працівник бібліотеки',line:'«Приніс АЗД. Я можу виконувати його команди»',title:'Як розподілиш дії?',text:'Ви вдвох біля постраждалого. Ти проводиш компресії.',
  picks:[['Зупиню компресії, поки помічник готує АЗД','pads','Коли допомагає друга людина, підготовка приладу й наклеювання електродів не мають створювати зайвої паузи.','error'],
   ['Продовжу компресії, поки помічник вмикає АЗД і кріпить електроди за схемою. Під час аналізу ніхто не торкається людини','@aed','Помічник виконує команди АЗД. На аналізі всі відпустили пацієнта.'],
   ['Не використовуватиму АЗД до приїзду бригади','pads','Прилад доступний зараз. Його потрібно ввімкнути й слухати голосові команди.','critical']]},
 shock:{skill:'Безпека під час розряду',speaker:'АЗД',line:'«Розряд рекомендовано»',title:'Що зробиш після команди АЗД?',text:'Прилад просить виконати розряд. Свідок стоїть близько до людини.',
  picks:[['Дозволю свідку притримувати плече','shock','Симулятор зупинив небезпечну дію: людини ніхто не має торкатися під час розряду.','critical'],
   ['Переконаюсь, що ніхто не торкається, виконаю команду АЗД і негайно відновлю компресії','handoff','Ти відновив компресії без зайвої паузи. Бригада вже підходить.'],
   ['Дам розряд і почекаю, чи людина отямиться','shock','Розряд не означає, що кровообіг відновився. Не відкладай поновлення компресій.','critical']]},
 noshock:{skill:'Дії без рекомендованого розряду',speaker:'АЗД',line:'«Розряд не рекомендовано. Продовжуйте СЛР»',title:'Який наступний крок?',text:'Людина не реагує й ознак нормального дихання немає.',
  picks:[['Зніму електроди: прилад нічого не робитиме','noshock','Відсутність рекомендації розряду не означає, що СЛР більше не потрібна.','critical'],
   ['Одразу відновлю компресії, залишу електроди й виконуватиму команди АЗД','handoff','Допомога триває. Бригада вже підходить.'],
   ['Зачекаю наступного аналізу, не торкаючись людини','noshock','Не треба чекати наступного аналізу без компресій. Виконуй команду приладу відновити СЛР.','critical']]},
 handoff:{skill:'Передача бригаді',speaker:'Працівник бібліотеки',line:'«Бригада біля входу. Що їм сказати?»',title:'Як завершиш свою роль?',text:'Бригада підходить. Людина ще не реагує.',
  picks:[['Припиню й піду, вони вже тут','handoff','Передай допомогу узгоджено: не залишай людину без компресій, коли їх ще ніхто не перебрав.','critical'],
   ['Продовжу до передачі й коротко повідомлю: коли знепритомнів, що бачив, коли почав СЛР і що сказав АЗД','end','Бригада перебирає допомогу. Результат лікування симулятор не прогнозує.'],
   ['Повідомлю лише ім’я, якщо його знає свідок','handoff','Бригаді корисно знати факти, які впливають на подальшу допомогу, зокрема час і вже зроблені дії.','error']]}
};
const updateVisual=window.VMPVisual.mount({panel:document.querySelector('.visual'),image:by('scene'),base:'assets/bls-lobby.webp'});
const BLS_STATES={
 safety:[null,'observe','Людина лежить у вестибюлі'],
 response:['bls-check','contact','Підійшли до людини'],
 breath:['bls-check','breath','Реакції немає'],
 gasps:['bls-check','uneven','Поодинокі, нерівні хрипкі вдихи'],
 regular:['bls-check','regular','Грудна клітка піднімається рівномірно'],
 recheck:['bls-check','uneven','Дихання змінилося: поодинокі вдихи'],
 press:['bls-contact','phone','Виклик прийнято. АЗД ще несуть'],
 pads:['bls-aed','aed','АЗД уже поруч'],
 shock:['bls-aed','aed','АЗД: розряд рекомендовано'],
 noshock:['bls-aed','aed','АЗД: розряд не рекомендовано'],
 handoff:['bls-handoff','handoff','Бригада підходить']
};
const BLS_ACTIONS={
 safety:['pulse','observe','bag'],response:['flow','talk','talk'],breath:['breath','clock','pulse'],
 gasps:['move','phone','aed'],regular:['pulse','move','move'],recheck:['move','phone','clock'],
 press:['pulse','pulse','clock'],pads:['pause','aed','aed'],shock:['contact','aed','clock'],
 noshock:['aed','aed','clock'],handoff:['move','handoff','write']
};
function showBlsFrame(){
 let [art,icon,label]=BLS_STATES[current]||BLS_STATES.safety;
 let tone='neutral', observation=current;
 if(phase==='menu'){[art,icon,label]=BLS_STATES.safety;}
 else if(phase==='advance'){
  if(last.dest==='end'){[art,icon,label]=['bls-handoff','handoff','Бригада перебрала допомогу'];}
  else if(current==='breath'){icon='breath';label='Коротка оцінка дихання виконана';}
  else if(current==='regular'){observation='supervise';art='bls-check';icon='phone';label='Виклик на гучному. Нагляд триває';}
  else {observation=last.dest;[art,icon,label]=BLS_STATES[last.dest]||BLS_STATES[current];}
  tone='after';
 }else if(phase==='end'){[art,icon,label]=['bls-handoff','handoff','Бригада перебрала допомогу'];tone='after';}
 else if(phase==='rhythm'){[art,icon,label]=[null,'clock','Окрема вправа на ритм'];}
 else if(['repair','blocked','mark','exit'].includes(phase)){
  tone=phase==='mark'||phase==='exit'?'neutral':'pause';
  icon='pause';
  label=phase==='blocked'?'Спробу зупинено':phase==='exit'?'Спроба на паузі':phase==='mark'?'Вибери іншу дію':'Дія не виконана';
 }else if(current==='recheck'){tone='changed';}
 let graphic;
 if(!['menu','rhythm','end'].includes(phase)){
  if(observation==='shock'||observation==='noshock')graphic='aed';
  if(observation==='recheck')graphic='uneven';
  if(observation==='supervise')graphic='regular';
 }
 updateVisual({art:art?'assets/states/'+art+'.webp':null,icon,label,tone,graphic});
}
let mode,scenario,current,phase,last,log,mistakes,decisions,failure,exitState;
const wrong = new Map();
let beats=[], backPhase="end";
const e = (name,text,cls) => {const t=document.createElement(name);if(cls)t.className=cls;if(text)t.textContent=text;return t};
const button = (text,cls,fn) => {const b=e('button',text,cls);b.type='button';b.addEventListener('click',fn);return b};
function start(type,variant) {
 mode=type;scenario=variant;current='safety';phase='play';last=null;failure=null;log=[];mistakes=0;decisions=0;wrong.clear();render(true);
}
function choose(p) {
 if(phase!=='play')return;
 const [label,next,feedback,level]=p;
 if(level) {
  const entry={skill:graph[current].skill,label,feedback,level};
  if(!wrong.has(current))wrong.set(current,new Map());
  wrong.get(current).set(label,entry);
  mistakes++;
  if(mode==='assessment' && level==='critical'){
   failure=entry;
   log.push({...entry,outcome:'Критична помилка'});
   phase='blocked';render(true);return;
  }
  last=entry;phase=mode==='assessment'?'mark':'repair';render(true);return;
 }

 decisions++;
 log.push({skill:graph[current].skill,outcome:wrong.has(current)?'Виправлено після помилки':'З першої спроби',feedback});
 let dest=next;
 if(next==='@breath')dest=scenario==='transfer'?'regular':'gasps';
 if(next==='@aed')dest=scenario==='transfer'?'noshock':'shock';
 if(mode==='assessment'){
  if(dest==='end')phase='end';else current=dest;
 } else {
  last={label,feedback,level:null,dest};phase='advance';
 }
 render(true);
}
function say(speaker,line) {by('speaker').textContent=speaker;by('dialogue').textContent=line;}
function list(items,box,detailed=false) {
 const ul=e('ul');
 for(const row of items){
  const li=e('li');li.append(e('strong',row.skill),document.createTextNode(': '));
  if(detailed)li.append(document.createTextNode('«'+row.label+'». '+row.feedback));
  else li.append(document.createTextNode(row.outcome));
  ul.append(li);
 }
 box.append(ul);
}
function leave(url=null) {
 const active=['play','repair','mark','advance','rhythm'].includes(phase);
 if(active){exitState={phase,url};phase='exit';render(true);return;}
 if(url)location.assign(url);
 else if(phase!=='menu'){phase='menu';render(true);}
}
by('menu').addEventListener('click',()=>leave());
document.querySelectorAll('[data-exit]').forEach(a=>a.addEventListener('click',event=>{
 if(event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
 if(!['play','repair','mark','advance','rhythm'].includes(phase))return;
 event.preventDefault();leave(a.href);
}));
function render(focus=false) {
 const host=by('content'),graphic=document.querySelector('.visual'),title=by('title'),step=graph[current];
 host.replaceChildren();
 showBlsFrame();
 graphic.dataset.state=(phase==='repair'||phase==='blocked'||phase==='mark')?'pause':'check';
 by('mode').textContent=phase==='menu'?'Онлайн-тренування':mode==='assessment'?'Самостійна спроба':'Тренування';
 by('meter').textContent=phase==='menu'?'Дорослий / домедична допомога':['end','blocked'].includes(phase)?'Розбір':phase==='rhythm'?'10 натискань':phase==='exit'?'Пауза':'Рішення '+(decisions+1);
 by('menu').hidden=phase==='exit'||phase==='menu';
 if(phase==='exit'){
  const {phase:prior,url}=exitState;
  title.textContent='Вийти зі спроби?';
  say('Пауза','Можеш повернутися до цього рішення.');
  host.append(e('p','Якщо вийти, поточна спроба не збережеться.','muted'),
   button('Продовжити спробу','primary',()=>{phase=prior;render(true);}),
   button(url?'Вийти й відкрити посилання':'Вийти в меню СЛР','quiet',()=>{if(url)location.assign(url);else {phase='menu';render(true);}}));
 } else if(phase==='menu'){
  title.textContent='Людина знепритомніла. Що робиш?';
  say('Свідок','«Я встиг його підхопити. Він не вдарився»');
  host.append(e('p','Ти перший біля постраждалого. Свідок і АЗД реагують на твої дії. Режим тренування дозволяє виправитися, у самостійній спробі критична помилка її завершує. Таймера немає.','muted'),
   button('Тренування з поясненнями','primary',()=>start('coach','original')),
   button('Новий випадок без підказок','quiet',()=>start('assessment','transfer')));
 } else if(phase==='rhythm'){
  title.textContent='Відчуй темп компресій';
  say('Окрема вправа','Натискання на екрані не імітують силу чи глибину.');
  host.append(e('p','Зроби 10 рівномірних натискань. Ціль: 100–120 за хвилину. Це позасценарна вправа: вона не впливає на оцінку і не імітує паузу в СЛР.','muted'));
  const count=e('p','0 / 10','tag');count.setAttribute('aria-live','polite');
  const note=e('div',null,'feedback');note.setAttribute('role','status');note.hidden=true;
  const hit=button('Натиснути','primary',()=>{
   beats.push(performance.now());count.textContent=beats.length+' / 10';
   if(beats.length!==10)return;
   hit.disabled=true;
   const delta=beats[9]-beats[0], rate=delta>0?540000/delta:Infinity;
   const inRange=rate>=100&&rate<=120;
   note.hidden=false;note.className='feedback'+(inRange?'':' err');
   note.textContent=Number.isFinite(rate)?'Середній темп: '+rate.toFixed(1).replace('.',',')+'/хв. '+(inRange?'У межах цілі.':'Поза межами цілі. Спробуй ще раз.'):'Не вдалося виміряти темп. Спробуй ще раз.';
   reset.focus();
  });
  hit.addEventListener('keydown',event=>{if(event.repeat && ['Enter',' '].includes(event.key))event.preventDefault();});
  const reset=button('Спробувати ще раз','quiet',()=>{beats=[];render(false);by('content').querySelector('button').focus();});
  host.append(count,note,hit,reset,button('До розбору','quiet',()=>{phase=backPhase;render(true);}));
 } else if(phase==='end'||phase==='blocked'){
  const blocked=phase==='blocked', clean=!blocked && mistakes===0;
  title.textContent=blocked?'Спробу зупинено':mode==='coach'?'Тренування завершено':clean?'Випадок пройдено самостійно':'Випадок завершено після виправлень';
  say(blocked?'Навчальна пауза':'Передача допомоги',blocked?'Критична дія не виконана. Ти можеш повернутися до тренування.':'Бригада перебрала допомогу. Це не прогноз стану людини.');
  if(blocked){
   const box=e('div',null,'feedback err');
   box.append(e('strong','Дія, яка зупинила спробу'),e('p','«'+failure.label+'»'),e('p',failure.feedback));
   host.append(box);
  }
  const mistakesToReview=[...wrong.values()].flatMap(values=>[...values.values()]).filter(entry=>entry!==failure);
  const routes=e('details',null,'debrief');
  routes.append(e('summary','Маршрут і пояснення'));
  if(mistakesToReview.length)list(mistakesToReview,routes,true);
  if(log.length)list(log,routes);
  host.append(routes);
  const atlas=e('a','Відкрити візуальний довідник','reference-link');
  atlas.href='visual-guide.html';
  host.append(atlas);
  host.append(e('p','На занятті з викладачем відпрацюй на манекені глибину, темп, повне розправлення грудної клітки та командну роботу з навчальним АЗД.','muted'));
  host.append(button(mode==='coach'?'Новий випадок без підказок':'Повторити цей випадок','primary',()=>start('assessment','transfer')),
   button('Повернутися до тренування','quiet',()=>start('coach','original')),
   button('Окремо потренувати темп компресій','quiet',()=>{beats=[];backPhase=phase;phase='rhythm';render(true);}));
 } else if(phase==='play'){
  title.textContent=step.title;say(step.speaker,step.line);
  host.append(e('p',step.text,'muted'));
  const group=e('div',null,'choices');
  step.picks.forEach((p,i)=>{const b=button('', 'choice',()=>choose(p)); const letter=e('span',['А','Б','В'][i],'letter');letter.setAttribute('aria-hidden','true');b.append(letter,e('span',p[0]));window.VMPVisual.decorate(b,BLS_ACTIONS[current][i]);group.append(b)});
  host.append(group);
 }else{
  const needsRepair=phase==='repair', isMark=phase==='mark';
  title.textContent=needsRepair?'Дія не виконана':isMark?'Дію не зараховано':'Дія виконана';
  let actor=step.speaker, line=step.line;
  if(phase==='advance'){
   if(last.dest==='end'){actor='Бригада';line='«Ми перебираємо. Дякуємо, продовжуйте до нашої команди»';}
   else if(['press','recheck'].includes(last.dest)){actor='Свідок';line='«Виклик зроблено. Диспетчер на гучному»';}
   else if(['shock','noshock'].includes(last.dest)){actor='АЗД';line=graph[last.dest].line;}
   else if(last.dest==='pads'){actor='Працівник бібліотеки';line='«Я приніс АЗД. Кажіть, чим допомогти»';}
  }
  say(actor,line);
  const box=e('div',null,needsRepair||isMark?'feedback err':'feedback');
  box.append(e('strong',needsRepair?'Наслідок рішення':isMark?'Зафіксовано в розборі':'Чому це спрацювало'));
  box.append(e('p',isMark?'Обери іншу дію. Пояснення буде наприкінці.':last.feedback));host.append(box);
  if(needsRepair||isMark)host.append(e('p','Твій вибір: «'+last.label+'».','receipt'));
  host.append(button(needsRepair||isMark?'Вибрати іншу дію':'Далі','primary',()=>{
   if(!needsRepair&&!isMark){if(last.dest==='end'){phase='end';render(true);return}current=last.dest;}
   phase='play';render(true);
  }));
 }
 if(focus){
  title.focus({preventScroll:true});
  const anchor=phase==='menu'?document.querySelector('.mast'):by('decision');
  const rect=anchor.getBoundingClientRect();
  if(rect.top<0||rect.top>innerHeight*.27)anchor.scrollIntoView({block:'start'});
 }
}
phase='menu';render();
})();
