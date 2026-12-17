/* ВМП · перша психологічна допомога. Фіксуємо тільки поточну спробу в пам'яті. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const content = byId('content'), art = byId('art'), zoom = byId('zoom');
  const visual = document.querySelector('.visual'), camera = byId('camera');
  const updateVisual = window.VMPVisual.mount({panel:visual,image:art,base:'assets/scene.webp'});
  function pfaIcon(line) {
    if (/телефон|сестр|подзвон|зв.яз|заряд/u.test(line)) return 'phone';
    if (/ширм|наодинці|особист|без згоди|без зайвих/u.test(line)) return 'privacy';
    if (/простір|тих|поруч|почека|лав|відпоч/u.test(line)) return 'space';
    if (/координатор|карт|адрес/u.test(line)) return 'route';
    return 'talk';
  }
  const TOPICS = ['Контакт без тиску', 'Почути потребу', 'Запропонувати вибір', 'Узгодити наступний крок'];
  const WHY = [
    'Ти пояснюєш свою роль і питаєш дозволу. Людина може погодитися або відмовитися.',
    'Запитання про теперішню потребу не змушує людину розповідати пережите.',
    'Ти називаєш те, що справді доступне, і залишаєш вибір людині.',
    'Ви домовляєтесь про конкретну дію, яка враховує побажання людини.'
  ];
  // status: good -> continue; miss -> repair; pause -> respect refusal and finish.
  const good = (line, reaction) => ({line,reaction,status:'good'});
  const miss = (line, reaction, note, reason='space') => ({line,reaction,note,reason,status:'miss'});
  const pause = (line,reaction) => ({line,reaction,status:'pause'});

  const coach = {
    name:'Пункт допомоги',
    intro:'У пункті допомоги безпечно. Ірина сидить осторонь, міцно стиснувши руки. Ти чергуєш біля стійки.',
    start:'Як почнеш розмову?',
    cue:'«Тут стільки людей… Я навіть не знаю, з чого почати».',
    need:'«Хочу, щоб сестра знала, де я. Телефон розрядився».',
    help:'На стійці є зарядка й телефон для відвідувачів.',
    request:'«Краще подзвонити зі стійки. Тільки не при всіх».',
    end:'Працівниця стійки дозволяє взяти телефон за ширму.',
    success:'Ірина обрала телефон на стійці й місце за ширмою. Вона поговорить із сестрою сама.',
    recoverNeed:'Ірина погоджується на коротке запитання.',
    recoverHelp:'«Добре. Хочу подзвонити сама. Є десь тихе місце?»',
    endQuestion:'Як домовишся про наступний крок?',
    first:[
      miss('«Розкажіть, як ви сюди потрапили».','Ірина стискає руки й відводить погляд. «Я не хочу про це розповідати».','Ти попросив розповісти про подію, перш ніж Ірина погодилася на розмову.'),
      good('«Я чергую тут. Можна я побуду поруч?»','Ірина киває й посувається на лаві.'),
      miss('«Не хвилюйтеся, тепер усе буде добре».','Ірина дивиться на тебе. «Звідки ви знаєте, як усе буде?»','Замість гарантій, яких ти не можеш дати, чесно скажи, яка допомога є.','promise')
    ],
    listening:[
      good('«Не поспішайте. Що вам зараз найважливіше?»'),
      miss('«Вам треба відпочити. Ходімо в іншу кімнату».','Ірина не встає. «Мені зараз не до відпочинку».','Ти запропонував рішення, перш ніж почув, чого вона потребує.'),
      miss('«Почнімо з початку. Що саме сталося?»','Ірина відсувається на край лави. «Не хочу знову це переповідати».','Деталі події не потрібні, щоб допомогти з теперішньою потребою.')
    ],
    helpOptions:[
      miss('«Диктуйте номер, я все поясню сестрі».','Ірина прибирає телефон до кишені. «Я хочу сама з нею поговорити».','Ірина просила зв’язку, а не того, щоб ти говорив замість неї.','choice'),
      good('«Можна зарядити ваш телефон або скористатися нашим. Що зручніше?»'),
      miss('«Не турбуйтеся, сестра сама вас знайде».','«Вона навіть не знає, де я». Ірина знову натискає кнопку розрядженого телефона.','Не підмінюй доступні варіанти допомоги обіцянкою.','promise')
    ],
    final:[
      miss('«Можете подзвонити тут. Люди не слухають».','Ірина кладе слухавку на стійку. «Я все одно не хочу, щоб мене чули».','Ти не врахував прямо висловлене побажання щодо приватності.','privacy'),
      miss('«Ходімо за ширму, я залишусь біля вас, поки говоритимете».','Ірина не рушає з місця. «Я ж хотіла поговорити наодинці».','Спершу узгодь, якої присутності людина хоче.','privacy'),
      good('«За ширмою можна поговорити наодинці. Показати, де це?»','Ірина киває й бере телефон. «Покажіть, будь ласка. Далі я сама».')
    ]
  };
  const transfers = [
    {
      name:'Пункт допомоги',
      intro:'Безпечний пункт після евакуації. Марія сидить біля виходу з сумкою й дивиться на телефон. Ти волонтер.',
      start:'Ти поруч із Марією. Твоя дія?',
      cue:'«Я вже пів години тут. У телефоні ще 5%».',
      need:'«Мені потрібна адреса місця для ночівлі. Записала назву, але не знаю, як дістатися».',
      help:'Координатор може перевірити адресу або позначити її на паперовій карті.',
      request:'«Мені підійде карта. Тільки не хочу перед усіма пояснювати, чому мені нема де ночувати».',
      end:'Стійка відкрита. Координатор може підійти до вас із чистою картою.',
      success:'Марія отримує паперову карту з позначеною адресою, не розповідаючи стороннім свою історію.',
      recoverNeed:'Марія відходить від дверей і погоджується на коротке запитання.',
      recoverHelp:'«Я візьму паперову карту. Можете не розповідати про мене на всю стійку?»',
      endQuestion:'Координатор підводиться. Як діятимеш?',
      first:[
        good('«Я волонтер. Якщо вам щось потрібно, можу допомогти. Можна звернутися?»','Марія повертається до тебе. «Можна. Тільки в мене небагато часу».'),
        miss('«Покажіть телефон. Я перевірю, що у вас там».','Марія прибирає телефон. «Не хочу, щоб хтось дивився мій екран».','Пропонуй допомогу й запитай дозволу, перш ніж торкатись особистих речей або просити їх показати.','privacy'),
        miss('«Ідіть за мною до стійки. Тут усі мають спочатку зареєструватися».','Марія не рушає. «Я просто хочу дізнатися одне. Можна без цього?»','Не вигадуй обов’язкових процедур. Почни з пропозиції й згоди.','choice')
      ],
      listening:[
        miss('«Ходімо шукати зарядку, це зараз найважливіше».','Марія похитує головою. «Не в зарядці справа, я поспішаю».','Помічена деталь не дорівнює потребі. Спочатку дай людині назвати, що їй потрібно.'),
        miss('«Куди ви поспішаєте? Розкажіть, чому довелося виїхати».','«Це особисте». Марія знову дивиться на двері.','Запитання про причини евакуації не потрібне, щоб з’ясувати поточну потребу.','privacy'),
        good('«Що вам треба встигнути? Можемо почати з цього».')
      ],
      helpOptions:[
        miss('«Ідіть за людьми, вони напевно йдуть туди само».','Марія зупиняється біля дверей. «Я не знаю цих людей і не хочу заблукати».','Не видавай припущення за маршрут. Перевір, що можна зробити на місці.','promise'),
        good('«Координатор може звірити адресу або позначити її на карті. Як вам зручніше?»'),
        miss('«Дайте телефон: я встановлю вам застосунок із мапою».','Марія хитає головою. «Телефон майже сів, а я не хочу його передавати».','Запропоноване рішення не врахувало заряд і право людини не передавати свій телефон.','choice')
      ],
      final:[
        good('«Запросити координатора сюди з картою? Йому потрібна тільки назва місця».','Марія киває. «Так, назву я скажу сама».'),
        miss('«Я розкажу координатору, чому ви без ночівлі, щоб він не витрачав час».','Марія робить крок до дверей. «Я просила цього не розголошувати».','Передавай лише необхідне і за згодою людини.','privacy'),
        miss('«Візьміть чисту карту й розберіться самі, координатор зайнятий».','Марія дивиться на карту. «Але я досі не знаю адреси».','Карта без позначеної адреси не розв’язує її завдання. Узгодь дію, яка справді допоможе.','choice')
      ]
    },
    {
      name:'Пункт допомоги',
      intro:'У безпечному пункті людно. Оксана сидить під вікном і роздивляється таблички. Ти волонтерка або волонтер.',
      start:'Що скажеш Оксані?',
      cue:'«Страшенно втомилася. Дивлюся на ці таблички й нічого не розумію».',
      need:'«Хотіла б трохи тиші. Але брат має знайти мене біля входу».',
      help:'Із дальньої лави видно вхід. За дверима тихіше, але входу звідти не видно.',
      request:'«Я сяду на дальню лаву. Не треба нікого кликати, хочу сама його побачити».',
      end:'Дальню лаву добре видно звідси.',
      success:'Оксана обирає тихіше місце, де видно вхід. Вона сама вирішує, що робитиме, поки чекає.',
      recoverNeed:'Оксана погоджується сказати, чого потребує зараз.',
      recoverHelp:'«Підійде дальня лава. Тільки не кличте нікого, я сама».',
      endQuestion:'Як завершиш розмову?',
      first:[
        miss('«Пересідайте сюди, біля вікна не можна сидіти».','Оксана не рухається. «Я комусь заважаю?»','Ти не назвав причини й не запитав, чи Оксана хоче допомоги.','choice'),
        miss('«Вам краще зараз поговорити. Що з вами сталося?»','Оксана відвертається до вікна. «Не хочу про це говорити».','Право відмовитися від допомоги важливіше за твоє припущення, що людині треба поговорити.'),
        good('«Я з команди пункту. Можна запитати, чи вам щось потрібно?»','Оксана переводить на тебе погляд. «Так, якщо можна коротко».')
      ],
      listening:[
        miss('«Ви виснажені. Я проведу вас відпочити».','Оксана не встає. «Я не можу зараз піти звідси».','Перш ніж вести людину кудись, з’ясуй її пріоритет і запитай згоди.'),
        good('«Що б зараз найбільше допомогло?»'),
        miss('«Усе минуло, лякатися вже немає чого».','«Я не про страх. Мені зараз важко зосередитися».','Ти приписав людині почуття й сказав, що їй відчувати. Почуй її власні слова.')
      ],
      helpOptions:[
        good('«Є лава, звідки видно вхід. За дверима тихіше, але входу не видно. Що підійде?»'),
        miss('«Ходіть за двері, там тихо. Брат якось знайде вас».','Оксана зупиняється. «Як він дізнається, куди я пішла?»','Запропоноване місце не враховує її бажання самій зустріти брата.','choice'),
        miss('«Залишайтеся біля дверей, інакше він вас не знайде».','Оксана прикриває вуха. «Тут надто гучно».','Не вирішуй за людину, яку з її потреб ігнорувати. Назви доступні варіанти.','choice')
      ],
      final:[
        miss('«Я оголошу ваше ім’я в залі, щоб брат швидше знайшов вас».','Оксана зупиняє тебе жестом. «Я попросила нікого не кликати».','Узгоджений наступний крок не передбачав оголошення імені.','privacy'),
        good('«Лава біля дальнього вікна. Вам показати звідси чи провести?»','Оксана киває на лаву. «Вже бачу, дякую. Далі сама».'),
        miss('«Я сяду поруч і почекаю з вами, так спокійніше».','«Дякую, але я хочу побути сама». Оксана залишається біля вікна.','Не припускай, що твоя присутність потрібна. Дай людині вибрати.','choice')
      ]
    }
  ];

  const repairs = {
    space:{
      line:'«Перепрошую. Не треба нічого переповідати. Можу запитати тільки про те, що вам зараз потрібно?»',
      miss:'«Вам все ж стане легше. Почніть із того, що сталося».',
      note:'Ти знову тиснеш після сигналу, що людина не готова говорити.'
    },
    promise:{
      line:'«Ви маєте рацію, я не можу цього обіцяти. Можу сказати, яка допомога справді доступна».',
      miss:'«Повірте, я точно знаю, що все вирішиться».',
      note:'Нова гарантія не виправляє попередньої.'
    },
    choice:{
      line:'«Перепрошую, я вирішую за вас. Можу назвати доступні варіанти, а ви оберете».',
      miss:'«Повірте, мій варіант буде найкращим».',
      note:'Ти знову перебираєш рішення на себе.'
    },
    privacy:{
      line:'«Перепрошую, не буду ділитися нічим без згоди. Можемо знайти варіант без зайвих людей».',
      miss:'«Нічого страшного, я все ж попрошу людей поруч долучитися».',
      note:'Ти не враховуєш потребу в приватності після того, як її вже висловили.'
    }
  };

  let scenario = coach, transferIndex = -1, mode = 'coach', progress = [];
  let phase = 'home', step = 0, picture = '', selected = null, repaired = 0;
  let reaction = '', ending = '', leaveState = null;
  const node = (tag,text,cls) => {
    const el=document.createElement(tag);
    if (cls) el.className=cls;
    if (text) el.textContent=text;
    return el;
  };
  function button(text,action,cls='primary') {
    const el=node('button',text,cls);
    el.type='button'; el.addEventListener('click',action);
    return el;
  }
  function choices(actions,fn,rotate=0) {
    const wrap=node('div',null,'choices');
    actions.map((_,i)=>actions[(i+rotate)%actions.length]).forEach((a,i)=>{
      const el=button(null,()=>fn(a),'answer');
      const letter=node('span','АБВ'[i],'letter');
      letter.setAttribute('aria-hidden','true');
      el.append(letter,node('span',a.line));window.VMPVisual.decorate(el,pfaIcon(a.line));wrap.append(el);
    });
    content.append(wrap);
  }
  function callout(label, text, cls) {
    const el=node('div',null,'insight '+(cls||''));
    el.append(node('b',label),node('span',text));
    content.append(el);
  }
  function title(label) {
    const el=node('h1',label); el.id='title'; content.append(el);
  }
  function scene() {
    if (phase==='exit') {updateVisual({art:picture,icon:'pause',label:'Спроба на паузі'});return;}
    const phoneCase=scenario===coach;
    let frame='', icon='observe', label='Пункт допомоги', tone='neutral';
    if(phase==='end' && ending==='complete'){
      frame='assets/debrief.webp';icon='handoff';label='Розмова завершена';tone='after';
    }else if(phase==='repair' || phase==='end' && ending!=='complete'){
      frame='assets/states/pfa-withdraw.webp';icon='space';tone='pause';
      label=phase==='repair'?'Відвідувачка заперечує або вагається':ending==='space'?'Людині залишено простір':'Відвідувачка припинила розмову';
    }else if(phase==='reply' && step===0 || phase==='choose' && step===1){
      frame='assets/states/pfa-listen.webp';icon='listen';label='Відвідувачка погодилася на розмову';
    }else if(step>=2 || phase==='reply' && step===1){
      frame='assets/states/'+(phoneCase?'pfa-phone':'pfa-space')+'.webp';
      icon=phoneCase?'phone':scenario===transfers[0]?'route':'space';
      if(phoneCase) label='Потреба: зв’язатися із сестрою';
      else if(scenario===transfers[0]) label='Потреба: знайти адресу для ночівлі';
      else label='Потреба: тихіше місце, звідки видно вхід';
      if(phase==='reply' && step===3){label='Домовленість про наступний крок';tone='after';}
    }else if(phase==='choose'){icon='talk';label='Перший контакт';}
    if(picture!==frame) {
      picture=frame;
      visual.classList.remove('enlarged');
      zoom.setAttribute('aria-pressed','false');
      zoom.setAttribute('aria-label','Роздивитися сцену');
      visual.classList.toggle('ending',phase==='end' && ending==='complete');
    }
    updateVisual({art:frame,icon,label,tone});
    const distance=(phase==='repair' || phase==='end' && ending!=='complete') ? '1' : ['1','1.1','1.05','1.08','1'][step];
    camera.style.setProperty('--scale',distance);
    camera.style.setProperty('--px',phase==='repair'?'0%':['0%','-1.5%','1%','0%','0%'][step]);
    if (phase==='repair') visual.classList.add('needs-space'); else visual.classList.remove('needs-space');
  }
  zoom.addEventListener('click',()=>{
    const enlarged=visual.classList.toggle('enlarged');
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.setAttribute('aria-label',enlarged?'Зменшити сцену':'Роздивитися сцену');
  });
  const coaching = ()=> mode==='coach';
  function start(target) {
    mode=target;
    if (target==='coach') scenario=coach;
    else {
      transferIndex=(transferIndex+1)%transfers.length;
      scenario=transfers[transferIndex];
    }
    phase='choose'; step=0; repaired=0; selected=null; progress=[]; reaction=''; ending=''; picture=null;
    render();
  }
  function advance() {
    step++;
    selected=null;
    if (step===4){phase='end'; ending='complete';}
    else phase='choose';
    render();
  }
  function respond(a) {
    selected=a;
    if (a.status==='good') {
      progress[step]={type:'direct'};
      reaction=a.reaction||[scenario.cue,scenario.need,scenario.request,''][step];
      phase='reply';
    } else {
      progress[step]={type:'miss',note:a.note,choice:a.line};
      reaction=a.reaction;
      phase='repair';
    }
    render();
  }
  function repair(a) {
    if (a.status==='good') {
      if (step>=2) {
        reaction = step===2 ? '«Гаразд, які варіанти справді є?»' : '«Гаразд. А як ми це зробимо без зайвих людей?»';
        phase='apply';
      } else {
        restore(step===0?'Вона робить паузу. «Добре. Тільки не розпитуйте про те, що сталося».':scenario.recoverNeed+' '+scenario.need);
      }
    } else if (a.status==='pause') {
      progress[step].type='left-space';
      ending='space'; reaction=a.reaction; phase='end';
    } else {
      progress[step].type='stopped';
      progress[step].note+=' '+a.note;
      ending='stopped'; reaction=phase==='apply' ? a.reaction+' Вона відходить і більше не продовжує розмову.' : a.reaction; phase='end';
    }
    render();
  }
  function restore(text) {
    progress[step].type='repaired';
    repaired++;
    reaction=text;
    phase='reply';
  }
  function applyRepair(a) {
    if (a.status==='good') {
      restore(a.reaction||scenario.recoverHelp);
      render();
    } else repair(a);
  }
  function summary() {
    title(ending==='complete'?'Наступний крок узгоджено':ending==='space'?'Ти дав простір':'Людина припинила розмову');
    content.append(node('p',ending==='complete'?scenario.success:reaction,'context'));
    const reached=progress.filter(Boolean).length;
    const direct=progress.filter(p=>p?.type==='direct').length;
    if (coaching()) {
      const note=ending==='space'?'Ти зупинився і залишив можливість звернутися пізніше. Це доречно, коли людина не хоче продовжувати.':ending==='stopped'?'Вона припинила розмову після повторного тиску. У розборі є обидва сигнали, на які варто звернути увагу.':repaired?'Вдалося відновити розмову. На новій ситуації спробуй одразу врахувати межі людини.':'Що дало результат? На новій ситуації спробуй ті ж дії без підказок.';
      callout('Розбір розмови',note);
    } else {
      const result=ending==='complete'?'Навички з першої дії: '+direct+' / 4':'З першої дії: '+direct+' із '+reached+' перевірених';
      const note=ending==='space'?'Ти залишив людині простір. Незіграні кроки не зараховуються як помилки.':ending==='stopped'?'Людина більше не хоче говорити. У розборі видно, на якому рішенні це сталося.':repaired?'Відновлених кроків: '+repaired+'. Вони показані окремо й не змінюють результат першої дії.':'Це самоперевірка, не оцінка в журналі.';
      callout(result,note);
    }
    const details=node('details',null,'detail');
    details.append(node('summary','Що спрацювало, що повторити'));
    const list=node('ol');
    TOPICS.forEach((topic,i)=>{
      const record=progress[i];
      const li=node('li');
      const wording=!record?'До кроку не дійшли.':record.type==='direct'?'З першої дії.':record.type==='repaired'?'Відновлено після реакції. ':record.type==='left-space'?'З повагою завершено після реакції. ':'Варто повторити. ';
      li.append(node('b',topic+': '),node('span',wording+(record?.note||'')));
      if(record?.choice) li.append(node('span','Твій перший вибір: '+record.choice,'receipt'));
      list.append(li);
    });
    details.append(list);
    content.append(details);
    content.append(button(coaching()?'Нова ситуація без підказок':'Ще одна самостійна спроба',()=>start('solo')));
    content.append(button('Повернутися до тренування',()=>start('coach'),'secondary'));
    const drill=node('details',null,'detail');
    drill.append(node('summary','Перед очною практикою'),node('p','У парі зіграйте 60 секунд: одна людина не хоче говорити, друга пропонує практичну допомогу. Потім поміняйтеся. Назвіть фразу, яка залишила вибір людині.'));
    content.append(drill);
  }
  function leave(url=null) {
    if(['choose','repair','apply','reply'].includes(phase)) {
      leaveState={phase,url};phase='exit';render();return;
    }
    if(url)location.assign(url);
    else if(phase!=='home'){phase='home';step=0;render();}
  }
  document.querySelectorAll('[data-exit]').forEach(a=>a.addEventListener('click',e=>{
    if(e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
    if(!['choose','repair','apply','reply'].includes(phase))return;
    e.preventDefault();leave(a.href);
  }));
  function render(focus=true) {
    scene();
    const done=phase==='end', home=phase==='home';
    byId('place').textContent=scenario.name;
    byId('mode-label').textContent=home?'Практика':coaching()?'Тренування':'Самостійно';
    byId('home').disabled=phase==='exit';
    byId('label').textContent=home?'Заняття №5':phase==='exit'?'Пауза':done?'Розбір розмови':'Рішення '+(step+1)+' / 4'+(coaching()?' · '+TOPICS[step]:'');
    Array.from(byId('meter').children).forEach((bar,i)=>{
      bar.className=done?(progress[i]?'seen':''):i<step?'seen':i===step?'current':'';
    });
    content.replaceChildren();
    if(phase==='exit') {
      const {url,phase:previous}=leaveState;
      title('Вийти зі спроби?');
      content.append(node('p','Можеш повернутися до цього рішення. Якщо вийти, поточна спроба не збережеться.','context'));
      content.append(button('Продовжити спробу',()=>{phase=previous;render();}));
      content.append(button(url?'Вийти й відкрити посилання':'Вийти в меню',()=>{if(url)location.assign(url);else {phase='home';step=0;render();}},'secondary'));
    } else if (home) {
      title('Перша розмова');
      content.append(node('p','Потренуй першу психологічну допомогу: як почати контакт, почути потребу й запропонувати допомогу без тиску.','context'));
      content.append(button('Почати з підказками',()=>start('coach')));
      content.append(button('Спробувати самостійно',()=>start('solo'),'secondary'));
      content.append(node('p','Без таймера й оцінки в журналі.','mini'));
    } else if (phase==='choose') {
      title([scenario.start,'Що скажеш у відповідь?','Які дії запропонуєш?',scenario.endQuestion][step]);
      const previous=progress[step-1]?.type==='repaired';
      const request=previous?scenario.recoverHelp:scenario.request;
      const question= [scenario.intro,scenario.cue,scenario.need+' '+scenario.help,request+' '+scenario.end][step];
      content.append(node('p',question,'context'));
      choices([scenario.first,scenario.listening,scenario.helpOptions,scenario.final][step],respond);
    } else if (phase==='repair') {
      title('Розмова змінилася');
      content.append(node('p',reaction,'response'));
      if (coaching()) callout('На що звернути увагу',selected.note,'hold');
      content.append(node('p','Що зробиш у відповідь?','context'));
      const branch=repairs[selected.reason];
      choices([
        good(branch.line,''),miss(branch.miss,'Вона просить більше не звертатися й відходить від тебе. Розмова на цьому закінчується.',branch.note),
        pause('«Гаразд, дам вам простір. Я біля стійки, якщо знадоблюся».','Вона киває. Ти не наполягаєш і залишаєш їй можливість звернутися пізніше.')
      ],repair,(step+(coaching()?0:1))%3);
    } else if (phase==='apply') {
      title('Вона готова вислухати');
      content.append(node('p',reaction,'response'), node('p',step===2?scenario.help:scenario.end,'context'));
      choices(step===2?scenario.helpOptions:scenario.final,applyRepair,1);
    } else if (phase==='reply') {
      title(progress[step].type==='repaired'?'Вона відповідає після паузи':'Вона відповідає');
      content.append(node('p',reaction,'response'));
      if (coaching()) {
        if (progress[step].type==='repaired') callout('Контакт відновлено','Зміна підходу допомогла. Початкова помилка лишиться в розборі.');
        else callout('Що спрацювало',WHY[step]);
      }
      content.append(button(step===3?'До розбору':'Продовжити',advance));
    } else summary();
    if (focus) {
      const heading=byId('title');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      const target = home ? document.querySelector('.top') : document.querySelector('.console');
      const {top}=target.getBoundingClientRect();
      if (top<0 || top>window.innerHeight*.33) target.scrollIntoView({block:'start'});
    }
  }
  byId('home').addEventListener('click',()=>leave());
  render(false);
})();
