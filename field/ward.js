'use strict';
// Adult START drill for a trained team. Four breathing casualties, no active haemorrhage.
const wardTests=['Ходьба','Дихання','Пульс','Команда'];
const wardTags=['І · Негайно','ІІ · Відкладено','ІІІ · Легкі'];
function startPath({walk,rpm,radial,obeys}){
 const seen=[walk?'Іде самостійно':'Не може йти'];
 if(walk)return {seen,tag:2,reason:'Може йти. Спрямуй до місця збору під нагляд для повторного огляду.'};
 seen.push('Дихає · '+rpm+'/хв');
 if(rpm>30)return {seen,tag:0,reason:'Частота дихання понад 30/хв. Не затримуй сортування для перевірки пульсу.'};
 seen.push(radial?'Пульс є':'Пульсу на зап’ястку немає');
 if(!radial)return {seen,tag:0,reason:'Променевий пульс не визначається. Це ознака недостатньої перфузії.'};
 seen.push(obeys?'Стискає руку на прохання':'Не виконує команду');
 return {seen,tag:obeys?1:0,reason:obeys?'Не ходить, дихає до 30 разів за хвилину, променевий пульс є, виконує команду.':'Не виконує просту команду. Потрібна негайна допомога.'}
}
function wardCases(repeat){
 const pair=mix([28,29]),lying=mix([30,31]),rate=()=>16+Math.floor(Math.random()*6)*2;
 const high=()=>32+Math.floor(Math.random()*5)*2;
 const types=repeat?[
  [28,false,high(),true,true,2],[29,true,rate(),true,true,2],
  [30,false,rate(),true,false,1],[31,false,rate(),true,true,1]
 ]:[
  [pair[0],true,rate(),true,true],[pair[1],false,rate(),true,true],
  [lying[0],false,high(),true,false],[lying[1],false,rate(),false,false]
 ];
 return mix(types.map(([img,walk,rpm,radial,obeys,prior])=>({img,walk,rpm,radial,obeys,prior})))
}
function moveLabel(el,target,fn){
 let start=null;
 el.onpointerdown=e=>{if(!e.isPrimary)return;start=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!start)return;el.style.transform=`translate(${e.clientX-start[0]}px,${e.clientY-start[1]}px)`;el.style.zIndex=4};
 el.onpointercancel=()=>{start=null;el.style.transform='';el.style.zIndex=''};
 el.onpointerup=e=>{
  if(!start)return;
  const r=target.getBoundingClientRect(),tap=Math.hypot(e.clientX-start[0],e.clientY-start[1])<10;
  el.onpointercancel();
  if(tap||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom))fn()
 };
 el.onclick=e=>{if(!e.detail)fn()}
}
function ward(){
 const again=key==='repeat',cases=recall.rounds||wardCases(again);
 let pos=recall.pos||0,stage=recall.tested||0,done=!!recall.tagged;
 const checkpoint=()=>remember({rounds:cases,pos,tested:stage,tagged:done});
 const help=['Запропонуй тим, хто може йти, перейти до місця збору. Не піднімай людину силоміць.','Оціни самостійне дихання і його частоту.','Перевір променевий пульс.','Попроси стиснути руку.'];
 root.classList.add('field','mission','ward');
 $('#goal').textContent=again?'Повторне сортування дорослих. Оціни стан зараз. Попередня позначка може змінитися.':'Масова подія. Ти в команді сортування START. Четверо дорослих дихають, масивної кровотечі немає.';
 function draw(){
  checkpoint();
  const p=cases[pos],{seen,tag,reason}=startPath(p),name='№ '+(p.img-27+100),ready=stage===seen.length;
  const prev=again?' · було '+wardTags[p.prior]:'';
  dots(pos+(done?1:0),4);
  $('#advance').textContent=(pos+1)+' / 4';
  const board=$('#board');
  board.innerHTML=`<div class="frame" style="${frameStyle(p.img)}" role="group" aria-label="Постраждала людина ${name}">
   <div class="sceneReadout"><i></i>${name}${prev}</div>
   <div class="observed">${seen.slice(0,stage).map(x=>'<span>'+x+'</span>').join('')}${done?'<b class="priority t'+tag+'">'+wardTags[tag]+'</b>':''}</div>
   </div><div class="console">${done?'<button id="further" class="gold">'+(pos===3?'Завершити зміну':'Наступна людина')+glyph('arrow')+'</button>':
   `<div class="equipment">${wardTests.map((title,j)=>`<button class="gear" data-test="${j}" ${j<stage?'disabled':''}>${glyph(j<stage?'check':['person','breath','heart','hand'][j])}<span>${title}</span></button>`).join('')}</div>
   <div class="ribbons">${wardTags.map((title,i)=>`<button data-ribbon="${i}" class="t${i}">${title}</button>`).join('')}</div>${examToken?'':'<button class="guide" id="helpWard">Підказка інструктора</button>'}${modeControl()}`}</div>`;
  const frame=$('.frame');watchAsset(frame,p.img);
  msg(done?reason:stage?seen[stage-1]+'. Продовж огляд або прикріпи позначку.':'Почни огляд кнопками під фото. Коли вистачить даних, перенеси позначку на людину.');
  if(done){
   $('#further').onclick=()=>{
    if(pos===3){
     const sum=[0,0,0];for(const c of cases)sum[startPath(c).tag]++;
     sum.forEach((n,i)=>metric(wardTags[i]+' · '+n));
     end(again?'Повторний огляд завершено. Передай зміни пріоритету команді.':'Четверо дорослих розподілені. Повтори оцінку при зміні стану. Для одиничного випадку використовуй алгоритми домедичної допомоги.');return
    }
    pos++;stage=0;done=false;draw()
   };return
  }
  const hint=()=>ready?reason:help[stage];
  if(!examToken)$('#helpWard').onclick=()=>{coach();msg(hint())};
  wardSupport({stage,ready,seen,help,draw});
  document.querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{
   if(frame.hasAttribute('aria-busy'))return;
   const j=+b.dataset.test;
   if(j<stage||done)return;
   markTraining();
   if(ready)return msg('Вже є достатня ознака для визначення пріоритету. Подальші перевірки затримують допомогу.',true);
   if(j!==stage)return msg(examToken?'Порушено послідовність START.':hint(),true);
   stage++;tickSound();draw()
  });
  document.querySelectorAll('[data-ribbon]').forEach(b=>moveLabel(b,frame,()=>{
   if(done||frame.hasAttribute('aria-busy'))return;
   markTraining();
   if(!ready)return msg('Передчасна позначка. '+(examToken?'Огляд неповний.':hint()),true);
   if(+b.dataset.ribbon!==tag)return msg(name+' · '+(examToken?'Переглянь пріоритет за ознаками.':reason),true);
   done=true;logAction(name+prev+' → '+wardTags[tag]+'. '+seen.join(' · '));tickSound();draw()
  }))
 }
 draw()
}

