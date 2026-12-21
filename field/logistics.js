'use strict';
// A simulated receiving point. The map only represents destinations assigned by the response team.
function depot(){
 const chemical=key==='chem',img=chemical?38:39;
 const places=chemical?[
  ['Обробка',17,38],['Ізоляція',50,38],['Чиста зона',83,38]
 ]:[
  ['Огляд',26,32],['Очікування',75,32],['Вода',26,68],['Відходи',75,68]
 ];
 const items=chemical?[
  [10,'Людина в одязі зі слідами речовини',0,'Одяг може бути забруднений. Передай людину команді деконтамінації.'],
  [12,'Сумка зі слідами речовини',1,'Обробкою речей займається спеціальна команда. Сумка залишається в ізоляції.'],
  [7,'Знятий одяг у двох закритих пакетах',1,'Подвійне пакування не робить одяг чистим. Залиш його в ізоляції.'],
  [13,'Людина пройшла обробку і контроль',2,'Команда підтвердила завершення обробки. Спрямуй до чистої зони.'],
  [10,'Свідок із зони викиду без обробки',0,'Статус забруднення не з’ясований. Передай людину фахівцям на посту обробки.'],
  [14,'Бригада з чистого сектора приймає оглянутих людей',2,'Приймання після контролю відбувається в чистому секторі.']
 ]:[
  [8,'Людина з гарячкою та кашлем',0,'Не змішуй потік людей із симптомами із загальною чергою.'],
  [11,'Запечатані бутлі питної води зі складу',2,'Захищай питну воду від перехресного забруднення.'],
  [12,'Закритий контейнер побутових відходів',3,'Відходи зберігають осторонь питної води й місць прийому.'],
  [13,'Відвідувач після огляду чекає на автобус',1,'Після допуску скеруй до зони очікування.'],
  [8,'Новоприбулий із блюванням і діареєю',0,'Відділи людину від черги для огляду медиками.'],
  [11,'Чиста запломбована тара для питної води',2,'Чисту тару тримають разом із запасом води.']
 ];
 const order=recall.order||mix(items.map((_,i)=>i)),counts=places.map(()=>0);
 let n=recall.index||0;
 order.slice(0,n).forEach(i=>counts[items[i][2]]++);
 root.classList.add('field','mission','depot');
 $('#goal').textContent=chemical?'Ти координуєш фахівців у ЗІЗ після хімічної аварії. Люди стабільні. Залишайся в безпечній зоні.':'Пункт прийому. Розділи потоки людей і майна за планом цього табору.';
 function draw(){
  dots(n,order.length);remember({order,index:n});
  const [icon,label,target,why]=items[order[n]];
  msg('Перетягни картку на місце призначення або торкнися назви сектора.');
  $('#board').innerHTML=`<div class="frame site" style="${frameStyle(img)}" role="group" aria-label="Пункт прийому">
   ${places.map(([name,x,y],j)=>`<button data-area="${j}" style="left:${x}%;top:${y}%">${name}<i>${counts[j]}</i></button>`).join('')}
   </div><div class="console"><div class="cargo">${kitIcon(icon)}<b>${label}</b>${glyph('pin')}</div></div>`;
  const frame=$('.frame'),cargo=$('.cargo');watchAsset(frame,img);
  nudgeTask();
  let start=null,active=false;
  function place(j){
   if(active||frame.hasAttribute('aria-busy'))return;
   if(j!==target)return msg(why,true);
   active=true;counts[j]++;tickSound();logAction(label+' → '+places[j][0]);n++;
   if(n===order.length){
    counts.forEach((v,i)=>metric(places[i][0]+' · '+v));
    return end(chemical?'Команда завершила розподіл. Не заходь до забрудненої зони самостійно. Дій за вказівками служб реагування.':'Прийом завершено. Людей із симптомами передано на окремий огляд. Вода й відходи розділені.')
   }
   draw()
  }
  const targets=[...document.querySelectorAll('[data-area]')];
  targets.forEach(b=>b.onclick=()=>place(+b.dataset.area));
  const nearest=e=>{
   const b=frame.getBoundingClientRect(),x=100*(e.clientX-b.left)/b.width,y=100*(e.clientY-b.top)/b.height;
   if(x<0||y<0||x>100||y>100)return -1;
   if(chemical)return y<56?(x<36?0:x<67?1:2):-1;
   return (x<50?0:1)+(y<45?0:2)
  };
  cargo.onpointerdown=e=>{if(!e.isPrimary)return;start=[e.clientX,e.clientY];cargo.setPointerCapture(e.pointerId)};
  cargo.onpointermove=e=>{
   if(!start)return;
   cargo.classList.remove('liftCard');
   cargo.style.transform=`translate(${e.clientX-start[0]}px,${e.clientY-start[1]}px) scale(.82)`;
   targets.forEach((b,j)=>b.classList.toggle('lit',j===nearest(e)))
  };
  cargo.onpointercancel=()=>{start=null;cargo.style.transform='';targets.forEach(b=>b.classList.remove('lit'))};
  cargo.onpointerup=e=>{if(!start)return;const j=nearest(e);cargo.onpointercancel();if(j>=0)place(j);else msg('Потягни картку вгору до назви сектора. Можна просто натиснути назву на фото.')}
 }
 draw()
}
function shipment(){
 const water=key==='water',img=water?37:36,unit=water?'л':'шт.',each=water?3:2,amounts=water?[10,5,1]:[10,2,1];
 const job=recall.job||{count:8+Math.floor(Math.random()*9),have:2+Math.floor(Math.random()*6),change:Math.random()<.5?-2:3};
 const packed=recall.packed||[0,0,0];
 let round=recall.round||0;
 root.classList.add('field','shipment');
 const total=()=>amounts.reduce((s,w,i)=>s+w*packed[i],0);
 const goal=()=>((job.count+(round?job.change:0))*each)-job.have;
 function draw(){
  const count=job.count+(round?job.change:0);
  $('#goal').textContent=(water?'Заявка на '+count+' осіб по 3 л води. На пункті є '+job.have+' л.':'Потрібно зібрати '+count+' укладок по 2 пакети. На пункті є '+job.have+' шт.')+' Узгодь точне поповнення.';
  msg(round?(job.change<0?'Частину заявки скасовано. Зменш вантаж.':'Надійшло доповнення до заявки. Збільш вантаж.'):'Сформуй відправлення кнопками + та −. Кількості умовні.');
  dots(round,2);
  $('#board').innerHTML=`<div class="frame depotPhoto" style="${frameStyle(img)}"><div class="sceneReadout"><i></i>${round?'Зміна заявки':'Комплектування'}</div><div class="manifest"><span>До відправлення</span><strong id="sum"></strong></div></div>
   <div class="console"><div class="loads">${amounts.map((v,i)=>`<div><button data-minus="${i}" aria-label="Вилучити ${v} ${unit}">−</button><span>${water?['Каністра','Бутель','Пляшка'][i]:['Коробка','Набір','Пакет'][i]} · ${v} ${unit}</span><b id="piece${i}"></b><button data-plus="${i}" aria-label="Додати ${v} ${unit}">+</button></div>`).join('')}</div>
   <button id="dispatchLoad" class="gold">${round?'Відправити вантаж':'Звірити відомість'} ${glyph('arrow')}</button></div>`;
  watchAsset($('.frame'),img);
  const loading=round&&job.change<0?'minus':'plus';
  if(!examToken)document.querySelectorAll('[data-'+loading+']').forEach(b=>b.classList.add('startLoad'));
  const update=()=>{
   $('#sum').textContent=total()+' '+unit;
   packed.forEach((v,i)=>$('#piece'+i).textContent='× '+v);
   document.querySelectorAll('[data-minus]').forEach(b=>b.disabled=!packed[+b.dataset.minus]);
   remember({job,packed,round})
  };
  for(const dir of ['plus','minus'])document.querySelectorAll('[data-'+dir+']').forEach(b=>b.onclick=()=>{
   const i=+b.dataset[dir],inc=dir==='plus'?1:-1;
   if(inc>0&&total()+amounts[i]>80)return msg('Місця більше немає. Звір вантаж із заявкою.');
   if(inc<0&&!packed[i])return;
   document.querySelectorAll('[data-'+loading+']').forEach(b=>b.classList.remove('startLoad'));
   packed[i]+=inc;tickSound('beat');update();
   if($('#msg').className==='bad')msg('Відомість змінено. Звір кількість із поточною заявкою.')
  });
  $('#dispatchLoad').onclick=()=>{
   const diff=total()-goal();
   if(diff)return msg((diff>0?'У вантажі надлишок.':'Вантажу не вистачає.')+' Помнож кількість на норму заявки й відніми залишок на пункті.',true);
   tickSound();logAction((round?'Зміна заявки':'Початкова заявка')+' · '+count+' × '+each+' − '+job.have+' = '+total()+' '+unit);
   if(!round){round=1;draw();return}
   metric('Відвантажено · '+total()+' '+unit);
   end('Вантаж прийнято. З урахуванням залишку на пункті є '+(total()+job.have)+' '+unit+' за оновленою заявкою. Кількості у вправі умовні.')
  };update()
 }
 draw()
}


