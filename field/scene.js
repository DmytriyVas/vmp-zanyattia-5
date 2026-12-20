'use strict';
// Each scene uses a photographic background. Coordinates are percentages of its uncropped frame.
function frameStyle(i){
 if(i===0)return "background-image:url(field/limb.webp);aspect-ratio:1.5";
 if(i>=20)return "background-image:url(field/"+mapPhoto(i)+".webp);background-size:201% 201%;background-position:"+((i%4)%2)*100+"% "+Math.floor((i%4)/2)*100+"%";
 if(i<0)return "background-image:url(field/m"+(-i)+".webp);background-size:cover;background-position:center";
 const n=i>9?2:3,p=i>9?i-10:i-1;
 return "background-image:url(field/"+(n===2?"rescue":"study")+".webp);background-size:"+n*100+"%;background-position:"+p%(n)*100/(n-1)+"% "+Math.floor(p/n)*100/(n-1)+"%";
}
function gestureDemo(a,b){
 if(!b)return '';
 return `<i class="demonstrate" style="--fromX:${a[0]}%;--fromY:${a[1]}%;--toX:${b[0]}%;--toY:${b[1]}%"></i>`
}
const loadedScenes=new Set();
function watchAsset(node,i){
 const asset='field/'+mapPhoto(i)+'.webp';
 if(typeof Image==='undefined'||loadedScenes.has(asset))return;
 const img=new Image();
 node.setAttribute('aria-busy','true');
 const pending=setTimeout(()=>{if(node.isConnected&&node.hasAttribute('aria-busy'))node.setAttribute('data-loading','Завантажую сцену…')},300);
 img.onload=()=>{clearTimeout(pending);loadedScenes.add(asset);node.removeAttribute('aria-busy');node.removeAttribute('data-loading')};
 img.onerror=()=>{clearTimeout(pending);if(node.isConnected){
  stop();$('#board').innerHTML='<div class="retryAsset">Немає зображення. Перевір інтернет.<button id="retryScene">Завантажити ще раз</button></div>';
  $('#retryScene').onclick=route
 }};
 img.src=asset
}
function instruction(step,k){
 if(!examToken||step.kind==='form'||step.kind==='turn'||step.beat||step.state==='СЛР')return step.text;
 if(k===4){
  return ['Познач місце для натискань.','Почни компресії.','Підготуй прилад до роботи.','Розмісти електрод 1 за схемою АЗД.','Розмісти електрод 2 за схемою АЗД.','Відійди від постраждалого.','Дій за командою АЗД.','Дій після команди АЗД.'][step.at]||step.text
 }
 if(k===1)return step.test||step.text;
 if(k==='splint')return ['Перевір кровообіг перед фіксацією. Утримуй дотик.','Розмісти шину одним рухом уздовж кінцівки.','Визнач місце для дистального ременя.','Повторно перевір кровообіг. Утримуй дотик.'][step.at];
 if(k==='warm')return step.at?'Накрий постраждалого одним рухом.':'Розгорни килимок під тілом уздовж нижнього краю.';
 return step.text
}

