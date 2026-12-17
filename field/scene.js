'use strict';
// Each scene uses a photographic background. Coordinates are percentages of its uncropped frame.
function frameStyle(i){
 if(i===0)return "background-image:url(field/limb.webp);aspect-ratio:1.5";
 if(i<0)return "background-image:url(field/m"+(-i)+".webp);background-size:cover;background-position:center";
 const n=i>9?2:3,p=i>9?i-10:i-1;
 return "background-image:url(field/"+(n===2?"rescue":"study")+".webp);background-size:"+n*100+"%;background-position:"+p%(n)*100/(n-1)+"% "+Math.floor(p/n)*100/(n-1)+"%";
}
const loadedScenes=new Set();
function fieldMission(){
 root.classList.add('field');
 let action,stage,down,finished=false,preview=false,clock,anim;
 const board=$('#board'),goal=$('#goal'),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 stop=()=>{finished=true;clearTimeout(clock);cancelAnimationFrame(anim);down=null};
 const point=(x,y)=>'left:'+x+'%;top:'+y+'%;';
 const pin=(x,y,t,cls='')=>'<i class="pin '+cls+'" style="'+point(x,y)+'">'+t+'</i>';
 const distance=(p,q)=>Math.hypot((p.x-q[0])*(action.img===0?1.45:1),p.y-q[1]);
 const coord=e=>{const r=stage.getBoundingClientRect();return {x:100*(e.clientX-r.left)/r.width,y:100*(e.clientY-r.top)/r.height}};
 const error=t=>{msg(t,true);if(stage){stage.classList.remove('miss');void stage.offsetWidth;stage.classList.add('miss')}};
 function hint(){
  const {a,b,kind}=action;
  if(kind==='turn')return pin(50,50,'↻','spinCue');
  const x=b?b[0]-a[0]:0,y=b?(b[1]-a[1])/(action.img===0?1.5:1):0;
  return pin(...a,b?'1':'◎','tip')+(b?'<i class="line" style="'+point(...a)+'width:'+Math.hypot(x,y)+'%;transform:rotate('+Math.atan2(y,x)+'rad)"></i>'+pin(...b,'2','tip'):'')
 }
 function show(step,pass){
  clearTimeout(clock);cancelAnimationFrame(anim);down=null;preview=false;
  action=step;goal.textContent=step.goal;msg(step.text);dots(step.at,step.total);
  board.innerHTML='<div class="frame '+(step.img===0?'limb':'')+'" style="'+frameStyle(step.img)+'" role="group" aria-label="'+clean(step.label||step.goal)+'">'+
   (step.overlay||'')+'<div id="clue"></div><i id="finger"></i></div><div class="console"><div class="hud"><span><i></i>'+(step.state||'Практика')+'</span><b id="counter">'+(step.info||'')+'</b></div>'+
   (step.controls||'')+
   (examToken||step.noHint?'':'<button class="guide" id="motion">Показати рух</button>')+'</div>';
  stage=$('.frame');
  const asset=step.img===0?'field/limb.webp':step.img>9?'field/rescue.webp':'field/study.webp';
  if(typeof Image!=='undefined'&&!loadedScenes.has(asset)){
   const node=stage,img=new Image();
   node.setAttribute('aria-busy','true');
   const pending=setTimeout(()=>{if(node.isConnected&&node.hasAttribute('aria-busy'))node.setAttribute('data-loading','Завантажую сцену…')},350);
   img.onload=()=>{clearTimeout(pending);loadedScenes.add(asset);node.removeAttribute('aria-busy');node.removeAttribute('data-loading')};
   img.onerror=()=>{clearTimeout(pending);if(node.isConnected){
    stop();board.innerHTML='<div class="retryAsset">Не вдалося завантажити зображення. Перевір інтернет.<button id="retryScene">Відкрити вправу заново</button></div>';
    $('#retryScene').onclick=route
   }};
   img.src=asset
  }
  const surface=step.pad?$('#pad'):stage, finger=$('#finger');
  if($('#motion'))$('#motion').onclick=()=>{preview=!preview;$('#clue').innerHTML=preview?hint():'';$('#motion').textContent=preview?'Приховати підказку':'Показати рух';if(preview)msg(step.help||step.text)};
  if(step.setup)step.setup(pass);
  if(step.kind==='form')return;
  const showFinger=p=>{finger.style.left=p.x+'%';finger.style.top=p.y+'%';finger.style.display='block'};
  const valid=(p,q,r)=>distance(p,q)<=r;
  const reset=()=>{down=null;finger.style.display='none';cancelAnimationFrame(anim);if(step.cancel)step.cancel()};
  const dragAngle=e=>{const r=surface.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  surface.onpointerdown=e=>{
   if(!e.isPrimary||finished||down||e.button!==0||stage.hasAttribute?.('aria-busy'))return;
   surface.setPointerCapture(e.pointerId);
   down={...coord(e),t:performance.now(),ptr:e.pointerId,angle:dragAngle(e),rad:0};
   if(step.kind==='turn')return;
   showFinger(down);
   if(step.ms){
    const ring=()=>{if(!down)return;const f=Math.min(1,(performance.now()-down.t)/step.ms);finger.style.setProperty('--arc',f*360+'deg');if(f<1)anim=requestAnimationFrame(ring);else navigator.vibrate?.(12)};
    ring()
   }
  };
  surface.onpointermove=e=>{
   if(!down||down.ptr!==e.pointerId)return;
   if(step.kind==='turn'){
    const a=dragAngle(e),diff=a-down.angle;down.angle=a;
    const delta=Math.atan2(Math.sin(diff),Math.cos(diff));
    if(Math.abs(delta)<1.6)step.rotate(delta);
    return
   }
   const p=coord(e);showFinger(p);
   if(step.ms&&distance(p,[down.x,down.y])>13)down.lost=true;
   if(step.move)step.move(down,p)
  };
  surface.onpointercancel=reset;
  surface.onpointerup=e=>{
   if(finished||!down||down.ptr!==e.pointerId)return;
   const from=down,p=coord(e),dt=performance.now()-from.t;reset();
   if(step.custom)return step.custom(from,p,dt,pass);
   if(!valid(from,step.a,step.r||12))return error(step.miss||'Перевір орієнтир. '+step.text);
   if(step.b&&!valid(p,step.b,step.r2||16))return error(step.short||'Доведи рух до цілі. '+step.text);
   if(!step.b&&(from.lost||!valid(p,step.a,step.r||12)))return error('Дотик змістився. '+step.text);
   if(step.ms&&dt<step.ms-40)return error('Дочекайся повного кільця. '+step.text);
   pass()
  };
  if(step.pad)stage.onpointerdown=()=>msg(step.text);
 }
 if(key===1)return tourniquet({show,error,pin,point});
 const tap=(img,goal,text,x,y,extra={})=>({img,goal,text,a:[x,y],...extra});
 const hold=(img,goal,text,x,y,ms,extra)=>tap(img,goal,text,x,y,{ms,...extra});
 const drag=(img,goal,text,x,y,u,v,extra)=>tap(img,goal,text,x,y,{b:[u,v],...extra});
 const sweep=(img,goal,text,x,y,u,v,cls)=>drag(img,goal,text,x,y,u,v,{overlay:'<i class="cloth '+cls+'"></i>',move:(from,p)=>{$('.cloth').style.width=Math.max(6,Math.min(v-x,p.x-x))+'%'},cancel:()=>{$('.cloth').style.width='7%'}});
 const call=(img,goal,text)=>hold(img,goal,text,16,83,750,{overlay:pin(16,83,'103','phone'),state:'Імітація виклику',info:'0,75 с',miss:'Утримуй зелену кнопку 103. Реального виклику не буде.'});
 const assess=(img,goal,x,y)=>hold(img,goal,'Утримуй палець над грудною кліткою. Спостерігай за диханням до 10 секунд.',x,y,1300,{state:'Дихання',info:'Час у грі скорочено',r:17});
 const stories={
  8:[[
   hold(10,'Ти в укритті. Попереду поранений. Підходити небезпечно.','Утримуй зв’язок, щоб попросити про самодопомогу й викликати підтримку.',17,82,950,{overlay:pin(17,82,'Зв’язок','phone'),r:16,miss:'Не залишай укриття під прямою загрозою. Скористайся зв’язком.'}),
   drag(11,'Поранений відповідає. Пауза в обстрілі ще не означає безпеки.','Передай координати. Перетягни мітку з укриття на пораненого.',14,84,88,21,{overlay:pin(14,84,'⌖','phone'),miss:'Залишайся в укритті. Для передачі точки почни з мітки внизу ліворуч.',short:'Людина біля стіни праворуч угорі. Передай її місце команді.'}),
   hold(12,'Група перемістила пораненого в укриття. Оглянь на масивну кровотечу.','Знайди пляму, що збільшується, і притисни місце кровотечі.',78,69,1200,{state:'M · Масивна кровотеча',overlay:'<i class="flow thigh"></i>',miss:'Поки триває масивна кровотеча, зосередься на її джерелі.'}),
   tap(12,'Напарник наклав турнікет, кровотеча зупинилася, час записано.','Торкнись обличчя, щоб звернутися до пораненого й оцінити відповідь.',14,52,{state:'A · Дихальні шляхи'}),
   {...assess(12,'Відповідає чітко. Перевір рухи грудної клітки й ознаки поранень.',34,62),state:'R · Дихання'},
   hold(12,'Дихає рівномірно. Ран грудей не видно. Перевір інші кровотечі та стан кровообігу.','Кровотеч більше немає. Утримуй дотик на зап’ястку неушкодженої руки.',57,87,1050,{state:'C · Кровообіг',r:15}),
   sweep(12,'Пульс слабкий. Людина на ношах, голову оглянуто. Запобігай втратам тепла.','Проведи термоковдру від плечей до ніг. Обличчя й турнікет лиши відкритими.',24,62,70,66,'rescue'),
   hold(13,'Бригада прибула. Повторно перевірено дихання й зупинку кровотечі.','Утримуй зв’язок для передачі механізму травми, ушкоджень, стану, проведених дій і часу.',17,83,850,{overlay:pin(17,83,'Звіт','phone'),state:'H · Тепло і травма голови'})
  ],'Пораненого передано бригаді. Повернися до М при новій масивній кровотечі. Окремо відпрацюй турнікет у наступній вправі.'],
  2:[[
   hold(1,'Навчальний блок імітує глибоку рану пахової ділянки. Місце безпечне, 103 викликано, рукавички на руках.','Притисни джерело масивної кровотечі й утримуй до заповнення кільця.',52,57,950),
   ...[1,2,3].map(i=>drag(1,'Тиск не допоміг. Працюй гемостатичною марлею, утримуючи тиск на джерело.','Веди марлю від пальців углиб порожнини. Щільно заповни її від дна.',31,39,52,57,{r:16,r2:12,state:'Тампонування',info:i+' / 3 рухи у грі',overlay:'<i class="gauze" style="width:'+((i-1)*6)+'%"></i>'})),
   hold(1,'Рана щільно заповнена. Для цього гемостатика потрібні 3 хв прямого тиску. Для звичайної марлі — 10 хв.','Притискай без перерви. У грі 3 секунди імітують 3 хвилини.',52,57,3000,{overlay:'<i class="gauze" style="width:22%"></i>'}),
   tap(1,'Час тиску минув. Перевір, чи не просочується кров.','Торкнись марлі для огляду без виймання.',52,57,{overlay:'<i class="gauze" style="width:22%"></i>'})
  ],'Кровотеча припинилася. Зафіксуй пов’язкою та контролюй стан. При поновленні кровотечі повтори тампонування за можливості або підтримуй прямий тиск до прибуття бригади.'],
  3:[[
   tap(2,'Безпечне місце, рукавички, 103 викликано. Постраждалий при свідомості. Чути свист із рани.','Знайди поранення на одязі для огляду. Рану грудної клітки не тампонують.',86,80,{r:14}),
   drag(2,'Одяг прибрано з ділянки рани, шкіру витерто. Другого отвору немає. Постраждалий робить максимально можливий видих.','Перенеси оклюзійну наліпку знизу ліворуч на проєкцію рани.',18,80,84,79,{overlay:pin(18,80,'Наліпка','phone')}),
   drag(2,'Після накладання пов’язки стан різко погіршився. Дихати значно важче.','Зніми пов’язку, потягнувши її вгору. Повідом диспетчера.',84,79,82,31,{overlay:pin(84,79,'✚','seal'),state:'Різке погіршення'}),
   assess(2,'Диспетчер знає про погіршення. Повторно оціни дихання.',60,74)
  ],'Дихання збережене. Надай зручне положення та спостерігай до прибуття ЕМД. У цій вправі відпрацьовано дії за порядком № 441 для проникної травми грудей.'],
  4:[[
   tap(3,'Безпечно. Дорослий не реагує, нормального дихання немає. Свідок телефонує 103 і несе АЗД.','Визнач місце компресій у центрі грудної клітки на нижній половині грудини.',51,69,{r:9,miss:'Змісти руки до середини грудної клітки на нижню половину грудини.'}),
   tap(3,'Працюй без вдихів у цьому сценарії, захисної маски немає. Глибина на манекені 5–6 см із повним розправленням.','Зроби серію натискань по центру в темпі 100–120/хв.',51,69,{r:12,beat:30}),
   tap(3,'Напарник продовжує компресії. Автоматичний зовнішній дефібрилятор поруч.','Увімкни АЗД зеленою кнопкою і слухай його команди.',6,46,{r:9}),
   drag(3,'Оголена грудна клітка суха. Керуйся схемами на електродах.','Перенеси перший електрод знизу ліворуч під праву ключицю людини.',12,85,34,53,{overlay:pin(12,85,'1','seal'),r2:10}),
   drag(3,'Напарник продовжує натискання, поки наклеюєш електроди.','Другий електрод веди на лівий бік грудної клітки під пахву.',12,85,79,76,{overlay:pin(34,53,'1','seal')+pin(12,85,'2','seal'),r2:12}),
   {img:3,kind:'form',goal:'АЗД аналізує ритм. Усі відійшли.',text:'Відпусти екран. Не торкайся постраждалого під час аналізу.',overlay:pin(34,53,'1','seal')+pin(79,76,'2','seal'),state:'Аналіз ритму',setup(pass){const wait=()=>{clearTimeout(clock);clock=setTimeout(pass,2200)};stage.onpointerdown=()=>{clearTimeout(clock);error('Контакт заважає аналізу. Відпусти екран.')};stage.onpointerup=stage.onpointercancel=wait;wait()}},
   tap(3,'АЗД рекомендує розряд. Вголос попередь присутніх і переконайся, що ніхто не торкається людини.','Натисни помаранчеву кнопку розряду на АЗД.',6,53,{r:8,overlay:pin(34,53,'1','seal')+pin(79,76,'2','seal')}),
   tap(3,'Розряд виконано. Негайно віднови СЛР.','Зроби перше натискання по центру грудної клітки.',51,69,{r:10,overlay:pin(34,53,'1','seal')+pin(79,76,'2','seal')})
  ],'СЛР відновлено. Продовжуй за командами АЗД до появи явних ознак життя, передачі бригаді, виснаження чи небезпеки. За наявності навичок і засобів захисту чергуй 30 компресій із 2 вдихами.'],
  5:[[
   tap(4,'Дорослий при свідомості, не може говорити, дихати чи ефективно кашляти. Свідок викликає 103.','Підтримай нахилену вперед людину, торкнувшись плеча.',67,42,{r:17}),
   ...[1,2,3].map(i=>drag(4,'Тяжка обструкція. Після кожного поштовху перевіряй, чи відновилося дихання.',(i===1?'Виконай ковзний поштовх між лопатками основою долоні.':'Перешкода залишається. Повтори поштовх між лопатками.')+' Проведи від середини спини до плечей.',47,62,60,44,{r:14,r2:13,state:'Поштовх по спині',info:i+' з максимум 5'})),
   tap(4,'Стороннє тіло вийшло. Чоловік говорить і дихає. Припини поштовхи.','Торкнись обличчя, щоб перевірити відповідь і продовжити спостереження.',84,36,{miss:'Перешкоду усунуто, поштовхи вже не потрібні. Перевір контакт.'})
  ],'Прохідність відновилася після третього поштовху. Якщо до 5 поштовхів по спині не допомогли, у цього дорослого виконай до 5 абдомінальних і чергуй. При втраті свідомості переходь до СЛР.'],
  6:[[
   assess(5,'Місце безпечне. Дорослий не реагує. Ознак травми немає. Дихальні шляхи відкриті.',31,49),
   call(5,'Дихає нормально. Повідом диспетчера про непритомність.','Утримуй кнопку виклику. Увімкни гучний зв’язок.'),
   drag(5,'Ти біля нижнього краю кадру. Дальня рука вгорі.','Відведи ближню руку під прямим кутом до тулуба долонею догори.',48,68,22,90),
   drag(5,'Ближню руку відведено. Тепер підтримай голову.','Веди тильну сторону дальньої кисті до ближньої щоки.',48,34,10,53),
   drag(5,'Тримай кисть біля щоки. Зігни дальню ногу в коліні, постав стопу на опору.','Потягни дальнє коліно до себе, щоб повернути людину на бік.',68,42,64,79),
   hold(5,'Людина вже на боці. Кадр показує початкові орієнтири. Верхня нога зігнута.','Познач голову для обережного розгинання. Спрямуй рот донизу й контролюй дихання.',9,48,900)
  ],'Стеж за диханням до прибуття бригади. Якщо нормальне дихання зникне, поверни людину на спину на тверду поверхню й починай СЛР.'],
  7:[[
   call(6,'Місце безпечне. Кровотечу зупинено. Жінка бліда, шкіра холодна, слабкість.','Утримуй кнопку 103, щоб повідомити про підозру на шок.'),
   assess(6,'Жінка при свідомості, лежить на спині. Рухати її не потрібно.',36,78),
   hold(6,'Дихання збережене. Ковдра вже на місці.','Утримуй край ковдри біля плеча, щоб закріпити її, не закриваючи обличчя.',47,71,950,{r:18}),
   tap(6,'Вона знову звертається до тебе.','Торкнись обличчя для повторної перевірки свідомості.',24,54,{r:16})
  ],'Підтримуй контакт і тепло. Контролюй стан, при змінах повторно телефонуй 103. Не давай їсти або пити.'],
  9:[[
   tap(7,'Ти за межами проїзної частини. До машин наближатися небезпечно.','З безпечного місця знайди й познач обидва пошкоджені авто в зоні зіткнення.',47,62,{r:23}),
   call(7,'Дві машини, є постраждалі. Адреса відома.','Утримуй 103 для передачі адреси, кількості машин, небезпек та інформації про людей.'),
   drag(7,'Рятувальники перекрили рух. В одній машині заблоковано людину.','Передай свідку біля лівого краю завдання зустріти бригаду. Проведи від авто до свідка.',68,57,11,44,{r:21}),
  ],'Місце передано диспетчеру. Дій за його вказівками. Не переміщуй травмованих без потреби. Оцінюй небезпеку повторно.'],
  splint:[[
   hold(8,'Закрита травма гомілки. Безпечно, 103 викликано. Помічник підтримує ногу. Ти навчений шинування.','Перевір пульс на тилі стопи. Утримуй палець на ділянці підйому.',89,36,1000,{r:13}),
   sweep(8,'Пульс є. Не випрямляй кінцівку. Шина має охопити коліно й гомілковостопний суглоб.','Проведи шину від стегна за лівим краєм кадру вздовж гомілки до стопи.',8,71,92,71,'splint'),
   tap(8,'Верхній ремінь на стегні за межами кадру вже зафіксовано.','Закріпи нижній ремінь над щиколоткою, поза зоною травми.',74,56,{overlay:'<i class="cloth splint full"></i>'}),
   hold(8,'Обидва суглоби зафіксовані.','Повторно перевір пульс на тилі стопи.',89,36,1000,{overlay:'<i class="cloth splint full"></i><i class="binding"></i>'})
  ],'Пульс збережений. Оціни чутливість і колір шкіри, повідом бригаду про зміни.'],
  warm:[[
   sweep(5,'Людина на холодній поверхні, дихає, при свідомості, травм немає. 103 викликано.','З помічником обережно розмісти килимок. Проведи вздовж нижнього краю тіла зліва направо.',8,75,92,75,'mat'),
   sweep(5,'Під тілом теплоізоляція. Одяг сухий.','Розгорни ковдру від плечей до стоп. Залиш обличчя відкритим.',20,49,91,50,'blanket')
  ],'Захищено від втрати тепла. Не розтирай кінцівки. Контролюй свідомість і дихання.'],
  shelter:[[
   tap(9,'Офіційно повідомлено про радіаційну аварію. Ти вже всередині.','Щільно зачини вікно.',18,35,{r:22}),
   tap(9,'Вікно закрите. Є приплив зовнішнього повітря.','Вимкни систему припливної вентиляції.',79,14,{r:18}),
   tap(9,'Приплив перекрито.','Зачини зовнішні двері.',87,59,{r:19}),
   tap(9,'Двері закрито. Тримайся подалі від вікон.','Знайди радіо для офіційних сповіщень.',15,88,{r:15})
  ],'Залишайся в укритті й стеж за офіційними вказівками. Калію йодид приймай лише за офіційним розпорядженням.'],
  burn:[[
   tap(0,'Невеликий термічний опік плеча дорослого. Умовне позначення на руці. Джерело тепла усунуто, 103 викликано.','Познач ділянку опіку.',36,45,{r:14}),
   hold(0,'Опік менший за долоню. Прикраси й вільний одяг прибрано. Прилиплу тканину не відривай.','Утримуй потік прохолодної води над опіком. У грі 4 секунди імітують 20 хвилин.',36,45,4000,{r:15,overlay:'<i class="water"></i>',state:'Охолодження без льоду'}),
   drag(0,'Охолодження завершено. Зігрівай решту тіла.','Перенеси чисту неприлипаючу пов’язку на охолоджену ділянку без тиску.',71,80,36,45,{overlay:pin(71,80,'Пов’язка','seal')})
  ],'Малий опік охолоджено і прикрито. Не використовуй лід чи олію, не проколюй пухирі.'],
  crush:[[
   call(7,'Нога затиснута в авто. Відомо, що минуло 25 хв. Безпосередньої загрози для життя від місця події немає.','Виклич ЕМД і рятувальників, передай тривалість стискання.'),
   hold(7,'Бригада прямує до вас. Постраждалий відповідає.','Утримуй зв’язок із постраждалим через вікно правого авто. Не звільняй ногу самостійно.',83,44,1100,{r:17}),
   call(7,'Людина стала сонливою, дихання збережене.','Повторно зв’яжися з диспетчером і передай зміну стану.')
  ],'За тривалого здавлення в цій безпечній ситуації чекай на рятувальників. Стеж за диханням і свідомістю.'],
  stress:[[
   hold(12,'Укриття. Фізичні загрози вже усунено. Поранений тремтить і розгублений.','Звернися спокійно, представся і запитай дозволу бути поруч. Утримуй значок розмови.',18,83,900,{overlay:pin(18,83,'Контакт','phone')}),
   hold(12,'Людина погодилася. Дай час відповісти, не вимагай розповіді про подію.','Утримуй зв’язок, щоб вислухати й визначити нагальну потребу.',18,83,1600,{overlay:pin(18,83,'Слухаю','phone')}),
   drag(12,'Поранений просить покликати напарника.','Проведи від пораненого до члена команди, щоб передати прохання за згодою.',13,53,60,23,{r:16})
  ],'Контакт встановлений. Повідомляй тільки відоме, уникай обіцянок і продовжуй стежити за фізичним станом.']
 };
 const [steps,summary]=stories[key];let index=0;
 function next(){
  if(finished)return;
  if(index===steps.length)return end(summary);
  const step=steps[index];step.at=index;step.total=steps.length;
  if(step.beat){
   const times=[];step.info='0 / 30';step.state='Компресії';
   step.custom=(from,p,dt,pass)=>{
    if(distance(from,step.a)>step.r||distance(p,step.a)>step.r)return error('Руки змістилися від центру грудної клітки.');
    const t=performance.now();times.push(t);
    const n=times.length,j=Math.max(0,n-6),bpm=n>1?Math.round((n-1-j)*60000/(t-times[j])):0;
    $('#counter').textContent=n+' / 30';
    msg(bpm?bpm+' / хв · '+(bpm<100?'Прискорся':bpm>120?'Сповільнись':'Тримай темп'):'Почали. Дай грудній клітці розправитися.');
    if(n===30){
     const mean=29*60000/(t-times[0]);
     if(mean<100||mean>120||times.some((v,i)=>i&&v-times[i-1]>1500)){
      times.length=0;$('#counter').textContent='0 / 30';return error('Темп '+Math.round(mean)+'/хв або довга пауза. Повтори 30 натискань рівно зі швидкістю 100–120/хв.')
     }
     pass()
    }
   }
  }
  show(step,()=>{index++;navigator.vibrate?.(12);next()})
 }
 next()
}

// Pressure and blood flow are qualitative game states, never a prescription of turns or force.
function tourniquet({show,error,pin,point}){
 const now=()=>new Date().toTimeString().slice(0,5);
 const variants=['Один турнікет','Потрібен другий','Після перенесення','Два не допомогли','Пульс зберігся'];
 let mode=examToken?1:users.load('variant',1),second=false,phase='place',rotation=0,flow=true,attempt=0,clock='',recorded=[],moved=false,idx=0;
 const x=()=>second?18:25;
 const cuff=(n,locked)=>'<i class="cuff '+(locked?'locked':'')+'" style="left:'+n+'%"><i></i><em></em><b></b></i>';
 const panel=()=>'<div id="pad" aria-label="Вороток"><div class="strap"><i></i></div><div class="clip"></div><div class="rod"><i></i></div></div>';
 const signs=()=>flow?'Кровотеча триває':'Свіжої крові не видно';
 function render(why=''){
  const ready=phase==='place',turning=phase==='turn',two=second||mode===1||mode===2||mode===3||mode===4;
  const full=mode===3||(!second&&mode===1);
  const label=second?'Турнікет 2':'Турнікет 1';
  const hud=()=>'<span class="vitals '+(flow?'red':'')+'">'+signs()+'</span>';
  const step={img:0,at:Math.min(idx,two?16:7),total:two?17:8,state:label,info:hud(),goal:why||'Рана на плечі. Місце безпечне. 103 викликано. Прямий тиск і тиснуча пов’язка не зупинили кровотечу.',
   overlay:(second?cuff(25,true):'')+(!ready?cuff(x(),['pulse','time','inspect','rescue'].includes(phase)):'')+'<i class="flow '+(flow?'':'dry')+'"></i>'};
  const advance=(p,t='')=>{idx++;phase=p;render(t)};
  const extra=t=>{second=true;attempt=0;rotation=0;flow=true;advance('place',t)};
  const resolved=()=>{if(!second&&mode===2&&!moved){moved=true;flow=true;advance('inspect','Після перенесення на ноші перевір ефективність турнікета ще раз.')}else if(phase!=='inspect')advance('inspect','Перед передачею бригаді повторно оціни рану після переміщення.')};
  const report=()=>{users.set('variant',[1,2,4,0,3][mode]);end('Час накладання — '+recorded.join(' і ')+'. '+(mode===3?'Кровотечу стримує прямий тиск. Утримуй його до передачі бригаді.':'Кровотечу зупинено. Після переміщень перевіряй знову.')+' Залиш турнікети видимими. Не послаблюй і не знімай їх до огляду медиком. Передай час кожного турнікета.')};
  if(ready){
   step.text=second?'Перенеси другий турнікет впритул вище першого, у бік тулуба. Перший залишається на місці.':'Перетягни турнікет із нижнього краю на плече на 5–7 см вище рани, у бік тулуба.';
   step.overlay+=pin(61,82,'<i></i>CAT '+(second?2:1),'ticket')+pin(14,13,'До тулуба ←','anatomy');
   step.a=[61,82];step.b=[x(),50];step.help='Почни на чорному ремені. Центр смуги має бути між раною і тулубом.';
   step.move=(from,p)=>{if(Math.hypot(from.x-61,from.y-82)<19)$('.ticket').style.cssText=point(p.x,p.y)};
   step.cancel=()=>$('.ticket').style.cssText=point(61,82);
   step.custom=(from,p,dt,pass)=>{
    if(Math.abs(from.x-61)>19||Math.abs(from.y-82)>14)return msg('Візьми чорний ремінь унизу та перетягни на руку.');
    if(p.y<34||p.y>66)return error('Ремінь опинився поза рукою. Перенеси його на плече.');
    if(p.x>39&&p.x<49)return error('Це ліктьовий суглоб. Не накладай турнікет на суглоб.');
    if(p.x>=31)return error('Турнікет на рані або нижче. Кровотеча триває. Рухайся до тулуба.');
    if(Math.abs(p.x-x())>(second?4.4:4.8))return error(second?'Ремені не повинні перекриватися. Постав другий поруч з першим ближче до тулуба.':'Для видимої рани орієнтир — 5–7 см вище, не на одязі.');
    advance('pull')
   };
   if(!second&&!examToken){
    step.controls='<label class="variant">Сценарій<select id="case">'+variants.map((n,i)=>'<option value="'+i+'" '+(i===mode?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
    step.setup=()=>{$('#case').onchange=e=>{mode=+e.target.value;users.set('variant',mode);render()}};
   }
  }else if(phase==='pull'){
   step.goal='Стрічка заведена в пряжку. Вибери слабину й щільно зафіксуй липучку до обертання воротка.';
   step.text='Потягни червоний кінчик ременя вправо до краю кадру.';
   step.overlay+='<i id="tail" style="left:'+x()+'%"></i>';
   step.a=[x()+17,52];step.b=[86,52];step.r=18;step.r2=20;step.short='Стрічка провисає. Так вороток може вичерпати хід без зупинки кровотечі. Потягни щільніше.';
   step.move=(from,p)=>{$('#tail').style.width=Math.max(17,p.x-x())+'%'};step.cancel=()=>$('#tail').style.width='17%';
  }else if(turning){
   step.goal=why||'Крути вороток до зупинки кровотечі. Кількість рухів у грі умовна.';
   step.text='Веди пальцем по колу навколо осі воротка внизу. Стеж за кровотечею.';
   step.controls=panel();step.kind='turn';step.pad=true;step.noHint=true;
   let direction=0;
   const limit=(attempt?0.83:1.42)*Math.PI;
   step.rotate=d=>{
    if(!direction&&Math.abs(d)>.005)direction=Math.sign(d);
    rotation=Math.min(limit,Math.max(0,rotation+d*direction));
    $('.rod').style.transform='rotate('+rotation*direction+'rad)';
    flow=rotation<limit||full;
    $('.flow').classList.toggle('dry',!flow);
    $('#counter').innerHTML=hud();
    if(rotation>=limit)msg(flow?'Вороток дійшов до межі, кров іде. Зафіксуй його й продовжуй допомогу.':'Кровотечі не видно. Зафіксуй вороток.');
   };
   step.custom=()=>{
    if(rotation<limit){msg('Кров іще йде. Продовжуй крутити по колу.');return}
    if(!clock)clock=now();advance('clip')
   }
  }else if(phase==='clip'){
   step.goal='Вороток натягнутий. Якщо не вкласти його в кліпсу, він розкрутиться.';
   step.text='Веди позначений кінець воротка на руці в кліпсу внизу ременя.';
   step.overlay+='<i class="lockEnd" style="'+point(x()+15,48)+'"></i><i class="latch" style="'+point(x(),65)+'"></i>';
   step.a=[x()+15,48];step.b=[x(),65];step.r=16;step.r2=13;
   step.move=(a,p)=>{$('.lockEnd').style.cssText=point(p.x,p.y)};
   step.custom=(from,p)=>{
    if(Math.hypot(from.x-x()-15,from.y-48)>16||Math.hypot((p.x-x())*1.4,p.y-65)>13){
     rotation=0;flow=true;phase='turn';render('Вороток вислизнув, тиск втрачено. Повторно затягни та зафіксуй його.');
     return error('Вороток розкрутився. Кровотеча триває. Крути знову.')
    }
    advance('secure')
   }
  }else if(phase==='secure'){
   step.goal='Вороток у кліпсі. Закрий фіксувальну стрічку, не послаблюючи натяг.';
   step.text='Проведи білу стрічку через кліпсу зліва направо.';
   step.overlay+=pin(x()-7,61,'TIME','tape');step.a=[x()-7,61];step.b=[x()+9,61];step.r=15;
   step.r2=13;step.move=(a,p)=>{$('.tape').style.left=p.x+'%'};step.cancel=()=>$('.tape').style.left=x()-7+'%';
  }else if(phase==='pulse'){
   step.goal='Свіжої крові не видно. У цій вправі ти навчений перевіряти дистальний пульс.';
   step.text='Утримуй дотик на зап’ястку біля основи великого пальця.';
   step.a=[73,47];step.ms=1200;step.r=13;step.miss='Перейди нижче турнікета, на зап’ясток з боку великого пальця.';
  }else if(phase==='time'){
   step.goal=why||'Турнікет зафіксовано. Запиши час накладання на видимій стрічці.';
   step.text='Годинник на момент накладання показував '+clock+'. Внеси цей час у форматі ГГХХ.';
   step.kind='form';step.noHint=true;
   step.controls='<form id="stamp"><input inputmode="numeric" type="text" autocomplete="off" maxlength="5" aria-label="Час накладання" placeholder="ГГХХ"><button class="gold">Записати час</button></form>';
   step.setup=()=>{$('#stamp').onsubmit=e=>{
    e.preventDefault();if($('#stamp input').value.replace(':','')!==clock.replace(':',''))return error('Перевір годину і хвилини. Потрібний час '+clock+'.');
    recorded.push(clock);clock='';
        resolved()
   }};
  }else if(phase==='inspect'){
   step.text='Утримуй палець над раною, щоб оглянути її. Не послаблюй ремінь.';
   step.a=[36,46];step.r=14;step.ms=950;
  }else if(phase==='rescue'){
   step.goal='Другий теж не зупинив кровотечу. Напарник повідомляє 103 і фіксує час. Обидва турнікети залишаються на місці.';
   step.text='Здійснюй прямий тиск на рану до передачі бригаді. У грі утримуй 3 секунди.';
   step.a=[36,46];step.ms=3000;step.r=15;
  }
  show(step,()=>{
   if(phase==='pull')return advance('turn');
   if(phase==='secure'){
    if(!flow)return advance('pulse');
    if(second){recorded.push(clock);return advance('rescue')}
    if(!attempt){attempt++;rotation=0;return advance('turn','Кровотеча триває. Додатково затягни перший турнікет без послаблення. Напарник готує другий.')}
    recorded.push(clock);clock='';return extra('Перший затягнуто до межі. Напарник записав час. Кровотеча триває.')
   }
   if(phase==='pulse'){
    if(mode===4&&!second){
     if(!attempt){attempt++;rotation=0;return advance('turn','Пульс зберігся, хоча крові не видно. Збільш тиск без послаблення.')}
     recorded.push(clock);clock='';return extra('Пульс і далі визначається. Напарник записав час. Додай другий турнікет.')
    }
    return advance('time','Кровотечу зупинено. Пульсу на зап’ястку немає. Запиши час.')
   }
   if(phase==='inspect'&&flow)return extra('Кровотеча відновилась. Перший турнікет уже затягнуто до межі. Додай другий.');
   report()
  })
 }
 render()
}

