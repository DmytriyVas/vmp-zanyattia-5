'use strict';
// Adult START in a declared mass-casualty incident, not the single-patient pathway.
// CHEMM: https://chemm.hhs.gov/incident-primer/triage/start-triage
// USFA Field Operations Guide, START flowchart (p. 204):
// https://www.usfa.fema.gov/downloads/pdf/publications/field_operations_guide.pdf#page=204
const TriageSTART = (() => {
 const tags = {
  red: ['Червона', 'Негайно'], yellow: ['Жовта', 'Відстрочено'],
  green: ['Зелена', 'Легкі травми'], black: ['Чорна', 'Очікувальна']
 };
 function match(p) {
  if (p.walk) return ['green','Людина самостійно дійшла до безпечного місця. Потрібен повторний огляд.'];
  if (!p.rate) return p.resumes
   ? ['red','Дихання відновилося після відкриття дихальних шляхів. Потрібна негайна допомога.']
   : ['black','Після відкриття дихальних шляхів дихання немає. Це категорія START при масовому ураженні, а не констатація смерті.'];
  if (p.rate>30) return ['red','Частота дихання понад 30/хв. Подальші перевірки затримають невідкладну допомогу.'];
  if (!p.pulse) return ['red','Пульс на променевій артерії не відчувається. Це ознака недостатньої перфузії.'];
  if (!p.obeys) return ['red','Людина не виконує просту команду. Їй потрібна негайна допомога.'];
  return ['yellow','Не ходить, дихає до 30/хв, променевий пульс є, команду виконує. Допомогу можна відстрочити.'];
 }
 function counts(group) {
  const total={red:0,yellow:0,green:0,black:0};
  group.forEach(p=>{if(p.tag)total[p.tag]++});
  return total;
 }
 function create(random=Math.random) {
  const pick=items=>items[Math.floor(random()*items.length)];
  const stable=()=>({rate:pick([18,24]),pulse:true,obeys:true});
  const urgent=()=>pick([{rate:36},{rate:pick([18,24]),pulse:false},{...stable(),obeys:false}]);
  // Only unambiguous rates and a regular 10-second teaching trace are modelled.
  const group=[{walk:true},{rate:0,resumes:false},{rate:0,resumes:true},stable(),urgent(),pick([urgent(),stable(),{rate:36}])];
  for(let i=group.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));
   [group[i],group[j]]=[group[j],group[i]];
  }
  group.forEach((p,i)=>Object.assign(p,{id:i+1,age:20+Math.floor(random()*52),tag:null}));
  const s={group,stage:'call',current:null,review:false,ticks:[],firstPass:null,correct:0,missed:new Set()};
  const select=p=>{s.current=p;s.stage=p.walk?'tag':'check';s.ticks=[]};
  function assess(){
   const p=s.current;
   switch(s.stage){
    case 'call': select(group.find(v=>v.walk));break;
    case 'check': s.stage=p.rate?'count':'air';break;
    case 'air': s.stage='tag';break;
    case 'pulse': s.stage=p.pulse?'command':'tag';break;
    case 'command': s.stage='tag';break;
    case 'again': {
     const changed=pick(group.filter(v=>v.tag==='yellow'));
     Object.assign(changed,urgent());s.review=true;select(changed);break;
    }
   }
  }
  function mark(i){
   if(s.stage!=='count'||!Number.isInteger(i)||i<0||i>=s.current.rate/6||s.ticks.includes(i))return;
   s.ticks.push(i);
   if(s.ticks.length*6===s.current.rate)s.stage=s.current.rate>30?'tag':'pulse';
  }
  function assign(color){
   if(!Object.hasOwn(tags,color))return;
   if(s.stage==='priority'){
    if(color!=='red')return {wrong:tags[color][0]+' група першою',why:'Поки бригада зайнята іншою групою, люди з червоними бирками чекають на невідкладну допомогу.',right:'Спершу направити бригаду до червоної групи'};
    s.stage='again';return;
   }
   if(s.stage!=='tag')return;
   const p=s.current,[key,why]=match(p);
   const id=(s.review?'Повторний огляд ':'')+'№ '+p.id;
   if(key!==color){
    s.missed.add(id);
    return {wrong:id+' · '+tags[color][0],why,right:tags[key][0]+' бирка'};
   }
   if(!s.missed.has(id))s.correct++;
   p.tag=key;
   if(s.review){s.stage='done';return}
   const next=group.find(v=>!v.tag);
   if(next){select(next);return}
   s.firstPass=counts(group);s.current=null;s.stage='priority';
  }
  return {s,assess,mark,assign};
 }
 return {create,tags,counts,match};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TriageSTART;

