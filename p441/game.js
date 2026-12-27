const ENDPOINT="https://script.google.com/macros/s/AKfycbxzWnZyTOn50rCaQTg2ax-DwRlJK9tvHY4Nuan0Dcb9wEUInJDWhz9GcvUEgyZzUhKq/exec";
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let DATA=null,SEX='m';
const g=t=>String(t).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>SEX==='f'?b:a);
const PH=Object.fromEntries(['krov','slr','slrdity','obstr','bokove','insult','infarkt','hrudy','perelom','opik','shok','stz','march','sort'].map(k=>[k,['ph/'+k+'.webp',1,0,0]]));
const phCss=p=>p[1]===1?`background-image:url(${p[0]});background-size:cover;background-position:center`:`background-image:url(${p[0]});background-size:${p[1]*100}% ${p[1]*100}%;background-position:${p[2]*100}% ${p[3]*100}%`;


let idleT=0,wrongHere=0,S=null,steps=[],si=0,errs=[],hints=0,streak=0,t0=0,stepOkDone=false,cleanup=()=>{},photoVersion=0,screen=0;
const guestLoad=()=>({story:LS.get('p441.guest.story',{}),free:LS.get('p441.guest.free',{})});
// новий гість починає з чистого аркуша; іменні профілі не чіпаємо
const guestReset=()=>{for(const [k,v] of [['p441.guest.story',{}],['p441.guest.free',{}],['p441_ach',[]],['p441_achlog',{nohint:{},practice:[]}],['p441_blitz',0]])LS.set(k,v)};
const lastP=LS.get('p441.last',null);
let MODE='story',session='chapter',replaySteps=null,player=lastP&&lastP.n?{n:lastP.n,gr:lastP.gr,memory:{story:{},free:{}}}:null,guest=guestLoad(),report=false;
const byId=id=>DATA.scenarios.find(x=>x.id===id);
const CHS=()=>DATA.story.ch;
const chOf=id=>CHS().find(c=>c.id===id);
const SEAS={'осінь':['Осінь','0 0'],'зима':['Зима','100% 0'],'весна':['Весна','0 100%'],'літо':['Літо','100% 100%']};
const SEASON_OK={};
const stars=n=>`<span class="st" aria-label="${n} з 3">${[0,1,2].map(i=>`<i aria-hidden="true" class="${n>=i+1?'on':n>i?'half':''}">★</i>`).join('')}</span>`;
const rank=p=>DATA.story.ranks.filter(([q])=>q<=p).at(-1)[1];
function results(mode=MODE){
 if(!player)return guest[mode];
 const data=LS.get(Practice.profileKey(player,mode),{});
 return {...data,...player.memory[mode]};
}
function savePoints(score){
 const r=results();r[S.id]=Math.max(r[S.id]||0,score);
 if(!player){guest[MODE]=r;LS.set('p441.guest.'+MODE,r);return false}
 player.memory[MODE]=r;
 try{localStorage.setItem(Practice.profileKey(player,MODE),JSON.stringify(r));return true}catch{return false}
}
function trust(){const r=results('story');return Math.round(CHS().reduce((a,c)=>a+(r[c.id]||0),0)/(CHS().length*3)*100)}
function unlocked(idx){const r=results('story');return MODE==='free'||CHS().slice(0,idx).every(c=>r[c.id]!=null)}
function trustBar(){
 const tp=trust();
 return `<div class="trust"><span>Довіра</span><span class="vb"><i style="width:${tp}%"></i></span><b>${tp}%</b></div><div class="rank"><b>${esc(rank(tp))}</b> · ${Object.keys(results('story')).length} з ${CHS().length} розділів</div>`;
}
async function boot(){
 try{
  const response=await fetch('scenarios.json?v=389140');if(!response.ok)throw Error();
  DATA=await response.json();
 }catch{
  $('#hub').innerHTML='<p>Не вдалося завантажити сценарії. Перевір з’єднання.</p><button class="cta" id="retry">Спробувати знову</button>';
  $('#retry').onclick=boot;return;
 }
 const i=new Image();i.onload=()=>{SEASON_OK.ok=1;document.querySelectorAll('.sm').forEach(e=>e.style.backgroundImage='url(../field/max-season.webp)')};i.src='../field/max-season.webp';
 hub();openLink();
 if(!location.hash)Atlas.title({sfx:()=>{beep(523,.09);setTimeout(()=>beep(659,.09),90);setTimeout(()=>beep(784,.16),180)}});
}


