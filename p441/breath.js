'use strict';
// Adult scenarios. МОЗ № 441, Порядки № 3 і № 7, п. 4.
// https://moz.gov.ua/uk/decrees/nakaz-moz-ukraini-vid-09032022--441-pro-zatverdzhennja-porjadkiv-nadannja-domedichnoi-dopomogi-osobam-pri-nevidkladnih-stanah
const BreathTrainer=(()=>{
 function cough(embedded,variant){
  const collapse=embedded||variant==='collapse'||(!variant&&Math.random()<.3);
  // These are scenario branches, not a recommended number of interventions.
  const stopAt=collapse?11:2+Math.floor(Math.random()*8);
  const s={phase:'partial',n:0,total:0};
  function input(action){
   if(s.phase==='done')return;
   if(action==='encourage'&&s.phase==='partial'){s.phase='full';return}
   if(action==='prepare'&&s.phase==='full'){s.phase='push';return}
   if(action==='check'&&s.phase==='check'){
    if(s.total>=stopAt)s.phase=collapse?'collapse':'clear';
    else{s.phase='push';if(s.n===5)s.n=0}
    return;
   }
   if(action==='help'&&['collapse','clear'].includes(s.phase)){s.phase='done';return}
   if(!['back','abdomen'].includes(action))return;
   if(s.phase==='partial')return 'partial';
   if(s.phase==='full')return 'prepare';
   if(s.phase==='check')return 'check';
   if(s.phase==='clear'||s.phase==='collapse')return s.phase;
   const expected=Math.floor(s.total/5)%2?'abdomen':'back';
   if(action!==expected)return expected;
   s.total++;s.n++;s.phase='check';
  }
  return {state:s,input,collapse};
 }
 // Time is compressed for practice. Last segment represents the end of expiration.
 function cycle(t){
  const ms=t%6000;
  if(ms<1800)return {amount:ms/1800,phase:'in'};
  if(ms<4500)return {amount:1-(ms-1800)/2700,phase:'out'};
  return {amount:0,phase:'end'};
 }
 return {cough,cycle};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BreathTrainer;

function breathBody(back,seal){
 const id=back?'back':'front';
 return `<svg class="brTorso" viewBox="0 0 155 170" aria-hidden="true">
  <defs><radialGradient id="br-${id}" cx=".4" cy=".28" r=".73">
   <stop stop-color="#f6d8bf"/><stop offset=".68" stop-color="#d9a685"/><stop offset="1" stop-color="#8b5444"/>
  </radialGradient></defs>
  <path fill="#9e715c" d="M28 38Q10 44 12 99L3 166H25L39 84H116L129 166H152L142 95Q143 41 124 37Z"/>
  <g id="brBody-${id}">
  <path fill="url(#br-${id})" d="M64 -4L62 24Q58 29 28 37Q14 45 22 67L34 86Q41 116 31 169H125Q114 119 121 86L134 67Q141 45 126 37Q96 29 93 24L91 -4Z"/>
  <path d="M64 5Q77 16 91 5M62 18Q76 28 93 18" stroke="#875348" opacity=".46" fill="none"/>
  ${back?`<path d="M28 41Q39 45 55 46L62 83Q42 72 35 57M127 41Q116 45 100 46L93 83Q113 72 120 57" stroke="#875747" fill="#a57a6280" opacity=".64"/>
  <path d="M77 23V154" stroke="#875747" stroke-width="4" opacity=".38"/>
  <path d="M77 23V154" stroke="#f1ccb5" stroke-dasharray="2 4" stroke-width="2"/>`:`<path d="M30 45Q51 38 77 50Q104 38 125 45M77 51V89M29 67Q34 96 73 87M126 67Q120 96 82 87M38 111Q76 81 117 111" fill="none" stroke="#8a5137" stroke-width="1.8" opacity=".5"/>
  <ellipse cx="77.5" cy="138" rx="2.6" ry="3.8" fill="#98614f"/>`}
  ${seal?`<g transform="translate(106,71) rotate(-15)"><ellipse rx="6" ry="13" fill="#913b32"/><ellipse rx="3" ry="8" fill="#5b1713"/>
  <g id="brPatch"><rect x="-24" y="-30" width="48" height="60" rx="7" fill="#fff9e8e6" stroke="#ffe6ca"/><circle r="14" fill="#50626a"/><circle r="8" fill="#819ea8" stroke="#b5d8de" stroke-width="2"/></g></g>`:
  `<g transform="translate(77 ${back?62:119})"><circle r="15" fill="#1b3a44" stroke="#a4eedc" stroke-width="2"/>
  <path d="M0 8V-8M-6 -2 0 -8 6 -2" stroke="#86efce" stroke-linecap="round" stroke-width="3" fill="none"/></g>`}
  </g></svg>`;
}
function breath(st){
 if(st.drill==='seal')return breathSeal(st);
 if(typeof obstructionGame==='function')return obstructionGame(st);
 const m=BreathTrainer.cough(st.embedded,st.variant),s=m.state;
 const prompts={
  partial:['Говорить і сильно кашляє','Хоче відкашлятися. Може говорити й дихати. Як допоможеш?','Заохотити кашляти'],
  full:['Замовк. Беззвучні спроби кашлю','Він ще при свідомості, але не може дихати. Поясни дії, підтримай груди й нахили його вперед.','Заспокоїти й нахилити вперед'],
  push:['Не дихає, ще при свідомості','Почни з ковзного поштовху основою долоні між лопатками. Оціни результат кожного поштовху.',''],
  check:['Перевір результат','Не поспішай із наступним поштовхом. Чи вийшов предмет? Чи він при свідомості?','Оцінити дихання й свідомість'],
  clear:['Предмет вийшов. Дихає','Він говорить і дихає. Припини поштовхи, оглянь його і виклич 103.','Оглянути й викликати 103'],
  collapse:['Втратив свідомість','Припини поштовхи. Не дай чоловіку впасти.','Горизонтально → 103 → СЛР'],
  done:[m.collapse?'Перехід до СЛР':'Прохідність відновлена',m.collapse?'Перемісти його горизонтально й виклич 103. Почни СЛР дорослому з 30 натискань.':'Виконуй вказівки диспетчера й наглядай за постраждалим.','']
 };
 const advice={
  partial:'Ефективний кашель допомагає видалити предмет. Заохочуй кашляти без поштовхів.',
  prepare:'Спершу заспокой чоловіка, поясни дії й нахили його вперед.',
  check:'Після кожного поштовху оціни ефект, щоб вчасно зупинитися.',
  back:'Почни серію до 5 ковзних поштовхів між лопатками.',
  abdomen:'Попередні 5 поштовхів по спині не допомогли. Зроби до 5 у живіт. Кулак над пупком, нижче грудини. Рух усередину й угору.',
  clear:'Дихання відновилось. Більше не роби поштовхів. Оглянь його й виклич 103.',
  collapse:'При втраті свідомості припини поштовхи. Поклади горизонтально, виклич 103 і розпочни СЛР.'
 };
 exerciseTop(st,'Обструкція · дорослий',`<div class="brCard"><div class="brBar"><strong id="brStatus" role="status"></strong><span id="brCount"></span></div>
 <div class="brPair"><button id="brBack">${breathBody(true,false)}<b>Між лопатками</b></button><button id="brAbdomen">${breathBody(false,false)}<b>У живіт</b></button></div>
 <button id="brAction"></button><div id="brLegend"></div></div>`);
 const el=id=>document.getElementById('br'+id),btn=el('Action');
 function draw(issue,action){
  const [status,tip,label]=prompts[s.phase];
  el('Status').textContent=status;
  el('Count').textContent=['push','check'].includes(s.phase)?s.n+' / 5':'';
  btn.hidden=!label||(st.embedded&&s.phase==='collapse');
  btn.textContent=label;
  el('Legend').textContent=s.phase==='push'&&s.total>=5&&s.total<10?'Стань позаду. Кулак над пупком, нижче грудини. Рух усередину й угору.':s.phase==='push'?'Зроби ковзний поштовх основою долоні між лопатками.':'';
  for(const id of ['Back','Abdomen']){
   const pad=el(id);pad.disabled=['check','done','collapse'].includes(s.phase);
   pad.classList.remove('brHit');
   if(s.phase==='check'&&action===id.toLowerCase()){void pad.offsetWidth;pad.classList.add('brHit')}
  }
  if(issue){drillError(st,action==='back'?'Поштовх по спині':'Абдомінальний поштовх',advice[issue],({partial:'Підтримати ефективний кашель',prepare:'Пояснити дії та нахилити вперед',back:'До 5 ковзних поштовхів по спині',abdomen:'До 5 абдомінальних поштовхів'})[issue]||advice[issue]);return}
  const note=s.phase==='push'&&s.total>0? (s.n===0?'П’ять безуспішних поштовхів. Поки чоловік при свідомості, чергуй серії до п’яти по спині й до п’яти в живіт.':'Предмет не вийшов. Продовжуй серію.'):tip;
  say(note,s.phase==='done'?'ok':'point');
  if(s.phase==='done'||(st.embedded&&s.phase==='collapse')){
   stepOkDone=true;
   nextButton(st.embedded?'Чоловік знепритомнів. Поштовхи припиняємо. Перейди до допомоги непритомному.':m.collapse?'У дорослого розпочни СЛР з 30 натискань. Перед вдихами оглядай рот. Видаляй лише чітко видимий предмет.':'Припиняй поштовхи щойно відновиться прохідність. Навіть після успіху потрібні огляд і виклик 103.');
  }
 }
 function run(action){if(stepOkDone)return;draw(m.input(action),action)}
 btn.onclick=()=>run(({partial:'encourage',full:'prepare',check:'check'})[s.phase]||'help');
 el('Back').onclick=()=>run('back');el('Abdomen').onclick=()=>run('abdomen');
 draw();
}
function breathSeal(st){
 exerciseTop(st,'Герметизація рани',`<div class="brCard"><div class="brBar"><strong id="brStatus"></strong><span>Дорослий</span></div>
 <div class="brSeal">${breathBody(false,true)}<div class="brMeter"><div id="brLevel"></div></div><span id="brPhase"></span></div>
 <button id="brAction">Попросити максимально видихнути</button>
 <div class="brPair brSwitch"><button id="brMode"></button><button id="brNext" hidden>Наступна фаза</button></div></div>`);
 const el=id=>document.getElementById('br'+id),btn=el('Action'),manualBtn=el('Mode'),next=el('Next');
 let manual=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,ready=false,raf=0,started=0,idx=0,now='in',gone=false;
 const phases=['Вдих','Видих','Максимальний видих'];
 function paint(t){
  const {amount,phase}=BreathTrainer.cycle(t);
  now=phase;
  el('Level').style.height=(amount*93+7)+'%';
  el('Body-front').style.transform='scale('+(1+.085*amount)+','+(1+.035*amount)+')';
  if(el('Phase').dataset.phase===phase)return;
  el('Phase').dataset.phase=phase;
  el('Phase').textContent=phases[phase==='in'?0:phase==='out'?1:2];
  el('Status').textContent=phase==='end'?'Видих завершено':'Спостерігай за диханням';
  btn.classList.toggle('brReady',phase==='end');
 }
 function loop(ts){
  if(gone||!ready||manual||stepOkDone)return;
  paint(Math.max(0,ts-started));raf=requestAnimationFrame(loop);
 }
 function start(){
  cancelAnimationFrame(raf);started=performance.now();idx=0;
  manualBtn.textContent=manual?'Автоматично':'Покроково';
  next.hidden=!manual||!ready;
  if(!ready)return;
  paint(0);if(!manual)raf=requestAnimationFrame(loop);
 }
 manualBtn.onclick=()=>{manual=!manual;start()};
 next.onclick=()=>{idx=(idx+1)%3;paint([0,1800,4500][idx])};
 btn.onclick=()=>{
  if(stepOkDone)return;
  if(!ready){
   ready=true;btn.textContent='Приклеїти наліпку';
   say('Стеж за рухом грудей. Приклади наліпку після максимально можливого видиху. Тривалість фаз у грі умовна.','point');start();return;
  }
  if(now!=='end'){
   drillError(st,now==='in'?'Наліпка на вдиху':'Видих ще триває','Спостерігай за грудною кліткою. Дай людині завершити максимально можливий видих.','Після максимально можливого видиху');return;
  }
  cancelAnimationFrame(raf);stepOkDone=true;btn.disabled=true;manualBtn.hidden=next.hidden=true;
  el('Patch').style.opacity=1;btn.textContent='Пов’язку накладено';el('Status').textContent='Оціни стан постраждалого';
  el('Phase').textContent='Контроль дихання';
  say('Стеж за станом. За різкого погіршення зніми оклюзійну пов’язку й повторно виклич 103.','ok');
  nextButton('Попроси максимально видихнути й наклади оклюзійну пов’язку. Оглянь на наявність інших ран грудної клітки. Закрий усі такі рани, постійно контролюй стан.');
 };
 const pause=()=>{if(document.hidden)cancelAnimationFrame(raf);else if(ready&&!manual&&!stepOkDone)start()};
 document.addEventListener('visibilitychange',pause);
 cleanup=()=>{gone=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',pause)};
 el('Status').textContent='Проникна рана';el('Phase').textContent='Наліпка готова';
 say('Місце безпечне, 103 викликали. Чоловік при свідомості, у зручному положенні. Поясни дію.','point');start();
}