// Public entry point. All handlers belong to this exercise and expire when the step changes.
function triage(st){
 const {create,tags,match,counts}=TriageSTART, game=create(), s=game.s;
 const inside=id=>document.getElementById('tr-'+id);
 const num=n=>String(n).padStart(2,'0');
 const glyph=path=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
 const person=glyph('<circle cx="16" cy="7" r="4"/><path d="M6 25v-4q0-7 10-7t10 7v4Z"/>');
 const walking=glyph('<circle cx="18" cy="5" r="3"/><path d="m8 17 2-5 7-2-3 9 6 4v6m-6-10-6 9m9-17 4 5h5"/>');
 const pulse=glyph('<path d="M2 17h7l4-11 5 20 4-12 2 3h6"/>');
 const lungs=glyph('<path d="M16 3v10m-4-4C6 9 2 21 3 26q0 3 5 1l5-2V9Zm8 0c6 0 10 12 9 17q0 3-5 1l-5-2V9Z M10 19l6-6 6 6"/>');
 const voice=glyph('<path d="M6 6h20q3 0 3 3v11q0 3-3 3H14l-7 6v-6H6q-3 0-3-3V9q0-3 3-3Z M10 14h12"/>');
 const icons={call:voice,check:lungs,air:lungs,pulse,command:voice,again:pulse};
 const forwards={call:'Хто може йти, рушайте до Олі!',check:'Оцінити дихання',air:'Відкрити дихальні шляхи',pulse:'Перевірити пульс на зап’ясті',command:'Попросити стиснути руку',again:'Повернутися до жовтої групи'};
 let alive=true;
 cleanup=()=>{alive=false};
 function roster(){
  return '<div class="tr-roster">'+s.group.map(p=>{
   const current=p===s.current&&s.stage!=='done';
   const title='№ '+p.id+(current?' · огляд':'')+(p.tag?' · '+tags[p.tag][0]+' бирка':'');
   return `<div class="tr-slot ${current?'tr-focus':''} ${p.tag?'tr-'+p.tag:''}" role="img" aria-label="${title}">${p.walk&&s.stage!=='call'?walking:person}<b>${num(p.id)}</b></div>`;
  }).join('')+'</div>';
 }
 function title(){
  if(s.review)return s.stage==='done'?'Оновлений звіт':'Повторний огляд';
  if(s.stage==='priority')return 'Скеруй бригаду до групи';
  if(s.stage==='again')return 'Стан змінився';
  if(s.stage==='call')return 'Зупинка · 6 дорослих';
  return 'Первинний огляд · '+s.group.filter(p=>p.tag).length+' із 6';
 }
 function coach(){
  const p=s.current;
  switch(s.stage){
   case 'call':return 'Масове ураження. Місце безпечне, 103 викликано. Ти в сортувальній групі. Спочатку скеруй тих, хто ходить, у безпечну зону.';
   case 'check':return 'Людина не йде. Перевір, чи дихає самостійно.';
   case 'count':return 'На записі кожна хвиля означає один вдих. Торкнися кожної вершини один раз.';
   case 'air':return 'Самостійного дихання немає. Відкрий дихальні шляхи, тоді оціни дихання знову.';
   case 'pulse':return 'Частота дихання менша за 30/хв. Перевір перфузію за пульсом на променевій артерії.';
   case 'command':return 'Пульс є. Перевір, чи людина виконує просту команду.';
   case 'tag':return p.walk?'Ця людина дійшла до Олі. Вибери бирку для первинного сортування.':'Даних для рішення досить. Перетягни бирку на картку або торкнися потрібного кольору.';
   case 'priority':return 'Прибула додаткова бригада. Скеруй її до тих, кому допомога потрібна найшвидше.';
   case 'again':return 'Бригада вже біля червоної групи. Оля повідомляє про погіршення в жовтій. Перевір стан знову.';
   case 'done':return 'Оновлена бирка повідомляє команді, кому допомога тепер потрібна негайно. Після першого кола продовжуй переоцінку.';
  }
 }
 function chart(n){
  const peak='<svg viewBox="0 0 54 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 39 C10 39 10 5 23 5 S34 39 54 39"/><circle cx="23" cy="5" r="4"/></svg>';
  return `<div class="tr-breath"><div class="tr-chart">${Array.from({length:n},(_,i)=>`<button type="button" aria-label="Позначити вдих ${i+1}" aria-pressed="false" data-tr-breath="${i}">${peak}</button>`).join('')}</div><div class="tr-axis"><span>0 с</span><span>Рухи грудної клітки</span><span>10 с</span></div></div><output id="tr-meter" aria-live="polite">Позначені вдихи · 0</output>`;
 }
 function readout(){
  const p=s.current;
  switch(s.stage){
   case 'call':return ['Спільна команда','Оля чекає в безпечній зоні. У цій вправі зовнішню масивну кровотечу вже виключено.'];
   case 'check':return ['Не може йти',s.review?'Попередня бирка жовта. Огляд повторюємо від початку.':'Почни з дихання.'];
   case 'air':return ['Дихання немає','Рухів грудної клітки не видно.'];
   case 'pulse':return [p.rate+' вдихів/хв',s.ticks.length+' вдихи за 10 с × 6'];
   case 'command':return ['Пульс відчутний',p.rate+' вдихів/хв · пульс на зап’ясті є.'];
   case 'priority':return ['Першочергова допомога','Торкнися потрібної групи нижче. Цифра показує кількість людей.'];
   case 'again':return ['Потрібна переоцінка','Повторне сортування може змінити пріоритет допомоги.'];
  }
  if(p.walk)return ['Може йти','Самостійно дійшов до безпечної зони.'];
  if(!p.rate)return [p.resumes?'Дихання відновилося':'Дихання не відновилося','Дихальні шляхи відкрито. Повторну оцінку виконано.'];
  if(p.rate>30)return [p.rate+' вдихів/хв','Не ходить → '+s.ticks.length+' вдихів за 10 с × 6 = '+p.rate+'/хв. Більше 30, далі не перевіряємо.'];
  if(!p.pulse)return ['Пульсу на зап’ясті немає','Не ходить → дихає '+p.rate+'/хв → пульсу на зап’ясті немає. Далі не перевіряємо: це вже червона.'];
  return [p.obeys?'Стискає руку':'Команди не виконує','Не ходить → дихає '+p.rate+'/хв → пульс на зап’ясті є → '+(p.obeys?'на прохання стискає руку':'на прохання руку не стискає')];
 }
 function panel(){
  const p=s.current;
  const label=p?'№ '+num(p.id)+' · '+p.age+' р.':'START · дорослі';
  let body;
  if(s.stage==='count')body=chart(p.rate/6);
  else{
   const [headline,detail]=readout();
   body=`<strong>${headline}</strong><span>${detail}</span>`;
  }
  return `<div id="tr-target" class="tr-panel"><div class="tr-label">${label}</div>${body}</div>`;
 }
 function controls(){
  const phase=s.stage;
  if(phase==='tag'||phase==='priority'){
   const station=phase==='priority';
   const cards=Object.entries(tags).map(([key,[label,meaning]])=>
    `<button type="button" class="tr-tag tr-${key}" data-tr-tag="${key}"><b>${label}${station?' · '+s.firstPass[key]:''}</b><small>${meaning}</small></button>`).join('');
   return `<div class="tr-tags" aria-label="${station?'Пріоритет допомоги':'Сортувальні бирки'}">${cards}</div>`;
  }
  if(phase==='count')return '<div class="tr-instruction">Торкнися всіх вершин на записі</div>';
  return `<button type="button" id="tr-act" class="cta">${icons[phase]}${forwards[phase]}</button>`;
 }
 function setTag(key){
  if(!alive)return;
  const patient=s.current,wasTag=s.stage==='tag';
  const issue=game.assign(key);
  if(issue){
   drillError(st,issue.wrong,issue.why,issue.right);
   inside('target').classList.add('tr-mistake');
   return;
  }
  render(wasTag&&s.stage!=='done'?match(patient)[1]:'');
 }
 function wireTag(btn){
  const key=btn.dataset.trTag;
  let drag=null;
  btn.onclick=e=>{if(!drag||e.detail===0)setTag(key)};
  if(s.stage!=='tag')return;
  btn.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   btn.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};
  };
  btn.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.active&&Math.hypot(dx,dy)<8)return;
   drag.active=true;btn.style.transform='translate('+dx+'px,'+dy+'px)';
   btn.classList.add('tr-drag');inside('target').classList.add('tr-drop');
  };
  btn.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.active){drag=null;return}
   const zone=inside('target'),rect=zone.getBoundingClientRect();
   btn.style.transform='';btn.classList.remove('tr-drag');zone.classList.remove('tr-drop');
   // Suppress the synthetic click after a drag. New pointerdown starts a fresh gesture.
   drag={active:false};
   if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)setTag(key);
  };
  btn.onpointercancel=()=>{drag=null;btn.style.transform='';btn.classList.remove('tr-drag');inside('target')?.classList.remove('tr-drop')};
 }
 function render(feedback=''){
  if(!alive)return;
  if(s.stage==='done'){
   const tally=counts(s.group);
   const rows=Object.entries(tags).map(([key,[label]])=>`<div class="tr-report tr-${key}"><b>${label}</b><span>${s.firstPass[key]} → ${tally[key]}</span></div>`).join('');
   exerciseTop(st,title(),`<div class="tr-area">${roster()}<div class="tr-instruction">Кількість до й після переоцінки</div>${rows}</div>`);
   stepOkDone=true;say(coach(),'ok');
   nextButton('Правильних бирок із першої спроби: '+s.correct+' із 7. Після повторного огляду № '+num(s.current.id)+' переходить до червоної групи. START стосується масового ураження. Для однієї людини без нормального дихання дій за алгоритмом СЛР.');
   return;
  }
  exerciseTop(st,title(),`<div class="tr-area">${roster()}${panel()}${controls()}</div>`);
  if(feedback)say(feedback+' '+(s.stage==='check'?'Наступний огляд.':'Скеруй бригаду.'),'ok');
  else say(coach(),'point');
  const advance=inside('act');
  if(advance)advance.onclick=()=>{if(alive){game.assess();render()}};
  document.querySelectorAll('[data-tr-breath]').forEach(btn=>btn.onclick=()=>{
   if(!alive||btn.disabled)return;
   btn.disabled=true;btn.setAttribute('aria-pressed','true');
   game.mark(+btn.dataset.trBreath);
   if(s.stage==='count')inside('meter').textContent='Позначені вдихи · '+s.ticks.length;
   else render();
  });
  document.querySelectorAll('[data-tr-tag]').forEach(wireTag);
 }
 render();
}
