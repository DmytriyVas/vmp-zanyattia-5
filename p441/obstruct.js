'use strict';
/* Обструкція дихальних шляхів у дорослого — жива сцена. Порядок № 3 наказу МОЗ № 441.
   Кисень падає в реальному часі. Кадри з field/p441/obstr, керування поверх них. Нахил — перетягуванням. Поштовх по спині — різким
   ковзним свайпом між лопатками. Поштовх у живіт — кулак у правильну зону й ривок
   усередину-вгору. Після кожного поштовху видно, чи зрушив шматок. Макс коментує кожну дію. */
// Кадри автора: файл, центр кадрування в координатах 360 x 240 і наближення.
const OB_SHOTS={cough:['01-kashel',175,95,1.5],throat:['02-horlo',178,75,1.5],belly:['02-horlo',178,80,2.2],lean:['03-nakhyl',180,120,1],
 back:['04-udar',180,120,1],grip:['05-pozytsiia',180,120,1],thrust:['06-poshtovkh',180,120,1],out:['07-vyletilo',185,90,1.4],down:['08a-neprytomnyi',180,120,1]};
const obCrop=([,x,y,z])=>{const c=(v,w)=>Math.min(0,Math.max(w-w*z,w/2-v*z));return `translate(${c(x,360)} ${c(y,240)}) scale(${z})`};
// Точки на кадрах: лопатки й поперек на «back», живіт на «belly», руки в замку на «grip».
const OB_AT={lean:[178,92],back:[172,82],backZone:[168,92],low:[262,92],chest:[186,106],belly:[186,144],pelvis:[186,190],start:[312,200],grip:[206,118],mouth:[188,75]};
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
   <svg id="obSvg" viewBox="0 0 360 240" aria-label="Чоловік подавився їжею">
    <defs><radialGradient id="obHit"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <g id="obBody">${Object.entries(OB_SHOTS).map(([k,v])=>`<image data-shot="${k}" href="../field/p441/obstr/${v[0]}.webp" width="360" height="240" transform="${obCrop(v)}" opacity="0"/>`).join('')}</g>
    <ellipse id="obZoneBack" cx="168" cy="92" rx="26" ry="20" fill="#7fe3c4" opacity="0"/>
    <circle id="obHandle" cx="146" cy="108" r="15" fill="#ff975e" stroke="#2a1a12" stroke-width="3" opacity="0"/>
    <g id="obFist" opacity="0" style="cursor:grab"><circle r="15" fill="#e9b996" stroke="#2a1a12" stroke-width="3"/><path d="M-9-3h18M-9 4h18" stroke="#2a1a12" stroke-width="1.8"/></g>
    <g id="obTarget" opacity="0"><circle cx="0" cy="0" r="13" fill="none" stroke="#7fe3c4" stroke-width="3" stroke-dasharray="4 4"/></g>
    <circle id="obBoom" r="0" fill="url(#obHit)"/>
    <g id="obBolus" opacity="0"><ellipse rx="7" ry="5" fill="#d9a35a" stroke="#2a1a12" stroke-width="2"/></g>
    <g id="obAir" transform="translate(27 20) scale(.72)"><rect x="-26" y="-14" width="52" height="132" rx="14" fill="#0e1822" stroke="#3b4f60"/>
     <text y="2" text-anchor="middle" class="obAirT">ГОРЛО</text><path d="M0 14 V108" stroke="#d98a7a" stroke-width="16" stroke-linecap="round" opacity=".55"/><path d="M0 14 V108" stroke="#5b1f1f" stroke-width="7" stroke-linecap="round"/>
     <ellipse id="obPlug" cx="0" cy="92" rx="9" ry="7" fill="#d9a35a" stroke="#2a1a12" stroke-width="2"/></g>
    <text id="obPop" x="346" y="40" text-anchor="end" class="obPop"></text>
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
 let shot='';
 function scene(k,ms=250){if(shot===k)return;shot=k;svg.querySelectorAll('[data-shot]').forEach(i=>{i.style.transition='opacity '+ms+'ms';i.setAttribute('opacity',i.dataset.shot===k?1:0);i.style.opacity=i.dataset.shot===k?1:0});wrap.dataset.shot=k}
 function tip(t){$o('Tip').innerHTML=t}
 function acts(list){const a=$o('Act');a.innerHTML='';list.forEach(([t,fn,cls])=>{const b=document.createElement('button');b.className=list.length>1?'ghost':(cls||'ghost');b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
 function pop(t,c){const p=$o('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function count(){const c=$o('Cnt');if(S.phase!=='push'){c.innerHTML='';return}c.innerHTML=`<b>${S.kind==='back'?'По спині':'У живіт'}</b>${[1,2,3,4,5].map(i=>`<i class="${i<=S.series?'on':''}"></i>`).join('')}`}
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);pop('✗','#ff6b5a');const s=$o('Stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake')}
 // ---------- стан і анімація ----------
 function frame(now){if(dead)return;const dt=Math.min(.1,(now-S.last)/1000);S.last=now;
  const learning=session==='practice'&&(S.phase==='lean'||(S.phase==='push'&&S.series===0&&!waiting));
  if(wrap.classList.toggle('learning',learning)!==($o('Time').textContent==='Без таймера'))$o('Time').textContent=learning?'Без таймера':'Час у грі';
  if(!learning&&['full','push','lean'].includes(S.phase)){S.o2=Math.max(48,S.o2-dt*(collapseCase?1.2:S.phase==='full'?.8:.95))}
  if(S.phase==='clear'||S.phase==='done')S.o2=Math.min(97,S.o2+dt*4);
  const v=S.o2,limit=collapseCase?62:52;$o('O2b').style.width=(Math.max(0,v-limit)/(97-limit)*100)+'%';$o('O2b').style.background=v>88?'var(--ok)':v>72?'var(--gold)':'var(--bad)';$o('O2v').textContent=Math.round(v)+'%';
  // кашель і паніка: кадр ледь рухається, 1.04 ховає краї
  const k=Math.max(0,Math.min(1,(92-v)/34)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const shake=calm?0:S.phase==='partial'?Math.max(0,Math.sin(now/110))*3*(Math.sin(now/900)>-.2?1:0):['full','lean','push'].includes(S.phase)?Math.sin(now/60)*(.3+k*.7):0;
  if(S.phase!=='collapse'&&S.phase!=='down')$o('Body').style.transform=`translate(${(-7.2+shake*.3).toFixed(2)}px,${(-4.8+shake).toFixed(2)}px) scale(1.04)`;
  // шматок у горлі
  $o('Plug').setAttribute('cy',92-Math.min(1,S.bolus)*70);$o('Plug').setAttribute('opacity',S.gone?0:1);
  if(['push','lean','full'].includes(S.phase)&&S.o2<=(collapseCase?62:52)&&!S.coll){S.coll=true;startCollapse()}
  raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 // ---------- фази ----------
 function partial(){
  S.phase='partial';scene('cough',0);setPhase('choose','Чоловік сильно кашляє');tip('Він почервонів. Говорити важко, але він дихає. <b>Що робитимеш?</b>');
  say(L('partial'),'point');
  acts(shuf([['Попрошу його кашляти далі',()=>{SND.tap();say(L('encourageOk'),'ok');setPhase('choose','Кашель слабшає');tip('Чоловік кашляє дедалі тихіше.');acts([]);setTimeout(()=>!dead&&full(),2600)}],
   ['Зроблю кілька поштовхів між лопатками',()=>err('Поштовхи при ефективному кашлі',L('partialBlow'),'Заохочувати кашель')],
   ['Запропоную випити води',()=>err('Вода при обструкції',L('partialWater'),'Лише заохочувати кашель')]]));
 }
 function full(){
  S.phase='full';scene('throat');setPhase('choose','Кашель припинився');wrap.classList.add('timed');beep(240,.3,'sawtooth',.06);buzz([200]);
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
  const leaned=svg.querySelector('[data-shot=lean]');leaned.style.transition='none';
  function setLean(n){
   S.lean=n;leaned.style.opacity=Math.min(1,n/30);
   const x=OB_AT.lean[0]+n*.55,y=OB_AT.lean[1]+n*1.5;
   h.setAttribute('cx',x);h.setAttribute('cy',y);h.setAttribute('fill',n>=30?'#64efae':'#ff975e');
   if(n>=30)hideLine();else line([x,y],[OB_AT.lean[0]+22,OB_AT.lean[1]+76]);
   $o('Cnt').innerHTML=n>=30?'<b>Відпусти</b>':'';
  }
  let drag=null;setLean(0);
  bindDrag(e=>{
   const p=pt(e),[hx,hy]=[+h.getAttribute('cx'),+h.getAttribute('cy')];
   if(Math.hypot(p.x-hx,p.y-hy)>40){say('Торкнися кола й потягни вниз.','point');return false}
   drag={p,l:S.lean};h.classList.remove('obPulse');
  },e=>update(pt(e)),e=>{
   update(pt(e));drag=null;
   if(S.lean<30){say(L('leanLow'),'point');setLean(0);return}
   if(S.lean>62)S.lean=52;
   h.setAttribute('opacity',0);SND.ok();say(L('leanOk'),'point');pushPhase('back')
  },()=>{drag=null;setLean(0)});
  function update(p){
   const next=Math.max(0,Math.min(70,drag.l+(p.y-drag.p.y)*.65));
   if(next>=30&&S.lean<30)buzz(20);
   setLean(next);
  }
 }
 function pushPhase(kind){
  resetGesture();waiting=false;S.phase='push';S.kind=kind;S.series=0;count();
  if(kind==='back'){
   setPhase('gesture','Поштовхи між лопатками');
   scene('back');line(OB_AT.back,[OB_AT.back[0]-20,OB_AT.back[1]+56]);
   tip('<b>Проведи пальцем від кола вниз</b> за стрілкою. Після кожного руху стеж, чи відновилося дихання.');
   $o('ZoneBack').setAttribute('opacity',.28);$o('Fist').setAttribute('opacity',0);$o('Target').setAttribute('opacity',0);
   swipeBack();
  }else{
   scene('belly');$o('ZoneBack').setAttribute('opacity',0);S.fist=null;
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
   const [bx,by]=OB_AT.backZone,[lx,ly]=OB_AT.low;
   const dB=Math.hypot(start.x-bx,start.y-by),dL=Math.hypot(start.x-lx,start.y-ly);
   if(d<22){buzz(8);say(L('tap'),'bad');pop('↓','#ffd25e');return}
   if(dL<dB&&dL<52)return err('Поштовх по попереку',L('lowBack'),'Між лопатками');
   if(dB>48)return err('Повз лопатки',L('miss'),'Між лопатками, основою долоні');
   const speed=d/Math.max(60,dt);       // px за мс
   if(dy<-8)return err('Поштовх угору',L('up'),'Ковзний рух униз і вперед');
   if(dy<16||dy<Math.abs(dx)*.65){say('Рух убік не зараховано. Проведи від кола вниз.','point');return}
   const q=Math.max(.35,Math.min(1,speed/.9));
   blow('back',q);
  },()=>{s0=null});
 }
 function placeFist(){
  const f=$o('Fist'),T=$o('Target');let drag=false;
  const [fx,fy]=OB_AT.start;f.setAttribute('transform',`translate(${fx} ${fy})`);f.setAttribute('opacity',1);f.classList.add('obPulse');
  const [nx,ny]=OB_AT.belly,[cx,cy]=OB_AT.chest,[ux,uy]=OB_AT.pelvis;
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
    if(dU<dN&&dU<30){resetFist();return err('Кулак нижче пупка',L('fistLow'),'Над пупком, нижче грудини')}
    if(dN>30){resetFist();say(L('fistMiss'),'point');return}
    S.fist=OB_AT.grip;buzz([18,40,18]);f.setAttribute('opacity',0);scene('grip');
    clearTimeout(timer);line(S.fist,[S.fist[0]-6,S.fist[1]-62]);SND.tap();say(L('fistOk'),'point');
    tip('<b>Проведи пальцем угору від кулака.</b> Після кожного руху перевіряй, чи чоловік дихає.');return}
   if(S.sw&&S.fist){const s0=S.sw;S.sw=null;const dx=p.x-s0.p.x,dy=p.y-s0.p.y,d=Math.hypot(dx,dy),dt=performance.now()-s0.t;
    if(Math.hypot(s0.p.x-S.fist[0],s0.p.y-S.fist[1])>58){say(L('fistAway'),'point');return}
    if(d<20){say(L('press'),'bad');pop('↑','#ffd25e');return}
    if(dy>14)return err('Поштовх униз',L('down'),'Усередину й угору');
    if(dy>-16||-dy<Math.abs(dx)*.65){say('Проведи пальцем угору від кулака.','point');return}
    const q=Math.max(.35,Math.min(1,(d/Math.max(60,dt))/.8));
    thrust(q)}},resetFist);
 }
 function boom(x,y){const B=$o('Boom');B.setAttribute('cx',x);B.setAttribute('cy',y);const t0=performance.now();const an=n=>{const k=Math.min(1,(n-t0)/260);B.setAttribute('r',8+30*k);B.setAttribute('opacity',1-k);if(k<1)requestAnimationFrame(an)};requestAnimationFrame(an)}
 function thrust(q){scene('thrust',60);setTimeout(()=>{if(!dead&&shot==='thrust')scene('grip',160)},260);blow('abdomen',q)}
 function blow(kind,q){
  if(S.phase!=='push'||waiting||S.series>=5||S.kind!==kind)return;
  record[kind]++;S.series++;S.total++;count();if(S.series===5)say('П’ять. Перевіряємо, чи він дихає.','point');buzz(q>.7?[55]:q>.5?[38]:[20]);beep(140+q*80,.09,'square',.12);
  const [hx,hy]=kind==='back'?OB_AT.backZone:S.fist;boom(hx,hy);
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
   if(kind==='back'){say(L('switchBelly'),'point');pushPhase('abdomen')}else if(collapseCase){S.coll=true;startCollapse()}else{say(L('switchBack'),'point');pushPhase('back')}},650);
 }
 function expel(){
  resetGesture();setPhase('choose','Чоловік знову дихає');wrap.classList.remove('timed');
  S.phase='clear';S.gone=true;scene('out');acts([]);count();
  const B=$o('Bolus');B.setAttribute('opacity',1);const [mx,my]=OB_AT.mouth;const t0=performance.now();
  const an=n=>{const k=Math.min(1,(n-t0)/700);B.setAttribute('transform',`translate(${mx+90*k} ${my-60*k+120*k*k}) rotate(${k*540})`);if(k<1)requestAnimationFrame(an)};requestAnimationFrame(an);
  buzz([40,60,40,60,140]);beep(523,.1);setTimeout(()=>beep(659,.1),100);setTimeout(()=>beep(880,.18),200);
  S.lean=0;$o('ZoneBack').setAttribute('opacity',0);$o('Fist').setAttribute('opacity',0);$o('Target').setAttribute('opacity',0);
  pop('Вилетів!','#5fd39a');tip('<b>Шматок їжі вилетів.</b> Чоловік уже може говорити. Що далі?');
  say(L('out'),'ok');
  // Після відновлення дихання оцінюємо лише вибрану дію.
  acts(shuf([['Оглянути й викликати 103',()=>finishOk(L(record.abdomen?'afterOk':'afterOkBack')),'cta'],['Відпустити чоловіка на роботу',()=>err('Відпустити без огляду',L(record.abdomen?'letGo':'letGoBack'),'Огляд і виклик 103')],['Ще пару поштовхів «для певності»',()=>err('Зайві поштовхи',L('stop'),'Зупинитися, оглянути, 103')]]));
 }
 function startCollapse(){
  record.fell=true;resetGesture();S.phase='collapse';scene('lean');count();
  setPhase('catch','Чоловік втрачає свідомість');wrap.classList.remove('timed');
  $o('Handle').classList.remove('obPulse');$o('Handle').setAttribute('opacity',0);
  $o('ZoneBack').setAttribute('opacity',0);$o('Fist').setAttribute('opacity',0);$o('Target').setAttribute('opacity',0);
  buzz([300,100,300]);tip('Ноги підкошуються. Він починає падати.');say(L('collapse'),'point');beep(200,.4,'sawtooth',.08);
  const body=$o('Body');let caught=false;const t0=performance.now();
  // жодного поштовху за весь час — обов'язкову дію не виконано, розділ не зараховується
  if(!S.total){drillError(st,'Жодного поштовху до втрати свідомості','Гра не зафіксувала жодного руху між лопатками. Спробуй ще раз від позначеного кола.','До 5 поштовхів між лопатками, потім до 5 у живіт');errs.at(-1).must=true}
  acts([['Підхопити й обережно покласти',()=>{caught=true;S.caught=true;record.caught=true;down(true)},'cta']]);
  reveal('#obAct button');
  const sag=n=>{if(dead||caught)return;const k=Math.min(1,(n-t0)/2600);body.style.transform=`translate(${-7.2-k*26}px,${-4.8+k*34}px) scale(${1.04+k*.14}) rotate(${k*7}deg)`;body.style.opacity=1-k*.35;if(k<1)requestAnimationFrame(sag);else{err('Не підхопив',L('fell'),'Підхопити й покласти горизонтально');down(false)}};requestAnimationFrame(sag);
 }
 function down(ok){
  S.phase='down';acts([]);setPhase('down','Чоловік знепритомнів');const body=$o('Body');
  scene('down',500);body.style.transition='transform .5s ease-out,opacity .5s';body.style.transform='translate(-7.2px,-4.8px) scale(1.04)';body.style.opacity=1;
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
