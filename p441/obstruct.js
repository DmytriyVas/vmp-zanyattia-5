'use strict';
/* Обструкція дихальних шляхів у дорослого — жива сцена. Порядок № 3 наказу МОЗ № 441.
   Кисень падає в реальному часі. Нахил — перетягуванням. Поштовх по спині — різким
   ковзним свайпом між лопатками. Поштовх у живіт — кулак у правильну зону й ривок
   усередину-вгору. Після кожного поштовху видно, чи зрушив шматок. Макс коментує кожну дію. */
function obstructionGame(st){
 const collapseCase=st.embedded||st.variant==='collapse'||(!st.variant&&Math.random()<.3);
 const need=collapseCase?99:1.6+Math.random()*2.6;      // «опір» шматка: скільки якісних поштовхів умовно треба
 const S={phase:'partial',o2:97,push:0,series:0,kind:'back',lean:0,fist:null,bolus:0,total:0,t0:performance.now(),last:performance.now(),coughs:0,gone:false,caught:false,stopWarn:0};
 const record=cafeAttempt={back:0,abdomen:0,fell:false,caught:false};
 const Lx=(DATA.max.drills&&DATA.max.drills.obstr)||{};
 const L=k=>g(pick(Lx[k]||['…']));
 exerciseTop(st,'Чоловік сильно кашляє',`<div class="obC">
  <div class="obTop"><div class="obO2"><span id="obTime">Час у грі</span><div class="obBar"><i id="obO2b"></i></div><b id="obO2v" hidden></b></div><div class="obCnt" id="obCnt"></div></div>
  <div class="obStage" id="obStage">
   <svg id="obSvg" viewBox="0 0 360 300" aria-label="Чоловік подавився їжею">
    <defs><linearGradient id="obSkin" x1="0" x2="1"><stop offset="0" stop-color="#f1c6a6"/><stop offset="1" stop-color="#d9a283"/></linearGradient>
    <radialGradient id="obHit"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="175" cy="288" rx="90" ry="9" fill="#0005"/>
    <g id="obLegs"><rect x="150" y="186" width="20" height="100" rx="9" fill="#2b3346"/><rect x="172" y="186" width="20" height="100" rx="9" fill="#323b50"/><path d="M146 282h28v8h-30zM170 282h30v8h-30z" fill="#1a1a1a"/></g>
    <g id="obBody" style="transform-origin:170px 192px">
     <path d="M140 196 Q132 140 146 104 Q160 88 188 92 Q206 100 204 140 L200 196 Z" fill="#2b3346" stroke="#1b2130" stroke-width="2"/>
     <path d="M178 94 L190 128 L182 132 Z" fill="#f4f1ea"/><path d="M184 98 l4 20 -3 4 -3-4z" fill="#9b2c2c"/>
     <rect id="obZoneBack" x="138" y="104" width="28" height="40" rx="10" fill="#7fe3c4" opacity="0"/>
     <rect id="obZoneLow" x="134" y="150" width="26" height="40" rx="10" fill="#ff6b5a" opacity="0"/>
     <g id="obHead" style="transform-origin:186px 92px"><rect x="178" y="74" width="14" height="22" rx="6" fill="url(#obSkin)"/>
      <circle id="obFace" cx="188" cy="62" r="25" fill="url(#obSkin)" stroke="#a87458" stroke-width="1.5"/>
      <path d="M166 54 Q170 34 192 36 Q210 38 212 56 Q200 46 182 48 Z" fill="#3b2a1e"/>
      <circle cx="200" cy="58" r="2.6" fill="#2a1a12"/><path id="obBrow" d="M195 51l10-2" stroke="#2a1a12" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse id="obMouth" cx="208" cy="72" rx="3.5" ry="4" fill="#5a1a1a"/><path id="obLip" d="M203 70q5-4 9 0" stroke="#c96b6b" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
     <g id="obArm"><path d="M190 108 Q214 118 210 92" stroke="#2b3346" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="208" cy="90" r="8" fill="url(#obSkin)"/></g>
     <g id="obNavel"><circle cx="198" cy="170" r="2" fill="#1b2130" opacity=".0"/></g>
    </g>
    <circle id="obHandle" cx="146" cy="108" r="15" fill="#ff975e" stroke="#2a1a12" stroke-width="3" opacity="0"/>
    <g id="obPalm" opacity="0"><ellipse rx="17" ry="12" fill="#e9b996" stroke="#2a1a12" stroke-width="2.5"/><path d="M-12 -6q-6-10 2-12M-4-10q-2-10 6-10M5-10q2-9 9-6" stroke="#2a1a12" stroke-width="2.2" fill="#e9b996"/></g>
    <g id="obFist" opacity="0" style="cursor:grab"><circle r="15" fill="#e9b996" stroke="#2a1a12" stroke-width="3"/><path d="M-9-3h18M-9 4h18" stroke="#2a1a12" stroke-width="1.8"/></g>
    <g id="obTarget" opacity="0"><circle cx="0" cy="0" r="13" fill="none" stroke="#7fe3c4" stroke-width="3" stroke-dasharray="4 4"/></g>
    <circle id="obBoom" r="0" fill="url(#obHit)"/>
    <g id="obBolus" opacity="0"><ellipse rx="7" ry="5" fill="#d9a35a" stroke="#2a1a12" stroke-width="2"/></g>
    <g id="obAir" transform="translate(40 30)"><rect x="-26" y="-14" width="52" height="132" rx="14" fill="#0e1822" stroke="#3b4f60"/>
     <text y="2" text-anchor="middle" class="obAirT">ГОРЛО</text><path d="M0 14 V108" stroke="#d98a7a" stroke-width="16" stroke-linecap="round" opacity=".55"/><path d="M0 14 V108" stroke="#5b1f1f" stroke-width="7" stroke-linecap="round"/>
     <ellipse id="obPlug" cx="0" cy="92" rx="9" ry="7" fill="#d9a35a" stroke="#2a1a12" stroke-width="2"/></g>
    <text id="obPop" x="250" y="40" class="obPop"></text>
    <g id="obRoute" pointer-events="none" visibility="hidden">
     <path class="obShadow"/><path class="obDash"/><path class="obArrow"/>
     <circle class="obFrom" r="19"/><circle class="obEnd" r="7"/>
     <g class="obHand"><path d="M-5 23V4a5 5 0 0 1 10 0v10q5-4 8 0q6-3 8 2q8-2 8 6v10q0 11-9 12H8q-5 0-9-5l-12-13q-3-7 4-6Z" fill="#ffe1bd" stroke="#392416" stroke-width="2"/></g>
    </g>
   </svg>
  </div>
  <p class="obTip" id="obTip" aria-live="polite"></p>
  <div class="obAct" id="obAct"></div></div>`);
 const $o=id=>document.getElementById('ob'+id),svg=$o('Svg');
 let raf=0,dead=false,owner=null,cancelDrag=null,waiting=false;
 const wrap=svg.closest('.obC'),route=$o('Route');
 const setPhase=(key,title)=>{wrap.dataset.mode=key;$('#sheet .q').textContent=title;$('#sheet').scrollTop=0};
 function line(from,to){
  const [x,y]=from,[a,b]=to;
  const path='M'+x+' '+y+'L'+a+' '+b;
  for(const el of route.querySelectorAll('.obShadow,.obDash'))el.setAttribute('d',path);
  const angle=Math.atan2(b-y,a-x)*180/Math.PI;
  const arrow=route.querySelector('.obArrow');
  arrow.setAttribute('d','M-13 -10 L0 0 L-13 10');
  arrow.setAttribute('transform',`translate(${a} ${b}) rotate(${angle})`);
  route.querySelector('.obFrom').setAttribute('cx',x);route.querySelector('.obFrom').setAttribute('cy',y);
  route.querySelector('.obEnd').setAttribute('cx',a);route.querySelector('.obEnd').setAttribute('cy',b);
  route.setAttribute('visibility','visible');
  const hand=route.querySelector('.obHand');
  hand.style.transform='translate('+x+'px,'+y+'px)';
  hand.style.setProperty('--mxMove','translate('+a+'px,'+b+'px)');
 }
 function hideLine(){route.setAttribute('visibility','hidden')}
 function resetGesture(){
  owner=null;cancelDrag=null;S.sw=null;
  svg.onpointerdown=svg.onpointermove=svg.onpointerup=null;
  hideLine();wrap.classList.remove('dragging');
 }
 function bindDrag(down,move,up,cancel){
  cancelDrag=cancel;
  svg.onpointerdown=e=>{
   if(dead||waiting||owner!==null||!e.isPrimary||e.button!==0)return;
   if(down(e)===false)return;
   owner=e.pointerId;svg.setPointerCapture(owner);wrap.classList.add('dragging');
  };
  svg.onpointermove=e=>{if(e.pointerId===owner)move(e)};
  svg.onpointerup=e=>{if(e.pointerId!==owner)return;owner=null;wrap.classList.remove('dragging');up(e)};
 }
 svg.onpointercancel=svg.onlostpointercapture=e=>{
  if(e.pointerId!==owner)return;
  owner=null;wrap.classList.remove('dragging');cancelDrag?.();
 };
 cleanup=()=>{dead=true;cancelAnimationFrame(raf);resetGesture();svg.onlostpointercapture=svg.onpointercancel=null};
 const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
 const VIS=.66;// нахил малюємо м'якше: тулуб не «ламається» горбом
 const rot=(x,y,deg)=>{const a=deg*VIS*Math.PI/180,cx=170,cy=192,dx=x-cx,dy=y-cy;return[cx+dx*Math.cos(a)-dy*Math.sin(a),cy+dx*Math.sin(a)+dy*Math.cos(a)]};
 function tip(t){$o('Tip').innerHTML=t}
 function acts(list){const a=$o('Act');a.innerHTML='';list.forEach(([t,fn,cls])=>{const b=document.createElement('button');b.className=list.length>1?'ghost':(cls||'ghost');b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
 function pop(t,c){const p=$o('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function count(){const c=$o('Cnt');if(S.phase!=='push'){c.innerHTML='';return}c.innerHTML=`<b>${S.kind==='back'?'По спині':'У живіт'}</b>${[1,2,3,4,5].map(i=>`<i class="${i<=S.series?'on':''}"></i>`).join('')}`}
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);pop('✗','#ff6b5a');const s=$o('Stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake')}
 // ---------- стан і анімація ----------
 function frame(now){if(dead)return;const dt=Math.min(.1,(now-S.last)/1000);S.last=now;
  const learning=session==='practice'&&(S.phase==='lean'||(S.phase==='push'&&S.series===0&&!waiting));
  if(wrap.classList.toggle('learning',learning)!==($o('Time').textContent==='Без таймера'))$o('Time').textContent=learning?'Без таймера':'Час у грі';
  if(!learning&&['full','push','lean'].includes(S.phase)){S.o2=Math.max(48,S.o2-dt*(collapseCase?1.7:S.phase==='full'?.8:.95))}
  if(S.phase==='clear'||S.phase==='done')S.o2=Math.min(97,S.o2+dt*4);
  const v=S.o2,limit=collapseCase?62:52;$o('O2b').style.width=(Math.max(0,v-limit)/(97-limit)*100)+'%';$o('O2b').style.background=v>88?'var(--ok)':v>72?'var(--gold)':'var(--bad)';$o('O2v').textContent=Math.round(v)+'%';
  // колір обличчя: від рожевого до синюшного
  const k=Math.max(0,Math.min(1,(92-v)/34));const c=`rgb(${Math.round(241-80*k)},${Math.round(198-70*k)},${Math.round(166+30*k)})`;$o('Face').setAttribute('fill',k>.05?c:'url(#obSkin)');$o('Lip').setAttribute('stroke',k>.3?'#6a6ab8':'#c96b6b');
  // кашель / паніка
  const body=$o('Body');const shake=S.phase==='partial'?Math.sin(now/70)*1.6:['full','lean','push'].includes(S.phase)?Math.sin(now/45)*(0.6+k*1.4):0;
  if(S.phase!=='collapse'&&S.phase!=='down')body.style.transform=`rotate(${(S.lean+shake)*VIS}deg)`;
  $o('Mouth').setAttribute('ry',S.phase==='partial'?4+Math.abs(Math.sin(now/120))*4:S.phase==='clear'?3+Math.abs(Math.sin(now/200))*3:5);
  // шматок у горлі
  $o('Plug').setAttribute('cy',92-Math.min(1,S.bolus)*70);$o('Plug').setAttribute('opacity',S.gone?0:1);
  if(['push','lean','full'].includes(S.phase)&&S.o2<=(collapseCase?62:52)&&!S.coll){S.coll=true;startCollapse()}
  raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 // ---------- фази ----------
 function partial(){
  S.phase='partial';setPhase('choose','Чоловік сильно кашляє');tip('Він почервонів. Говорити важко, але він дихає. <b>Що робитимеш?</b>');
  say(L('partial'),'point');
  acts(shuf([['Попрошу його кашляти далі',()=>{SND.tap();say(L('encourageOk'),'ok');tip('Чоловік кашляє дедалі слабше.');acts([]);setTimeout(()=>!dead&&full(),2600)}],
   ['Зроблю кілька поштовхів між лопатками',()=>err('Поштовхи при ефективному кашлі',L('partialBlow'),'Заохочувати кашель')],
   ['Запропоную випити води',()=>err('Вода при обструкції',L('partialWater'),'Лише заохочувати кашель')]]));
 }
 function full(){
  S.phase='full';setPhase('choose','Кашель припинився');wrap.classList.add('timed');beep(240,.3,'sawtooth',.06);buzz([200]);
  tip('Він хапається за горло. Не може говорити й дихати. Губи синіють. <b>Що робитимеш?</b>');
  say(L('full'),'point');
  acts(shuf([['Скажу, що допоможу, і нахилю його вперед',()=>{SND.tap();lean()},'cta'],
   ['Одразу почну робити поштовхи в живіт',()=>err('Пропуск поштовхів по спині',L('skipBack'),'Спершу до 5 поштовхів по спині')],
   ['Викличу 103 і чекатиму на бригаду',()=>err('Очікування при повній обструкції',L('wait'),'Негайно допомагати')]]));
 }
 function lean(){
  S.phase='lean';acts([]);
  setPhase('gesture','Нахили чоловіка вперед');
  tip('<b>Потягни коло вниз</b> уздовж стрілки. Коли воно стане зеленим, відпусти.');
  say(L('lean'),'point');
  const h=$o('Handle');h.setAttribute('opacity',1);h.classList.add('obPulse');
  function setLean(n){
   S.lean=n;
   const a=rot(146,108,n);
   h.setAttribute('cx',a[0]);h.setAttribute('cy',a[1]);h.setAttribute('fill',n>=30?'#64efae':'#ff975e');
   const end=rot(146,108,0);
   if(n>=30)hideLine();else line(a,[end[0]+38,end[1]+86]);
   $o('Cnt').innerHTML=n>=30?'<b>Відпусти</b>':'';
  }
  let drag=null;setLean(0);
  bindDrag(e=>{
   const p=pt(e),[hx,hy]=rot(146,108,S.lean);
   if(Math.hypot(p.x-hx,p.y-hy)>40){say('Торкнися кола на спині й потягни вниз.','point');return false}
   drag={p,l:S.lean};h.classList.remove('obPulse');
  },e=>update(pt(e)),e=>{
   update(pt(e));drag=null;
   if(S.lean<30){say(L('leanLow'),'point');setLean(0);return}
   if(S.lean>62)S.lean=52;
   h.setAttribute('opacity',0);SND.ok();say(L('leanOk'),'point');pushPhase('back')
  },()=>{drag=null;setLean(0)});
  function update(p){
   const next=Math.max(0,Math.min(70,drag.l+(p.y-drag.p.y)*.55+Math.max(0,p.x-drag.p.x)*.35));
   if(next>=30&&S.lean<30)buzz(20);
   setLean(next);
  }
 }
 function pushPhase(kind){
  resetGesture();waiting=false;S.phase='push';S.kind=kind;S.series=0;count();
  if(kind==='back'){
   setPhase('gesture','Поштовхи між лопатками');
   const a=rot(152,121,S.lean);
   line(a,[a[0]+20,a[1]+65]);
   tip('<b>Проведи пальцем від кола вниз</b> за стрілкою. Після кожного руху стеж, чи відновилося дихання.');
   $o('ZoneBack').setAttribute('opacity',.35);$o('ZoneLow').setAttribute('opacity',0);$o('Fist').setAttribute('opacity',0);$o('Target').setAttribute('opacity',0);
   swipeBack();
  }else{
   $o('ZoneBack').setAttribute('opacity',0);S.fist=null;
   setPhase('gesture','Поштовхи в живіт');
   tip('<b>Перетягни кулак</b> з правого нижнього кута на живіт чоловіка.');
   placeFist();
  }
 }
 function swipeBack(){
  let s0=null;
  bindDrag(e=>{s0={p:pt(e),t:performance.now()};buzz(6)},()=>{},e=>{
   const p=pt(e),dt=performance.now()-s0.t,dx=p.x-s0.p.x,dy=p.y-s0.p.y,d=Math.hypot(dx,dy);const start=s0.p;s0=null;
   // зона між лопатками (з урахуванням нахилу)
   const [bx,by]=rot(152,124,S.lean),[lx,ly]=rot(147,170,S.lean);
   const dB=Math.hypot(start.x-bx,start.y-by),dL=Math.hypot(start.x-lx,start.y-ly);
   palm(start,p);
   if(d<22){buzz(8);say(L('tap'),'bad');pop('↓','#ffd25e');return}
   if(dL<dB&&dL<40)return err('Поштовх по попереку',L('lowBack'),'Між лопатками');
   if(dB>48)return err('Повз лопатки',L('miss'),'Між лопатками, основою долоні');
   const speed=d/Math.max(60,dt);       // px за мс
   if(dy<-8)return err('Поштовх угору',L('up'),'Ковзний рух униз і вперед');
   if(dy<16||dy<Math.abs(dx)*.65){say('Рух убік не зараховано. Проведи від кола вниз.','point');return}
   const q=Math.max(.35,Math.min(1,speed/1.1));
   blow('back',q);
  },()=>{s0=null});
 }
 function placeFist(){
  const f=$o('Fist'),T=$o('Target');let drag=false;
  const [fx,fy]=[268,238];f.setAttribute('transform',`translate(${fx} ${fy})`);f.setAttribute('opacity',1);f.classList.add('obPulse');
  const [nx,ny]=rot(202,166,S.lean),[cx,cy]=rot(204,124,S.lean),[ux,uy]=rot(200,188,S.lean);
  const showTarget=()=>{if(!dead&&S.phase==='push'&&S.kind==='abdomen'&&!S.fist&&!waiting)line([fx,fy],[nx,ny])};
  const timer=setTimeout(showTarget,3000);
  function resetFist(){
   S.sw=null;drag=false;
   if(!S.fist){f.setAttribute('transform',`translate(${fx} ${fy})`);showTarget()}
  }
  bindDrag(e=>{
   const p=pt(e);
   if(S.fist){S.sw={p,t:performance.now()};return}
   if(Math.hypot(p.x-fx,p.y-fy)>36){showTarget();return false}
   drag=true;f.classList.remove('obPulse')
  },e=>{if(drag){const p=pt(e);f.setAttribute('transform',`translate(${p.x} ${p.y})`)}},e=>{
   const p=pt(e);
   if(drag){drag=false;
    const dN=Math.hypot(p.x-nx,p.y-ny),dC=Math.hypot(p.x-cx,p.y-cy),dU=Math.hypot(p.x-ux,p.y-uy);
    if(dC<dN&&dC<30){resetFist();return err('Кулак на грудині',L('fistChest'),'Над пупком, нижче грудини')}
    if(dU<dN&&dU<26){resetFist();return err('Кулак нижче пупка',L('fistLow'),'Над пупком, нижче грудини')}
    if(dN>36){resetFist();say(L('fistMiss'),'point');return}
    S.fist=[nx,ny];buzz([18,40,18]);f.setAttribute('transform',`translate(${nx} ${ny})`);T.setAttribute('transform',`translate(${nx} ${ny})`);T.setAttribute('opacity',1);
    clearTimeout(timer);line([nx,ny],[nx-6,ny-62]);SND.tap();say(L('fistOk'),'point');
    tip('<b>Проведи пальцем угору від кулака.</b> Після кожного руху перевіряй, чи чоловік дихає.');return}
   if(S.sw&&S.fist){const s0=S.sw;S.sw=null;const dx=p.x-s0.p.x,dy=p.y-s0.p.y,d=Math.hypot(dx,dy),dt=performance.now()-s0.t;
    if(Math.hypot(s0.p.x-S.fist[0],s0.p.y-S.fist[1])>58){say(L('fistAway'),'point');return}
    if(d<20){say(L('press'),'bad');pop('↑','#ffd25e');return}
    if(dy>14)return err('Поштовх униз',L('down'),'Усередину й угору');
    if(dy>-16||-dy<Math.abs(dx)*.65){say('Проведи пальцем угору від кулака.','point');return}
    const q=Math.max(.35,Math.min(1,(d/Math.max(60,dt))/1.0));
    thrust(q)}},resetFist);
 }
 function palm(a,b){const P=$o('Palm');P.setAttribute('opacity',1);const t0=performance.now();const an=n=>{const k=Math.min(1,(n-t0)/180);P.setAttribute('transform',`translate(${a.x+(b.x-a.x)*k} ${a.y+(b.y-a.y)*k}) rotate(-25)`);if(k<1)requestAnimationFrame(an);else setTimeout(()=>P.setAttribute('opacity',0),160)};requestAnimationFrame(an)}
 function boom(x,y){const B=$o('Boom');B.setAttribute('cx',x);B.setAttribute('cy',y);const t0=performance.now();const an=n=>{const k=Math.min(1,(n-t0)/260);B.setAttribute('r',8+30*k);B.setAttribute('opacity',1-k);if(k<1)requestAnimationFrame(an)};requestAnimationFrame(an)}
 function thrust(q){const f=$o('Fist');f.classList.remove('obJab');void f.getBoundingClientRect();f.classList.add('obJab');blow('abdomen',q)}
 function blow(kind,q){
  if(S.phase!=='push'||waiting||S.series>=5||S.kind!==kind)return;
  record[kind]++;S.series++;S.total++;count();if(S.series===5)say('П’ять. Перевіряємо, чи він дихає.','point');buzz(q>.7?[55]:q>.5?[38]:[20]);beep(140+q*80,.09,'square',.12);
  const [hx,hy]=kind==='back'?rot(152,124,S.lean):S.fist;boom(hx,hy);
  const body=$o('Body');body.classList.remove('obKick');void body.getBoundingClientRect();body.classList.add('obKick');
  S.bolus+=(collapseCase?.12:.18+.32*q)/need*1.6;
  const n=S.series;
  const label=kind==='back'?['Раз!','Два!','Три!','Чотири!','П’ять!'][n-1]:['Раз!','Два!','Три!','Чотири!','П’ять!'][n-1];
  pop(label,q>.7?'#5fd39a':'#ffd25e');
  if(S.bolus>=1&&!collapseCase){return expel()}
  // реакція Макса на якість
  const tone=q>.75?L('strong'):q>.5?L('ok'):L('weak');
  if(n<5){say(`${label} ${tone} ${S.bolus>.55?L('moving'):''}`,q>.5?'ok':'point');return}
  waiting=true;resetGesture();tip('<b>П’ять рухів.</b> Дихання не відновилося.');
  // серія з 5 не допомогла
  setTimeout(()=>{if(dead||S.phase!=='push')return;
   if(kind==='back'){say(L('switchBelly'),'point');pushPhase('abdomen')}else{say(L('switchBack'),'point');pushPhase('back')}},650);
 }
 function expel(){
  resetGesture();setPhase('choose','Чоловік знову дихає');wrap.classList.remove('timed');
  S.phase='clear';S.gone=true;acts([]);count();
  const B=$o('Bolus');B.setAttribute('opacity',1);const [mx,my]=rot(210,72,S.lean);const t0=performance.now();
  const an=n=>{const k=Math.min(1,(n-t0)/700);B.setAttribute('transform',`translate(${mx+90*k} ${my-60*k+120*k*k}) rotate(${k*540})`);if(k<1)requestAnimationFrame(an)};requestAnimationFrame(an);
  buzz([40,60,40,60,140]);beep(523,.1);setTimeout(()=>beep(659,.1),100);setTimeout(()=>beep(880,.18),200);
  S.lean=0;$o('ZoneBack').setAttribute('opacity',0);$o('Fist').setAttribute('opacity',0);$o('Target').setAttribute('opacity',0);
  pop('Вилетів!','#5fd39a');tip('<b>Шматок їжі вилетів.</b> Чоловік уже може говорити. Що далі?');
  say(L('out'),'ok');
  // Після відновлення дихання оцінюємо лише вибрану дію.
  acts(shuf([['Оглянути й викликати 103',()=>finishOk(L('afterOk')),'cta'],['Відпустити чоловіка на роботу',()=>err('Відпустити без огляду',L('letGo'),'Огляд і виклик 103')],['Ще пару поштовхів «для певності»',()=>err('Зайві поштовхи',L('stop'),'Зупинитися, оглянути, 103')]]));
 }
 function startCollapse(){
  record.fell=true;resetGesture();S.phase='collapse';count();
  setPhase('catch','Чоловік втрачає свідомість');wrap.classList.remove('timed');
  $o('Handle').classList.remove('obPulse');$o('Handle').setAttribute('opacity',0);
  $o('ZoneBack').setAttribute('opacity',0);$o('Fist').setAttribute('opacity',0);$o('Target').setAttribute('opacity',0);
  buzz([300,100,300]);tip('Ноги підкошуються. Він починає падати.');say(L('collapse'),'point');beep(200,.4,'sawtooth',.08);
  const body=$o('Body');let caught=false;const t0=performance.now();
  // жодного поштовху за весь час — обов'язкову дію не виконано, розділ не зараховується
  if(!S.total){drillError(st,'Жодного поштовху до втрати свідомості','Гра не зафіксувала жодного руху між лопатками. Спробуй ще раз від позначеного кола.','До 5 поштовхів між лопатками, потім до 5 у живіт');errs.at(-1).must=true}
  acts([['Підхопити й обережно покласти',()=>{caught=true;S.caught=true;record.caught=true;down(true)},'cta']]);
  reveal('#obAct button');
  const sag=n=>{if(dead||caught)return;const k=Math.min(1,(n-t0)/2600);body.style.transform=`rotate(${S.lean*VIS+k*18}deg) translateY(${k*22}px)`;if(k<1)requestAnimationFrame(sag);else{err('Не підхопив',L('fell'),'Підхопити й покласти горизонтально');down(false)}};requestAnimationFrame(sag);
 }
 function down(ok){
  S.phase='down';acts([]);setPhase('down','Чоловік знепритомнів');const body=$o('Body'),legs=$o('Legs');
  if(svg.dataset.art==='on'){const NS='http://www.w3.org/2000/svg',wr=document.createElementNS(NS,'g');legs.before(wr);wr.append(legs,body);
   wr.style.transformOrigin='196px 288px';wr.style.transition='transform 1s cubic-bezier(.5,0,.6,1)';body.style.transition='transform 1s ease-in-out';
   requestAnimationFrame(()=>requestAnimationFrame(()=>{body.style.transform='rotate(0deg)';wr.style.transform='translate(112px,-42px) rotate(-86deg) scale(.92)'}))}else{
  body.style.transition='transform .9s ease-in-out';legs.style.transition='transform .9s ease-in-out';
  body.style.transformOrigin='170px 286px';legs.style.transformOrigin='170px 286px';
  body.style.transform='rotate(-88deg) translate(-40px,0)';legs.style.transform='rotate(-88deg) translate(-40px,0)';}
  tip('Він лежить на спині й не реагує.');
  setTimeout(()=>{if(dead)return;
   if(st.embedded){finishOk(!ok?'Він упав. Тепер зосередься на тому, що робити далі.':S.total?L('downEmbedded'):'Вдалося підхопити чоловіка. Але до цього гра не зафіксувала жодного поштовху.',ok&&S.total>0);return}
   acts(shuf([['103 · 30 натискань · перед вдихами оглянути рот',()=>finishOk(L('cprOk')),'cta'],['Продовжити поштовхи в живіт лежачи',()=>err('Поштовхи непритомному',L('downThrust'),'Перейти до СЛР')],['Пальцями шукати шматок у горлі',()=>err('Пошук наосліп',L('blind'),'Видаляти лише видимий предмет')]]))},950);
 }
 function finishOk(line,good=true){if(stepOkDone||dead)return;stepOkDone=true;acts([]);resetGesture();
  wrap.classList.add('resolved');
  if(good&&!st.embedded){SND.ok();flash('ok')}say(line,good?(st.embedded?'point':'ok'):'bad');
  nextButton(st.embedded?'Припини поштовхи. На наступному кроці обери, як допомогти чоловікові без свідомості.':S.gone?'Припиняй поштовхи щойно відновиться прохідність. Навіть після успіху потрібні огляд і виклик 103.':'У дорослого розпочни СЛР з 30 натискань. Перед вдихами оглядай рот. Видаляй лише чітко видимий предмет.')}
 partial();
}
