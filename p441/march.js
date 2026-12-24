'use strict';
/* MARCH — огляд пораненого руками. Поранений лежить перед тобою (вид згори).
   M: проведи пальцем по тілу, знайди кров і перевір турнікет. A: «Ви мене чуєте?» або підняти підборіддя.
   R: поклади палець на груди — подивись, чи дихає; знайди рану грудей і заклей.
   C: повторний огляд від голови до ніг — знайди пропущену рану й перев'яжи.
   H: накрий термоковдрою. Порушив порядок — Макс зупиняє. Вібрація на кожну знахідку. */
function marchGame(st){
 const Lx=(DATA.max.drills&&DATA.max.drills.march)||{};const L=k=>g(pick(Lx[k]||['…']));
 const unconscious=Math.random()<.5;
 const Z={head:[180,62],chest:[180,150],belly:[180,222],armL:[110,190],armR:[250,190],legL:[155,320],legR:[205,320]};
 const S={i:0,swept:new Set(),tq:false,breathT:0,woundC:false,sealed:false,minor:false,dressed:false,yMax:0,yMin:999,blanket:0};
 const LET='MARCH',NAMES=['Масивна кровотеча','Дихальні шляхи','Дихання й груди','Повторний огляд','Тепло'];
 exerciseTop(st,'Огляд MARCH · зона непрямої загрози',`<div class="mhC">
  <div class="mhLet" id="mhLet">${[...LET].map((c,i)=>`<b data-l="${i}" title="${NAMES[i]}">${c}</b>`).join('')}</div>
  <div class="mhStage" id="mhStage"><svg id="mhSvg" viewBox="0 0 360 430" aria-label="Поранений лежить на спині">
   <defs><linearGradient id="mhSk" x1="0" x2="1"><stop offset="0" stop-color="#e9bd9c"/><stop offset="1" stop-color="#cf9878"/></linearGradient>
    <pattern id="mhPix" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#5c6b45"/><rect width="5" height="5" fill="#4a5638"/><rect x="5" y="5" width="4" height="3" fill="#6f7d55"/></pattern></defs>
   <rect width="360" height="430" fill="#2a2620"/><path d="M0 0h360v430H0z" fill="#3a332a" opacity=".5"/>
   <g id="mhBody">
    <rect x="128" y="250" width="44" height="160" rx="18" fill="#3d5a80" stroke="#2a1a12" stroke-width="2"/>
    <rect x="188" y="250" width="44" height="160" rx="18" fill="#46648c" stroke="#2a1a12" stroke-width="2"/>
    <path d="M78 130 Q70 210 86 250 L104 246 Q96 200 112 140Z" fill="#5e6b78" stroke="#2a1a12" stroke-width="2"/>
    <path d="M282 130 Q290 210 274 250 L256 246 Q264 200 248 140Z" fill="#5e6b78" stroke="#2a1a12" stroke-width="2"/>
    <circle cx="92" cy="258" r="12" fill="url(#mhSk)" stroke="#2a1a12" stroke-width="2"/><circle cx="268" cy="258" r="12" fill="url(#mhSk)" stroke="#2a1a12" stroke-width="2"/>
    <g id="mhTorso"><path d="M112 110 Q180 92 248 110 L246 262 Q180 274 114 262Z" fill="#6f7f8f" stroke="#2a1a12" stroke-width="2.5"/></g>
    <rect x="160" y="88" width="40" height="26" rx="10" fill="url(#mhSk)"/>
    <g id="mhHead" style="transform-origin:180px 62px"><circle cx="180" cy="58" r="30" fill="url(#mhSk)" stroke="#2a1a12" stroke-width="2.5"/><path d="M152 48 Q156 26 180 26 Q204 26 208 48 Q194 38 180 40 Q166 38 152 48Z" fill="#3b2a1e"/>
     <path id="mhEyes" d="M168 58h8M184 58h8" stroke="#2a1a12" stroke-width="2.5" stroke-linecap="round"/><path id="mhMouth" d="M172 74 q8 4 16 0" stroke="#7a3a3a" stroke-width="2.5" fill="none"/></g>
    <!-- турнікет на лівому стегні -->
    <g id="mhTq"><rect x="124" y="268" width="52" height="14" rx="4" fill="#16191d" stroke="#8a9096" stroke-width="1.5"/><rect x="146" y="262" width="8" height="26" rx="2" fill="#3a3f45"/><text x="150" y="300" text-anchor="middle" class="mhT">T 21:49</text></g>
    <ellipse cx="150" cy="330" rx="12" ry="6" fill="#5a1010" opacity=".8"/>
    <!-- приховані знахідки -->
    <g id="mhWoundC" opacity="0"><ellipse cx="208" cy="146" rx="7" ry="5" fill="#6d1010"/><circle cx="214" cy="140" r="2" fill="#c96b6b"/><circle cx="203" cy="152" r="1.6" fill="#c96b6b"/></g>
    <g id="mhSeal" opacity="0"><rect x="190" y="128" width="36" height="36" rx="6" fill="#fff9e8e6" stroke="#ffe6ca"/><circle cx="208" cy="146" r="8" fill="#50626a"/></g>
    <g id="mhMinor" opacity="0"><path d="M270 196 l10 8" stroke="#8b1414" stroke-width="5" stroke-linecap="round"/><ellipse cx="276" cy="210" rx="5" ry="3" fill="#8b1414" opacity=".7"/></g>
    <g id="mhBand" opacity="0"><rect x="258" y="186" width="30" height="26" rx="5" fill="#f4f1ea" stroke="#c9c2b6" transform="rotate(-12 273 199)"/></g>
   </g>
   <g id="mhBlanket" opacity="0"><path id="mhBlP" d="" fill="#d6a933" stroke="#8a6a1a" stroke-width="2" opacity=".93"/></g>
   <circle id="mhFinger" r="0" fill="#ffd25e55" stroke="#ffd25e" stroke-width="2"/>
   <text id="mhPop" x="180" y="30" text-anchor="middle" class="cpPop"></text>
  </svg>
  <div class="mhTools" id="mhTools"></div></div>
  <p class="obTip" id="mhTip"></p><div class="obAct" id="mhAct"></div></div>`);
 const $m=id=>document.getElementById('mh'+id),svg=$m('Svg');
 let dead=false,raf=0;cleanup=()=>{dead=true;cancelAnimationFrame(raf);svg.onpointerdown=svg.onpointermove=svg.onpointerup=null};
 const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
 const tip=t=>$m('Tip').innerHTML=t;
 function pop(t,c){const p=$m('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);pop('✗','#ff6b5a');const sg=$m('Stage');sg.classList.remove('shake');void sg.offsetWidth;sg.classList.add('shake')}
 function letter(){document.querySelectorAll('#mhLet b').forEach((b,i)=>{b.className=i<S.i?'lit':i===S.i?'cur':''})}
 function next(line){S.i++;letter();buzz([30,50,30]);SND.tap();pop(LET[S.i-1]+' ✓','#5fd39a');if(line)say(line,'ok');setTimeout(()=>{if(!dead)[M,A,R,C,H,fin][S.i]()},500)}
 function tools(list){const t=$m('Tools');t.innerHTML=list.map(k=>`<div class="mhTool" data-t="${k}">${{seal:'<i class="tS"></i>Наліпка',band:'<i class="tB"></i>Бинт',blanket:'<i class="tK"></i>Термоковдра'}[k]}</div>`).join('');
  t.querySelectorAll('.mhTool').forEach(el=>dragTool(el))}
 // знаряддя перетягуються на тіло
 function dragTool(el){let d=null;
  el.onpointerdown=e=>{d={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);el.classList.add('lift');buzz(8)};
  el.onpointermove=e=>{if(!d)return;el.style.transform=`translate(${e.clientX-d.x}px,${e.clientY-d.y}px)`};
  el.onpointerup=e=>{if(!d)return;d=null;el.classList.remove('lift');el.style.transform='';const p=pt(e);useTool(el.dataset.t,p)}}
 function useTool(k,p){
  if(k==='blanket'){if(S.i<4)return err('Термоковдра раніше часу',L('earlyH'),'Спершу '+NAMES[S.i]);return}
  if(k==='seal'){if(S.i!==2||!S.woundC)return err('Наліпка без знайденої рани',S.i<2?L('earlyR'):L('findFirst'),'Спершу знайди рану грудей');
   if(Math.hypot(p.x-208,p.y-146)>34){say(L('missSeal'),'point');return}
   S.sealed=true;$m('Seal').setAttribute('opacity',1);buzz([30,40,30]);next(L('rOk'))}
  if(k==='band'){if(S.i!==3||!S.minor)return err('Перев’язка не за порядком',L('earlyC'),'Спершу '+NAMES[S.i]);
   if(Math.hypot(p.x-273,p.y-202)>34){say(L('missBand'),'point');return}
   $m('Band').setAttribute('opacity',1);buzz([30,40,30]);S.dressed=true;tip('<b>Рану перев’язано.</b> Повторний огляд завершено: інших кровотеч немає.');setTimeout(()=>{if(!dead)next(L('cOk'))},700)}}
 // огляд руками — загальна функція «сканування»
 let down=false;
 svg.onpointerdown=e=>{down=true;svg.setPointerCapture(e.pointerId);const p=pt(e);touch(p,true)};
 svg.onpointermove=e=>{if(!down)return;touch(pt(e),false)};
 svg.onpointerup=()=>{down=false;$m('Finger').setAttribute('r',0);S.breathT=0};
 let lastBz=0;
 function touch(p,first){const f=$m('Finger');f.setAttribute('cx',p.x);f.setAttribute('cy',p.y);f.setAttribute('r',16);
  const zone=Object.entries(Z).find(([k,[x,y]])=>Math.hypot(p.x-x,p.y-y)<(k==='belly'||k==='chest'?55:48));
  const now=performance.now();if(zone&&now-lastBz>120){lastBz=now;buzz(4)}
  handlers[S.i]&&handlers[S.i](p,first,zone&&zone[0])}
 const handlers=[];
 // ---------- M ----------
 function M(){letter();Hint.show(svg,{g:()=>S.swept.size<5?'swipe':'tap',path:()=>S.swept.size<5?[[110,190],[180,175],[250,190],[205,320],[155,320]]:null,a:()=>S.swept.size<5?[110,190]:[150,275],label:'Веди по тілу · торкнись турнікета'});tip('<b>M — масивна кровотеча.</b> Проведи пальцем по тілу: руки, тулуб, ноги. Шукай кров. Знайдеш турнікет — торкнись його й перевір.');say(L('m'),'point');
  handlers[0]=(p,first,zone)=>{
   if(zone)S.swept.add(zone);
   if(first&&Math.hypot(p.x-150,p.y-275)<26){S.tq=true;pop('турнікет тримає','#5fd39a');buzz([20,30,20]);say(L('tqOk'),'ok')}
   if(first&&zone==='head'&&!S.tq){err('Дихальні шляхи раніше кровотечі',L('earlyA'),'Спершу масивна кровотеча')}
   if(S.tq&&S.swept.size>=5){handlers[0]=null;next(L('mOk'))}}}
 // ---------- A ----------
 function A(){Hint.show(svg,{g:'tap',a:[180,62],label:'Торкнись голови'});tip('<b>A — дихальні шляхи.</b> Торкнись голови: «Ви мене чуєте?»');say(L('a'),'point');
  let asked=false,chin=null;
  handlers[1]=(p,first,zone)=>{
   if(first&&zone==='chest')return err('Дихання раніше дихальних шляхів',L('earlyR2'),'Спершу дихальні шляхи');
   if(!asked&&first&&zone==='head'){asked=true;
    if(!unconscious){$m('Mouth').setAttribute('d','M172 72 q8 -4 16 0');pop('«Ммм… чую…»','#fff4dc');say(L('aTalk'),'ok');handlers[1]=null;setTimeout(()=>!dead&&next(),900);return}
    Hint.show(svg,{g:'swipe',a:[180,88],b:[180,40],label:'Тягни підборіддя вгору'});pop('мовчить','#ff9b8c');say(L('aSilent'),'bad');tip('<b>Не відповідає.</b> Відкрий дихальні шляхи: <b>потягни підборіддя вгору</b> (від підборіддя до верху голови).');return}
   if(asked&&unconscious){if(first&&Math.hypot(p.x-180,p.y-86)<26)chin=p.y;
    if(chin!=null){const tilt=Math.max(0,Math.min(1,(chin-p.y)/40));$m('Head').style.transform=`rotate(${0}deg) translateY(${-tilt*4}px)`;$m('Head').style.transformOrigin='180px 90px';
     if(tilt>=1){chin=null;handlers[1]=null;$m('Head').style.transform='translateY(-4px)';pop('шляхи відкрито','#5fd39a');say(L('aTilt'),'ok');setTimeout(()=>!dead&&next(),700)}}}}}
 // ---------- R ----------
 function R(){Hint.show(svg,{g:'hold',a:[180,150],label:'Тримай палець на грудях'});tip('<b>R — дихання й груди.</b> Притримай палець на грудях: дивись, чи піднімаються.');say(L('r'),'point');
  let watched=false,t=0;
  const breathe=n=>{if(dead||S.i!==2)return;const k=(Math.sin(n/600)+1)/2;$m('Torso').style.transform=`scale(${1+k*.03})`;$m('Torso').style.transformOrigin='180px 190px';raf=requestAnimationFrame(breathe)};raf=requestAnimationFrame(breathe);
  handlers[2]=(p,first,zone)=>{
   if(!watched){if(zone==='chest'){t=t||performance.now();const k=Math.min(1,(performance.now()-t)/2200);pop(k<1?'дивлюсь…':'дихає часто','#fff4dc');if(k>=1){watched=true;buzz([20,40,20]);say(L('rBreath'),'point');
      Hint.show(svg,{g:'swipe',a:[140,128],b:[222,150],label:'Проведи по грудях — шукай рану'});tip('<b>Дихає часто й поверхнево.</b> Обмацай груди: <b>проведи пальцем по грудній клітці</b> — шукай рану.')}}else t=0;return}
   if(!S.woundC&&zone==='chest'&&Math.hypot(p.x-208,p.y-146)<26){S.woundC=true;$m('WoundC').setAttribute('opacity',1);buzz([60]);pop('рана!','#ff6b5a');say(L('rFound'),'bad');
    Hint.show(svg,{g:'drag',a:()=>document.querySelector('.mhTool[data-t="seal"]'),b:[208,146],label:'Тягни наліпку на рану'});tip('<b>Проникна рана грудей.</b> Перетягни <b>оклюзійну наліпку</b> на рану. (Видих уже в нього короткий — клей одразу.)');tools(['seal','band','blanket'])}}}
 // ---------- C ----------
 function C(){Hint.show(svg,{g:'swipe',path:[[180,50],[180,150],[272,200],[180,225],[155,335],[205,385]],a:[180,50],label:'Веди від голови до ніг'});tip('<b>C — повторний огляд.</b> Проведи пальцем <b>від голови до ніг</b>, нічого не пропускаючи — і ще раз глянь на турнікет.');say(L('c'),'point');
  S.yMin=999;S.yMax=0;S.swept=new Set();
  handlers[3]=(p,first,zone)=>{if(zone)S.swept.add(zone);S.yMin=Math.min(S.yMin,p.y);S.yMax=Math.max(S.yMax,p.y);
   if(!S.minor&&Math.hypot(p.x-275,p.y-203)<24){S.minor=true;$m('Minor').setAttribute('opacity',1);buzz([50]);pop('ще рана','#ff9b8c');say(L('cFound'),'point');Hint.show(svg,{g:'drag',a:()=>document.querySelector('.mhTool[data-t="band"]'),b:[275,203],label:'Тягни бинт на рану'});tip('<b>Пропущена рана на передпліччі</b> — кровить, але не масивно. Перетягни <b>бинт</b> на неї.')}
   if(!S.minor&&S.yMin<60&&S.yMax>380&&S.swept.size>=6){say(L('cHint'),'point')}}}
 // ---------- H ----------
 function H(){Hint.show(svg,{g:'drag',a:()=>document.querySelector('.mhTool[data-t="blanket"]'),b:[180,110],label:'Тягни ковдру вгору'});tip('<b>H — тепло.</b> Навіть улітку поранений швидко мерзне. <b>Потягни термоковдру знизу вгору</b> — від ніг до шиї.');say(L('h'),'point');
  tools(['blanket']);const el=document.querySelector('.mhTool[data-t="blanket"]');el.onpointerdown=null;
  let st0=null;
  el.onpointerdown=e=>{st0=pt(e);el.setPointerCapture(e.pointerId);el.classList.add('lift')};
  el.onpointermove=e=>{if(!st0)return;const p=pt(e);const k=Math.max(0,Math.min(1,(420-p.y)/320));S.blanket=k;$m('Blanket').setAttribute('opacity',1);$m('BlP').setAttribute('d',`M110 420 L250 420 L252 ${420-k*320} Q180 ${410-k*330} 108 ${420-k*320}Z`);if(Math.random()<.3)buzz(4)};
  el.onpointerup=()=>{st0=null;el.classList.remove('lift');if(S.blanket>.85){$m('BlP').setAttribute('d','M100 420 L260 420 L262 100 Q180 88 98 100Z');el.remove();next(L('hOk'))}else say(L('hMore'),'point')}}
 function fin(){tip('<b>Огляд завершено.</b> Андрій укритий, турнікет тримає, рана грудей закрита. Передай усе бригаді.');stepOkDone=true;handlers.length=0;SND.ok();flash('ok');say(L('done'),'ok');
  nextButton('MARCH допомагає запам’ятати пріоритети: кровотеча → дихальні шляхи → дихання й груди → повторний огляд → тепло. Передай бригаді час турнікета й зміни стану. Якщо загроза знову пряма — переоціни безпеку.')}
 letter();M();
}
{const _st=station;station=function(st){return st.drill==='march'?marchGame(st):_st(st)}}
