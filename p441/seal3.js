'use strict';
/* Оклюзійна наліпка — торс із Blender, що дихає. Як на манекені: шкіру треба витерти, наліпок у комплекті дві,
   клеїти — наприкінці видиху. Приклеїв на вдиху або на мокру шкіру — наліпка відстала й пропала.
   Обидві зіпсовано — новий комплект і все спочатку. Погіршення — потягнути за язичок і зняти. */
function sealReal(st,onDone){
 const Lx=(DATA.max.drills&&DATA.max.drills.seal)||{};const L=k=>g(pick(Lx[k]||['…']));
 let raf=0,dead=false;
 exerciseTop(st,'Проникна рана грудей',`<div class="rl"><div class="rlStage" id="slStage3"><div class="rlLoad">Готую сцену…</div>
  <div class="rlHud"><span id="s3Ph">дихає часто</span><span id="s3Kit"></span></div><div class="rlChip" id="s3Chip"></div>
  <div class="s3Bar"><i id="s3Lv"></i></div><div class="rlDim" id="s3Dim"></div></div>
  <div class="rlTask" id="s3Task"></div><div class="rlTray s3Tray" id="s3Tray"></div><div class="rlAct" id="s3Act"></div></div>`);
 const $s=id=>document.getElementById('s3'+id),box=document.getElementById('slStage3');
 cleanup=()=>{dead=true;cancelAnimationFrame(raf);Hint.clear();document.querySelectorAll('.s3Fly').forEach(x=>x.remove())};
 const task=(n,t)=>{$s('Task').innerHTML=`<b>${n}</b>${t?`<span>${t}</span>`:''}`};
 let popT=0;const chip=(t,c)=>{const e=$s('Chip');e.textContent=t||'';e.className='rlChip'+(t?' on '+(c||''):'')};const pop=(t,c)=>{chip(t,c||'ok');clearTimeout(popT);popT=setTimeout(()=>chip(''),1800)};
 function err(what,why,right){buzz([25,60,25,60,25]);drillError(st,what,why,right);box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake')}
 Real.stage(box,'chest').then(async R=>{if(dead)return;await R.load(Object.keys(R.F));if(dead)return;box.querySelector('.rlLoad').remove();run(R)})
  .catch(()=>{const l=box.querySelector('.rlLoad');if(l)l.innerHTML='Не вдалося завантажити сцену. <button class="ghost" onclick="show()">Ще раз</button>'});

 function run(R){
  const W=R.M.info['open:0'].map(v=>v*1000),F=R.F;
  const mask=document.createElement('canvas');mask.width=mask.height=250;const mx=mask.getContext('2d');const tmp=document.createElement('canvas');tmp.width=tmp.height=1000;const tx=tmp.getContext('2d');
  const s={calm:false,t:0,b:.5,ph:'in',kit:2,state:'open',wiped:0,phase:'work',peel:0,fall:null,bad:0,distress:false};
  let last=performance.now();
  $s('Dim').className='rlDim';box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=null;
  const kit=()=>{$s('Kit').textContent='наліпок: '+s.kit};kit();
  // ---------- дихання ----------
  // спокійно: вдих 1.7 с, видих 2.3 с, пауза 1.4 с; часто: 0.75 / 0.75 / 0.28
  function cycle(dt){const c=s.calm?[1.7,2.3,1.4]:s.distress?[.5,.5,.1]:[.75,.75,.28],T=c[0]+c[1]+c[2];s.t=(s.t+dt)%T;const e=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
   if(s.t<c[0]){s.ph='in';s.b=e(s.t/c[0])}else if(s.t<c[0]+c[1]){s.ph='out';s.b=1-e((s.t-c[0])/c[1])}else{s.ph='end';s.b=0}
   if(!s.calm)s.b*=.75}
  function layer(p,b,a=1){const q=b*5,i=Math.min(4,Math.floor(q)),f=q-i;R.put(p+i,a);if(f>.02)R.put(p+(i+1),a*f)}
  function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;cycle(dt);
   R.cx.clearRect(0,0,1000,1000);layer('c',s.b);
   if(s.wiped<1&&(s.state==='open'||s.state==='bad')){const q=s.b*5,i=Math.min(4,Math.floor(q)),f=q-i;tx.globalCompositeOperation='source-over';tx.clearRect(0,0,1000,1000);[[i,1],[i+1,f]].forEach(([n,a])=>{const b=F['o'+n];tx.globalAlpha=a;tx.drawImage(R.I['o'+n],b[0],b[1],b[2],b[3])});tx.globalAlpha=1;tx.globalCompositeOperation='destination-out';tx.drawImage(mask,0,0,1000,1000);R.cx.drawImage(tmp,0,0)}
   if(s.state==='seal')layer('s',s.b);
   if(s.state==='bad'){const k=s.b<.4?1:s.b<.8?3:5;R.put('b'+k,1)}
   if(s.fall){s.fall.t+=dt;const f=s.fall,b=F.crump,p=f.t/1.1;if(p>=1)s.fall=null;else{const c=R.cx;c.save();c.globalAlpha=1-p*p;c.translate(W[0]+p*260,W[1]+p*p*620);c.rotate(p*2.2);c.drawImage(R.I.crump,-b[2]/2,-b[3]/2,b[2],b[3]);c.restore()}}
   if(s.peel>0){const b=F.new,c=R.cx;c.save();c.translate(W[0]+s.pdx,W[1]+s.pdy);c.rotate(.25*s.peel);c.drawImage(R.I[s.peel>.6?'crump':'new'],-b[2]/2,-b[3]/2,b[2],b[3]);c.restore()}
   const h=$s('Ph');h.textContent=s.ph==='in'?'вдих':s.ph==='out'?'видих…':'кінець видиху';h.className=s.ph==='end'?'dry':'';$s('Lv').style.height=(8+s.b*92)+'%';$s('Lv').className=s.ph==='end'?'go':''}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  // ---------- спорядження ----------
  function tray(on=true){const t=$s('Tray');t.innerHTML='';if(!on)return;
   const mk=(k,src,n,drag)=>{const b=document.createElement('button');b.type='button';b.className='rlTool';b.dataset.k=k;b.innerHTML=`<img src="${src}" alt=""><span>${n}</span>`;if(drag)dragOut(b);else Real.tool(b,box,()=>wipe());t.append(b)};
   const v=document.createElement('button');v.type='button';v.className='rlTool s3Say'+(s.calm?' used':'');v.dataset.k='voice';v.innerHTML='<em>«Видихніть повністю — і затримайте»</em><span>Сказати</span>';v.onclick=voice;
   mk('gauze',Real.ROOT+'tools/gauze.webp','Витерти шкіру');t.append(v);mk('seal',Real.ROOT+'chest/new.webp','Наліпка · тягни',true)}
  function voice(){if(s.calm)return pop('Уже дихає повільніше');s.calm=true;s.t=0;buzz(15);say(L('askOk'),'ok');tray();next()}
  function next(){if(s.phase!=='work')return;
   if(s.wiped<1){task('Груди в крові, з рани йдуть бульбашки','Потрібна суха шкіра. Витри її пальцем просто на грудях.');return}
   if(!s.calm){task('Дихає часто: кінець видиху майже не зловити','Попроси видихнути повністю й затримати.');return}
   task('Тягни наліпку на рану','Відпускай палець у кінці видиху, коли смужка збоку стане зеленою.');Hint.show(box,{g:'drag',a:()=>document.querySelector('#s3Tray [data-k=seal]'),b:()=>R.scr(...W),label:'Відпусти в кінці видиху',delay:700})}
  // ---------- витерти ----------
  function wipe(quiet){if(s.wiped>=1)return pop('Шкіра вже суха');if(quiet!==true)task('Витри шкіру навколо рани','Води пальцем, доки кров не зійде.');
   Hint.show(box,{g:'swipe',a:()=>R.scr(W[0]-110,W[1]+60),b:()=>R.scr(W[0]+120,W[1]+110),label:'Три шкіру пальцем'});
   let on=null;const fly=document.createElement('img');fly.src=Real.ROOT+'tools/gauze.webp';fly.className='s3Fly wipe';
   const go=e=>{const p=R.pt(e);mx.globalCompositeOperation='source-over';const x=p.x/4,y=p.y/4,gr=mx.createRadialGradient(x,y,4,x,y,19);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');mx.fillStyle=gr;mx.fillRect(x-20,y-20,40,40);fly.style.left=e.clientX+'px';fly.style.top=e.clientY+'px';
     if(!on.n||++on.n%9===0){on.n=on.n||1;buzz(5);measure()}};
   const bx=F.o0;function measure(){const d=mx.getImageData((W[0]-90)/4,(W[1]-85)/4,46,56).data;let c=0,n=0;for(let i=3;i<d.length;i+=16){n++;if(d[i]>110)c++}s.wiped=Math.min(.99,c/n);chip('чисто '+Math.round(s.wiped*100)+' %');
     if(s.wiped>.86){s.wiped=1;box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=null;fly.remove();Hint.clear();buzz([30,40,30]);SND.tap();pop('Шкіра суха');say('Суха шкіра — половина успіху. Мокру наліпка не любить.','ok');next()}}
   box.onpointerdown=e=>{e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){ }on={n:0};document.body.append(fly);Hint.clear();go(e)};
   box.onpointermove=e=>{if(on)go(e)};box.onpointerup=box.onpointercancel=()=>{on=null;fly.remove()}}
  // ---------- наліпка ----------
  function dragOut(b){let fly=null,lz=0,sx=0,sy=0;
   b.onpointerdown=e=>{if(s.phase!=='work'||s.kit<=0||fly||s.state==='bad')return;e.preventDefault();sx=e.clientX;sy=e.clientY;b.setPointerCapture(e.pointerId);Hint.clear();fly=document.createElement('img');fly.src=Real.ROOT+'chest/new.webp';fly.className='s3Fly';fly.style.width=F.new[2]/1000*R.cv.getBoundingClientRect().width+'px';document.body.append(fly);mv(e);buzz(10);b.classList.add('out')};
   const up=70;function mv(e){fly.style.left=e.clientX+'px';fly.style.top=(e.clientY-(e.pointerType==='touch'?up:0))+'px'}
   b.onpointermove=e=>{if(!fly)return;mv(e);const p=pos(e);if(Math.hypot(p.x-W[0],p.y-W[1])<90){chip(s.ph==='end'?'Зараз! Відпускай':'Чекай кінця видиху',s.ph==='end'?'ok':'');if(performance.now()-lz>220){lz=performance.now();buzz(s.ph==='end'?20:5)}}else chip('')};
   const pos=e=>R.pt({clientX:e.clientX,clientY:e.clientY-(e.pointerType==='touch'?up:0)});
   b.onpointercancel=()=>{if(fly){fly.remove();fly=null;b.classList.remove('out');chip('')}};
   b.onpointerup=e=>{if(!fly)return;if(Math.hypot(e.clientX-sx,e.clientY-sy)<12){fly.remove();fly=null;b.classList.remove('out');pop('Перетягни наліпку на рану');return}const p=pos(e);fly.remove();fly=null;b.classList.remove('out');chip('');
    const d=Math.hypot(p.x-W[0],p.y-W[1]);if(d>330)return;            // передумав — наліпка лишилась у комплекті
    if(d>105)return waste('Наліпка мимо рани',L('missWound'),'Центр наліпки — точно на рану');
    if(s.wiped<1)return waste('Наліпка на мокру шкіру','Шкіра в крові — клей не взявся, наліпка сповзла. Спершу витри.','Спершу витерти шкіру насухо');
    if(s.ph==='in')return waste('Наліпка на вдиху',L('onInhale'),'Клеїти в кінці видиху');
    if(s.ph==='out'&&s.b>.12)return waste('Видих ще тривав',L('early'),'Дочекатися кінця видиху');
    s.state='seal';s.phase='edges';s.kit--;kit();buzz([30,40,30]);SND.tap();pop('Прилипла');say(L('stuck'),'ok');edges()}}
  function waste(w,why,right){s.kit--;kit();s.state='bad';err(w,why,right);
   setTimeout(()=>{if(dead)return;s.state='open';s.fall={t:0};if(s.wiped>=1)s.wiped=1;
    if(s.kit<=0){s.phase='over';setTimeout(()=>{if(dead)return;$s('Dim').innerHTML='<b>Наліпок більше немає</b><span>Обидві зіпсовано. На тренажері беремо новий комплект і починаємо з початку.</span><button class="cta">Новий комплект</button>';$s('Dim').className='rlDim on';$s('Dim').querySelector('button').onclick=()=>run(R)},900)}
    else{task('Ця пропала: клей більше не тримає','Лишилась одна. Не поспішай.');setTimeout(()=>{if(!dead&&s.phase==='work')next()},2200)}},1500)}
  // ---------- краї ----------
  function edges(){tray(false);task('Притисни краї по колу','Обведи пальцем білу рамку, щоб повітря не йшло збоку.');const seen=new Set();let on=false;const rr=125;
   Hint.show(box,{g:'circle',a:()=>R.scr(...W),r:rr/1000*R.cv.getBoundingClientRect().width,label:'Обведи краї наліпки'});
   const ring=()=>{};box.onpointerdown=e=>{e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){ }on=true;Hint.clear()};box.onpointerup=box.onpointercancel=()=>{on=false};
   box.onpointermove=e=>{if(!on)return;const p=R.pt(e),d=Math.hypot(p.x-W[0],p.y-W[1]);if(d<60||d>250)return;const a=Math.floor(((Math.atan2(p.y-W[1],p.x-W[0])*180/Math.PI)+360)%360/18);if(!seen.has(a)){seen.add(a);buzz(9);chip('краї '+Math.round(seen.size/20*100)+' %')}
    if(seen.size>=19){box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=null;buzz([40,60,40]);SND.ok();pop('Герметично');say(L('sealed'),'ok');if(onDone)return onDone();watch()}}}
  // ---------- спостереження ----------
  function watch(){s.phase='watch';task('Стеж за диханням','Рану закрито. Не відходь.');
   setTimeout(()=>{if(dead)return;s.calm=false;s.distress=true;box.classList.add('blue');buzz([120,80,120]);chip('Задихається!','bad');say('Щойно було краще, а тепер губи синіють. Повітря застрягло всередині. Що робиш із наліпкою?','bad');
    task('Минуло кілька хвилин: різко гірше','Випусти повітря — червоний язичок наліпки під пальцем.');const tab=()=>[W[0]+F.new[2]*.47,W[1]-2];
    Hint.show(box,{g:'drag',a:()=>R.scr(...tab()),b:()=>R.scr(tab()[0]+170,tab()[1]-150),label:'Потягни за язичок',delay:3500});
    let d=null;box.onpointerdown=e=>{const p=R.pt(e),t=tab();e.preventDefault();if(Math.hypot(p.x-t[0],p.y-t[1])<100){d=p;try{box.setPointerCapture(e.pointerId)}catch(_){ }buzz(12)}else if(Math.hypot(p.x-W[0],p.y-W[1])<120)err('Тиск на наліпку при погіршенні',L('pressMore'),'Зняти наліпку за язичок')};
    box.onpointermove=e=>{if(!d)return;const p=R.pt(e),q=Math.hypot(p.x-d.x,p.y-d.y);if(q>25&&s.state==='seal'){s.state='open';s.wiped=1;SND.tap()}if(s.state==='open'){s.peel=Math.min(1,q/200);s.pdx=p.x-d.x;s.pdy=p.y-d.y}if(q>190){d=null;box.onpointermove=box.onpointerdown=box.onpointerup=null;s.peel=0;s.fall={t:0};relief()}};
    box.onpointerup=box.onpointercancel=()=>{if(d&&s.state==='open'){s.state='seal';s.peel=0}d=null}},3200)}
  function relief(){s.distress=false;s.calm=true;s.t=0;box.classList.remove('blue');buzz([30,60,30]);chip('');pop('Повітря вийшло');task('Дихає вільніше. Хто має про це знати?','');
   const a=$s('Act');a.innerHTML='<button class="cta">Повторно викликати 103</button>';a.firstChild.onclick=()=>{a.innerHTML='';stepOkDone=true;SND.ok();flash('ok');say(L('done'),'ok');task('103 знає про погіршення','Лишайся поруч, оглянь спину й боки: чи немає інших ран.');
    nextButton('Витри шкіру, попроси повністю видихнути й наклади наліпку в кінці видиху, притисни краї. Оглянь груди й спину: закрий усі такі рани. За різкого погіршення зніми пов’язку й повторно виклич 103.')}}
  say(L('intro'),'point');tray();next();wipe(true);
  window.__sl3={s,R,W};
 }
}
if(typeof breathSeal==='function'){breathSeal=sealReal}