const quick=Stations.catalog;
const pad=n=>String(n).padStart(2,'0');
const totalCh=()=>CHS().length;
const linkTo=id=>location.origin+location.pathname+'#'+id;
const arrow='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const linkIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 15l6-6m-6 0 4-4a4.3 4.3 0 0 1 6 6l-3 3m-1 1-4 4a4.3 4.3 0 0 1-6-6l3-3"/></svg>';
const icon='<svg width="32" height="32" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#ff975e"/><path d="M6 21h8l3-10 5 18 3-11 2 3h7" stroke="#13191e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const mainSkills=['tourniquet','aed','start','adult','child','airway','chest','field','monitor','limb','cool','heart','call','shock','crush'];
const themeTitles={obstr:'Стороннє тіло',bokove:'Бокове положення',insult:'Інсульт',infarkt:'Інфаркт',slr:'СЛР і дефібрилятор',perelom:'Перелом',shok:'Шок',krov:'Масивна кровотеча',stz:'Тривале здавлення',hrudy:'Поранення грудей',opik:'Опіки',slrdity:'СЛР у дитини',march:'Допомога в небезпеці',sort:'Сортування START'};
function shareLink(id,b){
 const url=linkTo(id);
 const prev=b.innerHTML;
 const fallback=()=>window.prompt('Скопіюй посилання на вправу',url);
 if(!navigator.clipboard)return fallback();
 navigator.clipboard.writeText(url).then(()=>{b.innerHTML='✓';b.setAttribute('aria-label','Скопійовано');setTimeout(()=>{b.innerHTML=prev;b.setAttribute('aria-label','Копіювати посилання')},1600)}).catch(fallback);
}
function openLink(){
 const id=location.hash.slice(1);
 if(id==='practice'){MODE='free';return hub(true)}
 if(Object.hasOwn(quick,id)){MODE='free';hub(true);return workshop(id)}
 const s=byId(id);
 if(s){let live='';try{live=sessionStorage.getItem('p441.live')}catch{}
  // після оновлення сторінки посеред сюжету лишаємось у сюжеті; чуже посилання — вільна практика
  MODE=live===id?'story':'free';hub(true);pre(s)}
}
function workshop(key,forced){
 const st=Stations.unit(key,forced?{variant:forced}:{});
 start(byId(st.scene),'practice',[st],key);
}
function hub(keep){if(keep!==true)MODE='story';
 const story=MODE==='story',R=results(),all=CHS(),next=all.find(c=>R[c.id]==null);
 const current=next||all.at(-1);
 const completed=all.filter(c=>R[c.id]!=null).length;
 const person=player?esc(player.n):'Гість';
 const meter=all.map(c=>`<i class="${R[c.id]!=null?'lit':c===current?'active':''}"></i>`).join('');
 let h=Atlas.header(story,person,completed,all.length);
 if(!story){
  h+=`<div class="training"><h1>Вільна практика</h1><p>Вибери навичку або повний сценарій. Результати практики зберігаються окремо від сюжету.</p></div>`;
  h+=`${Coach.setup()}<div class="sectionTitle"><h2>Відпрацюй дію</h2><small>${linkIcon} Копіювати посилання</small></div>
  <div class="skillGrid">${mainSkills.map(key=>{const [id,title,,,,why]=quick[key];return `<article class="skill">
   <button class="launch" data-qk="${key}"><span class="thumb" style="${phCss(PH[id])}"></span><span><b>${title}</b><em>${esc(why)}</em></span></button>
   <button class="linkbtn" aria-label="Копіювати посилання · ${esc(title)}" data-copy="${key}">${linkIcon}</button></article>`}).join('')}</div><h2 class="allEvents">Повні сценарії</h2>`;
 }
 if(story)h+=`<section id="nextMax"></section><div class="worldbar"><button class="listbtn" id="listT" aria-controls="chList" aria-expanded="false">Усі розділи</button><button class="listbtn" id="mapTips" aria-controls="maxTips" aria-expanded="false">Як грати?</button></div><div id="maxTips" hidden></div><div id="chList" hidden>`;
 let last='';
 all.forEach((c,idx)=>{
  const ok=unlocked(idx),r=R[c.id],active=story&&next===c;
  if(story&&last!==c.season){
   last=c.season;
   h+=`<h3 class="season"><span>${SEAS[c.season][0]}</span><i></i>${pad(all.filter(x=>x.season===last).length)}</h3>`;
  }
  h+=`<div class="chapter ${active?'active':''} ${ok?'':'locked'}"><button class="goChapter" data-id="${c.id}" ${ok?'':'disabled'}>
   <span class="thumb" style="${phCss(PH[c.id])}"><span>${pad(idx+1)}</span></span>
   <span class="desc"><small>${story?esc(c.date):'Тема '+pad(idx+1)}</small><b>${esc(story?storyName(c):themeTitles[c.id])}</b><em>${esc(story?themeTitles[c.id]:c.place)}</em></span>
   <span class="lead">${r!=null?stars(r):ok?arrow:'<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-label="Завершити попередню історію"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'}</span></button>
  ${story?'':`<button class="linkbtn" aria-label="Копіювати посилання · ${themeTitles[c.id]}" data-copy="${c.id}">${linkIcon}</button>`}</div>`;
 });
 if(story)h+='</div><div id="world" class="world"></div>';
 if(story)h+=`<div class="track"><div><strong>${esc(rank(trust()))}</strong><span>Довіра ${trust()}%</span></div><div class="ticks">${meter}</div><small>Пройдено ${completed} із ${all.length}</small></div>`;
 h+=`<div id="moreModes"></div><footer class="foot"><details><summary>Як грати й оцінювати результат</summary>
 <p>Обирай дії за станом постраждалого. Макс пояснює наслідки. У сюжеті пройди розділ до розбору, щоб відкрити наступний. Не поспішай заради часу.</p>
 <p>Без помилок можна отримати 3 зірки. Одна або дві помилки залишають 2 зірки, три або чотири залишають 1. Після п’яти помилок зірок немає. Кожна підказка коштує пів зірки. Якщо пропустиш обов’язкову дію у вправі в кав’ярні, отримаєш щонайбільше одну зірку. Довіра залежить від найкращих результатів у всіх розділах.</p>
 <details><summary>На чому ґрунтується гра</summary>
 <p>Навчальна симуляція окремих алгоритмів. Силу натискань, глибину компресій і техніку маніпуляцій перевіряй з інструктором на манекені. За реальної небезпеки звертайся до 103 або 112.</p>
 <a href="https://moz.gov.ua/uk/decrees/nakaz-moz-ukraini-vid-09032022--441-pro-zatverdzhennja-porjadkiv-nadannja-domedichnoi-dopomogi-osobam-pri-nevidkladnih-stanah" target="_blank" rel="noopener">Наказ МОЗ України № 441 від 09.03.2022 ↗</a>
 <p>MARCH допомагає запам’ятати пріоритети. Для сортування дорослих під час масової події підготовлена команда може застосувати модель START. Ця модель не входить до наказу № 441.</p>
 <a href="https://chemm.hhs.gov/incident-primer/triage/start-triage" target="_blank" rel="noopener">Алгоритм START · CHEMM ↗</a></details>
 <div class="credits"><b>Над проєктом працювали</b><span>Паламарчук Дмитро Васильович, автор, голова ЦК хірургічних дисциплін</span><span>Ящук Оксана Володимирівна</span><span>Варгаракі Стела Валеріївна</span><span>Пєнов Вадим Васильович</span><span>Грицик Михайло Юрійович</span><span>Анісімов Олександр Олександрович</span><span>Мисова Вікторія Миколаївна</span><small>КЗ «Одеський обласний базовий медичний фаховий коледж» · 2026</small></div></footer>`;
 $('#hub').innerHTML=h;
 $('#profile').onclick=()=>pre(null);
 if(!story){
  const mode=$('.coachMode');
  const update=()=>{mode.querySelector('p').textContent=mode.querySelector('input:checked').value==='on'?'Спершу спробуй керування без таймера й оцінки.':'Натисни на картку, щоб почати без розминки.'};
  mode.onchange=update;update();
 }
 $('#homeMax').onclick=()=>Atlas.title({force:true});
 document.querySelectorAll('[data-qk]').forEach(b=>b.onclick=()=>Coach.open(b.dataset.qk,()=>workshop(b.dataset.qk)));
 document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>shareLink(b.dataset.copy,b));
 document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{history.replaceState(null,'',location.pathname+location.search);MODE=b.dataset.m;hub(true);window.scrollTo(0,0)});
 document.querySelectorAll('.goChapter:not(:disabled)').forEach(b=>b.onclick=()=>pre(byId(b.dataset.id)));
 if(story){
  $('#listT').onclick=()=>{const l=$('#chList'),o=l.hidden;l.hidden=!o;$('#listT').setAttribute('aria-expanded',o);$('#listT').textContent=o?'Згорнути список':'Усі розділи';if(o)$('#listT').scrollIntoView({block:'start'})};
  const map={chs:all,results:R,unlocked,current:current.id,onOpen:c=>pre(byId(c.id)),seek:keep!==true,lines:DATA.max.map||{},seasonPose:s=>SEAS[s][1],mapSeen:()=>LS.get('p441_mapseen',[]),setMapSeen:v=>LS.set('p441_mapseen',v),sfx:()=>beep(320,.04,'sine',.03)};
  Atlas.top($('#nextMax'),map);World.render($('#world'),map);
 }
}

