'use strict';
/* Шина і опік — живі сцени. Пульс на стопі відчуваєш вібрацією під пальцем (до і після шини),
   шину кладеш так, щоб захопити суглоби вище й нижче травми, бинти затягуєш дотиками,
   перетягнув — пульс зникає. Опік: знімаєш прикраси, обираєш воду, тримаєш руку під струменем,
   а прискорений таймер іде лише поки рука у воді. */
const L2=(grp,k)=>g(pick(((DATA.max.drills||{})[grp]||{})[k]||['…']));
function scenePop(id,t,c){const p=document.getElementById(id);if(!p)return;p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
function actsInto(id,list){const a=document.getElementById(id);a.innerHTML='';list.forEach(([t,fn,c])=>{const b=document.createElement('button');b.className=list.length>1?'ghost':(c||'ghost');b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}

function splintGame(st){
 const L=k=>L2('splint',k);const tight=Math.random()<.5;
 let phase='pulse1',dead=false,iv=0,holding=false,beats=0,ties=new Set(),tooTight=false;
 exerciseTop(st,'Шина на гомілку · відкритий перелом',`<div class="mnC">
  <div class="mnTop"><span id="spStep">Пульс до шини</span><span>Пов’язка на рані · кров зупинено</span></div>
  <div class="mnStage" id="spStage"><svg id="spSvg" viewBox="0 0 360 230" aria-label="Нога з травмою">
   <defs><linearGradient id="spSk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efc6a5"/><stop offset="1" stop-color="#c98f6e"/></linearGradient></defs>
   <rect width="360" height="230" fill="#1d252d"/><rect y="168" width="360" height="62" fill="#151b21"/>
   <path d="M0 96 L120 92 Q138 88 150 96 L266 106 Q276 102 278 92 L281 66 Q284 54 296 56 Q306 60 304 72 L302 118 Q302 144 286 146 Q270 146 262 136 L150 132 Q136 140 120 134 L0 138Z" fill="url(#spSk)" stroke="#8b5a43" stroke-width="2"/><path d="M286 60 q3-3 6-1 M292 57 q3-2 6 0" stroke="#a8735a" stroke-width="1.5" fill="none"/>
   <text x="134" y="84" text-anchor="middle" class="tqLbl">коліно</text><text x="236" y="96" text-anchor="middle" class="tqLbl">гомілковостоп</text>
   <rect x="196" y="104" width="30" height="30" rx="5" fill="#f4f1ea" stroke="#c9c2b6"/><path d="M200 112 l22 14" stroke="#c96b6b" stroke-width="2" opacity=".6"/>
   <g id="spSplint" style="cursor:grab"><rect x="0" y="0" width="210" height="16" rx="7" fill="#ff8a3d" stroke="#2a1a12" stroke-width="2.5"/><path d="M10 8h190" stroke="#ffb27a" stroke-width="2" stroke-dasharray="6 6"/></g>
   <g id="spTies"></g>
   <circle id="spPulse" cx="289" cy="84" r="11" fill="#ff6b5a33" stroke="#ff6b5a" stroke-width="2.5"/>
   <circle id="spRing" cx="289" cy="84" r="19" fill="none" stroke="#5fd39a" stroke-width="4" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 289 84)"/>
   <text id="spPop" x="180" y="36" text-anchor="middle" class="cpPop"></text>
  </svg></div><p class="obTip" id="spTip"></p><div class="obAct" id="spAct"></div></div>`);
 const $s=id=>document.getElementById('sp'+id),svg=$s('Svg'),spl=$s('Splint');
 let sx=20,sy=196;spl.setAttribute('transform',`translate(${sx} ${sy})`);
 cleanup=()=>{dead=true;clearInterval(iv)};
 const tip=t=>$s('Tip').innerHTML=t,pop=(t,c)=>scenePop('spPop',t,c);
 function err(w,why,r){buzz([25,60,25,60,25]);drillError(st,w,why,r);pop('✗','#ff6b5a')}
 function pulse(after){phase=after?'pulse2':'pulse1';beats=0;$s('Step').textContent=after?'Пульс після шини':'Пульс до шини';$s('Ring').style.strokeDashoffset=100;
  Hint.show(svg,{g:'hold',a:[289,84],label:'Тримай палець на стопі'});tip(`<b>Знайди пульс на стопі:</b> притисни палець до червоної точки на тилі стопи (верхній бік стопи) й тримай — відчуєш удари.`);say(after?L('after'):L('before'),'point');
  svg.onpointerdown=e=>{const p=svgPt(svg,e);
   if(phase==='pulse1'&&p.y>sy-12&&p.y<sy+28&&p.x>sx&&p.x<sx+210)return err('Шина до перевірки пульсу',L('earlySplint'),'Спершу пульс на стопі');
   if(Math.hypot(p.x-289,p.y-84)<28){holding=true;svg.setPointerCapture(e.pointerId);
    const weak=after&&tooTight;clearInterval(iv);iv=setInterval(()=>{if(!holding)return;
     if(weak){beats++;$s('Ring').style.strokeDashoffset=100-Math.min(1,beats/5)*100;if(beats>=5){holding=false;clearInterval(iv);noPulse()}return}
     beats++;buzz(26);$s('Pulse').animate([{r:12},{r:17},{r:12}],{duration:300});$s('Ring').style.strokeDashoffset=100-Math.min(1,beats/4)*100;
     if(beats>=4){holding=false;clearInterval(iv);buzz([20,40,20]);pop('пульс є','#5fd39a');say(after?L('okAfter'):L('okBefore'),'ok');after?blanket():place()}},780)}};
  svg.onpointerup=()=>{if(holding&&beats<4){holding=false;clearInterval(iv);say(L('hold'),'point')}}}
 function place(){phase='place';$s('Step').textContent='Шина';
  Hint.show(svg,{g:'drag',a:()=>[sx+105,sy+8],b:[200,126],label:'Тягни шину або торкнись ноги'});tip('<b>Перетягни шину на ногу</b> так, щоб вона захопила <b>і коліно, і гомілковостоп</b> — суглоби вище й нижче травми.');say(L('place'),'point');
  let d=null;
  svg.onpointerdown=e=>{const p=svgPt(svg,e);if(p.x>sx-10&&p.x<sx+220&&p.y>sy-20&&p.y<sy+30){d={dx:p.x-sx,dy:p.y-sy};svg.setPointerCapture(e.pointerId)}
   else if(p.y>80&&p.y<160){sx=p.x-105;sy=118;spl.setAttribute('transform',`translate(${sx} ${sy}) rotate(2)`);d={dx:105,dy:0,tap:1};svg.onpointerup()}};
  svg.onpointermove=e=>{if(!d)return;const p=svgPt(svg,e);sx=p.x-d.dx;sy=p.y-d.dy;spl.setAttribute('transform',`translate(${sx} ${sy}) rotate(${sy<150?5:0})`)};
  svg.onpointerup=()=>{if(!d)return;d=null;
   if(sy>150||sy<60){return}
   const a=sx,b=sx+210;
   if(a>118){sx=20;sy=196;spl.setAttribute('transform',`translate(${sx} ${sy})`);return err('Шина не захоплює коліно',L('noKnee'),'Від вище коліна до нижче гомілковостопу')}
   if(b<290){sx=20;sy=196;spl.setAttribute('transform',`translate(${sx} ${sy})`);return err('Шина не захоплює гомілковостоп',L('noAnkle'),'Від вище коліна до нижче гомілковостопу')}
   sy=118;spl.setAttribute('transform',`translate(${sx} ${sy}) rotate(2)`);buzz([20,30,20]);pop('на місці','#5fd39a');say(L('placed'),'ok');tie()}}
 function tie(){phase='tie';svg.onpointermove=null;$s('Step').textContent='Фіксація';
  const spots=[[sx+22],[ (sx+95+130)/2 ],[sx+170]];
  Hint.show(svg,{g:'tap',a:()=>{const x=[sx+22,168,255].find(x=>![...ties].some(t=>Math.abs(t-x)<26));return x?[x,122]:null},label:'Торкнись шини — 3 бинти'});tip('<b>Зафіксуй бинтом</b> у трьох місцях: торкнись шини біля коліна, посередині й біля стопи. <b>Не на рані.</b>');say(L('tie'),'point');
  const draw=()=>{$s('Ties').innerHTML=[...ties].map(x=>`<rect x="${x-7}" y="100" width="14" height="44" rx="4" fill="#f4f1ea" stroke="#9a9286"/>`).join('')};
  svg.onpointerdown=e=>{const p=svgPt(svg,e);if(p.y<90||p.y>150)return;
   if(p.x>192&&p.x<230)return err('Бинт на рану',L('onWound'),'Фіксувати вище й нижче рани');
   const x=Math.round(p.x);if(x<sx||x>sx+210)return;if([...ties].some(t=>Math.abs(t-x)<26))return;ties.add(x);draw();buzz(18);beep(400,.04,'square',.05);
   if(ties.size===3){svg.onpointerdown=null;tooTight=tight;pop('зафіксовано','#7fb3e6');setTimeout(()=>!dead&&pulse(true),600)}};
  svg.onpointerup=null}
 function noPulse(){buzz([200]);pop('пульсу немає!','#ff6b5a');say(L('noPulse'),'bad');
  tip('<b>Після фіксації пульс на стопі не відчувається.</b> Стопа блідне. Що робиш?');
  actsInto('spAct',shuf([['Послабити бинти й перевірити знову',()=>{tooTight=false;actsInto('spAct',[]);say(L('loosen'),'ok');pulse(true)},'cta'],['Так і лишити — бригада розбереться',()=>err('Пропущене порушення кровообігу',L('ignore'),'Послабити фіксацію')],['Затягнути ще сильніше',()=>err('Посилення стискання',L('tighter'),'Послабити фіксацію')]]))}
 function blanket(){phase='h';svg.onpointerdown=null;$s('Step').textContent='Тепло і нагляд';
  tip('<b>Пульс є.</b> Людина тремтить. Що далі?');
  actsInto('spAct',shuf([['Укрити термопокривалом і наглядати',()=>{stepOkDone=true;actsInto('spAct',[]);SND.ok();flash('ok');buzz([40,60,40]);say(L('done'),'ok');nextButton('Контролюй дистальний пульс до та після іммобілізації. Укрий, постійно наглядай, за погіршення повторно виклич 103. Техніку відпрацюй з інструктором.')},'cta'],['Дати гарячого чаю',()=>err('Пиття',L('tea'),'Укрити й наглядати')],['Допомогти встати й пройтись',()=>err('Навантаження на кінцівку',L('walk'),'Не навантажувати, укрити')]]))}
 pulse(false);
}

function coolGame(st){
 const L=k=>L2('cool',k);
 const area=st.embedded?4:pick([4,9,15,20,25,32]);const big=area>20;
 let phase='jewel',dead=false,raf=0,mins=0,inWater=false,water=null,removed=new Set(),last=performance.now(),talk=0;
 exerciseTop(st,'Опік окропом · дорослий',`<div class="mnC">
  <div class="mnTop"><span>Площа опіку: <b id="clArea">${area}%</b></span><span id="clTimer">⏱ 00:00</span></div>
  <div class="mnStage" id="clStage"><svg id="clSvg" viewBox="0 0 360 250" aria-label="Обпечена рука і кран">
   <defs><linearGradient id="clSk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efc6a5"/><stop offset="1" stop-color="#c98f6e"/></linearGradient></defs>
   <rect width="360" height="250" fill="#1d252d"/><rect x="0" y="196" width="360" height="54" fill="#d8dee4"/><rect x="60" y="196" width="230" height="20" rx="6" fill="#9aa7b2"/>
   <g id="clTap"><rect x="150" y="16" width="16" height="40" fill="#b8c2cc"/><path d="M150 50 h46 q10 0 10 10 v8 h-12 v-6 h-44z" fill="#cfd8e0" stroke="#5a6672" stroke-width="2"/><circle cx="158" cy="14" r="10" fill="#7fb3e6" stroke="#2a1a12" stroke-width="2"/></g>
   <rect id="clStream" x="192" y="68" width="8" height="128" fill="#9fd3f5" opacity="0" rx="4"/>
   <g id="clArm" style="cursor:grab"><path d="M-160 -16 L0 -14 Q16 -16 22 -6 L44 -6 Q54 -2 50 6 L22 8 Q14 16 0 14 L-160 18Z" fill="url(#clSk)" stroke="#8b5a43" stroke-width="2"/>
    <ellipse id="clBurn" cx="-40" cy="0" rx="38" ry="12" fill="#e0584a" opacity=".75"/><ellipse cx="-30" cy="-4" rx="8" ry="4" fill="#fff4f0" opacity=".7"/>
    <g id="clRing" data-j="ring"><rect x="30" y="-10" width="6" height="18" rx="2" fill="#e8c04a" stroke="#8a6a1a" stroke-width="1.5"/></g>
    <g id="clWatch" data-j="watch"><rect x="-6" y="-19" width="14" height="38" rx="3" fill="#2b3036" stroke="#8a9096" stroke-width="1.5"/><circle cx="1" cy="0" r="6" fill="#cfd8e0"/></g>
    <rect id="clGauze" x="-82" y="-15" width="76" height="30" rx="5" fill="#fbfaf6" stroke="#d8d2c6" opacity="0" pointer-events="none"/></g>
   <text id="clPop" x="180" y="40" text-anchor="middle" class="cpPop"></text>
  </svg></div><p class="obTip" id="clTip"></p><div class="obAct" id="clAct"></div></div>`);
 const $c=id=>document.getElementById('cl'+id),svg=$c('Svg'),arm=$c('Arm');
 let ax=210,ay=166;const setArm=()=>arm.setAttribute('transform',`translate(${ax} ${ay})`);setArm();
 cleanup=()=>{dead=true;cancelAnimationFrame(raf)};
 const tip=t=>$c('Tip').innerHTML=t,pop=(t,c)=>scenePop('clPop',t,c);
 function err(w,why,r){buzz([25,60,25,60,25]);drillError(st,w,why,r);pop('✗','#ff6b5a')}
 function frame(now){if(dead)return;const dt=(now-last)/1000;last=now;
  const burnX=ax-40;inWater=water==='room'&&phase==='flush'&&Math.abs(burnX-196)<40&&ay<190&&ay>100;
  if(inWater){mins+=dt*2.4;if(Math.random()<.25)buzz(4)}
  const m=Math.floor(mins),s=Math.floor((mins-m)*60);$c('Timer').textContent=`⏱ ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;$c('Timer').style.color=mins>=20?'#5fd39a':inWater?'#9fd3f5':'';
  $c('Burn').setAttribute('opacity',Math.max(.35,.75-mins/60));
  if(phase==='flush'&&now-talk>3500){talk=now;if(!inWater)say(mins>0?L('outOfWater'):L('putIn'),'point');else if(mins<20)say(mins<8?L('keep'):L('halfway'),'ok')}
  if(phase==='flush'&&mins>=20&&!coolDone){coolDone=true;buzz([40,60,40]);pop('20 хв ✓','#5fd39a');say(L('twenty'),'ok');actsInto('clAct',[['Досить — накрити сухою пов’язкою',dress,'cta']])}
  raf=requestAnimationFrame(frame)}
 let coolDone=false;raf=requestAnimationFrame(frame);
 function start(){
  if(big){tip(`<b>Опік ${area}% тіла.</b> Окріп на спину й руку. Дію тепла припинено. Що робиш?`);say(L('big'),'point');
   actsInto('clAct',shuf([['Не охолоджувати водою — накрити ковдрою, берегти тепло',()=>{stepOkDone=true;actsInto('clAct',[]);SND.ok();flash('ok');say(L('bigOk'),'ok');nextButton('При опіку понад 20% у дорослого (10% у дитини) не охолоджують водою: прикривають стерильним матеріалом без тиску й укривають ковдрою.')},'cta'],['Душ 20 хвилин',()=>err('Промивання великого опіку',L('bigWater'),'Не охолоджувати, укрити')],['Обкласти льодом',()=>err('Лід на великий опік',L('ice'),'Не охолоджувати, укрити')]]));return}
  Hint.show(svg,{g:'tap',a:()=>[...svg.querySelectorAll('[data-j]')].find(e=>!removed.has(e.dataset.j))||null,label:'Торкнись — зняти прикраси'});tip(`<b>Опік ${area}% — невеликий.</b> Дію тепла припинено. На обпеченій руці <b>кільце й годинник</b> — торкнись кожного, щоб зняти, поки не почався набряк.`);say(L('jewel'),'point');
  svg.onpointerdown=e=>{const t=e.target.closest('[data-j]');if(!t)return;removed.add(t.dataset.j);t.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate(30px,-60px)',opacity:0}],{duration:450,fill:'forwards'});buzz(18);beep(700,.05,'sine',.06);
   if(removed.size===2){svg.onpointerdown=null;pop('прикраси знято','#5fd39a');say(L('jewelOk'),'ok');chooseWater()}};
  actsInto('clAct',[['Одразу під воду',()=>err('Прикраси на обпеченій руці',L('swelling'),'Спершу зняти прикраси')]])}
 function chooseWater(){tip('<b>Яку воду відкриваєш?</b>');
  actsInto('clAct',shuf([['Кімнатної температури',()=>{water='room';$c('Stream').setAttribute('opacity',.85);beep(300,.2,'sine',.04);flush()},'cta'],['Крижану, з льодом',()=>err('Крижана вода',L('ice'),'Вода кімнатної температури')],['Ледь теплу, щоб не боліло',()=>err('Тепла вода',L('warm'),'Вода кімнатної температури')]]))}
 function flush(){phase='flush';actsInto('clAct',[['Досить, вже не болить',()=>{if(mins<20)err('Охолодження менше 20 хв',L('short'),'Щонайменше 20 хв')}]]);
  Hint.show(svg,{g:'drag',a:()=>inWater?null:[ax-40,ay],b:()=>[196,ay],label:'Тягни руку під воду'});tip('<b>Підстав обпечене місце під струмінь</b> — перетягни руку. Таймер іде <b>тільки поки рука у воді</b>. Час прискорено.');say(L('putIn'),'point');
  let d=null;
  svg.onpointerdown=e=>{const p=svgPt(svg,e);if(Math.abs(p.y-ay)<40&&p.x<ax+60){d={dx:p.x-ax,dy:p.y-ay};svg.setPointerCapture(e.pointerId)}};
  svg.onpointermove=e=>{if(!d)return;const p=svgPt(svg,e);ax=Math.max(120,Math.min(330,p.x-d.dx));ay=Math.max(90,Math.min(185,p.y-d.dy));setArm()};
  svg.onpointerup=()=>{d=null}}
 function dress(){phase='dress';$c('Stream').setAttribute('opacity',0);svg.onpointerdown=svg.onpointermove=null;
  tip('<b>Охолоджено.</b> На шкірі пухир. Що далі?');
  actsInto('clAct',shuf([['Суха стерильна пов’язка без тиску',()=>{$c('Gauze').setAttribute('opacity',1);stepOkDone=true;actsInto('clAct',[]);SND.ok();flash('ok');buzz([40,60,40]);say(L('done'),'ok');nextButton('Опік до 20% у дорослого (до 10% у дитини): зняти прикраси, вода кімнатної температури щонайменше 20 хв, суха стерильна пов’язка без тиску. Пухирі не розкривати.')},'cta'],['Проколоти пухир, щоб не тиснув',()=>err('Розкриття пухиря',L('blister'),'Не розкривати пухирі')],['Змастити олією',()=>err('Жир на опік',L('oil'),'Суха стерильна пов’язка')]]))}
 start();
}
{const _st=station;station=function(st){return st.drill==='splint'?splintGame(st):st.drill==='cool'?coolGame(st):_st(st)}}
