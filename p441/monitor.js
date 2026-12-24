'use strict';
/* Контроль дихання у стабільному боковому положенні. Притримай палець біля рота —
   відчуваєш кожен видих вібрацією й бачиш рух грудей. Оцінка до 10 секунд, потім рішення.
   Якщо дихає нормально — «через 3–5 хв» перевірка повторюється, і стан може змінитися. */
function monitorGame(st){
 const Lx=(DATA.max.drills&&DATA.max.drills.monitor)||{};const L=k=>g(pick(Lx[k]||['…']));
 const alarmLater=st.embedded?false:Math.random()<.6;   // чи погіршиться при повторній перевірці
 let alarm=!st.embedded&&Math.random()<.35,round=1,dead=false,raf=0,holding=false,held=0,last=performance.now(),nextBreath=0,breaths=0,phase='check';
 exerciseTop(st,'Контроль дихання · бокове положення',`<div class="mnC">
  <div class="mnTop"><span id="mnClock">⏱ 0 хв</span><span id="mnState">Без свідомості · травм немає</span></div>
  <div class="mnStage" id="mnStage"><svg id="mnSvg" viewBox="0 0 360 240" aria-label="Людина в стабільному боковому положенні">
   <defs><linearGradient id="mnSk" x1="0" x2="1"><stop offset="0" stop-color="#ecc3a2"/><stop offset="1" stop-color="#d29b7b"/></linearGradient></defs>
   <rect width="360" height="240" fill="#1d252d"/><rect y="176" width="360" height="64" fill="#151b21"/>
   <g id="mnBody"><path d="M110 176 Q110 120 160 112 L250 116 Q286 126 282 176Z" fill="#5f6f86" stroke="#2a1a12" stroke-width="2.5"/>
    <path id="mnChest" d="M160 116 Q205 104 248 118 Q262 140 250 160 Q205 150 165 158 Q150 140 160 116Z" fill="#6c7d95" opacity=".7"/>
    <path d="M250 150 L320 168 L322 178 L246 176Z" fill="#3d4e66" stroke="#2a1a12" stroke-width="2"/><path d="M262 132 L300 120 L330 150 L318 158 L294 140 L262 150Z" fill="#46587a" stroke="#2a1a12" stroke-width="2"/>
    <circle cx="96" cy="150" r="27" fill="url(#mnSk)" stroke="#2a1a12" stroke-width="2.5"/><path d="M72 140 Q80 120 102 122 Q118 126 122 140 Q108 132 92 134Z" fill="#3b2a1e"/>
    <path d="M82 148h8" stroke="#2a1a12" stroke-width="2.5" stroke-linecap="round"/><ellipse id="mnMouth" cx="80" cy="164" rx="3" ry="2.4" fill="#6a2a2a"/>
    <path d="M118 160 Q132 176 150 172" stroke="url(#mnSk)" stroke-width="13" fill="none" stroke-linecap="round"/></g>
   <g id="mnPuff" opacity="0"><path d="M66 166 q-12 -2 -18 4 M64 170 q-14 2 -20 10" stroke="#cfe3f5" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
   <circle id="mnSpot" cx="70" cy="166" r="22" fill="#ffd25e22" stroke="#ffd25e" stroke-width="2.5" stroke-dasharray="5 5"/>
   <circle id="mnRing" cx="70" cy="166" r="30" fill="none" stroke="#5fd39a" stroke-width="5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 70 166)"/>
   <text id="mnPop" x="200" y="40" text-anchor="middle" class="cpPop"></text>
   <text id="mnSec" x="70" y="214" text-anchor="middle" class="mnSec"></text>
  </svg></div>
  <p class="obTip" id="mnTip"></p><div class="obAct" id="mnAct"></div></div>`);
 const $n=id=>document.getElementById('mn'+id),svg=$n('Svg');
 cleanup=()=>{dead=true;cancelAnimationFrame(raf)};
 const tip=t=>$n('Tip').innerHTML=t;
 function pop(t,c){const p=$n('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function acts(list){const a=$n('Act');a.innerHTML='';list.forEach(([t,fn,c])=>{const b=document.createElement('button');b.className=list.length>1?'ghost':(c||'ghost');b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);pop('✗','#ff6b5a')}
 // дихання: нормальне — рівно, умовно ~14/хв у прискореному часі; агональне — рідкі хрипкі вдихи
 function frame(now){if(dead)return;const dt=(now-last)/1000;last=now;
  if(now>nextBreath&&phase!=='cpr'){nextBreath=now+(alarm?3200+Math.random()*1500:1800+Math.random()*300);breathe()}
  if(holding&&phase==='check'){held+=dt;const k=Math.min(1,held/6);$n('Ring').style.strokeDashoffset=100-k*100;$n('Sec').textContent=Math.round(k*10)+' с';if(k>=1){holding=false;assessed()}}
  raf=requestAnimationFrame(frame)}
 function breathe(){const c=$n('Chest');c.animate([{transform:'scale(1)'},{transform:alarm?'scale(1.03,1.06)':'scale(1.04,1.08)'},{transform:'scale(1)'}],{duration:alarm?700:1000,easing:'ease-in-out'});
  if(holding){breaths++;buzz(alarm?[45,30,20]:22);const pf=$n('Puff');pf.animate([{opacity:0},{opacity:alarm?.5:.9},{opacity:0}],{duration:800});if(alarm){pop('хрип…','#ff9b8c')}}}
 raf=requestAnimationFrame(frame);
 function check(){phase='check';held=0;breaths=0;$n('Ring').style.strokeDashoffset=100;$n('Spot').setAttribute('opacity',1);acts([]);
  tip(`<b>Перевір дихання${round>1?' ще раз':''}:</b> притисни палець біля рота й тримай — <b>відчуєш кожен видих</b>, дивись, як рухаються груди. До 10 секунд.`);
  Hint.show(svg,{g:'hold',a:[70,166],label:'Тримай палець біля рота'});say(round>1?L('recheck'):L('check'),'point');
  svg.onpointerdown=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());if(Math.hypot(q.x-70,q.y-166)<40){holding=true;svg.setPointerCapture(e.pointerId);buzz(6)}else say(L('where'),'point')};
  svg.onpointerup=svg.onpointercancel=()=>{if(holding&&held<6){holding=false;say(L('tooShort'),'point');held=0;$n('Ring').style.strokeDashoffset=100;$n('Sec').textContent=''}}}
 function assessed(){svg.onpointerdown=null;$n('Spot').setAttribute('opacity',0);$n('Sec').textContent='';buzz([20,40,20]);
  const f=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;tip(`За 10 секунд — <b>${breaths} ${alarm?f(breaths,'рідкий хрипкий вдих','рідкі хрипкі вдихи','рідких хрипких вдихів'):f(breaths,'рівний вдих','рівні вдихи','рівних вдихів')}</b>. Що це означає?`);say(L('decide'),'point');
  acts(shuf([['Дихає нормально — наглядати далі',()=>choose(false)],['Не дихає нормально — на спину, 103, СЛР',()=>choose(true)]]))}
 function choose(cpr){
  if(cpr!==alarm)return err(cpr?'СЛР при нормальному диханні':'Пропущене ненормальне дихання',alarm?L('missedAgonal'):L('falseCpr'),alarm?'Розпочати СЛР':'Постійний нагляд');
  if(!alarm){
   if(round===1&&alarmLater&&!st.embedded){say(L('wait'),'ok');acts([]);tip('<b>Нагляд.</b> Перевіряємо кожні 3–5 хвилин.');ff(()=>{alarm=true;round=2;check()});return}
   return done(L('okWatch'),'Постійно наглядай. Перевіряй дихання кожні 3–5 хвилин і негайно — за зміни стану.')}
  phase='cpr';done(L('okCpr'),'Поодинокі судомні вдихи — не нормальне дихання. Поверни на спину, повторно повідом 103 і негайно розпочни СЛР.')}
 function ff(cb){let m=0;const iv=setInterval(()=>{if(dead)return clearInterval(iv);m++;$n('Clock').textContent='⏱ '+m+' хв';beep(600,.03,'sine',.04);if(m>=4){clearInterval(iv);$n('State').textContent='Минуло 4 хв · повторна перевірка';cb()}},450)}
 function done(line,take){stepOkDone=true;acts([]);SND.ok();flash('ok');buzz([40,60,40]);say(line,'ok');nextButton(take)}
 check();
}
{const _st=station;station=function(st){return st.drill==='watch'?monitorGame(st):_st(st)}}