function closePre(){
 screen++;$('#pre').classList.remove('on');$('#preW').innerHTML='';$('#hub').inert=false;
 history.replaceState(null,'',location.pathname+location.search);
}
function pre(s){
 $('#preW').classList.toggle('cafeBrief',s?.id==='obstr'&&MODE==='story');
 screen++;const current=s&&player?player:null;
 $('#hub').inert=true;$('#pre').classList.add('on');
 let sex=SEX;
 const story=s&&MODE==='story',c=story&&chOf(s.id);
 const mx=story?SEAS[c.season][1]:'0 0';
 $('#preW').innerHTML=`<button class="back" id="preX">← На головну</button>
 ${s?`<div class="cov brief" style="${phCss(PH[s.id])}"><span>${story?esc(c.date):esc(s.por)}</span></div><h2>${esc(story?storyName(c):s.title)}</h2>${story?`<p class="story">${esc(g(c.before))}</p><div class="mxrow"><div class="mxf" style="background-image:url(../field/max-season.webp);background-position:${mx}"></div><div class="bub">${esc(g(c.max))}</div></div>${c.choice?`<div class="flavor"><b>${esc(g(c.choice[0]))}</b>${c.choice[1].map((o,i)=>`<button class="op" data-fl="${i}"><span>${esc(g(o[0]))}</span></button>`).join('')}<div id="flr"></div></div>`:''}`:`<p class="micro">${esc(g(s.intro))}</p>`}`:'<h2>Змінити учасника</h2><p class="micro">На спільному телефоні введи свої дані. Щоб повернутися до свого прогресу, повтори ім’я та групу. Результати гостя зберігаються в цьому браузері до зміни учасника.</p>'}
 ${s&&!current?'<button class="cta" id="guest">Почати як гість</button>':''}
 <p class="micro" style="margin:12px 2px 6px">Як до тебе звертатися?</p><div class="row2 names"><button class="ghost${sex==='m'?' sel':''}" data-s="m">Він</button><button class="ghost${sex==='f'?' sel':''}" data-s="f">Вона</button></div>
 <details id="who" ${current||!s?'open':''}><summary>Вказати ім’я та групу</summary>
 <label>Прізвище та ім’я<input id="nN" class="fld" maxlength="90" autocomplete="off" value="${esc(current?.n||'')}"></label>
 <label>Група<input id="nG" class="fld" maxlength="32" autocomplete="off" value="${esc(current?.gr||'')}"></label>
 <p class="micro">Ім’я, група і прогрес зберігаються у цьому браузері. Це локальний профіль без пароля.</p>
 ${s?'<label class="opt"><input type="checkbox" id="send">Надіслати викладачу ім’я, групу, результат і розбір помилок після завершення</label>':''}
 <div id="notice" role="alert"></div>
 <button class="cta" id="student">${s?'Почати виклик':'Вибрати профіль'}</button></details>
 ${current||!s?`<button class="ghost" id="guest">${s?'Почати як гість':'Новий гість'}</button>`:''}
 <p class="micro">Гість тренується без надсилання результатів.</p>`;
 if(story){
   const box=$('#preW'),fl=box.querySelector('.flavor');
   $('#preX').textContent='← До карти';
   if(fl){
    const note=document.createElement('small');note.className='introNote';note.textContent='На оцінку не впливає';fl.prepend(note);
    $('#flr').setAttribute('aria-live','polite');
   }
   if(s.id==='obstr'){
    const head=document.createElement('div');head.className='cafeHead';
    head.append($('#preX'));head.insertAdjacentHTML('beforeend','<span>Осінь · Розділ 1 з '+CHS().length+'</span>');box.prepend(head);
    const cover=box.querySelector('.cov');cover.append(box.querySelector('h2'));
    const options=document.createElement('details');options.className='cafeSetup';
    options.innerHTML='<summary>Як до тебе звертатися?</summary>';
    const names=box.querySelector('.names');names.previousElementSibling.replaceWith(options);options.append(names);
    if(!current)box.insertBefore(options,$('#who'));
   }
   const key=Object.keys(quick).find(k=>quick[k][0]===s.id);
   if(key){
    const coach=document.createElement('button');coach.className='tryMax';coach.type='button';
    coach.innerHTML='<i aria-hidden="true" style="background-position:'+mx+'"></i><span>Максе, покажи рух</span><small>Без оцінки</small>';
    (current?$('#who'):$('#guest')).before(coach);
    coach.onclick=()=>Coach.open(key,()=>coach.focus({preventScroll:true}),true);
   }
 }
 $('#preW').scrollTop=0;
 $('#preX').onclick=closePre;
 if(story){const b=BRIEF[s.id],u=b?photoUrl(s.id,b):`../field/p441/story/${s.id}.webp`,cv=$('#preW .cov');if(!MISSING.has(u)){const im=new Image();im.onload=()=>{if(cv.isConnected){cv.style.backgroundImage=`url(${u})`;cv.style.backgroundSize='cover';cv.style.backgroundPosition='center '+(b?FOCUS[s.id]?.[b]??50:50)+'%'}};im.onerror=()=>MISSING.add(u);im.src=u}}
 document.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-fl]').forEach(x=>{x.disabled=true;x.classList.toggle('ok',x===b);x.style.opacity=x===b?1:.45});SND.tap();
  if(s.id==='obstr'){
   const box=$('#preW');box.querySelector('.mxrow')?.remove();
   box.querySelector('.flavor').classList.add('answered');
   const reply=box.querySelector('#flr');reply.parentElement.querySelector('b').textContent=b.textContent;
   requestAnimationFrame(()=>{if(reply.isConnected)(current?$('#who'):$('#guest'))?.scrollIntoView({block:'nearest'})});
  }
  $('#flr').innerHTML=`<div class="mxrow"><div class="mxf" style="background-image:url(../field/max-season.webp);background-position:${mx}"></div><div class="bub ok">${esc(g(c.choice[1][+b.dataset.fl][1]))}</div></div>`});
 document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
  sex=b.dataset.s;document.querySelectorAll('[data-s]').forEach(a=>a.classList.toggle('sel',a===b));
 });
 const choose=asStudent=>{
  if(asStudent){
   const n=$('#nN').value.trim().replace(/\s+/g,' '),gr=$('#nG').value.trim().replace(/\s+/g,' ');
   if(n.length<3||!gr||/^[=+\-@]/.test(n)||/^[=+\-@]/.test(gr)){
    $('#notice').textContent='Введи ім’я та групу. Почни з літери або цифри.';return;
   }
   const next={n,gr,memory:{story:{},free:{}}};
   if(!player||Practice.profileKey(player,MODE)!==Practice.profileKey(next,MODE))player=next;
   LS.set('p441.last',{n,gr});
  }
  if(!asStudent){player=null;if(!s)guestReset()}
  if(!s||asStudent)guest=guestLoad();
  report=!!(asStudent&&s&&$('#send').checked);
  SEX=sex;hub(true);
  if(!s){closePre();window.scrollTo(0,0);return}
  if(MODE==='story'){
   if(!unlocked(CHS().findIndex(c=>c.id===s.id))){closePre();window.scrollTo(0,0);return}
   closePre();start(s);
  }else{closePre();start(s)}
 };
 $('#student').onclick=()=>choose(true);$('#guest').onclick=()=>choose(false);
}

