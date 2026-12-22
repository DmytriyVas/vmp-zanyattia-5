'use strict';
// A practice cycle is isolated from regular drills and from the seven-station exam.
// Only a final decision advances the cycle. A page reload never randomizes a case.
const practical=(()=>{
 const key='lab58', phases=['Кровотеча','Дихання','Кровотеча','Дихання'];
 const variants=[['pulse','change','second','gasp'],['second','gasp','pulse','change']];
 const get=()=>data(key,null);
 function begin(){
  const prior=get();if(prior&&prior.rows.length<4)return prior;
  if(prior)put('labPrior',prior);
  const x={id:Date.now()+'-'+Math.random(),v:Math.random()<.5?0:1,rows:[],review:false};
  put(key,x);put('labArm',null);return x
 }
 function record(x,i,row){
  const live=get();
  if(!live||x.id!==live.id||i!==live.rows.length||i>=4||i===2&&!live.review)return false;
  live.rows.push(row);put(key,live);
  if(i%2===0)put('labArm',null);
  return true
 }
 function shell(title,body,back='#'){
  root.className='maxpage lab';document.title=title+' · ВМП та МНС';
  root.innerHTML=header(title,back)+body;bindAudio();window.scrollTo(0,0)
 }
 const titleOf=i=>(i<2?'Перша':'Друга')+' спроба · '+phases[i].toLowerCase();
 const nav=(i)=>action(i===1||i===3?'#lab/report':'#lab/run',i===1?'Розібрати першу спробу':i===3?'Порівняти спроби':'Далі · Оцінка дихання');
 function result(x,i,row){
  if(!record(x,i,row)){shell('Практикум','<h2>Цей етап уже завершено</h2>'+action('#lab','До практикуму'));return}
  // Replace the live station in the history. Back cannot submit the same decision twice.
  location.replace('#lab/step/'+i)
 }
 function outcome(row){
  return !row.complete?'Сцену зупинено':row.issues.length?'До повтору':'Без помилок'
 }
 function detail(r,i){
  return `<article class="labCase ${r.issues.length?'correct':''}"><small>${titleOf(i)}</small><h2>${outcome(r)}</h2>
    <p>${clean(r.lesson)}</p>
    ${r.issues.map(s=>'<p class="labIssue">'+clean(s)+'</p>').join('')}
    ${r.rate?'<strong>'+r.rate.mean+' за хв · '+r.rate.good+' з 29 інтервалів у цілі</strong>':''}
    <details><summary>Послідовність дій · ${r.events.length}</summary><ol>${r.events.map(s=>'<li>'+clean(s)+'</li>').join('')}</ol></details>
   </article>`
 }
 function insight(r,i){
  if(!r.complete)return i%2?'Перед повтором порівняй тривалість рухів грудної клітки та паузи між ними.':'На моделі простеж, що змінюється нижче турнікета. Зістав це з оглядом рани.';
  if(r.rate&&!r.rate.passed)return r.rate.quick>r.rate.slow?'Ти поспішав. У наступній серії спробуй робити довші інтервали.':'Натискання були надто рідкими або нерівномірними. Повтори серію в рівному темпі.';
  if(r.issues.length)return 'Проглянь журнал. У якому місці ти вже змінив натяг, а оцінка залишилася старою?';
  return i%2?'Поясни напарнику, які рухи ти побачив і чому вони вплинули на рішення.':'Поясни напарнику, чим ти підтвердив ефект останньої дії.'
 }
 function step(x,i){
  let r=x.rows[i];if(!r)return hub();
  const latest=i===x.rows.length-1;
  shell('Розбір',detail(r,i)+maxBox(insight(r,i),r.issues.length?1:3)+(latest?nav(i):action('#lab/report','До картки'))+action('#lab','До практикуму','book',false),'#lab')
 }
 const fmt=(r,i)=>[titleOf(i)+' · '+outcome(r)+' · '+r.at,r.lesson,...r.issues,...r.events.map((s,j)=>(j+1)+'. '+s),r.rate?'Темп '+r.rate.mean+'/хв. У цілі '+r.rate.good+'/29.':''].filter(Boolean).join('\n');
 function report(x,prior=false){
  if(!x?.rows.length)return hub();
  const rows=x.rows,finished=rows.length===4,review=rows.length===2&&!x.review;
  const badge=(r)=>!r?'Попереду':!r.complete?'Зупинка':r.issues.length?'Повторити':'Виконано';
  const mark=r=>r?'<b class="'+(r.issues.length?'loss':'win')+'">'+badge(r)+'</b>':'<span>—</span>';
  const grid=(k,a,b)=>'<div><span>'+k+'</span>'+mark(a)+mark(b)+'</div>';
  const compare=`<div class="labCompare"><div><span>Станція</span><b>Спроба 1</b><b>Спроба 2</b></div>${grid('Кровотеча',rows[0],rows[2])}${grid('Дихання',rows[1],rows[3])}
   <div><span>Ритм у цілі</span>${[1,3].map(j=>'<b>'+(rows[j]?.rate?rows[j].rate.good+' / 29':'—')+'</b>').join('')}</div></div>`;
  const task=finished?'Яка ознака змінила твоє рішення? Що ще потрібно перевірити на манекені?':'Назви вголос ознаку, на яку ти спирався. Яку дію треба перевірити повторно?';
  const copy=['Перші хвилини · '+users.name(),...rows.map(fmt),'Формувальне оцінювання. Фізичну техніку перевіряє викладач.'].join('\n\n');
  shell('Картка практикуму',`<small>${clean(users.name())} · ${prior?'Попередній цикл':rows.length+' / 4 станцій'}</small><h1>${finished?'Дві спроби':'Після першої спроби'}</h1>
   ${compare}<p class="mxSmall">Виконано — без зафіксованих помилок. Повторити — є помилки. Зупинка — хибне кінцеве рішення. Риска — даних немає. Умови спроб різні.</p>
   ${maxBox(task,1)}
   ${review?`<section class="labCoach"><h2>Між спробами</h2><p>Порівняй дві пари ознак, потім розпочни нові випадки без підказок.</p>
     <details><summary>Турнікет і кровотеча</summary><p>Рана може видаватися сухою. Навчений рятувальник перевіряє також пульс нижче турнікета. Якщо зберігається пульс або кровотеча, збільш натяг чи наклади другий вище. Перевір ефект знову. Перший не послаблюй.</p></details>
     <details><summary>Вдихи та паузи</summary><p>Поодинокі судомні вдихи не є нормальним диханням. Після повороту непритомної людини без ознак травми на бік стеж за диханням. Якщо воно перестало бути нормальним, негайно переходь до СЛР.</p></details>
     <button id="labAgain" class="gold">Друга спроба · нові умови ${glyph('arrow')}</button></section>`:finished?action('#lab','Завершити розбір','check'):action('#lab/run','Продовжити')}
   <div class="labControls"><button id="labCopy">Скопіювати звіт</button><button id="labPrint">Друк / PDF</button></div>
   <p class="mxSmall">Звіт містить псевдонім, час і дії. Передай його викладачу самостійно. Телефон вимірює інтервали між дотиками. Фізичну техніку перевіряють на очному занятті.</p>
   ${rows.map(detail).join('')}${action('#lab','До практикуму','back',false)}`,'#lab');
  $('#labCopy').onclick=()=>copyNote(copy,$('#labCopy'));$('#labPrint').onclick=()=>{
   const collapsed=[...document.querySelectorAll('.labCase details:not([open])')];
   collapsed.forEach(el=>el.open=true);
   window.addEventListener('afterprint',()=>collapsed.forEach(el=>el.open=false),{once:true});
   window.print()
  };
  if(review)$('#labAgain').onclick=()=>{const live=get();if(live?.id===x.id&&live.rows.length===2){live.review=true;put(key,live);location.hash='#lab/run'}else hub()}
 }
 function hub(){
  const x=get(),n=x?.rows.length||0,done=n===4,review=n===2&&!x.review;
  const goal=review?'Розбір перед другою спробою':done?'Моя картка результатів':x?'Продовжити · '+phases[n]:'Почати першу спробу';
  const tile=(label,topic,link,icon)=>`<a href="${link}" class="labTile">${glyph(icon)}<div><small>${label}</small><b>${topic}</b></div>${glyph('arrowR')}</a>`;
  shell('ВМП та МНС',`<section class="labHero"><div><small>Практикум · 2 спроби</small><h1>Перші<br>хвилини</h1><p>Оціни стан.<br>Перевір результат.</p></div></section>
    <p class="labLead">Двоє постраждалих. У першого вже є турнікет. Другий без свідомості. Допоможи кожному й поясни свої рішення.</p>
    <div class="labPath">${phases.map((v,i)=>'<span class="'+(i<n?'past':i===n?'now':'')+'">'+(i<n?'✓ ':i+1+' ')+v+'</span>').join('')}</div>
    ${action(done||review?'#lab/report':'#lab/run',goal,'play')}
    <p class="mxSmall">Після двох станцій Макс розбере твої дії. У другій спробі умови зміняться. Вийти можна кнопкою з будинком.</p>
    ${done?'<button id="labFresh">Почати новий цикл</button>':''}
    ${tile('Поточний профіль · '+clean(users.name()),'Змінити учасника','#profiles/lab','person')}
    ${tile('Для викладача','Як провести заняття','#lab/teach','book')}
    ${data('labPrior',null)?tile('Архів','Попередня картка','#lab/prior','report'):''}
    <h2>Спочатку потренуватися</h2>${maxCard()}${airCard()}
    ${action('#lessons','Усі 10 занять','book',false)}
    <p class="mxSmall">Дорослі · безпечне місце · домедична допомога за наказом МОЗ № 441. Тактичні ситуації MARCH опрацьовують окремо. Тренажер не засвідчує практичну кваліфікацію.</p>`);
  if(done)$('#labFresh').onclick=()=>{begin();location.hash='#lab/run'}
 }
 function teach(){
  const url=location.href.split(/[?#]/)[0]+'#lab';
  shell('Для викладача',`<small>Сестринська справа · 20 хв</small><h1>Як провести заняття</h1>
   <p>Мета — навчити студента помічати зміну стану та перевіряти наслідок свого втручання. Потрібні телефон із браузером та доступ до інтернету.</p>
   <button class="gold" id="giveLab">Скопіювати посилання групі ${glyph('share')}</button>
   <article class="labCase"><small>01 · 2 хв</small><h2>Розподіл ролей</h2><p>Один студент діє, другий мовчки фіксує ознаки. На спільному пристрої кожен обирає свій псевдонім. Профілі доступні іншим користувачам цього браузера.</p>
   <small>02 · 5 хв</small><h2>Перша спроба</h2><p>Попросіть учасника назвати ознаку перед кожним втручанням. Спостерігач відзначає, чи перевірив він ефект. Збережіть картку після двох станцій.</p>
   <small>03 · 4 хв</small><h2>Розбір</h2><p>Відкрийте послідовність дій. Запитайте, чи вистачає сухої рани для висновку. Попросіть описати різницю між одиничним вдихом і нормальним диханням.</p>
   <small>04 · 5 хв</small><h2>Нові умови</h2><p>Той самий студент виконує другу спробу. Зіставте рішення, повторні огляди й ритм. У серії з 30 дотиків тренажер оцінює 29 інтервалів. Це навчальний показник.</p>
   <small>05 · 4 хв</small><h2>Зворотний зв’язок</h2><p>Кожен називає одну дію, яку виправив або може обґрунтувати. Заплануйте окрему очну перевірку на тренажері кінцівки та манекені СЛР. Для наступного учасника змініть профіль.</p></article>
   <p>Дані зберігаються у браузері. Гостьовий сеанс тимчасовий. У картці доступні копіювання та друк. Автоматичного надсилання немає.</p>
   ${action('#lab','До практикуму')+action('#share','Усі посилання для групи','share',false)+action('sources.html','Джерела та обмеження','book',false)}`,'#lab');
  $('#giveLab').onclick=()=>copyNote(url,$('#giveLab'))
 }
 function open(t,k){
  let x=get();
  if(t==='teach')return teach();
  if(t==='prior')return report(data('labPrior',null),true);
  if(t==='report')return report(x);
  if(t==='step'&&x&&/^[0-3]$/.test(k))return step(x,Number(k));
  if(t!=='run')return hub();
  if(!x)x=begin();
  const i=x.rows.length;
  if(i===4||i===2&&!x.review){location.replace('#lab/report');return}
  const token={kind:variants[x.v][i],finish:r=>result(x,i,r),title:titleOf(i)};
  if(i%2)return breathPage(true,token);
  return maxPage('solo',token)
 }
 return {open,begin,record,get}
})();
