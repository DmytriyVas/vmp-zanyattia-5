'use strict';
// МОЗ № 441 від 09.03.2022, порядки 5 і 6, п. 4.
const ContactPractice=(()=>{
 function report(drill,random=Math.random){
  const stroke=drill==='dispatch';
  const known=random()<.5;
  const onset=known?(stroke?['17:38','17:39']:['13:12','13:16'])[Math.floor(random()*2)]:null;
  const seen=stroke?'17:40':'13:20';
  const place=stroke?'Одеса, вул. Садова, 16 · зупинка біля аптеки':'Одеса, вул. Морська, 21 · поліклініка, вхід Б, 1 поверх';
  const signs=stroke?'Обличчя перекошене, мова нерозбірлива':'Пекучий біль у грудях, блідість і піт';
  const source=stroke?'Чоловік на зупинці':'Іван Петрович';
  const quote=stroke
   ?known?`«О ${onset} він раптом почав говорити нерозбірливо».`:'«Зазвичай він приходить о 17:00. А коли це почалося, я не бачив».'
   :known?`«Біль почався рівно о ${onset}, коли я чекав на прийом».`:'«Мій запис на 13:00. Не пам’ятаю, коли саме почало пекти».';
  const evidence=[['Місце',place],['Мій огляд',signs+'. Помічено о '+seen],[source,quote]];
  function verify(found,start,unknown){
   const same=(v,t)=>String(v).replace(/\D/g,'')===t.replace(':',''); // 17:40, 17-40, 17.40 і 1740 однакові
   if(!same(found,seen))return ['Час виявлення','Глянь у «Мій огляд»: там є час, коли ти це помітив{|ла}.',seen,'found'];
   if(!onset&&!unknown)return ['Час початку зі здогаду','Це лише здогад. Ніхто не бачив, коли почалося, так і познач.','Початок невідомий','onset'];
   if(onset&&(unknown||!same(start,onset)))return ['Час появи ознак','Перечитай, що каже '+(stroke?'чоловік на зупинці':'Іван Петрович')+'. Він назвав час, коли все почалося.',onset,'onset'];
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
 const cues=['Де ми зараз?','О котрій це помітили?',st.drill==='dispatch'?'Спитати чоловіка на зупинці':'Спитати, коли заболіло'];
 const fields=`<div class="ct-times"><label>Коли помітили<input id="ct-found" inputmode="numeric" maxlength="5" data-time placeholder="ГГ:ХХ" autocomplete="off"></label><label>Коли почалося<input id="ct-onset" inputmode="numeric" maxlength="5" data-time placeholder="ГГ:ХХ" autocomplete="off"></label></div><label class="ct-unknown"><input id="ct-unknown" type="checkbox">Ніхто не знає, коли почалося</label><button class="cta" id="ct-send">Розповісти бригаді</button>`;
 function draw(){
  const rows=model.evidence.map(([title,info],i)=>seen.has(i)?`<div class="ct-note"><small>${title}</small>${info}</div>`:`<button class="ct-response" data-ct="${i}">${cues[i]} <span>＋</span></button>`).join('');
  exerciseTop(st,'Що скажеш бригаді',`<div class="ct-root"><div class="ct-online">103 викликано. Збери три відповіді</div>${rows}${seen.size===3?fields:''}</div>`);
  if(seen.size<3){
   say('Бригада скоро буде. Що ти їм розкажеш?','point');
   document.querySelectorAll('[data-ct]').forEach(btn=>btn.onclick=()=>{if(alive){seen.add(+btn.dataset.ct);draw()}});
   return;
  }
  say('Впиши обидва часи. Якщо ніхто не знає, коли почалося, так і познач.','point');
  const found=el('found'),start=el('onset'),unknown=el('unknown');
  unknown.onchange=()=>{start.disabled=unknown.checked;if(unknown.checked)start.value=''};
  el('send').onclick=()=>{
   if(!alive||stepOkDone)return;
   const short=i=>i.value.replace(/\D/g,'').length<4,empty=short(found)?found:!unknown.checked&&short(start)?start:null;
   found.classList.remove('bad');start.classList.remove('bad');
   if(empty){empty.focus();say('Впиши чотири цифри: години й хвилини. Якщо початок невідомий, постав позначку.','point');return}
   const issue=model.verify(found.value,start.value,unknown.checked);
   if(issue){drillError(st,...issue.slice(0,3));el(issue[3]).classList.add('bad');return}
   exerciseTop(st,'Бригада все знає',`<div class="ct-root"><div class="ct-line">${model.place}. ${model.signs}. Виявлено о ${model.seen}. ${model.onset?'Початок о '+model.onset+' ('+(st.drill==='dispatch'?'бачив чоловік на зупинці':'зі слів Івана Петровича')+').':'Точний час початку невідомий.'}</div></div>`);
   done('Коротко і зрозуміло. Їм цього досить.','Час, коли ти це {помітив|помітила}, і час, коли все почалося, можуть бути різні. Бригаді потрібні обидва. Чого не знаєш, не вигадуй. Якщо стане гірше, знову дзвони 103.');
  };
 }
 draw();
}
