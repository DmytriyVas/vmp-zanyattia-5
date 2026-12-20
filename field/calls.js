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


// The volunteer and equipment are photographed in matched pairs. Gestures reveal
// the fitted gear, with each fastening retained separately across interruptions.
const fieldNames={trail:'Падіння на стежці',forest:'До приїзду рятувальників'};
function outdoorCase(kind,step){
 if(kind==='forest'){
  const kit=['contact','look','cpr','report'],gear=['mat','heat','turn','friction'];
  step(50,'Вітер стих. Турист при свідомості, дихає нормально, одяг сухий. 103 на зв’язку. Спорядження в червоній сумці.','look',[85,32,13],450,'Знайди й відкрий червону сумку біля ніг.','Знайдено утеплювальний килимок і термопокривало.','Холодний камінь',{tools:kit,why:'Турист відповідає. Знайди спорядження для захисту від холоду.'});
  step(50,'Травм немає. Помічник обережно підтримує туриста. Розгорни під ним захист від холодної поверхні.','mat',[12,65,16],0,'Веди килимок під тілом від голови до стоп по нижньому краю.','Під тілом розгорнуто килимок.','На камені',{swipe:[90,65,16],reveal:'pad',tools:gear,why:'Утепли поверхню під людиною. Одна ковдра зверху не захистить від холодного каменю.'});
  step(50,'Килимок на місці. Турист тремтить. Збережи тепло, залиш обличчя відкритим.','heat',[23,52,10],0,'Проведи покривало від плечей до взуття.','Тіло вкрите від плечей до стоп. Обличчя відкрите.','Ізоляція знизу',{swipe:[91,52,14],reveal:'foil',tools:gear,why:'Потрібне термопокривало. Не розтирай кінцівки.'});
  step(51,'Поки чекаєте на бригаду, турист перестав підтримувати розмову. Перевір реакцію.','contact',[22,46,16],700,'Звернися до нього, торкнися плеча.','Турист відкриває очі, відповідає із затримкою.','Стало тихо',{tools:kit,why:'Перевір реакцію на голос і дотик. Саме мовчання не означає зупинку кровообігу.'});
  step(51,'Відкриває очі на голос. Мляво відповідає. Оціни рухи грудної клітки.','breath',[32,50,13],1200,'Утримуй дотик над грудною кліткою. Оціни нормальність дихання протягом не більш як 10 секунд.','Дихання рівне. Сонливість наростає.','Реагує на голос',{tools:['water','breath','cpr','friction'],why:'Спостерігай за диханням. Через сонливість небезпечно давати пити.'});
  step(51,'Дихає рівно, але став сонливим. Бригада ще в дорозі.','notify',[50,48,72],550,'Знову зв’яжися з 103 та повідом про зміну стану.','Диспетчер отримав оновлення. Нагляд триває.','Зміна стану',{critical:true,tools:['water','friction','notify','cpr'],why:'Погіршення потребує повторного зв’язку з диспетчером. Не залишай людину саму.'});
  return
 }
 const initial=['pulse','brace','cat','straighten'],checks=['strip','pulse','straighten','report'];
 const pulse=[87,43,10];
 step(48,'Закрита травма середини гомілки. Безпечно, 103 викликано. Ти навчений шинування. Напарник підтримує ногу в зручному положенні.','pulse',pulse,1050,'Перевір пульс на тилі стопи до накладання шини. Утримуй дотик.','До фіксації пульс на стопі є.','Кровотечі немає',{tools:initial,why:'До фіксації перевір пульс нижче місця травми. Не випрямляй ногу й не накладай турнікет.'});
 step(48,'Пульс на стопі є. Зафіксуй гомілку в наявному положенні з опорою для обох суміжних суглобів.','brace',[12,56,16],0,'Проведи шину від стегна до п’яти через коліно та гомілковостопний суглоб.','Шина підтримує обидва суміжні суглоби.','Ногу підтримують',{reveal:'brace',swipe:[89,56,15],tools:initial,why:'Є м’яка довга шина. Збережи положення ноги, не тисни на місце травми.'});
 const first=recall.firstStrap||'top',other=first==='top'?'ankle':'top';
 for(const [n,band] of [first,other].entries()){
  const top=band==='top',x=top?13:71;
  step(48,n?'Закріпи вільний кінець шини. Стеж за натягом.':'Зафіксуй шину вище й нижче травми. Почни з будь-якого ременя.','strip',[x,39,11],0,'Тягни ремінь униз поперек ноги до застібки. Відпусти в зеленій зоні.','Ремінь на '+(top?'стегні':'гомілці')+' застебнуто.','Фіксація · '+n+' / 2',{band,first:!n,swipe:[x,62,12],tools:checks,why:'Закріпи обидва ремені шини подалі від місця травми. Не стягуй ногу надмірно.'})
 }
 step(49,'Обидва ремені закріплено. Перевір, як фіксація вплинула на кровообіг.','pulse',pulse,1050,'Знову знайди пульс на тилі стопи.','Після фіксації '+(recall.tight?'пульс на стопі не визначається.':'пульс на стопі збережений.'),'Після фіксації',{tools:checks,why:'Повторно перевір пульс там, де перевіряв до накладання шини.'});
 if(recall.tight){
  const where=recall.tight==='top'?'на стегні':'над щиколоткою',x=recall.tight==='top'?13:71;
  step(49,'Стопа блідне, пульс зник. Помічник підтримує кінцівку. Бригада ще в дорозі.','notify',[50,50,74],450,'Доручи помічнику негайно повідомити 103 про зміну стану.','Повідомлено диспетчера про зникнення пульсу.','Пульс зник',{critical:true,tools:['cat','notify','straighten','heat'],why:'Негайно повідом про погіршення. Не змінюй положення кінцівки.'});
  step(49,'Помічник говорить із 103. Надмірно затягнуто ремінь шини '+where+'. Виправ його натяг за вказівкою диспетчера.','adjust',[x,61,12],0,'Поверни застібку ременя шини вгору. Шину й кінцівку підтримують.','Тиск ременя шини зменшено. Положення ноги збережено.','Ремінь шини',{swipe:[x,39,12],tools:['straighten','adjust','report','cat'],critical:true,why:'Скоригуй лише перетягнутий ремінь шини. Це не кровоспинний турнікет.'});
  step(49,'Після корекції колір стопи відновлюється. Перевір результат.','pulse',pulse,1050,'Знову перевір пульс на тилі стопи.','Після корекції пульс знову визначається.','Повторна оцінка',{tools:checks,why:'Після будь-якої зміни фіксації повторно перевір дистальний пульс.'})
 }
 step(49,'Пульс на стопі є. Напарник вкрив постраждалого. Прибула бригада.','report',[50,50,72],500,'Передай дані про травму, фіксацію і всі перевірки пульсу.','Передано дані до та після фіксації.','Бригада поруч',{tools:checks,why:'Кінцівку зафіксовано. Розкажи бригаді про травму та динаміку пульсу.'})
}
function displayFitting(part){
 const reveal=(img,cls)=>`<div class="fitPhoto ${cls}" style="${frameStyle(img)}"></div>`;
 if(part.reveal==='pad')return reveal(51,'pad previewFit');
 if(part.reveal==='foil')return reveal(51,'pad')+reveal(51,'previewFit');
 if(part.reveal==='brace')return reveal(49,'support previewFit');
 if(!part.band)return '';
 return reveal(49,'support')+(part.first?'':reveal(49,recall.firstStrap==='ankle'?'distal':'proximal'))+
 '<i class="loose topBand"></i><i class="loose footBand"></i><div class="tension"><span>Натяг</span><b></b></div>'
}
function drawFitting(part,start,p){
 if(part.reveal)$('.previewFit')?.style.setProperty('--extent',Math.min(100,Math.max(0,p[0]+5))+'%');
 if(!part.band)return;
 const span=Math.max(0,p[1]-start[1]);
 const offset=start[0]<40?13:71;
 const slider=$('.tension');
 slider.style.setProperty('--force',Math.min(100,span*2.4)+'%');
 slider.querySelector('span').textContent=span<16?'Слабко':span<=33?'Достатньо':'Надмірно';
 $('.frame').style.setProperty('--side',offset+'%');
 $('.frame').style.setProperty('--length',Math.min(40,span+3)+'%')
}

