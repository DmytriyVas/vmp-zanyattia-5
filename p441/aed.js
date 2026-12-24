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
 const zones=[{x:115,y:74,rx:26,ry:23},{x:218,y:130,rx:23,ry:27}];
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
    if(!within(x,y,{x:154,y:107,rx:31,ry:30}))return 'sternum';
    s.phase='done';
   }
  }
  return {state:s,input,shock};
 }
 return {create,zones,locate};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AedTrainer;

// Front view, patient's left arm abducted. The shaded flank shows the lateral pad site.
function aedManikin(){
 return `<svg viewBox="0 0 336 200" role="img" aria-label="Манекен дорослого обличчям догори. Його права сторона зліва на екрані.">
 <defs>
  <linearGradient id="aedShell" x1="0" y1="0" x2=".85" y2="1">
   <stop stop-color="#f2ddd0"/><stop offset=".32" stop-color="#d8b49a"/><stop offset=".73" stop-color="#bf8e72"/><stop offset="1" stop-color="#694237"/>
  </linearGradient>
  <radialGradient id="aedChest" cx=".43" cy=".32" r=".74">
   <stop stop-color="#f1d4bc"/><stop offset=".55" stop-color="#d7a788"/><stop offset=".88" stop-color="#a86e58"/><stop offset="1" stop-color="#6b493d"/>
  </radialGradient>
  <linearGradient id="aedGlove" x1=".25" y1="0" x2=".7" y2="1">
   <stop stop-color="#9dddf2"/><stop offset=".4" stop-color="#5b98c3"/><stop offset="1" stop-color="#245276"/>
  </linearGradient>
  <pattern id="aedGrid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#aecbe6" stroke-opacity=".09"/></pattern>
 </defs>
 <rect width="336" height="200" fill="url(#aedGrid)"/>
 <path d="M102 38Q67 35 63 65L52 210H82L94 100M200 42Q230 25 252 21L340 -5V22Q272 66 242 75L219 92" fill="url(#aedShell)" stroke="#805647"/>
 <path d="M92 45Q70 46 67 81L58 197M223 41L334 1" fill="none" stroke="#ffddbc" stroke-opacity=".36" stroke-width="5"/>
 <path d="M82 61Q78 75 82 89L90 114Q101 145 93 205H218Q207 179 226 127L229 81Q227 47 202 39L180 32L174 5H135L129 32L101 40Q85 44 82 61Z" fill="url(#aedChest)" stroke="#865e49"/>
 <path d="M222 62Q201 97 205 140L205 180L218 201Q209 179 226 127L229 81Z" fill="#6d443d" opacity=".35"/>
 <path d="M112 174Q136 164 153 154Q179 164 200 173M152 56L154 122M143 127Q153 131 164 127M211 75Q208 101 199 115Q177 123 161 112M90 76Q92 97 103 114Q126 123 146 112" fill="none" stroke="#734536" stroke-width="1.5" opacity=".32"/>
 <path d="M96 53C115 46 127 55 147 54Q154 64 162 54C179 54 192 42 212 49" fill="none" stroke="#865b49" stroke-width="3" stroke-linecap="round" opacity=".5"/>
 <path d="M96 50C115 43 127 52 147 51Q154 61 162 51C179 51 192 39 212 46" fill="none" stroke="#ffebd8" stroke-width="3" stroke-linecap="round" opacity=".8"/>
 <path d="M127 33 Q154 47 181 33" stroke="#834f3e" opacity=".7" fill="none"/>
 <path d="M104 128 Q95 127 95 111 L89 83 M206 122 Q212 119 214 103 L216 83 M144 133 Q154 139 164 133" fill="none" stroke="#ffe1bf" stroke-opacity=".32" stroke-width="2"/>
 <path d="M125 0 Q123 14 131 21 L145 36 H164 L181 16 L184 0" fill="#623831" opacity=".25"/>
 <path d="M124 -2Q124 15 138 26Q154 37 170 26Q185 15 184 -2" fill="url(#aedShell)" stroke="#865e49"/>
 <path d="M143 7Q154 4 165 7M148 11Q154 13 160 11" fill="none" stroke="#865e49" stroke-linecap="round"/>
 <path d="M89 87Q83 83 78 76M220 81Q225 74 238 70" fill="none" stroke="#735043" stroke-width="3" stroke-linecap="round"/>
 <path d="M101 184H209" stroke="#6b4132" stroke-opacity=".42"/>
 <g id="aedLeads" fill="none" stroke-linecap="round" stroke-width="3"><path id="aedLead0" stroke="#f9e8af"/><path id="aedLead1" stroke="#c0e2f8"/></g>
 <g id="aedHands" stroke="#17486b" stroke-width="1">
  <ellipse cx="156" cy="109" rx="27" ry="12" fill="#6a352b" opacity=".36" stroke="none"/>
  <path d="M127 104Q130 111 140 112L162 114Q179 115 186 106Q190 101 183 98L152 94L133 95Q124 95 127 104" fill="#245276"/>
  <path d="M121 108L139 98L150 88Q155 84 160 88L173 94Q181 93 181 99L179 108Q176 112 164 113L150 110L132 126Z" fill="url(#aedGlove)"/>
  <path d="M190 132L169 115L148 111Q140 110 138 104L133 94Q133 89 138 90Q135 84 141 84L156 88Q161 84 168 90L185 104L201 111Z" fill="url(#aedGlove)"/>
  <path d="M143 86L153 90M157 91L165 98M169 93L177 102M137 91L144 94M184 109L196 114" fill="none" stroke="#a2d5dc" stroke-width="2" stroke-linecap="round"/>
  <path d="M138 90L151 95M135 95L149 101M139 102L151 106M156 88L168 99M186 104L174 119" fill="none"/>
 </g>
 <g id="aedHints" fill="#76ebc829" stroke="#76ebc8" stroke-width="2.5" stroke-dasharray="5 3"></g>
 <g id="aedGhost" visibility="hidden"><rect x="-16" y="-23" width="32" height="46" rx="6" fill="#e6f7fa" stroke="#316082" stroke-width="2"/><rect x="-11" y="-18" width="22" height="36" rx="4" fill="#9dc1ca"/><circle r="3" fill="#254e67"/></g>
 </svg>`;
}

