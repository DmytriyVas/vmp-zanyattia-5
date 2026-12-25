'use strict';
/* Турнікет — жива сцена. Рука лежить перед тобою, з рани капає кров і калюжа росте.
   Турнікет ведеш пальцем уздовж руки (вібрація на кожен сантиметр), стрічку затягуєш свайпом,
   вороток крутиш пальцем по колу (клацання на кожні пів оберту), фіксуєш у тримачі,
   перевіряєш рану дотиком, записуєш час маркером. Логіка — та сама модель Practice.tourniquet. */
function tqGame(st,forced){
 const variant=forced||pick(['single','double']);
 const model=Practice.tourniquet(pick([7,8,9,10]),variant,pick([.55,.71,.83]));
 const s=model.state;
 const first='14:'+pick(['08','17','32','46']);
 const secondTime='14:'+String(Number(first.slice(3))+1).padStart(2,'0');
 const Lx=(DATA.max.drills&&DATA.max.drills.tq)||{};const L=k=>g(pick(Lx[k]||['…']));
 const X=cm=>30+cm*9.2;            // сантиметри від кисті -> координата
 let raf=0,dead=false,last=performance.now(),pool=8,drops=[],cmTick=-1,halfTurns=0,talk=0;
 exerciseTop(st,'Турнікет · видима рана передпліччя',`<div class="tqC">
  <div class="tqTop"><span id="tqStat" class="tqLeak">Кровотеча триває</span><span id="tqLoss">Втрата: <b>0</b> мл</span></div>
  <div class="tqStage" id="tqStage"><svg id="tqSvg" viewBox="0 0 360 250" aria-label="Рука з раною">
   <defs><linearGradient id="tqSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c7a6"/><stop offset=".6" stop-color="#d9a283"/><stop offset="1" stop-color="#a86f52"/></linearGradient></defs>
   <rect width="360" height="250" fill="#1a232c"/><rect y="150" width="360" height="100" fill="#141b22"/>
   <ellipse id="tqPool" cx="${X(s.wound)}" cy="196" rx="8" ry="3" fill="#7d1414" opacity=".9"/>
   <path d="M18 112 Q24 96 40 98 L${X(29)-6} 92 Q${X(29)} 86 ${X(29)+8} 90 L352 84 L352 150 L${X(29)+8} 146 Q${X(29)} 150 ${X(29)-6} 144 L40 136 Q24 138 18 124Z" fill="url(#tqSkin)" stroke="#8b5a43" stroke-width="2"/>
   <path d="M14 106 q-8 4-4 12 l14 4" fill="#e7b896" stroke="#8b5a43" stroke-width="2"/>
   <g id="tqJoint"><rect x="${X(s.elbow)-14}" y="84" width="28" height="68" rx="10" fill="#ff6b5a" opacity="0"/><text x="${X(s.elbow)}" y="166" text-anchor="middle" class="tqLbl">лікоть</text></g>
   <text x="30" y="78" class="tqLbl">кисть</text><text x="340" y="78" text-anchor="end" class="tqLbl">до плеча →</text>
   <g id="tqWound"><ellipse cx="${X(s.wound)}" cy="118" rx="12" ry="5" fill="#6d1010"/><ellipse cx="${X(s.wound)}" cy="118" rx="7" ry="2.5" fill="#2b0505"/></g>
   <g id="tqDrops"></g>
   <g id="tqFirst" opacity="0"></g>
   <g id="tqBand" style="cursor:grab"><rect id="tqStrap" x="-11" y="88" width="22" height="62" rx="5" fill="#16191d" stroke="#5a5f66" stroke-width="2"/>
    <rect x="-11" y="${88+28}" width="22" height="6" fill="#2b3036"/><path id="tqTab" d="M11 132 h26 v10 h-26z" fill="#d23b2a" stroke="#2a1a12" stroke-width="2"/>
    <g id="tqRod" style="transform-origin:0px 116px"><rect x="-4" y="94" width="8" height="44" rx="3" fill="#3a3f45" stroke="#8a9096" stroke-width="1.5"/></g>
    <g id="tqClip" opacity="0"><path d="M-22 98 h10 v8 h-10z M12 126 h10 v8 h-10z" fill="#4a7fd1" stroke="#2a1a12" stroke-width="2"/></g>
    <text id="tqTag" x="0" y="168" text-anchor="middle" class="tqTagT"></text></g>
   <circle id="tqRing" cx="0" cy="116" r="34" fill="none" stroke="#ffd25e" stroke-width="3" stroke-dasharray="6 6" opacity="0"/>
   <text id="tqDist" x="180" y="232" text-anchor="middle" class="tqDist"></text>
   <text id="tqPop" x="180" y="40" text-anchor="middle" class="cpPop"></text>
  </svg></div>
  <p class="obTip" id="tqTip"></p><div class="obAct" id="tqAct"></div></div>`);
 const $t=id=>document.getElementById('tq'+id),svg=$t('Svg'),band=$t('Band');
 cleanup=()=>{dead=true;cancelAnimationFrame(raf);svg.onpointerdown=svg.onpointermove=svg.onpointerup=null};
 const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
 const tip=t=>$t('Tip').innerHTML=t;
 function acts(list){const a=$t('Act');a.innerHTML='';list.forEach(([t,fn,c])=>{const b=document.createElement('button');b.className=list.length>1?'ghost':(c||'ghost');b.textContent=t;b.onclick=()=>{if(!stepOkDone)fn(b)};a.append(b)})}
 function pop(t,c){const p=$t('Pop');p.textContent=t;p.setAttribute('fill',c||'#ffd25e');p.classList.remove('go');void p.getBoundingClientRect();p.classList.add('go')}
 function err(issue,what,right){buzz([25,60,25,60,25]);drillError(st,what,issue,right);pop('✗','#ff6b5a');const sg=$t('Stage');sg.classList.remove('shake');void sg.offsetWidth;sg.classList.add('shake')}
 const dist=()=>s.pos===s.wound?'на рані':Math.abs(s.pos-s.wound)+' см '+(s.pos<s.wound?'нижче':'вище')+' рани';
 function setBand(){band.setAttribute('transform',`translate(${X(s.pos)} 0)`);$t('Ring').setAttribute('cx',X(s.pos));
  const onJ=Math.abs(s.pos-s.elbow)<=2;$t('Joint').querySelector('rect').setAttribute('opacity',onJ&&s.phase==='place'?.45:0);
  $t('Dist').textContent=s.phase==='place'?(s.number===1?dist():(s.pos>=s.first+4?'вище першого, добре':'занадто близько до першого')):'';
  const tight=s.phase==='place'?0:Math.max(s.belt*.4,.4+s.turn*.6);$t('Strap').setAttribute('width',22-tight*6);$t('Strap').setAttribute('x',-11+tight*3);
  $t('Rod').style.transform=`rotate(${s.turn*540}deg)`}
 // ---------- кров ----------
 function frame(now){if(dead)return;const dt=Math.min(.1,(now-last)/1000);last=now;
  const rate=!s.bleeding?0:s.phase==='place'||s.phase==='belt'?1:Math.max(.12,1-s.turn/Math.max(.2,s.effort));
  if(rate>0&&Math.random()<rate*dt*9)drops.push({x:X(s.wound)+(Math.random()*8-4),y:122,v:0});
  pool=Math.min(70,pool+rate*dt*3.2);$t('Pool').setAttribute('rx',pool);$t('Pool').setAttribute('ry',pool*.28);
  const ml=Math.round((pool-8)*14);$t('Loss').innerHTML=`Втрата: <b>${Math.max(0,ml)}</b> мл`;
  drops=drops.filter(d=>(d.v+=dt*600,d.y+=d.v*dt,d.y<196));
  $t('Drops').innerHTML=drops.map(d=>`<ellipse cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" rx="2.4" ry="3.6" fill="#a31b1b"/>`).join('');
  const st_=$t('Stat');st_.textContent=s.bleeding?(rate<.5?'Кровотеча слабшає':'Кровотеча триває'):'Кровотеча зупинилась';st_.className=s.bleeding?'tqLeak':'tqDry';
  raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 // ---------- фази ----------
 function tgt(){const b=s.number===1?s.wound:s.first;for(let c=b+6;c<=Math.min(34,b+12);c++)if(Math.abs(c-s.elbow)>2)return c;return Math.min(34,b+6)}
 function place(){
  setBand();$t('Clip').setAttribute('opacity',0);$t('Ring').setAttribute('opacity',0);
  Hint.show(svg,{g:()=>s.pos===tgt()?'tap':'drag',a:()=>s.pos===tgt()?document.querySelector('#tqAct .cta'):[X(s.pos),122],b:()=>s.pos===tgt()?null:[X(tgt()),122],label:'Тягни турнікет і тисни «Накласти»'});tip(s.number===1?'<b>Рана видима.</b> Прямий тиск і тиснуча пов’язка не допомогли, 103 викликано. <b>Веди турнікет пальцем уздовж руки</b> туди, де треба, і натисни «Накласти».':'<b>Перший турнікет лишається.</b> Веди другий <b>вище першого</b>, у бік плеча.');
  say(s.number===1?L('place'):L('placeSecond'),'point');
  let drag=null;
  svg.onpointerdown=e=>{const p=pt(e);if(p.y<70||p.y>180)return;if(Math.abs(p.x-X(s.pos))>=34){const cm=Math.max(0,Math.min(34,Math.round((p.x-30)/9.2)));if(cm!==s.pos){s.pos=cm;setBand();buzz(Math.abs(cm-s.elbow)<=2?[12,30,12]:10)}}drag=true;svg.setPointerCapture(e.pointerId);band.classList.add('tqLift')};
  svg.onpointermove=e=>{if(!drag)return;const p=pt(e);const cm=Math.max(0,Math.min(34,Math.round((p.x-30)/9.2)));if(cm!==s.pos){s.pos=cm;setBand();
   const onJ=Math.abs(cm-s.elbow)<=2;buzz(onJ?[12,30,12]:6);if(cm!==cmTick){cmTick=cm;if(s.number===1&&cm-s.wound>=5&&cm-s.wound<=7)beep(700,.03,'sine',.05)}}};
  svg.onpointerup=()=>{if(!drag)return;drag=null;band.classList.remove('tqLift')};
  acts([['Накласти тут',()=>{const issue=model.place();if(issue)return err(issue,dist(),s.number===2?'Вище першого, без накладання на суглоб':'5–7 см вище видимої рани, поза суглобом');
   buzz([20,30,40]);SND.tap();pop(s.number===1?dist():'вище першого','#5fd39a');say(L('placed'),'ok');belt()},'cta']]);
 }
 function belt(){setBand();svg.onpointerdown=svg.onpointermove=svg.onpointerup=null;
  Hint.show(svg,{g:'swipe',a:()=>[X(s.pos)+24,137],b:()=>[X(s.pos)+120,137],label:'Тягни язичок або тримай кнопку'});tip('<b>Затягни стрічку:</b> тягни червоний язичок пальцем <b>праворуч</b>, поки стрічка не обхопить руку щільно.');say(L('belt'),'point');
  let d0=null;
  svg.onpointerdown=e=>{const p=pt(e);if(Math.abs(p.x-(X(s.pos)+24))<40&&Math.abs(p.y-137)<40){d0=p;svg.setPointerCapture(e.pointerId)}};
  svg.onpointermove=e=>{if(!d0)return;const p=pt(e),dx=p.x-d0.x;if(dx>3){d0=p;const before=s.phase;model.move(dx/160);buzz(5);setBand();if(s.phase!==before){buzz([30,40,30]);pop('щільно ✓','#5fd39a');say(L('beltOk'),'ok');d0=null;turn()}}};
  svg.onpointerup=()=>{d0=null};
  acts([]);holdBtn('Тримай, щоб затягнути стрічку',()=>{const before=s.phase;model.move(.035);buzz(6);setBand();if(s.phase!==before){buzz([30,40,30]);pop('щільно ✓','#5fd39a');say(L('beltOk'),'ok');turn();return true}});
 }
 function turn(){setBand();const ring=$t('Ring');ring.setAttribute('opacity',1);ring.classList.add('obPulse');
  Hint.show(svg,{g:'circle',a:()=>[X(s.pos),116],r:24,label:'Крути по колу або тримай кнопку'});tip('<b>Крути вороток:</b> веди пальцем <b>по колу</b> навколо стержня. Дивись на рану, а не на кількість обертів.');say(L('turn'),'point');
  let piv=null;
  svg.onpointerdown=e=>{const p=pt(e);const cx=X(s.pos);if((!s.bleeding||s.turn>=1)&&(Math.hypot(p.x-(cx-17),p.y-102)<16||Math.hypot(p.x-(cx+17),p.y-130)<16)){const issue=model.lock();if(issue)return err(issue,'Завчасна фіксація','Дотягнути й перевірити кровотечу');return locked()}if(Math.hypot(p.x-cx,p.y-116)<60){piv={a:Math.atan2(p.y-116,p.x-X(s.pos))};svg.setPointerCapture(e.pointerId);ring.classList.remove('obPulse')}};
  svg.onpointermove=e=>{if(!piv||s.phase!=='turn')return;const p=pt(e);if(Math.hypot(p.x-X(s.pos),p.y-116)<10)return;const a=Math.atan2(p.y-116,p.x-X(s.pos));let d=a-piv.a;d=Math.atan2(Math.sin(d),Math.cos(d));piv.a=a;
   if(s.turn>=1||!s.bleeding)return;const was=s.bleeding;model.move(Math.abs(d)/(Math.PI*3));setBand();
   const h=Math.floor(s.turn*3);if(h!==halfTurns){halfTurns=h;buzz(22);beep(300+h*40,.04,'square',.06)}
   if(was&&!s.bleeding){buzz([40,50,60]);pop('кров зупинилась','#5fd39a');say(L('stopped'),'ok');lockPrompt()}
   else if(s.turn>=1){buzz([60]);say(L('maxTurn'),'point');lockPrompt()}
   else if(performance.now()-talk>2600){talk=performance.now();say(s.turn<s.effort*.5?L('turnMore'):L('turnAlmost'),'point')}};
  svg.onpointerup=()=>{piv=null};
  acts([['Зафіксувати вороток',()=>{const issue=model.lock();if(issue)return err(issue,'Завчасна фіксація','Дотягнути й перевірити кровотечу');locked()}],['Перевірити рану',()=>{const issue=model.check();if(issue){setBand();return err(issue,'Перевірка без фіксації','Зафіксувати вороток, оцінити кровотечу')}}]]);
  holdBtn('Тримай, щоб крутити вороток',()=>{if(s.phase!=='turn'||s.turn>=1||!s.bleeding)return true;const was=s.bleeding;model.move(.012);setBand();const h=Math.floor(s.turn*3);if(h!==halfTurns){halfTurns=h;buzz(22);beep(300+h*40,.04,'square',.06)}
   if(was&&!s.bleeding){buzz([40,50,60]);pop('кров зупинилась','#5fd39a');say(L('stopped'),'ok');lockPrompt();return true}
   if(s.turn>=1){buzz([60]);say(L('maxTurn'),'point');lockPrompt();return true}});
 }
 function holdBtn(label,step){const a=$t('Act');const b=document.createElement('button');b.className='holdbtn';b.innerHTML=`<i></i><span>${label}</span>`;a.prepend(b);let iv=0;const stop=()=>{clearInterval(iv);iv=0;b.classList.remove('on')};
  b.onpointerdown=e=>{e.preventDefault();if(stepOkDone||iv)return;b.classList.add('on');iv=setInterval(()=>{if(!b.isConnected)return stop();if(step()){stop();b.remove()}},70)};['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stop))}
 function lockPrompt(){$t('Clip').setAttribute('opacity',1);$t('Clip').classList.add('obPulse');Hint.show(svg,{g:'tap',a:()=>$t('Clip'),label:'Торкнись тримача'});tip('<b>Заведи вороток у тримач</b>. Торкнись синього тримача, інакше він розкрутиться.')}
 function locked(){$t('Clip').classList.remove('obPulse');$t('Ring').setAttribute('opacity',0);buzz([20,40,20]);SND.tap();pop('зафіксовано','#7fb3e6');svg.onpointerdown=svg.onpointermove=svg.onpointerup=null;
  Hint.show(svg,{g:'tap',a:()=>[X(s.wound),118],label:'Торкнись рани'});tip('<b>Перевір рану:</b> торкнись її. Чи справді кров не йде?');say(L('locked'),'point');
  svg.onpointerdown=e=>{const p=pt(e);if(Math.hypot(p.x-X(s.wound),p.y-118)<30)check()};
  acts([['Подивитись на рану',check,'cta']]);
 }
 function check(){svg.onpointerdown=null;const issue=model.check();if(issue)return err(issue,'Перевірка','Перевірити після фіксації');
  if(s.phase==='record')return record();
  // кров іде попри затягнутий і зафіксований турнікет
  buzz([200]);pop('кров іде!','#ff6b5a');say(L('stillBleeding'),'bad');
  tip('<b>Кров досі йде,</b> хоча турнікет затягнутий і зафіксований. Є запасний турнікет і місце вище.');
  acts(shuf([['Накласти другий вище першого',()=>{model.add();drawFirst();place()},'cta'],['Зняти перший і накласти заново',()=>err('Не послаблюй і не знімай перший. У цьому випадку є місце для другого вище.','Перенести перший','Залишити перший та накласти другий вище')],['Чекати бригаду',()=>err(L('waitBleed'),'Очікування при кровотечі','Накласти другий турнікет вище')]]));
 }
 function drawFirst(){const f=$t('First');f.innerHTML=`<rect x="${X(s.first)-8}" y="90" width="16" height="58" rx="4" fill="#16191d" stroke="#5a5f66" stroke-width="2"/><text x="${X(s.first)}" y="168" text-anchor="middle" class="tqTagT">1</text>`;f.setAttribute('opacity',1);s.turn=0;halfTurns=0}
 function record(){svg.onpointerdown=null;buzz([40,60,40]);
  const times=s.number===2?[first,secondTime]:[first];
  tip('<b>Кровотечу зупинено.</b> Запиши час накладання на турнікеті маркером, чотирма цифрами.');say(L('record'),'ok');
  $t('Act').innerHTML=times.map((v,i)=>`<label class="timeEntry tqTime">Турнікет № ${i+1} · накладено о ${v}<input class="fld" id="time${i}" inputmode="numeric" maxlength="5" data-time autocomplete="off" placeholder="ГГ:ХХ"></label>`).join('')+'<button class="cta" id="tqSave">Записати час</button>';
  $t('Save').onclick=()=>{for(const [i,v] of times.entries()){const inp=document.getElementById('time'+i);if(inp.value.trim().replace(':','')!==v.replace(':','')){say(L('timeWrong'),'point');buzz([15,40,15]);inp.focus();return}}
   $t('Tag').textContent='T '+times.at(-1);stepOkDone=true;SND.ok();flash('ok');pop('час записано','#5fd39a');
   say(s.number===2?L('doneTwo'):L('doneOne'),'ok');
   nextButton('Час зафіксовано. Не послаблюй турнікет. Перевіряй, чи не відновилась кровотеча, до передачі бригаді. Якщо другого немає або він не допоміг, застосуй прямий тиск або тампонування рани.')};
 }
 place();
}
if(typeof band==='function'){band=tqGame}
