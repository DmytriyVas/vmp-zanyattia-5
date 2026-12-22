// Станція 1. Масивна кровотеча зі стегна: турнікет CAT
import * as THREE from 'three';
import {E,$,camTo,pick,rayT,toScreen,ghost,ghostOff,SND,buzz} from './engine.js';
import {MAT,axisAt,axisT,woundTexture} from './manikin.js';
import {Max,YELL,pickL} from './coach.js';

const THIGH=.46,SHIN=.43;          // довжини сегментів, м (для відстаней у см)
const W_T=.62,W_S=W_T*THIGH;        // рана на стегні
export const TQ={id:'tq',n:1,title:'Масивна кровотеча',sub:'Стегно · турнікет CAT · наказ МОЗ № 441'};

export function runTQ(ctx){
  const {man,mode,vit,ui,finish}=ctx;const L=man.parts.legL;const train=mode==='train';
  const st={step:'expose',tq:null,s:null,strap:0,turns:0,locked:false,timeW:false,press:false,t0:performance.now(),err:[],good:[],stopAt:null,lastAct:performance.now(),yelledSlow:0};
  // шкіра стегна з раною
  const woundMat=new THREE.MeshStandardMaterial({map:woundTexture(W_T,.75),roughness:.6,envMapIntensity:.6});
  L.thighSkin.userData.cyl.material=woundMat;
  const wa=axisAt(L.thighSkin,W_T);const woundP=wa.p.clone().add(new THREE.Vector3(0,wa.r,0));
  const src={p:woundP,n:new THREE.Vector3(0,1,.25).normalize()};
  const legObjs=[L.thighSkin,L.thigh,L.shin,L.shinSkin];
  const sAt=(hit)=>{const o=hit.object;let g=o.parent;if(g===L.thigh||g===L.thighSkin)return axisT(L.thighSkin,hit.point)*THIGH;if(g===L.shin||g===L.shinSkin)return THIGH+axisT(L.shinSkin,hit.point)*SHIN;return null};
  const segAt=s=>s<=THIGH?axisAt(L.thighSkin,s/THIGH):axisAt(L.shinSkin,(s-THIGH)/SHIN);

  // ---- модель CAT
  const cat=new THREE.Group();const black=new THREE.MeshStandardMaterial({color:0x151617,roughness:.75}),red=new THREE.MeshStandardMaterial({color:0xc62020,roughness:.6}),grey=new THREE.MeshStandardMaterial({color:0x2b2d30,roughness:.5,metalness:.2});
  const band=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.038,48,1,true),black);band.material.side=THREE.DoubleSide;band.rotation.z=Math.PI/2;cat.add(band);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.085,.014,.06),grey);cat.add(plate);
  const wl=new THREE.Group();const rod=new THREE.Mesh(new THREE.CylinderGeometry(.0085,.0085,.125,16),black);rod.rotation.x=Math.PI/2;wl.add(rod);
  for(const z of[-.062,.062]){const c=new THREE.Mesh(new THREE.SphereGeometry(.01,12,10),black);c.position.z=z;wl.add(c)}cat.add(wl);
  const clip=new THREE.Group();{const sh=new THREE.Shape();sh.moveTo(-.012,0);sh.lineTo(.012,0);sh.lineTo(.012,.03);sh.lineTo(.004,.03);sh.lineTo(.004,.012);sh.lineTo(-.004,.012);sh.lineTo(-.004,.03);sh.lineTo(-.012,.03);sh.lineTo(-.012,0);
    const cg=new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false});cg.translate(0,0,-.006);for(const z of[-.05,.05]){const h=new THREE.Mesh(cg,grey);h.rotation.y=Math.PI/2;h.position.set(.052,0,z);clip.add(h)}}cat.add(clip);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.035,.004,.12),black);cat.add(tail);
  const tab=new THREE.Mesh(new THREE.BoxGeometry(.036,.006,.025),red);cat.add(tab);
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=96;const tagT=new THREE.CanvasTexture(tagC);
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(.07,.026),new THREE.MeshStandardMaterial({map:tagT,roughness:.8}));tag.visible=false;cat.add(tag);
  cat.traverse(o=>{if(o.isMesh)o.castShadow=true});cat.visible=false;E.S.add(cat);
  function layout(s){const a=segAt(s);const r=a.r+.004-.007*pressure();cat.position.copy(a.p);cat.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),a.dir);
    band.scale.set(r,1,r);plate.position.set(0,r+.006,0);wl.position.set(0,r+.02,0);clip.position.set(0,r+.016,0);
    const tl=.06+st.strap*.08;tail.scale.set(1,1,tl/.12);tail.rotation.x=Math.PI/2;tail.position.set(-.01,-tl/2+.01,-(r+.006));
    tab.position.set(-.01,-tl+.005,-(r+.006));tab.rotation.x=Math.PI/2;tag.position.set(.0,r+.0125,.0);tag.rotation.x=-Math.PI/2;
    wl.rotation.y=st.turns*Math.PI*2}
  const ghostBand=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.04,40,1,true),new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.55,side:THREE.DoubleSide,depthTest:false}));ghostBand.visible=false;E.S.add(ghostBand);
  const placeGhost=(s,ok)=>{const a=segAt(s);ghostBand.visible=true;ghostBand.position.copy(a.p);ghostBand.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),a.dir);ghostBand.scale.set(a.r+.01,1,a.r+.01);ghostBand.material.color.set(ok?0x4cc38a:0xff5a4f)};
  // зона-підказка
  const zone=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.022,40,1,true),new THREE.MeshBasicMaterial({color:0x4cc38a,transparent:true,opacity:.35,side:THREE.DoubleSide,depthTest:false}));zone.visible=false;E.S.add(zone);
  {const a=segAt(W_S-.06);zone.position.copy(a.p);zone.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),a.dir);zone.scale.set(a.r+.012,1,a.r+.012)}

  // ---- фізіологія
  function pressure(){return st.strap*.45+st.turns*.22}
  function occl(){if(!st.tq)return{A:0,V:0};const P=pressure();const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};return{A:sm(.78,1.05,P),V:sm(.12,.38,P)}}
  function flow(){if(st.dead)return 0;const {A,V}=occl();let f=(1-A)*(1+.7*V*(1-A));if(st.press&&!st.tq)f*=.25;return f}
  const tick=dt=>{vit.t=(vit.t||0)+dt;const f=flow();const {A,V}=occl();vit.loss+=f*9.5*dt;E.blood.ml=vit.loss;E.blood.hr=vit.hr;E.blood.set(st.step==='expose'?{p:src.p,n:new THREE.Vector3(0,1,.3).normalize()}:src,Math.min(1.2,f*.85),V>.5&&A<.92);
    if(f<.03&&!st.stopAt&&st.tq){st.stopAt=vit.t;st.good.push('Кровотечу зупинено на '+st.stopAt.toFixed(0)+' с, крововтрата '+Math.round(vit.loss)+' мл')}
    if(f>.05)st.stopAt=null;
    if(cat.visible)layout(st.s);
    const idle=(performance.now()-st.lastAct)/1000;if(idle>14&&f>.2&&st.step!=='done'){st.lastAct=performance.now();Max.yell(pickL(train?YELL.idle:YELL.slow))}
    if(vit.loss>1200&&!st.yelledSlow&&f>.2){st.yelledSlow=1;Max.yell(pickL(YELL.slow))}
    if(vit.loss>2400&&!st.dead){st.dead=1;end(false)}};
  E.tick.push(tick);

  // ---- кроки
  const S={
    expose:{h:'Відкрий рану',tip:'Проведи пальцем уздовж стегна — розріж штанину.',sub:'Не видно рани — не видно, куди накладати.',cam:[[.42,.75,.85],[.3,.08,.1]],
      max:'Безпечно, 103 вже викликали. Кров б\'є з-під штанини — це артерія! Розріж штанину: веди пальцем уздовж стегна.',
      show:()=>ghost([axisAt(L.thigh,.15).p.clone().setY(.2),axisAt(L.thigh,.85).p.clone().setY(.19)])},
    place:{h:'Накладай турнікет',tip:'Перетягни «Турнікет CAT» на стегно, на 5–7 см вище рани.',sub:'Не на коліно і не нижче рани.',cam:[[.36,.62,.7],[.28,.08,.1]],
      max:'Ось вона! Тиск рукою дасть час. Тепер тягни турнікет на стегно — ВИЩЕ рани на долоню.',
      show:()=>{const b=$('#tqTool').getBoundingClientRect();const tg=toScreen(segAt(W_S-.06).p);ghost([{x:b.left+b.width/2,y:b.top+b.height/2},tg],{world:false})}},
    strap:{h:'Затягни стрічку',tip:'Тягни червоний язичок стрічки вниз — до упору.',sub:'Стрічка має сидіти так туго, щоб під неї не пролазили пальці.',cam:[[.34,.62,.85],[.22,.04,.06]],
      max:'Тепер стрічку — ТУГО! Тягни язичок до упору, без слабини.',
      show:()=>{const p=tab.getWorldPosition(new THREE.Vector3());ghost([p,p.clone().add(new THREE.Vector3(0,-.02,.1))])}},
    twist:{h:'Крути вороток',tip:'Обертай чорну паличку пальцем по колу, доки кров не зупиниться.',sub:'Максимум 3 оберти. Критерій — кров зупинилась, а не кількість обертів.',cam:[[.3,.6,.72],[.22,.08,.08]],
      max:'Крути вороток по колу! Дивись на рану, а не на мене!',
      show:()=>{const c=wl.getWorldPosition(new THREE.Vector3());const pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI*2;pts.push(c.clone().add(new THREE.Vector3(Math.cos(a)*.06,0,Math.sin(a)*.06)))}ghost(pts,{ms:1600})}},
    lock:{h:'Зафіксуй',tip:'Кров зупинилась. Натисни «Зафіксувати в кліпсі».',sub:'',cam:[[.3,.6,.72],[.22,.08,.08]],max:'Стоп! Кров не йде — фіксуй вороток у кліпсі, поки не розкрутився.'},
    pulse:{h:'Перевір пульс нижче',tip:'Затисни палець на щиколотці (позаду кісточки) на 2 секунди.',sub:'Пульс нижче турнікета має зникнути.',cam:[[.95,.5,.62],[.9,.07,.12]],
      max:'Перевір пульс на стопі. Якщо є — турнікет слабкий!',show:()=>ghost([axisAt(L.shin,.92).p.clone().setY(.12),axisAt(L.shin,.92).p.clone().setY(.12)],{ms:900})},
    time:{h:'Запиши час',tip:'Тапни на турнікет — запиши час накладання.',sub:'Без часу лікар не знає, скільки нога без крові.',cam:[[.3,.6,.72],[.22,.08,.08]],max:'І останнє, найважливіше для хірурга: ЧАС! Тапни на турнікет.',
      show:()=>ghost([plate.getWorldPosition(new THREE.Vector3()),plate.getWorldPosition(new THREE.Vector3())],{ms:800})}
  };
  function go(step){st.step=step;const d=S[step];zone.visible=train&&step==='place';ui.head(TQ.title,d.h);ui.tip(train?d.tip:'',train?d.sub:'');camTo(...d.cam);if(train)Max.point(d.max);tools();st.lastAct=performance.now();if(train&&d.show)setTimeout(d.show,1300)}
  function tools(){const b=[];
    if(!st.tq)b.push(`<button class="tb hold" id="press">✋ Тиснути на рану</button>`);
    if(st.step==='place')b.push(`<button class="tb pri" id="tqTool">⟰ Турнікет CAT</button>`);
    if(st.step==='twist'||st.step==='lock')b.push(`<button class="tb ok" id="lock">Зафіксувати в кліпсі</button>`);
    if(S[st.step].show)b.push(`<button class="tb" id="show">👆 Покажи</button>`);
    ui.tools(b.join(''));
    const pr=$('#press');if(pr){const on=e=>{e.preventDefault();if(st.step==='expose'){Max.say('Спершу треба бачити рану — розріж штанину!',2500);return}st.press=true;pr.classList.add('pri');Max.say('Тиск на рану — лише щоб виграти секунди. Турнікет усе одно потрібен!',3000)};const off=()=>{st.press=false;pr.classList.remove('pri')};
      pr.addEventListener('pointerdown',on);pr.addEventListener('pointerup',off);pr.addEventListener('pointerleave',off);pr.addEventListener('pointercancel',off)}
    const sh=$('#show');if(sh)sh.onclick=()=>S[st.step].show();
    const lk=$('#lock');if(lk)lk.onclick=doLock;
    const tt=$('#tqTool');if(tt)tt.addEventListener('pointerdown',e=>{e.preventDefault();drag={kind:'tq'};tt.setPointerCapture?.(e.pointerId);ghostOff()})}
  function doLock(){if(!st.tq)return;const {A}=occl();if(A<.95){err('Спроба зафіксувати, коли кров ще йшла');Max.yell(pickL(YELL.lockEarly));return}
    st.locked=true;st.turns=Math.round(st.turns*2)/2;SND.click();Max.yay('Зафіксовано! Тепер перевір, чи нема пульсу нижче.',2600);go('pulse')}
  function err(t){st.err.push(t);SND.bad();buzz(60)}

  // ---- жести на полотні
  let drag=null;const cv=$('#cv');
  const down=e=>{st.lastAct=performance.now();ghostOff();
    if(st.step==='expose'){const h=pick(e,[L.thigh]);if(h){drag={kind:'cut',min:axisT(L.thigh,h.point),max:axisT(L.thigh,h.point)}}return}
    if(st.step==='strap'||st.step==='twist'||st.step==='lock'){
      const c=toScreen(wl.getWorldPosition(new THREE.Vector3()));const d=Math.hypot(e.clientX-c.x,e.clientY-c.y);
      if(d<90&&st.step!=='strap'){drag={kind:'twist',c,a:Math.atan2(e.clientY-c.y,e.clientX-c.x)};return}
      if(d<90&&st.step==='strap'){if(st.strap<.9){err('Почав крутити вороток до затягування стрічки');Max.yell(pickL(YELL.twistFirst))}return}
      if(st.step==='strap'){const t=toScreen(tab.getWorldPosition(new THREE.Vector3()));if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<120)drag={kind:'strap',y:e.clientY,x:e.clientX}}return}
    if(st.step==='pulse'){const h=pick(e,[L.shin,L.boot]);if(h){const s=h.object.parent===L.shin?axisT(L.shin,h.point):1;if(s>.7){drag={kind:'pulse',t:performance.now()};Max.say('Тримай… рахуй до двох…',1800)}else Max.say('Нижче, біля щиколотки, позаду кісточки.',2200)}return}
    if(st.step==='time'){const h=pick(e,[cat]);if(h){const d=new Date();const tm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
      const x=tagC.getContext('2d');x.fillStyle='#f4f1e8';x.fillRect(0,0,256,96);x.fillStyle='#111';x.font='bold 64px system-ui';x.fillText('T '+tm,12,70);tagT.needsUpdate=true;tag.visible=true;st.timeW=true;SND.ok();
      st.good.push('Час накладання записано: '+tm);Max.yay('Ідеально! Час '+tm+' — на турнікеті. Ти щойно врятував ногу і життя. 🍌',3500);setTimeout(()=>end(true),2400)}return}};
  const move=e=>{if(!drag)return;st.lastAct=performance.now();
    if(drag.kind==='cut'){{const t=rayT(e,L.thigh.userData.a,L.thigh.userData.b);drag.min=Math.min(drag.min,t);drag.max=Math.max(drag.max,t);if(drag.max-drag.min>.45){drag=null;L.thigh.visible=false;L.thighSkin.visible=true;SND.ok();Max.say('Бачу рану! Яскрава кров б\'є струменем — це артерія.',2600);setTimeout(()=>go('place'),900)}}}
    else if(drag.kind==='tq'){const h=pick(e,legObjs);if(h){const s=sAt(h);if(s!=null){drag.s=s;placeGhost(s,okPlace(s).ok)}}else ghostBand.visible=false}
    else if(drag.kind==='strap'){const dy=e.clientY-drag.y+Math.abs(e.clientX-drag.x)*.3;if(dy>4){st.strap=Math.min(1,st.strap+dy/320);drag.y=e.clientY;drag.x=e.clientX;SND.ratchet();
      if(st.strap>=1){drag=null;SND.ok();st.good.push('Стрічку затягнуто до упору');Max.say('Туго! Тепер вороток — крути.',2200);go('twist')}}}
    else if(drag.kind==='twist'){if(st.strap<.9){drag=null;err('Почав крутити вороток до затягування стрічки');Max.yell(pickL(YELL.twistFirst));return}
      if(st.locked)return;const a=Math.atan2(e.clientY-drag.c.y,e.clientX-drag.c.x);let d=a-drag.a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;drag.a=a;
      const before=occl();st.turns=Math.max(0,Math.min(3.2,st.turns+Math.abs(d)/(Math.PI*2)));if(Math.floor(st.turns*4)!==Math.floor((st.turns-Math.abs(d)/(Math.PI*2))*4))SND.ratchet();
      const o=occl();if(o.V>.5&&o.A<.5&&!st.venYell){st.venYell=1;Max.yell(pickL(YELL.venous))}
      if(o.A>=.97&&before.A<.97){SND.ok();Max.yay('Кров зупинилась! Не крути далі — фіксуй.',2600);setTimeout(()=>{if(st.step==='twist')go('lock')},700)}
      if(st.turns>=3.2&&o.A<.97){drag=null;err('3 оберти, а кров іде: слабко затягнута стрічка');Max.yell('Три оберти, а кров іде?! Стрічка слабка! Розкручую — перетягни стрічку туго!');st.turns=0;st.strap=.4;go('strap')}}};
  const up=e=>{if(!drag)return;const d=drag;drag=null;
    if(d.kind==='tq'){ghostBand.visible=false;if(d.s==null)return;const r=okPlace(d.s);if(!r.ok){err(r.why);Max.yell(r.yell);return}
      st.tq=true;st.s=d.s;cat.visible=true;zone.visible=false;SND.click();st.press=false;layout(d.s);
      if(r.note){Max.say(r.note,3200)}st.good.push('Турнікет накладено на '+Math.round((W_S-d.s)*100)+' см вище рани');setTimeout(()=>go('strap'),700)}
    if(d.kind==='pulse'){const held=performance.now()-d.t;if(held<1500){Max.say('Тримай довше — 2 секунди.',1800);return}const {A}=occl();
      if(A<.985){err('Пульс нижче турнікета зберігся');Max.yell(pickL(YELL.pulse));st.locked=false;go('twist')}
      else{SND.ok();st.good.push('Пульсу нижче турнікета немає');Max.say('Пульсу немає — артерію перетиснуто. Залишилось одне…',2600);go('time')}}};
  function okPlace(s){const cm=(W_S-s)*100;
    if(s>W_S+.005)return{ok:false,why:'Турнікет нижче рани',yell:pickL(YELL.below)};
    if(s>THIGH-.04&&s<THIGH+.06)return{ok:false,why:'Турнікет на колінному суглобі',yell:pickL(YELL.joint)};
    if(cm<3)return{ok:false,why:'Турнікет просто на рані',yell:'Прямо на рану?! Вище! На 5–7 сантиметрів вище!'};
    if(cm>14)return{ok:true,note:'Високо — теж спрацює, але коли рану видно, достатньо 5–7 см вище.'};
    return{ok:true}}
  cv.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);

  function end(win){E.tick.splice(E.tick.indexOf(tick),1);if(!win){E.blood.set(src,.15,true)}else E.blood.set(null,0);
    const t=vit.t;finish({win,t,loss:Math.round(vit.loss),err:st.err,good:st.good,stopAt:st.stopAt,
      stars:!win?0:(vit.loss<800&&!st.err.length?3:vit.loss<1400&&st.err.length<=2?2:1)})}
  window.__tq={st,tab,wl,plate,segAt,L,occl,W_S};
  // старт
  vit.loss=0;camTo([.2,1.25,1.5],[.05,.1,0],.01);setTimeout(()=>go('expose'),700);
  return ()=>{cv.removeEventListener('pointerdown',down);removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    const i=E.tick.indexOf(tick);if(i>=0)E.tick.splice(i,1);E.S.remove(cat,ghostBand,zone);L.thigh.visible=true;L.thighSkin.visible=false;E.blood.reset();ghostOff()};
}