function aed(st){
 const model=AedTrainer.create(st.variant),s=model.state;
 const docks=[{x:33,y:88},{x:302,y:131}],zones=AedTrainer.zones;
 const statuses={
  off:['Увімкни АЗД','Дорослий без ознак життя. 103 викликали, напарник проводить СЛР. Натисни ⏻ на напівавтоматичному АЗД.'],
  pads:['Приклей електроди','Груди оголені й сухі. Перетягни електрод або торкнись місця. Один під праву ключицю, другий на лівий бік під пахвою.'],
  clear:['Потрібен аналіз','Скомандуй усім відійти. Прибери руки й переконайся, що ніхто не торкається людини.'],
  scan:['Аналіз ритму…','Не торкайся манекена. Дочекайся команди АЗД.'],
  inspect:['Потрібен розряд','Оглянь манекен. Перед розрядом ще раз переконайся, що ніхто не торкається постраждалого.'],
  armed:['Натисни ⚡','Усі відійшли. Натисни кнопку розряду на приладі.'],
  resume:[model.shock?'Розряд виконано':'Розряд не потрібен','Ознак життя немає. Негайно віднови СЛР. Натисни посередині грудної клітки.'],
  done:['СЛР триває','Ось так! Залиш електроди на місці й продовжуй СЛР за вказівками приладу.']
 };
 const errors={
  position:['Електрод поза робочою ділянкою','Орієнтуйся за тілом постраждалого. Верхній електрод під його правою ключицею. Другий на лівому боці по середній пахвовій лінії.','Під правою ключицею і на лівому боці під пахвою'],
  overlap:['Обидва електроди на одній ділянці','Електроди не мають торкатися один одного. Приклей другий у вільній зоні.','Два окремі електроди за схемою АЗД'],
  contact:['Дотик під час аналізу або підготовки розряду','Контакт заважає аналізу й небезпечний під час розряду. Прибери руки, відведи інших і виконуй команди АЗД.','Відійти й не торкатися до дозволу АЗД'],
  sternum:['Натискання поза центром грудей','Для поновлення СЛР натисни посередині грудної клітки на нижню половину грудини.','Поновити натискання в центрі грудної клітки']
 };
 exerciseTop(st,'АЗД · дорослий',`<div id="aedLab">
  <div id="aedScene">
   ${aedManikin()}
   <span class="aedSide aedRight">Права</span><span class="aedSide aedLeft">Ліва</span>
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
  find('Hints').innerHTML=hints?zones.map((z,i)=>s.pads.includes(i)?'':`<rect x="${z.x-18}" y="${z.y-22}" width="36" height="44" rx="6"/>`).join(''):'';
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
   find('Lead'+i).setAttribute('d',`M${anchor} 200 C${anchor} 162 ${z.x} ${z.y+80} ${z.x} ${z.y+10}`);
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
  command.textContent=p==='clear'?'«Усі відійшли! Не торкатися!»':'Перевірено · усі відійшли';
  resume.hidden=p!=='resume';
  setPads();
  if(reason)drillError(st,...errors[reason]);
  else say(statuses[p][1],p==='done'?'ok':'point');
  if(p==='scan')timer=setTimeout(()=>run('scanFinished'),2300);
  if(p==='done'){
   stepOkDone=true;
   nextButton((model.shock?'Розряд виконано без контакту.':'АЗД не рекомендував розряд. Це не означає, що кровообіг відновився.')+' За відсутності ознак життя негайно віднови СЛР, починаючи з натискань. На реальному АЗД дотримуйся його схеми й голосових команд.');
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
 resume.onclick=e=>{if(e.detail===0)run('touch',154,107)};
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