const streetNames={stop:'ДТП біля зупинки',bridge:'Зіткнення за містом',kitchen:'На кухні'};
function streetCase(kind,step){
 if(kind==='kitchen'){
  const tools=['faucet','ice','grease','gauze'];
  step(54,'Дорослий розлив гарячий чай. Небезпеку усунено, прикраси знято, 103 викликано. Знайди уражену ділянку.','look',[45,62,13],250,'Оглянь почервоніння посередині передпліччя.','Невеликий опік передпліччя.','Дорослий у свідомості',{tools:['heat','look','cat','pressureArm'],why:'Немає кровотечі. Визнач місце й розмір опіку.'});
  step(54,'Опік менший за долоню. Поруч кран із водою кімнатної температури. Подбай про шкіру.','faucet',[78,35,14],500,'Відкрий кран праворуч. Місцево охолоди опік водою кімнатної температури.','Відкрито воду кімнатної температури.','Шкіра почервоніла',{tools,why:'Охолоди опік водою кімнатної температури. Лід і жир можуть зашкодити. Пов’язку накладають після охолодження.'});
  step(54,'Вода тече. Утримуй палець на опіку під струменем. Стеж за годинником. Час у грі прискорено.','faucet',[47,61,14],5000,'У грі 5 секунд відповідають 20 хвилинам. У житті промивай щонайменше 20 хвилин.','Опік промито водою протягом 20 умовних хвилин.','Охолодження',{cool:true,tools,why:'Заверши охолодження водою. Не прикладай лід і не нанось жир.'});
  step(54,'Минуло 20 хвилин. Воду вимкнено. Решта тіла в теплі. Накрий ділянку без тиску.','gauze',[45,61,15],600,'Розмісти суху стерильну марлеву пов’язку на охолодженій ділянці.','Накладено суху стерильну марлеву пов’язку без тиску.','Вода вимкнена',{tools:['pressureArm','ice','gauze','grease'],why:'Захисти ушкоджену шкіру сухою стерильною марлевою пов’язкою без тиску.'});
  step(55,'Пов’язка лежить вільно. Стан стабільний. Бригада приймає постраждалого.','report',[48,53,66],450,'Повідом про гарячий чай, час охолодження й пов’язку.','Інформацію передано.','Стан стабільний',{tools:['pressureArm','report','grease','ice'],why:'Не тисни на опік. Передай, що сталося та як допомагали.'});
  return
 }
 const town=kind==='stop',img=town?52:53;
 const address=town?'м. Діброва, вул. Паркова, 14':'Дорога Діброва — Гай, 18-й км';
 const mark=town?'синя зупинка':'червоний міст';
 const rpc=['pinpoint','hazard','vehicle','person'];
 step(img,'Ти в безпечному місці. Два авто зіткнулися, є постраждалі. Наближатися небезпечно. Виклич екстрену медичну допомогу.','dial',[50,50,80],0,'Набери 103 або 112 і торкнися зеленої слухавки.','Виклик прийнято.','Симуляція',{tools:[],address,dial:true});
 step(img,'Диспетчер уточнює місце ДТП. Знайди на фото орієнтир поруч із дорогою та передай адресу з навігатора.','pinpoint',town?[26,34,20]:[87,33,16],450,'Познач орієнтир на фото. Це '+mark+'.','Передано місце події · '+address+', '+mark+'.','Диспетчер на лінії',{tools:rpc,address,why:'Вкажи розташування та видимий орієнтир. Лишайся в безпечному місці.'});
 step(img,'Диспетчер просить описати зіткнення. Познач обидві машини по черзі. Залишайся на місці.','vehicle',[23,57,19],0,'Обери «Авто». Торкнися кабіни кожного авто.','Повідомлено про два пошкоджені авто.','Авто · 0 / 2',{tools:rpc,cars:true,why:'Потрібна кількість машин. Відміть кожну на зображенні.'});
 step(img,'Що загрожує тим, хто наблизиться? Познач небезпеку для людей на місці події.','hazard',town?[59,32,20]:[45,78,18],400,town?'Покажи дим над капотом.':'Познач уламки на дорозі перед машинами.',town?'Диспетчер знає про дим із моторного відсіку.':'Передано, що на дорозі є уламки.','Рух триває',{tools:rpc,why:'Використай позначку небезпеки. Не виходь на дорогу.'});
 const blocked=town?'сріблястому авто':'білому фургоні';
 step(img,'Свідок повідомляє, що у '+blocked+' заблоковано людину. Покажи, де саме потрібні рятувальники.','person',town?[84,53,16]:[23,48,17],450,'Познач кабіну в '+blocked+'.','Передано, що в '+blocked+' заблоковано людину. Потрібні рятувальники.','Одна людина заблокована',{tools:rpc,why:'Повідом про заблоковану людину. Самостійно не заходь у небезпечну зону.'});
 step(img,'Про одного заблокованого вже відомо. До тебе '+(town?'підійшли ще двоє травмованих пасажирів':'підійшов ще один травмований водій')+'. Передай загальну відому кількість постраждалих.','count',[50,50,70],0,'Додай заблоковану людину й травмованих, які вийшли.','Відомих постраждалих · '+(town?3:2)+'.','Зв’язок триває',{tools:[],count:town?3:2,address});
 step(img,'Диспетчер отримав дані. Свідок зустріне служби. З безпечного місця підтримуй зв’язок і виконуй вказівки.','report',[50,50,72],600,'Підтвердь дані диспетчеру. Передай зміни стану.','Забезпечено зв’язок та зустріч служб на безпечній ділянці.','Допомога в дорозі',{tools:['enter','report','cancel','pullout'],why:'Зона небезпечна. Не підходь до машин і не намагайся вивільнити людину самотужки.'})
}
function streetDisplay(part){
 const nav=part.address?`<div class="roadAddress">${glyph('pin')}${part.address}</div>`:'';
 if(part.dial||part.count)return nav;
 if(part.cars)return '<div id="carMarks"></div>';
 if(part.cool)return '<div class="stream"></div><div class="coolWatch"><span>Ігровий час</span><b id="elapsedCool">00:00</b><i></i></div>';
 return nav
}
// This pad accepts only digits in memory. It never initiates calls, messages or network requests.
function simulatedDial(part,done){
 const phone=!!part.dial;
 let value='',hinted=false;
 const label=phone?'Виклик у грі':'Кількість людей';
 const btn=x=>`<button data-digit="${x}" aria-label="${x==='undo'?'Стерти цифру':x==='ok'?phone?'Зателефонувати в грі':'Передати кількість':x}">${x==='undo'?glyph('back'):x==='ok'?glyph(phone?'call':'checkup'):x}</button>`;
 $('#board').innerHTML=`<div class="callPad"><div class="frame" style="${frameStyle(part.photo)}" role="group" aria-label="ДТП, вид із безпечного місця">${streetDisplay(part)}</div>
 <div class="padScreen"><small>${label}</small><output id="phoneNumber" aria-live="polite">—</output></div>
 <div class="dialKeys">${[1,2,3,4,5,6,7,8,9,'undo',0,'ok'].map(btn).join('')}</div>
 ${examToken?'':'<button id="helpCall" class="guide">Підказка інструктора</button>'}</div>`;
 watchAsset($('.frame'),part.photo);
 msg(phone?'Це навчальний набір номера. Справжнього дзвінка не буде.':'Введи число й натисни зелену кнопку. Дані лише для гри.');
 document.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>{
  const v=b.dataset.digit;
  if(v==='undo')value=value.slice(0,-1);
  else if(v==='ok'){
   if(!value)return msg('Спершу введи цифри.');
   if(phone?['103','112'].includes(value):value===String(part.count)){
    if(phone){remember({dialed:value});metric('Виклик · '+value)}
    else metric('Постраждалих · '+value);
    return done(part.log)
   }
   msg(phone?'У цій вправі потрібен номер екстреної медичної допомоги або єдиної служби порятунку.':'Перерахуй усіх відомих постраждалих, зокрема заблоковану людину.',true);value=''
  }else if(value.length<(phone?3:2))value+=v;
  $('#phoneNumber').textContent=value||'—';tickSound('beat')
 });
 if(!examToken)$('#helpCall').onclick=()=>{if(!hinted)coach();hinted=true;msg(part.help)}
}
function drawCars(which){
 const cars=$('#carMarks');if(!cars)return;
 cars.innerHTML=which?`<i class="identified" style="left:${which===1?23:80}%">✓</i>`:'';
 const state=$('.sceneReadout');if(state&&which)state.innerHTML='<i></i>Авто · 1 / 2'
}
function showCool(time){
 const f=Math.min(1,time/5000),s=Math.floor(f*1200);
 $('#elapsedCool').textContent=num(Math.floor(s/60))+':'+num(s%60);
 $('.coolWatch').style.setProperty('--cool',100*f+'%')
}

