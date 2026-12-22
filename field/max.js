'use strict';
// The instructor is present on the bench and in debriefs only during solo runs.
const maxFace=(n=0)=>'<i class="maxFace f'+n+'" role="img" aria-label="Інструктор Макс"></i>';
const maxBox=(text,n=1)=>'<div class="maxBox">'+maxFace(n)+'<div><small>Макс · інструктор</small><p>'+clean(text)+'</p></div></div>';
function airCard(){
 return `<a class="maxCard airCard" href="#max/breath">${maxFace(1)}<span><small>Макс · тренувальний манекен</small><b>Один вдих — і все?</b><em>Дихання · рішення · ритм СЛР</em></span>${glyph('arrowR')}</a>`
}
function maxCard(){
 const resume=data('mxRun',null)||data('mxSelf',null);
 return `<a class="maxCard" href="#max">${maxFace()}<span><small>Зміна з Максом</small><b>${resume?'Продовжити симуляцію':'Чи спрацював турнікет?'}</b><em>Демонстрація · практика · розбір</em></span>${glyph('arrowR')}</a>`
}
function maxPage(tab,lab=null){
 root.className='maxpage';document.title='Зміна з Максом · ВМП та МНС';
 const home=lab?'#lab':tab?'#max':'#',head=()=>header(lab?.title||'Зміна з Максом',home);
 const el=$;
 let closed=false,timer,film,disk,voice,speaking=false;
 function quiet(){
  if(speaking)window.speechSynthesis?.cancel();
  speaking=false
 }
 function speak(t,force=false){
  const syn=window.speechSynthesis;
  if(!syn||!window.SpeechSynthesisUtterance||!force&&!data('mxVoice',false))return;
  voice=syn.getVoices().find(v=>/^uk([-_]|$)/i.test(v.lang)&&v.localService);
  if(!voice)return;
  quiet();
  const u=new SpeechSynthesisUtterance(t);
  u.lang='uk-UA';u.voice=voice;u.rate=1.03;
  speaking=true;u.onend=()=>{speaking=false};syn.speak(u)
 }
 function clear(){
  clearTimeout(timer);film?.dispose();disk?.dispose();film=disk=null
 }
 stop=()=>{closed=true;clear();quiet()};
 function page(body){
  clear();root.innerHTML=head()+body;bindAudio()
 }
 function voiceControl(){
  const b=el('#tellMe');if(!b)return;
  b.onclick=()=>{
   const on=!data('mxVoice',false);put('mxVoice',on);b.setAttribute('aria-pressed',String(on));
   if(on){speak(el('#maxTalk')?.textContent||el('.maxBox p')?.textContent||'Привіт. Я Макс.',true);
    if(!voice){put('mxVoice',false);b.setAttribute('aria-pressed','false');b.textContent='На пристрої немає локального українського голосу';return}
   }else quiet();
   b.textContent=on?'Вимкнути голос Макса':'Увімкнути голос Макса'
  }
 }
 function intro(){
  const practice=data('mxRun',null),exam=data('mxSelf',null);
  page(`<div class="mxIntro">
   <section class="mxCover">${maxFace(0)}<div><small>№ 441 · Кровотеча</small><h1>Турнікет є.<br>А результат?</h1></div></section>
   ${action('#coach','Турнікет з Максом','play')}<div class="mxStep"><small>Майстерня · 1 з 2</small>
    <p id="maxTalk">Я Макс. Якось затиснув садовий шланг, а сусід усе одно прийняв душ. Посунь повзунок і поглянь, коли потік справді зникне.</p>
    <div class="mxHose" aria-hidden="true">
     <svg viewBox="0 0 360 116">
      <defs>
       <linearGradient id="lumen" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#631421"/><stop offset=".6" stop-color="#e75443"/><stop offset="1" stop-color="#731725"/></linearGradient>
       <linearGradient id="jaw"><stop stop-color="#2b323c"/><stop offset=".5" stop-color="#839099"/><stop offset="1" stop-color="#34383d"/></linearGradient>
       <clipPath id="hoseCut"><path id="inner"/></clipPath>
      </defs>
      <g stroke="#a8c4d71c" stroke-dasharray="2 7"><path d="M0 24h360 M0 58h360 M0 92h360"/></g>
      <path id="vessel" fill="url(#lumen)" stroke="#ffb08a" stroke-width="5"/>
      <g clip-path="url(#hoseCut)"><path class="mxFlow" id="flowIn" d="M0 58h177"/><path class="mxFlow" id="flowOut" d="M182 58h180"/></g>
      <g fill="url(#jaw)" stroke="#c2d3d7" stroke-width="1.2"><rect x="155" y="-25" rx="9" width="50" height="57" id="jawUp"/><rect x="155" y="84" rx="9" width="50" height="57" id="jawDown"/></g>
     </svg><output for="squeeze" id="mxSpeed"></output>
    </div>
    <label for="squeeze"><span>Менше тиску</span><span>Більше тиску</span></label>
    <input id="squeeze" type="range" value="15" min="0" max="100" aria-label="Стиснення моделі судини">
    <p class="mxSmall">Умовна модель судини. На людині вже накладений турнікет не послаблюй.</p>
    <button class="gold" id="boardDemo">До розбору з Максом ${glyph('arrow')}</button>
   </div></div>
   <div class="mxLinks">${action('#max/bleed',practice?'Продовжити практику':'Одразу до практики','play',false)}
   ${action('#max/solo',exam?'Продовжити самостійно':'Самостійний виклик','target',false)}</div>
   <button id="tellMe" class="mxLink" aria-pressed="${!!data('mxVoice',false)}">${data('mxVoice',false)?'Вимкнути голос Макса':'Увімкнути голос Макса'}</button>
   ${action('#lab','До практикуму','book',false)}${airCard()}<div id="mxHistory"></div>`);
  voiceControl();historyView();
  const slider=el('#squeeze');
  let wasClosed=false;
  slider.oninput=()=>{
   const v=+slider.value/100,t=22*v,gap=22-t;
   const path=`M-6 36H100 C144 36 140 ${58-gap} 180 ${58-gap} S216 36 260 36 H366V80H260 C216 80 220 ${58+gap} 180 ${58+gap} S144 80 100 80H-6Z`;
   el('#vessel').setAttribute('d',path);el('#inner').setAttribute('d',path);
   el('#jawUp').setAttribute('transform','translate(0 '+t+')');
   el('#jawDown').setAttribute('transform','translate(0 '+(-t)+')');
   const status=v===1?'Потік зупинено':v>.46?'Потік ще є':'Потік збережений';
   slider.setAttribute('aria-valuetext',status);
   el('#mxSpeed').textContent=status;
   for(const item of ['#flowOut','#flowIn']){
    el(item).style.animationDuration=(1.1+v*v*4)+'s';el(item).style.opacity=v===1?0:1-v*.55
   }
   if(v===1){
    const lesson='Ось тепер сухо. Перш ніж радіти, глянь на рану. А якщо вмієш перевіряти пульс — перевір і його нижче турнікета.';
    el('#maxTalk').textContent=lesson;
    if(!wasClosed){tickSound();speak(lesson);wasClosed=true}
   }else if(wasClosed)el('#maxTalk').textContent='Бачиш, потік повернувся. На моделі можна експериментувати. На людині турнікет не послаблюй і не знімай до приїзду бригади.'
  };
  slider.oninput();el('#boardDemo').onclick=demo
 }
 function demo(){
  const line='Турнікет на місці. Гарно стоїть, хоч на обкладинку. А тепер порівняй три випадки. Що з раною і пульсом?';
  page(`<small>Майстерня · 2 з 2</small><h1>Що перевіряємо?</h1>${maxBox(line,1)}
  <div class="mxDemo"><div id="labArm" class="mxArm"><div class="mxLeak"></div><i class="mxPulse"></i></div>
   <div class="mxRead"><span>Рана<b id="mxBleed"></b></span><span>Пульс на зап’ястку<b id="mxWrist"></b></span></div>
   <div id="mxExplanation" aria-live="polite"></div>
   <button id="swapDemo" class="mxToggle"></button></div>
   ${action('#max/bleed',data('mxRun',null)?'Продовжити практику':'Взяти зміну','play')}
   <p class="mxSmall">Ти вже навчений перевіряти пульс на кінцівці. Цю навичку та силу натягу відпрацюй очно з інструктором.</p>`);
  speak(line);
  let state=0;
  const rows=[
   ['Свіжа кров','Є','Збільш тиск турнікета або наклади другий вище першого. Перший залиш на місці.','Показати приховану проблему'],
   ['Свіжої крові немає','Є','Ось підступ. Навіть коли рана виглядає сухою, збережений пульс нижче турнікета вказує на недостатнє стискання. Дотягни або додай другий вище.','Показати ефективний контроль'],
   ['Свіжої крові немає','Не визначається','Запиши точний час накладання, залиш турнікет видимим і стеж за станом. Якщо два не допомогли — прямий тиск до прибуття бригади або тампонування рани.','Порівняти знову']
  ];
  const show=()=>{
   const row=rows[state];const arm=el('#labArm');
   arm.classList.toggle('leaking',state===0);arm.classList.toggle('beating',state<2);
   film?.dispose();arm.querySelector('canvas')?.remove();
   film=equipmentMovie.band(arm,{phase:'time',flow:state===0});
   ['#mxBleed','#mxWrist','#mxExplanation','#swapDemo'].forEach((k,i)=>el(k).textContent=row[i]);
  };
  el('#swapDemo').onclick=()=>{state=(state+1)%3;show();speak(rows[state][2]);tickSound('beat')};show();window.scrollTo(0,0)
 }
 function historyView(){
  const records=data('mxLog',[]);if(!records.length)return;
  el('#mxHistory').innerHTML='<h2>Останні зміни</h2>'+records.slice(0,5).map(r=>`<details><summary>${clean(r.name||'Кровотеча')} · ${r.solo?'Самостійно':'З Максом'} · ${r.mistakes.length?'До повтору':r.tips?'З підказкою':'Без помилок'} · ${clean(r.when)}</summary><p>${clean(r.lesson)}</p>${trace(r)}</details>`).join('')
 }
 function trace(a){return '<ol>'+a.events.map(s=>'<li>'+clean(s)+'</li>').join('')+'</ol>'}
 if(tab==='breath'||tab==='duty'){breathPage(tab==='duty');return}
 if(tab!=='bleed'&&tab!=='solo'){intro();return}
 const solo=tab==='solo',resume=lab?'labArm':solo?'mxSelf':'mxRun',who=users.current();
 const saved=data(resume,null);
 const D=rescueLab;
 function fresh(){
  const choices=D.states.filter(v=>v!==data('mxLast',''));
  const practice=['tighten','pulse','second','move','stable','pressure'];
  const kind=lab?lab.kind:solo?choices[Math.floor(Math.random()*choices.length)]:practice[data('mxTraining',0)%practice.length];
  return D.create(kind,solo,'14:'+num(10+Math.floor(Math.random()*47)))
 }
 let a=saved||fresh(),mode='main',newBand=false,locked=false;
 const keep=()=>{if(users.current()===who)put(resume,a)};
 
 function doAction(verb,value){
  if(closed||users.current()!==who||a.done)return;
  if(lab&&['turn','second'].includes(verb)&&!a.extra&&!a.turned&&D.status(a).pulse&&(!D.status(a).limit||verb==='second')){
   if(a.wound!==true&&a.pulse!==true)a.noFinding=true
  }
  const result=D.act(a,verb,value);
  keep();if(result.bad)tickSound('bad');else tickSound();
  if(a.done)return resultView();
  if(solo&&verb==='transfer'&&result.bad)return resultView(result.text);
  if(result.ok){mode='pull';return draw(result.text)}
  mode='main';newBand=false;
  draw(result.text,result.bad,verb==='hint');
  if(verb==='hint')speak(result.text)
 }
 function resultView(stopped=''){
  const lesson=stopped?stopped+' '+D.suggest(a):D.suggest(a);
  const r={...a,lesson,when:new Date().toLocaleString('uk-UA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
  if(lab){
   const issues=[...a.mistakes];
   if(a.noFinding)issues.push('До втручання в журналі немає огляду, який підтвердив би свіжу кров або збережений пульс. У цій вправі спершу зафіксуй ознаку.');
   return lab.finish({complete:a.done,at:r.when,lesson:stopped?D.suggest(a):lesson,issues,events:a.events})
  }
  put('mxLog',[r,...data('mxLog',[])].slice(0,12));put(resume,null);put('mxLast',a.kind);
  if(!solo)put('mxTraining',data('mxTraining',0)+1);
  const title=stopped?'Контроль не підтверджено':a.mistakes.length?'Контроль відновлено':solo?'Самостійна зміна завершена':'Бригада прийняла';
  const box=stopped?'Ставлю сцену на паузу. Що ти вже перевірив, а що просто припустив? Зазирни у свої дії й повтори цей самий випадок.':a.mistakes.length?'Розберімо, де стало складно. У повторі я зміню умови. Стеж за ознаками, а не за порядком кнопок.':'Оце вже робота. Тепер ти можеш пояснити напарнику, чому зупинився саме тут.';
  page(`<small>Розбір · ${clean(users.name())}</small><h1>${title}</h1>${maxBox(box,a.mistakes.length?2:3)}
   <p class="mxAnswer">${clean(lesson)}</p>
   ${a.mistakes.filter(m=>m!==stopped).map(m=>'<p class="mxMiss">'+clean(m)+'</p>').join('')}
   <details><summary>Твої дії · ${a.events.length}　Підказки · ${a.tips}</summary>${trace(a)}</details>
   ${stopped?'<button id="retryMx" class="gold">Повторити цей випадок</button>':''}
   <button id="anotherMx" class="${stopped?'':'gold'}">${solo?'Інша ситуація':'Спробувати самостійно'} ${glyph('arrow')}</button>
   ${action('#max','До майстерні','redo',false)}
   ${action('#profiles/max/'+tab,'Передати телефон','person',false)}
   <p class="mxSmall">Цей розбір стосується рішень у грі. Силу натягу та техніку перевіряють на очному занятті.</p>`);
  el('#anotherMx').onclick=()=>{if(solo)route();else location.hash='#max/solo'};
  if(stopped)el('#retryMx').onclick=()=>{
   if(users.current()!==who)return;
   a=D.create(a.kind,true,a.stamp);mode='main';newBand=false;keep();quiet();draw();window.scrollTo(0,0)
  };
  else tickSound('end');
  speak(box+' '+lesson);window.scrollTo(0,0)
 }


 function draw(message='',bad=false,hint=false){
  locked=false;
  const st=D.status(a);
  const second=newBand||a.extra;
  const tool=(name,label,icon,extra='')=>`<button type="button" id="mx_${name}" ${extra}>${glyph(icon)}<span>${label}</span></button>`;
  const base=mode==='main';
  const controls={
   main:`<div class="mxTools">
    ${tool('look','Огляд рани','search')}
    ${tool('feel','Пульс','heart')}
    ${tool('turn','Вороток','redo')}
    ${tool('place',a.extra?'Обидва на руці':'Другий CAT','bag',a.extra?'disabled':'')}
    ${tool('press','Прямий тиск','hand')}
    ${tool('clock','Час','report')}</div>
    <button class="gold" id="mx_transfer">${solo?'Підтверджую контроль · доповісти':'Повідомити про контроль бригаді'} ${glyph('arrow')}</button>`,
   place:'<p>Перенеси запасний турнікет із нижнього краю на руку. Ліворуч — тулуб.</p>',
   pull:'<p>Потягни червоний кінець стрічки вправо. Вибери слабину.</p>',
   turn:`<div class="mxRotary"><div id="mxWheel" aria-label="Обертання воротка" role="group"><span></span></div><div>
     <p>Веди палець по колу. Можна кількома рухами.</p>
     <button id="mx_arc">Повернути ще</button>
     <button class="gold" id="mx_lock">Закріпити</button></div></div>`,
   clock:`<form id="mxTime"><label for="record2">Годинник у момент накладання Т2 <b>${D.nextTime(a.stamp)}</b></label>
    <div><input id="record2" placeholder="ГГХХ" maxlength="5" inputmode="numeric" autocomplete="off"><button class="gold" type="submit">Записати</button></div></form>`,
   press:'<p>Затисни рану й утримуй до передачі тиску. Час у грі скорочено.</p><div class="mxHolding"><i></i></div>'
  };
  const prompt=message||'Дорослий при свідомості. Безпечно. Перший турнікет накладено, 103 викликали. Ти в рукавичках і вмієш перевіряти пульс. Оціни результат і передай людину бригаді.';
  const chip=(n,v,yes,no)=>`<span>${n}<b>${v===null?'Не перевірено':v?yes:no}</b></span>`;
  const observations=chip('Рана',a.wound,'Свіжа кров','Без свіжої крові')+chip('Пульс на зап’ястку',a.pulse,'Є','Не визначається');
  const messageUI=hint?maxBox(prompt,1):`<div role="status" id="mxMsg" class="${bad?'no':''}">${clean(prompt)}</div>`;
  const buttons=`<div class="mxFooter">${base?solo?'<small>Доповідь завершує оцінку</small>':'<button id="mx_hint">'+maxFace(1)+'Запитати Макса</button>':'<button id="mx_back">'+glyph('back')+' До інструментів</button>'}<button id="mx_log">${glyph('report')} Журнал</button></div>`;
  page(`<div class="mxHeading"><h2>Контроль кровотечі</h2><small>${solo?'Самостійно':'Практика'}</small></div>
   <section class="mxGame"><div class="mxVisual">
     <div id="mxLimb" class="mxArm ${st.blood?'leaking':''} ${mode}">
      <div class="mxClock">Т1　${a.stamp}${a.extra?'　 Т2　'+(a.secondTime||'—'):''}</div><div class="mxLeak"></div>
      <i class="mxPulse"></i><i class="mxGlass"></i>
      <div id="mxResult"></div></div>
     <div class="mxRead">${mode==='turn'?'<span>Рана<b>Зміна натягу</b></span><span>Пульс на зап’ястку<b>Оцінити знову</b></span>':observations}</div>
   </div><div class="mxActions">${messageUI}<div class="mxPanel">${controls[mode]}</div>${buttons}
    <div id="mxJournal" hidden></div>
   </div></section>`);
  const arm=el('#mxLimb');
  const phase=mode==='turn'||mode==='place'||mode==='pull'?mode:'time';
  film=equipmentMovie.band(arm,{phase,second,flow:st.blood});
  const output=el('#mxResult');
  function status(t){output.textContent=t}
  function explain(t){
   const message=el('#mxMsg')||el('.maxBox p');if(message)message.textContent=t
  }
  function handle(k,fn){
   const b=el('#mx_'+k);if(b)b.onclick=()=>{if(!closed&&!locked){quiet();fn()}}
  }
  handle('log',()=>{
   const j=el('#mxJournal');j.hidden=!j.hidden;
   if(!j.hidden){
    j.innerHTML=`<b>${clean(users.name())} · Т1 ${a.stamp}</b><p>103 викликали. Людина при свідомості, рукавички на руках.</p>${a.events.length?trace(a):'<p>Дій іще не було.</p>'}`;
    j.scrollIntoView?.({block:'nearest'})
   }
  });
  handle('back',()=>{
   if(mode==='turn'&&rotation>0&&!st.limit&&!newBand)return doAction('slip');
   newBand=false;mode='main';draw('Повернення до огляду. Жоден зафіксований турнікет не послаблено.')
  });
  if(base){
   handle('hint',()=>doAction('hint'));
   handle('transfer',()=>doAction('transfer'));
   handle('clock',()=>{if(!a.extra)return draw('Т1 · '+a.stamp+'. Час позначений на видимій стрічці.');mode='clock';draw('Внеси час другого турнікета без округлення.')});
   for(const k of ['turn','place','press'])handle(k,()=>{
    if(k==='turn'&&st.limit&&st.pulse)return doAction('turn');
    if(k==='turn'&&!st.pulse)return doAction('turn');
    mode=k;newBand=k==='place';
    draw(k==='turn'?'Тримай натяг до фіксації в кліпсі. Кількість рухів у грі умовна.':k==='place'?'Перший залишається на місці. Обери ділянку для другого.':'Прямий тиск долонею на джерело кровотечі.')
   });
   function inspect(kind){
    locked=true;
    const feel=kind==='feel';
    el('.mxTools').classList.add('busy');
    arm.classList.add(feel?'palpate':'observe');
    if(feel&&st.pulse){arm.classList.add('beating');navigator.vibrate?.([35,560,35])}
    status(feel?'Перевірка на зап’ястку…':'Огляд рани…');
    timer=setTimeout(()=>doAction(kind),feel?1420:970)
   }
   handle('look',()=>inspect('look'));handle('feel',()=>inspect('feel'));
   return
  }
  if(mode==='clock'){
   el('#mxTime').onsubmit=e=>{e.preventDefault();doAction('clock',el('#record2').value.trim())};return
  }
  let rotation=0,dir=0;
  const coord=(e,node)=>{
   const r=node.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]
  };
  function capture(node,start,move,end,cancel){
   let pointer=null;
   node.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||pointer!==null||closed||locked)return;
    const p=coord(e,node);if(start(p)===false)return;
    pointer=e.pointerId;node.setPointerCapture(pointer)
   };
   node.onpointermove=e=>{if(e.pointerId===pointer)move(coord(e,node))};
   node.onpointerup=e=>{if(e.pointerId!==pointer)return;pointer=null;end(coord(e,node))};
   node.onpointercancel=node.onlostpointercapture=e=>{if(e.pointerId===pointer){pointer=null;cancel()}}
  }
  if(mode==='press'){
   const interrupt=()=>{clearTimeout(timer);doAction('interrupt')};
   capture(arm,p=>{
    if(Math.hypot((p[0]-36)*1.5,p[1]-46)>16){status('Тиск поза раною');return false}
    arm.classList.add('pressing');el('.mxHolding').classList.add('running');status('Тримай тиск…');
    timer=setTimeout(()=>doAction('press'),2400)
   },p=>{if(Math.hypot((p[0]-36)*1.5,p[1]-46)>20)interrupt()},interrupt,interrupt);
   return
  }
  if(mode==='turn'){
   const wheel=el('#mxWheel');
   disk=equipmentMovie.windlass(wheel);
   const limit=1.32*Math.PI;
   let previous=0;
   function spin(delta){
    if(!dir&&Math.abs(delta)>.005)dir=Math.sign(delta);
    rotation=Math.min(limit,Math.max(0,rotation+delta*dir));
    const amount=rotation/limit;
    disk.turn(rotation*dir,amount);film.turn(rotation*dir,amount);
    wheel.style.setProperty('--progress',(amount*360)+'deg');
    if(amount>=1){
     const stops=a.kind!=='pressure';
     if(stops)arm.classList.remove('leaking');
     status(stops?'Свіжої крові не видно':'Кровотеча триває');
     explain('Відчуваєш опір. Тримай натяг до фіксації.');
     el('#mx_lock').classList.add('lit')
    }else{
     if(st.blood)arm.classList.add('leaking');
     status('Натяг змінюється');el('#mx_lock').classList.remove('lit')
    }
   }
   handle('arc',()=>spin((dir||1)*limit*.34));
   handle('lock',()=>{
    if(rotation<limit){status('Замало натягу');explain('Лишається слабина. Продовжуй обертання.');return}
    doAction(newBand?'second':'turn')
   });
   const angle=([x,y])=>Math.atan2(y-50,x-50);
   capture(wheel,p=>{
    if(Math.hypot(p[0]-50,p[1]-50)<13){explain('Почни за край воротка й веди пальцем по колу.');return false}
    previous=angle(p)
   },p=>{
    const next=angle(p),delta=next-previous;previous=next;
    if(Math.hypot(p[0]-50,p[1]-50)>10)spin(Math.atan2(Math.sin(delta),Math.cos(delta)))
   },()=>{},()=>{});
   return
  }
  const place=mode==='place',origin=place?[61,82]:[35,52];
  const instruction=()=>status(place?'Візьми чорний ремінь унизу':'Тягни за червоний кінець');
  capture(arm,p=>{
   if(Math.hypot((p[0]-origin[0])*1.25,p[1]-origin[1])>20){instruction();return false}
   status('');film.drag(...p)
  },p=>{film.drag(...p)},p=>{
   film.release();
   if(place){
    if(p[1]<32||p[1]>68){explain('Ремінь залишився поза рукою. Перенеси його на кінцівку.');return}
    const r=D.act(a,'place',p[0]);keep();if(!r.ok){if(!st.pulse){mode='main';newBand=false}draw(r.text,true);return}
    mode='pull';draw(r.text)
   }else if(p[0]<73||Math.abs(p[1]-52)>20)explain('Стрічка провисає. Вибери слабину до обертання воротка.');
   else {mode='turn';draw('Стрічку зафіксовано. Збережи натяг. Стеж за раною.')}
  },()=>film.release())
 }
 keep();draw(saved?'Зміну відновлено. Переглянь останні дії в журналі.':'')
}