const storyName=c=>({obstr:'Кава з присмаком паніки',bokove:'Залік, після якого стало темно',insult:'Пан Віктор на зупинці',infarkt:'«Піду після зміни»',slr:'Шість хвилин потому',perelom:'Ожеледиця',shok:'«Та все нормально»',krov:'Ранок після вибуху',stz:'Під завалами',hrudy:'Не тягни!',opik:'Кукурудза на дачі',slrdity:'Тимко не відповідає',march:'Андрій у відпустці',sort:'Шестеро на зупинці'}[c.id]||c.place);

/* ---------- Макс ---------- */
const SPR={ok:['../field/max.webp','100% 100%'],think:['../field/max.webp','100% 0'],point:['../field/max.webp','0 100%'],calm:['../field/max.webp','0 0']};
const YELL=['0 0','100% 0','0 100%','100% 100%'];
const FUN={};
function face(kind){const f=$('#mxF');let u,p;
 if(kind==='bad'){u='../field/max-yell.webp';p=pick(YELL);if(FUN['max-fun-1']&&Math.random()<.35){u='../field/max-fun-1.webp';p=pick(['100% 0','0 100%'])}if(FUN['max-fun-3']&&Math.random()<.3){u='../field/max-fun-3.webp';p=pick(['0 0','100% 0'])}}
 else if(kind==='ok'){[u,p]=SPR.ok;if(FUN['max-fun-1']&&Math.random()<.4){u='../field/max-fun-1.webp';p='0 0'}}
 else if(kind==='idle'){[u,p]=SPR.think;if(FUN['max-fun-1']){u='../field/max-fun-1.webp';p='100% 100%'}}
 else if(kind==='hint'){[u,p]=SPR.point;if(FUN['max-fun-2']){u='../field/max-fun-2.webp';p='100% 0'}}
 else if(kind==='streak'){[u,p]=SPR.ok;if(FUN['max-fun-3']){u='../field/max-fun-3.webp';p='100% 100%'}}
 else [u,p]=SPR.calm;
 let sz='';const PZ={bad:['facepalm','shock','stop'],ok:['thumbs','cheer'],streak:['cheer'],hint:['point-down','think'],idle:['think','timer']}[kind];if(PZ&&Math.random()<.7){u=`../field/p441/ui/max-${pick(PZ)}.webp`;p='50% 18%';sz='160%'}
 f.style.backgroundImage=`url(${u})`;f.style.backgroundPosition=p;f.style.backgroundSize=sz;f.classList.remove('shake');if(kind==='bad'){void f.offsetWidth;f.classList.add('shake')}}