function fieldMission(skill=key,finish=end,kind=null){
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
  return gestureDemo(a,b)+pin(...a,b?'1':'◎','tip')+(b?'<i class="line" style="'+point(...a)+'width:'+Math.hypot(x,y)+'%;transform:rotate('+Math.atan2(y,x)+'rad)"></i>'+pin(...b,'2','tip'):'')
 }
 function show(step,pass){
  clearTimeout(clock);cancelAnimationFrame(anim);down=null;preview=false;
  action=step;goal.textContent=step.goal;msg(instruction(step,skill));dots(step.at,step.total);if(step.section)$("#advance").textContent=step.section;
  board.innerHTML='<div class="frame '+(step.img===0?'limb':'')+'" style="'+frameStyle(step.img)+'" role="group" aria-label="'+clean(step.label||step.goal)+'">'+
   (step.overlay||'')+'<div id="clue"></div><i id="trail"></i><i id="finger"></i></div><div class="console"><div class="hud"><span><i></i>'+(step.state||'Практика')+'</span><b id="counter">'+(step.info||'')+'</b></div>'+
   (step.controls||'')+
   (examToken||step.noHint?'':'<button class="guide" id="motion">Показати рух</button>')+'</div>';
  stage=$('.frame');
  root.classList.toggle('resus',skill===4);
  root.classList.toggle('withUnit',!!step.controls?.includes('aedUnit'));
  watchAsset(stage,step.img);
  const surface=step.pad?$('#pad'):stage, finger=$('#finger');
  if($('#motion'))$('#motion').onclick=()=>{preview=!preview;$('#clue').innerHTML=preview?hint():'';$('#motion').textContent=preview?'Приховати підказку':'Показати рух';if(preview){if(!step.usedHint){step.usedHint=true;coach()}msg(step.help||step.text)}};
  if(step.setup)step.setup(pass);
  if(step.kind==='form')return;
  const showFinger=p=>{finger.style.left=p.x+'%';finger.style.top=p.y+'%';finger.style.display='block'};
  const valid=(p,q,r)=>distance(p,q)<=r;
  const reset=()=>{down=null;finger.style.display='none';if($('#trail'))$('#trail').style.width='0';cancelAnimationFrame(anim);if(step.cancel)step.cancel()};
  const dragAngle=e=>{const r=surface.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  surface.onpointerdown=e=>{
   if(!e.isPrimary||finished||down||e.button!==0||stage.hasAttribute?.('aria-busy'))return;
   surface.setPointerCapture(e.pointerId);
   down={...coord(e),t:performance.now(),ptr:e.pointerId,angle:dragAngle(e),rad:0};
   if(step.kind==='turn')return;
   showFinger(down);
   if(step.ms){
    const ring=()=>{if(!down)return;const f=Math.min(1,(performance.now()-down.t)/step.ms);finger.style.setProperty('--arc',f*360+'deg');
     if(step.essential)$('#counter').textContent=Math.ceil((1-f)*step.ms/1000)+' с у грі';if(f<1)anim=requestAnimationFrame(ring);else navigator.vibrate?.(12)};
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
   if(step.move)step.move(down,p);
   else if(step.b&&valid(down,step.a,step.r||12)){
    const trail=$('#trail');if(!trail)return;
    const dx=p.x-down.x,dy=(p.y-down.y)/(step.img===0?1.5:1);
    trail.style.cssText=point(down.x,down.y)+'width:'+Math.hypot(dx,dy)+'%;transform:rotate('+Math.atan2(dy,dx)+'rad)'
   }
  };
  surface.onpointercancel=reset;
  surface.onpointerup=e=>{
   if(finished||!down||down.ptr!==e.pointerId)return;
   const from=down,p=coord(e),dt=performance.now()-from.t;reset();
   if(step.custom)return step.custom(from,p,dt,pass);
   if(!valid(from,step.a,step.r||12))return error(step.miss||'Перевір орієнтир. '+instruction(step,skill));
   if(step.b&&!valid(p,step.b,step.r2||16))return error(step.short||'Доведи рух до цілі. '+instruction(step,skill));
   if(!step.b&&(from.lost||!valid(p,step.a,step.r||12)))return error('Дотик змістився. '+step.text);
   if(step.essential&&dt<step.ms-40)return error('Тиск перервано. Віднови його та утримуй без відриву до завершення відліку.');
   if(step.ms&&dt<step.ms-40)return msg('Дочекайся повного кільця. '+instruction(step,skill));
   pass()
  };
  if(step.pad)stage.onpointerdown=()=>msg(step.text);
 }
 if(skill===1)return tourniquet({show,error,pin,point,finish,kind});
 const tap=(img,goal,text,x,y,extra={})=>({img,goal,text,a:[x,y],...extra});
 const hold=(img,goal,text,x,y,ms,extra)=>tap(img,goal,text,x,y,{ms,...extra});
 const drag=(img,goal,text,x,y,u,v,extra)=>tap(img,goal,text,x,y,{b:[u,v],...extra});
 const sweep=(img,goal,text,x,y,u,v,cls)=>drag(img,goal,text,x,y,u,v,{overlay:'<i class="cloth '+cls+'"></i>',move:(from,p)=>{$('.cloth').style.width=Math.max(6,Math.min(v-x,p.x-x))+'%'},cancel:()=>{$('.cloth').style.width='7%'}});
 const call=(img,goal,text)=>hold(img,goal,text,16,83,750,{overlay:pin(16,83,'103','phone'),state:'Імітація виклику',info:'0,75 с',miss:'Утримуй зелену кнопку 103. Реального виклику не буде.'});
 const assess=(img,goal,x,y)=>hold(img,goal,'Утримуй палець над грудною кліткою. Спостерігай за диханням до 10 секунд.',x,y,1300,{state:'Дихання',info:'Час у грі скорочено',r:17});
 // The training block shows a junctional wound. Personnel and materials change across attempts.
 function packing(){
  const mode=recall.packing??data('packRound',0)%3;
  remember({packing:mode});
  const fill=n=>`<i class="gauze" style="width:${n}%"></i>`;
  const wet=fill(22)+'<i class="seep"></i>';
  const steps=[hold(1,'Безпечно, рукавички на руках. Свідок телефонує 103. На тренувальному блоці імітація масивної кровотечі в паху.','Притисни джерело кровотечі й утримуй до повного кільця.',52,57,1000,{r:13})];
  function pack(second,plain){
   const material=plain?'марлевий бинт':'гемостатична марля',minutes=plain?10:3;
   for(let j=0;j<3;j++){
    const w=j*6;
    steps.push(drag(1,(second?'Повторне тампонування. ':'Помічник пояснив дії постраждалому. ')+'Матеріал — '+material+'. Зберігай тиск на джерело.',
     'Веди матеріал від пальців углиб рани. Щільно заповни порожнину від дна.',31,39,52,57,
     {r:16,r2:11,state:second?'Повторно':'Тампонування',info:(j+1)+' / 3 рухи у грі',overlay:fill(w),
      move:(a,p)=>{if(Math.hypot(a.x-31,a.y-39)<16)$('.gauze').style.width=w+Math.min(6,Math.max(0,(p.x-31)*.29))+'%'},
      cancel:()=>$('.gauze').style.width=w+'%'}))
   }
   steps.push(hold(1,'Рана заповнена. Зараз використано '+(plain?'звичайний марлевий бинт. Потрібно 10 хвилин':'гемостатичну марлю. Потрібно 3 хвилини')+' прямого тиску.',
     'Притискай без перерви. У цій вправі 1 секунда імітує хвилину.',52,57,minutes*1000,
     {overlay:fill(22),state:'Прямий тиск',info:minutes+' хв у сценарії',r:13,essential:true,log:material+' · '+minutes+' хв тиску'}));
   steps.push(tap(1,'Час тиску минув. Оціни, чи не просочується кров.','Торкнися марлі для огляду, не виймаючи її.',52,57,{overlay:fill(22),r:14}))
  }
  pack(false,mode===1);
  if(mode===0){
   steps.push(hold(1,'Кров просочується крізь матеріал. Напарник передав нову марлю для повторного тампонування.','Негайно віднови прямий тиск. Помічник готує перев’язувальний матеріал.',52,57,1000,{overlay:wet,state:'Кровотеча триває',log:'Виявлено просочування крові. Тиск відновлено.'}));
   pack(true,false)
  }
  if(mode===2){
   steps.push(hold(1,'Кровотеча триває. Повторне тампонування неможливе, іншого матеріалу немає. Бригада вже поруч.','Максимально притискай рану без перерви до передачі бригаді. У грі утримуй 4 секунди.',52,57,4000,{overlay:wet,essential:true,state:'Тиск до передачі',log:'Прямий тиск до передачі бригаді.'}));
   return [steps,'Тиск підтримано до передачі бригаді. Якщо кровотеча триває і є можливість, виконай повторне тампонування.']
  }
  steps.push(drag(1,'Ознак активної кровотечі немає. Не виймай матеріал.','Перенеси пов’язку на заповнену рану. Далі стеж за станом.',85,20,52,57,{overlay:fill(22)+pin(85,20,'Пов’язка','seal'),r:15,log:'Контроль кровотечі та фіксація пов’язки.'}));
  return [steps,'Активна кровотеча зупинена. Контролюй рану після переміщення та передай бригаді, яким матеріалом її затампоновано.']
 }



 // The pictured device and the enlarged controls both operate the same simulator.
 function aedSequence(shock){
  const placement=[[34,53],[79,76]];
  const shell=(state,line,urgent=false)=>`<div class="aedUnit" data-step="${state}">
   <button id="power" aria-label="Живлення АЗД"><svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v9M7 5a9 9 0 1 0 10 0"/></svg></button>
   <div class="aedLCD ${urgent?'hot':''}" aria-live="polite"><small>АЗД · ТРЕНАЖЕР</small><b id="lcdText">${line}</b></div>
   <button id="shock" aria-label="Розряд">${glyph('bolt')}</button>
   </div>`;
  function cable(i,x,y){
   const dx=x-15,dy=y-27;
   return `<i id="wire${i}" class="cable" style="width:${Math.hypot(dx,dy)}%;transform:rotate(${Math.atan2(dy,dx)}rad)"></i>`
  }
  const patch=(i,x,y,loose)=>cable(i,x,y)+pin(x,y,'<b>'+i+'</b><i></i>','electrode e'+i+(loose?' loose':''));
  function placed(n){return placement.slice(0,n).map(([x,y],j)=>patch(j+1,x,y,false)).join('')}
  const front=(mode,line,goal,text,extra={})=>{
   const step={img:3,kind:'form',device:mode,state:'АЗД',goal,text,noHint:true,
    controls:shell(mode,line,mode==='shock'),overlay:placed(mode==='on'?0:2),...extra};
   step.setup=pass=>{
    let locked=false,analysing=false;
    const contacts=new Set();
    const go=()=>{if(!locked&&!finished){locked=true;clearTimeout(clock);pass()}};
    const inactive=()=>error(mode==='on'?'Увімкни прилад перед застосуванням.':'Прилад працює. Не вимикай його до передачі бригаді.');
    const noShock=()=>error(mode==='on'?'Спочатку ввімкни АЗД.':'Потрібна команда приладу. Не натискай кнопку розряду завчасно.');
    $('#power').onclick=mode==='on'?go:inactive;
    $('#shock').onclick=mode==='shock'?go:noShock;
    const contact=e=>{
     if(locked)return;
     const p=coord(e);
     if(p.x<17&&p.y>34&&p.y<63){
      if(p.y<49.5)$('#power').onclick();else $('#shock').onclick();
      return
     }
     if(mode==='clear'){
      contacts.add(e.pointerId);stage.setPointerCapture(e.pointerId);
      clearTimeout(clock);
      if(analysing)$('#lcdText').textContent='Рух · пауза';
      error('Контакт заважає аналізу. Відпусти манекен і переконайся, що всі відійшли.');return
     }
     if(mode==='shock'){
      contacts.add(e.pointerId);stage.setPointerCapture(e.pointerId);
      return error('Контакт із людиною небезпечний під час розряду. Відійди й перевір інших.')
     }
     msg('Кнопки приладу збільшено на панелі керування.')
    };
    stage.onpointerdown=contact;
    if(mode==='clear'){
     const analyze=()=>{
      if(locked||finished||!analysing||contacts.size)return;
      $('#lcdText').textContent='Аналіз ритму';
      msg('Тримайся осторонь. Прилад аналізує ритм.');
      clearTimeout(clock);clock=setTimeout(go,2200)
     };
     $('#clearTeam').onclick=()=>{
      if(contacts.size)return error('Відпусти манекен перед аналізом.');
      if(analysing)return;
      analysing=true;$('#clearTeam').disabled=true;$('#clearTeam').textContent='Усі відійшли';tickSound('beat');analyze()
     };
     stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{if(contacts.delete(e.pointerId))analyze()};
    }else if(mode==='shock'){
     $('#shock').onclick=()=>contacts.size?error('Контакт триває. Розряд заблоковано.'):go();
     stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>contacts.delete(e.pointerId)
    }
   };
   return step
  };
  const pads=placement.map(([x,y],q)=>{
   const i=q+1,label=q?'Другий електрод':'Перший електрод';
   return drag(3,q?'Напарник продовжує компресії. Перший електрод на місці.':'Груди оголені й сухі. Напарник продовжує компресії. Орієнтуйся на схему приладу.',
    q?'Перенеси другий електрод на лівий бік грудної клітки під пахву.':'Перенеси перший електрод під праву ключицю людини.',
    12,85,x,y,{state:'Електроди',info:i+' / 2',r:14,r2:q?11:10,overlay:placed(q)+patch(i,12,85,true),
     controls:shell('pads','Електрод '+i+' / 2'),log:label+' наклеєно.',miss:'Візьми білий електрод унизу ліворуч.',
     short:'Контактна пластина зміщена. Звір положення зі схемою й повтори.',
     move:(from,p)=>{
      if(Math.hypot(from.x-12,from.y-85)>14)return;
      $('.loose').style.cssText=point(p.x,p.y);
      const dx=p.x-15,dy=p.y-27;
      $('#wire'+i).style.cssText='width:'+Math.hypot(dx,dy)+'%;transform:rotate('+Math.atan2(dy,dx)+'rad)'
     },
     cancel:()=>{$('.loose').style.cssText=point(12,85);$('#wire'+i).style.cssText='width:58.1%;transform:rotate(1.622rad)'},
     setup:()=>{
      $('#power').onclick=()=>error('АЗД вже працює. Не вимикай його.');
      $('#shock').onclick=()=>error('Прилад ще не проаналізував ритм. Приклей обидва електроди.')
     }
    })
  });
  const clear=front('clear','Відійти','Електроди наклеєно. АЗД просить усіх відійти для аналізу ритму.','Дай команду напарнику. Переконайся, що ніхто не торкається людини.',{log:'Команда відійшла. АЗД проаналізував ритм.'});
  clear.controls+='<button id="clearTeam">'+glyph('vol')+' Відійти від постраждалого</button>';
  const restart=tap(3,shock?'Розряд виконано. Людина без ознак життя.':'Розряд не рекомендовано. Нормальне дихання не відновилося.',
   'Негайно віднови СЛР. Зроби перше натискання по центру грудної клітки.',51,69,
   {r:10,controls:shell('resume',shock?'Продовжити СЛР':'Без розряду'),overlay:placed(2),
    state:'СЛР',miss:'Без нової команди АЗД розряд не виконують. Віднови компресії.',
    log:'Компресії відновлено.',setup:()=>{
     $('#power').onclick=()=>error('Продовжуй СЛР, залиш АЗД ввімкненим.');
     $('#shock').onclick=()=>error('Немає команди на розряд. Негайно віднови СЛР.')
    }});
  return [
   front('on','Вимкнено','Напарник продовжує компресії. Принесли автоматичний зовнішній дефібрилятор.','Підготуй прилад до роботи. Керуйся його командами.',{log:'АЗД увімкнено без перерви у компресіях.'}),
   ...pads,clear,
   ...(shock?[front('shock','Розряд','АЗД рекомендує розряд. Перевір, що ніхто не торкається людини.','Вголос попередь присутніх. Виконай команду приладу.',{log:'За командою АЗД виконано розряд.'})]:[]),
   restart
  ]
 }


 const stories={
  3:[[
   tap(2,'Безпечне місце, рукавички, 103 викликано. Постраждалий при свідомості. Чути свист із рани.','Знайди поранення на одязі для огляду. Рану грудної клітки не тампонують.',86,80,{r:14}),
   drag(2,'Одяг прибрано з ділянки рани, шкіру витерто. Другого отвору немає. Постраждалий робить максимально можливий видих.','Перенеси оклюзійну наліпку знизу ліворуч на проєкцію рани.',18,80,84,79,{overlay:pin(18,80,'Наліпка','phone')}),
   drag(2,'Після накладання пов’язки стан різко погіршився. Дихати значно важче.','Зніми пов’язку, потягнувши її вгору. Повідом диспетчера.',84,79,82,31,{overlay:pin(84,79,'✚','seal'),state:'Різке погіршення'}),
   assess(2,'Диспетчер знає про погіршення. Повторно оціни дихання.',60,74)
  ],'Дихання збережене. Надай зручне положення та спостерігай до прибуття ЕМД. У цій вправі відпрацьовано дії за порядком № 441 для проникної травми грудей.'],
  4:[[
   tap(3,'Безпечно. Дорослий не реагує, нормального дихання немає. Свідок телефонує 103 і несе АЗД.','Визнач місце компресій у центрі грудної клітки на нижній половині грудини.',51,69,{r:9,miss:'Змісти руки до середини грудної клітки на нижню половину грудини.'}),
   tap(3,'Працюй без вдихів у цьому сценарії, захисної маски немає. Глибина на манекені 5–6 см із повним розправленням.','Зроби серію натискань по центру в темпі 100–120/хв.',51,69,{r:12,beat:30}),
  ],'СЛР відновлено. Продовжуй за командами АЗД до появи явних ознак життя, передачі бригаді, виснаження чи небезпеки. За наявності навичок і засобів захисту чергуй 30 компресій із 2 вдихами.'],
  6:[[
   assess(20,'Місце безпечне. Дорослий не реагує. Ознак травми немає. Дихальні шляхи відкриті.',31,49),
   call(20,'Дихає нормально. Повідом диспетчера про непритомність.','Утримуй кнопку виклику. Увімкни гучний зв’язок.'),
   drag(20,'Ти біля нижнього краю кадру. Дальня рука вгорі.','Відведи ближню руку під прямим кутом до тулуба долонею догори.',51,64,22,87),
   drag(20,'Ближню руку відведено. Тепер підтримай голову.','Веди тильну сторону дальньої кисті до ближньої щоки.',49,31,11,50),
   drag(20,'Тримай кисть біля щоки. Зігни дальню ногу в коліні, постав стопу на опору.','Потягни дальнє коліно до себе, щоб повернути людину на бік.',68,42,64,79),
   hold(21,'Людина вже на боці. Верхня нога зігнута.','Познач голову для обережного розгинання. Спрямуй рот донизу й контролюй дихання.',13,43,900)
  ],'Стеж за диханням до прибуття бригади. Якщо нормальне дихання зникне, поверни людину на спину на тверду поверхню й починай СЛР.'],
  7:[[
   call(6,'Місце безпечне. Кровотечу зупинено. Жінка бліда, шкіра холодна, слабкість.','Утримуй кнопку 103, щоб повідомити про підозру на шок.'),
   assess(6,'Жінка при свідомості, лежить на спині. Травми немає. Дихання в цьому положенні не погіршилося.',36,78),
   hold(6,'Дихання збережене. Напарник підклав валик під ноги до рівня підборіддя й одяг під голову. Дихати так само легко.','Утримуй край ковдри біля плеча, щоб закріпити її, не закриваючи обличчя.',47,71,950,{r:18}),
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
   tap(26,'Невеликий термічний опік передпліччя після розлитого чаю. Джерело тепла усунуто, 103 викликано.','Познач ділянку опіку.',43,56,{r:14}),
   hold(26,'Опік менший за долоню. Прикраси й вільний одяг прибрано. Прилиплу тканину не відривай.','Промивай водою кімнатної температури щонайменше 20 хвилин. У грі утримуй 4 секунди.',43,56,4000,{r:15,overlay:'<i class="water"></i>',state:'Охолодження без льоду'}),
   drag(26,'Охолодження завершено. Зігрівай решту тіла.','Перенеси чисту неприлипаючу пов’язку на охолоджену ділянку без тиску.',71,80,43,56,{overlay:pin(71,80,'Пов’язка','seal')})
  ],'Малий опік охолоджено і прикрито. Не використовуй лід чи олію, не проколюй пухирі.'],
  crush:[[
   call(27,'Нога затиснута в авто. Відомо, що минуло 25 хв. Безпосередньої загрози для життя від місця події немає.','Виклич ЕМД і рятувальників, передай тривалість стискання.'),
   hold(27,'Бригада прямує до вас. Постраждалий відповідає.','Утримуй зв’язок із постраждалим через вікно авто. Не звільняй ногу самостійно.',61,41,1100,{r:17}),
   call(27,'Людина стала сонливою, дихання збережене.','Повторно зв’яжися з диспетчером і передай зміну стану.')
  ],'За тривалого здавлення в цій безпечній ситуації чекай на рятувальників. Стеж за диханням і свідомістю.'],
  stress:[[
   hold(12,'Укриття. Фізичні загрози вже усунено. Поранений тремтить і розгублений.','Звернися спокійно, представся і запитай дозволу бути поруч. Утримуй значок розмови.',18,83,900,{overlay:pin(18,83,'Контакт','phone')}),
   hold(12,'Людина погодилася. Дай час відповісти, не вимагай розповіді про подію.','Утримуй зв’язок, щоб вислухати й визначити нагальну потребу.',18,83,1600,{overlay:pin(18,83,'Слухаю','phone')}),
   drag(12,'Поранений просить покликати напарника.','Проведи від пораненого до члена команди, щоб передати прохання за згодою.',13,53,60,23,{r:16})
  ],'Контакт встановлений. Повідомляй тільки відоме, уникай обіцянок і продовжуй стежити за фізичним станом.']
 };
 const [steps,summary]=skill===2?packing():stories[skill];
 if(kind&&skill===6){steps.splice(0,2);steps[0].goal='Дихання нормальне, травми немає. Свідок викликає 103. Ти біля нижнього краю кадру.'}
 if(skill===4){
  const shock=recall.shock??(kind?!['change','collapse'].includes(kind):(examToken?data('exam',{}).shock!==false:data('aedNext',true)));
  remember({shock});
  steps[0].goal='Дорослий без нормального дихання. Свідок телефонує 103. Далі працюй на тренувальному манекені.';
  steps.push(...aedSequence(shock))
 }
 let index=recall.subStep||0;
 if(index>=steps.length)index=0;
 function next(){
  if(finished)return;
  if(index===steps.length){
   if(skill===2&&!repeating)put('packRound',(recall.packing+1)%3);
   if(skill===4&&!kind&&!examToken&&!repeating)put('aedNext',!data('aedNext',true));
   return finish(summary)
  }
  remember({subStep:index});const step=steps[index];step.at=index;step.total=steps.length;
  if(step.beat){
   const times=[];step.info='0 / 30';step.state='Компресії';
   step.controls='<div class="cadence"><div class="lane"><i></i><b></b></div><strong id="pace">— / хв</strong></div><div class="intervals"></div>';
   if(!examToken)step.controls+='<button class="guide" id="pacemaker" aria-pressed="false">Метроном · 110/хв</button>';
   let metronome;const prior=stop;stop=()=>{clearInterval(metronome);prior()};
   step.setup=()=>{if(!examToken)$('#pacemaker').onclick=()=>{
    const on=!metronome;
    if(on){
     coach();metronome=setInterval(()=>{const m=$('#pacemaker');if(m?.animate)m.animate([{background:'#97ffcb',color:'#092920'},{background:'#263443'}],{duration:375});tickSound('beat')},60000/110)
    }else{clearInterval(metronome);metronome=null}
    $('#pacemaker').textContent=on?'Метроном працює · Вимкнути':'Метроном · 110/хв';
    $('#pacemaker').setAttribute('aria-pressed',String(on))
   }};
   step.custom=(from,p,dt,pass)=>{
    if(distance(from,step.a)>step.r||distance(p,step.a)>step.r)return error('Руки змістилися від центру грудної клітки.');
    const t=performance.now();times.push(t);
    const n=times.length,j=Math.max(0,n-6),bpm=n>1?Math.round((n-1-j)*60000/(t-times[j])):0;
    $('#counter').textContent=n+' / 30';
    $('#pace').textContent=bpm?bpm+' / хв':'— / хв';
    if(n>1)$('.cadence b').style.left=Math.max(0,Math.min(100,(bpm-80)*100/60))+'%';
    const dt2=times[n-1]-times[n-2];
    if(n>1)$('.intervals').insertAdjacentHTML('beforeend','<i class="'+(dt2>=500&&dt2<=600?'good':'off')+'"></i>');
    if(!reduced&&stage.animate)stage.animate([{boxShadow:'inset 0 0 0 3px '+(n===1||dt2>=500&&dt2<=600?'#82efc8':'#ff8763')},{boxShadow:'inset 0 0 0 1px transparent'}],{duration:260});
    msg(bpm?bpm+' / хв · '+(bpm<100?'Прискорся':bpm>120?'Сповільнись':'Тримай темп'):'Почали. Дай грудній клітці розправитися.');
    if(n===30){
     const mean=29*60000/(t-times[0]);
     const good=times.filter((t,i)=>i&&t-times[i-1]>=500&&t-times[i-1]<=600).length;
     if(Math.round(mean)<100||Math.round(mean)>120||good<17||times.some((v,i)=>i&&v-times[i-1]>1250)){
      // The arrival of the AED always advances the scenario, even with imperfect rhythm.
      error('Темп '+Math.round(mean)+'/хв. У цілі '+good+' із 29 інтервалів. Окремо відпрацюй ритм 100–120/хв.');
      remember({rhythmDrill:true})
     }
     logAction('Виконано 30 компресій. Напарник продовжив натискання.');
     clearInterval(metronome);metric('СЛР · '+Math.round(mean)+'/хв, у цілі '+good+' із 29 інтервалів');pass()
    }
   }
  }
  show(step,()=>{if(step.log)logAction(step.log);index++;tickSound();navigator.vibrate?.(12);next()})
 }
 next()
}

// Pressure and blood flow are qualitative game states, never a prescription of turns or force.
function tourniquet({show,error,pin,point,finish,kind}){
 const now=()=>new Date().toTimeString().slice(0,5);
 const variants=['Один турнікет','Потрібен другий','Після перенесення','Два не допомогли','Пульс зберігся'];
 let mode=kind?(kind==='returning'?2:1):examToken?data('exam',{}).catMode??1:recall.initialMode??users.load('variant',1),second=false,phase='place',rotation=0,flow=true,attempt=0,clock='',recorded=[],moved=false,idx=0;
 const snap=recall.cat;
 if(snap)({mode,second,phase,flow,attempt,clock,recorded,moved,idx}=snap);
 const x=()=>second?18:25;
 const cuff=(n,locked)=>'<i class="cuff '+(locked?'locked':'')+'" style="left:'+n+'%"><i></i><em></em><b></b></i>';
 const panel=()=>'<div id="pad" aria-label="Вороток"><div class="strap"><i></i></div><div class="clip"></div><div class="rod"><i></i></div></div>';
 const signs=()=>flow?'Кровотеча триває':'Свіжої крові не видно';

// The player must reassess instead of being sent automatically to the next procedure.
function chooseCare(step,why,next,advance,extra){
 const actions={pulse:['heart','Пульс'],turn:['redo','Дотягнути'],second:['bag','Другий CAT'],pressure:['hand','Прямий тиск']};
 const canTurn=next==='turn';
 step.kind='form';step.noHint=true;
 step.text='Обери подальшу дію. Не послаблюй накладений турнікет.';
 step.goal=why;
 step.controls='<div class="equipment">'+Object.entries(actions).map(([k,[g,l]])=>`<button class="gear" data-care="${k}">${glyph(g)}<span>${l}</span></button>`).join('')+'</div>'+(examToken?'':'<button id="careTip" class="guide">Підказка інструктора</button>');
 step.setup=()=>{
  if(!examToken)$('#careTip').onclick=()=>{coach();msg('Орієнтир · '+actions[next][1]+'. '+why);$('#careTip').disabled=true};
  document.querySelectorAll('[data-care]').forEach(btn=>btn.onclick=()=>{
   const k=btn.dataset.care;
   if(k===next||(canTurn&&k==='second')){
    tickSound();logAction(why+' · '+actions[k][1]);
    if(k==='second'){
     if(clock){recorded.push(clock);clock=''}
     return extra('Час першого турнікета зафіксовано. Потрібен другий. Не знімай перший.')
    }
    if(k==='turn'){attempt++;rotation=0;return advance('turn','Збільш тиск, не послаблюючи турнікет. Контролюй результат.')}
    if(k==='pressure'){if(clock)recorded.push(clock);return advance('rescue')}
    return advance('pulse')
   }
   if(next==='pulse')return error('Активної кровотечі вже не видно. Спершу перевір ефективність турнікета, перш ніж посилювати тиск.');
   if(next==='pressure')return error('Обидва турнікети вже на місці й не допомогли. Утримуй прямий тиск на рану. Виклик 103 оновлено.');
   if(k==='pulse')return error('Ефективного контролю немає. Повторна перевірка пульсу не зупинить кровотечу.');
   if(k==='pressure')return error('Прямий тиск підтримує напарник. Використай наявний турнікет для надійної зупинки кровотечі.');
   error('Перший турнікет уже затягнуто до межі. Не знімай його. Є місце для другого вище.')
  })
 }
}

 function render(why=''){
  if(!why&&recall.cat?.phase===phase)why=recall.cat.why||'';
  remember({cat:{mode,second,phase,flow,attempt,clock,recorded:[...recorded],moved,idx,why}});
  const ready=phase==='place',turning=phase==='turn';
  const full=mode===3||(!second&&mode===1);
  const label=second?'Турнікет 2':'Турнікет 1';
  const hud=()=>'<span class="vitals '+(flow?'red':'')+'">'+signs()+'</span>';
  const progress={place:0,pull:1,turn:2,clip:3,secure:3,pulse:4,time:5,inspect:6,rescue:6}[phase]??4;
  const section=['Позиція','Натяг','Вороток','Фіксація','Оцінка','Час','Контроль'][progress];
  const step={img:0,at:progress,total:7,section,state:label,info:hud(),goal:why||(kind?'Укриття. Допомогу викликано. Оголене плече, джерело масивної кровотечі видно.':'Рана на плечі. Місце безпечне. 103 викликано. Прямий тиск і тиснуча пов’язка не зупинили кровотечу.'),
   overlay:(second?cuff(25,true):'')+(!ready?cuff(x(),(phase.startsWith('assess-')||['pulse','time','inspect','rescue'].includes(phase))):'')+'<i class="flow '+(flow?'':'dry')+'"></i>'+
    (recorded.length?'<div class="timeCard">'+recorded.map((t,i)=>'Т'+(i+1)+' · '+clean(t)).join('　')+'</div>':'')};
  const advance=(p,t='')=>{tickSound();idx++;phase=p;render(t)};
  const extra=t=>{second=true;attempt=0;rotation=0;flow=true;advance('place',t)};
  const resolved=()=>{
   remember({catTimes:[...recorded]});
   logAction('Час накладання турнікета '+(second?'№ 2':'№ 1')+' · '+recorded.at(-1));
   if(!second&&kind==='returning'&&!moved){
    // Hand off to A/R/C/H, then restore this limb only when the student inspects after movement.
    const transferCAT={...recall.cat,phase:'assess-second',clock:'',recorded:[...recorded],moved:true,flow:true,
     why:'Після переміщення кровотеча відновилась. Перший турнікет на місці, вороток затягнутий до межі.'};
    remember({transferCAT});
    return finish('Кровотеча зупинена, час зафіксовано.')
   }
   if(!second&&mode===2&&!moved){moved=true;flow=true;advance('inspect','Після перенесення на ноші перевір ефективність турнікета ще раз.')}else if(phase!=='inspect')advance('inspect','Перед передачею бригаді повторно оціни рану після переміщення.')};
  const report=()=>{if(!examToken&&!kind&&!repeating)users.set('variant',[1,2,4,0,3][mode]);metric('Турнікет · '+recorded.join(' і '));finish('Час накладання — '+recorded.join(' і ')+'. '+(mode===3?'Кровотечу стримує прямий тиск. Утримуй його до передачі бригаді.':'Кровотечу зупинено. Після переміщень перевіряй знову.')+' Залиш турнікети видимими. Не послаблюй і не знімай їх до огляду медиком. Передай час кожного турнікета.')};
  if(ready){
   step.test=second?'Наклади другий турнікет.':'Наклади турнікет для видимої рани.';step.text=second?'Перенеси другий турнікет впритул вище першого, у бік тулуба. Перший залишається на місці.':'Перетягни турнікет із нижнього краю на плече на 5–7 см вище рани, у бік тулуба.';
   step.overlay+=pin(61,82,'<span>CAT '+(second?2:1)+'</span>','ticket')+pin(14,13,'До тулуба ←','anatomy');
   step.a=[61,82];step.b=[x(),50];step.help='Почни на чорному ремені. Центр смуги має бути між раною і тулубом.';
   step.move=(from,p)=>{if(Math.hypot(from.x-61,from.y-82)<19)$('.ticket').style.cssText=point(p.x,p.y)};
   step.cancel=()=>$('.ticket').style.cssText=point(61,82);
   step.custom=(from,p,dt,pass)=>{
    if(Math.abs(from.x-61)>19||Math.abs(from.y-82)>14)return msg('Візьми чорний ремінь унизу та перетягни на руку.');
    if(p.y<34||p.y>66)return error('Ремінь опинився поза рукою. Перенеси його на плече.');
    if(p.x>39&&p.x<49)return error('Це ліктьовий суглоб. Не накладай турнікет на суглоб.');
    if(p.x>=31)return error('Турнікет на рані або нижче. Кровотеча триває. Рухайся до тулуба.');
    if(Math.abs(p.x-x())>(second?4.4:4.8))return error(second?'Ремені не повинні перекриватися. Постав другий поруч з першим ближче до тулуба.':'Для видимої рани орієнтир — 5–7 см вище, не на одязі.');
    logAction(second?'Другий турнікет впритул вище першого.':'Видима рана. Турнікет на плечі ближче до тулуба.');advance('pull')
   };
   if(!second&&!examToken&&!kind&&!repeating){
    step.controls='<label class="variant">Сценарій<select id="case">'+variants.map((n,i)=>'<option value="'+i+'" '+(i===mode?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
    step.setup=()=>{$('#case').onchange=e=>{mode=+e.target.value;users.set('variant',mode);render()}};
   }
  }else if(phase.startsWith('assess-')){
   chooseCare(step,why,phase.split('-')[1],advance,extra)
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
    $('#pad').style.setProperty('--turn',rotation/limit*360+'deg');
    $('.limb .cuff:not(.locked) em').style.rotate=(rotation*direction)+'rad';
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
   step.move=(a,p)=>{
    const dx=(p.x-x()),dy=(p.y-48)/1.5;
    const angle=Math.atan2(dy,dx);
    $('.lockEnd').style.cssText=point(x()+Math.cos(angle)*14,48+Math.sin(angle)*21)+'transform:translate(-50%,-50%) rotate('+angle+'rad)';
   };
   step.cancel=()=>$('.lockEnd').style.cssText=point(x()+15,48);
   step.custom=(from,p)=>{
    if(Math.hypot(from.x-x()-15,from.y-48)>16||Math.hypot((p.x-x())*1.4,p.y-65)>13){
     logAction('Втрата фіксації. Затягування повторено.');rotation=0;flow=true;phase='turn';render('Вороток вислизнув, тиск втрачено. Повторно затягни та зафіксуй його.');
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
   step.test='Утримуй дотик у точці перевірки дистального пульсу.';step.a=[73,47];step.ms=1200;step.r=13;step.miss='Перейди нижче турнікета, на зап’ясток з боку великого пальця.';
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
    logAction('Вороток зафіксовано. '+signs()+'.');
    if(!flow)return advance('assess-pulse','Свіжої крові не видно. Ти вмієш перевіряти дистальний пульс.');
    if(second)return advance('assess-pressure','Два турнікети затягнуті до межі. Активна кровотеча триває.');
    if(!attempt)return advance('assess-turn','Кровотеча триває. Вороток ще можна дотягнути. Другий турнікет поруч.');
    return advance('assess-second','Перший турнікет затягнуто до межі, але кров продовжує витікати.');
   }
   if(phase==='pulse'){
    if(mode===4&&!second){
     if(!attempt)return advance('assess-turn','Крові не видно, пульс на зап’ястку є. Залишається вільний хід воротка.');
     return advance('assess-second','Вороток затягнуто до межі. Дистальний пульс усе ще визначається.');
    }
    logAction('На зап’ястку нижче турнікета пульс не визначається.');return advance('time','Кровотечу зупинено. Пульсу на зап’ястку немає. Запиши час.')
   }
   if(phase==='inspect'&&flow)return advance('assess-second','Кровотеча відновилась. Перший турнікет уже затягнуто до межі.');
   report()
  })
 }
 render()
}

