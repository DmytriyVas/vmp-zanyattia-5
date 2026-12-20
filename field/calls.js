'use strict';
// State machine for an unannounced incident. Transitions are driven by observations,
// not by elapsed real time or by the player's device performance.

function strokeCase(step){
 const arm=recall.arm??(Math.random()<.5),onset=recall.onset||num(8+Math.floor(Math.random()*10))+':'+num(Math.floor(Math.random()*56));
 remember({arm,onset});
 const sign=arm?'Одна рука раптово ослабла й опускається.':'Усмішка раптом стала асиметричною, мовлення нечітке.';
 step(arm?45:44,'У квартирі безпечно. '+sign+' Жінка при свідомості. Ти пояснюєш їй, що допоможеш.','notify',[50,50,72],550,'Заспокой жінку й негайно виклич 103. Утримуй дію на сцені.','Помічено раптову зміну стану. Викликано 103.','Раптова зміна',{tools:['water','notify','cpr','turn'],critical:true,why:'Навіть однієї раптової ознаки достатньо для підозри на інсульт. Негайно виклич екстрену допомогу.'});
 step(46,'103 на зв’язку. Жінці зручно зі злегка піднятою головою. Вона просить пити.','remove',[87,81,14],0,'Відсунь склянку за правий край стола. Їжу та пиття не давай.','Підтримано зручне положення. Воду не давали.','Очікування ЕМД',{swipe:[100,82,18],tools:['water','remove','cpr','turn'],why:'При підозрі на інсульт не давай людині їжу або воду. Відсунь склянку від неї.'});
 step(46,'Рідні бачили перші зміни о '+onset+'. Занеси час появи ознак для передачі бригаді.','time',[50,50,80],0,'Занеси в картку час, коли рідні помітили перші ознаки.','Час появи ознак · '+onset+'.','Час появи ознак',{entry:onset,tools:[]});
 step(46,'Жінка залишається при свідомості. Виконуй вказівки диспетчера та стеж за її станом.','breath',[46,52,21],1150,'Контролюй дихання. Утримуй дотик на грудній клітці.','Дихання збережене. Нагляд триває.','Спостереження',{tools:['cpr','breath','water','turn'],why:'Людина у свідомості. Стеж за диханням і змінами стану до приїзду бригади.'});
 step(47,'Ознаки минули. Бригада прибула, але жінка вже не бачить потреби в огляді.','report',[79,35,24],750,'Передай бригаді ознаки та час початку. Поясни жінці потребу в огляді й госпіталізації.','Бригаді передано час і раптові ознаки, які вже минули.','Передача',{tools:['water','cancel','report','cpr'],why:'Зникнення ознак не скасовує потреби в екстреній допомозі. Передай бригаді відомості про епізод.'})
}