let mxT=0;function say(t,kind='calm',ms){const m=$('#mx');face(kind);const b=$('#mxB');b.className='bub'+(kind==='bad'?' bad':kind==='ok'||kind==='streak'?' ok':'');b.textContent=g(t);b.scrollTop=0;m.classList.remove('hide');clearTimeout(mxT);if(ms)mxT=setTimeout(()=>m.classList.add('hide'),ms);speak(g(t))}
function speak(t){try{if(!LS.get('p441_voice',false)||!speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='uk-UA';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
/* ---------- звук ---------- */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();return AC}catch(e){return null}};
function beep(f,d=.12,type='sine',v=.15){const a=ac();if(!a)return;const o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(v,a.currentTime);gn.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(gn).connect(a.destination);o.start();o.stop(a.currentTime+d)}
const SND={ok:()=>{beep(660,.1);setTimeout(()=>beep(990,.14),90)},bad:()=>{beep(180,.25,'sawtooth',.12)},tap:()=>beep(420,.05,'square',.06)};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
/* ---------- гра ---------- */


function clearStep(){
 $('#cutsc')?.remove();
 cleanup();cleanup=()=>{};photoVersion++;clearTimeout(mxT);clearTimeout(idleT);wrongHere=0;
 $('#mx').classList.add('hide');
 try{speechSynthesis.cancel()}catch{}
}
let cafeAttempt=null;
function start(s,kind='chapter',only=null,key=s.id){
 clearStep();cafeAttempt=null;S=s;session=kind;
 $('#game').classList.toggle('inCafe',s.id==='obstr');replaySteps=only;steps=only||Stations.build(s);
 si=0;errs=[];hints=0;streak=0;t0=Date.now();
 $('#game').classList.add('on');$('#end').classList.remove('on');$('#hub').style.display='none';
 $('#gT').textContent=kind==='chapter'&&MODE==='story'?storyName(chOf(s.id)):kind==='practice'?quick[key][1]:kind==='review'?'Повторення помилок':themeTitles[s.id];
 $('#gX').onclick=()=>{if(kind!=='chapter'||confirm('Вийти на головну? Ця спроба не збережеться.'))quit()};
 history.replaceState(null,'','#'+key);
 try{sessionStorage.setItem('p441.live',kind==='chapter'&&MODE==='story'?key:'')}catch{}
 show();
}
addEventListener('hashchange',()=>{
 if(!DATA||$('#game').classList.contains('on')||$('#end').classList.contains('on')||$('#pre').classList.contains('on'))return;
 if(location.hash==='#practice'||!location.hash){
  $('#coverMax')?.remove();document.body.classList.remove('titled');$('#hub').inert=false;
  MODE=location.hash?'free':'story';hub(true);window.scrollTo(0,0)
 }
});
function quit(){
 clearStep();closePre();$('#game').classList.remove('on');$('#end').classList.remove('on');
 $('#hub').style.display='';hub(true);window.scrollTo(0,0);if(MODE==='story')setTimeout(()=>World.seek(),200);
 if(MODE==='free')history.replaceState(null,'',location.pathname+location.search+'#practice');
}
const MISSING=new Set();
const REDRAWN={'slr/05-ruky':3,'slr/06-kompresiia':3,'obstr/08-bez-svidomosti':2}; // виправлені руки: телефон не повинен узяти старе фото з кешу
const photoUrl=(id,fr)=>`../field/p441/${id}/${fr}.webp${REDRAWN[id+'/'+fr]?'?v='+REDRAWN[id+'/'+fr]:''}`;
// На картці розділу показуємо те, про що йдеться в тексті, а не усміхненого героя до пригоди
const BRIEF={bokove:'01-zagalnyi',insult:'01-zagalnyi',infarkt:'01-zagalnyi',slr:'01-zagalnyi',shok:'01-zagalnyi',krov:'a01-zagalnyi',stz:'01-zagalnyi',hrudy:'02-rana',slrdity:'01-zagalnyi',sort:'01-zagalnyi'};
function setPhoto(fr,red=false){
 const token=++photoVersion,id=S.id;
 const el=$('#ph');
 const url=photoUrl(S.id,fr);
 el.className=red?'red kb':'kb';
 el.setAttribute('style',phCss(PH[S.id]));
 if(MISSING.has(url))return;
 const i=new Image();
 i.onload=()=>{if(token===photoVersion){el.style.backgroundImage=`url(${url})`;el.style.backgroundSize='cover';el.style.backgroundPosition='center '+(FOCUS[id]?.[fr]??50)+'%'}};
 i.onerror=()=>MISSING.add(url);
 i.src=url;
}
function pills(){
 $('#gP').innerHTML=steps.map((x,i)=>`<u class="${i<si?'d':i===si?'c':''}"></u>`).join('');
 $('#gK').textContent=(session==='chapter'?`Крок ${si+1} з ${steps.length}`:session==='review'?`Повтор ${si+1} з ${steps.length}`:'Без оцінки')+(session==='chapter'&&player?' · '+player.n:'');
}
function reveal(id){$(id)?.scrollIntoView({block:'nearest'})}
function nextButton(text){
 $('#fb').innerHTML=`<div class="why">${esc(g(text))}<small>${esc(steps[si].ref)}</small></div><button class="cta" id="nx">${si+1===steps.length?'Розбір':'Далі →'}</button>`;
 const at=si;
 $('#nx').onclick=()=>{if(si!==at)return;si++;show()};reveal('#nx');
}
function cutscene(u,st){const old=document.getElementById('cutsc');if(old)old.remove();const d=document.createElement('div');d.id='cutsc';
 d.innerHTML=`<div class="cutImg" style="background-image:url(${u})"></div><div class="cutCap"><small>${esc(st.ref||'')}</small><b>${esc(g(st.objective||st.q||''))}</b><span>Торкнись, щоб почати</span></div>`;
 document.body.append(d);requestAnimationFrame(()=>d.classList.add('on'));let gone=false;const close=()=>{if(gone)return;gone=true;d.classList.remove('on');setTimeout(()=>d.remove(),350)};
 d.onpointerdown=e=>{e.preventDefault();close()};setTimeout(close,2600)}
function show(){
 clearStep();stepOkDone=false;
 const st=steps[si];
 if(!st){finish();return}
 pills();setPhoto(st.b||st.f); // b — кадр ДО відповіді, f — після правильної
 $('#game').classList.toggle('lab',!!st.drill);$('#game').classList.remove('cut');
 if(st.drill&&st.f&&S.id!=='obstr'){const currentScreen=screen;const u=`../field/p441/${S.id}/${st.b||st.f}.webp`;if(!MISSING.has(u)){const im=new Image();const t0=performance.now();im.onload=()=>{if(screen!==currentScreen||!$('#game').classList.contains('on')||steps[si]!==st||performance.now()-t0>900)return;cutscene(u,st)};im.src=u}}
 if(st.drill==='beat')return rhythm(st);
 if(st.drill==='band')return band(st,st.variant);
 if(st.drill==='aed')return aed(st);
 if(st.drill==='triage')return triage(st);
 if(['dispatch','cardiac'].includes(st.drill))return contact(st);
 if(['seal','cough'].includes(st.drill))return breath(st);
 if(st.drill)return station(st);
 // Images provide context only. No unverified anatomical pins or click targets.
 const ops=shuf(st.o.map((o,i)=>({o,i})));
 $('#sheet').innerHTML=`<div class="k"><span>Обери дію</span><button class="hintb" id="hB">Підказка Макса${session==='chapter'?' · −½ ★':''}</button></div><div class="q">${esc(g(st.q))}</div>
 <div id="ops">${ops.map((x,k)=>`<button class="op" data-i="${x.i}"><span class="nb">${k+1}</span><span>${esc(g(x.o[0]))}</span></button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
 if(si===0)say(S.intro+(session==='chapter'?' '+pick(DATA.max.start):''),'calm');
 else if(st.tease&&session==='chapter')say(st.tease,'calm');
 const idle=()=>{if(!stepOkDone&&$('#ops')){say(pick(DATA.max.idle),'idle');idleT=setTimeout(idle,40000)}};idleT=setTimeout(idle,28000);
 document.querySelectorAll('#ops [data-i]').forEach(b=>b.onclick=()=>answer(+b.dataset.i,b));
 $('#hB').onclick=()=>{
  if(stepOkDone||$('#hB').disabled)return;
  hints++;say(st.hint,'hint');$('#hB').disabled=true;$('#hB').textContent='Підказка використана';
 };
 $('#sheet').scrollTop=0;
}
function answer(i,btn){
 if(stepOkDone||btn.disabled)return;
 const st=steps[si],o=st.o[i];btn.disabled=true;
 if(o[1]){
  $('#ops .why')?.remove();stepOkDone=true;streak++;btn.classList.add('ok');
  document.querySelectorAll('#ops .op,#hB').forEach(b=>b.disabled=true);
  SND.ok();flash('ok');setPhoto(st.f);
  clearTimeout(idleT);
  const lead=wrongHere?pick(DATA.max.comeback)+' ':st.yay&&session==='chapter'?st.yay+' ':'';
  // після вступної фрази друге «Так.» звучить зайвим
  const line=lead?o[2].replace(/^(?:Так|Правильно|Добре)[.,]\s*/,'').replace(/^./,c=>c.toUpperCase()):o[2];
  $('#ops').classList.add('answered');say(lead+line+(streak===3?' '+pick(DATA.max.streak3):''),streak===3?'streak':'ok');nextButton(o[3]);
 }else{
  streak=0;wrongHere++;btn.classList.add('x');SND.bad();buzz(50);flash('bad');
  errs.push({index:si,q:g(st.q),wrong:g(o[0]),why:g(o[3]),right:g(st.o.find(x=>x[1])[0]),ref:st.ref});
  say((wrongHere>1?pick(DATA.max.bad2)+' ':Math.random()<.35?pick(DATA.max.bad)+' ':'')+o[2],'bad');
  const feedback=document.createElement('div');feedback.className='why bad';feedback.setAttribute('role','status');
  feedback.innerHTML=`${esc(g(o[3]))}<small>Спробуй іншу дію.</small>`;
  $('#ops .why')?.remove();btn.after(feedback);feedback.scrollIntoView({block:'nearest'});
  setPhoto(o[4]||st.b||st.f,true);
  const token=photoVersion;
  setTimeout(()=>{if(token===photoVersion)setPhoto(st.b||st.f)},2500);
 }
}
function flash(k){const f=$('#flash');f.className=k;setTimeout(()=>f.className='',350)}


function exerciseTop(st,title,body){
 $('#sheet').innerHTML=`<div class="k"><span>${esc(st.ref)}</span><span>Практика</span></div><div class="q">${title}</div>${body}<div id="fb" aria-live="polite"></div>`;
 $('#sheet').scrollTop=0;
}
function drillError(st,wrong,why,right){
 streak=0;
 errs.push({index:si,q:st.q,wrong,why,right,ref:st.ref});
 flash('bad');SND.bad();buzz(40);say(why,'bad');
}

function band(st,forced){
 const variant=forced||pick(['single','double']);
 const model=Practice.tourniquet(pick([7,8,9,10]),variant,pick([.55,.71,.83]));
 const s=model.state;
 const first='14:'+pick(['08','17','32','46']);
 const secondTime='14:'+String(Number(first.slice(3))+1).padStart(2,'0');
 let cancel=()=>{};
 cleanup=()=>cancel();
 const tasks={
  place:'Пересунь ремінь і перевір місце',
  belt:'Щільно натягни ремінь',
  turn:'Затягни та зафіксуй вороток',
  locked:'Перевір, чи зупинилась кровотеча',
  next:'Кровотеча триває попри дотягування',
  record:'Кровотечу зупинено. Зафіксуй час'
 };
 const action=(id,title,primary=false)=>`<button class="${primary?'cta':'ghost'}" id="${id}">${title}</button>`;
 const dist=()=>s.pos===s.wound?'На рані':Math.abs(s.pos-s.wound)+' см '+(s.pos<s.wound?'нижче':'вище')+' рани';
 function draw(){
  const ruler=$('#ruler');
  ruler.style.setProperty('--pos',s.pos/34*100+'%');
  ruler.style.setProperty('--belt',s.belt);
  ruler.style.setProperty('--spin',Math.round(s.turn*540)+'deg');
  $('#flow').textContent=s.bleeding?'Кровотеча триває':'Кровотеча зупинилась';
  $('#flow').className=s.bleeding?'leak':'dry';
  $('#cut').className=s.bleeding?'wet':'';
  if($('#offset'))$('#offset').textContent=s.number===1?dist():(s.pos===s.first?'На першому':s.pos>s.first?'Вище першого':'Нижче першого');
  if($('#hold'))$('#hold').style.setProperty('--fill',(s.phase==='belt'?s.belt:s.turn)*100+'%');
  if($('#hold')&&s.phase==='turn'){
   $('#hold').disabled=!s.bleeding||s.turn>=1;
   $('#hold').textContent=!$('#hold').disabled?'Утримуй, щоб крутити':s.bleeding?'Дотягнуто до межі':'Кровотеча зупинилась';
  }
 }
 function act(fn,wrong,right){
  const issue=fn();
  if(issue){drillError(st,wrong,issue,right);draw();return}
  SND.tap();render();
 }
 function render(){
  cancel();
  const place=s.phase==='place',turn=s.phase==='turn',second=s.number===2;
  const controls=place?`<div class="adjust">${action('less','−')}<output id="offset"></output>${action('more','+')}</div>${action('place','Накласти ремінь',true)}`:
   s.phase==='belt'?action('hold','Утримуй, щоб натягнути',true):
   turn?`${action('hold','Утримуй, щоб крутити',true)}<div class="row2">${action('lock','Зафіксувати')}${action('check','Перевірити')}</div>`:
   s.phase==='locked'?action('check','Перевірити кровотечу',true):
   s.phase==='next'?`${action('add','Додати другий турнікет',true)}${action('remove','Перенести перший')}`:
   `<p class="micro">Час накладання за годинником · уведи чотири цифри для кожного турнікета</p>${(second?[first,secondTime]:[first]).map((v,i)=>`<label class="timeEntry">№ ${i+1} · ${v}<input class="fld" id="time${i}" inputmode="numeric" maxlength="5" data-time autocomplete="off" placeholder="ГГ:ХХ"></label>`).join('')}${action("saveTime","Записати час",true)}`;
  exerciseTop(st,tasks[s.phase],`<div class="panelLab">
   <div class="labStatus"><b>Турнікет ${s.number}</b><strong id="flow"></strong></div>
   <div class="scaleCap"><span>Кисть</span><span>До тулуба →</span></div>
   <div id="ruler" style="--wound:${s.wound/34*100}%;--joint:${s.elbow/34*100}%">
    <div class="modelArm"><span class="joint"></span><span id="cut"></span>${second?`<span class="strap fixed" style="left:${s.first/34*100}%">1</span>`:''}<span id="reel" class="strap ${place?'placing':''}"><i></i></span></div>
    <span class="tagW">Рана</span><span class="tagJ">Лікоть</span>
    ${place?'<input id="position" type="range" aria-label="Пересунь турнікет від кисті до тулуба" min="0" max="34" step="1">':''}
   </div>
   </div><div class="labActions">${controls}</div>`);
  draw();
  if(place){
   say(second?'Перший лишається. Пересунь другий поряд з ним вище, у бік тулуба.':'Рана видима. Прямий тиск і тиснуча пов’язка не допомогли. 103 викликано. Перетягни смугу або тисни «+» і «−».','point');
   const input=$('#position');
   const change=v=>{s.pos=Math.max(0,Math.min(34,v));input.value=s.pos;input.setAttribute('aria-valuetext',dist());draw()};
   input.oninput=()=>change(+input.value);
   $('#less').onclick=()=>change(s.pos-1);$('#more').onclick=()=>change(s.pos+1);change(s.pos);
   $('#place').onclick=()=>act(model.place,dist(),second?'Вище першого, без накладання на суглоб':'5–7 см вище видимої рани, поза суглобом');
  }else if(s.phase==='belt'||turn){
   say(turn?'Обводь пальцем вороток або утримуй кнопку. Орієнтуйся на кровотечу. Кількість обертів умовна.':'Спочатку щільно натягни ремінь. Утримуй кнопку або натискай кілька разів.','point');
   const btn=$('#hold');
   let raf=0,last=0;
   cancel=()=>{cancelAnimationFrame(raf);raf=0};
   const advance=d=>{
    const before=s.phase;
    model.move(d);
    if(s.phase!==before){cancel();render();return false}
    draw();
    if(!s.bleeding||s.turn>=1){
     cancel();buzz(30);
     say(s.bleeding?'Дотягнуто, а кров іде. Зафіксуй вороток і перевір результат.':'Потік зупинився. Закріпи вороток, щоб він не розкрутився.','point');
     return false;
    }
    return true;
   };
   if(turn){
    const handle=$('#ruler');
    handle.classList.add('rotatable');
    let pivot=null;
    const angle=e=>Math.atan2(e.clientY-pivot.y,e.clientX-pivot.x);
    handle.onpointerdown=e=>{
     if(!e.isPrimary||btn.disabled||e.button!==0||raf)return;
     const r=$('#reel').getBoundingClientRect();
     pivot={x:r.left+r.width/2,y:r.top+r.height/2};
     pivot.angle=angle(e);handle.setPointerCapture(e.pointerId);
    };
    handle.onpointermove=e=>{
     if(!pivot||btn.disabled||!e.isPrimary||!handle.hasPointerCapture(e.pointerId))return;
     const a=angle(e),d=a-pivot.angle;pivot.angle=a;
     if(Math.hypot(e.clientX-pivot.x,e.clientY-pivot.y)<13)return;
     const amount=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));
     if(amount<1.2)advance(amount/(Math.PI*3));
    };
    handle.onlostpointercapture=()=>{pivot=null};
   }
   const frame=t=>{const dt=Math.min(64,Math.max(0,t-last));last=t;if(advance(dt/(turn?1900:950)))raf=requestAnimationFrame(frame)};
   btn.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||raf||btn.disabled)return;
    btn.setPointerCapture(e.pointerId);last=performance.now();
    if(advance(.07))raf=requestAnimationFrame(frame);
   };
   btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=cancel;
   btn.onclick=e=>{if(e.detail===0&&!btn.disabled)advance(.2)};
   const pause=cancel;
   const blur=()=>pause();
   window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur);
   const old=cancel;cancel=()=>{old();window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',blur)};
   if(turn)$('#lock').onclick=()=>act(model.lock,'Завчасна фіксація','Дотягнути й перевірити кровотечу');
  }else if(s.phase==='locked')say('Вороток у фіксаторі. Чи справді потік зупинився?','point');
  else if(s.phase==='next'){
   say('Є вільне місце й запасний турнікет. Перший залишається затягнутим.','point');
   $('#add').onclick=()=>act(model.add);
   $('#remove').onclick=()=>drillError(st,'Перенести перший','Не послаблюй і не знімай перший. У цьому випадку є місце для другого вище.','Залишити перший та накласти другий вище');
  }else{
   say('На екрані тренуємо послідовність. Реальне зусилля й фіксацію відпрацюй на тренажері з інструктором.','ok');
   $('#saveTime').onclick=()=>{
    for(const [i,stamp] of (second?[first,secondTime]:[first]).entries()){
     const input=$('#time'+i);
     if(input.value.trim().replace(':','')!==stamp.replace(':','')){
      say('Звір час для турнікета № '+(i+1)+'. Важливий точний запис для бригади.','point');input.focus();return;
     }
    }
    stepOkDone=true;$('#saveTime').disabled=true;document.querySelectorAll('.timeEntry input').forEach(b=>b.disabled=true);
    SND.ok();flash('ok');
    say(second?'Першого турнікета було замало, другий допоміг.':'Одного вистачило. Дивися на рану, а не на число обертів.','ok');
    nextButton('Час зафіксовано. Не послаблюй турнікет. Перевіряй, чи не відновилась кровотеча, до передачі бригаді. Якщо другого немає або він не допоміг, застосуй прямий тиск або тампонування рани.');
   };
  }
  if($('#check'))$('#check').onclick=()=>act(model.check,'Перевірка без фіксації','Зафіксувати вороток, оцінити кровотечу');
 }
 
 render();
}



