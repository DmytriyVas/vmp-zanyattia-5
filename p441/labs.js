
const FieldRules={
  cool:(area,minutes)=>area>20?'cover':minutes>=20?'flush':'short',
  crush:mins=>mins===10?'dispatch':mins>10?'wait':'free',
  sequence:['Масивна кровотеча','Дихальні шляхи','Дихання й грудна клітка','Кровообіг, повторний огляд','Захист від переохолодження']
};
if(typeof module!=='undefined'&&module.exports)module.exports=FieldRules;
function station(st){
 const root=$('#sheet'),by=id=>root.querySelector('#lab-'+id);
 let version=0;
 cleanup=()=>{version++};
 const fail=(what,why,correct)=>drillError(st,what,why,correct);
 const fmt=n=>String(n).padStart(2,'0');
 function scene(title,info,view,actions,coach){
  const at=++version;
  exerciseTop(st,title,`<div class="console"><div class="logline"><i></i>${esc(info)}</div>${view}</div><div class="tools"></div>`);
  if(coach)say(coach,'point');
  const bar=root.querySelector('.tools');
  actions.forEach(([label,fn,primary,disabled])=>{
   const b=document.createElement('button');
   b.className=primary&&actions.length<2?'cta':'ghost';b.textContent=label;b.disabled=!!disabled;
   b.onclick=()=>{if(!stepOkDone&&version===at)fn(b)};
   bar.append(b);
  });
 }
 function done(line,takeaway){
  if(stepOkDone)return;
  version++;stepOkDone=true;SND.ok();flash('ok');
  root.querySelectorAll('.tools button,.console button,.console input').forEach(b=>b.disabled=true);
  say(line,'ok');nextButton(takeaway);
 }
 const para=t=>`<p class="readout">${esc(t)}</p>`;
 const display=(n,u)=>`<div class="meter"><b>${esc(n)}</b><small>${esc(u)}</small></div>`;
 const field=label=>`<label class="fieldrow">${esc(label)}<input class="fld" id="lab-num" type="number" inputmode="numeric" min="0" max="9999"></label>`;
 const dots=(n,len=5)=>`<div class="trail">${Array.from({length:len},(_,i)=>`<i class="${i<n?'lit':''}"></i>`).join('')}</div>`;
 function splint(){
  let n=0;
  const seq=['Перевірити пульс на стопі','Накласти шину','Перевірити пульс на стопі','Укрити й наглядати'];
  function draw(){
   const items=[seq[0],seq[1],seq[3]];
   const v=['Пов’язка на рані. Кровотечу зупинено.','До фіксації пульс відчутний.','Шину накладено. Кровообіг після фіксації невідомий.','Пульс збережений. Людина мерзне.'][n];
   scene('Контроль шини','Гомілка · бригада їде · ти маєш підготовку',dots(n,4)+para(v)+`<div class="splintModel ${n>=2?'fitted':''}"><i></i><b></b></div>`,items.map(a=>[a,()=>{
    if(a!==seq[n])return fail(a,'Звір, чи перевірено кровообіг до і після фіксації. Наступна дія «'+seq[n]+'».',seq[n]);
    if(++n===4)return done('Обидві перевірки виконано.','Контролюй дистальний пульс до та після іммобілізації. Якщо стан погіршується, повторно виклич 103. Техніку відпрацюй з інструктором.');
    draw();
   }]),'Зберігай положення з найменшим болем. Перевіряй пульс нижче ділянки травми.');
  }
  draw();
 }
 function cool(){
  const area=st.embedded?4:pick([4,9,15,20,25,32]);
  scene('Налаштуй охолодження','Термічний опік · дорослий · 103 викликано',display(area+'%','площі тіла')+para('Дію тепла припинено. Прикраси знято. Є вода кімнатної температури.')+`<label class="dial">Таймер <output id="lab-value">5 хв</output><input id="lab-dial" aria-label="Таймер у хвилинах" type="range" step="5" value="5" min="0" max="35"></label>`,[['Почати промивання',()=>{
   const res=FieldRules.cool(area,+by('dial').value);
   if(res==='cover')return fail('Промивання великого опіку','Площа понад 20% у дорослого. Бережи від переохолодження.','Не охолоджувати водою, укрити');
   if(res==='short')return fail('Таймер менш як 20 хв','Час замалий. Для цього опіку потрібно щонайменше 20 хв.','Вода кімнатної температури не менше 20 хв');
   done('Таймер налаштовано. Шкіру прикрий стерильним матеріалом без тиску.','Це дорослий з опіком до 20% включно. Для дитини межа охолодження за цим порядком — 10%. Не проколюй пухирі.');
  }],['Без води · укрити',()=>{
   if(area<=20)return fail('Пропуск охолодження','У дорослого площа до 20% включно. Потрібна вода кімнатної температури.','Охолоджувати щонайменше 20 хв');
   done('Захист від переохолодження.','При опіку понад 20% у дорослого не промивай опік для охолодження. Прикрий стерильним матеріалом без тиску й укрий людину.');
  }]],'Визнач, чи доречне охолодження. Якщо так, пересунь повзунок таймера. Це модель, час у ній не відлічується.');
  by('dial').oninput=()=>by('value').textContent=by('dial').value+' хв';
 }
 function watch(shock){
  const alarm=shock||(!st.embedded&&Math.random()<.5);
  let ready=false,reported=false;
  const check=()=>{
   if(reported&&ready)done('Диспетчер знає про зміну.','Горизонтальне положення допустиме, якщо не погіршує дихання. Стеж за станом безперервно.');
  };
  scene('Спостереження','Дорослий · бригада вже їде',para(shock?'У водія в положенні лежачи з’явилась задишка. Він відповідає. Дій за вказівками диспетчера.':'Без свідомості. Травми немає. Стабільне бокове положення. Час повторно оцінити дихання.')+`<div class="scope" id="lab-monitor" aria-live="polite">Перевір стан</div>`,[[shock?'Допомогти зручніше розташуватись':'Оцінити дихання',b=>{
   ready=true;b.disabled=true;
   by('monitor').textContent=shock?'Дихати легше. Епізод задишки новий.':alarm?'Поодинокі судомні вдихи':'Нормальне дихання';
   say(shock?'Стан змінювався. Повідом диспетчера.':'Оцінюй до 10 секунд. Поодинокі судомні вдихи не є нормальним диханням.','point');check();
  }],...(shock?[['Повторно повідомити 103',b=>{reported=true;b.disabled=true;say('Повідомлення передано. Допоможи людині прийняти зручне положення.','point');check()}],['Залишити лежати горілиць',()=>fail('Положення погіршує дихання','Зміни положення за станом.','Допомогти дихати вільніше')]]:[['Наглядати далі',()=>choose(false)],['На спину · 103 · СЛР',()=>choose(true)]])],shock?'Допоможи дихати вільніше й передай зміни диспетчеру.':'Виконай повторну перевірку й дій за результатом.');
  function choose(cpr){
   if(!ready){say('Спочатку оціни дихання.');return}
   if(cpr!==alarm)return fail(cpr?'СЛР при нормальному диханні':'Пропущене ненормальне дихання',alarm?'Судомні поодинокі вдихи не є нормальним диханням.':'Людина нормально дихає. Продовжуй нагляд.',alarm?'Розпочати СЛР':'Постійний нагляд');
   done('Стан розпізнано.',alarm?'Негайно розпочни СЛР і забезпеч повторне повідомлення 103.':'Постійно наглядай. Перевіряй дихання кожні 3–5 хвилин і негайно за зміни стану.');
  }
 }
 function crush(){
  const minutes=st.embedded?35:pick([4,7,19,35]);
  const begin=st.embedded?'02:30':minutes>5?'12:'+fmt(65-minutes):'13:01';
  scene('Звір час стискання','Місце безпечне · 103 викликано',display(begin,'початок')+para('Зараз '+(st.embedded?'03:05':'13:05')+'. Стиснена кінцівка. Людина при свідомості. Негайної евакуації не потрібно. '+(st.embedded?'Плиту контролюють рятувальники.':'Звільнення технічно безпечне.'))+field('Минуло, хв'),[['Звільнити зараз',()=>decide('free')],['Залишити до бригади',()=>decide('wait')]],'Порахуй тривалість і обери дію. Якщо свідомості немає, порядок розглядає тривалість як понад 10 хвилин.');
  function decide(action){
   const f=by('num'),v=f.value.trim();
   if(v===''||+v!==minutes){crush.tries=(crush.tries||0)+1;f.classList.remove('bad','shake');void f.offsetWidth;f.classList.add('bad','shake');try{buzz([25,60,25])}catch(e){}
    const now=st.embedded?'03:05':'13:05';
    say(v===''?'Спершу порахуй і впиши, скільки хвилин минуло, — від цього залежить рішення.':crush.tries>=2?`Не ${v}. Рахуємо разом: від ${begin} до ${now} — це ${minutes} хв. Впиши ${minutes}.`:`Не ${v}. Від ${begin} до ${now} — порахуй хвилини ще раз.`,'bad');f.focus();return}
   f.classList.remove('bad');f.classList.add('ok');
   if(action!==FieldRules.crush(minutes))return fail(action==='free'?'Самостійне звільнення':'Відкладене звільнення','У цьому випадку визначальною є межа 10 хвилин. Вказівки диспетчера обов’язкові.',minutes<10?'Звільнити, якщо це безпечно':'Не звільняти самостійно');
   done('Час перевірено. Пильнуй стан людини.','Менше 10 хвилин — безпечне звільнення та допомога за виявленими травмами. Понад 10 хвилин без нагальної евакуації — не звільняти. За невизначеності дій за вказівками диспетчера.');
  }
 }

 function march(){
  const actions=FieldRules.sequence,deck=shuf(actions),letters='MARCH';
  const cues=['Перевір наявність масивних кровотеч і ефект турнікета.','Кровотеча під контролем. Перевір прохідність дихальних шляхів.','Дихальні шляхи прохідні. Оціни дихання й оглянь груди.','Поранень грудей немає. Повтори огляд щодо кровотеч, оглянь від голови до ніг.','Контроль завершено. Не дай пораненому втратити тепло.'];
  let n=0;
  function draw(){
   const view='<div class="marchRow">'+[...letters].map((c,i)=>`<b class="${i<n?'lit':''}">${i<=n?c:'·'}</b>`).join('')+'</div>';
   scene('Організуй огляд','Зона непрямої загрози · виклик передано',view+para(['Поранений в укритті. Небезпеку оцінено.','Кровотечу зупинено.','Дихальні шляхи прохідні.','Дихає. Ран грудної клітки немає.','Під час повторного огляду інших кровотеч немає.'][n]),deck.filter(x=>actions.indexOf(x)>=n).map(x=>[x,()=>{
    if(x!==actions[n])return fail(x,cues[n],actions[n]);
    if(++n===5)return done('Огляд завершено. Зберігай тепло й наглядай.','MARCH допомагає запам’ятати пріоритети. Передай час турнікета і зміни стану. Якщо загроза знову пряма, переоціни безпеку та зміни обсяг допомоги.');
    draw();
   }]),n===0?'Склади MARCH діями. Після кожної дивись, що вже перевірено.':'Визнач наступний пріоритет. Не пропускай повторний огляд.');
  }
  draw();
 }
 const methods={march,splint,cool,crush,observe:()=>watch(true),watch:()=>watch(false)};
 methods[st.drill]();
}
