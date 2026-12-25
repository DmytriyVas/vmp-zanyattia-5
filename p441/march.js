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
 const S={i:0,swept:new Set(),tq:false,woundC:false,sealed:false,minor:false,dressed:false};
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
 let dead=false,raf=0;cleanup=()=>{dead=true;cancelAnimationFrame(raf);svg.onpointerdown=null};
 const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
 const tip=t=>$m('Tip').innerHTML=t;
 function pop(t,c){const p=$m('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);pop('✗','#ff6b5a');const sg=$m('Stage');sg.classList.remove('shake');void sg.offsetWidth;sg.classList.add('shake')}
 function letter(){document.querySelectorAll('#mhLet b').forEach((b,i)=>{b.className=i<S.i?'lit':i===S.i?'cur':''})}
 function next(line){S.i++;letter();buzz([30,50,30]);SND.tap();pop(LET[S.i-1]+' ✓','#5fd39a');if(line)say(line,'ok');setTimeout(()=>{if(!dead)[M,A,R,C,H,fin][S.i]()},500)}
 // ---- знаряддя: тап по картці → тап по тілу (без перетягування) ----
 let sel=null;
 function tools(list){const t=$m('Tools');sel=null;t.innerHTML=list.map(k=>`<button class="mhTool" data-t="${k}">${{seal:'<i class="tS"></i>Наліпка',band:'<i class="tB"></i>Бинт',blanket:'<i class="tK"></i>Термоковдра'}[k]}</button>`).join('');
  t.querySelectorAll('.mhTool').forEach(el=>el.onclick=()=>{sel=sel===el.dataset.t?null:el.dataset.t;t.querySelectorAll('.mhTool').forEach(b=>b.classList.toggle('sel',b.dataset.t===sel));buzz(8);SND.tap();if(sel)pop({seal:'наліпка в руці',band:'бинт у руці',blanket:'ковдра в руці'}[sel],'#ffd25e')})}
 const toolEl=k=>document.querySelector(`.mhTool[data-t="${k}"]`);
 function choose(list){acts(shuf(list))}
 function acts(list){const a=$m('Act');a.innerHTML='';list.forEach(([t,fn])=>{const b=document.createElement('button');b.className='ghost';b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
 const near=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<r;
 const zoneOf=p=>{const z=Object.entries(Z).find(([k,[x,y]])=>Math.hypot(p.x-x,p.y-y)<(k==='belly'||k==='chest'?55:46));return z&&z[0]};
 svg.onpointerdown=e=>{const p=pt(e);const f=$m('Finger');f.setAttribute('cx',p.x);f.setAttribute('cy',p.y);f.setAttribute('r',16);setTimeout(()=>f.setAttribute('r',0),250);buzz(6);tap[S.i]&&tap[S.i](p,zoneOf(p))};
 const tap=[];
 // ---------- M ----------
 function M(){letter();tools([]);tip('<b>M — масивна кровотеча.</b> Торкнись місця, де кров і турнікет.');say(L('m'),'point');
  Hint.show(svg,{g:'tap',a:[150,300],label:'Торкнись кровотечі'});
  tap[0]=(p,z)=>{
   if(z==='head')return err('Дихальні шляхи раніше кровотечі',L('earlyA'),'Спершу масивна кровотеча');
   if(near(p,150,300,48)){if(S.tq)return;S.tq=true;pop('турнікет тримає','#5fd39a');buzz([20,30,20]);say(L('tqOk'),'ok');Hint.clear();
    tip('<b>Турнікет тримає, час записано.</b> Що далі?');
    choose([['Шукаю інші масивні кровотечі — немає. Далі A',()=>{acts([]);next(L('mOk'))}],
     ['Послаблюю турнікет, щоб перевірити, чи ще кровить',()=>err('Послаблення турнікета','Турнікет не послаблюють і не знімають до передачі бригаді.','Залишити турнікет')],
     ['Знімаю турнікет — ми вже в укритті',()=>err('Зняття турнікета','Укриття не робить кровотечу безпечною. Турнікет лишається.','Залишити турнікет')]]);return}
   pop('тут крові немає','#cfe3f5')}}
 // ---------- A ----------
 function A(){tip('<b>A — дихальні шляхи.</b> Торкнись голови: «Ви мене чуєте?»');say(L('a'),'point');
  Hint.show(svg,{g:'tap',a:[180,62],label:'Торкнись голови'});
  tap[1]=(p,z)=>{if(z==='chest')return err('Дихання раніше дихальних шляхів',L('earlyR2'),'Спершу дихальні шляхи');if(z!=='head')return;
   tap[1]=null;Hint.clear();
   if(!unconscious){$m('Mouth').setAttribute('d','M172 72 q8 -4 16 0');pop('«Ммм… чую…»','#fff4dc');say(L('aTalk'),'ok');setTimeout(()=>!dead&&next(),900);return}
   pop('мовчить','#ff9b8c');say(L('aSilent'),'bad');tip('<b>Не відповідає.</b> Як відкриєш дихальні шляхи?');
   choose([['Закидаю голову й піднімаю підборіддя',()=>{acts([]);$m('Head').style.transformOrigin='180px 90px';$m('Head').style.transform='translateY(-4px)';pop('шляхи відкрито','#5fd39a');say(L('aTilt'),'ok');setTimeout(()=>!dead&&next(),700)}],
    ['Повертаю на живіт, щоб язик не западав',()=>err('Поворот на живіт','Так не оцінити дихання й не допомогти. Спершу відкрий дихальні шляхи.','Закинути голову, підняти підборіддя')],
    ['Даю ковток води, щоб прийшов до тями',()=>err('Вода непритомному','Непритомному нічого не дають у рот — захлинеться.','Відкрити дихальні шляхи')]])}}
 // ---------- R ----------
 function R(){tip('<b>R — дихання й груди.</b> Торкнись грудей — подивись, як дихає.');say(L('r'),'point');
  const breathe=n=>{if(dead||S.i!==2)return;const k=(Math.sin(n/350)+1)/2;$m('Torso').style.transform=`scale(${1+k*.03})`;$m('Torso').style.transformOrigin='180px 190px';raf=requestAnimationFrame(breathe)};raf=requestAnimationFrame(breathe);
  Hint.show(svg,{g:'tap',a:[180,150],label:'Торкнись грудей'});
  tap[2]=(p,z)=>{
   if(!S.woundC){if(z!=='chest')return;S.woundC=true;$m('WoundC').setAttribute('opacity',1);buzz([60]);pop('рана!','#ff6b5a');say(L('rFound'),'bad');
    tip('<b>Дихає часто, на грудях проникна рана.</b> Обери засіб і торкнись рани.');tools(['band','seal','blanket']);
    Hint.show(svg,{g:'tap',a:()=>sel==='seal'?[208,146]:toolEl('seal'),label:'Візьми засіб — торкнись рани'});return}
   if(!sel)return pop('спершу візьми засіб','#ffd25e');
   if(!near(p,208,146,36))return say(L('missSeal'),'point');
   if(sel==='band')return err('Бинт на рану грудей','Звичайний бинт пропускає повітря. Потрібна герметична (оклюзійна) пов’язка.','Оклюзійна наліпка');
   if(sel==='blanket')return err('Термоковдра раніше часу',L('earlyH'),'Спершу закрити рану грудей');
   S.sealed=true;$m('Seal').setAttribute('opacity',1);buzz([30,40,30]);Hint.clear();tools([]);next(L('rOk'))}}
 // ---------- C ----------
 function C(){tip('<b>C — повторний огляд.</b> Торкайся по черзі: голова, руки, тулуб, ноги. Шукай пропущене.');say(L('c'),'point');
  S.swept=new Set();
  Hint.show(svg,{g:'tap',a:()=>{const ord=[['head',[180,62]],['armL',[110,190]],['chest',[180,150]],['armR',[250,190]],['legL',[155,320]],['legR',[205,320]]];const n=ord.find(([k])=>!S.swept.has(k));return S.minor?null:(n?n[1]:[250,190])},label:'Торкайся частин тіла по черзі'});
  tap[3]=(p,z)=>{
   if(S.minor){if(!sel)return pop('візьми бинт','#ffd25e');if(!near(p,273,203,36))return say(L('missBand'),'point');if(sel!=='band')return err('Не той засіб','Невелика рана передпліччя — звичайна пов’язка.','Бинт');
    $m('Band').setAttribute('opacity',1);buzz([30,40,30]);S.dressed=true;Hint.clear();tools([]);tip('<b>Рану перев’язано.</b> Інших кровотеч немає.');tap[3]=null;setTimeout(()=>{if(!dead)next(L('cOk'))},700);return}
   if(z){if(!S.swept.has(z)){S.swept.add(z);pop({head:'голова ✓',chest:'груди ✓',belly:'живіт ✓',armL:'ліва рука ✓',armR:'права рука ✓',legL:'ліва нога ✓',legR:'права нога ✓'}[z],'#cfe3f5')}}
   if(z==='armR'||near(p,273,203,30)){S.minor=true;$m('Minor').setAttribute('opacity',1);buzz([50]);pop('ще рана','#ff9b8c');say(L('cFound'),'point');tip('<b>Пропущена рана на передпліччі</b> — кровить, але не масивно. Візьми бинт і торкнись рани.');tools(['seal','band']);
    Hint.show(svg,{g:'tap',a:()=>sel==='band'?[273,203]:toolEl('band'),label:'Візьми бинт — торкнись рани'})}
   else if(S.swept.size>=4)say(L('cHint'),'point')}}
 // ---------- H ----------
 function H(){tip('<b>H — тепло.</b> Навіть улітку поранений швидко мерзне. Візьми термоковдру й торкнись тіла.');say(L('h'),'point');tools(['blanket']);
  Hint.show(svg,{g:'tap',a:()=>sel==='blanket'?[180,250]:toolEl('blanket'),label:'Візьми ковдру — торкнись тіла'});
  tap[4]=(p,z)=>{if(sel!=='blanket')return pop('візьми ковдру','#ffd25e');if(!z)return;tap[4]=null;Hint.clear();tools([]);
   $m('Blanket').setAttribute('opacity',1);const t0=performance.now();const an=n=>{const k=Math.min(1,(n-t0)/700);$m('BlP').setAttribute('d',`M100 420 L260 420 L262 ${420-k*320} Q180 ${410-k*330} 98 ${420-k*320}Z`);if(k<1)requestAnimationFrame(an);else next(L('hOk'))};requestAnimationFrame(an)}}
 function fin(){tip('<b>Огляд завершено.</b> Андрій укритий, турнікет тримає, рана грудей закрита. Передай усе бригаді.');stepOkDone=true;tap.length=0;Hint.clear();SND.ok();flash('ok');say(L('done'),'ok');
  nextButton('MARCH допомагає запам’ятати пріоритети: кровотеча → дихальні шляхи → дихання й груди → повторний огляд → тепло. Передай бригаді час турнікета й зміни стану. Якщо загроза знову пряма — переоціни безпеку.')}
 letter();M();
}
{const _st=station;station=function(st){return st.drill==='march'?marchGame(st):_st(st)}}