function rhythm(st){
 const N=st.rhythm;
 let times=[],timer=0,done=false;
 const halt=()=>{clearInterval(timer);timer=0};
 const hide=()=>{
  if(!document.hidden||done)return;
  halt();times=[];$('#rB').textContent='0';$('#rT').textContent='—';$('#rQ').textContent='Заново';$('#rL').textContent=N;
  $('#guide').textContent='Увімкнути метроном';
  say('Серію перервано. Почнімо знову, час у фоні не рахується.','point');
 };
 document.addEventListener('visibilitychange',hide);
 cleanup=()=>{halt();document.removeEventListener('visibilitychange',hide)};
 exerciseTop(st,`${N} натискань · ${N===30?'дорослий':'дитина'}`,`<div class="rh"><button class="rhb" id="rB" aria-label="Натискання у ритмі СЛР">0</button></div>
  <div class="rhs"><span>за хвилину<br><b id="rT">—</b></span><span>темп<br><b id="rQ">Старт</b></span><span>залишилось<br><b id="rL">${N}</b></span></div>
  <button class="ghost" id="guide">Увімкнути метроном</button>`);
 say('Натискай на коло 100–120 разів за хвилину. Телефон вимірює лише ритм. Глибину й розправлення грудної клітки тренуй на манекені.','point');
 const b=$('#rB'),guide=$('#guide');
 const pulse=()=>{beep(850,.07,'sine',.12);b.classList.add('ring');setTimeout(()=>b.classList.remove('ring'),135)};
 guide.onclick=()=>{
  if(timer){halt();guide.textContent='Увімкнути метроном';return}
  pulse();timer=setInterval(pulse,60000/110);guide.textContent='Вимкнути метроном · 110/хв';
 };
 const hit=()=>{
  if(done||document.hidden)return;
  const now=performance.now();
  if(times.length && now-times.at(-1)<100)return;
  times.push(now);b.textContent=times.length;b.classList.add('p');setTimeout(()=>b.classList.remove('p'),70);
  if(!timer)SND.tap();buzz(12);$('#rL').textContent=N-times.length;
  if(times.length>=3){
   const {bpm}=Practice.cadence(times.slice(-5));
   $('#rT').textContent=Math.round(bpm);$('#rQ').textContent=bpm<100?'Швидше':bpm>120?'Повільніше':'Так тримай';
   $('#rQ').style.color=bpm<100||bpm>120?'#ff9b8c':'#8ee3b3';
  }
  if(times.length!==N)return;
  done=true;cleanup();b.disabled=guide.disabled=true;
  const {bpm,even,ok}=Practice.cadence(times);
  const summary=`Середній темп ${bpm.toFixed(1).replace('.',',')}/хв. У межах 100–120/хв було ${Math.round(even*100)}% інтервалів.`;
  $('#rT').textContent=Math.round(bpm);$('#rQ').textContent=ok?'Рівно':'Повтори';
  if(ok){
   stepOkDone=true;SND.ok();flash('ok');say('Рівний темп! Спробуй повторити без метронома.','ok');nextButton(summary);return;
  }
  const why=bpm<100?'Збільш темп. Спробуй з метрономом.':bpm>120?'Сповільнись. Спробуй з метрономом.':'Середній темп у межах цілі, але інтервали нерівні. Спробуй з метрономом.';
  drillError(st,summary,why,'100–120 натискань за хвилину, рівномірно');
  $('#fb').innerHTML=`<div class="why bad">${esc(summary)}<small>За умовою гри потрібен середній темп у межах цілі, щонайменше 60% інтервалів у цьому темпі та жодної паузи від 1 с.</small></div><button class="cta" id="rRe">Повторити серію</button>`;
  $('#rRe').onclick=()=>rhythm(st);reveal('#rRe');
 };
 b.onpointerdown=e=>{if(e.isPrimary&&e.button===0)hit()};
 b.onclick=e=>{if(e.detail===0)hit()};
 b.onkeydown=e=>{if(e.repeat)e.preventDefault()};
}