const incidents={
 ...streetNames,
 ...fieldNames,
 ...cafeNames,stroke:'Раптова зміна вдома',
 stable:'Людина на тротуарі',arrest:'Біля вокзалу',change:'Зміна стану',shelter:'Поранений в укритті',returning:'Повторна кровотеча'
};
const callTitle=k=>incidents[k]||'Виклик';
function mapPhoto(i){
 if(i>=52&&i<=55)return 'street';
 if(i>=48&&i<=51)return 'responder';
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
 if(streetNames[kind]){streetCase(kind,step);return flow}
 if(fieldNames[kind]){outdoorCase(kind,step);return flow}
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
const toolsOfCare={
 vehicle:['car','Авто'],hazard:['hazard','Загроза'],pinpoint:['pin','Місце'],person:['person','Людина'],enter:['arrow','Підійти'],pullout:['hand','Витягти'],
 faucet:['drop','Вода'],ice:['ice','Лід'],grease:['drop','Олія'],gauze:['cross','Марля'],pressureArm:['hand','Тиск'],
 mat:['mat','Килимок'],friction:['hand','Розтерти'],brace:['brace','Шина'],straighten:['arrow','Випрямити'],strip:['strip','Ремінь'],adjust:['strip','Послабити'],water:['drop','Дати воду'],remove:['arrow','Відсунути'],cancel:['close','Скасувати'],
 coach:['airway','Кашель'],talk:['report','Пояснити'],strike:['hand','Спина'],abdomen:['target','Живіт'],lower:['turn','Опустити'],notify:['call','103'],
 contact:['hand','Реакція'],radio:['signal','Зв’язок'],look:['search','Огляд'],pressure:['hand','Тиск'],mark:['pin','Позначка'],call:['call','103 · АЗД'],air:['airway','Відкрити ДШ'],breath:['breath','Дихання'],pulse:['heart','Пульс'],cpr:['heart','СЛР'],turn:['turn','На бік'],back:['turn','На спину'],heat:['heat','Ковдра'],report:['report','Передати'],cat:['bag','Турнікет']};
function incident(){
 let kind=recall.caseId;
 if(!kind){
  const pool=inCall?Object.keys(incidents).filter(k=>k!==data('lastScenario','')):key===8?['shelter','returning']:['arrest','stable','change'];
  kind=pool[Math.floor(Math.random()*pool.length)];
  if(!inCall&&!examToken)kind=key==='stroke'?'stroke':key===5?['thrust','cough','backblow','collapse'][data('missions5',0)%4]:key===8?(data('missions8',0)%2?'returning':'shelter'):['stable','arrest','change'][data('missionsC',0)%3];
  if(key===9||key==='burn')kind=key===9?(data('roadCalls',0)%2?'bridge':'stop'):'kitchen';
  if(key==='splint'||key==='warm')kind=key==='splint'?'trail':'forest';
  if(inCall&&key!=='live')kind=key.slice(5);
  remember({caseId:kind,stage:0})
 }
 if(inCall&&key==='live')put('challenge',kind);
 let parts=buildCase(kind);const mil=['shelter','returning'].includes(kind);
 let i=recall.stage||0,disposed=false,tool='',held,raf,preview=false,ghost;
 const cafe=!!cafeNames[kind];
 const stageName=streetNames[kind]?streetNames[kind]:fieldNames[kind]?fieldNames[kind]:kind==='stroke'?'Виклик додому':cafe?'Подія в кафе':mil?'Поранений в укритті':'Людина на тротуарі';
 function cancel(){const path=$('#swipePath');if(path)path.style.width='0';cancelAnimationFrame(raf);held=null;ghost?.remove();ghost=null;const ring=$('#contactRing');if(ring)ring.style.display='none'}
 function leave(){disposed=true;cancel()}
 function continueTo(index,done=''){
  cancel();if(disposed)return;
  if(done)logAction(done);
  i=index;remember({stage:i,nested:false,subStep:0,cat:null,tempoResult:null});
  if(kind==='trail')parts=buildCase(kind);
  if(i>=parts.length){
   if(kind==='kitchen'){
    metric('Охолодження · 20 хв у грі');
    return end('У цьому випадку опік у дорослого невеликий. Промивай водою кімнатної температури щонайменше 20 хвилин. Після охолодження накрий сухою стерильною марлевою пов’язкою без тиску. Міхурів не пошкоджуй. Для великих опіків тактика інша.')
   }
   if(kind==='stop'||kind==='bridge'){
    if(!inCall&&!examToken&&!repeating)put('roadCalls',data('roadCalls',0)+1);
    return end('Диспетчер отримав адресу, орієнтир, інформацію про небезпеку та постраждалих. Залишайся в безпечному місці й виконуй його вказівки. Дзвінок у тренажері умовний.')
   }
   if(kind==='trail'){
    metric(recall.tight?'Пульс відновився після корекції':'Пульс збережений');
    return end('Шинування виконуй лише після відповідного навчання. Контролюй дистальний пульс до й після фіксації. Про погіршення негайно повідом 103. Корекція ременя шини не стосується кровоспинного турнікета.')
   }
   if(kind==='forest'){
    metric('Повторний зв’язок із 103');
    return end('Людину ізольовано від каменю й укрито. Забезпеч тепло та постійний нагляд. Якщо стан погіршується, повторно виклич ЕМД і дотримуйся вказівок диспетчера.')
   }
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
  if(part.dial||part.count)return simulatedDial(part,message=>continueTo(i+1,message));
  const frame=part.photo;
  const btn=k=>`<button type="button" class="gear" data-gear="${k}" aria-pressed="false">${glyph(toolsOfCare[k][0])}<span>${toolsOfCare[k][1]}</span></button>`;
  const options=part.tools;
  $('#board').innerHTML=`<div class="frame" role="group" aria-label="Інтерактивна сцена" style="${frameStyle(frame)}">
   ${displayFitting(part)}${streetDisplay(part)}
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
  if(part.cars)drawCars(recall.carSide);
  if(part.cool)showCool(recall.cooled||0);
  if(part.band){
   view.classList.add('fitting');
   if(!part.first)view.classList.add(part.band==='top'?'upperOnly':'lowerOnly')
  }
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
  const advice=()=>part.cool?'Утримуй на опіку. 5 с у грі моделюють 20 хв охолодження.':part.cars?'Торкнися кабіни кожного авто.':part.band&&tool==='strip'?'Веди ремінь униз до зеленого сектора натягу.':part.swipe&&fieldNames[kind]?'Проведи по сцені від початку до кінця руху.':tool==='remove'?'Проведи від склянки вправо.':tool==='strike'?'Проведи між лопатками вгору.':tool==='abdomen'?'Проведи вгору від живота.':tool==='lower'?'Проведи вниз від плечей.':part.ms?'Утримуй на сцені, поки замкнеться кільце.':'Торкнися потрібної ділянки на сцені.';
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
   if(part.cars){
    const side=inside(p,[23,56,20])?1:inside(p,[80,56,20])?2:0;
    if(!side)return fail('Познач кабіну автомобіля. Це допоможе не порахувати одну машину двічі.');
    if(recall.carSide===side)return fail('Цю машину вже позначено.');
    if(!recall.carSide){remember({carSide:side});drawCars(side);return msg('Одне авто є. Познач інше.')}
    return continueTo(i+1,part.log)
   }
   if(part.band){
    const slot=p[0]<40?'top':'ankle',x=slot==='top'?13:71;
    if(!part.first&&part.band!==slot)return fail('Цей ремінь уже закріплено. Потрібен інший кінець шини.');
    if(!inside(p,[x,39,12])||Math.abs(to[0]-x)>13)return fail('Веди ремінь поперек ноги. Середина гомілки травмована, залиш її вільною.');
    const travel=to[1]-p[1];
    if(travel<16)return fail('Ремінь не зафіксований. Під час переміщення шина зміститься. Спробуй знову.');
    if(travel>33){
     if(recall.tight)return fail('Другий ремінь теж натягнуто надмірно. Зменш натяг до фіксації.');
     remember({tight:slot});
     fail('Ремінь перетягнуто. Є ризик порушення кровообігу.');
     logAction('Надмірний натяг ременя '+(slot==='top'?'на стегні.':'над щиколоткою.'))
    }
    if(part.first)remember({firstStrap:slot});
    return continueTo(i+1,'Закріплено ремінь '+(slot==='top'?'на стегні.':'над щиколоткою.'))
   }
   if(part.reveal==='foil'&&p[0]<14)return fail('Обличчя має бути відкритим. Почни від плечей.');
   if(!inside(p,part.zone))return fail('Дія обрана правильно, але ділянка інша. '+(examToken?'Спробуй ще раз.':part.help));
   if(part.swipe&&(!inside(to,part.swipe)||(part.reveal?to[0]-p[0]<40:part.tool==='remove'?to[0]-p[0]<8:(to[1]-p[1])*Math.sign(part.swipe[1]-part.zone[1])<10)))return fail('Рух незавершений. '+part.help);
   if(part.skill)return skill(part.skill);
   if(i===2&&kind==='arrest'&&recall.called){logAction(part.log);return continueTo(4,'Свідок викликає 103 і організовує доставку АЗД.')}
   continueTo(i+1,part.log)
  }
  function begin(e){
   if(!e.isPrimary||disposed||view.hasAttribute('aria-busy'))return;
   if(!tool){msg(neutral);return}
   view.setPointerCapture(e.pointerId);
   const p=here(e);held={p,t:performance.now(),id:e.pointerId};
   if(part.cool&&part.tool===tool&&inside(p,part.zone)){
    held.cool=true;view.classList.add('runningWater')
   }
   ring.style.cssText='display:block;left:'+p[0]+'%;top:'+p[1]+'%';
   function advance(){
    if(!held)return;
    const duration=performance.now()-held.t+(held.cool?recall.cooled||0:0);
    if(held.cool)showCool(duration);
    const f=Math.min(1,duration/Math.max(1,part.cool&&!held.cool?250:part.ms));ring.style.setProperty('--r',f*360+'deg');
    if(f<1)raf=requestAnimationFrame(advance);
    else if(part.ms)navigator.vibrate?.(18)
   }
   advance()
  }
  view.onpointerdown=begin;
  view.onpointermove=e=>{if(!held||e.pointerId!==held.id)return;
   const p=here(e);
   if(part.swipe){
    if(part.tool===tool&&(part.band||part.reveal))drawFitting(part,held.p,p);
    const dx=p[0]-held.p[0],dy=p[1]-held.p[1];
    $('#swipePath').style.cssText=`left:${held.p[0]}%;top:${held.p[1]}%;width:${Math.hypot(dx,dy)}%;transform:rotate(${Math.atan2(dy,dx)}rad)`;return
   }
   if(Math.hypot(p[0]-held.p[0],p[1]-held.p[1])>13){release();msg('Дотик змістився. '+advice())}};
  function release(){
   if(held?.cool){
    const cooled=Math.min(5000,(recall.cooled||0)+performance.now()-held.t);
    remember({cooled});showCool(cooled);view.classList.remove('runningWater')
   }
   cancel();
   if(part.reveal)$('.previewFit')?.style.setProperty('--extent','0%');
   if(part.band){view.style.setProperty('--length','0%');$('.tension').style.setProperty('--force','0%');$('.tension span').textContent='Натяг'}
  }
  view.onpointercancel=release;
  view.onpointerup=e=>{
   if(!held||held.id!==e.pointerId||disposed)return;
   const {p,t,cool}=held;release();
   if(part.cool){
    if(cool&&recall.cooled+30<part.ms)return msg('Охолодження перервано. Продовжуй до 20 хвилин ігрового часу.');
    return accept(p,here(e))
   }
   if(performance.now()-t+55<part.ms){msg(advice());return}
   accept(p,here(e))
  };
  document.querySelectorAll('.gear').forEach(el=>{
   el.onclick=()=>choose(el.dataset.gear);
  });
  if((part.swipe||part.cool)&&parts[i-1]?.tool===part.tool)choose(part.tool);
  if(!examToken)$('#helpCall').onclick=()=>{
   if(!preview){coach();preview=true}
   const [x,y]=part.cars&&recall.carSide===1?[80,57]:part.zone;
   choose(part.tool);msg(part.help+' '+advice());
   $('#callClue').innerHTML=`<i class="pin tip" style="left:${x}%;top:${y}%">◎</i>`;
   if(part.swipe)$('#callClue').innerHTML+=gestureDemo(part.zone,part.swipe)+`<i class="pin tip" style="left:${part.swipe[0]}%;top:${part.swipe[1]}%">${part.reveal||part.tool==='remove'?'→':part.swipe[1]>y?'↓':'↑'}</i>`;
   $('#helpCall').textContent='Підказку використано'
  }
 }
 render()
}

