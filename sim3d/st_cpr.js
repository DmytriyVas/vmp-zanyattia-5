// Станція 2. Раптова зупинка кровообігу: СЛР і АЗД (наказ МОЗ № 441, порядок 1).
// Фізика: груди — пружина з демпфером; коронарний перфузійний тиск (КПТ) накопичується від якісних натискань і падає в паузах.
import * as THREE from 'three';
import {E,$,camTo,pick,rayT,toScreen,ghostOff,SND,buzz,tone} from './engine.js?v=3';
import {Max,pickL} from './coach.js?v=3';
import {makeHand,tween,wait,qLook} from './hand.js?v=3';
import {makeGuide} from './guide.js?v=3';
export const CPR={id:'cpr',n:2,title:'Зупинка серця: СЛР і АЗД',sub:'Глибина й темп · тиск у серці · дефібрилятор'};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const Y={shallow:['Глибше! Це не масаж спини — серце треба СТИСНУТИ! 5–6 сантиметрів!','Лоскочеш?! Тисни на 5–6 см!'],deep:['Обережно! Глибше 6 см — ламаєш ребра без користі!'],
  slow:['Повільно! Сто — сто двадцять за хвилину! Як «Stayin\' Alive»!'],fast:['Куди женеш?! Серце не встигає наповнитись! Повільніше!'],
  pause:['Чого стоїмо?! Без натискань тиск у серці падає до нуля! ТИСНИ!'],touch:['РУКИ ГЕТЬ! Розряд пройде й через тебе!'],wrongHand:['Не туди! Центр грудей, нижня половина грудини!'],
  breathNormal:['«Нормальне»?! Це рідкі хрипи — агональне дихання! Це зупинка серця!'],callAll:['«Хтось»?! «Хтось» ніколи не дзвонить! Обери конкретну людину!']};