// Помилки одного кроку показуємо разом: питання й правильна дія один раз.
function mistakes(){
 const groups=[];errs.forEach(x=>{let k=groups.find(y=>y.index===x.index);if(!k)groups.push(k={index:x.index,q:x.q,ref:x.ref,list:[]});if(!k.list.some(y=>y.wrong===x.wrong))k.list.push(x)});
 return groups.map(k=>{const same=k.list.every(x=>x.right===k.list[0].right),right=x=>`<div class="rt">✓ ${esc(g(x.right))}</div>`;
  return `<div class="mis"><b>${esc(g(k.q))}</b>${same?right(k.list[0]):''}${k.list.map(x=>`<div class="wr">✗ ${esc(g(x.wrong))}</div><small>${esc(g(x.why))}</small>${same?'':right(x)}`).join('')}<small class="misRef">${esc(k.ref)}</small></div>`}).join('')}
// Поля часу: гравець пише як зручно (1740, 17-40, 17.40), у полі завжди 17:40.
document.addEventListener('input',e=>{const i=e.target;if(!i.matches?.('input[data-time]'))return;
 const del=(e.inputType||'').startsWith('delete'),d=i.value.replace(/^\s*(\d)\D(?=\d|$)/,'0$1').replace(/\D/g,'').slice(0,4);
 i.value=d.length>2||(d.length===2&&!del)?d.slice(0,2)+':'+d.slice(2):d;i.classList.remove('bad')});