function meter(){
 const readings=recall.readings||mix([11,18,22,36,45,53,62,71]).slice(0,3),log=recall.readingsLog||[];
 const name=()=>['А','Б','В'][log.length];
 const fmt=v=>(v/100).toFixed(2).replace('.',',');
 let timer,stable=false;
 stop=()=>clearTimeout(timer);
 root.classList.add('instrument');
 $('#goal').textContent='Три контрольні точки. Прилад пройшов самотестування. Отримай стабільні покази й заповни журнал.';
 function show(){
  clearTimeout(timer);stable=false;remember({readings,readingsLog:log});dots(log.length,3);
  msg('Запусти вимірювання у точці '+name()+'. Час стабілізації у грі скорочено.');
  $('#board').innerHTML=`<div class="reader">
   <div class="probe"><div class="speaker"></div><div class="lcd"><div>ТОЧКА ${name()} <span id="signal">ГОТОВО</span></div><b id="value">–,––</b> мкЗв/год</div>
   <button id="readDose">${glyph('target')} Виміряти</button></div>
   <div class="journal">${['А','Б','В'].map((n,i)=>`<span>${n} <b>${log[i]?fmt(log[i]):'—'}</b></span>`).join('')}</div>
   <form id="doseForm"><input autocomplete="off" inputmode="decimal" maxlength="5" placeholder="0,00" aria-label="Показ приладу"><button class="gold">Записати</button></form></div>`;
  const v=readings[log.length];
  focusPart('#readDose');
  $('#readDose').onclick=()=>{
   focusPart('#readDose',false);
   $('#readDose').disabled=true;$('#signal').textContent='ВИМІРЮВАННЯ';
   tickSound('beat');msg('Дочекайся сигналу «Стабільно». Проміжний показ може змінитися.');
   const seq=[v+3,v-2,v+1,v];let i=0;
   function read(){
    $('#value').textContent=fmt(seq[i++]);
    if(i<seq.length){timer=setTimeout(read,480);return}
    stable=true;formGuide('#doseForm',t=>t.length>=4);tickSound();$('#signal').textContent='СТАБІЛЬНО';
    msg('Внеси показ у мкЗв/год з точністю до сотих.')
   }
   read()
  };
  $('#doseForm').onsubmit=e=>{
   e.preventDefault();
   if(!stable)return msg('Запис передчасний. Потрібен стабільний показ.',true);
   const answer=$('#doseForm input').value.trim().replace('.',',');
   if(answer!==fmt(v))return msg('Звір цифри та два знаки після коми. Не змінюй одиниці.',true);
   logAction('Точка '+name()+' · '+fmt(v)+' мкЗв/год');log.push(v);tickSound();
   if(log.length<3)return show();
   log.forEach((v,i)=>metric('АБВ'[i]+' · '+fmt(v)+' мкЗв/год'));
   end('Журнал заповнено. Покази умовні й не визначають безпечності території. У реальній події виконуй вказівки служб реагування.')
  }
 }
 show()
}