const cafeNames={cough:'Ефективний кашель',backblow:'Поштовхи по спині',thrust:'Абдомінальні поштовхи',collapse:'Втрата свідомості'};
function cafeCase(kind,step){
 const choices=['coach','strike','abdomen','notify'];
 const who='Ти в кафе. Місце безпечне. Дорослий чоловік вдавився їжею.';
 const at=[50,26,25];
 const review=()=>{
  step(43,'Стороннє тіло вийшло. Людина заговорила, дихає вільно.','look',[51,44,29],740,'Оглянь людину повторно. Утримуй «Огляд» на верхній частині тулуба.','Дихання відновилося, поштовхи припинено.','Дихання є',{tools:['strike','abdomen','look','coach'],why:'Перешкоду усунуто. Подальші поштовхи можуть травмувати. Переоціни стан.'});
  step(43,'Дихання рівне, чоловік відповідає. Потрібен медичний огляд.','notify',[50,50,76],650,'Повідом 103 про подію та проведені дії. Дотримуйся вказівок диспетчера.','Інформацію передано диспетчеру 103.','Спостереження',{tools:['notify','strike','turn','cpr'],why:'Виклич ЕМД або онови інформацію для диспетчера. Стеж за людиною до передачі бригаді.'})
 };
 if(kind==='cough'||kind==='thrust'){
  step(40,who+' Каже «вдавився», голосно кашляє і може вдихнути.','coach',at,500,'Звернись до людини, заохоть продовжувати кашляти і стеж за змінами.','Ефективний кашель підтримано.','При свідомості',{tools:choices,why:'Людина може говорити й сильно кашляє. Не заважай ефективному кашлю та спостерігай.'});
  if(kind==='cough')return review()
 }
 step(42,(kind==='thrust'?'Кашель змовк.':who)+' Не може ані говорити, ані вдихнути. Свідок уже викликає 103.','talk',at,420,'Спокійно поясни, що допоможеш. Торкнися ділянки обличчя на екрані.','Пояснено подальші дії, свідку доручено 103.','Дихання заблоковано',{critical:true,tools:['coach','talk','turn','cpr'],why:'Чоловік при свідомості, ефективного кашлю немає. Поясни свої дії та одразу починай допомогу.'});
 const strikes=kind==='backblow'?3:5;
 for(let i=0;i<strikes;i++)step(41,i?'Після поштовху чоловік досі не може дихати. Підтримуй його нахиленим уперед.':'Чоловік нахилився вперед. Однією рукою підтримуй його за грудну клітку.','strike',[44,47,14],0,'Основою долоні виконай ковзний поштовх між лопатками. Проведи від середини спини вгору.','Поштовх по спині № '+(i+1)+' · повторна оцінка.','По спині · '+i+' / 5',{swipe:[53,30,14],critical:true,tools:['coach','strike','abdomen','cpr'],why:'При повній обструкції у притомного дорослого почни з ковзних поштовхів по спині. Перевіряй ефект після кожного.'});
 if(kind==='backblow')return review();
 for(let i=0;i<2;i++)step(42,i?'Перешкода залишається. Чоловік ще при свідомості.':'П’ять поштовхів по спині не допомогли. Стань позаду й охопи тулуб. На екрані людина показана спереду.','abdomen',[51,56,10],0,'Кулак над пупком, нижче грудини. Обхопи його іншою рукою. Рух до себе й угору. На екрані проведи вгору від живота.','Абдомінальний поштовх № '+(i+1)+' · повторна оцінка.','На живіт · '+i+' / 5',{critical:true,swipe:[51,37,12],tools:['coach','strike','abdomen','cpr'],why:'Після п’яти неефективних поштовхів по спині переходь до абдомінальних. До п’яти, з перевіркою після кожного.'});
 if(kind!=='collapse')return review();
 step(42,'Чоловік знепритомнів. Підтримай його під час падіння.','lower',[50,35,18],0,'Обережно опусти чоловіка на спину на тверду поверхню. Проведи зверху вниз.','Постраждалого покладено горизонтально.','Втрата свідомості',{critical:true,swipe:[50,84,20],tools:['abdomen','strike','lower','coach'],why:'При втраті свідомості припини поштовхи. Підтримай людину й обережно опусти на тверду поверхню.'});
 step(3,'Людина без свідомості, нормального дихання немає. 103 викликано, напарник несе АЗД. Захисної маски немає. Продовж на манекені.','cpr',[51,69,15],0,'Негайно розпочни СЛР. Не шукай стороннє тіло пальцями наосліп.','Після втрати свідомості розпочато СЛР. Використано АЗД.','СЛР',{critical:true,skill:4,tools:['coach','strike','abdomen','cpr'],why:'Негайно розпочни натискання на грудну клітку.'})
}


