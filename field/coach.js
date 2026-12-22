'use strict';
// An analogue practice model. Turns and time scales are illustrative only.
// The first tourniquet has already been placed and timed in a safe setting.
const coachBench=(()=>{
 const key='bench59',tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x));
 const start=()=>({phase:'wind',second:false,moved:false,angle:0,checks:0,log:[],errors:0});
 function signs(s){
  const turn=clamp(s.angle/tau),loose=s.moved&&!s.second;
  return {turn,flow:loose?1:clamp(1-turn/(s.second?.73:.61)),pulse:loose||turn<(s.second?.81:.91)}
 }
 function rotate(s,d){
  if(s.phase!=='wind'||!Number.isFinite(d)||d<=0)return;
  s.angle=Math.min(tau,s.angle+d)
 }
 function act(s,a,n){
  const v=signs(s),p=s.phase;
  const tell=(phase,line,mood=1,log='',bad=false)=>{
   if(bad)s.errors++;
   if(log&&s.log.at(-1)!==log)s.log=[...s.log.slice(-14),log];
   s.phase=phase;s.line=line;s.mood=mood;return !bad
  };
  const miss=line=>tell(p,line,2,'',true);
  if(p==='wind'){
   if(a==='slip'&&s.angle>0&&v.flow){
    s.angle=0;
    return tell(p,'Вороток вислизнув! Натяг втрачено. Крути знову й тримай натяг до фіксації.',2,'Втрата натягу до фіксації.',true)
   }
   if(a==='lock'){
    if(!s.angle)return miss('Кліпса тримає вороток, але сама його не крутить. Візьми чорну паличку за край.');
    if(v.flow)return tell('leak','Кліпса клацнула. Кров і далі тече. Повернись до воротка й збільш натяг.',2,'Передчасна фіксація. Кровотеча триває.',true);
    return tell('probe','Свіжої крові немає. Залишився один свідок — пульс на зап’ястку. У цій вправі ти вмієш його перевіряти.',1,(s.second?'Т2':'Т1')+' · зафіксовано. Свіжої крові не видно.')
   }
  }
  if(p==='probe'&&a==='feel'){
   s.checks++;
   return tell('decide',v.pulse?'Тук-тук. Це пульс нижче турнікета. Рана виглядає сухою. Чи достатньо цього?':'Пульсу нижче немає, свіжої крові теж. Як діятимеш?',v.pulse?2:1,v.pulse?'Пульс зберігся.':'Пульс не визначається.')
  }
  if((p==='leak'||p==='decide')&&a==='more'){
   if(!v.pulse)return miss('Обидві ознаки підтверджують контроль. Додатковий натяг зараз зайвий.');
   return tell('wind','Продовжуй у тому ж напрямку. Після зміни натягу зафіксуй вороток і перевір ефект знову.',0)
  }
  if(p==='decide'&&a==='watch'){
   if(v.pulse&&s.second)return miss('Пульс на зап’ястку ще є. Збільш натяг другого турнікета й перевір знову.');
   if(v.pulse)return miss('Суха пляма нас підловила. Пульс нижче зберігся. Збільш натяг або наклади другий турнікет вище.');
   return s.second?tell('time','Запиши час другого турнікета. «Десь після обіду» годиться тільки для обіду.',3,'Контроль після другого турнікета підтверджено.'):tell('transport','Тепер є дві ознаки. Після перенесення подивися на рану ще раз.',3,'Контроль перед переміщенням підтверджено.')
  }
  if(p==='transport'&&a==='carry'){
   s.moved=true;
   return tell('change','Уже на ношах. Перевір, чи змінилась рана. Перший вороток тепер на межі натягу.',1,'Переміщення на ноші. Повторна кровотеча.')
  }
  if(p==='change'){
   if(a==='more')return miss('Перший уже на межі. Не послаблюй його. У сумці ще один турнікет.');
   if(a==='watch')return miss('Свіжа кров з’явилась знову. Попередній огляд уже застарів. Потрібно зупинити кровотечу.');
  }
  if((p==='change'||p==='decide'&&!s.second)&&a==='take'){
   if(!v.pulse)return miss('Кровотеча зупинена, пульсу нижче немає. Другий тут зайвий.');
   return tell('place','Перший лишається на місці. Перетягни запасний на плече вище першого, ближче до тулуба.',1)
  }
  if(p==='place'&&a==='place'){
   const [x,y]=n;
   if(!Number.isFinite(x+y)||y<31||y>66)return miss('Ремінь поза рукою. Візьми його знизу й перенеси на плече.');
   if(x>39&&x<51)return miss('Це лікоть. На суглоб турнікет не накладаємо.');
   if(x<13)return miss('Тут рукав. Посунь трохи до першого турнікета на оголену ділянку.');
   if(x>22)return miss('Це над першим ременем або нижче нього. Тулуб ліворуч. Шукай там.');
   return tell('pull','Ось тут. Вибери слабину. Інакше оберти підуть на те, щоб просто підтягти стрічку.',3,'Другий турнікет розміщено вище першого.')
  }
  if(p==='pull'&&a==='pull'){
   if(!(n>=.8))return miss('Стрічка досі бовтається. Витягни червоний кінець далі праворуч.');
   s.second=true;s.angle=0;
   return tell('wind','Стрічка прилягає щільно. Крути другий вороток. Поглядай на рану.',0,'Слабину вибрано.')
  }
  if(p==='time'&&a==='time'){
   if(String(n).replace(':','')!=='1422')return miss('Не той час. Перший наклали о 14:20. Звір час другого з годинником.');
   return tell('done','Приймаю зміну! Тепер ти знаєш, навіщо я змушую перевіряти все двічі. Спробуєш без мене?',3,'Передано бригаді. Т1 14:20, Т2 14:22.')
  }
  return false
 }
 function hero(){
  const s=data(key,null),done=s?.phase==='done';
  return `<section class="trainerHero"><div><small>Макс · твій тренер</small><h1>Перші<br>хвилини</h1><p>${done?'З кровотечею впорались. Далі стежимо за диханням.':s?'Я запам’ятав, де ми зупинилися. Продовжимо?':'Я Макс. У мене дві лапи, у тебе один палець. Зупинимо кровотечу?'}</p></div>
   <i class="maxFace ${done?'f3':'f0'}" role="img" aria-label="Мавпочка Макс"></i>
   ${action(done?'#max/breath':'#coach',done?'Дихання з Максом':s?'Продовжити з Максом':'Почати з Максом','play')}
   <a class="btn" href="zanyattia/" style="margin-top:8px"><span>Практичні заняття · 10 занять</span></a><a class="btn" href="sim3d/" style="margin-top:8px"><span>3D-симулятор: турнікет і СЛР</span></a></section>`
 }
 function open(){
  let s=data(key,null)||start(),film,disk,closed=false,timers=[],speaking=false,line='';
  const id=users.current(),save=()=>{if(!closed&&users.current()===id)put(key,s)};
  root.className='maxpage trainer';document.title='Турнікет з Максом · ВМП та МНС';
  function mute(){if(speaking)window.speechSynthesis?.cancel();speaking=false}
  function clear(){mute();film?.dispose();disk?.dispose();timers.forEach(n=>clearTimeout(n));timers=[]}
  stop=()=>{closed=true;clear()};
  const later=(f,t)=>{const n=setTimeout(f,t);timers.push(n);return n};
  function speak(){
   mute();if(!data('audio',false))return;
   const syn=window.speechSynthesis,v=syn?.getVoices?.().find(x=>/^uk/i.test(x.lang)&&x.localService);
   if(!v||!window.SpeechSynthesisUtterance){$('#sVoice').textContent='Для озвучення потрібен український голос на пристрої. Звуки вправи увімкнено.';return}
   const u=new SpeechSynthesisUtterance(line);u.voice=v;u.lang=v.lang;speaking=true;syn.speak(u)
  }
  function say(t,m=0,voice=true){
   line=t;$('#sText').textContent=t;$('#sFace').className='maxFace f'+m;if(voice)speak()
  }
  function go(k,n){
   if(closed||users.current()!==id)return;
   const old=s.phase,ok=act(s,k,n);save();tickSound(!ok?'bad':s.phase==='done'?'end':'ok');
   if(s.phase===old)say(s.line,s.mood);else render()
  }
  function bind(el,start,drag,end){
   let id=null;
   const pt=e=>{const b=el.getBoundingClientRect();return [(e.clientX-b.left)*100/b.width,(e.clientY-b.top)*100/b.height]};
   el.onpointerdown=e=>{
    if(id!==null||e.isPrimary===false||e.button>0||start(pt(e))===false)return;
    id=e.pointerId;el.setPointerCapture?.(id);e.preventDefault()
   };
   el.onpointermove=e=>{if(e.pointerId===id)drag(pt(e))};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
    if(e.pointerId!==id)return;id=null;end(pt(e),e.type!=='pointerup')
   }
  }
  const finger=`<svg viewBox="0 0 46 54" class="demoFinger" aria-hidden="true"><path d="M16 31V7a4 4 0 0 1 8 0v15q4-6 8 0 5-3 7 2 6-1 6 6l-3 15-4 6H19L4 34q-3-7 4-8Z" fill="#f8fafc" stroke="#132133" stroke-width="2"/><circle cx="20" cy="8" r="4" fill="#ff714b"/></svg>`;
  function render(){
   clear();
   const p=s.phase,v=signs(s),wind=p==='wind',place=p==='place',pull=p==='pull',check=p==='probe';
   const title={wind:'Керуй натягом',leak:'Кровотеча триває',probe:'Перевір пульс',decide:'Оціни результат',transport:'Контроль є',change:'Після перенесення',place:'Другий турнікет',pull:'Натягни стрічку',time:'Зафіксуй час',done:'Зміна завершена'}[p];
   const b=(k,label,hot=false)=>`<button id="t_${k}" class="${hot?'gold':''}">${label}</button>`;
   const more=b('more','Збільшити натяг'),take=b('take','Дістати другий турнікет');
   const panel={
    wind:`<p class="sHelp">Веди пальцем по колу й стеж за раною.</p><div class="sDrive"><div id="sWheel" role="group" aria-label="Вороток"><i class="sArc"></i><div class="sDemo">${finger}</div></div><div><b>Вороток Т${s.second?2:1}</b>${b('rotate','↻ Повернути')+b('lock','Зафіксувати',true)}</div></div>`,
    probe:'<p class="sHelp">Утримуй позначку на зап’ястку одним пальцем до результату.</p><button id="t_probe">Або затисни тут</button>',
    leak:more,decide:more+(!s.second?take:'')+b('watch','Підтвердити контроль'),
    transport:b('carry','Перенести на ноші',true),
    change:take+more+b('watch','Продовжити нагляд'),
    place:`<div class="sAlt"><label for="spot">Або обери місце повзунком</label><input id="spot" type="range" min="5" max="85" value="51">${b('place','Накласти тут')}</div>`,
    pull:'<p class="sHelp">Потягни червоний кінець вправо до краю.</p>'+b('pull','Натягнути стрічку кнопкою'),
    time:`<form id="sTime"><label for="sClock">Годинник у момент накладання Т2　<b>14:22</b></label><input inputmode="numeric" id="sClock" placeholder="ГГХХ" maxlength="5" autocomplete="off" required><button class="gold">Записати й передати</button></form>`,
    done:`<p>Перевірок пульсу · ${s.checks}　Виправлень · ${s.errors}</p>${action('#max/solo','Випадок без тренера','play')+action('#max/breath','Далі · Дихання з Максом','heart',false)+b('again','Повторити з Максом')}<ol>${s.log.map(z=>'<li>'+clean(z)+'</li>').join('')}</ol>`
   }[p];
   root.innerHTML=header('Перші хвилини')+`<div class="sHead"><h2>${title}</h2><small>${s.moved?'На ношах':'В укритті'}</small></div>
    <div class="sCoach"><i id="sFace" role="img" aria-label="Макс"></i><div><small>Макс · тренер</small><p id="sText" role="status"></p></div></div>
    <div id="sVoice" role="status"></div>
    <div class="sBoard"><div id="sArm" class="mxArm trArm s_${p}"><div class="sBlood"><i></i><i></i><i></i></div>
      <span class="sClock">Т1　14:20${s.second?'　 Т2　'+(p==='done'?'14:22':'—'):''}</span>
      ${check?'<span class="sWrist"><i></i><i></i></span>':place||pull?finger:''}<span id="sTarget"></span><span id="sMark" role="status"></span></div></div>
    <div class="sWork">${panel}</div>
    <p class="sNote">Місце безпечне · дорослий при свідомості · 103 викликали. Т1 уже накладено. Ти в рукавичках. Модель показує зміну кровотечі. Кількість обертів і час умовні. Практикуйся на тренажері з інструктором. Накладений турнікет не послаблюй.</p>
    ${action('#lab','Самостійний практикум','target',false)}`;
   bindAudio();window.scrollTo(0,0);
   const sound=$('.sound'),toggle=sound.onclick;
   sound.onclick=()=>{toggle();$('#sVoice').textContent='';speak()};
   say(s.line||'Я Макс. Ми в укритті, допомогу викликали. Кров іде. Візьми край чорної палички в колі й крути за годинниковою стрілкою.',s.mood||0);
   const arm=$('#sArm'),mark=$('#sMark');
   film=equipmentMovie.band(arm,{phase:wind?'turn':place||pull?p:'time',flow:false,second:s.second||place||pull});
   let old;
   function update(){
    const v=signs(s);
    arm.style.setProperty('--flow',String(v.flow));arm.style.setProperty('--drop',(.62+1.8*(1-v.flow))+'s');
    const t=v.flow?(v.flow>.6?'Свіжа кров':'Крові менше'):'Свіжої крові не видно';
    if(t!==old){
     if(wind&&old&&s.angle>0)say(!v.flow?'Струмінь зник. Зафіксуй вороток. Перевіримо, чи достатній натяг.':'Менше, але ще тече. Продовжуй.',1);
     mark.textContent=old=t;mark.className=v.flow?'danger':''
    }
    if(wind){disk.turn(s.angle,v.turn);film.turn(s.angle,v.turn);$('#sWheel').style.setProperty('--sweep',v.turn*360+'deg')}
   }
   const on=(k,f)=>{if(panel.includes('id="t_'+k+'"'))$('#t_'+k).onclick=f};
   for(const k of ['more','watch','lock','carry','take'])on(k,()=>go(k));
   on('again',()=>{s=start();save();render()});
   if(wind){
    const wheel=$('#sWheel');disk=equipmentMovie.windlass(wheel);
    let prev,slip,turned=false;
    const bearing=([x,y])=>Math.atan2(y-50,x-50);
    function advance(d){
     if(d<-.06){say('У моделі крутимо за годинниковою. Зберігай натяг.',1,false);return}
     if(!(d>0))return;
     turned=true;rotate(s,d);wheel.classList.add('engaged');update();
     if(signs(s).turn>=1&&line.indexOf("Далі вороток")!==0)say('Далі вороток не йде. Зафіксуй його й перевір результат.',2,false)
    }
    function grip(){clearTimeout(slip);turned=false;wheel.classList.remove('risk')}
    function release(){
     save();
     if(!turned)say('Просто торкнутися замало. Веди від краю по колу або скористайся кнопкою.',1);
     if(s.angle>0&&signs(s).flow){
      wheel.classList.add('risk');
      slip=later(()=>{if(!closed&&s.phase==='wind'&&!document.hidden){
       go('slip');wheel.classList.remove('engaged','risk');update()
      }},6200)
     }
    }
    on('rotate',()=>{grip();advance(tau/6);release()});
    bind(wheel,p=>{
     if(Math.hypot(p[0]-50,p[1]-50)<13){say('Середина стоїть на місці. Візьми край чорної палички й веди по колу.',1);return false}
     grip();prev=bearing(p)
    },p=>{const angle=bearing(p),d=angle-prev;prev=angle;if(Math.hypot(p[0]-50,p[1]-50)>=12)advance(Math.atan2(Math.sin(d),Math.cos(d)))},release)
   }
   update();
   if(check){
    let timer,held=false;
    function probe(){
     if(held)return;held=true;arm.classList.add('feeling');mark.textContent='Перевіряємо…';
     if(v.pulse)tickSound('beat');
     timer=later(()=>{held=false;go('feel')},1550)
    }
    function release(){
     if(!held)return;held=false;clearTimeout(timer);arm.classList.remove('feeling');
     mark.textContent='Контакт втрачено';say('На мить торкнувся — і вже втік. Тримай до заповнення смужки.',1)
    }
    const near=([x,y])=>Math.hypot((x-69)*1.45,y-45)<18;
    bind(arm,a=>{if(!near(a)){say('На зап’ястку, з боку великого пальця. Утримуй позначку або кнопку внизу.',1);return false}probe()},a=>{if(!near(a))release()},release);
    const btn=$('#t_probe');bind(btn,probe,()=>{},release);
    btn.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();probe()}};
    btn.onkeyup=e=>{if([' ','Enter'].includes(e.key))release()};btn.onblur=release
   }
   if(p==='decide'){mark.textContent=v.pulse?'Пульс на зап’ястку є':'Пульс не визначається';mark.className=v.pulse?'danger':''}
   if(place||pull){
    const from=place?[61,82]:[35,52];let amount=0;
    function drag([x,y]){
     arm.classList.add('taken');
     if(place)film.drag(x,y);
     else{amount=clamp((x-35)/45);film.drag(35+amount*45,52);mark.textContent=amount>=.8?'Слабину вибрано':'Є слабина'}
    }
    bind(arm,a=>{
     if(Math.hypot((a[0]-from[0])*1.3,a[1]-from[1])>20){say(place?'Візьми Т2 знизу і перенеси на плече.':'Зачепи червоний кінчик і тягни вправо.',1);return false}
     drag(a)
    },drag,(a,aborted)=>{film.release();arm.classList.remove('taken');if(!aborted)go(p,place?a:amount)});
    if(place){
     const spot=$('#spot');spot.oninput=()=>{arm.classList.add('aim');arm.style.setProperty('--target',spot.value+'%')};
     on('place',()=>go('place',[+spot.value,49]))
    }else on('pull',()=>go('pull',1))
   }
   if(p==='time')$('#sTime').onsubmit=e=>{e.preventDefault();go('time',$('#sClock').value)}
  }
  render()
 }
 return {open,hero,act,rotate,signs,start}
})();