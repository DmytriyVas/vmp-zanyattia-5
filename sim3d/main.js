import * as THREE from 'three';
import {E,$,initEngine,camTo,SND,setMuted,muted,ghostOff,optTex} from './engine.js?v=4';
import {buildManikin} from './manikin.js?v=4';
import {Max} from './coach.js?v=4';
import {TQ,runTQ} from './st_tq.js?v=4';
import {CPR,runCPR} from './st_cpr.js?v=4';

const STATIONS=[
  {...TQ,run:runTQ},
  {...CPR,run:runCPR},
  {id:'pack',n:3,title:'Кровотеча в паху',sub:'Тампонування рани · тиск 3 хв',soon:true},
  {id:'march',n:4,title:'MARCH: один поранений',sub:'Кровотеча → дихання → груди → шок → тепло',soon:true}
];
let PROG={};try{PROG=JSON.parse(localStorage.getItem('sim3d_prog')||'{}')}catch(e){}
const save0=0;const save=()=>{try{localStorage.setItem('sim3d_prog',JSON.stringify(PROG))}catch(e){}};
const vit={loss:0,hr:80};let stop=null,cur=null,curMode='train';

initEngine();
const man=buildManikin(optTex);E.S.add(man.root);
$('#load').remove();

const ui={
  head(k,h){$('#stK').textContent=k;$('#stH').textContent=h},
  tip(t,s){$('#tip').innerHTML=t?t+(s?'<small>'+s+'</small>':''):''},
  tools(h){$('#tools').innerHTML=h}
};
// оновлення показників
let lastBeat=0;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function defView(){vit.hr=Math.min(165,82+vit.loss/11);const l=Math.round(vit.loss);const con=l<1000?'при тямі':l<1700?'загальмований':'без свідомості';
  return[['Крововтрата',l+' мл',l>1500?'hot':l>700?'warm':'',Math.min(100,l/25)],['Пульс',Math.round(vit.hr),''],['Стан',con,l>1700?'hot':l>1000?'warm':''],['Час',fmt(vit.t||0),'']]}
E.tick.push(dt=>{if(!cur)return;const V=(vit.view||defView)();
  V.forEach((c,i)=>{$('#k'+i).textContent=c[0];$('#v'+i).textContent=c[1];$('#v'+i).parentNode.className='v '+(c[2]||'')});$('#vB').style.width=(V[0][3]||0)+'%';
  lastBeat+=dt*vit.hr/60;if(lastBeat>1){lastBeat=0;if(vit.loss>700)SND.beat()}});

function menu(){document.body.classList.add('inmenu');$('#hud').hidden=true;Max.hide();ghostOff();
  camTo([.15,1.55,1.05],[.05,.05,.05],1.6);
  $('#menu').innerHTML=`<div class="mw"><div class="mh"><a href="../play.html">‹ ВМП та МНС</a></div>
  <div class="hero"><div><div class="k">3D-симулятор · з Максом</div><h1>Врятуй за хвилини</h1><p>Манекен реагує на твої руки: кров б'є, слабне, зупиняється. Помилишся — Макс кричатиме. Справедливо.</p></div><div class="mx"></div></div>
  <div class="how3"><div><b>1</b><span><b style="display:inline;color:#fff;font-size:13px">Дивись.</b> 3D-рятувальник показує кожен крок і пояснює навіщо</span></div><div><b>2</b><span><b style="display:inline;color:#fff;font-size:13px">Тренуйся.</b> Ти робиш сам, Макс підказує й показує жест</span></div><div><b>3</b><span><b style="display:inline;color:#fff;font-size:13px">Сам.</b> Без підказок — як на заліку</span></div></div>
  <div class="st">${STATIONS.map(s=>{const p=PROG[s.id];return`<button class="sc" data-s="${s.id}" ${s.soon?'disabled':''}><div class="cv" style="background-image:url(tex/cover-${s.n}.webp)"><i>${s.n}</i></div><div><b>${s.title}</b><span>${s.soon?'Скоро':s.sub}</span></div>${p&&p.stars?`<div class="s">${'★'.repeat(p.stars)}${'☆'.repeat(3-p.stars)}</div>`:p&&p.watched?'<div class="s" style="color:#9aa6b2">переглянуто</div>':''}</button>`}).join('')}</div>
  <p class="note">Симулятор тренує рішення і послідовність дій за наказом МОЗ № 441. Силу натягу, глибину натискань і техніку рук відпрацьовуй на манекені з викладачем.</p></div>`;
  document.querySelectorAll('.sc[data-s]').forEach(b=>b.onclick=()=>chooseMode(STATIONS.find(s=>s.id===b.dataset.s)))
  if(!PROG._seen){PROG._seen=1;save();setTimeout(()=>sheet(`<div class="k">Ласкаво просимо</div><h2>Привіт! Я Макс.</h2><p style="color:#c4ccd5">Тут вчаться рятувати життя руками, а не читанням. Почнемо з найголовнішого: людина стікає кров'ю зі стегна. Спершу подивись, як це робить рятувальник, — потім зробиш сам.</p><div class="row"><button class="tb" id="shL">Пізніше</button><button class="tb pri" id="shG">Почати ▶</button></div>`),500);
    setTimeout(()=>{const g=$('#shG');if(g){g.onclick=()=>{closeSheet();start(STATIONS[0],'watch')};$('#shL').onclick=closeSheet}},600)}}