export function runCPR(ctx){
  const {man,mode,vit,ui,finish}=ctx;const P=man.parts;const exam=mode==='exam';
  const st={t:0,err:[],good:[],comp:[],count:0,handsOn:false,fd:0,d:0,v:0,cpp:0,cppMax:0,offT:0,maxOff:0,breaths:0,tilt:0,aed:false,analyzing:false,shockReady:false,shockDone:false,lastAct:performance.now(),chk:0,chkOn:false,cppAtShock:0};
  const CH=V(-.38,.268,0);
  // ---- 3D: руки, маска, АЗД, електроди
  const RH=makeHand(1.05),LH=makeHand(1.05);LH.scale.x*=-1;E.S.add(RH,LH);const rest=()=>{RH.visible=LH.visible=false};
  const handsOnChest=(depth=0)=>{RH.visible=LH.visible=true;RH.pose(.15,.1);LH.pose(.5,.3);const q=qLook(V(0,0,-1),V(0,1,0));
    RH.position.copy(CH).add(V(0,.03-depth*.006,.0));RH.quaternion.copy(q);LH.position.copy(CH).add(V(.005,.055-depth*.006,.0));LH.quaternion.copy(qLook(V(-.6,0,-.8)))};
  const mask=new THREE.Mesh(new THREE.SphereGeometry(.05,20,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xd9eef5,transparent:true,opacity:.75,roughness:.2}));mask.scale.set(1.1,.6,.9);mask.visible=false;E.S.add(mask);
  const aed=new THREE.Group();aed.add(new THREE.Mesh(new THREE.BoxGeometry(.26,.08,.2),new THREE.MeshStandardMaterial({color:0xf2c418,roughness:.45})));
  const scrM=new THREE.Mesh(new THREE.BoxGeometry(.1,.01,.06),new THREE.MeshStandardMaterial({color:0x101418,emissive:0x000000}));scrM.position.set(-.05,.045,-.03);aed.add(scrM);
  const btnM=new THREE.MeshStandardMaterial({color:0x22aa55,emissive:0x000000}),shM=new THREE.MeshStandardMaterial({color:0xd02020,emissive:0x000000});
  const pwr=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.012,20),btnM);pwr.position.set(.07,.045,-.04);aed.add(pwr);const shock=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.012,20),shM);shock.position.set(.07,.045,.05);aed.add(shock);
  aed.position.set(-.45,.04,.42);aed.rotation.y=-.3;aed.visible=false;aed.traverse(o=>o.castShadow=true);E.S.add(aed);
  const padM=new THREE.MeshStandardMaterial({color:0xf3f3f0,roughness:.7});const pads=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.006,.075),padM);m.visible=false;m.castShadow=true;E.S.add(m);return m});
  const PADT=[V(-.5,.262,.075),V(-.3,.2,-.17)];
  const placePad=(i,p)=>{pads[i].visible=true;pads[i].position.copy(p||PADT[i]);if(i===1)pads[1].rotation.x=-.6};
  // ---- панель якості СЛР + КПТ
  const pan=document.createElement('div');pan.id='qcpr';pan.innerHTML='<div class="qn"><b id="qN">0</b><span>/30</span></div><div class="qg"><i id="qD"></i><em></em></div><div class="qr"><span>темп</span><b id="qR">—</b></div><div class="qr"><span>глибина</span><b id="qC">—</b></div><div class="qr"><span>тиск у серці</span><b id="qP">0</b><i class="cpb"><em id="qPB"></em></i></div>';
  pan.hidden=true;$('#hud').appendChild(pan);
  const upPan=()=>{$('#qN').textContent=st.count;const d=st.d;$('#qD').style.height=Math.min(100,d/8*100)+'%';$('#qD').style.background=d>=5&&d<=6.2?'#4cc38a':d>6.2?'#ff5a4f':'#ffc24a';
    const L=st.comp.slice(-6);if(L.length>2){const r=Math.round(60/((L[L.length-1].t-L[0].t)/(L.length-1)));$('#qR').textContent=r;$('#qR').style.color=r>=100&&r<=120?'#4cc38a':'#ffc24a'}
    const ld=st.comp[st.comp.length-1];if(ld){$('#qC').textContent=ld.d.toFixed(1)+' см';$('#qC').style.color=ld.d>=5&&ld.d<=6.2?'#4cc38a':'#ffc24a'}
    $('#qP').textContent=Math.round(st.cpp)+' мм';$('#qP').style.color=st.cpp>=20?'#4cc38a':'#ffc24a';$('#qPB').style.width=Math.min(100,st.cpp/35*100)+'%'};
  // ---- фізика тіла
  const T0={sx:P.torso.scale.x,ks:P.torsoSkin.scale.x};let breathAnim=0,agonT=2.5;
  const compressing=()=>['comp','comp2'].includes(G.cur?.id);
  const tick=dt=>{st.t+=dt;vit.t=st.t;
    if(!st.started){agonT-=dt;if(agonT<0){agonT=5+Math.random()*2;breathAnim=1}}breathAnim=Math.max(0,breathAnim-dt*1.4);
    // пружина грудей: ціль = глибина пальця (поки тисне), інакше 0 (розправлення)
    const tgt=st.handsOn?st.fd:0;const a=180*(tgt-st.d)-18*st.v;st.v+=a*dt;st.d=Math.max(0,st.d+st.v*dt);
    const k=1-st.d/6*.22+breathAnim*.05;P.torso.scale.x=T0.sx*k;P.torsoSkin.scale.x=T0.ks*k;
    if(RH.visible&&compressing()&&!G.busy)handsOnChest(st.d);
    // КПТ падає без натискань (τ≈1,5 с), повільно — під час
    st.cpp*=Math.exp(-dt/(st.lastC&&st.t-st.lastC<.8?8:1.5));
    P.head.rotation.z=st.tilt*.45;mask.position.copy(P.head.position).add(V(.06,.1,0));
    if(compressing()&&!st.handsOn&&!G.busy&&mode!=='watch'){st.offT+=dt;if(st.offT>3&&!st.pauseYell){st.pauseYell=1;Max.yell(pickL(Y.pause))}}
    if(st.analyzing){st.anT+=dt;if(st.anT>3.2&&!st.shockReady){st.shockReady=true;say('Рекомендовано розряд. Натисніть миготливу кнопку!');tools()}}
    if(st.shockReady)shM.emissive.setHex(Math.floor(st.t*4)%2?0x990000:0);
    vit.noflow=(vit.noflow||0)+(st.cpp<8?dt:0);if(!pan.hidden)upPan()};
  E.tick.push(tick);
  const say=t=>{ui.tip('🔊 АЗД: «'+t+'»','');tone(880,.15,'square',.04)};
  // одне натискання (і для учня, і для демонстрації)
  function compress(dep){st.d=Math.max(st.d,0);const c={t:st.t,d:dep};st.comp.push(c);st.count++;st.lastC=st.t;
    const q=Math.max(0,Math.min(1.15,dep/5.5))*(dep>6.6?.85:1);st.cpp+=3.4*q*(1-st.cpp/42);st.cppMax=Math.max(st.cppMax,st.cpp);SND.click();buzz(12)}
  async function demoCompress(n,real){handsOnChest(0);for(let i=0;i<n;i++){st.handsOn=true;st.fd=5.6;await wait(270);st.handsOn=false;if(real)compress(5.6);else{st.cpp+=0}await wait(270)}st.handsOn=false}

  // ---- кроки
  const head=()=>P.head.position.clone();
  const steps=[
    {id:'safe',title:'Безпека',g:'choice',how:'Роззирнись і натисни «Безпечно — підходжу».',why:'Якщо постраждаєш ти — допомогти не буде кому. Дроти, вогонь, транспорт, обвал — спершу оціни.',
      say:'Хтось упав! Стоп — спершу роззирнись: дроти, вогонь, транспорт? Тоді підходь.',cam:[[.05,1.45,1.25],[-.15,.08,0]],
      demo:async real=>{await tween(1600,k=>{E.C.position.x=.05+Math.sin(k*Math.PI*2)*.25});if(real)SND.click()}},
    {id:'resp',title:'Перевір свідомість',g:'tap',how:'Тапни на плече — струсни й гукни «Ви мене чуєте?».',why:'Відповідає — людина жива й дихає. Не реагує — може бути зупинка серця.',
      say:'Струсни за плечі й гукни. Голосно!',cam:[[-.35,.85,.85],[-.45,.12,0]],target:()=>V(-.5,.25,.15),mk:.8,
      demo:async real=>{RH.visible=LH.visible=true;RH.pose(.5,.4);LH.pose(.5,.4);RH.quaternion.copy(qLook(V(0,-1,-.3)));LH.quaternion.copy(qLook(V(0,-1,.3)));
        await tween(1400,k=>{const s=Math.sin(k*30)*.012;RH.position.set(-.5+s,.29,.2);LH.position.set(-.5+s,.29,-.2);P.head.rotation.x=s*3});P.head.rotation.x=0;rest();if(real)Max.say('«Ви мене чуєте?!» — тиша.',1800)}},
    {id:'call',title:'Поклич допомогу',g:'choice',how:'Обери, як покликати.',why:'«Хтось, викличте швидку» — і ніхто не дзвонить: кожен думає, що подзвонить інший. Потрібна конкретна людина й конкретне завдання.',
      say:'Не реагує! Клич допомогу — але правильно!',cam:[[-.35,.85,.85],[-.45,.12,0]],btns:[['«Хтось, викличте швидку!»','all'],['«Ви, в червоній куртці: 103 і несіть АЗД!»','one']],
      demo:async real=>{Max.say('«Ви, в червоній куртці: дзвоніть 103 і несіть дефібрилятор!»',2400);await wait(2200)}},
    {id:'airway',title:'Відкрий дихальні шляхи',g:'swipe',how:'Проведи пальцем по лобі назад — закинеш голову.',why:'У непритомного язик западає й перекриває горло. Закинута голова й підняте підборіддя відкривають шлях повітрю.',
      say:'Відкрий дихальні шляхи — закинь голову!',cam:[[-.5,.62,.6],[-.75,.12,0]],target:()=>head().add(V(.02,.11,0)),mk:.7,
      demo:async real=>{RH.visible=LH.visible=true;RH.pose(.1,.1);LH.pose(.6,.7);RH.quaternion.copy(qLook(V(-1,0,0)));LH.quaternion.copy(qLook(V(-1,-.3,0)));
        const t0=st.tilt;await tween(1300,k=>{const h=head();RH.position.copy(h.clone().add(V(-.02,.1,0)));LH.position.copy(h.clone().add(V(.09,.07,.02)));st.tilt=real?k:Math.sin(k*Math.PI)});if(!real)st.tilt=t0;await wait(300);rest()}},
    {id:'check',title:'Перевір дихання ≤ 10 с',g:'hold',how:'Тримай «Дивлюсь-слухаю» і стеж за грудьми. Потім вирішуй.',why:'Рідкі хрипкі вдихи (агональне дихання) — це НЕ дихання, а ознака зупинки серця. Сумнів = не дихає.',
      say:'Дивись на груди, слухай, відчувай щокою. Не довше 10 секунд!',cam:[[-.38,.85,.8],[-.6,.13,0]],btns:[['norm','Дихає нормально'],['abn','Не дихає нормально']],
      demo:async real=>{breathAnim=1.2;Max.say('Раз… два… — хрип… тиша… Це агональне дихання. Не нормальне!',3000);await wait(3200)}},
    {id:'shirt',title:'Звільни груди',g:'swipe',how:'Проведи пальцем уздовж грудей — розріж футболку.',why:'Руки й електроди дефібрилятора — тільки на голу шкіру. Одяг заважає й ховає орієнтири.',
      say:'Це зупинка! Звільни груди — швидко!',cam:[[-.3,.85,.85],[-.4,.15,0]],target:()=>V(-.6,.29,0),mk:.8,
      demo:async real=>{RH.visible=true;RH.pose(.2,.2);RH.quaternion.copy(qLook(V(1,0,0)));await tween(1000,k=>RH.position.set(-.6+k*.45,.32,0));if(real){P.torso.visible=false;SND.ok()}rest()}},
    {id:'hands',title:'Руки на груди',g:'tap',how:'Тапни в центр грудей — на нижню половину грудини.',why:'Саме тут між грудиною і хребтом лежить серце. Вище — неефективно, нижче — травмуєш печінку.',
      say:'Центр грудей! Долоня на долоню, лікті прямі!',cam:[[-.25,.85,.75],[-.38,.15,0]],target:()=>CH.clone(),mk:.9,
      demo:async real=>{RH.visible=LH.visible=true;const p0=CH.clone().add(V(.2,.25,.2));RH.position.copy(p0);LH.position.copy(p0);await tween(800,k=>{handsOnChest(0);const f=1-k;RH.position.add(V(.2,.25,.2).multiplyScalar(f));LH.position.add(V(.2,.25,.2).multiplyScalar(f))});if(!real)rest()}},
    {id:'comp',title:'30 натискань',g:'down',how:'Натискай і веди пальцем ВНИЗ: що довший рух — то глибше. Ціль 5–6 см, 100–120 за хвилину. Відпускай повністю.',why:'Натискання — це штучне серце. Кожне якісне натискання підіймає тиск у серці. Пауза — і тиск падає до нуля.',
      say:'Тисни! Сильно й швидко — під «Stayin\' Alive»! Дивись, як росте тиск у серці праворуч.',cam:[[-.2,.9,.8],[-.38,.15,0]],target:()=>CH.clone(),mk:.9,
      enter:()=>{pan.hidden=false;st.started=true;handsOnChest(0);st.count=0},
      demo:async real=>{if(real){await demoCompress(30,true)}else{const c=st.count;await demoCompress(6,false);st.count=c}}},
    {id:'breaths',title:'2 вдихи',g:'tap',how:'Тапни на обличчя двічі — 2 вдихи через маску, кожен ~1 с.',why:'Повітря несе кисень у легені. Без захисної маски можна робити лише натискання.',
      say:'Два вдихи через маску! Голова закинута!',cam:[[-.55,.7,.7],[-.7,.15,0]],target:()=>head().add(V(.06,.12,0)),mk:.7,
      enter:()=>{pan.hidden=true;rest()},
      demo:async real=>{mask.visible=true;for(let i=0;i<2;i++){breathAnim=1.6;tone(300,.6,'sine',.04,200);await wait(1200)}if(!real)mask.visible=false}},
    {id:'pads',title:'Електроди АЗД',g:'drag',how:'АЗД принесли. Натисни «Увімкнути», потім перетягни електроди: праворуч під ключицю, ліворуч збоку під пахву.',why:'Струм має пройти крізь серце — від правого плеча до лівого боку.',
      say:'Дефібрилятор! Електроди — на голі груди, по діагоналі через серце!',cam:[[-.2,1.05,.95],[-.4,.12,.05]],target:()=>PADT[pads[0].visible?1:0].clone(),
      enter:()=>{aed.visible=true;mask.visible=false},
      demo:async real=>{btnM.emissive.setHex(0x22aa55);for(const i of[0,1]){const from=aed.position.clone().add(V(0,.1,0));pads[i].visible=true;await tween(700,k=>pads[i].position.lerpVectors(from,PADT[i],k));if(i===1)pads[1].rotation.x=-.6}
        if(real){st.aed=true;SND.click()}else{await wait(500);pads.forEach(p=>p.visible=false)}}},
    {id:'shock',title:'Аналіз і розряд',g:'tap',how:'Під час аналізу НЕ торкайся пацієнта. Потім натисни миготливу кнопку «РОЗРЯД».',why:'АЗД сам визначає ритм. Будь-який дотик спотворює аналіз, а під час розряду струм піде через тебе.',
      say:'Руки геть від пацієнта! Нехай АЗД аналізує.',cam:[[-.2,1.05,.95],[-.4,.12,.05]],
      enter:()=>{rest();st.analyzing=true;st.anT=0;st.shockReady=false;say('Аналіз ритму. Не торкайтеся пацієнта')},
      demo:async real=>{if(!st.shockReady){await wait(3400)}if(real)doShock();else await wait(600)}},
    {id:'comp2',title:'Одразу натискання',g:'down',how:'Після розряду — НЕГАЙНО ще 30 натискань. Пульс не перевіряй.',why:'Після розряду серце кілька хвилин слабке. Натискання допомагають йому «завестись».',
      say:'Розряд був — НЕ чекай! Одразу тисни!',cam:[[-.2,.9,.8],[-.38,.15,0]],target:()=>CH.clone(),mk:.9,
      enter:()=>{pan.hidden=false;handsOnChest(0);st.count=0},
      demo:async real=>{if(real)await demoCompress(30,true);else{const c=st.count;await demoCompress(6,false);st.count=c}}}
  ];
  // кнопки кроку
  function tools(){const s=G.cur;const b=[];if(!s){ui.tools('');return}
    if(mode!=='watch'){
      if(s.id==='safe')b.push(`<button class="tb pri" data-k="ok">Безпечно — підходжу</button>`);
      if(s.id==='call')s.btns.forEach(([t,k])=>b.push(`<button class="tb" data-k="${k}">${t}</button>`));
      if(s.id==='check')b.push(`<button class="tb hold" id="look">👁 Дивлюсь-слухаю</button><button class="tb" data-k="norm">Дихає нормально</button><button class="tb pri" data-k="abn">Не дихає нормально</button>`);
      if(s.id==='pads'&&!st.aed)b.push(`<button class="tb pri" id="aedOn">⚡ Увімкнути АЗД</button>`);
      if(s.id==='pads'&&st.aed)b.push(`<button class="tb" id="pad0" ${pads[0].visible?'disabled':''}>▭ Електрод 1</button><button class="tb" id="pad1" ${pads[1].visible?'disabled':''}>▭ Електрод 2</button>`);
      if(s.id==='shock'&&st.shockReady)b.push(`<button class="tb pri" id="shockB">⚡ РОЗРЯД</button>`)}
    ui.tools(b.join(''));
    document.querySelectorAll('#tools [data-k]').forEach(x=>x.onclick=()=>choose(x.dataset.k));
    const lk=$('#look');if(lk){lk.onpointerdown=e=>{e.preventDefault();st.chkOn=true;st.chk0=performance.now()/1000;lk.classList.add('pri')};lk.onpointerup=lk.onpointerleave=()=>{if(st.chkOn){st.chk+=performance.now()/1000-st.chk0;st.chkOn=false;lk.classList.remove('pri')}}}
    const ao=$('#aedOn');if(ao)ao.onclick=()=>{st.aed=true;btnM.emissive.setHex(0x22aa55);say('Наклейте електроди на оголені груди пацієнта');tools()};
    for(const i of[0,1]){const x=$('#pad'+i);if(x)x.addEventListener('pointerdown',e=>{e.preventDefault();drag={kind:'pad',i}})}
    const sb=$('#shockB');if(sb)sb.onclick=doShock}
  function choose(k){st.lastAct=performance.now();const s=G.cur.id;
    if(s==='safe'){SND.click();G.done('safe')}
    else if(s==='call'){if(k==='all'){err('Звернувся «до всіх» замість конкретної людини');Max.yell(pickL(Y.callAll))}else{st.good.push('Доручив конкретній людині 103 і АЗД');G.done('call')}}
    else if(s==='check'){const tot=st.chk+(st.chkOn?performance.now()/1000-st.chk0:0);if(tot<2.5){Max.say('Ти навіть не подивився! Тримай «Дивлюсь-слухаю» кілька секунд.',2600);return}
      if(k==='norm'){err('Агональне дихання прийнято за нормальне');Max.yell(pickL(Y.breathNormal));return}
      if(tot>11){err('Перевірка дихання довша за 10 с');Max.say('Правильно, але довше 10 секунд — втрачений час!',2600)}else st.good.push(`Розпізнав зупинку кровообігу за ${tot.toFixed(0)} с`);G.done('check')}}
  function err(t){st.err.push(t);SND.bad();buzz(60)}
  function doShock(){if(st.handsOn){Max.yell(pickL(Y.touch));return}SND.monkey();tone(120,.4,'sawtooth',.12);buzz([200]);shM.emissive.setHex(0);st.analyzing=false;st.shockReady=false;st.shockDone=true;st.cppAtShock=st.cppMax;
    const j0=performance.now();const j=()=>{const k=(performance.now()-j0)/300;man.root.position.y=k<1?Math.sin(k*Math.PI)*.02:0;if(k<1)requestAnimationFrame(j)};j();
    st.good.push('Розряд безпечно: ніхто не торкався');say('Розряд нанесено. Почніть СЛР');st.offT=0;st.pauseYell=0;tools();if(mode!=='watch'&&G.cur.id==='shock')G.done('shock')}

  // ---- жести
  let drag=null;const cv=$('#cv');
  const pd=e=>{if(mode==='watch'||G.busy)return;st.lastAct=performance.now();ghostOff();const s=G.cur?.id;
    if(s==='resp'){const h=pick(e,[P.torso,P.armL.up,P.armR.up,P.head]);if(h&&h.point.x<-.38){SND.click();Max.say('«Ви мене чуєте?!» — тиша. Не реагує.',2000);st.good.push('Перевірив реакцію');G.done('resp')}else Max.say('За ПЛЕЧІ струсни, не за ноги!',2000);return}
    if(s==='airway'){if(pick(e,[P.head]))drag={kind:'tilt',x:e.clientX,y:e.clientY};return}
    if(s==='shirt'){if(pick(e,[P.torso]))drag={kind:'cut',min:9,max:-9};return}
    if(s==='hands'){const h=pick(e,[P.torsoSkin,P.torso]);if(!h)return;if(h.point.distanceTo(CH)<.07){handsOnChest(0);SND.click();st.good.push('Руки — у центрі грудей');G.done('hands')}else{err('Руки не в центрі грудей');Max.yell(pickL(Y.wrongHand))}return}
    if(s==='comp'||s==='comp2'){drag={kind:'press',y:e.clientY};st.handsOn=true;st.fd=0;if(st.offT>st.maxOff&&st.count>0)st.maxOff=st.offT;st.offT=0;st.pauseYell=0;return}
    if(s==='breaths'){if(!pick(e,[P.head,mask]))return;if(st.tilt<.6){Max.yell('Голова не закинута — повітря йде в шлунок! Закинь голову!');st.tilt=1;return}
      mask.visible=true;st.breaths++;breathAnim=1.6;tone(300,.6,'sine',.04,200);if(st.breaths>=2){st.breaths=0;st.good.push('2 вдихи через маску');G.done('breaths')}return}
    if(s==='shock'&&(st.analyzing||st.shockReady)){err('Торкався пацієнта під час аналізу/розряду');Max.yell(pickL(Y.touch))}};
  const pm=e=>{if(!drag)return;
    if(drag.kind==='tilt'){if(e.clientX-drag.x<-30||Math.abs(e.clientY-drag.y)>30){st.tilt=1;drag=null;SND.ok();st.good.push('Відкрив дихальні шляхи');G.done('airway')}}
    else if(drag.kind==='cut'){const t=rayT(e,V(-.62,.27,0),V(-.05,.27,0));drag.min=Math.min(drag.min,t);drag.max=Math.max(drag.max,t);if(drag.max-drag.min>.5){drag=null;P.torso.visible=false;SND.ok();G.done('shirt')}}
    else if(drag.kind==='press'){st.fd=Math.min(8,Math.max(0,e.clientY-drag.y)/20)}
    else if(drag.kind==='pad'){const g=$('#ghost');g.classList.add('on');g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`}};
  const pu=e=>{if(!drag)return;const d=drag;drag=null;
    if(d.kind==='press'){st.handsOn=false;let dep=st.fd<.5?2.2:st.fd;st.fd=0;compress(dep);
      const L=st.comp.slice(-5);const rate=L.length>3?60/((L[L.length-1].t-L[0].t)/(L.length-1)):110;
      if(st.count%6===0){if(dep<4.5)Max.yell(pickL(Y.shallow),2400);else if(dep>6.6)Max.yell(pickL(Y.deep),2400);else if(rate<95)Max.yell(pickL(Y.slow),2400);else if(rate>130)Max.yell(pickL(Y.fast),2400)}
      if(st.count>=30){const s=G.cur.id;if(s==='comp2')st.good.push('Після розряду одразу продовжив натискання');G.done(s)}}
    if(d.kind==='pad'){ghostOff();const k=PADT[d.i];const ts=toScreen(k);const ds=Math.hypot(e.clientX-ts.x,e.clientY-ts.y);
      if(ds<55){placePad(d.i);SND.click();tools();if(pads[0].visible&&pads[1].visible){st.good.push('Електроди АЗД розміщено правильно');G.done('pads')}}
      else if(pick(e,[P.torsoSkin,P.torso])){err('Електрод АЗД не на місці');Max.yell('Не туди! Один — праворуч під ключицю, другий — ліворуч збоку, під пахвою!')}
      else Max.say('Електрод — на голу шкіру грудей.',2000)}};
  cv.addEventListener('pointerdown',pd);addEventListener('pointermove',pm);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);

  const G=makeGuide({steps,mode,ui,station:CPR});
  const nx=G.next;G.next=async()=>{const p=nx();tools();await p;tools()};
  G.onEnd=()=>end();
  function end(){pan.hidden=true;const L=st.comp;const good=L.filter(c=>c.d>=4.8&&c.d<=6.4).length;const pct=L.length?Math.round(good/L.length*100):0;
    const iv=[];for(let i=1;i<L.length;i++){const d=L[i].t-L[i-1].t;if(d<1.2)iv.push(d)}const rate=iv.length?Math.round(60/(iv.reduce((a,b)=>a+b,0)/iv.length)):0;
    const rosc=st.cppAtShock>=18&&pct>=60&&st.maxOff<10&&st.shockDone;
    if(rosc){P.torso.visible=true;breathAnim=1.5;Max.yay('Він задихав! Тиск у серці був достатній — розряд спрацював! Тепер — бокове положення й чекати бригаду. 🍌',4200)}
    else Max.say(mode==='watch'?'Ось так виглядає якісна реанімація.':'Бригада приїхала й продовжує. Подивись розбір: що завадило серцю запуститись.',4000);
    st.good.push(`Натискань у правильній глибині: ${pct} %; темп ${rate}/хв; найдовша пауза ${st.maxOff.toFixed(1)} с; тиск у серці перед розрядом ${Math.round(st.cppAtShock)} мм рт. ст.`);
    const i=E.tick.indexOf(tick);if(i>=0)E.tick.splice(i,1);G.stop();
    setTimeout(()=>finish({win:true,watch:mode==='watch',title:rosc?'Серце запустилось':'Реанімацію продовжує бригада',t:st.t,loss:null,err:st.err,good:st.good,stopAt:null,
      custom:{'Глибина ок':pct+' %','Темп':rate+'/хв','Тиск у серці':Math.round(st.cppAtShock)+' мм','Серце':rosc?'запустилось':'ні'},
      stars:(rosc&&!st.err.length)?3:(rosc||pct>=50)&&st.err.length<=2?2:1,
      note:'Коронарний перфузійний тиск — тиск, що живить сам серцевий м\'яз. Він росте з кожним якісним натисканням і падає за 2–3 секунди паузи. Розряд частіше запускає серце, коли перед ним цей тиск вищий за ~20 мм рт. ст.'}),2600)}
  const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  vit.view=()=>[['Без кровотоку',fmt(vit.noflow||0),(vit.noflow||0)>20?'hot':'warm',Math.min(100,(vit.noflow||0)/60*100)],['Пульс','немає','hot'],['Натискань',String(st.comp.length),''],['Час',fmt(st.t),'']];
  window.__cpr={st,CH,PADT,P,G,mask};
  camTo([.05,1.45,1.25],[-.15,.08,0],.01);setTimeout(()=>G.next(),700);
  return ()=>{cv.removeEventListener('pointerdown',pd);removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu);
    const i=E.tick.indexOf(tick);if(i>=0)E.tick.splice(i,1);E.S.remove(RH,LH,mask,aed,...pads);pan.remove();G.stop();
    P.torso.visible=true;P.torsoSkin.visible=true;P.torso.scale.x=T0.sx;P.torsoSkin.scale.x=T0.ks;P.head.rotation.set(0,0,0);man.root.position.y=0;ghostOff()};
}
