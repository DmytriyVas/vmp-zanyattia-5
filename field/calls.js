'use strict';
// State machine for an unannounced incident. Transitions are driven by observations,
// not by elapsed real time or by the player's device performance.
const incidents={
 stable:'Людина на тротуарі',arrest:'Біля вокзалу',change:'Зміна стану',shelter:'Поранений в укритті',returning:'Повторна кровотеча'
};
const callTitle=k=>incidents[k]||'Виклик';
function mapPhoto(i){
 if(i>=36&&i<=39)return 'basecamp';
 if(i>=28&&i<=31)return 'team';
 if(i>=32&&i<=35)return 'gear';
 if(i<0)return 'm'+(-i);
 if(i>=20&&i<=23)return 'response';
 if(i>=24&&i<=27)return 'incident';
 return i===0?'limb':i>=10?'rescue':'study'
}
function buildCase(kind){
 const military=['shelter','returning'].includes(kind),change=kind==='change',stable=kind==='stable'||change;
 const flow=[];
 const step=(photo,goal,tool,zone,ms,help,log,state,extra={})=>flow.push({photo,goal,tool,zone,ms,help,log,state,...extra});
 if(military){
  step(10,'Ти за укриттям. Чути обстріл. Поранений при свідомості, кличе на допомогу. Виходити небезпечно.','radio',[17,76,25],750,'Утримуй «Зв’язок» на рації внизу ліворуч. Запроси підтримку й доручи пораненому самодопомогу.','Зв’язок із групою. Самодопомога до виходу з небезпеки.','Пряма загроза',{tools:['contact','look','radio','pressure'],why:'Ти залишаєш укриття під прямою загрозою. Спершу встанови зв’язок із безпечного місця.'});
  step(11,'Поранений притискає рану. Група просить передати його місцеперебування. Залишайся за укриттям.','mark',[88,21,12],0,'Познач пораненого у верхньому правому куті. Залишайся в укритті.','Місце передано. Група оцінила безпеку переміщення.','Пряма загроза',{tools:['radio','mark','look','contact'],why:'Пауза в обстрілі не гарантує безпеки. Передай групі точку на місцевості.'});
  step(24,'Група доставила пораненого в укриття та викликала допомогу. На руці швидко збільшується пляма крові. Рукавички на руках.','pressure',[42,71,13],1300,'Притисни джерело кровотечі на плечі. Турнікет уже напоготові.','Виявлено масивну кровотечу з плеча.','Кровотеча',{tools:['breath','pressure','contact','cat'],alt:'cat',critical:true,why:'За наявності масивної кровотечі в першу чергу контролюй її. Інші кроки зараз затримують допомогу.'});
  step(24,'Попри прямий тиск, кров продовжує витікати. Напарник підтримує тиск. Рану видно.','cat',[38,70,18],0,'Застосуй турнікет на травмованій руці. У крупному плані обери точне місце.','Турнікет зафіксовано, ефективність перевірено.','Кровотеча',{tools:['cat','pressure','look','heat'],critical:true,skill:1,why:'Тиск не зупинив кровотечу. Потрібен турнікет на травмовану кінцівку.'});
  step(25,'Кровотеча під контролем. Поранений відкриває очі.','contact',[14,46,14],550,'Звернись до пораненого. Торкнися обличчя на фото для перевірки відповіді.','А · Поранений відповідає розбірливо. Дихальні шляхи прохідні.','Під контролем',{tools:['breath','contact','pulse','heat'],why:'Пересвідчись, що поранений реагує на голос. Зрозуміла відповідь допомагає оцінити прохідність дихальних шляхів.'});
  step(25,'«Я чую вас. Рука болить». Голос чіткий, дихальні шляхи прохідні.','breath',[42,49,17],1300,'Оціни дихання та оглянь грудну клітку на поранення. Утримуй палець на грудях.','R · Грудну клітку оглянуто. Ознак поранення немає.','При свідомості',{tools:['turn','pulse','breath','heat'],why:'Переконайся, що грудна клітка рухається і немає ознак її поранення.'});
  step(25,'Грудна клітка рухається симетрично, ран грудей немає. Повторний огляд не виявив інших кровотеч.','pulse',[74,28,13],1100,'Перевір кровообіг на неушкодженій руці. Утримуй на зап’ястку біля годинника.','С · Перевірено кровообіг та інші можливі кровотечі.','Дихання є',{tools:['heat','pulse','cat','turn'],why:'Оціни загальний кровообіг. Пульс нижче ефективного турнікета для цього не підходить.'});
  step(25,'На здоровій руці пульс частий і слабкий. Голову оглянуто. Знизу вже є ізоляція, поранений тремтить.','heat',[58,48,23],850,'Укрий тулуб. Залиш обличчя та накладені турнікети доступними для огляду.','H · Перевірено голову. Організовано захист від холоду.','Ризик тепловтрати',{tools:['heat','pulse','turn','radio'],why:'Поранений втрачає тепло. Після контролю життєвих загроз захисти його від охолодження.'});
  step(25,'Ноші перенесли. Поглянь на руку перед передачею бригаді.','look',[43,71,15],900,'Утримуй «Огляд» на рані. Проконтролюй зупинку кровотечі після переміщення.',kind==='returning'?'Після переміщення виявлено й зупинено повторну кровотечу.':'Після переміщення повторно перевірено кровотечу.','Передача',{recheck:true,skill:kind==='returning'?1:null,tools:['pulse','cat','look','heat'],blanket:true,why:'Після переміщення перевір рану й фіксацію. Не послаблюй турнікет.'});
  step(25,'Свіжа кров не з’явилася. Бригада готова прийняти пораненого.','report',[50,48,72],750,'Передай групі механізм травми, поранення, стан, виконані дії та час кожного турнікета.','Передано відомості про стан, втручання і час.','Передача',{blanket:true,tools:['report','radio','cat','breath'],why:'Зараз передай результати повторного огляду та час накладання турнікетів.'});
  return flow
 }
 step(20,'Чоловік раптово знепритомнів. Свідок підтримав його й опустив на тротуар. Місце безпечне, ознак травми й масивної кровотечі немає.','contact',[24,48,18],650,'Звернися до людини. Обережно потряси за плечі. На екрані утримуй дотик на плечі.','Немає відповіді на голос та дотик.','Стан невідомий',{tools:['contact','breath','cpr','call'],why:'Ще невідомо, чи людина реагує. Перевір реакцію на звертання і дотик.'});
 step(22,'Не відповідає. Ти покликав конкретного свідка на допомогу. Травми шиї не підозрюєш.','air',[50,30,16],750,'Відкрий дихальні шляхи закиданням голови й підняттям підборіддя. Познач підборіддя.','Відкрито дихальні шляхи.','Не реагує',{tools:['call','air','breath','turn'],why:'Без відкриття дихальних шляхів оцінка дихання може бути хибною.'});
 step(22,'Дихальні шляхи відкриті. Поруч свідок із телефоном.','breath',[50,55,22],1800,'Дивись на рухи грудей, слухай та відчувай дихання до 10 секунд. Утримуй дотик на грудях.','Перевірено дихання до 10 секунд.','Не реагує',{tools:['cpr','turn','breath','call'],why:'Спочатку визнач, чи дихає людина нормально. Не витрачай час на пошук пульсу.'});
 if(stable){
  step(20,'Груди регулярно піднімаються. Чути рівні вдихи й видихи. На голос реакції немає.','turn',[67,41,19],0,'Переведи на бік за дальнє коліно. Помічник телефонує 103.','Виконано поворот на бік.','Рівне дихання',{tools:['cpr','call','turn','air'],skill:6,why:'Є нормальне дихання, ознак травми немає. Захисти дихальні шляхи. Компресії не показані.'});
  step(21,'Свідок повідомив 103 адресу й стан людини. Минуло три хвилини ігрового часу.','breath',[31,41,18],1300,'Повторно перевір дихання в боковому положенні. Утримуй дотик над грудною кліткою.','Повторно оцінено дихання.','На боці',{tools:['breath','report','turn','cpr'],why:'Стан може змінитися. Повторно перевір нормальність дихання.'});
  if(!change){
   step(21,'Дихання залишається нормальним. Бригада підійшла.','report',[40,47,70],700,'Передай бригаді дані про подію, втрату свідомості й повторні перевірки дихання.','Стан і спостереження передано бригаді.','Передача',{tools:['cpr','report','turn','air'],why:'Людина дихає нормально. Залиш її на боці під наглядом і передай бригаді.'});return flow
  }
  step(21,'Замість регулярних вдихів тепер лише рідкісні судомні хапки повітря. Помічник повторно зв’язується з 103 і просить принести АЗД.','back',[36,45,23],700,'Це не нормальне дихання. Негайно поверни людину на спину на тверду поверхню для СЛР.','Зміну дихання розпізнано. Постраждалого повернуто на спину.','Дихання змінилося',{tools:['breath','back','cpr','report'],critical:true,why:'Рідкі хапки повітря не є нормальним диханням. Для негайної СЛР поверни людину на спину.'})
 }else{
  step(22,'Грудна клітка майже нерухома. Зрідка людина судомно хапає повітря.','call',[50,48,80],500,'Доручи свідку викликати 103 і організувати доставку АЗД. Негайно починай компресії.','Доручено виклик 103 і доставку АЗД.','Не реагує',{tools:['turn','call','cpr','report'],critical:true,why:'Хапки повітря — ненормальне дихання. Потрібні екстрений виклик, АЗД і СЛР.'})
 }
 step(22,'Свідок викликає 103, інша людина несе АЗД. Нормального дихання немає, людина на спині. Захисної маски для вдихів немає.','cpr',[50,60,16],0,'Почни компресії на нижній половині грудини. Далі працюй на тренувальному манекені.','Розпочато СЛР. Продовження на тренувальному манекені.','Немає нормального дихання',{tools:['turn','breath','cpr','air'],critical:true,skill:4,why:'Зволікання з початком СЛР небезпечне. Негайно почни натискання в центрі грудної клітки.'});
 return flow
}
const toolsOfCare={contact:['hand','Реакція'],radio:['signal','Зв’язок'],look:['search','Огляд'],pressure:['hand','Тиск'],mark:['pin','Позначка'],call:['call','103 · АЗД'],air:['airway','Відкрити ДШ'],breath:['breath','Дихання'],pulse:['heart','Пульс'],cpr:['heart','СЛР'],turn:['turn','На бік'],back:['turn','На спину'],heat:['heat','Ковдра'],report:['report','Передати'],cat:['bag','Турнікет']};
function incident(){
 let kind=recall.caseId;
 if(!kind){
  const pool=inCall?Object.keys(incidents).filter(k=>k!==data('lastScenario','')):key===8?['shelter','returning']:['arrest','stable','change'];
  kind=pool[Math.floor(Math.random()*pool.length)];
  if(!inCall&&!examToken)kind=key===8?(data('missions8',0)%2?'returning':'shelter'):['stable','arrest','change'][data('missionsC',0)%3];
  remember({caseId:kind,stage:0})
 }
 if(inCall)put('challenge',kind);
 const parts=buildCase(kind),mil=['shelter','returning'].includes(kind);
 let i=recall.stage||0,disposed=false,tool='',held,raf,preview=false,ghost;
 const stageName=mil?'Поранений в укритті':'Людина на тротуарі';
 function cancel(){cancelAnimationFrame(raf);held=null;ghost?.remove();ghost=null;const ring=$('#contactRing');if(ring)ring.style.display='none'}
 function leave(){disposed=true;cancel()}
 function continueTo(index,done=''){
  cancel();if(disposed)return;
  if(done)logAction(done);
  i=index;remember({stage:i,nested:false,subStep:0,cat:null,tempoResult:null});
  if(i>=parts.length){
   if(!inCall&&!examToken){const n=mil?'missions8':'missionsC';put(n,data(n,0)+1)}
   end(mil?'Бригада отримала пораненого та час накладання турнікета. Продовжуй контроль після кожного переміщення.':
      kind==='stable'?'Дихання залишилося нормальним. До прибуття бригади підтримуй прохідність дихальних шляхів і повторно перевіряй дихання кожні 3–5 хвилин та при зміні стану.':'СЛР відновлено після команди АЗД. У реальній ситуації продовжуй за командами приладу й диспетчера до появи ознак життя, прибуття допомоги, небезпеки чи виснаження.');return
  }
  tickSound();render()
 }
 function skill(k){
  cancel();
  if(parts[i].recheck&&!recall.nested&&recall.transferCAT){
   logAction('На ношах знову видно свіжу кров. Потрібна повторна зупинка.');
   remember({cat:recall.transferCAT,nested:true})
  }else remember({nested:true});
  const label=k===1?'Контроль кровотечі':k===6?'Поворот на бік':'СЛР і АЗД';
  shell(label,examToken?'Контрольна зміна':mil?'Укриття':'Тротуар',examToken?'#check':inCall?'#':'#'+id);
  fieldMission(k,()=>{stop();wasNested=false;continueTo(i+1,parts[i].log)},kind)
 }
 function render(){
  if(disposed)return;
  const part=parts[i];
  if(!part)return continueTo(i);
  if(recall.nested&&part.skill)return skill(part.skill);
  shell(stageName,examToken?'Контрольна зміна':inCall?'Виклик':id===441?'Домедична · № 441':'Заняття '+num(id),examToken?'#check':inCall?'#':'#'+id);
  stop=leave;tool='';preview=false;
  root.classList.add('field','mission');dots(i,parts.length);
  $('#goal').textContent=part.goal;
  const frame=part.photo;
  const btn=k=>`<button type="button" class="gear" data-gear="${k}" aria-pressed="false">${glyph(toolsOfCare[k][0])}<span>${toolsOfCare[k][1]}</span></button>`;
  const options=part.tools;
  $('#board').innerHTML=`<div class="frame" role="group" aria-label="Інтерактивна сцена" style="${frameStyle(frame)}">
   ${frame===25&&recall.catTimes?.length===2?'<i class="backupBand"></i>':''}
   ${frame===25&&recall.catTimes?.length?'<div class="timeCard">'+recall.catTimes.map((t,j)=>'Т'+(j+1)+' · '+clean(t)).join('　')+'</div>':''}
   ${part.tool==='pressure'?'<i class="flow wound"></i>':''}${part.blanket?'<div class="thermal"></div>':''}
   <div class="sceneReadout ${part.critical?'urgent':''}"><i></i>${part.state}</div>
   <div id="callClue"></div><div id="contactRing"></div></div>
   <div class="console"><div class="equipment">${options.map(btn).join('')}</div>
   ${examToken?'':'<button id="helpCall" class="guide">Підказка інструктора</button>'}</div>`;
  const view=$('.frame'),ring=$('#contactRing');
  watchAsset(view,frame);
  const neutral='Обери дію внизу й застосуй на зображенні.';
  msg(neutral);
  const advice=()=>part.ms?'Утримуй на сцені, поки замкнеться кільце.':'Торкнися потрібної ділянки на сцені.';
  const choose=v=>{
   tool=v;document.querySelectorAll('.gear').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.gear===v)));
   if(!preview||tool!==part.tool)msg(toolsOfCare[v][1]+' · '+advice());
  };
  const here=(e)=>{const b=view.getBoundingClientRect();return [(e.clientX-b.left)*100/b.width,(e.clientY-b.top)*100/b.height]};
  const inside=(p,z)=>Math.hypot(p[0]-z[0],p[1]-z[1])<=z[2];
  const fail=t=>{msg(t,true);view.classList.remove('miss');void view.offsetWidth;view.classList.add('miss')};
  function accept(p){
   if(disposed||!tool)return;
   if(part.tool==='pressure'&&tool==='cat'){
    if(!inside(p,[40,70,18]))return fail('Кровотеча з руки. Турнікет накладають на ушкоджену кінцівку вище рани.');
    logAction('Застосовано турнікет одразу при масивній кровотечі в укритті.');i++;remember({stage:i});return skill(1)
   }
   if(tool==='call'&&part.tool!=='call'){
    if(!recall.called){logAction('Свідку доручено ранній виклик 103.');remember({called:true})}
    msg('Свідок телефонує 103 і просить принести АЗД. Продовжуй оцінку стану та допомогу без затримки.');return
   }
   if(part.tool==='call'&&tool==='cpr'&&inside(p,[50,60,18])){
    logAction('Одночасно з початком СЛР свідку доручено 103 та АЗД.');i++;remember({stage:i});return skill(4)
   }
   if(tool!==part.tool){
    if(tool==='cpr'&&['turn','report'].includes(part.tool))return fail('Людина дихає нормально. Компресії зараз можуть травмувати її. Підтримуй прохідність дихальних шляхів.');
    if(tool==='cpr'&&part.tool==='back')return fail('На боці не вдасться виконати якісні компресії. Негайно поверни на спину.');
    return fail(part.why)
   }
   if(!inside(p,part.zone))return fail('Дія обрана правильно, але ділянка інша. '+(examToken?'Спробуй ще раз.':part.help));
   if(part.skill)return skill(part.skill);
   if(i===2&&kind==='arrest'&&recall.called){logAction(part.log);return continueTo(4,'Свідок викликає 103 і організовує доставку АЗД.')}
   continueTo(i+1,part.log)
  }
  function begin(e){
   if(!e.isPrimary||disposed||view.hasAttribute('aria-busy'))return;
   if(!tool){msg(neutral);return}
   view.setPointerCapture(e.pointerId);
   const p=here(e);held={p,t:performance.now(),id:e.pointerId};
   ring.style.cssText='display:block;left:'+p[0]+'%;top:'+p[1]+'%';
   function advance(){
    if(!held)return;
    const f=Math.min(1,(performance.now()-held.t)/Math.max(1,part.ms));ring.style.setProperty('--r',f*360+'deg');
    if(f<1)raf=requestAnimationFrame(advance);
    else if(part.ms)navigator.vibrate?.(18)
   }
   advance()
  }
  view.onpointerdown=begin;
  view.onpointermove=e=>{if(!held||e.pointerId!==held.id)return;
   const p=here(e);if(Math.hypot(p[0]-held.p[0],p[1]-held.p[1])>13){cancel();msg('Дотик змістився. '+advice())}};
  view.onpointercancel=cancel;
  view.onpointerup=e=>{
   if(!held||held.id!==e.pointerId||disposed)return;
   const {p,t}=held;cancel();
   if(performance.now()-t+55<part.ms){msg(advice());return}
   accept(p)
  };
  document.querySelectorAll('.gear').forEach(el=>{
   el.onclick=()=>choose(el.dataset.gear);
  });
  if(!examToken)$('#helpCall').onclick=()=>{
   if(!preview){coach();preview=true}
   const [x,y]=part.zone;
   choose(part.tool);msg(part.help+' '+advice());
   $('#callClue').innerHTML=`<i class="pin tip" style="left:${x}%;top:${y}%">◎</i>`;
   $('#helpCall').textContent='Підказку використано'
  }
 }
 render()
}

