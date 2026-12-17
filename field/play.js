'use strict';
const $=s=>document.querySelector(s), root=$('#play');
const lessons=[
 ['Допомога на полі бою',8,'Спочатку оціни загрозу. В укритті зупини кровотечу й оглянь груди.',[8,1,2,3]],
 ['Медичне майно',10,'На пункт забезпечення надійшла партія майна. Перевір її та збери укладку.',['kit','supply']],
 ['Поранення та евакуація',2,'Перевір кінцівку, зафіксуй її й підготуй постраждалого до транспортування.',['splint',2,9]],
 ['Шок, здавлення й опіки',7,'У ДТП є кілька постраждалих. Захисти їх від тепловтрати та надай допомогу.',[7,9,'warm']],
 ['Бойовий стрес і радіаційний захист',11,'Організуй підтримку в укритті й зафіксуй покази приладу.',['meter','shelter'],'index'],
 ['Хімічне ураження',12,'Рятувальники вивели людей. Захисти чистий сектор і проведи сортування після деконтамінації.',['chem','triage']],
 ['Гігієна військ',13,'Забезпеч підрозділ водою та розділи чисті й забруднені потоки.',['water','camp']],
 ['Екстрена допомога при НС',4,'Почни реанімацію, працюй з АЗД і розподіли допомогу при масовій події.',[4,'tempo',5,6,'triage'],'bls'],
 ['Радіаційні та хімічні аварії',14,'Відпрацюй два окремі виклики. Спочатку укриття, потім хімічна аварія.',['shelter','meter','chem']],
 ['Протиепідемічні заходи й евакуація',15,'У пункті прийому перетинаються потоки людей. Розведи їх і повтори сортування.',['camp','triage','repeat']]
];
const games=['','Турнікет і час накладання','Тампонування та тиск','Поранення грудної клітки','СЛР та електроди АЗД','Обструкція дихальних шляхів','Стабільне бокове положення','Шок і захист від холоду','Зони загрози та MARCH','ДТП і кілька постраждалих'];
const tasks={
 kit:['Комплектування IFAK','За відомістю видай один справний турнікет і один цілий перев’язувальний пакет. Решту відклади для перевірки.',['Видати в IFAK','Ізолювати'],[['Турнікет • справний',0],['Бинт • розірвана упаковка',1],['Пакет • цілий, чинний',0],['Турнікет • тріснув вороток',1]],'Пошкоджене майно не можна змішувати з готовим до видачі.'],
 chem:['Межа чистої зони','Працює спеціалізована команда в ЗІЗ. Перенеси людей і речі на відповідні ділянки.',['Пост деконтамінації','Чистий сектор','Ізоляція речей'],[['Одяг у двох закритих пакетах',2],['Залишки речовини на одязі',0],['Пройдено обробку та контроль',1],['Сумка зі слідами речовини',2]],'Є ризик вторинного забруднення. Не перенось забруднені речі й людей у чистий сектор.'],
 camp:['Розведення потоків','Розташуй людей, питну воду та відходи в пункті прийому.',['Окремий огляд','Зона очікування','Чистий склад','Майданчик відходів'],[['Кашель і гарячка',0],['Закритий бак відходів',3],['Вода в заводській тарі',2],['Здоровий супровід іншої родини',1]],'Розділи потік людей із симптомами й загальний потік. Відходи тримай окремо від запасів.'],
 triage:['START • роздай позначки','Дорослі. Первинне сортування в безпечній зоні. Перемісти картки до секторів.',['I • червоний','II • жовтий','III • зелений'],[['А • не ходить, 36 вдихів/хв',0],['Б • ходить самостійно',2],['В • не ходить, 20/хв, радіальний пульс є, виконує команди',1],['Г • не ходить, 24/хв, радіального пульсу немає',0]],'У цьому сценарії START перевір ходьбу, частоту дихання, перфузію та виконання команд. Понад 30/хв або відсутній радіальний пульс вимагають негайного пріоритету.'],
 repeat:['Повторне сортування','Після зміни стану онови позначки дорослих за START.',['I • червоний','II • жовтий','III • зелений'],[['В • раніше II, тепер не виконує команд, не ходить, дихає',0],['Б • раніше III, тепер не ходить, 34/хв',0],['Д • ходить, стан без змін',2],['Е • не ходить, 22/хв, радіальний пульс є, виконує команди',1]],'Оцінюй поточний стан. Стара позначка не визначає новий пріоритет.'],
 supply:['Поповнення запасів'],water:['Резерв питної води'],meter:['Дозиметр • журнал показів'],splint:['Шина на гомілку'],warm:['Теплоізоляція'],shelter:['Укриття під час аварії'],tempo:['Ритм компресій']
};
const aid=[1,2,3,4,'tempo',5,6,7,'splint','warm',8,9];
const get=k=>{try{return Math.max(0,Math.min(3,+localStorage.getItem('vmp_drill_'+k)||0))}catch{return 0}};
const save=(k,v)=>{try{localStorage.setItem('vmp_drill_'+k,Math.max(v,get(k)))}catch{}};
const title=k=>games[k]||tasks[k][0],mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let id,key,errors,notes,stop=()=>{};
const header=(name,href='play.html')=>'<header><a href="'+href+'">‹ Назад</a><span>'+name+'</span></header>';
const hero=(img,k,h,p)=>'<div class="hero"><img src="field/m'+img+'.webp" alt=""><small>'+k+'</small><h1>'+h+'</h1><p>'+p+'</p></div>';
const disclaimer='<footer>Навчальна симуляція. Зірки зберігаються на цьому пристрої окремо від журналу курсу. Техніку перевіряє викладач на практиці. У реальній НС телефонуй 103 або 112. <a href="sources.html">Джерела й межі вправ</a></footer>';
function route(){
 stop();stop=()=>{};window.scrollTo(0,0);
 const [a,t]=location.hash.slice(1).split('/');id=+a;
 if(!lessons[id-1]&&id!==441){
 root.innerHTML=header('ВМП / ОК 36','march.html')+hero(8,'Практикум • VII–VIII семестри','Перша зміна','Обери заняття. Працюй пальцями на сцені. Повтори складні дії.')+'<a class="btn gold" href="#441">Домедична допомога · № 441 <span>→</span></a><h2>10 практичних занять</h2><div class="grid">'+lessons.map(([name,img,p,ls],i)=>'<a class="tile" href="#'+(i+1)+'"><img loading="lazy" src="field/m'+img+'.webp" alt=""><div><small>ПЗ '+String(i+1).padStart(2,'0')+' · '+ls.filter(get).length+' / '+ls.length+'</small><b>'+name+'</b></div><i>›</i></a>').join('')+'</div>'+disclaimer;return}
 const [name,img,p,ls,extra]=id===441?['Домедична допомога',4,'Вправи за темами наказу МОЗ № 441. Обери навичку для повторення.',aid]:lessons[id-1];
 key=ls.find(k=>String(k)===t);
 if(key&&tasks[key])return start();
 root.innerHTML=header(id===441?'МОЗ № 441':'Практичне заняття '+id)+hero(img,ls.filter(get).length+' / '+ls.length+' вправ',name,p)+ls.map((k,i)=>'<a class="task" href="'+(games[k]?'march.html?drill='+k+'&lesson='+id:'#'+id+'/'+k)+'"><div><small>Вправа '+(i+1)+(get(k)?' · '+'★'.repeat(get(k)):'')+'</small><b>'+title(k)+'</b></div><i>→</i></a>').join('')+([5,6,10].includes(id)?'<a class="btn" href="z'+id+'.html">Заняття '+id+' · контроль і тренування ↗</a>':'')+(extra?'<a class="btn" href="practicum/'+extra+'.html">Додаткова сцена · '+(id===5?'Психологічна підтримка':'СЛР')+' ↗</a>':'')+(id===1?'<a class="btn" href="practicum/march-training.html">Повний огляд MARCH ↗</a>':'')+'<button id="copy">Скопіювати посилання на заняття</button><a class="btn" href="march.html?v=35">Курс із журналом →</a>'+disclaimer;
 $('#copy').onclick=async()=>{try{if(location.protocol==='file:')throw 1;await navigator.clipboard.writeText(location.href);$('#copy').textContent='Скопійовано ✓'}catch{prompt('Адреса для копіювання після публікації',location.protocol==='file:'?'play.html#'+id:location.href)}};
}
function msg(t,bad=false){$('#msg').className=bad?'bad':'';$('#msg').textContent=t;if(bad){errors++;notes.add(t);navigator.vibrate?.(35)}}
function dots(n,N){$('#dots').innerHTML=Array.from({length:N},(_,i)=>'<i class="'+(i<n?'ok':'')+'"></i>').join('')}
function start(){
 errors=0;notes=new Set();root.innerHTML=header('Вправа • '+(id===441?'№ 441':'ПЗ '+id),'#'+id)+'<h2>'+title(key)+'</h2><div class="dots" id="dots"></div><p id="goal"></p><div id="msg" aria-live="polite"></div><div id="board"></div><button id="reset">Почати заново ↻</button>';
 $('#reset').onclick=route;
 if(tasks[key].length>1)return sortGame(tasks[key]);
 if(key==='tempo')return tempo();
 if(key==='meter')return meter();
 if(['water','supply'].includes(key))return stocks();
 scene();
}
function end(desc){
 stop();stop=()=>{};const st=errors===0?3:errors<=2?2:1;save(key,st);
 root.innerHTML=header('Розбір','#'+id)+'<section class="panel"><small>Вправу завершено</small><h1 style="color:#ffc359">'+'★'.repeat(st)+'☆'.repeat(3-st)+'</h1><h2>'+title(key)+'</h2><p>'+desc+'</p><b>Помилок за спробу — '+errors+'</b>'+[...notes].map(t=>'<p>'+t+'</p>').join('')+'</section><a class="btn gold" href="#'+id+'">До вправ →</a><button id="redo">Повторити ↻</button>'+disclaimer;
 $('#redo').onclick=route;window.scrollTo(0,0)
}
function sortGame([name,goal,targets,items,reason]){
 let selected=null,n=0,ghost;
 $('#goal').textContent=goal;msg('Перетягни картку в сектор або торкнися картки, а потім сектора.');dots(n,items.length);
 $('#board').innerHTML='<div class="slots">'+targets.map((t,i)=>'<button data-zone="'+i+'">'+t+'<em>0</em></button>').join('')+'</div><div class="stock">'+mix(items).map(([t,i])=>'<button data-to="'+i+'">'+t+'</button>').join('')+'</div>';
 const clear=()=>{ghost?.remove();ghost=null};stop=clear;
 function select(b){selected?.classList.remove('sel');selected=b;b.classList.add('sel')}
 function drop(z){
  if(!selected)return msg('Вибери картку нижче.');
  if(z.dataset.zone!==selected.dataset.to)return msg(reason,true);
  selected.disabled=true;selected.classList.remove('sel');selected=null;
  const count=z.querySelector('em');count.textContent=+count.textContent+1;
  dots(++n,items.length);msg('Прийнято. Продовжуй розподіл.');
  if(n===items.length)end('Усі картки розподілено. '+reason);
 }
 document.querySelectorAll('[data-zone]').forEach(z=>z.onclick=()=>drop(z));
 document.querySelectorAll('[data-to]').forEach(b=>{
  b.onclick=()=>{if(!b.disabled)select(b)};
  b.onpointerdown=e=>{if(!e.isPrimary||b.disabled)return;select(b);b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{
   if(!b.hasPointerCapture(e.pointerId))return;
   if(!ghost){ghost=document.createElement('div');ghost.className='float';ghost.textContent=b.textContent;document.body.append(ghost)}
   ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
  };
  b.onpointerup=e=>{clear();const z=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-zone]');if(z)drop(z)};
  b.onpointercancel=clear;
 });
}
function stocks(){
 const water=key==='water',unit=water?'л':'шт.',count=8+Math.floor(Math.random()*12),have=2+Math.floor(Math.random()*6),need=count*(water?3:2)-have;
 $('#goal').textContent=(water?'Заявка на зміну — '+count+' людей по 3 л питної води. Це умова вправи.':'Замовлено '+count+' укладок по 2 пакети.')+' На складі '+have+' '+unit+'. Поповни запас точно за заявкою.';
 msg('Перетягни повзунок. Для точності використовуй + і −.');
 $('#board').innerHTML='<div class="panel"><div id="meter"></div><input type="range" min="0" max="64" value="0" aria-label="Поповнення"><div class="tools"><button>−</button><button>+</button></div><button class="gold">Оформити заявку</button></div>';
 const slider=$('input'),draw=()=>{$('#meter').textContent='+'+slider.value+' '+unit;dots(Math.ceil(+slider.value/4),16)};
 slider.oninput=draw;draw();$('.tools button').onclick=()=>{slider.stepDown();draw()};$('.tools button:last-child').onclick=()=>{slider.stepUp();draw()};
 $('.gold').onclick=()=>{let diff=need-slider.value;if(diff)return msg(diff>0?'Не вистачає ще '+diff+' '+unit:'Зайвий обсяг — '+(-diff)+' '+unit,true);end('До наявних '+have+' додано '+need+' '+unit+' Загалом '+(have+need)+' '+unit)};
}
function meter(){
 let n=0,timer,value,log=[];stop=()=>clearTimeout(timer);
 $('#goal').textContent='Умовний прилад пройшов самотестування. Зареєструй три стабільні покази потужності дози без зміни одиниць.';
 function read(){
  dots(n,3);msg('Точка '+['А','Б','В'][n]+' • дочекайся стабілізації.');
  $('#board').innerHTML='<div class="panel"><div id="meter">••• мкЗв/год</div><p>'+log.join(' · ')+'</p><input inputmode="decimal" placeholder="0,00" aria-label="Показ приладу"><button class="gold" disabled>Записати • мкЗв/год</button></div>';
  timer=setTimeout(()=>{value=(10+Math.floor(Math.random()*70))/100;$('#meter').textContent=value.toFixed(2)+' мкЗв/год';$('.gold').disabled=false;msg('Показ стабільний. Занеси його в журнал.')},1300);
  $('.gold').onclick=()=>{if(Number($('input').value.replace(',','.'))!==value)return msg('Помилка запису. Звір десятковий роздільник і цифри.',true);log.push('АБВ'[n]+' — '+value.toFixed(2));if(++n<3)read();else end('Журнал у мкЗв/год. '+log.join(' · ')+'. Симуляція не визначає безпечність території.')};
 }read()
}
function tempo(){
 $('#goal').textContent='Дорослий. Тренуємо тільки темп 30 компресій. На манекені — 5–6 см із повним розправленням грудної клітки.';
 msg('Натискай у центрі кнопки 100–120 разів за хвилину. Перший дотик запускає відлік.');dots(0,30);
 $('#board').innerHTML='<button class="beat">0 / 30</button><div class="pulse"></div>';
 const stamps=[];let good=0;
 function hit(){
  const t=performance.now(),prev=stamps[stamps.length-1];stamps.push(t);const n=stamps.length;
  if(n>1){const rate=60000/(t-prev),ok=rate>=100&&rate<=120;if(ok)good++;
   $('.pulse').insertAdjacentHTML('beforeend','<i class="'+(ok?'ok':'')+'" style="height:'+Math.min(50,Math.max(6,rate/4))+'px"></i>');
   msg(Math.round(rate)+'/хв · '+(ok?'тримай темп':rate<100?'трохи швидше':'трохи повільніше'));
  }
  $('.beat').textContent=n+' / 30';dots(n,30);
  if(n===30){let mean=29*60000/(t-stamps[0]);errors=29-good;if(mean<100||mean>120)errors=Math.max(3,errors);end('Середній темп '+Math.round(mean)+'/хв. У межах 100–120 — '+good+' із 29 інтервалів. У реанімації продовжуй СЛР. Телефон не оцінює глибину компресій.')}
 }
 $('.beat').onpointerdown=e=>{if(e.isPrimary)hit()};$('.beat').onclick=e=>{if(e.detail===0)hit()};
}
function scene(){
 const leg=key==='splint',room=key==='shelter';
 const stages=leg?[
 ['Пульс до фіксації • затримай палець на тилі стопи',294,128,27,'Пульс є. Помічник стабілізує кінцівку.'],
 ['Протягни шину від стегна до стопи',65,186,35,'Коліно й гомілковостопний суглоб охоплено.',297,186],
 ['Закріпи ремінь на стегні',79,140,29,'Верхній ремінь зафіксовано.'],
 ['Закріпи ремінь вище щиколотки',238,143,26,'Нижній ремінь зафіксовано.'],
 ['Повторно перевір пульс на тилі стопи',294,128,27,'Пульс збережено. Передай результат бригаді.']
 ]:room?[
 ['Закрий вікно',75,82,48,'Вікно зачинене.'],['Вимкни приплив зовнішнього повітря',266,51,43,'Вентиляцію вимкнено.'],['Зачини зовнішні двері',273,160,38,'Двері зачинені.'],['Увімкни офіційні сповіщення',123,203,39,'Залишайся в укритті подалі від вікон. Калію йодид приймай лише після офіційного розпорядження.']
 ]:[
 ['Проведи килимок уздовж тіла під постраждалим',57,203,36,'Ізоляція від холодної поверхні є.',307,203],
 ['Розгорни суху ковдру від плечей до стоп',102,126,34,'Тіло вкрите. Обличчя відкрите.',309,126],
 ['Перевір дихання • затримай палець біля обличчя',55,123,30,'Дихання нормальне. Спостерігай до приїзду бригади.']
 ];
 $('#goal').textContent=leg?'Закрита травма гомілки. Місце безпечне, 103 викликано. Ти навчений іммобілізації. Не випрямляй кінцівку.':room?'Офіційне повідомлення про радіаційну аварію. Ти вже в укритті. Ізолюй приміщення.':'Людина при свідомості, у сухому одязі, травм немає. 103 викликано. Рухай обережно.';
 let i=0,from,stamp,hint=false,progress=0;
 $('#board').innerHTML='<svg viewBox="0 0 360 260" aria-label="Тренувальна сцена"></svg><div class="tools"><button id="hint">Показати рух</button></div>';
 const svg=$('svg'),rect=(x,y,w,h,c,r=6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>',circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',text=(x,y,t)=>'<text x="'+x+'" y="'+y+'" fill="white" font-size="13" text-anchor="middle">'+t+'</text>';
 function draw(){
 const [label,x,y,r,fb,X,Y]=stages[i];dots(i,stages.length);
 let art=leg?
 rect(21,110,104,64,'#405e73',18)+'<path fill="#dfa17b" d="M110 111 Q131 101 160 112 L261 126 L278 85 Q287 77 305 90 L302 158 Q282 174 246 161 L140 172 L111 163Z"/>'+circle(174,138,13,'#b87360')+text(72,90,'Стегно')+text(285,68,'Стопа')+rect(47,178,i>1?268:32+220*progress,18,'#ffbe51')+(i>2?rect(69,106,22,93,'#152334'):'')+(i>3?rect(229,120,19,79,'#152334'):'')+text(178,224,'Шина'):
 room?rect(10,10,340,239,'#365165')+rect(25,30,104,106,'#183347')+rect(32,37,90,92,i?'#54859b':'#df915e')+rect(73,35,6,98,'#183347')+text(76,154,i?'Закрито':'Вікно')+rect(217,27,100,49,'#172835')+circle(242,51,13,i>1?'#4dac99':'#ff805f')+text(284,56,i>1?'Вимк.':'Приплив')+rect(232,94,87,142,i>2?'#204742':'#97634e')+circle(246,164,6,'#ffd075')+text(275,188,'Двері')+rect(77,178,97,54,'#102232')+text(125,210,'Радіо'):
 (i?rect(17,74,326,111,'#268478'):rect(31,193,43+245*progress,25,'#268478'))+circle(56,127,28,'#e6aa86')+rect(80,93,123,69,'#4578a2',20)+rect(193,99,132,27,'#34405a')+rect(193,131,132,27,'#34405a')+circle(49,116,3,'#422b25')+circle(49,136,3,'#422b25')+rect(88,84,i===2?244:22+213*progress,89,'#e9ac40')+text(180,232,'Теплоізоляція');
 if(hint)art+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#ffda64" stroke-width="3" fill="#ffd05233" stroke-dasharray="5 4"/>'+(X?'<path d="M'+x+' '+y+' H'+X+' l-13 -10 m13 10 l-13 10" stroke="white" stroke-width="4" fill="none"/>':'');
 svg.innerHTML=art;
 }
 function promptStep(prefix=''){msg(prefix+' '+stages[i][0]);draw()}
 promptStep();$('#hint').onclick=()=>{hint=!hint;draw()};
 function pos(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
 svg.onpointerdown=e=>{if(!e.isPrimary)return;svg.setPointerCapture(e.pointerId);from=pos(e);stamp=performance.now()};
 svg.onpointermove=e=>{if(from&&stages[i][5]){const p=pos(e);progress=Math.min(1,Math.max(0,(p.x-from.x)/220));draw()}};
 svg.onpointercancel=()=>{from=null;progress=0;draw()};
 svg.onpointerup=e=>{
 if(!from||!e.isPrimary)return;
 const [label,x,y,r,fb,X,Y]=stages[i],p=pos(e),a=from;from=null;progress=0;
 const bad=t=>{msg(t+' '+label,true);draw()};
 if(Math.hypot(a.x-x,a.y-y)>r)return bad('Почни в іншій точці.');
 if(Math.hypot(p.x-(X||x),p.y-(Y||y))>(X?40:r))return bad(X?'Доведи рух до кінця.':'Палець змістився.');
 if(/пульс|дихання/i.test(label)&&performance.now()-stamp<900)return bad('Утримуй дотик одну ігрову секунду.');
 hint=false;if(++i===stages.length)return end(fb);promptStep(fb);
 };
}
window.addEventListener('hashchange',route);window.addEventListener('pageshow',e=>{if(e.persisted)route()});route();
