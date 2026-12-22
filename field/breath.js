'use strict';
// Visible chest excursions, not a representation of heart rhythm.
// Timing and amplitudes are illustrative, never patient-specific.
const airLab=(()=>{
 const cases=['gasp','regular','silent','change'];
 const breathing=(kind,again=false)=>kind==='regular'||kind==='change'&&!again;
 function pattern(kind,again=false){
  if(breathing(kind,again))return [[.25,2.4],[3.58,2.39],[6.91,2.39]];
  if(kind==='gasp')return [[1.14,.58],[7.6,.67]];
  if(kind==='change')return [[2.3,.77]];
  return []
 }
 function lift(sequence,t){
  for(const [start,length] of sequence){
   const f=(t-start)/length;
   if(f>=0&&f<=1)return Math.sin(f*Math.PI)**2*(length>1?.84:1)
  }
  return 0
 }
 function rhythm(times){
  const diffs=times.slice(1).map((v,i)=>v-times[i]);
  const quick=diffs.filter(d=>d<500).length,slow=diffs.filter(d=>d>600).length;
  const good=diffs.length-quick-slow;
  const mean=Math.round(60000*diffs.length/Math.max(1,times.at(-1)-times[0]));
  return {quick,slow,mean,good,passed:diffs.length===29&&good>=23&&!diffs.some(d=>d>1250)&&mean>=100&&mean<=120}
 }
 return {cases,breathing,pattern,lift,rhythm}
})();
function breathPage(solo=false,lab=null){
 const A=airLab;
 let film,raf,closed=false,timeout,voiceNode,again=false,tries=[],lesson=0,quiz=false,moves=[],bpm=null,started=false;
 const player=users.current(),lastKind=data('airPrevious','');
 const options=A.cases.filter(k=>k!==lastKind);
 const original=lab?lab.kind:solo?options[Math.floor(Math.random()*options.length)]:'change';
 let kind=original;
 root.className='maxpage airPage';document.title='Дихання · ВМП та МНС';
 function clear(){
  cancelAnimationFrame(raf);clearTimeout(timeout);film?.dispose();film=null;
  if(voiceNode){voiceNode.stop?.();voiceNode=null}
 }
 function stopHidden(){
  if(document.hidden&&!closed&&started){
   started=false;clear();
   show(`<h1>Сцену призупинено</h1><p>Час у фоновій вкладці не зараховується. Почни спостереження або серію натискань заново.</p><button class="gold" id="resumeAir">Продовжити</button>`);
   $('#resumeAir').onclick=()=>bpm==='active'?compress():watch()
  }
 }
 document.addEventListener?.('visibilitychange',stopHidden);
 stop=()=>{closed=true;clear();document.removeEventListener?.('visibilitychange',stopHidden)};
 const show=html=>{
  clear();started=false;
  root.innerHTML=header(lab?.title||'Дихання · '+(solo?'Самостійно':'З Максом'),lab?'#lab':'#max')+html;
  bindAudio();window.scrollTo(0,0)
 };
 function breathSound(duration){
  if(!data('audio',false))return;
  try{
   synth??=new (window.AudioContext||window.webkitAudioContext)();if(synth.state==='suspended')synth.resume();
   const sec=Math.min(duration*.72,1.5),at=synth.currentTime;
   const buffer=synth.createBuffer(1,Math.ceil(synth.sampleRate*sec),synth.sampleRate);
   const src=synth.createBufferSource(),f=synth.createBiquadFilter(),gain=synth.createGain();
   const buf=buffer.getChannelData(0);
   for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
   src.buffer=buffer;f.type='bandpass';f.frequency.value=sec<.8?960:490;f.Q.value=1.4;
   gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(sec<.8?.48:.22,at+sec*.24);
   gain.gain.exponentialRampToValueAtTime(.0001,at+sec);src.connect(f).connect(gain).connect(synth.destination);
   src.start();voiceNode=src;src.onended=()=>{if(voiceNode===src)voiceNode=null}
  }catch{}
 }
 const title=()=>quiz?'Перші 10 секунд':lesson?'Поодинокі вдихи':'Нормальне дихання';
 const startTxt='Місце безпечне. Дорослий без свідомості, ознак травми немає. Дихальні шляхи відкрито. Свідок телефонує 103. Оціни дихання й дій.';
 function brief(){
  show(`<h1>Один вдих — і все?</h1>
   ${solo?'<p>'+startTxt+'</p>':maxBox('Один «хап» повітря — і ми вже видихаємо з полегшенням? Зачекай. Подивись, що буде між вдихами. Увімкни звук або стеж за рухом манекена.',1)}
   <div class="airModel" id="model"><small>Тренувальний манекен</small></div>
   <button id="beginAir" class="gold">${glyph('play')}${solo?'Оцінити дихання':'Порівняти два приклади'}</button>
   ${lab?'':!solo?action('#max/duty','Пройти самостійно','target',false):action('#max/breath','Спочатку потренуватися','hand',false)}
   <p class="mxSmall">Звуки й амплітуда руху умовні. У реальній ситуації оцінюй дихання за принципом «чути, бачити, відчувати» до 10 секунд. Якщо маєш сумнів або дихання ненормальне, вважай його відсутнім.</p>`);
  film=equipmentMovie.resus($('#model'),()=>({amplitude:0}));
  $('#beginAir').onclick=()=>{quiz=solo;tickSound('beat');watch()}
 }
 function watch(){
  const k=quiz?kind:lesson?'gasp':'regular';
  const normal=A.breathing(k,again),pattern=A.pattern(k,again);
  show(`<div class="mxHeading"><h2>${title()}</h2><small id="airTime">0,0 / 10 с</small></div>
   <p class="airScene">${!quiz?'Стеж за грудною кліткою і проміжками між рухами.':again?'Під час нагляду настав час повторної перевірки. Дихальні шляхи відкриті.':startTxt}</p>
   <div class="airModel" id="model"><div id="airSignal" role="status">Спостерігай…</div></div>
   <div class="airProgress"><i></i></div>
   <div id="airInfo" role="status"></div>
   <div class="airOptions">${quiz?'<button id="side">'+(again?'Продовжити нагляд':'На бік і нагляд')+'</button><button id="startCPR">Почати СЛР</button>':'<button class="gold" id="forwardAir">Пропустити показ</button>'}</div>
   <p class="mxSmall">${quiz?'Можна діяти одразу, щойно розпізнаєш стан. Оцінюй дихання не довше 10 секунд.':'Крива показує рух грудної клітки. Звук доступний через значок динаміка.'}</p>`);
  const start=performance.now();
  const time=()=>Math.min(10,Math.max(0,(performance.now()-start)/1000));
  let latest=-1,decided=false;
  const readings=()=>{const t=time();return {amplitude:A.lift(pattern,t),moving:t<10,history:Array.from({length:Math.floor(t*20)+1},(_,i)=>A.lift(pattern,i/20))}};
  film=equipmentMovie.resus($('#model'),readings);started=true;
  function sample(){
   if(closed||decided)return;
   const t=time();
   const n=pattern.filter(([v])=>v<=t).length;
   if(n!==latest){
    latest=n;
    if(n)breathSound(pattern[n-1][1]);
   }
   const visible=pattern.find(([v,d])=>t>=v&&t<v+d);
   const text=visible?visible[1]<1?'Короткий судомний вдих':'Підйом і спад грудної клітки':n?'Пауза':'Рухів поки немає';
   const signal=$('#airSignal');const label=solo&&visible?'Рух грудної клітки':text;if(signal.textContent!==label)signal.textContent=label;
   $('.airProgress i').style.transform='scaleX('+(t/10)+')';$('#airTime').textContent=t.toFixed(1).replace('.',',')+' / 10 с';
   if(t<10){raf=requestAnimationFrame(sample);return}
   started=false;
   $('#airSignal').textContent=solo?'Огляд завершено':normal?'Рівномірні рухи повторюються':n?'Короткі вдихи з довгими паузами':'Рухів не було';
   $('#airInfo').textContent=quiz?'10 секунд минули. Дій зараз.':normal?'Грудна клітка рівномірно піднімається й опускається.':'Поодинокі судомні вдихи з тривалими паузами не є нормальним диханням.';
   if(!quiz)$('#forwardAir').textContent=lesson?'Взяти зміну':'Тепер інший приклад'
  }
  sample();
  if(!quiz){
   $('#forwardAir').onclick=()=>{
    decided=true;
    if(!lesson){lesson=1;watch();return}
    quiz=true;kind=original;again=false;
    show(`<h1>Твоя зміна</h1>${maxBox('Тепер працюєш ти. Якщо дихання нормальне й травми немає — на бік і стеж за станом. Якщо дихання ненормальне або його немає — одразу СЛР. Виклик уже взяв на себе свідок.',2)}<p>${startTxt}</p><button id="goAir" class="gold">Почати оцінку</button>`);
    $('#goAir').onclick=watch
   };return
  }
  function respond(side){
   if(decided||closed)return;
   decided=true;const t=time();started=false;
   const seen=pattern.filter(([v])=>v<t).length;
   const snapshot=normal?'рівномірне дихання':pattern.length?'поодинокі судомні вдихи':'рухів немає';
   moves.push('Оцінка '+t.toFixed(1).replace('.',',')+' с · '+(side?'на бік':'СЛР')+' · '+snapshot);
   if(t<.24||(normal&&side&&seen<2)){
    tries.push('Дію обрано раніше, ніж з’явилося достатньо ознак для висновку.');
    return retry('Ти зробив висновок до того, як побачив характер дихання. У цьому прикладі спостерігай за послідовністю рухів. Не чекай завершення таймера, якщо розпізнав ненормальне дихання.')
   }
   if(normal!==side){
    const why=normal?'Рівномірне дихання збережено. Компресії тут можуть нашкодити. За відсутності ознак травми потрібне стабільне бокове положення й нагляд.':pattern.length?'Це були поодинокі судомні вдихи. Переведення на бік затримало б початок СЛР.':'Нормального дихання немає. Потрібно розпочати СЛР.';
    tries.push(why);return retry(why)
   }
   if(!side){
    if(lab&&pattern.length&&!seen)tries.push('Рішення прийнято ще до першого руху в цій моделі. СЛР продовжуй. Для розбору потрібно окремо відпрацювати розпізнавання судомних вдихів.');
    compress();return
   }
   if(again){moves.push('Дихання лишилося нормальним. Продовжено нагляд.');finish();return}
   show(`<h2>Стабільне бокове положення</h2><p>Команда повернула людину на бік. Виклик підтверджено. Стеж за диханням і повторно перевіряй його кожні 3–5 хвилин, при зміні стану — негайно.</p>
    <button id="followAir" class="gold">Перевірити стан повторно</button>
    <p class="mxSmall">Час між оглядами у грі скорочено.</p>`);
   $('#followAir').onclick=()=>{
    moves.push('Після повороту організовано повторний огляд.');

    again=true;watch()
   }
  }
  $('#side').onclick=()=>respond(true);$('#startCPR').onclick=()=>respond(false)
 }
 function retry(why){
  if(solo){finish(false);return}
  show(`<h1>Зупинимо сцену</h1>${maxBox(why,2)}<button class="gold" id="againAir">Повернутися до спостереження</button>`);
  $('#againAir').onclick=watch
 }
 function compress(){
  bpm='active';
  show(`<div class="mxHeading"><h2>СЛР дорослого</h2><small id="airCount">0 / 30</small></div>
   <p class="airScene">${again?'Команда повернула людину на спину. ':''}Свідок несе АЗД. Захисної маски немає. Почни безперервні компресії на твердій поверхні.</p>
   <button class="airModel" id="model" type="button" aria-label="Компресія на манекені"></button>
   <div id="airInfo" role="status">Натискай на руки й відпускай палець. Орієнтир 100–120/хв.</div>
   <div id="airTicks" aria-hidden="true"></div>
   <p class="mxSmall">На манекені — середина грудної клітки, 5–6 см і повне розправлення. Телефон вимірює тільки ритм. Через 30 натискань напарник підхоплює СЛР без паузи.</p>`);
  const model=$('#model'),times=[];let pointer=null,done=false;
  film=equipmentMovie.resus(model);started=true;
  function hit(){
   if(done||closed)return;
   const now=performance.now(),gap=now-times.at(-1);
   times.push(now);const n=times.length;
   film.impact(n);$('#airCount').textContent=n+' / 30';
   if(n>1){
    const ok=gap>=500&&gap<=600;
    const v=Math.round(60000*(n-1-Math.max(0,n-6))/(now-times[Math.max(0,n-6)]));
    $('#airTicks').insertAdjacentHTML('beforeend','<i class="'+(ok?'steady':'adjust')+'"></i>');
    $('#airInfo').textContent=solo?'Компресії тривають':(v>240?'Понад 240':v)+' / хв · '+(v>120?'Повільніше':v<100?'Швидше':'Тримай ритм')
   }
   if(n===30){
    done=true;started=false;bpm=A.rhythm(times);
    moves.push('30 натискань · '+bpm.good+' з 29 інтервалів у цільовому темпі.');
    if(!bpm.passed)tries.push('Ритм потребує повтору. Занадто швидких інтервалів — '+bpm.quick+', повільних — '+bpm.slow+'.');
    $('#airInfo').textContent='Напарник продовжує СЛР.';timeout=setTimeout(()=>finish(),430)
   }
  }
  model.onpointerdown=e=>{
   if(done||e.isPrimary===false||e.button!==0||pointer!==null)return;
   pointer=e.pointerId;model.setPointerCapture(e.pointerId);hit()
  };
  model.onpointercancel=model.onpointerup=model.onlostpointercapture=e=>{if(e.pointerId===pointer){film.release();pointer=null}};
  model.onclick=e=>{if(!e.detail&&!done){hit();film.release()}}
 }
 function finish(completed=true){
  if(closed||users.current()!==player)return;
  const passed=completed&&!tries.length;
  const lesson=original==='regular'?'Дихання збереглося. Важливо залишатися поруч і перевіряти його повторно.':original==='change'?'Спочатку людина дихала нормально. Під час повторної перевірки дихання змінилося. Потрібно змінити й тактику.':original==='silent'?'За відсутності нормального дихання потрібна негайна СЛР.':'Окремий судомний вдих не означає нормального дихання. Потрібна СЛР.';
  if(!lab)put('airPrevious',original);
  const row={when:new Date().toLocaleString('uk-UA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),solo,lesson,mistakes:tries,events:moves,name:'Дихання'};
  if(lab)return lab.finish({complete:completed,at:row.when,lesson,issues:tries,events:moves,rate:bpm==='active'?null:bpm});
  put('mxLog',[row,...data('mxLog',[])].slice(0,12));
  show(`<small>Розбір · ${clean(users.name())}</small><h1>${passed?'Ознаки розпізнано':completed?'Спробуй ще раз':'Сцену зупинено'}</h1>
  ${maxBox(lesson,passed?3:2)}
  ${tries.map(t=>'<p class="mxMiss">'+clean(t)+'</p>').join('')}
  ${bpm&&bpm!=='active'?`<p class="mxAnswer">Середній темп ${bpm.mean}/хв. У цілі ${bpm.good} з 29 інтервалів. СЛР продовжує напарник.</p><p class="mxSmall">Орієнтир вправи — щонайменше 23 з 29 інтервалів у темпі 100–120/хв, середнє у цьому ж діапазоні й без пауз понад 1,25 с. Це ігровий критерій.</p>`:''}
  <ol>${moves.map(t=>'<li>'+clean(t)+'</li>').join('')}</ol>
  <button class="gold" id="nextAir">Інший випадок самостійно</button>
  ${action('#441/4','Відпрацювати СЛР та АЗД','heart',false)}
  ${action('#441/6','Відпрацювати поворот на бік','hand',false)}
  ${action('#max','До майстерні','back',false)}`);
  $('#nextAir').onclick=()=>{if(solo)route();else location.hash='#max/duty'}
 }
 brief()
}
