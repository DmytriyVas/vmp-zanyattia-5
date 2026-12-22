// Станція 2. Раптова зупинка кровообігу: СЛР і АЗД (наказ МОЗ № 441, порядок 1)
import * as THREE from 'three';
import {E,$,camTo,pick,rayT,toScreen,ghost,ghostOff,SND,buzz,tone} from './engine.js';
import {Max,pickL} from './coach.js';
export const CPR={id:'cpr',n:2,title:'Зупинка серця: СЛР і АЗД',sub:'Манекен · глибина і темп · дефібрилятор'};

const Y={shallow:['Глибше! Це не масаж спини, це СЕРЦЕ треба стиснути! 5–6 сантиметрів!','Лоскочеш?! Тисни на 5–6 см!'],
  deep:['Обережно! Глибше 6 см — ламаєш ребра без користі!'],slow:['Повільно! Сто — сто двадцять за хвилину! Як «Stayin\' Alive»!'],fast:['Куди женеш?! Серце не встигає наповнитись! Повільніше!'],
  pause:['Чого стоїмо?! Без натискань мозок помирає! Тисни!'],touch:['РУКИ ГЕТЬ! Розряд пройде й через тебе!'],wrongHand:['Не туди! Центр грудей, нижня половина грудини!'],
  breathNormal:['«Нормальне»?! Це рідкі хрипи — агональне дихання! Це зупинка серця!'],callAll:['«Хтось»?! «Хтось» ніколи не дзвонить! Обери конкретну людину!']};

