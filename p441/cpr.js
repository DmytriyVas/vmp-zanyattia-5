'use strict';
/* СЛР — вид від першої особи: твої руки на грудях манекена. Кожне натискання — тап по руках:
   груди прогинаються, телефон б'є вібрацією, «тиск у серці» росте лише за рівного темпу 100–120/хв
   і падає під час пауз. Утримуєш палець довго — груди не розправляються, Макс помітить.
   Критерій зарахування той самий, що й раніше (Practice.cadence), щоб не ламати оцінювання. */
function cprGame(st){
 const N=st.rhythm,kid=N===15;
 const Lx=(DATA.max.drills&&DATA.max.drills.cpr)||{};const L=k=>g(pick(Lx[k]||['…']));
 let times=[],downAt=0,cpp=0,raf=0,dead=false,done=false,last=performance.now(),metro=0,lean=0,lastTalk=0;
 exerciseTop(st,`${N} натискань · ${kid?'дитина':'дорослий'}`,`<div class="cpC">
  <div class="cpTop"><div class="cpM"><span>Тиск у серці</span><div class="cpBar"><i id="cpP"></i><u></u></div></div><div class="cpN"><b id="cpN">0</b><small>/ ${N}</small></div></div>
  <div class="cpStage" id="cpStage">
   <svg id="cpSvg" viewBox="0 0 360 330" aria-label="Натискання на грудну клітку">
    <defs><radialGradient id="cpSk" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#f3d2b8"/><stop offset="1" stop-color="#c98f6e"/></radialGradient>
    <radialGradient id="cpGl"><stop offset="0" stop-color="#ff8a5c" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient></defs>
    <rect width="360" height="330" fill="#1c252e"/><path d="M0 250 Q180 230 360 250 V330 H0Z" fill="#141b22"/>
    <g id="cpBody">
     <path d="M70 330 Q60 170 110 120 Q180 92 250 120 Q300 170 290 330Z" fill="url(#cpSk)" stroke="#8b5a43" stroke-width="2"/>
     <path id="cpRibs" d="M118 170 Q180 150 242 170 M112 200 Q180 182 248 200 M110 232 Q180 214 250 232" stroke="#a8735a" stroke-width="2" fill="none" opacity=".45"/>
     <path d="M180 120 V300" stroke="#a8735a" stroke-width="3" opacity=".35"/>
     <ellipse cx="180" cy="${kid?96:84}" rx="${kid?40:50}" ry="${kid?30:34}" fill="url(#cpSk)" stroke="#8b5a43" stroke-width="2"/>
     <circle id="cpGlow" cx="180" cy="196" r="70" fill="url(#cpGl)" opacity="0"/>
    </g>
    <g id="cpHands" style="cursor:pointer">
     <circle cx="180" cy="196" r="58" fill="#0000"/>
     ${kid?`<path d="M150 214 q-6-40 30-44 q36 4 30 44 q-30 14-60 0z" fill="#e9b996" stroke="#2a1a12" stroke-width="3"/>
       <path d="M210 214 L262 300" stroke="#26384a" stroke-width="38" stroke-linecap="round"/>`:
      `<path d="M136 222 q-8-48 44-54 q52 6 44 54 q-44 18-88 0z" fill="#e9b996" stroke="#2a1a12" stroke-width="3"/>
       <path d="M146 200 q34-30 68 0 q-6 20-34 22 q-28-2-34-22z" fill="#f0c4a2" stroke="#2a1a12" stroke-width="2.5"/>
       <path d="M150 218 L96 312 M210 218 L264 312" stroke="#26384a" stroke-width="40" stroke-linecap="round"/>`}
    </g>
    <circle pointer-events="none" id="cpBeat" cx="180" cy="196" r="70" fill="none" stroke="#ffd25e" stroke-width="4" opacity="0"/><circle cx="180" cy="196" r="30" fill="none" stroke="#ffd25e66" stroke-width="2" stroke-dasharray="4 5" pointer-events="none" id="cpBeat0" opacity="0"/><text pointer-events="none" id="cpAcc" x="180" y="128" text-anchor="middle" class="cpPop"></text><path id="cpEcg" d="" stroke="#5fd39a" stroke-width="2.5" fill="none" opacity=".9"/>
    <text id="cpPop" x="180" y="60" text-anchor="middle" class="cpPop"></text>
   </svg>
  </div>
  <div class="cpRow"><span>Темп <b id="cpT">—</b>/хв</span><span id="cpQ" class="cpQ">Став долоні й тисни</span><button class="ghost cpMet" id="cpMet">Метроном</button></div>
  <div id="fb" aria-live="polite"></div></div>`);
 const $c=id=>document.getElementById('cp'+id),hands=$c('Hands'),body=$c('Body');
 const ecg=[];
 cleanup=()=>{dead=true;cancelAnimationFrame(raf);clearInterval(metro);document.removeEventListener('visibilitychange',vis)};
 const vis=()=>{if(document.hidden&&!done){times=[];$c('N').textContent=0;say(L('pause'),'point')}};document.addEventListener('visibilitychange',vis);
 function pop(t,c){const p=$c('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function bpmNow(){if(times.length<3)return 0;const a=times.slice(-5);return 60000/((a.at(-1)-a[0])/(a.length-1))}
 const BP=60000/110;let b0=0,combo=0;
 function acc(now){if(!b0){b0=now;return}const ph=((now-b0)%BP)/BP,e=(ph>.5?ph-1:ph)*BP,a=Math.abs(e);const A=$c('Acc');let t,c;
  if(a<75){t=++combo>=5?`Ідеально ×${combo}`:'Ідеально';c='#5fd39a'}else if(a<150){t='Добре';c='#ffd25e';combo=0}else{t=e<0?'Рано':'Пізно';c='#ff9b8c';combo=0}
  A.textContent=t;A.setAttribute('fill',c);A.classList.remove('go');void A.getBoundingClientRect();A.classList.add('go')}
 function frame(now){if(dead)return;const dt=(now-last)/1000;last=now;
  const gap=times.length?(now-times.at(-1))/1000:9;
  cpp=Math.max(0,cpp-dt*(gap>1.2?cpp/1.5:cpp/9));        // пауза — тиск у серці швидко падає
  $c('P').style.width=Math.min(100,cpp/42*100)+'%';$c('P').style.background=cpp>=18?'var(--ok)':cpp>9?'var(--gold)':'var(--bad)';
  $c('Glow').setAttribute('opacity',Math.min(.9,cpp/30));
  // розправлення грудей після натискання
  lean=Math.max(0,lean-dt*9);body.style.transform=`translateY(${lean*7}px) scaleY(${1-lean*.03})`;hands.style.transform=`translateY(${lean*12}px)`;
  // кардіограма-«шум» від натискань
  ecg.push(lean>.6?-26*lean:0);if(ecg.length>90)ecg.shift();
  $c('Ecg').setAttribute('d','M'+ecg.map((v,i)=>`${10+i*1.9} ${296+v}`).join(' L'));
  if(!done&&times.length&&gap>2.2&&now-lastTalk>4000){lastTalk=now;say(L('stopped'),'bad');pop('пауза!','#ff6b5a')}
  if(!done){if(!b0&&!times.length){const ph=(now%BP)/BP;$c('Beat').setAttribute('r',30+40*(1-ph));$c('Beat').setAttribute('opacity',.35+.4*ph);$c('Beat0').setAttribute('opacity',.8)}else{const ph=((now-(b0||now))%BP)/BP;$c('Beat').setAttribute('r',30+40*(1-ph));$c('Beat').setAttribute('opacity',(.35+.55*ph).toFixed(2));$c('Beat0').setAttribute('opacity',.8)}}else{$c('Beat').setAttribute('opacity',0);$c('Beat0').setAttribute('opacity',0)}
  raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 function press(e){if(done||document.hidden)return;if(e&&(e.button>0||e.isPrimary===false))return;
  const now=performance.now();if(times.length&&now-times.at(-1)<120)return;
  downAt=now;acc(now);times.push(now);lean=1;buzz(28);if(!metro)beep(150,.05,'triangle',.08);
  const n=times.length;$c('N').textContent=n;
  const b=bpmNow();
  // якість натискання -> тиск у серці
  const q=b?Math.max(0,1-Math.abs(b-110)/40):.4;cpp+=3.4*q*(1-cpp/42);
  if(b){$c('T').textContent=Math.round(b);const Q=$c('Q');Q.textContent=b<100?'Швидше':b>120?'Повільніше':'Так тримай';Q.className='cpQ '+(b<100||b>120?'bad':'ok')}
  if(n>=N-3&&n<N)pop(String(n));
  if(now-lastTalk>2600&&n>4&&n<N){lastTalk=now;say(b<100?L('slow'):b>120?L('fast'):cpp>18?L('good'):L('build'),b<100||b>120?'point':'ok')}
  if(n===N)finishSet()}
 function release(){if(!downAt)return;const held=performance.now()-downAt;downAt=0;if(held>420&&!done&&performance.now()-lastTalk>2000){lastTalk=performance.now();say(L('recoil'),'point');pop('відпусти!','#ffd25e');buzz([10,30,10])}}
 Hint.show($c('Svg'),{g:'tap',a:[180,196],label:'Тисни, коли кільце торкнеться долонь',wait:3500});hands.onpointerdown=e=>{e.preventDefault();hands.setPointerCapture?.(e.pointerId);press(e)};
 hands.onpointerup=hands.onpointercancel=release;
 $c('Stage').onpointerdown=e=>{if(!hands.contains(e.target)&&!done){say(L('offTarget'),'point');buzz([8,20,8])}};
 $c('Met').onclick=()=>{if(metro){clearInterval(metro);metro=0;$c('Met').textContent='Метроном';return}
  const tick=()=>{beep(880,.05,'sine',.1);$c('Met').classList.add('on');setTimeout(()=>$c('Met').classList.remove('on'),120)};tick();metro=setInterval(tick,60000/110);$c('Met').textContent='Вимкнути · 110/хв'};
 function finishSet(){done=true;clearInterval(metro);
  const {bpm,even,ok}=Practice.cadence(times);
  const summary=`Середній темп ${bpm.toFixed(0)}/хв · у межах 100–120 — ${Math.round(even*100)}% інтервалів · тиск у серці ${cpp>=18?'достатній':'низький'}.`;
  if(ok){stepOkDone=true;SND.ok();flash('ok');buzz([40,60,40]);pop(N+'!','#5fd39a');say(L('setOk')+(kid?' '+L('kidBreaths'):' '+L('adultBreaths')),'ok');nextButton(summary);return}
  const why=bpm<100?L('resSlow'):bpm>120?L('resFast'):L('resUneven');
  drillError(st,summary,why,'100–120 натискань за хвилину, рівномірно, з повним розправленням');
  $('#fb').innerHTML=`<div class="why bad">${esc(summary)}<small>Глибину (${kid?'⅓ грудної клітки':'5–6 см'}) і силу тренуй на манекені з інструктором — телефон міряє лише ритм.</small></div><button class="cta" id="rRe">Ще серія</button>`;
  $('#rRe').onclick=()=>cprGame(st);reveal('#rRe')}
 say(kid?L('introKid'):L('introAdult'),'point');
}
if(typeof rhythm==='function'){rhythm=cprGame}
