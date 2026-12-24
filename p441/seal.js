'use strict';
/* Оклюзійна наліпка — жива сцена. Груди дихають. Просиш максимально видихнути,
   ловиш момент наприкінці видиху й переносиш наліпку пальцем на рану, потім
   притискаєш краї, обводячи пальцем довкола (вібрація, поки ведеш). Порядок № 7. */
function sealGame(st){
 const Lx=(DATA.max.drills&&DATA.max.drills.seal)||{};const L=k=>g(pick(Lx[k]||['…']));
 exerciseTop(st,'Оклюзійна наліпка · дорослий',`<div class="brCard slC"><div class="brBar"><strong id="brStatus">Проникна рана грудей</strong><span id="slPh">дихає</span></div>
  <div class="slStage" id="slStage">${breathBody(false,true)}<div class="slMeter"><i id="brLevel"></i><b>вдих</b><b>видих</b></div>
   <div class="slPatch" id="slPatch" aria-label="Оклюзійна наліпка"><i></i></div><div class="slRing" id="slRing"><svg viewBox="0 0 100 100"><circle id="slArc" cx="50" cy="50" r="42" pathLength="100"/></svg></div></div>
  <p class="obTip" id="slTip"></p><div class="obAct" id="slAct"></div></div>`);
 const el=id=>document.getElementById(id),body=el('brBody-front'),patch=el('slPatch'),stage=el('slStage');
 const wound=()=>{const r=el('brPatch').parentNode.querySelector('ellipse').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
 let raf=0,dead=false,ready=false,t0=0,now='in',phase='ask',seal=0,angles=new Set(),lastA=null,lastBz=0;
 cleanup=()=>{dead=true;cancelAnimationFrame(raf)};
 const tip=t=>el('slTip').innerHTML=t;
 function acts(list){const a=el('slAct');a.innerHTML='';list.forEach(([t,fn,c])=>{const b=document.createElement('button');b.className=list.length>1?'ghost':(c||'ghost');b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
 function loop(ts){if(dead)return;const t=ready?ts-t0:(ts%6000)*0.6;const {amount,phase:ph}=BreathTrainer.cycle(ready?t:t%3000);now=ready?ph:'in';
  el('brLevel').style.height=(amount*93+7)+'%';body.style.transform=`scale(${1+.085*amount},${1+.035*amount})`;
  el('slPh').textContent=!ready?'дихає часто':ph==='in'?'вдих':ph==='out'?'видих…':'видих завершено!';el('slPh').className=ph==='end'&&ready?'slEnd':'';
  stage.classList.toggle('slGo',ready&&ph==='end'&&phase==='drag');
  raf=requestAnimationFrame(loop)}
 raf=requestAnimationFrame(loop);
 function ask(){tip('<b>Місце безпечне, 103 викликано.</b> Людина при свідомості. Груди піднімаються часто й нерівно, з рани виходять бульбашки.');say(L('intro'),'point');
  acts(shuf([['«Зробіть повний видих — і затримайте»',()=>{ready=true;t0=performance.now();phase='drag';buzz(15);say(L('askOk'),'ok');drag()},'cta'],
   ['Заткнути рану бинтом',()=>{drillError(st,'Тампонування рани грудей',L('pack'),'Герметична (оклюзійна) пов’язка');buzz([25,60,25])}],
   ['Клеїти одразу, не чекаючи',()=>{drillError(st,'Наліпка без видиху',L('noExhale'),'Попросити максимально видихнути');buzz([25,60,25])}]]))}
 function drag(){acts([]);patch.classList.add('on');
  Hint.show(stage,{g:'drag',a:()=>patch,b:wound,label:'Наприкінці видиху — тягни на рану'});tip('<b>Дивись на груди.</b> Коли видих завершиться — <b>перетягни наліпку пальцем на рану</b>.');
  let d=null;
  patch.onpointerdown=e=>{if(phase!=='drag')return;d={x:e.clientX,y:e.clientY};patch.setPointerCapture(e.pointerId);patch.classList.add('lift');buzz(8)};
  patch.onpointermove=e=>{if(!d)return;patch.style.transform=`translate(${e.clientX-d.x}px,${e.clientY-d.y}px)`;const w=wound();const near=Math.hypot(e.clientX-w.x,e.clientY-w.y)<40;if(near&&performance.now()-lastBz>150){lastBz=performance.now();buzz(6)}};
  patch.onpointerup=e=>{if(!d)return;d=null;patch.classList.remove('lift');const w=wound();
   if(Math.hypot(e.clientX-w.x,e.clientY-w.y)>45){patch.style.transform='';say(L('missWound'),'point');return}
   if(now!=='end'){patch.style.transform='';buzz([25,60,25]);drillError(st,now==='in'?'Наліпка на вдиху':'Видих ще триває',now==='in'?L('onInhale'):L('early'),'Після максимально можливого видиху');return}
   // приклеєно
   phase='edges';patch.classList.remove('on');patch.style.transform='';el('brPatch').style.opacity=1;buzz([30,40,30]);SND.tap();
   say(L('stuck'),'ok');edges()}}
 function edges(){const ring=el('slRing'),w=wound(),r=stage.getBoundingClientRect();ring.style.left=(w.x-r.left)+'px';ring.style.top=(w.y-r.top)+'px';ring.classList.add('on');
  Hint.show(stage,{g:'circle',a:wound,r:48,label:'Обведи пальцем по колу'});tip('<b>Притисни краї:</b> обведи пальцем <b>навколо наліпки</b> по колу, щоб вона прилягла герметично з усіх боків.');
  let on=false;
  stage.onpointerdown=e=>{on=true;stage.setPointerCapture(e.pointerId)};
  stage.onpointerup=()=>{on=false;lastA=null};
  stage.onpointermove=e=>{if(!on||phase!=='edges')return;const c=wound(),dx=e.clientX-c.x,dy=e.clientY-c.y,dd=Math.hypot(dx,dy);if(dd<14||dd>90)return;
   const a=Math.floor(((Math.atan2(dy,dx)*180/Math.PI)+360)%360/15);if(!angles.has(a)){angles.add(a);buzz(7)}
   const p=angles.size/24;el('slArc').style.strokeDashoffset=100-p*100;
   if(p>=.92){phase='done';ring.classList.remove('on');buzz([40,60,40]);SND.ok();flash('ok');sealed()}}}
 function sealed(){stage.onpointerdown=stage.onpointermove=stage.onpointerup=null;el('brStatus').textContent='Наліпка прилягає з усіх боків';
  tip('<b>Готово.</b> Тепер стеж за станом. А якщо раптом стане різко гірше?');say(L('sealed'),'ok');
  acts(shuf([['Зняти пов’язку, повторно викликати 103',()=>finish(),'cta'],['Притиснути наліпку ще сильніше',()=>{drillError(st,'Тиск на пов’язку при погіршенні',L('pressMore'),'Зняти оклюзійну пов’язку');buzz([25,60,25])}],['Наклеїти другу зверху',()=>{drillError(st,'Друга наліпка при погіршенні',L('second'),'Зняти оклюзійну пов’язку');buzz([25,60,25])}]]));
  el('slAct').insertAdjacentHTML('afterbegin','<p class="micro">Минуло кілька хвилин. Задуха раптом наростає, губи синіють. Що робиш?</p>')}
 function finish(){stepOkDone=true;acts([]);el('brPatch').style.opacity=0;el('brStatus').textContent='Пов’язку знято · повторний виклик 103';buzz([30,40,30]);SND.ok();say(L('done'),'ok');
  nextButton('Попроси максимально видихнути й наклади оклюзійну пов’язку. Оглянь на наявність інших ран грудної клітки. Закрий усі такі рани, постійно контролюй стан. За різкого погіршення зніми пов’язку й повторно виклич 103.')}
 ask();
}
if(typeof breathSeal==='function'){breathSeal=sealGame}