function chooseMode(s){const p=PROG[s.id]||{};const rec=!p.watched?'watch':!p.stars?'train':'exam';
  const opt=(m,t,d)=>`<button data-m="${m}" style="${m===rec?'border-color:#ff7a45;background:#2a1a12':''}"><b>${t}${m===rec?' · рекомендовано':''}</b><br><span style="color:#9aa6b2;font-weight:400">${d}</span></button>`;
  sheet(`<div class="k">Станція ${s.n}</div><h2>${s.title}</h2><p style="color:#9aa6b2;margin:0">${s.sub}</p>
  <div class="choice">${opt('watch','1. Дивись','Рятувальник виконує все сам: кожен крок — що, як і навіщо. 1 хвилина.')}${opt('train','2. Тренування з Максом','Ти робиш сам. Перед кожним кроком — пояснення і показ жесту.')}${opt('exam','3. Самостійно','Без підказок, як на заліку. Макс озивається лише на помилки.')}</div>
  <div class="row"><button class="tb" id="shX">Назад</button></div>`);
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{closeSheet();start(s,b.dataset.m)});$('#shX').onclick=closeSheet}
function start(s,mode){document.body.classList.remove('inmenu');$('#hud').hidden=false;cur={s,mode,t0:performance.now()};curMode=mode;vit.loss=0;vit.t=0;vit.view=null;vit.hr=80;
  stop=s.run({man,mode,vit,ui,finish})}
function finish(r){if(!cur)return;const s=cur.s;const md=cur.mode;cur=null;if(r.watch){PROG[s.id]=Object.assign(PROG[s.id]||{},{watched:1});save();setTimeout(()=>{sheet(`<div class="k">Демонстрацію завершено</div><h2>Тепер — твоя черга</h2><p style="color:#c4ccd5">Ти побачив усі кроки. Зараз зробиш те саме своїми руками — Макс підкаже перед кожним кроком і покаже жест.</p><div class="row"><button class="tb" id="shW">Подивитись ще раз</button><button class="tb pri" id="shT">Тренуватися ▶</button></div>`);$('#shW').onclick=()=>{closeSheet();reset();start(s,'watch')};$('#shT').onclick=()=>{closeSheet();reset();start(s,'train')}},700);return}const best=PROG[s.id];if(r.win&&(!best||!best.stars||r.stars>best.stars))PROG[s.id]=Object.assign(PROG[s.id]||{},{stars:r.stars,loss:r.loss,t:Math.round(r.t),[md]:1});save();
  setTimeout(()=>{sheet(`<div class="k">${r.win?'Станцію пройдено':'Невдача'}</div><h2>${r.title||(r.win?'Пацієнт живий':'Пацієнт втратив забагато крові')}</h2>
    <div class="stars">${'★'.repeat(r.stars)}<i>${'★'.repeat(3-r.stars)}</i></div>
    <div class="kp" style="grid-template-columns:repeat(2,1fr)">${Object.entries(r.custom||{'Крововтрата':r.loss+' мл','Кров зупинено':r.stopAt?Math.round(r.stopAt)+' с':'—'}).map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}<div><span>Помилки</span><b>${r.err.length}</b></div></div>
    <ul class="ev">${r.good.map(g=>`<li class="g">✓ ${g}</li>`).join('')}${r.err.map(g=>`<li class="e">✕ ${g}</li>`).join('')}</ul>
    <p style="color:#9aa6b2;font-size:13px;margin:6px 0 0">${r.note||'Для порівняння: з пораненої артерії стегна людина може втратити 1,5 л крові за 2–3 хвилини. Ціль — зупинити кровотечу за хвилину.'}</p>
    <div class="row"><button class="tb" id="shM">Станції</button><button class="tb" id="shR">Ще раз</button>${r.win&&md==='train'?'<button class="tb pri" id="shE">Самостійно ▶</button>':''}</div>`);
    $('#shM').onclick=()=>{closeSheet();reset();menu()};$('#shR').onclick=()=>{closeSheet();reset();start(s,curMode)};const e=$('#shE');if(e)e.onclick=()=>{closeSheet();reset();start(s,'exam')}},r.win?1600:400)}
function reset(){if(stop)stop();stop=null;Max.hide()}
function sheet(h){$('#sheet').innerHTML='<div class="sh">'+h+'</div>';$('#sheet').hidden=false}
function closeSheet(){$('#sheet').hidden=true}
$('#back').onclick=()=>{reset();cur=null;menu()};
$('#snd').onclick=()=>{setMuted(!muted);$('#snd').textContent=muted?'🔇':'🔊';try{if(muted)speechSynthesis.cancel()}catch(e){}};
{const h0=location.hash.slice(1);if(STATIONS.some(x=>x.id===h0&&!x.soon))PROG._seen=1}
menu();
{const h=location.hash.slice(1);const st=STATIONS.find(x=>x.id===h&&!x.soon);if(st)setTimeout(()=>{try{closeSheet()}catch(e){}chooseMode(st)},300)}
window.__sim={E,man,vit,STATIONS,start,THREE};