export function runCPR(ctx){
  const {man,mode,vit,ui,finish}=ctx;const P=man.parts;const train=mode==='train';
  const st={step:'safe',t:0,err:[],good:[],comp:[],cycle:0,count:0,pressT:0,lastRel:0,handsOn:false,depth:0,offT:0,maxOff:0,breaths:0,tilt:0,shirt:true,pads:0,aed:false,shockDone:false,lastAct:performance.now(),agon:0};
  const CH=new THREE.Vector3(-.38,.27,.0);           // центр грудей (нижня половина грудини)
  // руки рятувальника (сині рукавички)
  const glove=new THREE.MeshStandardMaterial({color:0x3f6fd0,roughness:.5});
  const hands=new THREE.Group();const h1=new THREE.Mesh(new THREE.BoxGeometry(.09,.03,.075),glove),h2=h1.clone();h2.position.y=.032;h2.rotation.y=.5;hands.add(h1,h2);
  for(const z of[-.04,.04]){const fa=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.35,12),new THREE.MeshStandardMaterial({color:0x2b3a4c,roughness:.8}));fa.position.set(.02,.2,z*.6);fa.rotation.z=.15;hands.add(fa)}
  hands.visible=false;hands.position.copy(CH).add(new THREE.Vector3(0,.02,0));hands.traverse(o=>o.castShadow=true);E.S.add(hands);
  // маска
  const mask=new THREE.Mesh(new THREE.SphereGeometry(.05,20,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xd9eef5,transparent:true,opacity:.7,roughness:.2}));
  mask.scale.set(1.1,.6,.9);mask.visible=false;E.S.add(mask);
  // АЗД
  const aed=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.26,.08,.2),new THREE.MeshStandardMaterial({color:0xf2c418,roughness:.45}));aed.add(body);
  const scr=new THREE.Mesh(new THREE.BoxGeometry(.1,.01,.06),new THREE.MeshStandardMaterial({color:0x101418,roughness:.3}));scr.position.set(-.05,.045,-.03);aed.add(scr);
  const btnM=new THREE.MeshStandardMaterial({color:0x22aa55,emissive:0x000000});const pwr=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.012,20),btnM);pwr.position.set(.07,.045,-.04);aed.add(pwr);
  const shM=new THREE.MeshStandardMaterial({color:0xd02020,emissive:0x000000});const shock=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.012,20),shM);shock.position.set(.07,.045,.05);aed.add(shock);
  aed.position.set(-.45,.04,.42);aed.rotation.y=-.3;aed.visible=false;aed.traverse(o=>o.castShadow=true);E.S.add(aed);
  const padM=new THREE.MeshStandardMaterial({color:0xf3f3f0,roughness:.7});const pads=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.006,.075),padM);m.visible=false;m.castShadow=true;E.S.add(m);return m});
  const PADT=[new THREE.Vector3(-.5,.265,.075),new THREE.Vector3(-.3,.2,-.17)];   // справа під ключицею, ліворуч збоку
  const padGhost=PADT.map(p=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.004,.075),new THREE.MeshBasicMaterial({color:0x4cc38a,transparent:true,opacity:.45,depthTest:false}));m.position.copy(p);m.visible=false;E.S.add(m);return m});
  // панель якості СЛР
  const pan=document.createElement('div');pan.id='qcpr';pan.innerHTML='<div class="qn"><b id="qN">0</b><span>/30</span></div><div class="qg"><i id="qD"></i><em></em></div><div class="qr"><span>темп</span><b id="qR">—</b></div><div class="qr"><span>глибина</span><b id="qC">—</b></div>';
  pan.hidden=true;$('#hud').appendChild(pan);
  const upPan=()=>{$('#qN').textContent=st.count;const d=st.depth;$('#qD').style.height=Math.min(100,d/8*100)+'%';$('#qD').style.background=d>=5&&d<=6.2?'#4cc38a':d>6.2?'#ff5a4f':'#ffc24a';
    const L=st.comp.slice(-6);if(L.length>2){const iv=(L[L.length-1].t-L[0].t)/(L.length-1);const r=Math.round(60/iv);$('#qR').textContent=r;$('#qR').style.color=r>=100&&r<=120?'#4cc38a':'#ffc24a'}
    const ld=st.comp[st.comp.length-1];if(ld){$('#qC').textContent=ld.d.toFixed(1)+' см';$('#qC').style.color=ld.d>=5&&ld.d<=6.2?'#4cc38a':'#ffc24a'}};

  // ---- анімації тіла
  const T0={sx:P.torso.scale.x,ks:P.torsoSkin.scale.x,ty:P.torso.position.y};
  let breathAnim=0,agonT=3;
  const tick=dt=>{st.t+=dt;vit.t=st.t;
    // агональні вдихи до початку СЛР
    if(st.step==='breath'||st.step==='check'||st.step==='call'||st.step==='resp'||st.step==='safe'||st.step==='airway'){agonT-=dt;if(agonT<0){agonT=5+Math.random()*2;breathAnim=1;st.agon++}}
    breathAnim=Math.max(0,breathAnim-dt*1.4);
    const comp=st.handsOn?st.depth/6:0;const k=1-comp*.22+breathAnim*.05;
    P.torso.scale.x=T0.sx*k;P.torsoSkin.scale.x=T0.ks*k;
    if(hands.visible)hands.position.y=CH.y+.02-comp*.03+(st.handsOn?0:.03);
    P.head.rotation.z=st.tilt*.45;mask.position.copy(P.head.position).add(new THREE.Vector3(.06,.1,0));
    if(st.step==='comp'||st.step==='comp2'){if(!st.handsOn){st.offT+=dt;if(st.offT>3&&!st.pauseYell){st.pauseYell=1;Max.yell(pickL(Y.pause))}}}
    if(st.analyzing){st.anT+=dt;if(st.handsOn){st.handsOn=false;st.err.push('Торкався пацієнта під час аналізу ритму');Max.yell(pickL(Y.touch))}
      if(st.anT>3&&!st.shockReady){st.shockReady=true;say('Рекомендовано розряд. Натисніть миготливу кнопку!');tools()}
      if(st.shockReady)shM.emissive.setHex(Math.floor(st.t*4)%2?0x880000:0)}
    // показник «крововтрати» тут не потрібен — показуємо мозок без кисню
    vit.noflow=(vit.noflow||0)+((st.step==='comp'||st.step==='comp2')?0:dt);
  };E.tick.push(tick);
  const say=t=>{ui.tip('🔊 АЗД: «'+t+'»','');tone(880,.15,'square',.04)};

  // ---- кроки
  const S={
    safe:{h:'Безпека',tip:'Чоловік упав у коридорі. Перш ніж підійти — оціни безпеку.',cam:[[.05,1.45,1.25],[-.15,.08,0]],max:'Хтось упав! Стоп — спершу роззирнись: дроти, вогонь, транспорт? Тоді підходь.',
      btns:[['Безпечно — підходжу','ok']]},
    resp:{h:'Свідомість',tip:'Тапни на плече — струсни і гукни «Ви мене чуєте?»',cam:[[-.35,.85,.85],[-.45,.12,0]],max:'Струсни за плечі й гукни. Голосно!',
      show:()=>ghost([new THREE.Vector3(-.52,.25,.17),new THREE.Vector3(-.5,.25,.12)])},
    call:{h:'Допомога',tip:'Не реагує. Поклич допомогу.',cam:[[-.35,.85,.85],[-.45,.12,0]],max:'Не реагує! Клич допомогу — але правильно!',
      btns:[['«Хтось, викличте швидку!»','all'],['«Ви, в червоній куртці: 103 і несіть АЗД!»','one']]},
    airway:{h:'Дихальні шляхи',tip:'Закинь голову: проведи пальцем від лоба до потилиці.',sub:'Одна рука на лобі, двома пальцями підніми підборіддя.',cam:[[-.5,.62,.6],[-.75,.12,0]],max:'Відкрий дихальні шляхи — закинь голову!',
      show:()=>ghost([new THREE.Vector3(-.78,.26,0),new THREE.Vector3(-.9,.24,0)])},
    check:{h:'Дихання ≤ 10 с',tip:'Тримай «Дивлюсь-слухаю» і стеж за грудьми. Потім вирішуй.',sub:'Рідкі хрипкі вдихи — не нормальне дихання.',cam:[[-.38,.85,.8],[-.6,.13,0]],max:'Дивись на груди, слухай, відчувай щокою. Не довше 10 секунд!'},
    shirt:{h:'Звільни груди',tip:'Проведи пальцем вздовж грудей — розріж футболку.',cam:[[-.3,.85,.85],[-.4,.15,0]],max:'Дихання ненормальне — це зупинка! Звільни груди, швидко!',
      show:()=>ghost([new THREE.Vector3(-.6,.29,0),new THREE.Vector3(-.15,.27,0)])},
    hands:{h:'Руки на груди',tip:'Тапни в центр грудей — нижня половина грудини.',cam:[[-.25,.85,.75],[-.38,.15,0]],max:'Центр грудей! Долоня на долоню, лікті прямі!',show:()=>ghost([CH,CH],{ms:900})},
    comp:{h:'30 натискань',tip:'Натискай і веди пальцем ВНИЗ: що довший рух — то глибше. Ціль 5–6 см, 100–120/хв.',sub:'Відпускай повністю — груди мають розправитись.',cam:[[-.2,.9,.8],[-.38,.15,0]],max:'Тисни! Сильно й швидко — під «Stayin\' Alive»!',
      show:()=>{const a=toScreen(CH);ghost([a,{x:a.x,y:a.y+120},a],{world:false,ms:600,loops:4})}},
    breaths:{h:'2 вдихи',tip:'Тапни на маску двічі — кожен вдих ~1 с, груди мають піднятись.',cam:[[-.55,.7,.7],[-.7,.15,0]],max:'Два вдихи через маску! Голова закинута!',show:()=>ghost([P.head.position.clone().add(new THREE.Vector3(.06,.12,0)),P.head.position.clone().add(new THREE.Vector3(.06,.12,0))],{ms:800})},
    pads:{h:'Електроди АЗД',tip:'АЗД принесли й увімкнули. Перетягни електроди: праворуч під ключицю, ліворуч збоку.',cam:[[-.2,1.05,.95],[-.4,.12,.05]],max:'Дефібрилятор! Електроди — на голі груди, як на малюнку!'},
    shock:{h:'Аналіз і розряд',tip:'',cam:[[-.2,1.05,.95],[-.4,.12,.05]],max:'Руки геть від пацієнта! Нехай АЗД аналізує.'},
    comp2:{h:'Одразу натискання',tip:'Після розряду — НЕГАЙНО знову 30 натискань.',sub:'Не перевіряй пульс — продовжуй.',cam:[[-.2,.9,.8],[-.38,.15,0]],max:'Розряд був — НЕ чекай! Одразу тисни!'}
  };
  function go(step){st.step=step;const d=S[step];ui.head(CPR.title,d.h);ui.tip(train||['safe','call','check'].includes(step)?d.tip:'',train?(d.sub||''):'');camTo(...d.cam);if(train)Max.point(d.max);st.lastAct=performance.now();
    pan.hidden=!(step==='comp'||step==='comp2');if(step==='pads')aed.visible=true;hands.visible=step==='comp'||step==='comp2';tools();padGhost.forEach((g,i)=>g.visible=train&&step==='pads'&&!pads[i].visible);if(train&&d.show)setTimeout(d.show,1300);
    if(step==='check'){st.chk=0;st.chkOn=false}}
  function tools(){const d=S[st.step];const b=[];
    if(d.btns)d.btns.forEach(([t,k])=>b.push(`<button class="tb${k==='ok'||k==='one'?'':''}" data-k="${k}">${t}</button>`));
    if(st.step==='check')b.push(`<button class="tb hold" id="look">👁 Дивлюсь-слухаю</button><button class="tb" data-k="norm">Дихає нормально</button><button class="tb pri" data-k="abn">Не дихає нормально</button>`);
    if(st.step==='pads'&&!st.aed)b.push(`<button class="tb pri" id="aedOn">⚡ Увімкнути АЗД</button>`);
    if(st.step==='pads'&&st.aed)b.push(`<button class="tb" id="pad0" ${pads[0].visible?'disabled':''}>▭ Електрод 1</button><button class="tb" id="pad1" ${pads[1].visible?'disabled':''}>▭ Електрод 2</button>`);
    if(st.step==='shock'&&st.shockReady)b.push(`<button class="tb pri" id="shockB">⚡ РОЗРЯД</button>`);
    if(d.show)b.push(`<button class="tb" id="show">👆 Покажи</button>`);
    ui.tools(b.join(''));
    document.querySelectorAll('#tools [data-k]').forEach(x=>x.onclick=()=>choose(x.dataset.k));
    const sh=$('#show');if(sh)sh.onclick=()=>d.show();
    const lk=$('#look');if(lk){lk.onpointerdown=e=>{e.preventDefault();st.chkOn=true;st.chk0=performance.now()/1000;lk.classList.add('pri')};lk.onpointerup=lk.onpointerleave=()=>{if(st.chkOn){st.chk+=performance.now()/1000-st.chk0;st.chkOn=false;lk.classList.remove('pri')}}}
    const ao=$('#aedOn');if(ao)ao.onclick=()=>{st.aed=true;btnM.emissive.setHex(0x22aa55);say('Наклейте електроди на оголені груди пацієнта');tools();padGhost.forEach((g,i)=>g.visible=train&&!pads[i].visible)};
    for(const i of[0,1]){const b=$('#pad'+i);if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();drag={kind:'pad',i}})}
    const sb=$('#shockB');if(sb)sb.onclick=doShock}
  function choose(k){st.lastAct=performance.now();
    if(st.step==='safe'){SND.click();go('resp')}
    else if(st.step==='call'){if(k==='all'){err('Звернувся «до всіх» замість конкретної людини');Max.yell(pickL(Y.callAll))}else{SND.ok();st.good.push('Доручив конкретній людині 103 і АЗД');Max.say('Так! Конкретна людина, конкретне завдання.',2200);go('airway')}}
    else if(st.step==='check'){const tot=st.chk+(st.chkOn?performance.now()/1000-st.chk0:0);if(tot<3){Max.say('Ти навіть не подивився! Тримай «Дивлюсь-слухаю» кілька секунд.',2600);return}
      if(k==='norm'){err('Агональне дихання прийнято за нормальне');Max.yell(pickL(Y.breathNormal));return}
      if(tot>11){err('Перевірка дихання довша за 10 с');Max.say('Правильно, але довше 10 секунд — це втрачений час!',2600)}else st.good.push('Розпізнав зупинку кровообігу за '+tot.toFixed(0)+' с');
      SND.ok();go('shirt')}}
  function err(t){st.err.push(t);SND.bad();buzz(60)}
  function doShock(){if(st.handsOn){Max.yell(pickL(Y.touch));return}SND.monkey();tone(120,.4,'sawtooth',.12);buzz([200]);shM.emissive.setHex(0);st.analyzing=false;st.shockReady=false;st.shockDone=true;
    P.torso.position.y+=.0;const jump=performance.now();const j=()=>{const k=(performance.now()-jump)/300;man.root.position.y=k<1?Math.sin(k*Math.PI)*.02:0;if(k<1)requestAnimationFrame(j)};j();
    st.good.push('Розряд безпечно: ніхто не торкався');say('Розряд нанесено. Почніть СЛР');st.offT=0;st.pauseYell=0;st.count=0;go('comp2')}

  // ---- жести
  let drag=null;const cv=$('#cv');
  const down=e=>{st.lastAct=performance.now();ghostOff();
    if(st.step==='resp'){const h=pick(e,[P.torso,P.armL.up,P.armR.up,P.head]);if(h&&h.point.x<-.38){SND.click();Max.say('«Ви мене чуєте?!» — тиша. Не реагує.',2200);st.good.push('Перевірив реакцію');setTimeout(()=>go('call'),900)}else Max.say('За ПЛЕЧІ струсни, не за ноги!',2000);return}
    if(st.step==='airway'){const h=pick(e,[P.head]);if(h)drag={kind:'tilt',x:e.clientX,y:e.clientY};return}
    if(st.step==='shirt'){if(pick(e,[P.torso]))drag={kind:'cut',min:9,max:-9};return}
    if(st.step==='hands'){const h=pick(e,[P.torsoSkin,P.torso]);if(!h)return;const d=h.point.distanceTo(CH);if(d<.07){hands.visible=true;SND.click();st.good.push('Руки — у центрі грудей');go('comp')}else{err('Руки не в центрі грудей');Max.yell(pickL(Y.wrongHand))}return}
    if(st.step==='comp'||st.step==='comp2'){drag={kind:'press',y:e.clientY,t:st.t};st.handsOn=true;st.depth=0;if(st.offT>st.maxOff)st.maxOff=st.offT;st.offT=0;st.pauseYell=0;return}
    if(st.step==='breaths'){const h=pick(e,[P.head,mask]);if(st.breaths===0)st.bT=st.t;if(!h)return;if(st.tilt<.6){Max.yell('Голова не закинута — повітря йде в шлунок! Закинь голову!');st.tilt=1;return}
      mask.visible=true;st.breaths++;breathAnim=1.6;tone(300,.6,'sine',.04,200);if(st.breaths>=2){st.breaths=0;st.step='wait';st.good.push('2 вдихи через маску');setTimeout(()=>{st.count=0;st.cycle++;if(st.cycle===1)go('pads');else end()},900)}return}
    if(st.step==='shock'&&(st.analyzing||st.shockReady)){err('Торкався пацієнта під час аналізу/розряду');Max.yell(pickL(Y.touch));return}};
  const move=e=>{if(!drag)return;
    if(drag.kind==='tilt'){if(e.clientX-drag.x< -30||Math.abs(e.clientY-drag.y)>30){st.tilt=1;drag=null;SND.ok();st.good.push('Відкрив дихальні шляхи');Max.say('Голову закинуто, підборіддя піднято.',2000);setTimeout(()=>go('check'),800)}}
    else if(drag.kind==='cut'){const t=rayT(e,new THREE.Vector3(-.62,.27,0),new THREE.Vector3(-.05,.27,0));drag.min=Math.min(drag.min,t);drag.max=Math.max(drag.max,t);if(drag.max-drag.min>.5){drag=null;P.torso.visible=false;P.torsoSkin.visible=true;SND.ok();setTimeout(()=>go('hands'),500)}}
    else if(drag.kind==='press'){const dy=Math.max(0,e.clientY-drag.y);st.depth=Math.min(8,dy/20)}
    else if(drag.kind==='pad'){const g=$('#ghost');}};
  const up=e=>{if(!drag)return;const d=drag;drag=null;
    if(d.kind==='press'){st.handsOn=false;let dep=st.depth;if(dep<.5)dep=2.2;st.depth=0;const c={t:st.t,d:dep};st.comp.push(c);st.count++;SND.click();buzz(15);
      const L=st.comp.slice(-5);const rate=L.length>3?60/((L[L.length-1].t-L[0].t)/(L.length-1)):110;
      if(st.count%6===0){if(dep<4.5){Max.yell(pickL(Y.shallow),2400)}else if(dep>6.5)Max.yell(pickL(Y.deep),2400);else if(rate<95)Max.yell(pickL(Y.slow),2400);else if(rate>130)Max.yell(pickL(Y.fast),2400)}
      upPan();if(st.count>=30){hands.visible=st.step!=='comp2';if(st.step==='comp'){go('breaths')}else{st.good.push('Після розряду одразу продовжив натискання');go('breaths')}}}
    if(d.kind==='pad'){ghostOff();const k=PADT[d.i];const ts=toScreen(k);const ds=Math.hypot(e.clientX-ts.x,e.clientY-ts.y);const h=pick(e,[P.torsoSkin,P.torso]);
      if(!h&&ds>60){Max.say('Електрод — на голу шкіру грудей.',2000);return}
      if(ds<55){pads[d.i].visible=true;pads[d.i].position.copy(k);if(d.i===1)pads[1].rotation.x=-.6;SND.click();padGhost[d.i].visible=false;tools();
        if(pads[0].visible&&pads[1].visible){st.good.push('Електроди АЗД розміщено правильно');hands.visible=false;go('shock');st.analyzing=true;st.anT=0;st.shockReady=false;say('Аналіз ритму. Не торкайтеся пацієнта')}}
      else{err('Електрод АЗД не на місці');Max.yell('Не туди! Один — праворуч під ключицю, другий — ліворуч збоку, під пахвою!')}}};
  // перетягування електрода — показуємо привид за пальцем
  const pmove=e=>{if(drag&&drag.kind==='pad'){const g=$('#ghost');g.classList.add('on');g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`}};
  cv.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointermove',pmove);addEventListener('pointerup',up);addEventListener('pointercancel',up);

  function end(){const L=st.comp;const good=L.filter(c=>c.d>=4.8&&c.d<=6.3).length;const pct=L.length?Math.round(good/L.length*100):0;
    const iv=[];for(let i=1;i<L.length;i++){const d=L[i].t-L[i-1].t;if(d<1.2)iv.push(d)}const rate=iv.length?Math.round(60/(iv.reduce((a,b)=>a+b,0)/iv.length)):0;
    const rosc=pct>=60&&rate>=95&&rate<=130&&st.maxOff<10&&st.shockDone;
    if(rosc){P.torso.visible=true;Max.yay('Він задихав! Ти повернув його! Тепер — бокове положення й чекати бригаду. 🍌',4000);breathAnim=1.5}
    else Max.say('Бригада приїхала й продовжує реанімацію. Подивись розбір — що покращити.',4000);
    st.good.push('Натискань у правильній глибині: '+pct+' %; середній темп '+rate+'/хв; найдовша пауза '+st.maxOff.toFixed(1)+' с');
    E.tick.splice(E.tick.indexOf(tick),1);setTimeout(()=>finish({win:true,title:rosc?'Серце запустилось':'Реанімацію продовжує бригада',t:st.t,loss:null,err:st.err,good:st.good,stopAt:null,custom:{'Глибина ок':pct+' %','Темп':rate+'/хв','Серце':rosc?'запустилось':'ні'},
      stars:(rosc&&!st.err.length)?3:(pct>=50&&st.err.length<=2)?2:1,note:'За кожну хвилину без СЛР шанс вижити падає на 7–10 %. Якісні натискання — 5–6 см, 100–120/хв, з повним розправленням грудей.'}),2600)}
  const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  vit.view=()=>[['Без натискань',fmt(vit.noflow||0),(vit.noflow||0)>20?'hot':'warm',Math.min(100,(vit.noflow||0)/60*100)],['Пульс','немає','hot'],['Натискань',String(st.comp.length),''],['Час',fmt(st.t),'']];
  window.__cpr={st,CH,PADT,P,go,mask};
  camTo(...S.safe.cam,.01);setTimeout(()=>go('safe'),600);
  return ()=>{cv.removeEventListener('pointerdown',down);removeEventListener('pointermove',move);removeEventListener('pointermove',pmove);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    const i=E.tick.indexOf(tick);if(i>=0)E.tick.splice(i,1);E.S.remove(hands,mask,aed,...pads,...padGhost);pan.remove();
    P.torso.visible=true;P.torsoSkin.visible=true;P.torso.scale.x=T0.sx;P.torsoSkin.scale.x=T0.ks;P.head.rotation.z=0;man.root.position.y=0;ghostOff()}
}
