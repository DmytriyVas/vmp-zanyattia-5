'use strict';
// МОЗ № 441 від 09.03.2022, порядки 5 і 6, п. 4.
const ContactPractice=(()=>{
 function report(drill,random=Math.random){
  const stroke=drill==='dispatch';
  const known=random()<.5;
  const onset=known?(stroke?['17:38','17:39']:['13:12','13:16'])[Math.floor(random()*2)]:null;
  const seen=stroke?'17:40':'13:20';
  const place=stroke?'Одеса, вул. Садова, 16 · зупинка біля аптеки':'Одеса, вул. Морська, 21 · поліклініка, вхід Б, І поверх';
  const signs=stroke?'Асиметрія обличчя, порушення мовлення':'Пекучий біль у грудях, блідість і піт';
  const source=stroke?'Свідок':'Іван Петрович';
  const quote=stroke
   ?known?`Свідок бачив, як о ${onset} раптом змінилася мова.`:'Зазвичай він гуляє о 17:00. Сьогодні початку симптомів ніхто не бачив.'
   :known?`«Біль почався рівно о ${onset}, коли я чекав на прийом».`:'«Мій запис на 13:00. Не пам’ятаю, коли саме почало пекти».';
  const evidence=[['Місце',place],['Мій огляд',seen+' · '+signs],[source,quote]];
  function verify(found,start,unknown){
   const same=(v,t)=>v.trim()===t||v.trim()===t.replace(':','');
   if(!same(found,seen))return ['Час виявлення','Звір час свого огляду. Саме тоді ти помічаєш ознаки.',seen];
   if(!onset&&!unknown)return ['Час початку зі здогаду','Розклад не підтверджує початок симптомів. Познач його як невідомий.','Початок невідомий'];
   if(onset&&(unknown||!same(start,onset)))return ['Час появи ознак',source+' повідомляє, коли почалися симптоми. Передай цей час окремо від свого огляду.',onset];
   return null;
  }
  return {evidence,verify,onset,seen,place,source,signs};
 }
 return {report};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ContactPractice;

function contact(st){
 let alive=true;
 cleanup=()=>{alive=false};
 const el=id=>document.getElementById('ct-'+id);
 const done=(coach,summary)=>{
  stepOkDone=true;
  say(coach,'ok');nextButton(summary);
 };
 const model=ContactPractice.report(st.drill);
 const seen=new Set();
 const cues=['Підтвердити адресу','Звірити час огляду',st.drill==='dispatch'?'Звернутися до свідка':'Уточнити початок болю'];
 const fields=`<div class="ct-times"><label>Виявлення<input id="ct-found" inputmode="numeric" maxlength="5" placeholder="ГГХХ" autocomplete="off"></label><label>Початок<input id="ct-onset" inputmode="numeric" maxlength="5" placeholder="ГГХХ" autocomplete="off"></label></div><label class="ct-unknown"><input id="ct-unknown" type="checkbox">Час початку невідомий</label><button class="cta" id="ct-send">Передати бригаді · симуляція</button>`;
 function draw(){
  const rows=model.evidence.map(([title,info],i)=>seen.has(i)?`<div class="ct-note"><small>${title}</small>${info}</div>`:`<button class="ct-response" data-ct="${i}">${cues[i]} <span>＋</span></button>`).join('');
  exerciseTop(st,'Звіт для бригади',`<div class="ct-root"><div class="ct-online">103 викликано · навчальна адреса</div>${rows}${seen.size===3?fields:''}</div>`);
  if(seen.size<3){
   say('Виклик уже прийнято. Перевір місце, час і свідчення. Збирай дані без затримки допомоги.','point');
   document.querySelectorAll('[data-ct]').forEach(btn=>btn.onclick=()=>{if(alive){seen.add(+btn.dataset.ct);draw()}});
   return;
  }
  say('Введи чотири цифри для кожного часу. Якщо початок невідомий, зроби позначку.','point');
  const found=el('found'),start=el('onset'),unknown=el('unknown');
  unknown.onchange=()=>{start.disabled=unknown.checked;if(unknown.checked)start.value=''};
  el('send').onclick=()=>{
   if(!alive||stepOkDone)return;
   const empty=!found.value.trim()?found:!start.value.trim()&&!unknown.checked?start:null;
   if(empty){empty.focus();say('Вкажи час або познач невідомий початок.','point');return}
   const issue=model.verify(found.value,start.value,unknown.checked);
   if(issue){drillError(st,...issue);return}
   exerciseTop(st,'Звіт передано в симуляції',`<div class="ct-root"><div class="ct-line">${model.place}. ${model.signs}. Виявлено о ${model.seen}. ${model.onset?'Початок о '+model.onset+' ('+model.source+').':'Точний час початку невідомий.'}</div></div>`);
   done('Бригада отримала перевірені дані. Усі дії залишилися в межах гри.','Час виявлення та початок ознак можуть різнитися. Передай достовірні обставини, дотримуйся вказівок диспетчера, продовжуй нагляд. При погіршенні знову виклич 103.');
  };
 }
 draw();
}
