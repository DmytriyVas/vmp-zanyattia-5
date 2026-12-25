/* Коротка репетиція керування. Не створює спроби, не використовує бали чи таймер вправи. */
const Coach=(()=>{
 const routes={
  tourniquet:['hold','drag','turn'],aed:['tap','drag'],adult:['tap','pump'],child:['tap','pump'],
  start:['tap'],airway:['drag','down','up'],call:['expand'],heart:['expand'],monitor:['hold'],
  limb:['hold'],cool:['tap'],chest:['wipe','drag'],field:['tap'],crush:['number'],shock:['tap']
 };
 const notes={
  tourniquet:'Вийшло. У грі може знадобитися більше обертів. Стеж за кільцем.',
  aed:'На приладі є кнопки. Електроди можна перетягувати на малюнок.',
  adult:'Тепер спробуй на малюнку. Метроном допоможе тримати ритм.',
  child:'У вправі стеж за зеленою смугою. Для дитини вона вище.',
  start:'Спершу обери команду. Потім відкривай картки людей на місці події.',
  airway:'У кав’ярні спершу вибереш дію. Коли з’явиться коло, починай рух із нього.',
  call:'Відкривай запитання по черзі. Слухай, що відповідають свідки.',
  heart:'Розкрий запитання й запам’ятай, що скажуть люди поруч.',
  monitor:'Утримуй палець на позначці. Стеж за змінами на екрані.',
  limb:'Щоб відчути пульс у грі, затримай палець на позначці.',
  cool:'Прочитай умову й вибери одну дію. У наступній спробі умова може змінитися.',
  chest:'У цій вправі можна протирати поверхню пальцем і перетягувати предмети.',
  field:'Натискай на літери по черзі. Кожна відкриває окреме завдання.',
  crush:'Порахуй, скільки часу минуло. Впиши тільки число у хвилинах.',
  shock:'Стеж за змінами в описі й обирай дію з переліку.'
 };
 const copy={
  tap:['Дотик','Торкнися жовтого кола один раз.'],
  hold:['Утримання','Притисни палець до кола. Тримай, доки кільце не заповниться.'],
  pump:['Натискання','Потягни кружечок униз до зеленої смуги й відпусти. Повтори тричі.'],
  rhythm:['Повторні дотики','Торкнися кола тричі. Після кожного дотику піднімай палець.'],
  drag:['Перетягування','Перетягни жовте коло в пунктирне й відпусти.'],
  turn:['Обертання','Веди пальцем по кільцю. Коли воно стане зеленим, відпусти.'],
  down:['Рух униз','Почни в колі й проведи пальцем униз за стрілкою.'],
  up:['Рух угору','Тепер почни знизу й проведи пальцем угору.'],
  wipe:['Ковзний рух','Проведи пальцем по смужці зліва направо.'],
  expand:['Запитання','Натисни на рядок із плюсом, щоб побачити відповідь.'],
  number:['Введення часу','Зараз просто спробуй ввести число 12 і підтвердь його.']
 };
 function setup(){
  return `<fieldset class="coachMode"><legend>Як почнемо?</legend>
   <label><input type="radio" name="teach" value="on" checked>З Максом</label>
   <label><input type="radio" name="teach" value="off">Одразу до вправи</label>
   <p>Макс покаже рух. Повтори його без таймера й оцінки.</p>
  </fieldset>`;
 }
 function open(key,launch,chapter=false){
  if(!routes[key]||(!chapter&&!document.querySelector('[name=teach][value=on]:checked')))return launch();
  const steps=chapter?[...new Set(Object.keys(routes).filter(k=>quick[k][0]===quick[key][0]).flatMap(k=>routes[k]))]:routes[key],d=document.createElement('dialog');
  d.className='coach';d.setAttribute('aria-label','Керування у вправі');
  document.body.append(d);
  let idx=0,stop=()=>{},closed=false;
  function leave(play){
   if(closed)return;closed=true;stop();d.close();d.remove();if(play)launch()
  }
  d.oncancel=e=>{e.preventDefault();leave(false)};
  function draw(){
   stop();
   const type=steps[idx],vertical=type==='up'||type==='down',moving=vertical||type==='drag'||type==='wipe';
   const [title,explain]=copy[type];
   const A=vertical?[50,type==='up'?78:22]:moving?[19,50]:[50,50];
   const B=vertical?[50,100-A[1]]:moving?[81,50]:A;
   const pos=(p)=>`left:${p[0]}%;top:${p[1]}%`;
   d.innerHTML=`<div class="coachRow"><div><small>Керування · ${idx+1} з ${steps.length}</small><b>${chapter?title:esc(quick[key][1])}</b></div><button class="circle" id="coachClose" aria-label="Закрити">✕</button></div>
    <div class="coachMax"><i></i><p>${explain}</p></div>
    <div class="deskMax ${type}" role="group" aria-label="${title}">
    ${type==='expand'?'<button class="ghost" id="moreTry">Де ми зараз? ＋</button>':type==='number'?'<form><input inputmode="numeric" aria-label="Хвилини" placeholder="Хвилини" maxlength="3"><button class="ghost">Підтвердити</button></form>':
    `${moving?`<div class="guideLine ${vertical?'vert':''}">${vertical?type==='up'?'↑':'↓':'→'}</div><div class="goalMax" style="${pos(B)}"></div>`:''}
    <div class="padMax" style="${pos(A)}"><span>${type==='rhythm'?'0/3':'●'}</span></div>
    <svg class="fingerMax" aria-hidden="true" viewBox="0 0 52 64" style="${pos(A)};--endX:${B[0]}%;--endY:${B[1]}%"><path d="M12 38V7a5 5 0 0 1 10 0v18a5 5 0 0 1 9-1a5 5 0 0 1 9 2a5 5 0 0 1 9 4v13q0 17-12 18H25q-7 0-12-7L2 40q-2-9 6-6Z" stroke="#392416" stroke-width="2.6" fill="#ffe0bc"/></svg>`}
    </div>
    <div class="coachStatus" aria-live="polite">${title} · без оцінки</div>
    <button id="coachNext" class="sunBtn" hidden>${idx+1===steps.length?chapter?'До історії':'Почати вправу':'Наступний рух'}</button>
    <div class="coachRow"><button id="coachAgain">Повторити</button><button id="coachSkip">${chapter?'Завершити показ':'Одразу до вправи'}</button></div>`;
   const $c=s=>d.querySelector(s),box=$c('.deskMax'),pad=$c('.padMax'),msg=$c('.coachStatus'),next=$c('#coachNext');
   let done=false,pid=null,raf=0,tries=0;
   stop=()=>{cancelAnimationFrame(raf);done=true};
   $c('#coachClose').onclick=()=>leave(false);$c('#coachSkip').onclick=()=>leave(true);$c('#coachAgain').onclick=draw;
   next.onclick=()=>{if(!done)return;idx++;if(idx<steps.length)draw();else leave(true)};
   const reset=why=>{cancelAnimationFrame(raf);pid=null;box.classList.remove('moving');msg.textContent=why;if(pad){pad.style.cssText=pos(A)}};
   const win=()=>{
    if(done)return;done=true;cancelAnimationFrame(raf);box.classList.add('success');next.hidden=false;
    msg.textContent=idx+1===steps.length?chapter?'Вийшло. Тепер спробуй у грі.':notes[key]:'Вийшло. Спробуй наступний рух.';
    if(pad)pad.querySelector('span').textContent='✓';
    next.scrollIntoView({block:'nearest'});
   };
   if(type==='expand'){$c('#moreTry').onclick=e=>{e.currentTarget.textContent='Ми в коледжі.';win()};return}
   if(type==='number'){$c('form').onsubmit=e=>{e.preventDefault();if($c('input').value.trim()==='12'){$c('input').blur();win()}else msg.textContent='Введи 12 без інших знаків.'};return}
   const point=e=>{const r=box.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]};
   const near=(a,b,px)=>Math.hypot((a[0]-b[0])*box.clientWidth/100,(a[1]-b[1])*box.clientHeight/100)<px;
   if(type==='pump'){
    const kid=key==='child',lo=kid?4:5,hi=lo+1,P=Practice.PRESS;
    const line=document.createElement('div');line.className='pumpTarget';box.prepend(line);
    box.style.setProperty('--travel',(P.from+P.to)/2+'px');box.style.setProperty('--zone',(P.to-P.from)+'px');
    const hand=$c('.fingerMax');hand.style.top=pad.style.top='37px';pad.querySelector('span').textContent='0/3';
    let start=0,depth=0;
    function clear(why){reset(why);pad.style.top='37px';box.classList.remove('hit');depth=0}
    box.onpointerdown=e=>{
     if(done||pid!==null||!e.isPrimary||e.button!==0)return;
     const r=pad.getBoundingClientRect();
     if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>37)return clear('Почни з жовтого кружечка.');
     pid=e.pointerId;start=e.clientY;box.setPointerCapture(pid);box.classList.add('moving')
    };
    box.onpointermove=e=>{
     if(done||pid!==e.pointerId)return;
     const y=Math.max(0,Math.min(100,e.clientY-start)),d=Practice.pressDepth(y,lo,hi);
     depth=Math.max(depth,d);pad.style.top=(37+y)+'px';
     const hit=depth>=lo-.25&&depth<=hi+.25;
     box.classList.toggle('hit',hit);
     msg.textContent=hit?'Відпусти палець.':depth>hi+.25?'Занизько. Відпусти й повтори.':'Веди ще трохи вниз.'
    };
    box.onpointercancel=box.onlostpointercapture=e=>{if(!done&&pid===e.pointerId)clear('Дотик перервався. Почни рух знову.')};
    box.onpointerup=e=>{
     if(done||pid!==e.pointerId)return;
     if(depth<lo-.25||depth>hi+.25)return clear(depth<lo-.25?'Дотягни кружечок до смуги.':'Зупинися на зеленій смузі.');
     clear('Добре. Повтори цей рух.');pad.querySelector('span').textContent=(++tries)+'/3';if(tries===3)win()
    };
    return
   }

   if(type==='turn'){
    const dial=document.createElement('div');
    dial.className='coachDial';box.prepend(dial);dial.append($c('.fingerMax'));
    const label=pad.querySelector('span');
    let last=0,sum=0,ready=false;
    function clear(text){
     ready=false;sum=0;dial.style.removeProperty('--arc');label.textContent='↻';reset(text)
    }
    const cursor=e=>{
     const r=box.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
     const dist=Math.hypot(x,y);
     return dist>=27&&dist<=89?Math.atan2(y,x):null
    };
    clear('Почни будь-де на жовтому кільці.');
    box.onpointerdown=e=>{
     if(done||pid!==null||!e.isPrimary||e.button!==0)return;
     last=cursor(e);
     if(last===null)return clear('Торкнися жовтого кільця.');
     pid=e.pointerId;box.setPointerCapture(pid);box.classList.add('moving');
     msg.textContent='Веди по колу, не відривай палець.'
    };
    box.onpointermove=e=>{
     if(done||pid!==e.pointerId||ready)return;
     const a=cursor(e);
     if(a===null)return clear('Палець зісковзнув. Почни з кільця.');
     const delta=Math.atan2(Math.sin(a-last),Math.cos(a-last));
     if(Math.abs(delta)>Math.PI/2)return clear('Спробуй повільніше.');
     last=a;sum+=delta;
     const fraction=Math.min(1,Math.abs(sum)*180/Math.PI/350);
     dial.style.setProperty('--arc',fraction*360+'deg');
     label.textContent=Math.floor(fraction*100)+'%';
     if(fraction===1){ready=true;msg.textContent='Тепер відпусти палець.'}
    };
    box.onpointercancel=box.onlostpointercapture=e=>{if(!done&&pid===e.pointerId)clear('Дотик перервався. Почни ще раз.')};
    box.onpointerup=e=>{
     if(done||pid!==e.pointerId)return;
     if(ready)win();else clear('Ще трохи. Веди пальцем до зеленого сигналу.')
    };
    return
   }
   box.onpointerdown=e=>{
    if(done||pid!==null||!e.isPrimary||e.button!==0)return;
    if(!near(point(e),A,37))return reset('Почни з жовтого кола.');
    pid=e.pointerId;box.setPointerCapture(pid);box.classList.add('moving');
    if(type==='hold'){
     const start=performance.now();function fill(now){const f=Math.min(1,(now-start)/1100);pad.style.setProperty('--arc',f*360+'deg');if(f>=1)win();else raf=requestAnimationFrame(fill)}raf=requestAnimationFrame(fill)
    }
   };
   box.onpointermove=e=>{
    if(done||pid!==e.pointerId)return;
    const p=point(e);
    if(moving){pad.style.left=Math.min(100,Math.max(0,p[0]))+'%';pad.style.top=Math.min(100,Math.max(0,p[1]))+'%'}
    else if(!near(p,A,46))reset('Тримай палець у межах кола.')
   };
   box.onpointercancel=box.onlostpointercapture=e=>{if(!done&&pid===e.pointerId)reset('Спробуй ще раз.')};
   box.onpointerup=e=>{
    if(done||pid!==e.pointerId)return;
    pid=null;
    if(type==='hold')return reset('Ще трохи. Не відпускай палець до зеленої позначки.');
    if(moving&&!near(point(e),B,42))return reset('Доведи коло до пунктирної мітки й відпусти.');
    if(type==='rhythm'&&++tries<3){pad.querySelector('span').textContent=tries+'/3';return}
    pad.style.cssText=pos(B);win();
   };
  }
  draw();d.showModal()
 }
 return {setup,open}
})();
