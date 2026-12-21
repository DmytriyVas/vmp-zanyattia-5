'use strict';
// Discrete educational states, never inferred patient vitals or force values.
// The first responder has already applied and timed T1. All cases refer to an
// exposed extremity in a safe civilian setting, MOH 441, item 4, section 4(4).
const rescueLab=(()=>{
 const states=['tighten','pulse','second','move','stable','pressure'];
 const reason={
  tighten:'Кров ішла попри перший турнікет. Додаткового натягу було достатньо. Другий вище теж можливий.',
  pulse:'Свіжої крові не було, але пульс нижче турнікета зберігався. Цю ознаку виявляє той, хто вміє перевіряти пульс.',
  second:'Перший турнікет досяг межі, кровотеча тривала. Другий накладено вище, у напрямку тулуба.',
  move:'Після переміщення кровотеча відновилася. Попередня перевірка вже не описувала стан людини.',
  stable:'Свіжої крові немає, пульс нижче турнікета не визначається. Додаткового втручання не потрібно.',
  pressure:'Два турнікети не дали контролю. У цій ситуації доступний прямий тиск до передачі бригаді.'
 };
 function create(kind='tighten',solo=false,stamp='14:20'){
  if(!states.includes(kind))kind='tighten';
  return {kind,solo,stamp,extra:false,turned:false,moved:false,wound:null,pulse:null,pressure:false,secondTime:'',events:[],mistakes:[],tips:0,done:false}
 }
 function status(a){
  const difficult=['second','pressure'].includes(a.kind)||(a.kind==='move'&&a.moved);
  const open=a.kind!=='stable'&&(a.kind!=='move'||a.moved);
  const pulse=open&&(a.kind==='pressure'||(!a.extra&&(difficult||!a.turned)));
  return {blood:pulse&&(a.kind!=='pulse'||a.moved),pulse,limit:difficult||a.turned||a.extra}
 }
 function nextTime(s){
  const [h,m]=s.split(':').map(Number),v=(h*60+m+2)%1440;
  return [Math.floor(v/60),v%60].map(n=>('0'+n).slice(-2)).join(':')
 }
 function suggest(a){
  const st=status(a);
  if(a.done){
   if(a.kind==='tighten'&&a.extra)return 'Кровотеча тривала. Другий турнікет вище першого спрацював. Ще один можливий варіант у цій ситуації — збільшити натяг першого.';
   if(a.kind==='pulse')return 'Рана виглядала сухою, але нижче турнікета зберігався пульс. '+(a.extra?'Другий турнікет вище першого':'Додатковий натяг першого турнікета')+' усунув цю ознаку. Повторний огляд підтвердив результат.';
   return reason[a.kind]
  }
  if(a.extra&&st.blood)return 'Обидва турнікети на межі. Марлі для тампонування немає. Притисни рану й утримуй тиск до передачі бригаді.';
  if(st.blood&&(a.wound===null||a.wound)&&a.solo)return st.limit?'Перший турнікет уже на межі. Застосуй другий вище першого й перевір результат.':'При триваючій кровотечі збільш натяг або застосуй другий турнікет вище першого. Перевір результат.';
  if(a.wound===null)return 'За фото оцінку не поставлю. Оглянь рану. Стара пляма і свіжа кров виглядають схоже.';
  if(a.wound||a.pulse)return st.limit?'Перший турнікет уже зробив усе, що міг. Залиш його на місці. Другий постав поруч, ближче до тулуба.':'Є ознака недостатнього стискання. Збільш натяг воротком або застосуй другий турнікет вище першого.';
  if(a.pulse===null)return 'Сухо — добре. Ти вмієш перевіряти пульс. Перевір його на зап’ястку нижче турнікета.';
  if(a.extra&&!a.secondTime)return 'Час накладання другого турнікета залиш на видимому місці. Годинник у картці зафіксував момент.';
  return 'Повідом бригаді результат перевірки і час кожного турнікета. Залиш їх видимими.'
 }
 function act(a,verb,value){
  if(a.done)return {text:'Випадок уже завершено.'};
  const st=status(a);
  function note(text,detail='',bad=false){
   if(detail&&a.events.at(-1)!==detail)a.events=[...a.events.slice(-23),detail];
   if(bad&&!a.mistakes.includes(text))a.mistakes.push(text);
   return {text,bad}
  }
  function miss(text,log){return note(text,log||text,true)}
  const reset=()=>{a.wound=a.pulse=null};
  switch(verb){
   case 'hint':if(a.solo)return note('Самостійна спроба. Розбір після передачі.');a.tips++;return note(suggest(a));
   case 'look':{
    a.wound=st.blood;
    const message=st.blood?'З краю рани виступає свіжа кров. Пляма росте.':'Стара пляма є. Свіжої крові під час огляду не видно.';
    return note(message,message)
   }
   case 'feel':{
    a.pulse=st.pulse;
    const message=st.pulse?'На зап’ястку відчуваються ритмічні поштовхи.':'Пульс на цьому зап’ястку не визначається.';
    return note(message,message)
   }
   case 'turn':
    if(!st.pulse)return miss('Додатковий натяг зайвий. Свіжої крові немає, пульс нижче не визначається.','Спроба зайвого затягування.');
    if(st.limit)return note('Вороток дійшов до межі. Свіжа кров і далі виступає.','Досягнуто межі натягу.');
    a.turned=true;reset();
    return note('Вороток у кліпсі, стрічка закрита. Натяг змінився.','Збільшено натяг і зафіксовано вороток.')
   case 'slip':
    return miss('Вороток вислизнув із руки до фіксації. Додатковий натяг втрачено.','Не закріплено вороток.');
   case 'place':
    if(a.extra)return note('Запасний турнікет уже використано.');
    if(!st.pulse)return miss('Додатковий турнікет зараз не потрібний. Оціни ефект першого.','Спроба накласти зайвий турнікет.');
    if(!Number.isFinite(value)||value>40&&value<50)return miss('На ліктьовому суглобі турнікет не накладають.','Обрано ділянку суглоба.');
    if(value>21.5)return miss('Ремінь опинився на першому турнікеті або нижче. Тут бракує місця для правильної фіксації.','Другий ремінь не вище першого.');
    if(value<14)return miss('Ремінь зайшов на рукав. Поруч із першим є місце на оголеній ділянці.','Обрано ділянку рукава.');
    return {ok:true,text:'Позицію обрано. Стрічку заведено у пряжку.'}
   case 'second':
    if(a.extra||!st.pulse)return note('Стан змінився. Оглянь кінцівку.');
    a.extra=true;reset();
    return note('Другий турнікет зафіксовано. Час накладання '+nextTime(a.stamp)+'.','Другий турнікет накладено вище першого.')
   case 'clock':
    if(!a.extra)return note('Час першого турнікета вже записано на стрічці.');
    if(String(value).replace(':','')!==nextTime(a.stamp).replace(':',''))return miss('Час у записі відрізняється від часу накладання. Звір годинник.','Неточний час другого турнікета.');
    a.secondTime=nextTime(a.stamp);return note('Час '+a.secondTime+' записано на другій стрічці.','Т2 · '+a.secondTime)
   case 'press':
    if(!st.blood)return note('Свіжої крові не видно. Після припинення тиску стан не змінився.');
    if(a.extra&&st.limit){
     a.pressure=true;a.done=true;
     return note('Бригада перехопила тиск без перерви. Час обох турнікетів повідомлено.','Безперервний тиск до передачі бригаді. Т1 · '+a.stamp+', Т2 · '+nextTime(a.stamp))
    }
    return note('Поки притискаєш, крові менше. Напарник підтримує тиск. Самого тиску тут недостатньо.','Прямий тиск із підтримкою напарника.')
   case 'interrupt':
    if(a.extra&&st.blood)return miss('Контакт перервано до передачі. Кровотеча продовжується.','Перервано прямий тиск.');
    return note('Тиск перервано. Оціни стан рани.')
   case 'transfer':
    if(st.blood)return miss('У рані з’являється свіжа кров. Бригада чує «готово», а кровотеча триває.','Оголошено контроль при активній кровотечі.');
    if(a.wound===null)return miss('Після останньої зміни немає огляду рани. Результат втручання не перевірено.','Пропущено огляд рани.');
    if(a.pulse===null)return miss('У цьому сценарії ти навчений перевіряти пульс. Стан нижче турнікета залишився невідомим.','Пропущено перевірку пульсу.');
    if(st.pulse)return miss('На зап’ястку лишився пульс. Одна суха пляма не підтверджує ефективність.','Проігноровано збережений пульс.');
    if(a.extra&&!a.secondTime)return miss('Бригаді бракує часу накладання другого турнікета. Його можна записати на стрічці.','Не передано час другого турнікета.');
    if(a.kind==='move'&&!a.moved){a.moved=true;reset();return note('Під час підготовки до передачі команда перенесла людину на ноші. На тканині помітна зміна.','Переміщення на ноші.')}
    a.done=true;return note('Бригада прийняла постраждалого та час накладання.','Передано бригаді. Т1 · '+a.stamp+(a.extra?', Т2 · '+a.secondTime:''))
   default:return note('Оглянь стан постраждалого.')
  }
 }
 return {states,create,status,act,suggest,nextTime}
})();