// Утримання пальця у вправах: телефон не має відкривати меню «Завантажити зображення».
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('#game')&&!e.target.closest('input,textarea'))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest?.('#game'))e.preventDefault()});
document.addEventListener('touchstart',e=>{if(e.target.closest?.('#mnSvg,#obSvg,.pumpLab[data-mode=pump] .rlStage'))e.preventDefault()},{passive:false});
function finish(){
 $('#game').classList.remove('on');
 const e=errs.length,s=Math.min(Practice.points(e,hints),errs.some(x=>x.must)?1:3),graded=session==='chapter',story=graded&&MODE==='story';
 const stored=graded&&savePoints(s);
 const missedAction=errs.some(x=>x.must);
 const line=missedAction?'Ти пропусти{в|ла} важливу дію. Спробуй ще раз і стеж за стрілкою на спині.':cafeAttempt&&e?'Повтори вправу. Почни з того місця, де виникла помилка.':cafeAttempt&&!hints?'Без помилок і підказок. А тепер глянь, які рухи зарахувала гра.':!graded?(e?'Помилки виправлено. Спробуй ще раз без підказок.':'Точно! Повтори навичку на манекені з інструктором.'):pick(DATA.max['end'+Math.floor(s)]);
 const mins=Math.max(1,Math.round((Date.now()-t0)/60000)),seconds=Math.round((Date.now()-t0)/1000);
 const missed=[...new Set(errs.map(x=>x.index))].map(i=>steps[i]);
 const idx=CHS().findIndex(c=>c.id===S.id),next=CHS()[idx+1];
 const chapter=chOf(S.id);
 const saved=player?(stored?'Прогрес збережено в цьому браузері.':'Пам’ять браузера недоступна. Прогрес діє до оновлення сторінки.'):'Прогрес гостя зберігається в цьому браузері до зміни учасника.';
 $('#endW').classList.toggle('cafeEnd',S.id==='obstr');
 $('#endW').innerHTML=`<button class="back" id="eOk">← На головну</button>
 <div style="display:flex;gap:14px;align-items:center"><div class="mxf" style="background-position:${s>=2?'100% 100%':'0 100%'}"></div><div><span class="micro">${graded?'РОЗБІР':'БЕЗ ОЦІНКИ'}</span><h2>${esc(session==='practice'?steps[0].q:story?storyName(chapter):S.title)}</h2>${story?`<span class="micro">${esc(S.title)}</span>`:''}</div></div>
 ${graded?`<div class="big">${stars(s)}</div><b>${String(s).replace('.',',')} з 3 · ${s>=2?'Зараховано':'Варто повторити'}</b>`:''}
 <p class="micro">Помилок ${e} · підказок ${hints} · ${seconds} с</p>
 ${graded?`<p class="micro">${saved} <span id="sent">Викладачу не надсилали.</span></p>`:'<p class="micro">Окрема практика не змінює рахунок. Викладачу нічого не надсилається.</p>'}
 <div class="bub ${missedAction?'bad':e?'':'ok'}">${esc(g(line))}</div>
 ${cafeAttempt?`<section class="cafeResult"><h3>Твої дії у вправі</h3>
 <div>Поштовхи між лопатками <b>${cafeAttempt.back}</b></div>
 <div>Поштовхи в живіт <b>${cafeAttempt.abdomen}</b></div>
 ${cafeAttempt.fell?`<div>Чи вдалося підхопити чоловіка? <b>${cafeAttempt.caught?'Так':'Ні'}</b></div>`:''}
 <p>${missedAction&&graded?'Без жодного поштовху за цей розділ можна отримати щонайбільше одну зірку. ':''}Гра рахує рухи на екрані. Силу й техніку перевіряй з інструктором на манекені.</p></section>`:''}
 ${missed.length?`<button class="${s>=2&&story&&next?'ghost':'cta'}" id="review">Повторити складні кроки · ${missed.length}</button>`:''}
 <div class="row2"><button class="ghost" id="eRe">Ще раз</button>${story&&next?`<button class="${s>=2?'cta':'ghost'}" id="eNx">Далі за сюжетом</button>`:'<button class="cta" id="eHub">До списку</button>'}</div>
 ${session==='practice'&&S.id==='krov'?'<button class="ghost" id="two">Випадок із двома турнікетами</button>':''}
 <button class="ghost" id="switch">Передати телефон іншому</button>
 ${e?'<h3>Що варто повторити</h3>'+mistakes():'<div class="mis"><b>Жодної помилки.</b></div>'}
 ${story?`<h3>Що було далі</h3><p class="story">${esc(g(chapter.after))}</p>${trustBar()}${!next?`<div class="bub ok">${esc(g(DATA.story.finale))}</div>`:''}`:''}`;
 $('#end').classList.add('on');$('#end').scrollTop=0;
 $('#eOk').onclick=quit;
 if($('#eHub'))$('#eHub').onclick=quit;
 $('#eRe').onclick=()=>{
  if(graded&&report){quit();pre(S);return}
  if(session==='practice')return workshop(steps[0].id,steps[0].variant);
  start(S,session,replaySteps);
 };
 if($('#eNx'))$('#eNx').onclick=()=>{quit();pre(byId(next.id))};
 if($('#two'))$('#two').onclick=()=>workshop('tourniquet','double');
 if($('#review'))$('#review').onclick=()=>start(S,'review',missed);
 $('#switch').onclick=()=>{guestReset();player=null;report=false;LS.set('p441.last',null);guest=guestLoad();SEX='m';quit();pre(null)};
 SND.ok();
 if(graded&&report&&player)sendReport(s,e,mins);
}
function sendReport(s,e,mins){
 const {n,gr}=player;
 const status=$('#sent');status.textContent='Надсилання…';
 const result={type:'course',lesson:'Тренажер 441: '+S.title,attempt:'p441-'+Date.now().toString(36),name:n,group:gr,variant:S.por,answered:steps.length,total:steps.length,score:s,max:3,pct:Math.round(s/3*100),grade:s>=2?'зараховано':'',blocks:'Тренажер '+S.n+' ‖ помилок '+e+' ‖ підказок '+hints+' ‖ '+mins+' хв ‖ '+errs.map(x=>x.q.slice(0,60)+' → '+x.wrong.slice(0,50)).join(' ‖ ')};
 fetch(ENDPOINT,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(result)})
 .then(()=>status.textContent='Запит надіслано. Отримання викладачем не підтверджено.')
 .catch(()=>status.textContent='Не вдалося надіслати. Покажи викладачу цей екран.');
}
// Чекаємо всі скрипти: extras.js і finale.js доповнюють головний екран.
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();

