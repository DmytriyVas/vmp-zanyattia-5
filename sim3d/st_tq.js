// Станція 1. Масивна кровотеча зі стегна: турнікет CAT.
// Фізика: тиск під турнікетом (мм рт. ст.) проти систолічного/діастолічного тиску пацієнта.
import * as THREE from 'three';
import {E,$,camTo,pick,rayT,toScreen,ghostOff,SND,buzz,optTex} from './engine.js?v=3';
import {axisAt,axisT,woundTexture} from './manikin.js?v=3';
import {Max,YELL,pickL} from './coach.js?v=3';
import {makeHand,tween,wait,handTo,qLook} from './hand.js?v=3';
import {makeGuide} from './guide.js?v=3';

const THIGH=.46,SHIN=.43,W_T=.62,W_S=W_T*THIGH;
export const TQ={id:'tq',n:1,title:'Масивна кровотеча',sub:'Стегно · турнікет CAT · тиск і кровотік'};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

export function runTQ(ctx){
  const {man,mode,vit,ui,finish}=ctx;const L=man.parts.legL;
  const st={tq:false,s:W_S-.06,strap:0,turns:0,locked:false,cut:0,press:false,err:[],good:[],stopAt:null,lastAct:performance.now(),yelled:{},t:0,slide:1};
  // ---- штанина розрізається площиною вздовж стегна
  E.R.localClippingEnabled=true;const la=L.thigh.userData.a,lb=L.thigh.userData.b,ldir=lb.clone().sub(la).normalize();
  const origPM=L.thigh.children[0].material;
  const cutPlane=new THREE.Plane(ldir.clone(),0);const pantsM=origPM.clone();pantsM.clippingPlanes=[cutPlane];pantsM.side=THREE.DoubleSide;
  L.thigh.traverse(o=>{if(o.isMesh)o.material=pantsM});
  const setCut=t=>{st.cut=t;const p=la.clone().lerp(lb,t*1.12);cutPlane.constant=-ldir.dot(p)};setCut(0);
  L.thighSkin.visible=true;const origSkin=L.thighSkin.userData.cyl.material;L.thighSkin.userData.cyl.material=new THREE.MeshStandardMaterial({map:woundTexture(W_T,.75),roughness:.6,envMapIntensity:.6});
  const wa=axisAt(L.thighSkin,W_T);const woundP=wa.p.clone().add(V(0,wa.r,0));const src={p:woundP,n:V(0,1,.25).normalize()};
  const segAt=s=>s<=THIGH?axisAt(L.thighSkin,s/THIGH):axisAt(L.shinSkin,(s-THIGH)/SHIN);
  const legObjs=[L.thighSkin,L.thigh,L.shin];
  const sAt=h=>{const g=h.object.parent;if(g===L.thigh||g===L.thighSkin)return axisT(L.thighSkin,h.point)*THIGH;if(g===L.shin)return THIGH+axisT(L.shin,h.point)*SHIN;return null};

  // ---- модель CAT
  const cat=new THREE.Group();const black=new THREE.MeshStandardMaterial({color:0x17181a,roughness:.8}),red=new THREE.MeshStandardMaterial({color:0xc62020,roughness:.6}),grey=new THREE.MeshStandardMaterial({color:0x2c2e31,roughness:.45,metalness:.25});
  const band=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.038,56,1,true),black);band.material.side=THREE.DoubleSide;band.rotation.z=Math.PI/2;cat.add(band);
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.026,56,1,true),new THREE.MeshStandardMaterial({color:0x2a2a2c,roughness:.9,side:THREE.DoubleSide}));inner.rotation.z=Math.PI/2;cat.add(inner);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.085,.014,.06),grey);cat.add(plate);
  const wl=new THREE.Group();const rod=new THREE.Mesh(new THREE.CylinderGeometry(.0085,.0085,.125,16),black);rod.rotation.x=Math.PI/2;wl.add(rod);
  for(const z of[-.062,.062]){const c=new THREE.Mesh(new THREE.SphereGeometry(.0105,12,10),black);c.position.z=z;wl.add(c)}cat.add(wl);
  const clip=new THREE.Group();{const sh=new THREE.Shape();sh.moveTo(-.012,0);sh.lineTo(.012,0);sh.lineTo(.012,.03);sh.lineTo(.004,.03);sh.lineTo(.004,.012);sh.lineTo(-.004,.012);sh.lineTo(-.004,.03);sh.lineTo(-.012,.03);sh.lineTo(-.012,0);
    const cg=new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false});cg.translate(0,0,-.006);for(const z of[-.05,.05]){const h=new THREE.Mesh(cg,grey);h.rotation.y=Math.PI/2;h.position.set(.052,0,z);clip.add(h)}}cat.add(clip);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.034,.004,.12),black);cat.add(tail);
  const tab=new THREE.Mesh(new THREE.BoxGeometry(.036,.006,.026),red);cat.add(tab);
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=96;const tagT=new THREE.CanvasTexture(tagC);
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(.07,.026),new THREE.MeshStandardMaterial({map:tagT,roughness:.8}));tag.visible=false;cat.add(tag);
  cat.traverse(o=>{if(o.isMesh)o.castShadow=true});cat.visible=false;E.S.add(cat);optTex(black,'cat-strap.webp',4);
  // тиск під турнікетом: стрічка + вороток (вороток ефективний лише при тугій стрічці)
  const Ptq=()=>st.tq?st.strap*60+st.turns*45*st.strap*st.strap:0;
  const SBP=()=>Math.max(60,125-vit.loss/20),DBP=()=>Math.max(35,80-vit.loss/28),VEN=15;
  function flowK(){if(st.dead)return 0;if(!st.tq||st.slide<1)return st.press?.25:1;const p=Ptq(),s=SBP(),d=DBP();
    if(p<VEN)return 1;if(p<d)return 1+.45*(p-VEN)/(d-VEN);if(p<s)return 1.45*(s-p)/(s-d)*.85;return 0}
  const venous=()=>{const p=Ptq();return st.tq&&p>=VEN&&p<DBP()};
  function layout(){const a=segAt(st.s);const sq=Math.min(1,Ptq()/160);const r=(a.r+.004)*(1+(1-st.slide)*1.8)-.006*sq;
    cat.position.copy(a.p);cat.quaternion.setFromUnitVectors(V(1,0,0),a.dir);band.scale.set(r,1,r);inner.scale.set(r-.0015,1,r-.0015);
    plate.position.set(0,r+.006,0);wl.position.set(0,r+.02,0);clip.position.set(0,r+.016,0);
    const tl=.06+st.strap*.08;tail.scale.set(1,1,tl/.12);tail.rotation.x=Math.PI/2;tail.position.set(-.01,-tl/2+.01,-(r+.006));
    tab.position.set(-.01,-tl+.005,-(r+.006));tab.rotation.x=Math.PI/2;tag.position.set(0,r+.0135,0);tag.rotation.x=-Math.PI/2;wl.rotation.y=st.turns*Math.PI*2}

  // ---- руки рятувальника
  const RH=makeHand(1.05),LH=makeHand(1.05);LH.scale.x*=-1;E.S.add(RH,LH);
  const rest=()=>{RH.visible=LH.visible=false};

  // ---- манометр
  const gauge=document.createElement('div');gauge.id='gauge';gauge.hidden=true;$('#hud').appendChild(gauge);
  gauge.innerHTML=`<div class="gt">Тиск під турнікетом</div><div class="gw"><div class="gl" id="gD"><span>діаст.</span></div><div class="gl s" id="gS"><span>сист.</span></div><div class="gn" id="gN"></div></div><div class="gv"><b id="gP">0</b> мм рт. ст.</div><div class="gm" id="gM"></div>`;
  const GMAX=200,gy=v=>Math.min(100,v/GMAX*100)+'%';
  function drawGauge(){if(gauge.hidden)return;const p=Ptq(),s=SBP(),d=DBP();$('#gN').style.height=gy(p);$('#gS').style.bottom=gy(s);$('#gD').style.bottom=gy(d);$('#gP').textContent=Math.round(p);
    $('#gN').style.background=p>=s?'#4cc38a':p>=VEN&&p<d?'#ff5a4f':'#ffc24a';
    $('#gM').textContent=p<VEN?'кров тече вільно':p<d?'вени перетиснуто — кровить СИЛЬНІШЕ':p<s?'артерія ще пропускає':'артерію перетиснуто ✓';$('#gM').className='gm '+(p>=s?'ok':p>=VEN&&p<d?'bad':'')}

  // ---- фізіологія
  const tick=dt=>{st.t+=dt;vit.t=st.t;const k=flowK();vit.loss+=k*9*(SBP()/125)*dt;E.blood.ml=vit.loss;E.blood.hr=vit.hr;
    E.blood.set(st.cut<.5?{p:src.p,n:V(0,1,.3).normalize()}:src,Math.min(1.3,k*.85),venous());
    if(cat.visible)layout();drawGauge();
    if(st.tq&&k<.02&&st.stopAt==null){st.stopAt=st.t;st.good.push(`Кровотечу зупинено на ${Math.round(st.t)} с, крововтрата ${Math.round(vit.loss)} мл`)}
    if(k>.05)st.stopAt=null;
    if(mode!=='watch'){const idle=(performance.now()-st.lastAct)/1000;if(idle>16&&k>.2&&!G.busy){st.lastAct=performance.now();Max.yell(pickL(mode==='train'?YELL.idle:YELL.slow))}
      if(vit.loss>1300&&!st.yelled.slow&&k>.2){st.yelled.slow=1;Max.yell(pickL(YELL.slow))}
      if(venous()&&!st.yelled.ven){st.yelled.ven=1;Max.yell(pickL(YELL.venous))}}
    if(vit.loss>2400&&!st.dead){st.dead=1;end(false)}};
  E.tick.push(tick);

  // ---- допоміжні точки
  const top=s=>{const a=segAt(s);return a.p.clone().add(V(0,a.r,0))};
  const wlW=()=>wl.getWorldPosition(V(0,0,0)),tabW=()=>tab.getWorldPosition(V(0,0,0)),plateW=()=>plate.getWorldPosition(V(0,0,0));
  const ankle=()=>axisAt(L.shin,.9).p.clone().add(V(0,.0,.05));
  const fwdLeg=ldir.clone();

  // ---- кроки з демонстраціями (real=true — змінює стан, false — лише показує рух)
  const steps=[
    {id:'expose',title:'Відкрий рану',g:'swipe',how:'Проведи пальцем уздовж стегна від паху до коліна — розріжеш штанину.',why:'Кров б\'є з-під одягу. Поки не бачиш рану — не знаєш, куди накладати турнікет.',
      say:'Кров б\'є з-під штанини! Спершу треба побачити рану.',cam:[[.42,.75,.85],[.3,.08,.1]],target:()=>top(.08),mk:.9,
      demo:async real=>{RH.visible=true;RH.pose(.15,.2);RH.position.copy(top(.03).add(V(0,.08,.08)));RH.quaternion.copy(qLook(fwdLeg));
        await handTo(RH,top(.04).add(V(0,.03,0)),qLook(fwdLeg,V(0,1,.3)),500);
        await tween(1500,k=>{RH.position.copy(top(.04+k*.42).add(V(0,.03,0)));if(real)setCut(k)});if(real){setCut(1);SND.ok()}await wait(300);rest()}},
    {id:'place',title:'Накладай турнікет',g:'drag',how:'Перетягни кнопку «Турнікет CAT» на стегно — на долоню (5–7 см) вище рани.',why:'Турнікет перетискає артерію між серцем і раною. Нижче рани або на суглобі він не працює.',
      say:'Рану видно — кров яскрава і б\'є поштовхами. Це артерія! Турнікет — вище рани.',cam:[[.36,.62,.7],[.28,.08,.1]],target:()=>top(W_S-.06),
      enter:()=>{zone.visible=mode==='train'},
      demo:async real=>{const tgt=W_S-.06;const s0=st.s;cat.visible=true;st.tq=false;st.slide=0;st.s=tgt;
        if(!real)cat.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.5}});
        RH.visible=LH.visible=true;RH.pose(.6,.6);LH.pose(.6,.6);
        const a=segAt(tgt);const pS=a.p.clone().add(V(.25,.05,.25));
        await tween(900,k=>{const p=pS.clone().lerp(a.p,k);cat.position.copy(p);RH.position.copy(p.clone().add(V(0,.09,.04)));LH.position.copy(p.clone().add(V(0,-.02,.12)));RH.quaternion.copy(qLook(V(0,-1,-.3)));LH.quaternion.copy(qLook(V(0,1,-.3)))});
        await tween(700,k=>{st.slide=k;layout()});
        if(real){st.tq=true;st.slide=1;st.press=false;zone.visible=false;SND.click()}else{await wait(400);cat.visible=false;st.slide=1;cat.traverse(o=>{if(o.material){o.material.opacity=1;o.material.transparent=false}});st.s=s0}
        rest()}},
    {id:'strap',title:'Затягни стрічку',g:'down',how:'Затисни червоний язичок і тягни ВНИЗ до упору.',why:'Туга стрічка — основа. Вороток лише докручує: зі слабкою стрічкою він не перетисне артерію.',
      say:'Тепер стрічку — ТУГО, без слабини!',cam:[[.34,.62,.85],[.22,.04,.06]],target:()=>tabW(),mk:.7,
      demo:async real=>{RH.visible=true;RH.pose(.75,.8);RH.position.copy(tabW().add(V(0,.05,.05)));RH.quaternion.copy(qLook(V(0,-1,-.2)));
        const s0=st.strap;await tween(1200,k=>{st.strap=real?k:s0+Math.sin(k*Math.PI)*(1-s0);RH.position.copy(tabW().add(V(0,.035,.03)))});
        if(!real)st.strap=s0;else SND.ok();rest()}},
    {id:'twist',title:'Крути вороток',g:'circle',how:'Обертай чорну паличку пальцем по колу. Дивись на рану і на манометр праворуч.',why:'Кожен оберт стискає стегно. Коли тиск під турнікетом вищий за систолічний — кров в артерії зупиняється.',
      say:'Крути! Слідкуй за стовпчиком: червоний — вени перетиснуті, кровить сильніше. Треба вище лінії «сист.»!',cam:[[.3,.6,.72],[.22,.08,.08]],target:()=>wlW(),mk:1.3,
      enter:()=>{gauge.hidden=false},
      demo:async real=>{RH.visible=true;RH.pose(.7,.7);const c=wlW();const t0=st.turns;const need=Math.max(.8,(SBP()+12-st.strap*60)/Math.max(.1,45*st.strap*st.strap));
        await tween(2400,k=>{const a=k*Math.PI*2*Math.min(3,need);RH.position.copy(c.clone().add(V(Math.cos(a)*.05,.06,Math.sin(a)*.05)));RH.quaternion.copy(qLook(V(-Math.sin(a),-.6,Math.cos(a))));
          st.turns=real?Math.min(3,t0+k*need):t0+Math.sin(k*Math.PI)*.4});if(!real)st.turns=t0;rest()}},
    {id:'lock',title:'Зафіксуй вороток',g:'tap',how:'Натисни «Зафіксувати в кліпсі».',why:'Незафіксований вороток розкручується від руху — і кровотеча повертається.',
      say:'Кров не йде — фіксуй вороток у кліпсі.',cam:[[.3,.6,.72],[.22,.08,.08]],target:()=>clip.getWorldPosition(V(0,0,0)),mk:.8,
      demo:async real=>{RH.visible=true;RH.pose(.3,.2);const c=wlW();RH.position.copy(c.clone().add(V(0,.08,.05)));RH.quaternion.copy(qLook(V(0,-1,-.4)));await tween(600,k=>RH.position.copy(c.clone().add(V(0,.08-k*.05,.05))));if(real){st.locked=true;st.turns=Math.round(st.turns*2)/2;SND.click()}await wait(300);rest()}},
    {id:'pulse',title:'Перевір пульс нижче',g:'hold',how:'Затисни палець на щиколотці (за внутрішньою кісточкою) на 2 секунди.',why:'Є пульс нижче турнікета — артерія не перетиснута, кров іде в тканини, хоч ти її й не бачиш.',
      say:'Перевір пульс на стопі. Є пульс — турнікет слабкий!',cam:[[.95,.5,.62],[.9,.07,.12]],target:()=>ankle(),mk:.8,
      demo:async real=>{RH.visible=true;RH.pose(.2,.1);RH.position.copy(ankle().add(V(0,.1,.06)));RH.quaternion.copy(qLook(V(-.2,-1,-.4)));await tween(500,k=>RH.position.copy(ankle().add(V(0,.1-k*.06,.06))));await wait(1600);rest()}},
    {id:'time',title:'Запиши час',g:'tap',how:'Тапни на турнікет — на ньому з\'явиться час накладання.',why:'Хірург рахує, скільки кінцівка без крові. Без часу він не знає, чи можна її врятувати.',
      say:'І найважливіше для хірурга — ЧАС!',cam:[[.3,.6,.72],[.22,.08,.08]],target:()=>plateW(),mk:.8,
      demo:async real=>{RH.visible=true;RH.pose(.55,.5);const p=plateW();RH.position.copy(p.clone().add(V(0,.07,.05)));RH.quaternion.copy(qLook(V(.2,-1,-.3)));await tween(900,k=>RH.position.copy(p.clone().add(V(Math.sin(k*12)*.01,.04,.04))));if(real)writeTime();await wait(300);rest()}}
  ];
  const zone=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.024,40,1,true),new THREE.MeshBasicMaterial({color:0x4cc38a,transparent:true,opacity:.35,side:THREE.DoubleSide,depthTest:false}));zone.visible=false;E.S.add(zone);
  {const a=segAt(W_S-.06);zone.position.copy(a.p);zone.quaternion.setFromUnitVectors(V(0,1,0),a.dir);zone.scale.set(a.r+.012,1,a.r+.012)}
  const ghostBand=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.04,40,1,true),new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.55,side:THREE.DoubleSide,depthTest:false}));ghostBand.visible=false;E.S.add(ghostBand);
  const placeGhost=(s,ok)=>{const a=segAt(s);ghostBand.visible=true;ghostBand.position.copy(a.p);ghostBand.quaternion.setFromUnitVectors(V(0,1,0),a.dir);ghostBand.scale.set(a.r+.01,1,a.r+.01);ghostBand.material.color.set(ok?0x4cc38a:0xff5a4f)};
  function writeTime(){const d=new Date();const tm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');const x=tagC.getContext('2d');x.fillStyle='#f4f1e8';x.fillRect(0,0,256,96);x.fillStyle='#111';x.font='bold 64px system-ui';x.fillText('T '+tm,12,70);tagT.needsUpdate=true;tag.visible=true;st.good.push('Час накладання записано: '+tm);return tm}

  // ---- кнопки
  function tools(){const b=[];const s=G.cur?.id;
    if(mode!=='watch'){if(!st.tq&&s!=='expose')b.push(`<button class="tb hold" id="press">✋ Тиснути на рану</button>`);
      if(s==='place')b.push(`<button class="tb pri" id="tqTool">⟰ Турнікет CAT</button>`);
      if(s==='twist'||s==='lock')b.push(`<button class="tb ok" id="lock">Зафіксувати в кліпсі</button>`)}
    ui.tools(b.join(''));
    const pr=$('#press');if(pr){const on=e=>{e.preventDefault();st.press=true;pr.classList.add('pri');Max.say('Тиск на рану лише виграє секунди. Турнікет усе одно потрібен!',2500)};const off=()=>{st.press=false;pr.classList.remove('pri')};pr.onpointerdown=on;pr.onpointerup=pr.onpointerleave=pr.onpointercancel=off}
    const lk=$('#lock');if(lk)lk.onclick=doLock;
    const tt=$('#tqTool');if(tt)tt.addEventListener('pointerdown',e=>{e.preventDefault();drag={kind:'tq'};ghostOff()})}
  function err(t){st.err.push(t);SND.bad();buzz(60)}
  function doLock(){if(!st.tq)return;if(Ptq()<SBP()){err('Спроба зафіксувати, коли кров ще йшла');Max.yell(pickL(YELL.lockEarly));return}
    st.locked=true;st.turns=Math.round(st.turns*2)/2;SND.click();st.good.push('Вороток зафіксовано');
    if(G.cur.id==='twist')G.mark();G.i=G.steps.findIndex(x=>x.id==='lock');G.cur=G.steps[G.i];G.done('lock')}

  // ---- жести учня
  let drag=null;const cv=$('#cv');
  const pd=e=>{if(mode==='watch'||G.busy)return;st.lastAct=performance.now();ghostOff();const s=G.cur?.id;
    if(s==='expose'){if(pick(e,[L.thigh,L.thighSkin]))drag={kind:'cut'};return}
    if(s==='strap'||s==='twist'||s==='lock'){const c=toScreen(wlW());const d=Math.hypot(e.clientX-c.x,e.clientY-c.y);
      if(s==='strap'){const t=toScreen(tabW());if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<110){drag={kind:'strap',y:e.clientY,x:e.clientX};return}
        if(d<80){err('Почав крутити вороток до затягування стрічки');Max.yell(pickL(YELL.twistFirst))}return}
      if(d<95&&!st.locked)drag={kind:'twist',c,a:Math.atan2(e.clientY-c.y,e.clientX-c.x)};return}
    if(s==='pulse'){const h=pick(e,[L.shin,L.boot]);if(h){const t=h.object.parent===L.shin?axisT(L.shin,h.point):1;if(t>.7){drag={kind:'pulse',t:performance.now()};pulseRing(true)}else Max.say('Нижче — біля щиколотки, за кісточкою.',2200)}return}
    if(s==='time'){if(pick(e,[cat])){writeTime();SND.ok();G.done('time')}return}};
  const pm=e=>{if(!drag)return;st.lastAct=performance.now();
    if(drag.kind==='cut'){const t=rayT(e,la,lb);if(t>st.cut&&t-st.cut<.35)setCut(t);if(st.cut>.88){drag=null;setCut(1);SND.ok();Max.say('Бачу рану! Яскрава кров б\'є струменем — це артерія.',2400);G.done('expose')}}
    else if(drag.kind==='tq'){const h=pick(e,legObjs);if(h){const s=sAt(h);if(s!=null){drag.s=s;placeGhost(s,okPlace(s).ok)}}else ghostBand.visible=false}
    else if(drag.kind==='strap'){const dy=e.clientY-drag.y+Math.abs(e.clientX-drag.x)*.3;if(dy>4){st.strap=Math.min(1,st.strap+dy/300);drag.y=e.clientY;drag.x=e.clientX;SND.ratchet();
      if(st.strap>=1){drag=null;SND.ok();st.good.push('Стрічку затягнуто до упору');G.done('strap')}}}
    else if(drag.kind==='twist'){const a=Math.atan2(e.clientY-drag.c.y,e.clientX-drag.c.x);let d=a-drag.a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;drag.a=a;
      const pre=Ptq();const t0=st.turns;st.turns=Math.min(3,st.turns+Math.abs(d)/(Math.PI*2));if(Math.floor(st.turns*4)!==Math.floor(t0*4))SND.ratchet();
      if(Ptq()>=SBP()&&pre<SBP()){SND.ok();Max.yay('Тиск вищий за систолічний — кров зупинилась! Не крути далі — фіксуй.',2600);if(G.cur.id==='twist')G.done('twist')}
      if(st.turns>=3&&Ptq()<SBP()){drag=null;err('3 оберти, а кров іде: слабка стрічка');Max.yell('Три оберти, а тиск не дотягує?! Стрічка слабка! Розкручую — перетягни стрічку ТУГО!');st.turns=0;st.strap=.45;G.i=G.steps.findIndex(x=>x.id==='strap')-1;G.next()}}};
  const pu=e=>{if(!drag)return;const d=drag;drag=null;
    if(d.kind==='tq'){ghostBand.visible=false;if(d.s==null)return;const r=okPlace(d.s);if(!r.ok){err(r.why);Max.yell(r.yell);return}
      st.s=d.s;zone.visible=false;cat.visible=true;st.slide=0;(async()=>{await tween(500,k=>{st.slide=k});st.tq=true;st.press=false;SND.click();if(r.note)Max.say(r.note,3000);st.good.push(`Турнікет накладено на ${Math.round((W_S-d.s)*100)} см вище рани`);G.done('place')})()}
    if(d.kind==='pulse'){pulseRing(false);if(performance.now()-d.t<1500){Max.say('Тримай довше — 2 секунди.',1800);return}
      if(Ptq()<SBP()){err('Пульс нижче турнікета зберігся');Max.yell(pickL(YELL.pulse));st.locked=false;G.i=G.steps.findIndex(x=>x.id==='twist')-1;G.next()}
      else{st.good.push('Пульсу нижче турнікета немає');Max.say('Пульсу немає — артерію перетиснуто.',2000);G.done('pulse')}}};
  function pulseRing(on){const p=$('#pulseHold');if(on){const c=toScreen(ankle());p.style.left=c.x+'px';p.style.top=c.y+'px';p.classList.remove('on');void p.offsetWidth;p.classList.add('on')}else p.classList.remove('on')}
  function okPlace(s){const cm=(W_S-s)*100;
    if(s>W_S+.005)return{ok:false,why:'Турнікет нижче рани',yell:pickL(YELL.below)};
    if(s>THIGH-.04&&s<THIGH+.06)return{ok:false,why:'Турнікет на колінному суглобі',yell:pickL(YELL.joint)};
    if(cm<3)return{ok:false,why:'Турнікет просто на рані',yell:'Прямо на рану?! Вище! На 5–7 сантиметрів вище!'};
    if(cm>14)return{ok:true,note:'Високо — теж спрацює, але коли рану видно, достатньо 5–7 см вище.'};return{ok:true}}
  cv.addEventListener('pointerdown',pd);addEventListener('pointermove',pm);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);

  const G=makeGuide({steps,mode,ui,station:TQ});
  const nx=G.next;G.next=async()=>{const p=nx();tools();await p;tools()};
  G.onEnd=()=>{setTimeout(()=>end(true),mode==='watch'?600:1800);if(mode!=='watch')Max.yay('Ідеально! Кровотечу зупинено, час записано. Ти щойно врятував ногу й життя. 🍌',3500)};
  function end(win){const i=E.tick.indexOf(tick);if(i>=0)E.tick.splice(i,1);E.blood.set(win?null:src,win?0:.15,!win);G.stop();gauge.hidden=true;
    finish({win,t:st.t,loss:Math.round(vit.loss),err:st.err,good:st.good,stopAt:st.stopAt,watch:mode==='watch',
      stars:!win?0:(vit.loss<800&&!st.err.length?3:vit.loss<1400&&st.err.length<=2?2:1)})}
  window.__tq={st,tab,wl,plate,segAt,L,Ptq,SBP,W_S,G,steps,ankle};
  vit.loss=0;camTo([.2,1.25,1.5],[.05,.1,0],.01);setTimeout(()=>G.next(),800);
  return ()=>{cv.removeEventListener('pointerdown',pd);removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu);
    const i=E.tick.indexOf(tick);if(i>=0)E.tick.splice(i,1);E.S.remove(cat,ghostBand,zone,RH,LH);gauge.remove();G.stop();
    L.thigh.traverse(o=>{if(o.isMesh)o.material=origPM});L.thighSkin.userData.cyl.material=origSkin;L.thighSkin.visible=false;E.blood.reset();ghostOff()};
}
