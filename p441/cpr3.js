'use strict';
/* СЛР — руки рятувальника на грудях (кадри Blender, глибина 0–6,5 см через пів сантиметра).
   Спершу постав руки на правильне місце. Далі палець = твоя вага: веди вниз — груди прогинаються,
   повертай угору — розправляються. Рахується глибина, повне розправлення й темп 100–120. */
function cprReal(st){
 const N=st.rhythm,kid=N===15,set=kid?'kid':'cpr',LO=kid?4:5,HI=kid?5:6,HARD=6.5,LEAD=3,MID=(Practice.PRESS.from+Practice.PRESS.to)/2;
 const Lx=(DATA.max.drills&&DATA.max.drills.cpr)||{};const L=k=>g(pick(Lx[k]||['…']));
 let raf=0,dead=false,metro=0,vis=null,popT=0,beatT=0,detach=()=>{};
 exerciseTop(st,`${N} натискань · ${kid?'дитина':'дорослий'}`,`<div class="rl pumpLab" data-mode="place"><div class="rlStage" id="c3Stage"><div class="rlLoad">Готую сцену…</div>
  <div class="rlHud"><span id="c3N">0 / ${N}</span><span id="c3T">Темп</span></div><div class="slideHint" aria-hidden="true"><i></i><b></b></div>
  <div class="c3G" id="c3G"><u></u><i></i><b></b><em>0</em><em class="z">${LO}–${HI} см</em></div></div>
  <div id="c3Feedback"><span id="c3Chip" role="status"></span><b id="c3Depth">0 см</b></div>
  <div class="rlTask" id="c3Task"></div><div class="c3Q" id="c3Q"></div><div class="rlAct" id="c3Act"></div><div id="fb" aria-live="polite"></div></div>`);
 const dupe=document.querySelectorAll('#sheet #fb');if(dupe.length>1)dupe[1].remove();
 const $c=id=>document.getElementById('c3'+id),box=$c('Stage');
 const lab=box.closest('.pumpLab');
 function resetListeners(){
  clearTimeout(popT);clearTimeout(beatT);clearInterval(metro);metro=0;box.classList.remove('beat');
  if(vis)document.removeEventListener('visibilitychange',vis);vis=null;
  detach();box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=box.onlostpointercapture=null
 }
 cleanup=()=>{dead=true;resetListeners();cancelAnimationFrame(raf);clearInterval(metro);Hint.clear();if(vis)document.removeEventListener('visibilitychange',vis)};
 const task=(n,t)=>{$c('Task').innerHTML=`<b>${n}</b>${t?`<span>${t}</span>`:''}`};
 const info=(t,c='')=>{const a=$c('Chip');if(a.textContent!==t)a.textContent=t;a.className=c};
 const pop=(t,c,ms)=>{clearTimeout(popT);info(t,c);popT=setTimeout(()=>{if(!dead)info(lab.dataset.mode==='place'?'Торкнися малюнка':'Веди пальцем униз')},ms||1250)};
 const fr=d=>'d_'+(d%1?d:d.toFixed(0));const NAMES=Array.from({length:14},(_,i)=>fr(i/2));
 {const z=$c('G').querySelector('u');z.style.top=Practice.PRESS.from+'%';z.style.height=(Practice.PRESS.to-Practice.PRESS.from)+'%';$c('G').querySelector('.z').style.top=MID+'%'}
 Real.stage(box,set).then(async R=>{if(dead)return;await R.load(['base',...NAMES]);if(dead)return;box.querySelector('.rlLoad').remove();run(R)})
  .catch(()=>{if(dead)return;const l=box.querySelector('.rlLoad');if(l){l.innerHTML='Не вдалося завантажити сцену.<button class="ghost">Ще раз</button>';l.querySelector('button').onclick=()=>{cleanup();cprReal(st)}}});
 function run(R,auto=false){
  resetListeners();lab.classList.remove('started','pressing','metro');lab.dataset.mode='place';$('#sheet').scrollTop=0;
  $c('T').className='';info('Торкнися малюнка');let owner=null,again=0;
  const I=R.M.info,P=k=>I[k].map(v=>v*1000);let hands=false,d=0,tgt=0,held=false,y0=0,peak=0,peakAt=0,rising=false,low=0,times=[],deps=[],badRec=0,done=false,lastTalk=0,shown=0,beat0=performance.now(),last=performance.now();
  $c('N').textContent='0 / '+N;$c('T').textContent='Темп';$c('Act').innerHTML='';$c('Q').innerHTML='';clearInterval(metro);metro=0;const oldFb=$('#fb');if(oldFb)oldFb.innerHTML='';
  $c('G').classList.remove('on');
  function frame(now){if(dead||done)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
   d=held?tgt:d*(1-Math.min(1,dt*16));
   if(!hands)R.put('base');else{const q=Math.max(0,Math.min(13,d*2)),i=Math.min(12,Math.floor(q)),f=q-i;R.put(NAMES[i]);if(f>.04)R.put(NAMES[i+1],f)}
   const val=d<.05?'0 см':d.toFixed(1).replace('.',',')+' см';
   if($c('Depth').textContent!==val)$c('Depth').textContent=val;
   const G=$c('G');const gp=Math.min(100,Practice.pressTravel(d,LO,HI))+'%';G.querySelector('i').style.height=gp;G.querySelector('b').style.top=gp;G.className='c3G'+(hands?' on':'')+(d>HI+.25?' deep':d>=LO-.25?' hit':'');
   if(hands&&!done&&times.length&&now-times.at(-1)>2200&&now-lastTalk>4500){lastTalk=now;say(L('stopped'),'bad');pop('Продовжуй серію')}}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  // ---------- 1. місце ----------
  task(kid?'Куди поставиш руку?':'Куди поставиш руки?','Торкнися цього місця на грудях.');say(kid?'Дитина не реагує й не дихає. Починаємо.':'Не реагує й не дихає. Починаємо.','point');
  box.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;const p=R.pt(e),k=['c','up','low','side'].map(n=>[n,Math.hypot(p.x-P(n)[0],p.y-P(n)[1])]).sort((a,b)=>a[1]-b[1])[0];
   if(k[1]>210)return pop('Торкнися грудей','bad');
   if(k[0]==='c'){hands=true;buzz([20,40,20]);SND.tap();Hint.clear();return pump()}
   const T={up:['Руки зависоко','Трохи нижче. Знайди середину грудей.'],low:['Руки на животі','Надто низько. Спробуй вище, посередині грудей.'],side:['Руки збоку на ребрах','Це ребра. Змісти руку ближче до середини грудей.']}[k[0]];
   buzz([25,60,25]);pop(T[0],'bad');drillError(st,T[0],T[1],'Середина грудей, нижня половина грудини')};
  // ---------- 2. натискання ----------
  function pump(){
   lab.dataset.mode='pump';clearTimeout(popT);info('Почни з жовтого кола');
   task('Короткий рух униз і відпусти',`До зеленої смуги, ${N} разів. Темп 100–120 за хвилину, це майже двічі на секунду.`);
   say(kid?'У грі ти керуєш однією рукою. Спробуй перший рух.':auto?'Рука на екрані показує такт. Натискай разом із нею.':'Щоб тримати ритм, увімкни метроном.','point');
   const hand=box.querySelector('.slideHint');
   hand.innerHTML='<i></i><b></b>';
   const position=()=>hand.style.setProperty('--travel',MID+'px');
   position();window.addEventListener('resize',position);
   $c('Act').innerHTML='<button class="ghost" id="c3Met" role="switch" aria-checked="false"><span>Метроном · 110/хв</span><em>вимкнено</em><i></i></button>';
   const btn=$c('Met');
   function silence(){
    clearInterval(metro);metro=0;clearTimeout(beatT);box.classList.remove('beat');
    btn.setAttribute('aria-checked','false');btn.querySelector('em').textContent='вимкнено';lab.classList.remove('metro')
   }
   btn.onclick=()=>{
    if(metro)return silence();
    const beat=()=>{beep(880,.05,'sine',.12);box.classList.add('beat');beatT=setTimeout(()=>box.classList.remove('beat'),120)};
    beat();metro=setInterval(beat,60000/110);btn.setAttribute('aria-checked','true');btn.querySelector('em').textContent='увімкнено';lab.classList.add('metro')
   };
   if(auto)btn.click();
   function release(){
    held=false;owner=null;tgt=0;peak=0;rising=false;low=0;
    lab.classList.remove('pressing')
   }
   const interrupt=()=>{
    if(done)return;
    release();silence();clearTimeout(popT);times.length=0;deps.length=0;badRec=0;
    $c('N').textContent='0 / '+N;$c('T').textContent='Темп';$c('T').className='';
    lab.classList.remove('started');info('Почни серію спочатку');say(L('pause'),'point')
   };
   vis=()=>{if(document.hidden)interrupt()};
   document.addEventListener('visibilitychange',vis);
   detach=()=>{window.removeEventListener('resize',position);release();silence()};

   const commit=(now=peakAt||performance.now())=>{peakAt=0;if(peak<1.5){peak=0;return}
     if(times.length&&now-times.at(-1)<140){peak=0;return}
     clearTimeout(popT);times.push(now);deps.push(peak);if(times.length===1)Hint.clear();const n=times.length,pk=peak;peak=0;$c('N').textContent=n+' / '+N;buzz(pk>=LO-.25&&pk<=HI+.25?26:[10,20,10]);if(!metro)beep(150,.05,'triangle',.08);
     let b=0;if(n>2){const a=times.slice(-5);b=60000/((a.at(-1)-a[0])/(a.length-1));$c('T').textContent='темп '+Math.round(b);$c('T').className=b<100||b>120?'hot':'dry'}
     if(pk<LO-.25)info('Веди трохи нижче','bad');else if(pk>HI+.25)info('Зменш рух','bad');else if(b&&b<100)info('Трохи швидше');else if(b>120)info('Трохи повільніше');else info('Добре, так тримай','ok');
     if(now-lastTalk>3000&&n>4&&n<N){lastTalk=now;const sh=deps.slice(-4).filter(x=>x<LO-.25).length;say(sh>2?`Веди палець нижче. Орієнтир на шкалі ${LO}–${HI} см.`:b<100?L('slow'):b>120?L('fast'):L('good'),sh>2||b<100||b>120?'point':'ok')}
     if(n>=N)finish()};
   box.onpointerdown=e=>{
    if(done||owner!==null||e.button!==0||!e.isPrimary)return;
    e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}
    held=true;owner=e.pointerId;y0=e.clientY;tgt=0;low=0;peak=0;rising=false;
    lab.classList.add('pressing');clearTimeout(popT);info('Веди вниз')
   };
   box.onpointermove=e=>{
    if(!held||done||owner!==e.pointerId)return;
    if(e.clientY<y0)y0=e.clientY;
    const v=Math.min(HARD,Practice.pressDepth(e.clientY-y0,LO,HI));tgt=v;
    if(!rising){
     if(v>peak){
      peak=v;peakAt=performance.now();
      if(v>HI+.25)info('Занизько','bad');else if(v>=LO-.25)info('Відпусти','ok')
     }else if(peak-v>.9){rising=true;low=v;commit()}
    }else if(v<low)low=v;
    else if(v-low>.9){
     if(low>1.1){badRec++;if(performance.now()-lastTalk>2600){lastTalk=performance.now();say(L('recoil'),'point');pop('Повернись до початку','bad')}}
     rising=false;peak=v
    }
   };
   box.onpointerup=e=>{
    if(!held||owner!==e.pointerId||done)return;
    if(!rising&&peak<1.5){pop('Проведи пальцем униз');buzz(8)}
    if(!rising)commit();
    release();if(times.length)lab.classList.add('started')
   };
   box.onpointercancel=box.onlostpointercapture=e=>{
    if(!held||owner!==e.pointerId||done)return;
    // телефон забрав дотик собі: зроблене натискання все одно зараховуємо
    if(!rising)commit();if(done)return;release();if(times.length)lab.classList.add('started')
   }
  }

  function finish(){done=true;resetListeners();cancelAnimationFrame(raf);R.put(NAMES[0]);lab.dataset.mode='result';held=false;tgt=0;clearInterval(metro);metro=0;box.onpointerdown=box.onpointermove=box.onpointerup=null;Hint.clear();$c('Act').innerHTML='';
   const {bpm,even,ok}=Practice.cadence(times.slice(LEAD)),dp=deps.filter(x=>x>=LO-.3&&x<=HI+.3).length/deps.length,rc=1-badRec/deps.length;
   const row=(n,v,o)=>`<div class="${o?'y':'n'}"><span>${n}</span><b>${v}</b></div>`;
   $c('Q').innerHTML=row('Темп',Math.round(bpm)+'/хв',ok)+row('Глибина '+LO+'–'+HI+' см',Math.round(dp*100)+' %',dp>=.6)+row('Повне розправлення',Math.round(rc*100)+' %',rc>=.7);
   if(ok&&dp>=.6&&rc>=.7){stepOkDone=true;SND.ok();flash('ok');buzz([40,60,40]);task('Серію зараховано','');say(L('setOk')+' '+L(kid?'kidBreaths':'adultBreaths'),'ok');nextButton(`Темп ${Math.round(bpm)}/хв, потрібна глибина в ${Math.round(dp*100)}% натискань. Норма темпу 100–120 за хвилину, а рівність ритму оцінює лише гра. Екран відстежує лише рух пальця. Силу натискання відпрацюй на манекені.`);return}
   const why=dp<.6?`Глибина була в межах лише в ${Math.round(dp*100)}% натискань. Веди палець до зеленої зони, ${LO}–${HI} см.`:rc<.7?L('recoil'):bpm<100?L('resSlow'):bpm>120?L('resFast'):L('resUneven');
   drillError(st,`СЛР: темп ${Math.round(bpm)}/хв, глибина ${Math.round(dp*100)}%`,why,`100–120 за хвилину, ${LO}–${HI} см, повне розправлення`);task('Ще одна серія','Подивись, що саме не вийшло.');
   $c('Act').innerHTML=ok?'<button class="cta">Повторити серію</button>':'<button class="cta">Повторити з метрономом</button><button class="ghost">Повторити без метронома</button>';
   $c('Act').children[0].onclick=()=>run(R,!ok);if(!ok)$c('Act').children[1].onclick=()=>run(R)}
  
 }
}
if(typeof rhythm==='function'){rhythm=cprReal}