// Visual receiving inspection. This does not certify authenticity or mechanical strength.
function inspectKit(){
 const batch=recall.batch||mix([32,33,34,35]);
 const findings=['Вороток цілий. Інші перевірки пройдено.','Вороток переламаний посередині. Майно вилучено з видачі.','Пакування герметичне, строк придатності чинний.','Пакування розірване праворуч. Стерильність не гарантована.'];
 let pos=recall.pos||0,examined=!!recall.examined,done=!!recall.packed;
 root.classList.add('field','mission','ward');
 $('#goal').textContent='Перевір чотири предмети для аптечки. Оглянь вороток або герметичність пакування. Інші перевірки пройдено.';
 function draw(){
  remember({pos,batch,examined,packed:done});dots(pos+(done?1:0),4);$('#advance').textContent=(pos+1)+' / 4';
  const img=batch[pos],j=img-32,damaged=j%2,n=j<2?'Турнікет':'Пакет',label=n+' · '+num(pos+1);
  msg(done?findings[j]:examined?'Перемісти предмет до аптечки або відклади окремо.':'Утримуй палець на предметі й веди по фото для збільшення.');
  $('#board').innerHTML=`<div class="frame inspection" style="${frameStyle(img)}" role="group" aria-label="Огляд · ${label}">
   <div class="sceneReadout"><i></i>${label}</div><div id="lens" style="${frameStyle(img)}"></div>
   ${!examToken&&!done&&!examined?inspectCue():''}
   ${done?'<div class="observed"><b class="priority t'+(damaged?0:2)+'">'+(damaged?'Вилучено':'В аптечці')+'</b></div>':''}</div>
   <div class="console">${done?'<button class="gold" id="further">'+(pos===3?'Завершити перевірку':'Наступний предмет')+glyph('arrow')+'</button>':
    '<div class="bins"><button data-bin="0">'+kitIcon(12)+'До аптечки</button><button data-bin="1">'+glyph('target')+'Відкласти</button></div>'}
    <div class="packed">${batch.map((i,k)=>`<span class="${k<pos+Number(done)?(i%2?'fail':'pass'):k===pos?'now':''}">${num(k+1)}</span>`).join('')}</div></div>`;
  const frame=$('.frame'),lens=$('#lens');watchAsset(frame,img);
  function bins(){
   if(done)return;
   focusPart('.bins',examined);
   if(examined){
    frame.classList.add('looked');
    nameGesture('Оглянь предмет під лупою. Потім натисни «До аптечки» або «Відкласти».','search')
   }else if(!examToken)nameGesture('Затисни предмет на фото й веди пальцем. Над пальцем з’явиться лупа.','search')
  }
  bins();
  let active=false;
  const magnify=e=>{
   if(!active)return;
   const b=frame.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height)),s=b.width*1.68;
   lens.style.cssText=frameStyle(img)+`;display:block;left:${Math.max(20,Math.min(80,x*100))}%;top:${y<.36?y*100+20:y*100-19}%;background-size:${s*2}px ${s*2}px;background-position:${62-s*(x+j%2)}px ${62-s*(y+Math.floor(j/2))}px`;
   if(!examined&&y>.15&&y<.86&&x>.05&&x<.96){
    examined=true;remember({examined});frame.classList.add('looked')
   }
  };
  frame.onpointerdown=e=>{if(e.isPrimary&&!frame.hasAttribute('aria-busy')){active=true;frame.setPointerCapture(e.pointerId);magnify(e)}};
  frame.onpointermove=magnify;frame.onpointerup=frame.onpointercancel=()=>{active=false;lens.style.display='none';bins()};
  if(done){$('#further').onclick=()=>{
   if(pos===3){metric('До видачі · 2');metric('Вилучено · 2');end('Відібрано два предмети за відомістю. Це частина аптечки. Візуального огляду недостатньо для повної перевірки турнікета.');return}
   pos++;examined=done=false;draw()
  };return}
  document.querySelectorAll('[data-bin]').forEach(b=>b.onclick=()=>{
   if(!examined)return msg('Спершу розглянь предмет зблизька. Проведи пальцем по фото.');
   if(+b.dataset.bin!==damaged)return msg(damaged?'У видачу потрапило пошкоджене майно. Переглянь деталі.':'За умовами вправи предмет придатний до видачі. Перевір ще раз.',true);
   done=true;tickSound();logAction(label+' · '+findings[j]);draw()
  })
 }
 draw()
}

