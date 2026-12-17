(() => {
'use strict';
const $=id=>document.getElementById(id);
const steps=[
 ['M','Масивна кровотеча','Знайди й зупини критичну зовнішню кровотечу. Перевір, чи спрацювала дія.'],
 ['A','Дихальні шляхи','Оціни реакцію та прохідність. Те, що людина відповідає зараз, не скасовує повторної оцінки.'],
 ['R','Дихання і грудна клітка','Оціни дихання й оглянь грудну клітку. Після дії перевір, чи не стало гірше.'],
 ['C','Кровообіг','Перевір попередню зупинку кровотечі, шукай інші рани та ознаки шоку. Якщо знову є критична кровотеча, повернись до M.'],
 ['H','Тепло і травма голови','Зменш тепловтрати, оціни ознаки травми голови, продовжуй нагляд до передачі.']
];
const cases={
 chest:{scene:'Навчальний випадок: дорослий з травмою в умовно сприятливому середовищі. Є навички роботи з турнікетом і пов’язкою. Виклик уже зроблено. Прямої загрози немає.',start:'bleed',afterR:'chest',afterC:'heat'},
 rebleed:{scene:'Інший дорослий, після первинної допомоги. Є запис часу першого турнікета. Є помічниця; 103 уже викликали. Прямої загрози немає.',start:'prior',afterR:'safeR',afterC:'newM'}
};
const records={
 bleed:{step:'M',speaker:'Помічниця',say:'«Зі стегна й далі дуже сильно тече»',title:'Що зробиш насамперед?',text:'Рана на стегні чітко видима, місце для джгута над раною доступне. Помічниця тисне на рану, але одяг і далі швидко промокає. Стандартний джгут під рукою.',picks:[
 ['Спочатку запишу всі травми','bleed','Критична кровотеча триває, а документування її не спиняє. Спершу зупини кровотечу.','critical'],
 ['Підтримати тиск. Джгут на 5–7 см вище рани, не на суглоб. Затягнути до зупинки кровотечі й записати час','air','При повторній перевірці кров із рани більше не витікає. Час занотовано.'],
 ['Огляну грудну клітку й повернуся до ноги пізніше','bleed','На нозі лишається безпосередня загроза. Зупини масивну кровотечу перед наступним оглядом.','critical']]},
 prior:{step:'M',speaker:'Помічниця',say:'«Джгут наклали до мого приходу. Час записано»',title:'З чого почнеш огляд?',text:'На кінцівці вже є джгут. Біля рани немає свіжої крові. Постраждалий реагує.',
 picks:[
 ['Послаблю джгут, щоб перевірити, чи він ще потрібен','prior','Не послаблюй джгут під час цього базового огляду. Оціни ефективність за ознаками зовнішньої кровотечі.','critical'],
 ['Перевірю, чи зупинено кровотечу та чи відмічено час. Джгут залишу і перейду до дихальних шляхів','air','Кровотечі немає. Запис часу читається.'],
 ['Почну з дрібних саден, джгут не перевірю','prior','Попередня допомога може перестати бути ефективною. Спершу перевір критичні загрози.','error']]},
 air:{step:'A',speaker:'Постраждалий',say:'«Чую вас. Мене звати Олександр»',title:'Що означає його відповідь?',text:'Постраждалий реагує, говорить зрозуміло. На цьому етапі немає явних ознак непрохідності дихальних шляхів.',
 picks:[
 ['Дихальні шляхи прохідні зараз. Продовжу оцінку дихання і стежитиму за змінами','@R','Він продовжує відповідати. Прохідність дихальних шляхів не гарантує, що з диханням усе гаразд.'],
 ['Припиню огляд: якщо говорить, небезпеки більше немає','air','Розмова не виключає травми грудей, шоку чи подальшого погіршення.','error'],
 ['Відразу почну СЛР, бо він слабкий','air','Постраждалий при свідомості й відповідає. Слабкість сама по собі не є показанням до СЛР.','critical']]},
 chest:{step:'R',speaker:'Постраждалий',say:'«Мені важко вдихати»',title:'Що зробиш після огляду грудей?',text:'Під час огляду виявлено проникну рану грудної клітки. Під рукою є відповідна водонепроникна пов’язка, її застосування відпрацьовано.',
 picks:[
 ['Затампоную рану грудної клітки','chest','Проникну рану грудної клітки не тампонують. Це небезпечна дія.','critical'],
 ['Накладу водонепроникну пов’язку й одразу повторно оціню дихання','chestWorse','Пов’язку накладено. Постраждалий повідомляє про різке погіршення дихання.'],
 ['Укрию його й не оглядатиму рану до бригади','chest','Укриття не усуває виявлену загрозу диханню. Не відкладай допомогу на цьому етапі.','error']]},
 chestWorse:{step:'R',speaker:'Постраждалий',say:'«Тепер дихати набагато важче»',title:'Треба змінити дію?',text:'Відразу після водонепроникної пов’язки стан різко погіршився. Людина ще реагує.',
 picks:[
 ['Додам другий герметичний шар і перейду далі','chestWorse','Стан уже погіршився після накладання. Додавати ще один герметичний шар не можна.','critical'],
 ['Зніму пов’язку, не накладатиму її повторно, переоціню дихання і повідомлю диспетчера через помічницю','circulation','Помічниця повідомила про погіршення. Ти продовжуєш стежити за диханням і швидко переоцінюєш кровотечі.'],
 ['Залишу пов’язку і чекатиму без повторного огляду','chestWorse','Зміна стану після дії потребує негайної переоцінки та зняття пов’язки за цим порядком.','critical']]},
 safeR:{step:'R',speaker:'Постраждалий',say:'«Дихаю, у грудях не болить»',title:'Що далі після огляду дихання?',text:'Дихання рівномірне; під час огляду грудної клітки відкритої рани не знайдено.',
 picks:[
 ['Накладу герметичну пов’язку про всяк випадок','safeR','У цій сцені немає проникної рани. Лікування без показання не зараховується.','error'],
 ['Продовжу огляд кровообігу й нагляд за диханням','circulation','Зараз втручання на грудній клітці не потрібне.'],
 ['Попрошу його встати і пройтися, щоб перевірити','safeR','Не став людину з травмою на ноги заради перевірки. Дані огляду вже є.','error']]},
 circulation:{step:'C',speaker:'Помічниця',say:'«Я можу записувати те, що ви побачили»',title:'Що перевіриш тепер?',text:'Після оцінки дихання слід перевірити інші джерела крововтрати й ефект уже виконаних дій.',
 picks:[
 ['Після першого огляду джгут більше не перевірятиму','circulation','Ефективність зупинки кровотечі може змінитися. Це потрібно перевірити.','error'],
 ['Огляну на інші рани, перевірю рану кінцівки й ознаки шоку. Повідомлю про зміни','@C','Помічниця фіксує дані й готова передати оновлення.'],
 ['Зніму джгут, бо він спричиняє біль','circulation','Біль не є підставою знімати джгут у цій вправі. Зняття може відновити критичну кровотечу.','critical']]},
 newM:{step:'M',speaker:'Помічниця',say:'«З-під джгута знову швидко тече кров»',title:'Змінився стан. Куди повернешся?',text:'Під час повторного огляду видно, що перший джгут більше не зупиняє кровотечу повністю. Є другий стандартний джгут; місця вище першого на кінцівці достатньо.',
 picks:[
 ['Закінчу H і лише потім повернуся до ноги','newM','Повернись до M зараз: масивна кровотеча має пріоритет над завершенням списку.','critical'],
 ['Послаблю перший, щоб оцінити обсяг крововтрати','newM','Перший не послаблюй. Це може посилити кровотечу.','critical'],
 ['Доручу прямий тиск, накладу другий джгут поруч вище першого, не на суглоб; перевірю зупинку й відмічу час. Далі швидко переоціню A, R і C','heat','Після другого джгута кровотеча зупинена. Час обох відомий. При переоцінці реагує, дихає, іншої масивної кровотечі не виявлено.']]},
 heat:{step:'H',speaker:'Постраждалий',say:'«Мені дуже холодно»',title:'Що можна зробити зараз?',text:'Підлога холодна. Поруч суха теплоізоляція і ковдра. Помічниця готова допомогти. Продовжуєш стежити за кровотечею, реакцією й диханням.',
 picks:[
 ['Залишу на холодній підлозі до прибуття бригади','heat','Тепло втрачається і через контакт із холодною поверхнею. Цього можна уникнути.','error'],
 ['Захищу від тепловтрат зверху й знизу, оціню ознаки травми голови без зайвого руху і продовжу нагляд','handoff','Постраждалий укритий. Спостереження триває до передачі бригаді.'],
 ['Енергійно розітру кінцівки, щоб зігріти швидше','heat','Не розтирай. Тут корисні сухе укриття та ізоляція від холодної поверхні.','error']]},
 handoff:{step:'H',speaker:'Бригада',say:'«Що ви виявили й що вже зробили?»',title:'Що передаси бригаді?',text:'Медична команда приймає постраждалого. Ти маєш зафіксований час втручань.',
 picks:[
 ['Скажу лише «все за MARCH»','handoff','Команді потрібні ознаки, зміни стану, виконані дії та час. Назви їх стисло.','error'],
 ['Передам механізм, виявлені травми, стан і його зміни, що зроблено та за котрої години накладено кожен джгут','end','Команда прийняла постраждалого та інформацію про виконану допомогу.'],
 ['Зніму джгут перед передачею, щоб не довелося пояснювати','handoff','Не знімай і не послаблюй джгут для передачі. Передай час і відомості про нього.','critical']]}
};
const updateVisual=window.VMPVisual.mount({panel:document.querySelector('.visual'),image:$('art'),base:'assets/march-aid.webp'});
const MARCH_STATES={
 bleed:['march-bleed','flow','Одяг швидко промокає'],
 prior:['march-controlled','observe','За первинного огляду свіжої крові біля рани немає'],
 air:['march-controlled','talk','Постраждалий відповідає зрозуміло'],
 chest:[null,'breath','Постраждалому важко вдихати'],
 chestWorse:[null,'uneven','Дихати стало важче після пов’язки'],
 safeR:['march-controlled','regular','Дихання рівномірне'],
 circulation:['march-controlled','observe','Триває повторний огляд'],
 newM:['march-rebleed','flow','Кровотеча поновилася'],
 heat:['march-controlled','warm','Постраждалому холодно'],
 handoff:['march-warm','handoff','Бригада приймає допомогу']
};
const MARCH_ACTIONS={
 bleed:['write','wrap','observe'],prior:['wrap','observe','observe'],air:['breath','pause','pulse'],chest:['wrap','wrap','warm'],
 chestWorse:['wrap','wrap','wrap'],safeR:['wrap','observe','move'],circulation:['pause','observe','wrap'],
 newM:['clock','wrap','wrap'],heat:['clock','warm','warm'],handoff:['talk','handoff','wrap']
};
function showMarchFrame(){
 let [art,icon,label]=MARCH_STATES[id];
 let tone='neutral';
 if(phase==='menu'){[art,icon,label]=[null,'observe','Пункт допомоги · один постраждалий'];}
 else if(phase==='next'){
  [art,icon,label]=feedback.target==='end'?['march-warm','handoff','Бригада перебрала допомогу']:MARCH_STATES[feedback.target]||MARCH_STATES[id];
  tone='after';
 }else if(phase==='end'){[art,icon,label]=['march-warm','handoff','Бригада перебрала допомогу'];tone='after';}
 else if(['wrong','blocked','confirm'].includes(phase)){
  if(phase==='blocked'||phase==='wrong'&&mode==='coach')tone='pause';
  icon='pause';label=phase==='blocked'?'Спробу зупинено':phase==='confirm'?'Спроба на паузі':mode==='self'?'Вибери іншу дію':'Дію не виконано';
 }else if(id==='newM'||id==='chestWorse'){tone='changed';}
 updateVisual({art:art?'assets/states/'+art+'.webp':null,icon,label,tone});
}
let mode='coach',scenario='chest',phase='menu',id='bleed',history=[],miss=new Map(),feedback=null,attempt=0,exitUrl=null,prevPhase=null;
const el=(tag,label,cl)=>{const v=document.createElement(tag);if(label)v.textContent=label;if(cl)v.className=cl;return v};
const button=(label,cl,fn)=>{const v=el('button',label,cl);v.type='button';v.addEventListener('click',fn);return v};
function start(m,k){mode=m;scenario=k;id=cases[k].start;phase='play';history=[];miss=new Map();feedback=null;attempt=0;render(true)}
function choose(p){
 if(phase!=='play')return;
 let [label,target,why,severity]=p;
 if(severity){
  attempt++;
  const fail={name:records[id].title,label,why,severity};
  if(mode==='self'&&severity==='critical'){miss.set(id,fail);phase='blocked';}
  else {if(!miss.has(id)||severity==='critical')miss.set(id,fail);phase='wrong';}
  feedback=fail;render(true);return;
 }
 if(target==='@R')target=cases[scenario].afterR;
 if(target==='@C')target=cases[scenario].afterC;
 history.push({step:records[id].step,name:records[id].title,corr:miss.has(id),label});
 if(mode==='self'){if(target==='end')phase='end';else id=target;render(true);return;}
 feedback={name:records[id].title,label,why,target};phase='next';render(true);
}
function algorithm(){
 const d=el('details',null,'algorithm');d.append(el('summary','Пам’ятка: що означає MARCH'));const ul=el('ul');
 steps.forEach(([letter,name,detail])=>{const row=el('li');row.append(el('strong',letter+' · '+name),document.createTextNode(': '+detail));ul.append(row)});d.append(ul);return d;
}
function report(c){
 const box=el('div',null,'feedback'+(phase==='blocked'?' err':''));
 box.append(el('strong',phase==='blocked'?'Рішення, на якому зупинилася спроба':attempt?'Що виправити':'Ключові кроки пройдено'));
 if(miss.size){const ul=el('ul');miss.forEach(x=>{const row=el('li');row.append(el('strong',x.label),document.createTextNode(' '+x.why));ul.append(row)});box.append(ul)}
 else box.append(el('p','Послідовність відпрацьована. Перевір техніку на манекені або навчальному обладнанні.'));
 c.append(box);
 if(history.length){const ul=el('ul');history.forEach(x=>ul.append(el('li',x.step+' · '+x.name+' '+(x.corr?'Виправлено.':'З першої спроби.'))));c.append(ul)}
 c.append(el('p','На очному занятті відпрацюй накладання джгута й пов’язки, повторний огляд та передачу даних. Симулятор не вимірює тиску джгута чи якості пов’язки.','note'),algorithm());
 const atlas=el('a','Відкрити візуальний довідник','reference-link');atlas.href='visual-guide.html';c.append(atlas);
 c.append(button(mode==='coach'?'Інший випадок без підказок':'Повторити самостійну спробу','primary',()=>start('self','rebleed')),button('До меню','quiet',()=>{phase='menu';render(true)}));
}
function render(focus){
 const c=$('content'),title=$('title'),r=records[id];c.replaceChildren();showMarchFrame();
 $('mode').textContent=phase==='menu'?'Домедична допомога':mode==='coach'?'Режим тренування':'Самостійна спроба';
 $('meter').textContent=phase==='menu'?'M / A / R / C / H':'Рішень: '+history.length;
 document.querySelector('.visual').dataset.state=['wrong','blocked'].includes(phase)?'pause':'check';
 $('speaker').textContent=phase==='menu'?'Помічниця':r.speaker;
 $('dialogue').textContent=phase==='menu'?'«Виклик зроблено. Я залишаюся поруч».':r.say;
 if(phase==='menu'){
  title.textContent='MARCH: первинний огляд';
  c.append(el('p','Один дорослий постраждалий, без прямої загрози. Спочатку відпрацюй послідовність з поясненнями. Потім пройди інший випадок без підказок: стан може змінитися посеред огляду.','muted'),button('Тренування з поясненнями','primary',()=>start('coach','chest')),button('Самостійна спроба','quiet',()=>start('self','rebleed')),algorithm());
 } else if(phase==='confirm'){
  title.textContent='Вийти з поточної спроби?';
  c.append(el('p','Якщо підеш, цей прохід не збережеться.','muted'),button('Продовжити спробу','primary',()=>{phase=prevPhase;render(true);}),button('Вийти без збереження','quiet',()=>{location.href=exitUrl;}));
 } else if(phase==='end'||phase==='blocked'){
  title.textContent=phase==='blocked'?'Спробу зупинено':attempt?'Передано після виправлень':'Огляд і передача завершені';
  $('speaker').textContent=phase==='blocked'?'Навчальна пауза':'Бригада';
  $('dialogue').textContent=phase==='blocked'?'Критичну дію не зараховано. Розбір нижче.':'Команда перебрала допомогу. Результат лікування гра не прогнозує.';
  report(c);
 } else if(phase==='play'){
  title.textContent=r.title;
  if(mode==='coach'){const rail=el('div',null,'rulebar');rail.setAttribute('aria-label','Етап навчання');steps.forEach(([k,name])=>{const v=el('span',k);v.title=name;if(k===r.step)v.setAttribute('aria-current','step');rail.append(v)});c.append(rail);}
  if(!history.length)c.append(el('p',cases[scenario].scene,'note'));
  c.append(el('p',r.text,'muted'));const opts=el('div',null,'choices');
  r.picks.forEach((p,i)=>{const b=button(null,'choice',()=>choose(p));const l=el('span',['А','Б','В'][i],'letter');l.setAttribute('aria-hidden','true');b.append(l,el('span',p[0]));window.VMPVisual.decorate(b,MARCH_ACTIONS[id][i]);opts.append(b)});c.append(opts);
 }else{
  const yes=phase==='next';
  title.textContent=yes?'Що змінилося після дії?':'Дію не зараховано';
  if(yes&&records[feedback.target]){
   $('speaker').textContent=records[feedback.target].speaker;$('dialogue').textContent=records[feedback.target].say;
  }
  const box=el('div',null,'feedback'+(yes?'':' err'));
  box.append(el('strong',yes?'Результат перевірки':'Наслідок рішення'),el('p',mode==='self'&&!yes?'Спробуй іншу дію. Причина з’явиться в розборі.':feedback.why));c.append(box);
  c.append(button(yes?'Продовжити огляд':'Вибрати іншу дію','primary',()=>{
   if(yes&&feedback.target==='end'){phase='end';render(true);return}
   if(yes)id=feedback.target;phase='play';render(true)
  }));
 }
 if(focus){title.focus({preventScroll:true});$('decision').scrollIntoView({block:'nearest'});}
}
document.querySelectorAll('[data-exit]').forEach(link=>link.addEventListener('click',event=>{
 if(!['play','wrong','next','confirm'].includes(phase))return;
 event.preventDefault();exitUrl=link.href;
 if(phase!=='confirm')prevPhase=phase;
 phase='confirm';render(true);
}));
render();
})();
