'use strict';
/* Критична кровотеча — двоє постраждалих поспіль, рука з Blender.
   Рішення приймає людина за тим, що БАЧИТЬ: притисни серветку -> подивись, чи промокла ->
   тиснуча пов'язка або турнікет. Турнікет: веди вздовж руки, тягни червоний кінчик, крути вороток
   пальцем, не відпускаючи, і заведи в тримач (відпустиш раніше — розкрутиться). Крові обмаль: сплив час — спочатку. */
function tqReal(st,forced,onDone,quiet){
 const Lx=(DATA.max.drills&&DATA.max.drills.tq)||{};const L=k=>g(pick(Lx[k]||['…']));
 const cases=forced?[forced]:shuf(['small',pick(['big','double','leg'])]);const ST={};
 let ci=0,raf=0,dead=false,S0=null;
 exerciseTop(st,'Кровотеча з руки',`<div class="rl tqLab" id="rlBox"><div class="rlStage" id="rlStage"><div class="rlLoad">Готую сцену…</div>
   <div class="rlHud"><span id="rlStat"></span><span id="rlLoss"></span></div><div class="rlChip" id="rlChip"></div><div class="rlDim" id="rlDim"></div></div>
  <div class="tqStatus" id="rlState" role="status"></div><div class="rlTask" id="rlTask"></div><div class="rlTray" id="rlTray"></div><div class="rlAct" id="rlAct"></div></div>`);
 const $r=id=>document.getElementById('rl'+id),box=$r('Stage');
 const guide=tourniquetGuide(box),root=$r('Box'),state=$r('State');
 let holding=0,disarm=null,late=0;
 function release(){
  clearInterval(holding);clearTimeout(popT);clearTimeout(late);
  if(disarm){disarm();disarm=null}
  guide.clear();Hint.clear();
  box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=box.onlostpointercapture=null;
 }
 function status(text='',yes=false){
  if(state.textContent!==text)state.textContent=text;
  state.classList.toggle('ready',yes);
 }
 function phase(name){
  root.dataset.phase=name;guide.clear();status();clearTimeout(popT);chip('');
 }
 cleanup=()=>{dead=true;cancelAnimationFrame(raf);release()};

 const task=(n,t)=>{if($r('Task'))$r('Task').innerHTML=`<b>${n}</b>${t?`<span>${t}</span>`:''}`};
 const chip=(t,c)=>{if(dead)return;const e=$r('Chip');if(!e)return;e.textContent=t||'';e.className='rlChip'+(t?' on':'')+(c?' '+c:'')};
 let popT=0;const pop=(t,c)=>{if(dead)return;chip(t,c||'ok');clearTimeout(popT);popT=setTimeout(()=>chip(''),1700)};
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake')}
 const TOOLS={gauze:'Серветка',bandage:'Тиснуча пов’язка',tq:'Турнікет'};
 function tray(cb,off=[]){const t=$r('Tray');t.innerHTML='';if(!cb)return;Object.entries(TOOLS).forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.className='rlTool'+(off.includes(k)?' used':'');b.dataset.k=k;b.innerHTML=`<img src="${Real.ROOT}tools/${k}.webp" alt=""><span>${n}</span>`;Real.tool(b,box,()=>{if(!dead&&b.isConnected&&!stepOkDone)cb(k)});t.append(b)})}
 const nudge=()=>{const t=$r('Tray');t.classList.remove('nudge');void t.offsetWidth;t.classList.add('nudge')};
 function acts(list){const a=$r('Act');a.innerHTML='';(list||[]).forEach(([t,fn])=>{const b=document.createElement('button');b.className='ghost';b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn()};a.append(b)})}
 const K=k=>(k/18).toFixed(4);

 // Частини сцени. need() пускає далі, коли кадри вже є; якщо ні — зупиняє час і показує очікування.
 let fetchPart=null,hold=false;const parts={},ready=new Set();
 const job=p=>parts[p]||(parts[p]=fetchPart(p).then(()=>{ready.add(p)},e=>{delete parts[p];throw e}));
 function need(p,next){
  if(ready.has(p)){next();return}
  hold=true;let l=box.querySelector('.rlLoad');if(!l){l=document.createElement('div');l.className='rlLoad rlWait';box.append(l)}
  l.textContent='Ще мить…';
  job(p).then(()=>{if(dead)return;l.remove();hold=false;next()}).catch(()=>{if(dead)return;
   l.innerHTML='Немає зв’язку.<button class="ghost">Спробувати ще раз</button>';l.querySelector('button').onclick=()=>need(p,next)})
 }

 const needLeg=cases.includes('leg'),needArm=cases.some(c=>c!=='leg');
 Promise.all([needArm?Real.stage(box,'arm'):null,needLeg?Real.stage(box,'leg'):null]).then(async([R,RL])=>{
  if(dead)return;ST.arm=R;ST.leg=RL;[R,RL].forEach(x=>{if(x)x.cv.style.display='none'});const turnN=(p,i)=>Array.from({length:17},(_,k)=>`${p}turn_${i}_${K(k+1)}`);
  /* Вантажимо частинами: спершу кадри першого рішення, решту — поки студент думає й тисне на рану. */
  const FIRST={small:['base','s_base','s_flow_.3_0','s_flow_.3_.5','s_press_0','s_press_.4','s_gauze_.4','s_bandage'],
   arm:['base','press_0','press_1','flow_1_0','flow_1_.25','flow_1_.5','flow_1_.75','flow_.35','pool_.02','pool_.034','pool_.048','pool_.062','gauze_1.1','bandage','bandage_1']};
  const BELT=['pos_0','pos_1','pos_2','pos_3','pos_4','pos_5','pos_6','pos_7','belt_3','lock_3','time_3',...turnN('',3)];
  const SECOND=['b_base','b_pos_4','b_pos_5','b_pos_7','b_belt_4','b_belt_7','b_lock_4','b_lock_7','b_time_4','b_time_7',...turnN('b_',4),...turnN('b_',7)];
  fetchPart=part=>{const [k,c]=part.split(':');
   if(c==='leg')return RL.load(Object.keys(RL.F).filter(n=>k==='tq'||/^(base|pool_)/.test(n)));
   return R.load(k==='look'?FIRST[c==='small'?'small':'arm']:k==='tq'?BELT:SECOND)};
  await job('look:'+cases[0]);if(dead)return;box.querySelector('.rlLoad').remove();
  run();
  (async()=>{for(const c of cases){await job('look:'+c);if(c!=='small')await job('tq:'+c);if(c==='double')await job('two:'+c)}})().catch(()=>{});
 }).catch(()=>{const l=box.querySelector('.rlLoad');if(l)l.innerHTML='Не вдалося завантажити сцену. <button class="ghost" onclick="show()">Ще раз</button>'});

 function run(){
  release();phase('look');$('#sheet').scrollTop=0;
  root.dataset.part=(ci+1)+'/'+cases.length;

  const kind=cases[ci],small=kind==='small',leg=kind==='leg',R=leg?ST.leg:ST.arm,I=R.M.info,B=R.M.binfo,P=small?'s_':'';Object.values(ST).forEach(x=>{if(x)x.cv.style.display=x===R?'':'none'});
  {const q=document.querySelector('#sheet .q');if(q&&!onDone)q.textContent=(leg?'Кровотеча з ноги':'Кровотеча з руки')+(cases.length>1?' · '+(ci+1)+' з '+cases.length:'')}
  const TOP=leg?6:3,JOINT=leg?2:5,JN=leg?'на коліні':'на лікті';
  const wound=I.wound.map(v=>v*1000);const px=a=>[a[0]*1000,a[1]*1000];
  const s={loss:small?20:90,rate:1,want:1,cover:null,soak:0,tq:null,first:false,phase:'look',num:1,over:false};
  const effort=pick([8,10,14,16]);   // на якому кроці воротка (з 18) зупиниться кров
  let last=performance.now(),flowT=0;
  $r('Dim').className='rlDim';box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=null;
  // ---------- малювання ----------
  function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;
   s.rate+=(s.want-s.rate)*Math.min(1,dt*3.5);if(hold||document.querySelector('#cutsc'))return paint(now);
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
   const d=s.rate<.05;$r('Stat').textContent=d?'Кров не йде':s.rate<.5?'Крові менше':small?'Кров сочиться':'Кров ллється';$r('Stat').className=d?'dry':'leak'}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  function dieOut(){s.over=true;release();phase('timeout');box.onpointerdown=null;Hint.clear();tray();acts();chip('');err('Втрата понад 1,5 л крові','Людина втратила забагато крові.','Притиснути рану, далі турнікет без зволікань');
   $r('Dim').innerHTML='<b>Крові втрачено забагато</b><span>Постраждалий знепритомнів. Спробуй ще раз.</span><button class="cta">Повторити спробу</button>';$r('Dim').className='rlDim on';$r('Dim').querySelector('button').onclick=()=>run()}
  // ---------- 1. притиснути ----------
  let tries=0;
  function look(){s.phase='look';
   if(leg){task('Штанина в крові, рани не видно','Калюжа росте. Рукавички вже на тобі, швидку викликали. Що візьмеш?');say('Джинси промокли наскрізь. Де саме рана, не видно.','point');
    box.onpointerdown=()=>{buzz(12);pop('Рани не видно, кров усюди','bad');nudge()};
    return tray(k=>{if(k==='gauze')return say('Рани під джинсами не видно, а кровотеча триває. Що ще є під рукою?','point');if(k==='bandage')return err('Пов’язка, коли рани не видно','Нема на що накладати: рани не видно, а кров ллється крізь штанину.','Турнікет якомога вище на кінцівці');tray();place()})}
   task('Обери першу дію','103 уже викликали. Торкнися руки або вибери засіб унизу.');say(g(cases.length>1&&ci?'Другий постраждалий. Дивись на рану, а не на минулий раз.':'Рукавички вже на тобі. Що зробиш спочатку?'),'point');
   late=setTimeout(()=>{if(!dead&&s.phase==='look'&&!s.over)guide.mark(wound)},5000);
   box.onpointerdown=e=>{if(e.isPrimary===false||e.button!==0)return;const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])<150)press(e);else{pop('Торкнися самої рани','bad')}};
   tray(k=>{if(k==='gauze'){press()}else{err(TOOLS[k]+' до прямого тиску',k==='tq'?'Поки дістаєш турнікет, кров тече. Притисни рану й заодно побачиш, чи він узагалі потрібен.':'Пов’язку накладають після тиску. Спершу притисни рану серветкою.','Прямий тиск на рану серветкою')}})}
  function press(ev){
   tray();s.phase='press';phase('press');clearTimeout(late);
   task('Утримуй палець на рані','Коли кільце стане зеленим, відпусти палець.');
   guide.mark(wound);let owner=null,t=0;
   const need=4200;
   const inside=e=>{const p=R.pt(e);return Math.hypot(p.x-wound[0],p.y-wound[1])<=150};
   function end(e,cancelled){
    if(owner!==e.pointerId)return;
    owner=null;clearInterval(holding);s.hand=false;s.want=1;guide.clear();status();
    if(!cancelled&&inside(e)&&t>=need){judge();return}
    t=0;s.soak=0;guide.mark(wound);
    task('Спробуй ще раз','Тримай палець у колі, доки воно не стане зеленим.');
    status(cancelled?'Дотик перервався':'Ще трохи. Тримай до зеленого кільця.');
    buzz([20,40,20])
   }
   box.onpointerdown=e=>{
    if(owner!==null||e.isPrimary===false||e.button!==0)return;
    if(!inside(e)){status('Почни всередині кола.');return}
    e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}
    owner=e.pointerId;t=0;buzz(25);s.hand=true;s.want=small?0:.35;
    task('Утримуй палець на рані','Коли кільце стане зеленим, відпусти палець.');guide.pressing(wound,0);status('Тримай палець у колі');
    holding=setInterval(()=>{
     if(dead||s.over||owner===null){clearInterval(holding);return}
     t+=100;s.soak=Math.max(0,(t-1200)/2600);guide.pressing(wound,t/need);
     if(t%700===0)buzz(8);
     if(t>=need){clearInterval(holding);buzz([40,40,40]);status('Відпусти палець',true);task('Тепер поглянь на рану','Що змінилося?')}
    },100)
   };
   box.onpointermove=e=>{if(owner===e.pointerId&&!inside(e))end(e,true)};
   box.onpointerup=e=>end(e,false);
   box.onpointercancel=box.onlostpointercapture=e=>end(e,true);
   if(ev)box.onpointerdown(ev)
  }
  // ---------- 2. рішення за виглядом серветки ----------
  function judge(){phase('judge');box.onpointermove=box.onpointerup=box.onpointercancel=box.onlostpointercapture=null;box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])<170){buzz(12);pop(small?'Пляма не росте':'Кров проступає далі',small?'ok':'bad')}nudge()};s.phase='judge';s.cover=small?'s_gauze_.4':'gauze_1.1';s.want=small?0:.7;s.soak=0;
   task('Що обереш далі?','Торкнися серветки на руці, щоб перевірити пляму.');say(small?'Дивись уважно: пляма росте чи стоїть?':'Поглянь на серветку. Пляма збільшується?','point');
   tray(k=>{
    if(k==='gauze'){say('Серветка вже на рані. Як її закріпити?','point');return}
    if(small){if(k==='tq')return err('Турнікет при слабкій кровотечі','Пляма маленька й не росте. Тиску вистачило. Турнікет тут зайвий.','Тиснуча пов’язка');
     box.onpointerdown=null;s.cover='s_bandage';s.want=0;tray();buzz([30,40,30]);SND.tap();pop('Пов’язка тримає');checkFingers()}
    else if(k==='bandage'){box.onpointerdown=nudge;s.cover='bandage';s.want=.25;tray();SND.tap();buzz(20);task('Пов’язку накладено. Дивись…','');say('Туго. А тепер дивимось, чи тримає.','point');
     setTimeout(()=>{if(dead||s.over)return;s.cover='bandage_1';s.want=.6;buzz([80,60,80]);pop('Промокла наскрізь','bad');task('Кров іде крізь пов’язку. Що тепер?','');say('Промокла за секунди. Тиском тут не впоратися.','bad');tray(k2=>{if(k2!=='tq')return err('Ще один шар при масивній кровотечі','Пов’язка вже промокла. Ще один шар лише сховає кров.','Турнікет вище рани');tray();place()},['gauze','bandage'])},2400)}
    else{tray();say('Серветка відразу промокла. Тут потрібен турнікет.','ok');place()}},['gauze'])}
  function checkFingers(){phase('fingers');s.phase='fingers';task('Перевір пальці нижче пов’язки','Торкнися кисті праворуч.');guide.mark([888,723]);say('Поглянь на кисть. Як там пальці?','point');
   box.onpointerdown=e=>{const p=R.pt(e);if(p.x<700||p.y<520)return pop('Нижче, на кисті','bad');box.onpointerdown=null;Hint.clear();buzz([10,60,10]);pop('Тепла, пальці рухаються');done('Турнікет не знадобився','Пляма не збільшується. Цього разу вистачило прямого тиску й тиснучої пов’язки.')}}
  // ---------- 3. турнікет ----------
  const nPos=()=>leg?[0,1,2,3,4,5,6]:s.num===1?[0,1,2,3,4,5,6,7]:[4,5,7];
  const nm=(k,i)=>(s.num===2?'b_':'')+k+'_'+i;
  const PX=i=>px(I.pos[i]);
  let pos=0;
  function place(){release();need((s.num===2?'two:':'tq:')+kind,placeNow)}
  function placeNow(){s.phase='place';phase('place');if(!leg&&s.num===1&&!String(s.cover).startsWith('bandage'))s.cover='gauze_1.1';pos=s.num===1?0:4;s.tq=nm('pos',pos);s.want=.8;
   task(s.num===1?'Пересунь турнікет уздовж кінцівки':'Розташуй другий турнікет','Вибери місце. Потім потягни червоний кінчик униз і вліво.');say(leg?'Де саме рана, під джинсами не видно.':s.num===1?'Скільки сантиметрів вище, пам’ятаєш?':L('placeSecond'),'point');
   let d=null,pull=0,missed=false;const tail=()=>{const f=(s.num===2?B:I)['pos:'+pos];return f?px(f.tail):PX(pos)};
   const good=()=>s.num===1?pos===TOP:pos!==5;
   const lab=()=>{if(leg)return chip(['гомілка','під коліном','на коліні','просто на плямі','стегно','стегно, вище','якнайвище, біля паху'][pos],pos===6?'ok':pos<4?'bad':'');if(s.num===2)return chip(pos===5?'на лікті':'вище першого',pos===5?'bad':'ok');const c=I.cm[pos];chip(pos===5?'на лікті':c===0?'на рані':Math.round(Math.abs(c))+' см '+(c<0?'нижче':'вище')+' рани',pos===5||c<=0?'bad':'')};
   lab();
   function hint(){
    if(dead||s.phase!=='place'||s.over)return;
    const a=tail();
    if(good()){
     guide.aim(a,[Math.max(20,a[0]-96),Math.min(960,a[1]+134)],true);
     status('Потягни за червоний кінчик');
    }else{
     const points=nPos(),idx=points.indexOf(pos);
     const dest=missed?(s.num===2?4:TOP):points[idx===points.length-1?idx-1:idx+1];
     guide.aim(PX(pos),PX(dest));status('Тягни за чорну частину');
    }
   }
   hint();
   box.onpointerdown=e=>{
    if(d||e.isPrimary===false||e.button!==0)return;
    const p=R.pt(e),t=tail(),q=PX(pos);
    const dt=Math.hypot(p.x-t[0],p.y-t[1]),dq=Math.hypot(p.x-q[0],p.y-q[1]);
    e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}
    clearTimeout(late);guide.clear();
    const touch=Math.max(75,22000/R.cv.getBoundingClientRect().width);
    if(dt<touch&&dt<dq){d={m:'pull',id:e.pointerId,x:p.x,y:p.y,ok:false};status('Тягни вниз і вліво')}
    else{d={m:'move',id:e.pointerId};mv(p)}
   };
   function mv(p){
    let b=pos,bd=1e9;
    for(const i of nPos()){const q=PX(i),k=Math.hypot(p.x-q[0],p.y-q[1]);if(k<bd){bd=k;b=i}}
    if(b!==pos&&bd<260){pos=b;s.tq=nm('pos',pos);buzz(pos===JOINT?[12,30,12]:10);lab()}
   }
   box.onpointermove=e=>{
    if(!d||d.id!==e.pointerId)return;
    const p=R.pt(e);if(d.m==='move')return mv(p);
    pull=Math.max(0,(p.y-d.y)*.8+(d.x-p.x)*.6);
    if(Math.floor(pull/22)!==d.k){d.k=Math.floor(pull/22);buzz(6)}
    status('Натяг стрічки у грі · '+Math.min(100,Math.round(pull/95*100))+'%');
    if(pull>95&&!d.ok){d.ok=true;
     if(!good()){d=null;missed=true;status('Зміни положення турнікета');late=setTimeout(hint,1100);if(leg)return pos===2?err('Турнікет на коліні','На суглобі судину не перетиснути. Зсунь угору, на стегно.','Якомога вище на стегні'):pos<3?err('Турнікет на гомілці','Якщо рана на стегні, турнікет опиниться нижче неї.','Якомога вище на стегні'):pos===3?err('Турнікет на плямі','Рана десь під ним. Перекривати треба вище.','Якомога вище на стегні'):err('Турнікет посеред стегна','Рани не видно: вона може бути й вище. Тягни до паху.','Якомога вище на стегні');const c=I.cm[pos];return pos===5?err('Турнікет на лікті','На суглобі кістки не дають перетиснути судину. Зсунь його з ліктя.','5–7 см вище рани, не на суглоб'):c<=0?err('Турнікет на рані або нижче','Кров іде від плеча до кисті: перекривати треба вище рани.','5–7 см вище рани'):c<5?err('Турнікет надто близько до рани','Це лише '+Math.round(c)+' см. Відступи 5–7 см від краю рани.','5–7 см вище рани'):err('Турнікет надто високо при видимій рані','Рану видно, тож за алгоритмом відступаємо 5–7 см. Якомога вище накладаємо, коли рани не видно.','5–7 см вище рани')}
     d=null;s.tq=nm('belt',pos);s.want=.7;buzz([30,40,30]);SND.tap();pop('Стрічка щільно');say(L('beltOk'),'ok');turn()}};
   box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{if(d&&d.id===e.pointerId){d=null;hint()}}
  }
  // ---------- 4. вороток ----------
  function turn(){
   s.phase='turn';phase('turn');task('Поверни вороток','Веди пальцем по колу, доки кільце не стане зеленим.');
   const info=(s.num===2?B:I)['belt:'+pos],eff=s.num===2?10:kind==='double'?99:effort;let told=0;
   guide.turn(px(info.rod));
   disarm=Real.windlass({box,R,C:px(info.rod),eff,chip,pop,
    progress(v){
     guide.update(v);
     status(v.canRelease?'Відпусти, щоб зафіксувати':v.held?'Крути далі, не відривай палець':'Почни на пунктирному колі',v.canRelease);
    },
    miss(){status('Торкнися пунктирного кільця')},
    cancel(){status('Дотик перервався. Почни знову.');task('Обводь кільце пальцем','Відпусти, коли воно стане зеленим.')},

    set(k,up){s.tq=k===0?nm('belt',pos):k===18?nm('lock',pos):`${s.num===2?'b_':''}turn_${pos}_${K(k)}`;s.want=k>=eff?0:kind==='double'&&s.num===1?Math.max(.35,.7-k*.02):Math.max(.12,.7*(1-k/eff));if(k===0)told=0;
     if(k>=eff&&up&&told<2){told=2;buzz([40,50,60]);say('Зелене кільце означає, що вороток можна зафіксувати.','point')}else if(up&&told<1&&k>=5){told=1;say(L('turnMore'),'point')}},
    lost(){task('Поверни вороток','Веди пальцем по колу, доки кільце не стане зеленим.');say('Вороток розкрутився. Наступного разу дочекайся сигналу й відпусти.','point')},
    lock(){s.tq=nm('lock',pos);buzz([20,40,20]);SND.tap();pop('Зафіксовано');check()}})}
  function check(){s.phase='check';phase('check');task(leg?'Подивись на пляму й калюжу':'Подивись на рану',leg?'Торкнись плями: чи росте вона далі?':'Торкнись рани: чи справді кров не йде?');say(L('locked'),'point');guide.mark(wound);
   box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-wound[0],p.y-wound[1])>150)return;box.onpointerdown=null;guide.clear();Hint.clear();
    if(kind==='double'&&s.num===1){phase('second');s.cover=null;buzz([200]);pop('Кров іде','bad');say(L('stillBleeding'),'bad');task('Затягнуто до упору, а кров іде. Що робиш?','');
     acts(shuf([['Другий турнікет вище першого',()=>{acts();s.num=2;s.first=true;s.tq=null;place()}],['Зняти й накласти цей самий заново',()=>err('Знято перший турнікет','Перший не знімають і не послаблюють: він стримує частину крові.','Другий вище першого')],['Чекати на бригаду, вони вже їдуть',()=>err('Очікування при кровотечі',L('waitBleed'),'Другий турнікет вище першого')]]));return}
    s.want=0;s.cover=null;buzz([30,40,30]);pop('Сухо');record()}}
  function record(){s.phase='time';phase('time');const d=new Date(),hh=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
   task('Запиши час накладання','На годиннику '+hh+'. Введи чотири цифри.');say(L('record'),'ok');
   $r('Act').innerHTML=`<label class="rlTime"><span>Час</span><input class="fld" id="rlT" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="${hh.replace(/\d/g,'0')}"></label><button class="cta" id="rlSave">Записати на турнікеті</button>`;
   $r('T').onkeydown=e=>{if(e.key==='Enter')$r('Save').click()};
   $r('Save').onclick=()=>{const v=$r('T').value.replace(/\D/g,'');if(v!==hh.replace(':','')){say(L('timeWrong'),'point');buzz([15,40,15]);$r('T').focus();return}
    acts();s.tq=nm('time',pos);SND.tap();buzz(30);pop('Т '+hh);done(s.num===2?'Двома турнікетами':'Турнікет тут рятує життя',leg?'Рани не видно, тому турнікет наклали якомога вище, поверх одягу. Не послаблюй його до передачі бригаді.':'Серветка промокла наскрізь, тож знадобився турнікет. Не послаблюй його до передачі бригаді й стеж, чи не відновилась кровотеча.')}}
  function done(t,why){s.over=true;release();phase('done');tray();acts();SND.ok();flash('ok');task(t,why);if(onDone)return onDone();const lastC=ci+1>=cases.length;
   if(lastC){stepOkDone=true;say(s.num===2?L('doneTwo'):small?'Пальці теплі й рухаються. Добре, що ти це перевіри{в|ла}.':L('doneOne'),'ok');
    nextButton('Спершу прямий тиск. Якщо він допоміг, наклади тиснучу пов’язку. Якщо вона промокає наскрізь, наклади турнікет на 5–7 см вище видимої рани, поза суглобом. Якщо рани не видно, наклади його якомога вище. Якщо кровотеча триває, наклади другий турнікет вище першого. Запиши час і не послаблюй турнікет.')}
   else{say(small?'Тут упоралися. Подивись, що в сусіда.':'Є. А поруч ще один постраждалий.','ok');const a=$r('Act');a.innerHTML='<button class="cta">До другого постраждалого →</button>';a.firstChild.onclick=()=>{acts();need('look:'+cases[ci+1],()=>{ci++;run()})}}}
  look();
  window.__tq3={s,R,kind,leg,get pos(){return pos},effort};
 }
}
if(typeof band==='function'){band=tqReal}
