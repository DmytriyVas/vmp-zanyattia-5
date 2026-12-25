'use strict';
/* Критична кровотеча — двоє постраждалих поспіль, рука з Blender.
   Рішення приймає людина за тим, що БАЧИТЬ: притисни серветку -> подивись, чи промокла ->
   тиснуча пов'язка або турнікет. Турнікет: веди вздовж руки, тягни червоний кінчик, крути вороток
   пальцем, не відпускаючи, і заведи в тримач (відпустиш раніше — розкрутиться). Крові обмаль: сплив час — спочатку. */
function tqReal(st,forced,onDone,quiet){
 const Lx=(DATA.max.drills&&DATA.max.drills.tq)||{};const L=k=>g(pick(Lx[k]||['…']));
 const cases=forced?[forced]:shuf(['small',pick(['big','double','leg'])]);const ST={};
 let ci=0,raf=0,dead=false,S0=null;
 exerciseTop(st,'Кровотеча з руки',`<div class="rl" id="rlBox"><div class="rlStage" id="rlStage"><div class="rlLoad">Готую сцену…</div>
   <div class="rlHud"><span id="rlStat"></span><span id="rlLoss"></span></div><div class="rlChip" id="rlChip"></div><div class="rlDim" id="rlDim"></div></div>
  <div class="rlTask" id="rlTask"></div><div class="rlTray" id="rlTray"></div><div class="rlAct" id="rlAct"></div></div>`);
 const $r=id=>document.getElementById('rl'+id),box=$r('Stage');
 cleanup=()=>{dead=true;cancelAnimationFrame(raf);Hint.clear()};
 const task=(n,t)=>{if($r('Task'))$r('Task').innerHTML=`<b>${n}</b>${t?`<span>${t}</span>`:''}`};
 const chip=(t,c)=>{const e=$r('Chip');if(!e)return;e.textContent=t||'';e.className='rlChip'+(t?' on':'')+(c?' '+c:'')};
 let popT=0;const pop=(t,c)=>{chip(t,c||'ok');clearTimeout(popT);popT=setTimeout(()=>chip(''),1700)};
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake')}
 const TOOLS={gauze:'Серветка',bandage:'Тиснуча пов’язка',tq:'Турнікет'};
 function tray(cb,off=[]){const t=$r('Tray');t.innerHTML='';if(!cb)return;Object.entries(TOOLS).forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.className='rlTool'+(off.includes(k)?' used':'');b.dataset.k=k;b.innerHTML=`<img src="${Real.ROOT}tools/${k}.webp" alt=""><span>${n}</span>`;Real.tool(b,box,()=>{if(!stepOkDone)cb(k)});t.append(b)})}
 const nudge=()=>{const t=$r('Tray');t.classList.remove('nudge');void t.offsetWidth;t.classList.add('nudge')};
 function acts(list){const a=$r('Act');a.innerHTML='';(list||[]).forEach(([t,fn])=>{const b=document.createElement('button');b.className='ghost';b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn()};a.append(b)})}
 const K=k=>(k/18).toFixed(4);

 const needLeg=cases.includes('leg'),needArm=cases.some(c=>c!=='leg');
 Promise.all([needArm?Real.stage(box,'arm'):null,needLeg?Real.stage(box,'leg'):null]).then(async([R,RL])=>{
  if(dead)return;ST.arm=R;ST.leg=RL;[R,RL].forEach(x=>{if(x)x.cv.style.display='none'});const turnN=(p,i)=>Array.from({length:17},(_,k)=>`${p}turn_${i}_${K(k+1)}`);
  if(RL){const p=RL.load(Object.keys(RL.F).filter(n=>/^(base|pos_|pool_)/.test(n)));if(cases[0]==='leg'||!R)await p;p.then(()=>RL.load(Object.keys(RL.F)))}
  if(R)await R.load(['base','s_base','flow_1_0','flow_1_.25','flow_1_.5','flow_1_.75','flow_.35','s_flow_.3_0','s_flow_.3_.5','pool_.02','press_0']);
  if(dead)return;box.querySelector('.rlLoad').remove();
  if(R)R.load(['pool_.034','pool_.048','pool_.062','press_1','gauze_.45','gauze_1.1','bandage','bandage_1','s_press_0','s_press_.4','s_gauze_0','s_gauze_.4','s_bandage','pos_0','pos_1','pos_2','pos_3','pos_4','pos_5','pos_6','pos_7','belt_3','lock_3','time_3',...turnN('',3)]);
  if(cases.includes('double'))ST.arm.load(['b_base','b_pos_4','b_pos_5','b_pos_7','b_belt_4','b_belt_7','b_lock_4','b_lock_7','b_time_4','b_time_7',...turnN('b_',4),...turnN('b_',7)]);
  run();
 }).catch(()=>{const l=box.querySelector('.rlLoad');if(l)l.innerHTML='Не вдалося завантажити сцену. <button class="ghost" onclick="show()">Ще раз</button>'});

 function run(){
  const kind=cases[ci],small=kind==='small',leg=kind==='leg',R=leg?ST.leg:ST.arm,I=R.M.info,B=R.M.binfo,P=small?'s_':'';Object.values(ST).forEach(x=>{if(x)x.cv.style.display=x===R?'':'none'});
  {const q=document.querySelector('#sheet .q');if(q&&!onDone)q.textContent=leg?'Кровотеча з ноги':'Кровотеча з руки'}
  const TOP=leg?6:3,JOINT=leg?2:5,JN=leg?'на коліні':'на лікті';
  const wound=I.wound.map(v=>v*1000);const px=a=>[a[0]*1000,a[1]*1000];
  const s={loss:small?20:90,rate:1,want:1,cover:null,soak:0,tq:null,first:false,phase:'look',num:1,over:false};
  const effort=pick([8,10,14,16]);   // на якому кроці воротка (з 18) зупиниться кров
  let last=performance.now(),flowT=0;
  $r('Dim').className='rlDim';box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=null;
  // ---------- малювання ----------
  function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;
   s.rate+=(s.want-s.rate)*Math.min(1,dt*3.5);if(document.querySelector('#cutsc'))return paint(now);
   if(!s.over&&!stepOkDone)s.loss+=dt*s.rate*(small?.8:9);
   if(!small&&!s.over&&s.loss>1500)return dieOut();
   flowT+=dt*1.5;paint(now)}
  function paint(){const c=R.put;c('base');if(small)c('s_base');
   if(!small){const lv=leg?[[90,'pool_.03'],[330,'pool_.048'],[700,'pool_.066'],[1100,'pool_.085']]:[[90,'pool_.02'],[330,'pool_.034'],[700,'pool_.048'],[1100,'pool_.062']];lv.forEach(([ml,n],i)=>c(n,i?(s.loss-lv[i-1][0])/(ml-lv[i-1][0]):1))}
   if(!leg&&s.rate>.03&&!(s.cover&&s.cover!=='gauze_1.1')){const f=small?['s_flow_.3_0','s_flow_.3_.5']:['flow_1_0','flow_1_.25','flow_1_.5','flow_1_.75'];
    const a=Math.min(1,s.rate*1.6);if(!small&&s.rate<.45){c('flow_.35',Math.min(1,s.rate*3))}else{const q=flowT*(small?.7:1)*f.length%f.length,i=Math.floor(q);c(f[i],a);c(f[(i+1)%f.length],a*(q-i))}}
   if(s.first)c('b_base');
   if(s.cover)c(s.cover);
   if(s.tq)c(s.tq);
   if(s.hand){c(P+'press_0');if(s.soak>0)c(small?'s_press_.4':'press_1',s.soak)}
   $r('Loss').innerHTML=`втрата <b>${Math.round(s.loss/10)*10}</b> мл`;$r('Loss').className=s.loss>900?'hot':'';
   const d=s.rate<.05;$r('Stat').textContent=d?'Кров не йде':s.rate<.5?'Кров слабшає':small?'Кров сочиться':'Кров ллється';$r('Stat').className=d?'dry':'leak'}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  function dieOut(){s.over=true;box.onpointerdown=null;Hint.clear();tray();acts();chip('');err('Втрата понад 1,5 л крові','Забагато часу — забагато крові. При такій кровотечі рахунок іде на хвилини.','Притиснути рану, далі турнікет без зволікань');
   $r('Dim').innerHTML='<b>Крові втрачено забагато</b><span>Постраждалий знепритомнів. На тренажері можна почати знову — у житті ні.</span><button class="cta">Почати цього постраждалого знову</button>';$r('Dim').className='rlDim on';$r('Dim').querySelector('button').onclick=()=>run()}
  // ---------- 1. притиснути ----------
  let tries=0;
  function look(){s.phase='look';
   if(leg){task('Штанина в крові, рани не видно','Калюжа росте на очах. Рукавички вдягнено, 103 викликано. Що береш?');say('Кров іде крізь джинси. Де саме рана — не видно, а роздягати нема коли.','point');
    box.onpointerdown=()=>{buzz(12);pop('Рани не видно, кров усюди','bad');nudge()};
    return tray(k=>{if(k==='gauze')return say('Куди тиснути? Рани не видно, а кров ллється. Поки шукаєш — він її втрачає.','point');if(k==='bandage')return err('Пов’язка, коли рани не видно','Нема на що накладати: рани не видно, а кров ллється крізь штанину.','Турнікет якомога вище на кінцівці');tray();place()})}
   task('Рука кровить. З чого почнеш?','Рукавички вже на тобі, 103 викликано. Дій просто на руці або візьми засіб.');say(g(cases.length>1&&ci?'Другий постраждалий. Дивись на рану, а не на минулий раз.':'Спершу руки, потім думки. Чим зупиняємо просто зараз?'),'point');
   Hint.show(box,{g:'hold',a:()=>R.scr(...wound),label:'Натисни на рану або візьми засіб',delay:5000});
   box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])<150)press(e);else{pop('Де кров — там і рана','bad')}};
   tray(k=>{if(k==='gauze'){press()}else{err(TOOLS[k]+' до прямого тиску',k==='tq'?'Поки дістаєш турнікет, кров тече. Притисни рану й заодно побачиш, чи він узагалі потрібен.':'Пов’язку накладають після тиску. Спершу притисни рану серветкою.','Прямий тиск на рану серветкою')}})}
  function press(ev){tray();s.phase='press';task('Тисни на рану й не відпускай','Постав палець на рану й тримай. Відпустиш раніше — кров піде знову.');
   Hint.show(box,{g:'hold',a:()=>R.scr(...wound),label:'Тримай палець на рані'});
   let t=0,iv=0;const need=4200;const stop=()=>{if(!iv)return;clearInterval(iv);iv=0;s.hand=false;s.want=1;if(t<need){pop(g('Зарано відпусти{в|ла}'),'bad');buzz([20,40,20]);t=0;s.soak=0;say('Не відпускай! Тиск працює, лише поки ти тиснеш.','bad')}else judge()};
   box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])>150){pop('Точно на рану','bad');return}e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){ }Hint.clear();buzz(25);s.hand=true;s.want=small?.0:.35;
    iv=setInterval(()=>{t+=100;s.soak=Math.max(0,(t-1200)/2600);chip(t<need?'Тисни… '+Math.ceil((need-t)/1000):'Відпусти й подивись',t<need?'':'ok');if(t%700===0)buzz(8);if(t===need){buzz([40,40,40]);task('Тепер відпусти й подивись на серветку','Саме вона підкаже, що накладати далі.')}},100)};
   box.onpointerup=box.onpointercancel=()=>{chip('');stop()};if(ev)box.onpointerdown(ev)}
  // ---------- 2. рішення за виглядом серветки ----------
  function judge(){box.onpointerup=box.onpointercancel=null;box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])<170){buzz(12);pop(small?'Пляма не росте':'Кров проступає далі',small?'ok':'bad')}nudge()};s.phase='judge';s.cover=small?'s_gauze_.4':'gauze_1.1';s.want=small?0:.7;s.soak=0;
   task('Подивись на серветку. Чим закріпиш?',small?'':'');say(small?'Дивись уважно: пляма росте чи стоїть?':'Дивись на серветку. Що вона тобі каже?','point');
   tray(k=>{
    if(k==='gauze'){say('Серветка вже на рані. Закріпи її — руками тримати до бригади не вийде.','point');return}
    if(small){if(k==='tq')return err('Турнікет при слабкій кровотечі','Пляма маленька й не росте: тиск упорався. Турнікет тут зашкодить — він перекриває кров усій руці.','Тиснуча пов’язка');
     box.onpointerdown=null;s.cover='s_bandage';s.want=0;tray();buzz([30,40,30]);SND.tap();pop('Пов’язка тримає');checkFingers()}
    else if(k==='bandage'){box.onpointerdown=nudge;s.cover='bandage';s.want=.25;tray();SND.tap();buzz(20);task('Пов’язку накладено. Дивись…','');say('Туго. А тепер дивимось, чи тримає.','point');
     setTimeout(()=>{if(dead||s.over)return;s.cover='bandage_1';s.want=.6;buzz([80,60,80]);pop('Промокла наскрізь','bad');task('Кров іде крізь пов’язку. Що тепер?','');say('Промокла за секунди. Тиском тут не впоратися.','bad');tray(k2=>{if(k2!=='tq')return err('Ще один шар при масивній кровотечі','Пов’язка вже промокла. Ще один шар лише сховає кров.','Турнікет вище рани');tray();place()},['gauze','bandage'])},2400)}
    else{tray();say('Серветка промокла вмить — тут справді потрібен турнікет.','ok');place()}},['gauze'])}
  function checkFingers(){task('Перевір пальці нижче пов’язки','Торкнись кисті: чи тепла, чи рухаються пальці.');Hint.show(box,{g:'tap',a:()=>R.scr(930,720),label:'Торкнись кисті'});say('Туго — не значить задушити. Перевір кисть.','point');
   box.onpointerdown=e=>{const p=R.pt(e);if(p.x<700||p.y<520)return pop('Нижче, на кисті','bad');box.onpointerdown=null;Hint.clear();buzz([10,60,10]);pop('Тепла, пальці рухаються');done('Турнікет не знадобився','Маленька пляма, що не росте, — тиску й тиснучої пов’язки досить. Турнікет «про всяк випадок» — це шкода для здорової руки.')}}
  // ---------- 3. турнікет ----------
  const nPos=()=>leg?[0,1,2,3,4,5,6]:s.num===1?[0,1,2,3,4,5,6,7]:[4,5,7];
  const nm=(k,i)=>(s.num===2?'b_':'')+k+'_'+i;
  const PX=i=>px(I.pos[i]);
  let pos=0;
  function place(){s.phase='place';if(!leg&&s.num===1&&!String(s.cover).startsWith('bandage'))s.cover='gauze_1.1';pos=s.num===1?0:4;s.tq=nm('pos',pos);s.want=.8;
   task(s.num===1?'Веди турнікет на місце, тоді тягни червоний кінчик':'Другий — вище першого. Веди й затягуй',leg?'Рани не видно — як високо ставити?':s.num===1?'Рану видно. Де його місце?':'Перший не чіпай: він лишається на руці.');say(leg?'Де саме рана, під джинсами не видно.':s.num===1?'Скільки сантиметрів вище, пам’ятаєш?':L('placeSecond'),'point');
   let d=null,pull=0,missed=false;const tail=()=>{const f=(s.num===2?B:I)['pos:'+pos];return f?px(f.tail):PX(pos)};
   const good=()=>s.num===1?pos===TOP:pos!==5;
   const lab=()=>{if(leg)return chip(['гомілка','під коліном','на коліні','просто на плямі','стегно','стегно, вище','якнайвище, біля паху'][pos],pos===6?'ok':pos<4?'bad':'');if(s.num===2)return chip(pos===5?'на лікті':'вище першого',pos===5?'bad':'ok');const c=I.cm[pos];chip(pos===5?'на лікті':c===0?'на рані':Math.round(Math.abs(c))+' см '+(c<0?'нижче':'вище')+' рани',pos===5||c<=0?'bad':'')};
   lab();
   const hint=()=>Hint.show(box,{g:()=>'drag',a:()=>good()?R.scr(...tail()):R.scr(...PX(pos)),b:()=>{if(good()){const t=tail();return R.scr(t[0]-90,t[1]+130)}return R.scr(...PX(s.num===2?4:missed?TOP:nPos().at(-1)))},label:'Веди вздовж руки, потім тягни кінчик'});hint();
   box.onpointerdown=e=>{const p=R.pt(e),t=tail(),q=PX(pos);const dt=Math.hypot(p.x-t[0],p.y-t[1]),dq=Math.hypot(p.x-q[0],p.y-q[1]);e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){ }
    if(dt<75&&dt<dq)d={m:'pull',x:p.x,y:p.y,ok:false};else d={m:'move'};if(d.m==='move')mv(p)};
   function mv(p){let b=pos,bd=1e9;for(const i of nPos()){const q=PX(i),k=Math.hypot(p.x-q[0],p.y-q[1]);if(k<bd){bd=k;b=i}}if(b!==pos&&bd<260){pos=b;s.tq=nm('pos',pos);buzz(pos===JOINT?[12,30,12]:10);lab()}}
   box.onpointermove=e=>{if(!d)return;const p=R.pt(e);if(d.m==='move')return mv(p);pull=Math.max(0,(p.y-d.y)*.8+(d.x-p.x)*.6);if(Math.floor(pull/22)!==d.k){d.k=Math.floor(pull/22);buzz(6)}
    if(pull>95&&!d.ok){d.ok=true;
     if(!good()){d=null;missed=true;setTimeout(()=>{if(s.phase==='place'&&!good())hint()},2500);if(leg)return pos===2?err('Турнікет на коліні','На суглобі судину не перетиснути. Зсунь угору, на стегно.','Якомога вище на стегні'):pos<3?err('Турнікет на гомілці','Кров може йти зі стегна — тоді турнікет стоїть нижче рани.','Якомога вище на стегні'):pos===3?err('Турнікет на плямі','Рана десь під ним. Перекривати треба вище.','Якомога вище на стегні'):err('Турнікет посеред стегна','Рани не видно: вона може бути й вище. Тягни до паху.','Якомога вище на стегні');const c=I.cm[pos];return pos===5?err('Турнікет на лікті','На суглобі кістки не дають перетиснути судину. Зсунь його з ліктя.','5–7 см вище рани, не на суглоб'):c<=0?err('Турнікет на рані або нижче','Кров іде від плеча до кисті: перекривати треба вище рани.','5–7 см вище рани'):c<5?err('Турнікет надто близько до рани','Це лише '+Math.round(c)+' см. Відступи 5–7 см від краю рани.','5–7 см вище рани'):err('Турнікет надто високо при видимій рані','Рану видно, тож за алгоритмом відступаємо 5–7 см. «Якомога вище» — коли рани не видно.','5–7 см вище рани')}
     d=null;s.tq=nm('belt',pos);s.want=.7;buzz([30,40,30]);SND.tap();pop('Стрічка щільно');say(L('beltOk'),'ok');turn()}};
   box.onpointerup=box.onpointercancel=()=>{d=null}}
  // ---------- 4. вороток ----------
  function turn(){s.phase='turn';task('Крути вороток пальцем по колу','Не відпускай, доки кров не зупиниться і кінець не ляже в тримач.');
   const info=(s.num===2?B:I)['belt:'+pos],eff=s.num===2?10:kind==='double'?99:effort;let told=0;
   Real.windlass({box,R,C:px(info.rod),eff,chip,pop,
    set(k,up){s.tq=k===0?nm('belt',pos):k===18?nm('lock',pos):`${s.num===2?'b_':''}turn_${pos}_${K(k)}`;s.want=k>=eff?0:kind==='double'&&s.num===1?Math.max(.35,.7-k*.02):Math.max(.12,.7*(1-k/eff));if(k===0)told=0;
     if(k>=eff&&up&&told<2){told=2;buzz([40,50,60]);pop('Кров зупинилась. Веди в тримач');task('Доверни до тримача й відпусти','Кінець воротка має лягти між два гачки.');say(L('stopped'),'ok')}else if(up&&told<1&&k>=5){told=1;say(L('turnMore'),'point')}},
    lost(was){say(was>=eff?'Кров стояла, а ти відпусти{в|ла}! Без тримача вороток розкручується. Ще раз.':'Не відпускай вороток: він одразу крутиться назад.','bad')},
    lock(){s.tq=nm('lock',pos);buzz([20,40,20]);SND.tap();pop('Зафіксовано');check()}})}
  function check(){s.phase='check';task(leg?'Подивись на пляму й калюжу':'Подивись на рану',leg?'Торкнись плями: чи росте вона далі?':'Торкнись рани: чи справді кров не йде?');say(L('locked'),'point');Hint.show(box,{g:'tap',a:()=>R.scr(...wound),label:leg?'Торкнись плями':'Торкнись рани'});
   box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])>150)return;box.onpointerdown=null;Hint.clear();
    if(kind==='double'&&s.num===1){s.cover=null;buzz([200]);pop('Кров іде','bad');say(L('stillBleeding'),'bad');task('Затягнуто до упору, а кров іде. Що робиш?','');
     acts(shuf([['Другий турнікет вище першого',()=>{acts();s.num=2;s.first=true;s.tq=null;place()}],['Зняти й накласти цей самий заново',()=>err('Знято перший турнікет','Перший не знімають і не послаблюють: він стримує частину крові.','Другий вище першого')],['Чекати на бригаду, вони вже їдуть',()=>err('Очікування при кровотечі',L('waitBleed'),'Другий турнікет вище першого')]]));return}
    s.want=0;s.cover=null;buzz([30,40,30]);pop('Сухо');record()}}
  function record(){s.phase='time';const d=new Date(),hh=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
   task('Запиши час накладання','На годиннику '+hh+'.');say(L('record'),'ok');
   $r('Act').innerHTML=`<label class="rlTime"><span>Час</span><input class="fld" id="rlT" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="${hh.replace(/\d/g,'0')}"></label><button class="cta" id="rlSave">Записати на турнікеті</button>`;
   $r('Save').onclick=()=>{const v=$r('T').value.replace(/\D/g,'');if(v!==hh.replace(':','')){say(L('timeWrong'),'point');buzz([15,40,15]);$r('T').focus();return}
    acts();s.tq=nm('time',pos);SND.tap();buzz(30);pop('Т '+hh);done(s.num===2?'Двома турнікетами':'Турнікет тут рятує життя',leg?'Рани не видно, кров ллється — турнікет якомога вище, просто поверх одягу. Не послаблюй його до передачі бригаді.':'Серветка й пов’язка промокали наскрізь, тож турнікет був потрібен. Не послаблюй його до передачі бригаді й стеж, чи не відновилась кровотеча.')}}
  function done(t,why){s.over=true;tray();acts();SND.ok();flash('ok');task(t,why);if(onDone)return onDone();const lastC=ci+1>=cases.length;
   if(lastC){stepOkDone=true;say(s.num===2?L('doneTwo'):small?'Без турнікета — і правильно. Рука тобі дякує.':L('doneOne'),'ok');
    nextButton('Спершу прямий тиск. Тримає — тиснуча пов’язка. Промокає наскрізь — турнікет на 5–7 см вище видимої рани, не на суглоб; рани не видно — якомога вище. Кров іде далі — другий турнікет вище першого. Запиши час і не послаблюй.')}
   else{say(small?'Без турнікета — і правильно. А тепер подивись, що в сусіда.':'Є. А поруч ще один постраждалий.','ok');const a=$r('Act');a.innerHTML='<button class="cta">До другого постраждалого →</button>';a.firstChild.onclick=()=>{ci++;acts();run()}}}
  look();
  window.__tq3={s,R,kind,leg,get pos(){return pos},effort};
 }
}
if(typeof band==='function'){band=tqReal}
