/* Навігація використовує ті самі дані та правила доступу, що й список розділів. */
const Atlas=(()=>{
 // Рамка фокуса потрібна лише тим, хто ходить клавіатурою.
 addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('byKeys')});
 addEventListener('pointerdown',()=>document.documentElement.classList.remove('byKeys'));
 const chevron='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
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
   window.scrollTo(0,0);if(MODE==='story')setTimeout(()=>World.seek(),200);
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
 // Кнопка «далі» і пам’ятка над картою. Саму карту малює world.js.
 function top(el,{chs,results:r,current,unlocked,onOpen}){
  const i=chs.findIndex(c=>c.id===current),c=chs[i],done=r[c.id]!=null;
  el.innerHTML=`<div class="kickerMax">Розділ ${i+1} · ${esc(c.place)}</div><h2>${esc(storyName(c))}</h2>
   <button class="sunBtn" id="resume" data-scene="${i}">${done?'Пройти ще раз':i?'Продовжити':'Почати розділ'} ${chevron}</button>`;
  $('#resume').onclick=()=>{if(unlocked(i))onOpen(c)};
  const tips=$('#maxTips'),help=$('#mapTips');
  tips.style.setProperty('--maxPose',SEAS[c.season][1]);$('#homeMax i').style.backgroundPosition=SEAS[c.season][1];
  help.onclick=()=>{tips.hidden=!tips.hidden;help.setAttribute('aria-expanded',String(!tips.hidden))};
  tips.innerHTML=`<div class="guideMax"><i aria-hidden="true"></i><div><b>Як грати</b>
   <ol><li><b>Вибери розділ.</b> Торкнись кольорового значка на карті або назви у списку. Наступний розділ відкриється, коли дійдеш до розбору.</li>
   <li><b>Вирішуй, що робити.</b> Якщо помилишся, Макс пояснить чому, і можна буде спробувати ще раз.</li>
   <li><b>Дій пальцем.</b> Накладай турнікет, роби натискання, шукай пульс. Починай рух із кола й веди за стрілкою.</li></ol>
   <p>Це 14 ситуацій за наказом МОЗ № 441. Навички обов’язково відпрацюй з інструктором.</p></div></div>`;
 }
 return {title,header,top};
})();
