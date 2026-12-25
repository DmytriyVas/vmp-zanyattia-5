/* Навігація використовує ті самі дані та правила доступу, що й список розділів. */
const Atlas=(()=>{
 // Рамка фокуса потрібна лише тим, хто ходить клавіатурою.
 addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('byKeys')});
 addEventListener('pointerdown',()=>document.documentElement.classList.remove('byKeys'));
 const islands=['osin','zyma','vesna','lito'];
 const lock='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" fill="none"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
 const chevron='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
 // Центри зупинок на чотирьох авторських ілюстраціях.
 const spots=rows=>rows.length===3?[[28,34],[49,48],[72,61]]:[[75,31],[61,42],[41,53],[25,64]];
 function title({force=false,sfx}={}){
  if($('#coverMax'))return;
  try{if(!force&&sessionStorage.getItem('p441_title'))return}catch{}
  const d=document.createElement('div');
  d.id='coverMax';
  d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Безпека з Максом');
  const done=CHS().filter(c=>results('story')[c.id]!=null).length;
  d.innerHTML=`<div class="folio">
   <div class="sealMax"><span>✚</span>КЗ «Одеський обласний базовий медичний фаховий коледж»</div>
   <div class="coverArt" aria-hidden="true"><div></div></div>
   <div class="logotype"><h1>Безпека <span>з Максом</span></h1><p>Симулятор домедичної допомоги</p></div>
   <div class="beginMax"><button id="tgo" class="sunBtn">${done?'Повернутися до карти':'Почати гру'} ${chevron}</button></div>
   <div class="creditMax">Автор гри · Паламарчук Д. В.</div>
  </div>`;
  const hubEl=$('#hub');hubEl.inert=true;
  document.body.append(d);document.body.classList.add('titled');
  function go(mode){
   try{sessionStorage.setItem('p441_title','1')}catch{}
   hubEl.inert=false;d.remove();document.body.classList.remove('titled');
   try{sfx?.('start')}catch{}
   if(MODE!==mode){history.replaceState(null,'',location.pathname+location.search);MODE=mode;hub(true)}
   window.scrollTo(0,0);
   $('#homeMax')?.focus({preventScroll:true});
  }
  $('#tgo').onclick=()=>go('story');
  d.onkeydown=e=>{if(e.key==='Escape')go(MODE)};
  $('#tgo').focus({preventScroll:true});
 }
 function header(story,person,completed,total){
  return `<header class="mast">
   <button id="homeMax" aria-label="На стартовий екран"><i></i><b>Безпека <span>з Максом</span></b></button>
   ${story?'':'<button data-m="story" class="listbtn">До карти</button>'}
   <button class="profile" id="profile" aria-label="Змінити учасника · ${person}"><span>${person}</span>⌄</button></header>
   ${story?`<div class="mapHead"><h1>Карта пригод</h1><span>Пройдено <b>${completed} із ${total}</b></span></div>`:''}`;
 }
 let bubT=0,greeted=false;
 const store={get(k){try{return sessionStorage.getItem(k)}catch{return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}}};
 function render(el,{chs,results:r,unlocked,current,onOpen}){
  const M=DATA.max.map||{};
  const seasons=Object.keys(SEAS);
  const items=chs.map((c,i)=>({c,i,ok:unlocked(i),done:r[c.id]!=null}));
  const active=items.find(x=>x.c.id===current);
  const groups=seasons.map(se=>items.filter(x=>x.c.season===se));
  const count=k=>groups[k].filter(x=>x.done).length;
  const tabs=groups.map((a,k)=>`<button data-tab="${k}" aria-pressed="false">${SEAS[seasons[k]][0]} <small>${a[0].ok?count(k)+'/'+a.length:lock}</small></button>`).join('');
  el.innerHTML=`<nav class="seasMax" aria-label="Пори року">${tabs}</nav><div class="spread"></div>`;
  const panel=el.querySelector('.spread');
  const tips=$('#maxTips'),help=$('#mapTips');
  help.onclick=()=>{
   tips.hidden=!tips.hidden;
   help.setAttribute('aria-expanded',String(!tips.hidden));
   LS.set('p441_howto',1);
   if(!tips.hidden)help.scrollIntoView({block:'start'});
  };
  tips.innerHTML=`<div class="guideMax"><i aria-hidden="true"></i><div><b>Як грати</b>
   <ol><li><b>Вибери розділ.</b> Торкнись кольорового значка на карті або назви у списку. Наступний розділ відкриється, коли дійдеш до розбору.</li>
   <li><b>Вирішуй, що робити.</b> Якщо помилишся, Макс пояснить чому, і можна буде спробувати ще раз.</li>
   <li><b>Дій пальцем.</b> Накладай турнікет, роби натискання, шукай пульс. Починай рух із кола й веди за стрілкою.</li></ol>
   <p>Це 14 ситуацій за наказом МОЗ № 441. Навички обов’язково відпрацюй з інструктором.</p></div></div>`;
  // Новачкові пам’ятка відкрита одразу, під картою.
  if(!LS.get('p441_howto',0)&&!items.some(x=>x.done)){tips.hidden=false;help.setAttribute('aria-expanded','true')}
  function draw(k){
   const rows=groups[k],se=seasons[k];
   const focus=rows.find(x=>x.ok&&!x.done)||rows.find(x=>x===active)||rows[0];
   const {c,i,ok,done}=focus;
   const preview=ok?focus:active;
   $('#homeMax i').style.backgroundPosition=SEAS[se][1];
   tips.style.setProperty('--maxPose',SEAS[se][1]);
   panel.classList.toggle('fourMax',rows.length===4);
   el.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===k));
   const nodes=rows.map(({c,i,ok,done},j)=>{
    const [x,y]=spots(rows)[j];
    return `<button class="pin ${done?'past':ok?'now':'later'}" style="left:${x}%;top:${y}%" ${ok?`data-scene="${i}"`:'data-shut aria-disabled="true"'} aria-label="${i+1}. ${esc(storyName(c))}${ok?'':', поки закрито'}"><i style="background-image:url(../field/map/node-${c.id}.webp)"></i><b>${i+1}${ok?done?' ✓':'':lock}</b></button>`;
   }).join('');
   panel.innerHTML=`<div class="islandMax"><div class="landArt" style="background-image:url(../field/map/${islands[k]}.webp)">${nodes}${ok?`<button class="maxTok" aria-label="Макс"><i style="background-position:${SEAS[se][1]}"></i></button>`:''}</div>
     <div class="maxSay" role="status" hidden></div></div>
    <div class="storySide"><div class="storyPic" style="background-image:url(../field/p441/story/${c.id}.webp)"><span>${esc(c.date)}</span></div>
    <div class="storyText" aria-live="polite">
     <div class="kickerMax">${ok?'Розділ '+(i+1)+' · '+esc(c.place):lock+' '+SEAS[se][0]+' · острів поки закритий'}</div>
     <h2>${ok?esc(storyName(c)):'Відкриється після розділу '+i}</h2>
     <button class="sunBtn" id="resume" data-scene="${preview.i}">${ok?done?'Пройти ще раз':i?'Продовжити':'Почати розділ':preview.i?'Продовжити з розділу '+(preview.i+1):'Почати з розділу 1'} ${chevron}</button>
    </div>
    <div class="chaptersMax">${rows.map(({c,i,ok,done})=>`<button data-scene="${i}" ${ok?'':'disabled'}><span>${pad(i+1)}</span><b>${esc(storyName(c))}</b>${done?stars(r[c.id]):ok?chevron:lock}</button>`).join('')}</div></div>`;
   // Макс стоїть біля поточної зупинки; після пройденого розділу переходить до наступної.
   const say=(t,ms=5200)=>{const b=panel.querySelector('.maxSay');if(!b||!t)return;t=g(t);clearTimeout(bubT);b.textContent=t;b.hidden=false;speak(t);bubT=setTimeout(()=>{b.hidden=true},ms)};
   const here=rows.indexOf(focus),[hx,hy]=spots(rows)[here],side=rows.length===3?-1:1;
   panel.querySelector('.maxSay').classList.toggle('up',here>=rows.length/2);
   const tok=panel.querySelector('.maxTok');
   if(tok){
    const put=n=>{const [x,y]=spots(rows)[n];tok.style.left=x+side*16.5+'%';tok.style.top=y+3.5+'%'};
    const was=chs.findIndex(x=>x.id===store.get('p441_tok')),from=rows.findIndex(x=>x.i===was);
    if(from>=0&&from<here){put(from);void tok.offsetWidth;tok.classList.add('walk');put(here);setTimeout(()=>tok.classList.remove('walk'),1300)}else put(here);
    store.set('p441_tok',c.id);
    tok.onclick=()=>say(pick(done?M.greet?.[se]||[]:M.next||[]));
    const key='S'+se,seen=LS.get('p441_mapseen',[]);
    if(!seen.includes(key)){LS.set('p441_mapseen',[...seen,key]);say(M.unlock?.[se]||pick(M.greet?.[se]||[]),6500)}
    else if(!greeted)say(pick(M.greet?.[se]||[]));
    greeted=true;
   }
   panel.querySelectorAll('[data-shut]').forEach(b=>b.onclick=()=>say(pick(M.locked||['Спершу пройди попередні розділи.'])));
   panel.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{
    const j=+b.dataset.scene;
    if(unlocked(j))onOpen(chs[j]);
   });
  }
  el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>draw(+b.dataset.tab));
  draw(seasons.indexOf(active.c.season));
 }
 return {title,header,render};
})();
