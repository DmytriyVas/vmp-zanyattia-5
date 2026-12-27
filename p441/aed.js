'use strict';
/*
 * Two-rescuer adult BLS. Semi-automatic AED with preconnected, interchangeable pads.
 * МОЗ № 441, перший Порядок, п. 4, підп. 5
 * https://moz.gov.ua/uploads/8/40955-dn_441_09032022_dod1.pdf
 * https://www.redcross.org/take-a-class/aed/using-an-aed/aed-steps
 * https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines
 * Coordinates and scan duration describe this training prop, not a real AED.
 */
const AedTrainer=(()=>{
 const zones=[{x:119,y:38,rx:29,ry:21},{x:268,y:107,rx:24,ry:31}];
 const within=(x,y,p)=>((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<=1;
 const locate=(x,y)=>zones.findIndex(z=>within(x,y,z));
 function create(variant){
  const shock=variant==='shock'||(variant!=='no-shock'&&Math.random()<.5);
  const s={phase:'off',pads:[null,null],selected:0};
  function input(action,x,y){
   const p=s.phase;
   if(p==='done')return;
   if(action==='power'&&p==='off')s.phase='pads';
   else if(action==='choose'&&p==='pads'&&s.pads[x]===null)s.selected=x;
   else if(action==='place'&&p==='pads'){
    const target=locate(x,y);
    if(target<0)return 'position';
    if(s.pads.includes(target))return 'overlap';
    s.pads[s.selected]=target;
    s.selected=s.pads.indexOf(null);
    if(s.selected<0)s.phase='clear';
   }else if(action==='clear'&&p==='clear')s.phase='scan';
   else if(action==='scanFinished'&&p==='scan')s.phase=shock?'inspect':'resume';
   else if(action==='inspect'&&p==='inspect')s.phase='armed';
   else if(action==='shock'&&p==='armed')s.phase='resume';
   else if(action==='touch'&&['scan','inspect','armed'].includes(p)){
    s.phase='clear';return 'contact';
   }else if(action==='touch'&&p==='resume'){
    if(!within(x,y,{x:172,y:76,rx:31,ry:28}))return 'sternum';
    s.phase='done';
   }
  }
  return {state:s,input,shock};
 }
 return {create,zones,locate};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AedTrainer;

// Фото Івана Петровича з розділу: ті самі груди, лише без електродів. Лівий бік людини праворуч на екрані.
function aedManikin(){
 return `<svg viewBox="0 0 336 200" role="img" aria-label="Чоловік лежить на спині, груди оголені. Його права сторона зліва на екрані.">
 <image href="../field/p441/slr/08-grudy.webp" width="336" height="200" preserveAspectRatio="xMidYMid slice"/>
 <g id="aedLeads" fill="none" stroke-linecap="round" stroke-width="3" stroke="#f4f6f8"><path id="aedLead0"/><path id="aedLead1"/></g>
 <g id="aedHands"><ellipse cx="170" cy="80" rx="27" ry="20" fill="#4a2417" opacity=".5" style="filter:blur(4px)"/><image href="../field/p441/slr/08-ruky.webp" width="1054" height="547" transform="translate(172 76) rotate(30) scale(.38) translate(-586 -87)"/></g>
 <g id="aedHints" fill="#76ebc83d" stroke="#76ebc8" stroke-width="2.5" stroke-dasharray="5 3"></g>
 <g id="aedGhost" visibility="hidden"><rect x="-24" y="-16" width="48" height="32" rx="7" fill="#fff" stroke="#9fb0bc" stroke-width="1.5"/><circle r="6" fill="#31536c"/></g>
 </svg>`;
}

function aed(st){
 const model=AedTrainer.create(st.variant),s=model.state;
 const docks=[{x:32,y:172},{x:304,y:172}],zones=AedTrainer.zones;
 const statuses={
  off:['Увімкни АЗД','103 уже викликали, напарник робить СЛР. Увімкни АЗД зеленою кнопкою.'],
  pads:['Приклей електроди','Груди сухі. Один електрод клей під праву ключицю, другий на лівий бік під пахвою.'],
  clear:['Усім відійти','Скажи всім відійти й прибери руки. Під час аналізу ніхто не торкається людини.'],
  scan:['Аналіз ритму…','Не торкайся його. Чекай, що скаже прилад.'],
  inspect:['Потрібен розряд','Прилад радить розряд. Подивися ще раз, чи ніхто не торкається чоловіка.'],
  armed:['Натисни розряд','Усі відійшли. Натисни помаранчеву кнопку з блискавкою.'],
  resume:[model.shock?'Розряд виконано':'Розряд не потрібен','Ознак життя немає. Одразу продовжуй СЛР: натисни посередині грудей.'],
  done:['СЛР триває','Ось так! Електроди не знімай і продовжуй СЛР. Прилад підкаже, коли зупинитися.']
 };
 const errors={
  position:['Електрод не на своєму місці','Один електрод клеять під правою ключицею, другий на лівому боці під пахвою, по середній пахвовій лінії. Права й ліва тут його, а не твоя. На справжньому АЗД дивися на малюнок на електродах.','Під правою ключицею і на лівому боці під пахвою'],
  overlap:['Обидва електроди в одному місці','Електроди не мають торкатися один одного. Другий клей на вільне місце.','Два різні місця, як на схемі АЗД'],
  contact:['Дотик під час аналізу або перед розрядом','Дотик заважає аналізу, а під час розряду це небезпечно. Прибери руки й скажи всім відійти.','Відійти й не торкатися, поки АЗД не дозволить'],
  sternum:['Натискання не посередині грудей','Натискай посередині грудей, на нижню половину грудини.','Продовжити натискання посередині грудної клітки']
 };
 exerciseTop(st,'АЗД · дорослий',`<div id="aedLab">
  <div id="aedScene">
   ${aedManikin()}
   <span class="aedSide aedRight">Його права</span><span class="aedSide aedLeft">Його ліва</span>
   <div id="aedContact">СЛР триває</div>
   ${[0,1].map(i=>`<button class="aedPad" id="aedPad${i}" aria-label="Взяти електрод ${i+1}"><span>${i+1}</span></button>`).join('')}
   <button id="aedResume" aria-label="Відновити натискання на грудну клітку" hidden></button>
  </div>
  <div id="aedDevice">
   <button id="aedPower" aria-label="Увімкнути АЗД"><svg viewBox="0 0 32 32"><path d="M10 6a12 12 0 1 0 12 0M16 3v12" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg></button>
   <div id="aedScreen" role="status"><small>АЗД · ТРЕНАЖЕР</small><b id="aedReadout"></b><i></i></div>
   <button id="aedShock" aria-label="Розряд"><svg viewBox="0 0 32 32"><path d="M18 1 4 19h10l-1 12 15-19H18Z" fill="currentColor"/></svg></button>
  </div>
  <div id="aedPrompt">
   <button id="aedCommand" hidden></button>
   <button id="aedMap" hidden>Показати схему електродів</button>
   <div id="aedKeyboard" hidden><button>Під правою ключицею</button><button>На лівому боці</button></div>
  </div>
 </div>`);
 const lab=document.getElementById('aedLab');
 const find=id=>lab.querySelector('#aed'+id);
 const pads=docks.map((_,i)=>find('Pad'+i));
 const scene=find('Scene'),map=find('Map'),command=find('Command'),resume=find('Resume'),keyboard=find('Keyboard');
 let timer,drag=null,hints=false,disposed=false;
 const setPos=(el,z)=>{el.style.left=z.x/336*100+'%';el.style.top=z.y/200*100+'%'};
 function guide(){
  find('Hints').innerHTML=hints?zones.map((z,i)=>s.pads.includes(i)?'':`<rect x="${z.x-(i?12:25)}" y="${z.y-(i?25:17)}" width="${i?24:50}" height="${i?50:34}" rx="6"/>`).join(''):'';
  map.textContent=hints?'Сховати схему':'Показати схему електродів';
  map.setAttribute('aria-pressed',String(hints));
 }
 function setPads(){
  pads.forEach((pad,i)=>{
   const at=s.pads[i],fixed=at!==null,z=fixed?zones[at]:docks[i];
   pad.disabled=s.phase!=='pads'||fixed;
   pad.classList.toggle('aedFixed',fixed);
   pad.classList.toggle('aedActive',s.phase==='pads'&&s.selected===i);
   pad.classList.toggle('aedFlank',at===1);
   pad.setAttribute('aria-pressed',String(s.selected===i&&s.phase==='pads'));
   pad.setAttribute('aria-label',fixed?'Електрод '+(i+1)+' наклеєно':'Взяти електрод '+(i+1));
   setPos(pad,z);
   const anchor=i===0?135:201;
   find('Lead'+i).setAttribute('d',`M${anchor} 200 C${anchor} ${z.y>150?186:150} ${z.x} ${Math.min(198,z.y+80)} ${z.x} ${z.y+10}`);
  });
  guide();
 }
 function render(reason){
  clearTimeout(timer);
  const p=s.phase;
  lab.dataset.phase=p;
  find('Power').disabled=p!=='off';
  find('Shock').disabled=p!=='armed';
  find('Readout').textContent=statuses[p][0];
  const contact=['off','pads','clear','done'].includes(p);
  find('Hands').style.opacity=contact?1:0;
  find('Contact').textContent=contact?(p==='clear'?'Руки на грудях':'СЛР триває'):p==='resume'?'Почни СЛР':'Руки прибрано';
  map.hidden=keyboard.hidden=p!=='pads';
  command.hidden=!['clear','inspect'].includes(p);
  command.textContent=p==='clear'?'«Усі відійдіть! Не торкайтеся!»':'Перевірено, усі відійшли';
  resume.hidden=p!=='resume';
  setPads();
  if(reason)drillError(st,...errors[reason]);
  else say(statuses[p][1],p==='done'?'ok':'point');
  if(p==='scan')timer=setTimeout(()=>run('scanFinished'),2300);
  if(p==='done'){
   stepOkDone=true;
   nextButton((model.shock?'Розряд зроблено, і ніхто не торкався чоловіка.':'Прилад не радить розряд. Це не означає, що кровообіг відновився.')+' Ознак життя немає, тому одразу продовжуй натискання. Справжній АЗД говорить голосом, виконуй його вказівки.');
  }
 }
 function run(action,x,y){
  if(disposed||s.phase==='done')return;
  const prev=s.phase;
  const problem=model.input(action,x,y);
  if(s.phase==='pads'&&problem)hints=true;
  if(prev!==s.phase||problem)render(problem);
  else setPads();
 }
 find('Power').onclick=()=>run('power');
 find('Shock').onclick=()=>run('shock');
 command.onclick=()=>run(s.phase==='clear'?'clear':'inspect');
 map.onclick=()=>{hints=!hints;guide()};
 resume.onclick=e=>{if(e.detail===0)run('touch',172,76)};
 Array.from(keyboard.children).forEach((b,i)=>b.onclick=()=>run('place',zones[i].x,zones[i].y));
 pads.forEach((el,i)=>el.onclick=e=>{if(e.detail===0)run('choose',i)});
 function point(e){
  const b=scene.getBoundingClientRect();
  return {x:(e.clientX-b.left)*336/b.width,y:(e.clientY-b.top)*200/b.height};
 }
 function cancel(){
  if(!drag)return;
  const id=drag.id;drag=null;
  if(scene.hasPointerCapture(id))scene.releasePointerCapture(id);
  find('Ghost').setAttribute('visibility','hidden');
  lab.classList.remove('aedDragging');
 }
 scene.onpointerdown=e=>{
  if(disposed||!e.isPrimary||e.button!==0||drag||['off','clear','done'].includes(s.phase))return;
  if(['scan','inspect','armed'].includes(s.phase)){run('touch');return}
  const at=point(e);
  const chosen=pads.findIndex((pad,i)=>s.pads[i]===null&&pad.contains(e.target));
  if(chosen>=0)run('choose',chosen);
  drag={id:e.pointerId,at,chosen,phase:s.phase,moved:false};
  scene.setPointerCapture(e.pointerId);
 };
 scene.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||drag.phase!=='pads')return;
  const q=point(e);
  if(!drag.moved&&Math.hypot(q.x-drag.at.x,q.y-drag.at.y)<5)return;
  drag.moved=true;
  lab.classList.add('aedDragging');
  find('Ghost').setAttribute('transform',`translate(${q.x} ${q.y})`);
  find('Ghost').setAttribute('visibility','visible');
 };
 scene.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {phase,moved,chosen}=drag,q=point(e);cancel();
  if(phase!==s.phase||q.x<0||q.x>336||q.y<0||q.y>200)return;
  if(phase==='pads'&&chosen>=0&&!moved)return;
  run(phase==='pads'?'place':'touch',q.x,q.y);
 };
 scene.onlostpointercapture=scene.onpointercancel=cancel;
 const pause=()=>{
  if(document.hidden){
   cancel();
   if(['scan','inspect','armed'].includes(s.phase)){
    s.phase='clear';render();
   }
  }
 };
 document.addEventListener('visibilitychange',pause);
 cleanup=()=>{disposed=true;clearTimeout(timer);cancel();document.removeEventListener('visibilitychange',pause)};
 render();
}