const incidents={
 ...cafeNames,stroke:'Раптова зміна вдома',
 stable:'Людина на тротуарі',arrest:'Біля вокзалу',change:'Зміна стану',shelter:'Поранений в укритті',returning:'Повторна кровотеча'
};
const callTitle=k=>incidents[k]||'Виклик';
function mapPhoto(i){
 if(i>=44&&i<=47)return 'flat';
 if(i>=36&&i<=39)return 'basecamp';
 if(i>=40&&i<=43)return 'cafe';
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
 if(kind==='stroke'){strokeCase(step);return flow}
 if(cafeNames[kind]){cafeCase(kind,step);return flow}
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
const toolsOfCare={water:['drop','Дати воду'],remove:['arrow','Відсунути'],cancel:['close','Скасувати'],
 coach:['airway','Кашель'],talk:['report','Пояснити'],strike:['hand','Спина'],abdomen:['target','Живіт'],lower:['turn','Опустити'],notify:['call','103'],
 contact:['hand','Реакція'],radio:['signal','Зв’язок'],look:['search','Огляд'],pressure:['hand','Тиск'],mark:['pin','Позначка'],call:['call','103 · АЗД'],air:['airway','Відкрити ДШ'],breath:['breath','Дихання'],pulse:['heart','Пульс'],cpr:['heart','СЛР'],turn:['turn','На бік'],back:['turn','На спину'],heat:['heat','Ковдра'],report:['report','Передати'],cat:['bag','Турнікет']};
function incident(){
 let kind=recall.caseId;
 if(!kind){
  const pool=inCall?Object.keys(incidents).filter(k=>k!==data('lastScenario','')):key===8?['shelter','returning']:['arrest','stable','change'];
  kind=pool[Math.floor(Math.random()*pool.length)];
  if(!inCall&&!examToken)kind=key==='stroke'?'stroke':key===5?['thrust','cough','backblow','collapse'][data('missions5',0)%4]:key===8?(data('missions8',0)%2?'returning':'shelter'):['stable','arrest','change'][data('missionsC',0)%3];
  if(inCall&&key!=='live')kind=key.slice(5);
  remember({caseId:kind,stage:0})
 }
 if(inCall&&key==='live')put('challenge',kind);
 const parts=buildCase(kind),mil=['shelter','returning'].includes(kind);
 let i=recall.stage||0,disposed=false,tool='',held,raf,preview=false,ghost;
 const cafe=!!cafeNames[kind];
 const stageName=kind==='stroke'?'Виклик додому':cafe?'Подія в кафе':mil?'Поранений в укритті':'Людина на тротуарі';
 function cancel(){const path=$('#swipePath');if(path)path.style.width='0';cancelAnimationFrame(raf);held=null;ghost?.remove();ghost=null;const ring=$('#contactRing');if(ring)ring.style.display='none'}
 function leave(){disposed=true;cancel()}
 function continueTo(index,done=''){
  cancel();if(disposed)return;
  if(done)logAction(done);
  i=index;remember({stage:i,nested:false,subStep:0,cat:null,tempoResult:null});
  if(i>=parts.length){
   if(!repeating&&!inCall&&!examToken&&kind!=='stroke'){const n=cafe?'missions5':mil?'missions8':'missionsC';put(n,data(n,0)+1)}
   if(kind==='stroke'){
    metric('Перші ознаки · '+recall.onset);
    return end('Бригада отримала інформацію про епізод. При раптових ознаках інсульту потрібна екстрена допомога, навіть якщо стан швидко покращився. До огляду не давай їсти й пити.')
   }
   if(cafe&&kind!=='collapse'){
    metric(cafeNames[kind]);
    end('Після відновлення дихання оглянь людину та виклич ЕМД. Якщо обструкція зберігається, у притомного дорослого чергуй до п’яти поштовхів по спині та до п’яти абдомінальних, перевіряючи ефект кожного. При втраті свідомості поклади на тверду поверхню, забезпеч виклик 103 і почни СЛР.');return
   }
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
  shell(label,examToken?'Контрольна зміна':cafe?'Кафе':mil?'Укриття':'Тротуар',examToken?'#check':inCall?(key==='live'?'#':'#calls'):'#'+id);
  fieldMission(k,()=>{stop();wasNested=false;continueTo(i+1,parts[i].log)},kind)
 }
 function render(){
  if(disposed)return;
  const part=parts[i];
  if(!part)return continueTo(i);
  if(recall.nested&&part.skill)return skill(part.skill);
  shell(stageName,examToken?'Контрольна зміна':inCall?'Виклик':id===441?'Домедична · № 441':'Заняття '+num(id),examToken?'#check':inCall?(key==='live'?'#':'#calls'):'#'+id);
  stop=leave;tool='';preview=false;
  root.classList.add('field','mission');dots(i,parts.length);
  $('#goal').textContent=part.goal;
  const frame=part.photo;
  const btn=k=>`<button type="button" class="gear" data-gear="${k}" aria-pressed="false">${glyph(toolsOfCare[k][0])}<span>${toolsOfCare[k][1]}</span></button>`;
  const options=part.tools;
  $('#board').innerHTML=`<div class="frame" role="group" aria-label="Інтерактивна сцена" style="${frameStyle(frame)}">
   ${frame===46&&part.tool!=='remove'?'<i class="tablePatch">'+glyph('call')+'103<br>На зв’язку</i>':''}
   ${frame===25&&recall.catTimes?.length===2?'<i class="backupBand"></i>':''}
   ${frame===25&&recall.catTimes?.length?'<div class="timeCard">'+recall.catTimes.map((t,j)=>'Т'+(j+1)+' · '+clean(t)).join('　')+'</div>':''}
   ${part.tool==='pressure'?'<i class="flow wound"></i>':''}${part.blanket?'<div class="thermal"></div>':''}
   <div class="sceneReadout ${part.critical?'urgent':''}"><i></i>${part.state}</div>
   <div id="callClue"></div><i id="swipePath"></i><div id="contactRing"></div></div>
   <div class="console"><div class="equipment">${options.map(btn).join('')}</div>
   ${examToken?'':'<button id="helpCall" class="guide">Підказка інструктора</button>'}</div>`;
  const view=$('.frame'),ring=$('#contactRing');
  watchAsset(view,frame);
  if(part.entry){
   msg('Введи час появи ознак у форматі ГГХХ. Виклик уже здійснено.');
   $('.console').innerHTML='<form id="stamp"><input inputmode="numeric" autocomplete="off" maxlength="5" placeholder="ГГХХ" aria-label="Час появи ознак"><button class="gold">Занести в картку</button></form>';
   $('#stamp').onsubmit=e=>{
    e.preventDefault();
    if($('#stamp input').value.replace(':','')!==part.entry.replace(':',''))return msg('Звір час появи ознак зі свідченням рідних.',true);
    continueTo(i+1,part.log)
   };return
  }
  const neutral=part.swipe?'Обери дію й виконай рух на зображенні.':'Обери дію внизу й застосуй на зображенні.';
  msg(neutral);
  const advice=()=>tool==='remove'?'Проведи від склянки вправо.':tool==='strike'?'Проведи між лопатками вгору.':tool==='abdomen'?'Проведи вгору від живота.':tool==='lower'?'Проведи вниз від плечей.':part.ms?'Утримуй на сцені, поки замкнеться кільце.':'Торкнися потрібної ділянки на сцені.';
  const choose=v=>{
   tool=v;document.querySelectorAll('.gear').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.gear===v)));
   if(preview&&tool!==part.tool){preview=false;$('#callClue').innerHTML=''}
   if(!preview||tool!==part.tool)msg(toolsOfCare[v][1]+' · '+advice());
   if(tool==='coach')msg('Заохоть кашляти. Звернися до людини, утримуючи дотик на обличчі.');
   if(tool==='talk')msg('Поясни, як допоможеш. Утримуй дотик на обличчі.');
  };
  const here=(e)=>{const b=view.getBoundingClientRect();return [(e.clientX-b.left)*100/b.width,(e.clientY-b.top)*100/b.height]};
  const inside=(p,z)=>Math.hypot(p[0]-z[0],p[1]-z[1])<=z[2];
  const fail=t=>{msg(t,true);view.classList.remove('miss');void view.offsetWidth;view.classList.add('miss')};
  function accept(p,to){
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
    if(!cafe&&kind!=='stroke'&&tool==='cpr'&&['turn','report'].includes(part.tool))return fail('Людина дихає нормально. Компресії зараз можуть травмувати її. Підтримуй прохідність дихальних шляхів.');
    if(tool==='cpr'&&part.tool==='back')return fail('На боці не вдасться виконати якісні компресії. Негайно поверни на спину.');
    return fail(part.why)
   }
   if(!inside(p,part.zone))return fail('Дія обрана правильно, але ділянка інша. '+(examToken?'Спробуй ще раз.':part.help));
   if(part.swipe&&(!inside(to,part.swipe)||(part.tool==='remove'?to[0]-p[0]<8:(to[1]-p[1])*Math.sign(part.swipe[1]-part.zone[1])<10)))return fail('Рух незавершений. '+part.help);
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
   const p=here(e);
   if(part.swipe){
    const dx=p[0]-held.p[0],dy=p[1]-held.p[1];
    $('#swipePath').style.cssText=`left:${held.p[0]}%;top:${held.p[1]}%;width:${Math.hypot(dx,dy)}%;transform:rotate(${Math.atan2(dy,dx)}rad)`;return
   }
   if(Math.hypot(p[0]-held.p[0],p[1]-held.p[1])>13){cancel();msg('Дотик змістився. '+advice())}};
  view.onpointercancel=cancel;
  view.onpointerup=e=>{
   if(!held||held.id!==e.pointerId||disposed)return;
   const {p,t}=held;cancel();
   if(performance.now()-t+55<part.ms){msg(advice());return}
   accept(p,here(e))
  };
  document.querySelectorAll('.gear').forEach(el=>{
   el.onclick=()=>choose(el.dataset.gear);
  });
  if(part.swipe&&parts[i-1]?.tool===part.tool)choose(part.tool);
  if(!examToken)$('#helpCall').onclick=()=>{
   if(!preview){coach();preview=true}
   const [x,y]=part.zone;
   choose(part.tool);msg(part.help+' '+advice());
   $('#callClue').innerHTML=`<i class="pin tip" style="left:${x}%;top:${y}%">◎</i>`;
   if(part.swipe)$('#callClue').innerHTML+=gestureDemo(part.zone,part.swipe)+`<i class="pin tip" style="left:${part.swipe[0]}%;top:${part.swipe[1]}%">${part.tool==='remove'?'→':part.swipe[1]>y?'↓':'↑'}</i>`;
   $('#helpCall').textContent='Підказку використано'
  }
 }
 render()
}

