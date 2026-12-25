'use strict';
/* MARCH крупним планом: кожна літера — своя сцена з Blender, і працюєш саме з тією частиною тіла.
   M — перевір (і дотягни) турнікет на стегні; A — підніми підборіддя й потримай; R — наліпка в кінці видиху;
   C — пропущена рана на руці: тиск і пов'язка; H — натягни термоковдру. Між ними сам вибираєш наступну літеру. */
function marchReal(st){
 const Lx=(DATA.max.drills&&DATA.max.drills.march)||{};const L=k=>g(pick(Lx[k]||['…']));
 const LT=[['M','кровотеча','Кров убиває найшвидше: хвилини.'],['A','дихальні шляхи','Без прохідних шляхів повітря не дійде до легень.'],['R','дихання','Спершу повітря має звідки зайти, а тоді дивимось груди.'],['C','повторний огляд','Дрібніші рани — після того, що вбиває за хвилини.'],['H','тепло','Ковдра — останньою: інакше закриєш собі огляд.']];
 let i=0,dead=false,raf=0;const loose=Math.random()<.6,silent=Math.random()<.65;
 const bar=()=>`<div class="m3Bar">${LT.map((l,k)=>`<b class="${k<i?'d':k===i?'c':''}">${l[0]}</b>`).join('')}</div>`;
 const putBar=()=>{const q=document.querySelector('#sheet .q');if(q){document.querySelector('#sheet .m3Bar')?.remove();q.insertAdjacentHTML('afterend',bar())}};
 const own=()=>{cleanup=()=>{dead=true;cancelAnimationFrame(raf);Hint.clear()}};
 function shell(t,id){dead=false;own();exerciseTop(st,t,`<div class="rl"><div class="rlStage" id="m3Stage"><div class="rlLoad">Готую сцену…</div><div class="rlHud"><span id="m3Hud"></span></div><div class="rlChip" id="m3Chip"></div></div><div class="rlTask" id="m3Task"></div><div class="rlAct" id="m3Act"></div></div>`);putBar();return document.getElementById('m3Stage')}
 const $m=k=>document.getElementById('m3'+k),task=(n,t)=>{$m('Task').innerHTML=`<b>${n}</b>${t?`<span>${t}</span>`:''}`};
 let popT=0;const chip=(t,c)=>{const e=$m('Chip');if(e){e.textContent=t||'';e.className='rlChip'+(t?' on '+(c||''):'')}},pop=(t,c)=>{chip(t,c||'ok');clearTimeout(popT);popT=setTimeout(()=>chip(''),1700)};
 const err=(w,y,r)=>{buzz([25,60,25,60,25]);drillError(st,w,y,r)};
 const fail=box=>{const l=box.querySelector('.rlLoad');if(l)l.innerHTML='Не вдалося завантажити сцену. <button class="ghost" onclick="show()">Ще раз</button>'};
 // ---------- вибір наступної літери ----------
 function choose(line){try{cleanup()}catch(_){ }dead=false;own();const done=i;
  exerciseTop(st,'Огляд MARCH',`<div class="m3Pick"><p>${done?`<b>${LT[done-1][0]} — готово.</b> Яка літера далі?`:'<b>Андрій лежить на спині, стріляють далеко.</b> З якої літери почнеш?'}</p><div>${LT.map((l,k)=>`<button type="button" data-k="${k}" ${k<done?'disabled':''}><b>${l[0]}</b><span>${k<done?l[1]:''}</span></button>`).join('')}</div></div>`);
  say(line||'П’ять літер, один порядок. Він не для краси.','point');
  document.querySelectorAll('.m3Pick button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(k!==i){err(`${LT[k][0]} замість ${LT[i][0]}`,LT[i][2],`Далі ${LT[i][0]} — ${LT[i][1]}`);b.classList.add('x');setTimeout(()=>b.classList.remove('x'),500);return}buzz(20);SND.tap();[M,A,R,C,H][i]()})}
 const next=line=>{i++;buzz([30,50,30]);SND.ok();setTimeout(()=>{if(!dead)choose(line)},1300)};
 // ---------- M ----------
 function M(){const box=shell('M · масивна кровотеча');
  Real.stage(box,'leg').then(async R=>{const K=k=>`turn_6_${(k/18).toFixed(4)}`;await R.load(['base','pool_.03','pool_.048','lock_6','time_6',...Array.from({length:17},(_,k)=>K(k+1))]);if(dead)return;box.querySelector('.rlLoad').remove();
   let tq=loose?K(12):'time_6',ml=0,go=loose,last=performance.now();const W=R.M.info.wound.map(v=>v*1000);
   const fr=n=>{if(dead)return;raf=requestAnimationFrame(fr);const dt=Math.min(.1,(n-last)/1000);last=n;if(go)ml=Math.min(1,ml+dt/14);R.put('base');R.put('pool_.03');R.put('pool_.048',ml);R.put(tq);$m('Hud').textContent=go?'калюжа росте':'калюжа не росте';$m('Hud').className=go?'leak':'dry'};raf=requestAnimationFrame(fr);
   task('Турнікет він наклав сам. Чи тримає?','Торкнись плями й подивись на калюжу.');say(L('m'),'point');Hint.show(box,{g:'tap',a:()=>R.scr(...W),label:'Торкнись плями'});
   box.onpointerdown=e=>{const p=R.pt(e);if(Math.hypot(p.x-W[0],p.y-W[1])>190)return pop('Дивись, де кров','bad');box.onpointerdown=null;Hint.clear();buzz(20);
    if(!loose){pop('Сухо, тримає');say(L('tqOk'),'ok');task('Турнікет тримає, час записано','Не чіпай його і йди далі.');return next(L('mOk'))}
    pop('Свіжа кров!','bad');say('Турнікет є, а кров іде. Недотягнув — рукам було слизько. Дотягни, але не знімай.','bad');task('Дотягни вороток','Крути по колу до зупинки крові й заведи в тримач.');
    Real.windlass({box,R,C:R.M.info['belt:6'].rod.map(v=>v*1000),k0:12,eff:16,chip,pop,set(k,up){tq=k===18?'lock_6':k<=0?K(1):K(k);const was=go;go=k<16;if(was&&!go&&up){pop('Кров зупинилась. У тримач!');buzz([40,50,60])}},lost(){say('Розкрутився! Веди кінець аж у тримач і лише тоді відпускай.','bad')},
     lock(){tq='time_6';go=false;pop('Тримає');say(L('tqOk'),'ok');task('Кров зупинено','Турнікет дотягнуто, час на ньому є.');next(L('mOk'))}})}
  }).catch(()=>fail(box))}
 // ---------- A ----------
 function A(){const box=shell('A · дихальні шляхи');
  Real.stage(box,'head').then(async R=>{const N=[0,.1667,.3333,.5,.6667,.8333,1].map(v=>'t_'+v);await R.load([...N,'o_t_0']);if(dead)return;box.querySelector('.rlLoad').remove();
   let t=0,tg=0,hold=0,ask=false,ok=false,last=performance.now();const I=R.M.info,at=k=>I[k].map(v=>v*1000);
   const fr=n=>{if(dead)return;raf=requestAnimationFrame(fr);const dt=Math.min(.1,(n-last)/1000);last=n;t+=(tg-t)*Math.min(1,dt*12);
     if(!silent)R.put('o_t_0');else{const q=t*6,k=Math.min(5,Math.floor(q));R.put(N[k]);if(q-k>.03)R.put(N[k+1],q-k)}
     if(ask&&silent&&!ok){if(t>.82){hold+=dt;chip('Слухай дихання… '+Math.max(1,Math.ceil(4-hold)));if(hold>4){ok=true;box.onpointerdown=box.onpointermove=box.onpointerup=null;pop('Дихає');buzz([40,40,40]);$m('Hud').textContent='дихає';$m('Hud').className='dry';say(L('aTilt'),'ok');task('Шляхи відкрито, він дихає','Язик більше не закриває горло.');next()}}else{if(hold>0)chip('');hold=0}}};raf=requestAnimationFrame(fr);
   $m('Hud').textContent='очі '+(silent?'заплющені':'розплющені');task('Чи він тебе чує?','Торкнись обличчя й озвись: «Андрію, чуєш мене?»');say(L('a'),'point');Hint.show(box,{g:'tap',a:()=>R.scr(...at('brow0')),label:'Озвись до нього'});
   box.onpointerdown=()=>{Hint.clear();ask=true;buzz(15);
     if(!silent){box.onpointerdown=null;pop('«Ммм… чую…»');say(L('aTalk'),'ok');task('Відповідає — шляхи прохідні','Говорить, отже повітря проходить.');return next()}
     pop('Мовчить','bad');say(L('aSilent'),'bad');task('Підніми підборіддя й тримай','Веди підборіддя вгору й назад. Тримай, поки слухаєш дихання.');$m('Hud').textContent='хропе';$m('Hud').className='leak';
     const c=()=>at('chin0');Hint.show(box,{g:'drag',a:()=>R.scr(...c()),b:()=>{const q=c();return R.scr(q[0]+60,q[1]-210)},label:'Підборіддя вгору — і тримай',wait:2500});let d=null;
     box.onpointerdown=e=>{const p=R.pt(e);e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){ }if(Math.hypot(p.x-c()[0],p.y-c()[1])>330)return pop('Бери за підборіддя','bad');d=p;Hint.clear()};
     box.onpointermove=e=>{if(!d)return;const p=R.pt(e),v=((d.y-p.y)+.5*(p.x-d.x))/230;tg=Math.max(0,Math.min(1,v));};
     box.onpointerup=box.onpointercancel=()=>{if(d&&hold>.4&&!ok){pop('Не відпускай: язик знову западає','bad');buzz([20,40,20])}d=null;tg=0}}
  }).catch(()=>fail(box))}
 // ---------- R, C — ті самі сцени, що й окремі вправи ----------
 function R(){cleanup();dead=false;sealReal(st,()=>{own2();next(L('rOk'))});putBar();document.querySelector('#sheet .q').textContent='R · дихання й груди'}
 function C(){cleanup();dead=false;tqReal(st,'small',()=>{own2();next(L('cOk'))});putBar();document.querySelector('#sheet .q').textContent='C · повторний огляд';say(L('cFound'),'point')}
 function own2(){const c=cleanup;cleanup=()=>{c();dead=true;cancelAnimationFrame(raf);Hint.clear()}}
 // ---------- H ----------
 function H(){const box=shell('H · тепло');
  Real.stage(box,'chest').then(async R=>{await R.load(['c2','s2','f0','f1','f2','f3','f4','f5']);if(dead)return;box.querySelector('.rlLoad').remove();let v=0,tg=0,last=performance.now(),ok=false;
   const fr=n=>{if(dead)return;raf=requestAnimationFrame(fr);const dt=Math.min(.1,(n-last)/1000);last=n;v+=(tg-v)*Math.min(1,dt*10);R.put('c2');R.put('s2');const q=v*5,k=Math.min(4,Math.floor(q+.001));R.put('f'+k);if(q-k>.04)R.put('f'+(k+1),q-k)};raf=requestAnimationFrame(fr);
   task('Укрий його термоковдрою','Візьми за край і тягни до шиї.');say(L('h'),'point');Hint.show(box,{g:'drag',a:()=>R.scr(520,900),b:()=>R.scr(420,230),label:'Тягни ковдру до шиї'});let d=null,b0=0;
   box.onpointerdown=e=>{if(ok)return;e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){ }d=R.pt(e);b0=tg;Hint.clear();buzz(10)};
   box.onpointermove=e=>{if(!d||ok)return;const p=R.pt(e),o=tg;tg=Math.max(0,Math.min(1,b0+(d.y-p.y)/600));if(Math.floor(tg*12)!==Math.floor(o*12))buzz(6);if(tg>.96){ok=true;tg=1;box.onpointerdown=box.onpointermove=null;pop('Укрито до шиї');say(L('hOk'),'ok');i=5;putBar();setTimeout(()=>!dead&&fin(),900)}};
   box.onpointerup=box.onpointercancel=()=>{if(d&&!ok&&tg>.1)say(L('hMore'),'point');d=null}
  }).catch(()=>fail(box))}
 function fin(){stepOkDone=true;SND.ok();flash('ok');task('Огляд завершено','Передай бригаді: час турнікета, рана грудей закрита, рана руки перев’язана.');say(L('done'),'ok');
  nextButton('MARCH — це порядок: кровотеча → дихальні шляхи → дихання й груди → повторний огляд → тепло. Передай бригаді час турнікета й зміни стану. Якщо загроза знову пряма — переоціни безпеку.')}
 choose();window.__m3={get i(){return i},loose,silent};
}
if(typeof marchGame==='function'){marchGame=marchReal}
