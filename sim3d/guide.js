// Провідник уроку: Дивись → Тренування → Сам. Картка кроку, прогрес, маркер цілі
import {E,$,camTo,SND,ghostOff} from './engine.js?v=4';
import {Max} from './coach.js?v=4';
import {makeMarker} from './hand.js?v=4';

const GI={tap:'Тап',swipe:'Провести',drag:'Перетягнути',circle:'Обертати по колу',hold:'Затиснути',down:'Тягнути вниз',choice:'Обрати'};
let marker=null;
export function makeGuide({steps,mode,ui,station}){
  marker=marker||makeMarker();
  const G={i:-1,mode,steps,busy:false,cur:null,onEnd:null};
  const card=$('#gcard'),pills=$('#pills');
  pills.innerHTML=steps.map((s,i)=>`<i data-i="${i}"></i>`).join('');pills.hidden=false;
  function pill(){pills.querySelectorAll('i').forEach((p,k)=>p.className=k<G.i?'d':k===G.i?'c':'')}
  function hl(){const s=G.cur;if(mode!=='exam'&&s&&s.target){const p=s.target();if(p){marker.at(p,s.mk||1);return}}marker.off()}
  G.hl=hl;
  G.next=async()=>{G.i++;ghostOff();if(G.i>=steps.length){marker.off();card.hidden=true;pill();G.onEnd&&G.onEnd();return}
    const s=G.cur=steps[G.i];pill();ui.head(station.title,(mode==='exam'?'Самостійно · ':'')+s.title);camTo(...s.cam);s.enter&&s.enter();
    if(mode==='watch'){showCard(s,'watch');Max.say(s.say||s.why);await wait(1300);await s.demo(true);await wait(500);G.mark();G.next();return}
    if(mode==='train'){showCard(s,'train');Max.point(s.say||s.why);marker.off()}
    if(mode==='exam'){card.hidden=true;ui.tip('','');setTimeout(hl,1200)}};
  // крок зараховано (викликає станція)
  G.mark=()=>{const s=G.cur;if(!s)return;marker.off();s.doneAt=performance.now();if(mode!=='watch'){SND.ok();flash('✓ '+s.title)}};
  G.done=id=>{if(!G.cur||G.cur.id!==id)return;G.mark();setTimeout(G.next,mode==='exam'?400:900)};
  G.is=id=>G.cur&&G.cur.id===id&&!G.busy;
  function showCard(s,kind){card.hidden=false;card.className='gc '+kind;
    card.innerHTML=`<div class="gk">Крок ${G.i+1} з ${steps.length}</div><h3>${s.title}</h3><p class="why"><b>Навіщо.</b> ${s.why}</p>`+
      (s.how?`<div class="how"><span class="gi g-${s.g}"></span><span><b>${GI[s.g]||''}.</b> ${s.how}</span></div>`:'')+
      (kind==='train'?`<div class="gb"><button class="tb" id="gShow">▶ Покажи</button><button class="tb pri" id="gTry">Я спробую</button></div>`:`<div class="gb"><span class="mut">Дивись, як це робить рятувальник…</span><button class="tb" id="gSkip">Пропустити ▸▸</button></div>`);
    const sh=$('#gShow');if(sh)sh.onclick=async()=>{if(G.busy)return;G.busy=true;card.classList.add('min');await s.demo(false);G.busy=false;card.classList.remove('min')};
    const tr=$('#gTry');if(tr)tr.onclick=()=>{card.classList.add('min');card.innerHTML=`<div class="gk">Крок ${G.i+1} з ${steps.length} · твоя черга</div><div class="how"><span class="gi g-${s.g}"></span><span><b>${s.title}.</b> ${s.how||''}</span></div><button class="tb sm" id="gShow2">▶ Ще раз показати</button>`;
      hl();const s2=$('#gShow2');s2.onclick=async()=>{if(G.busy)return;G.busy=true;marker.off();await s.demo(false);G.busy=false;hl()}};
    const sk=$('#gSkip');if(sk)sk.onclick=()=>{G.skip=true;E.timeScale=6}}
  G.stop=()=>{marker.off();card.hidden=true;pills.hidden=true;E.timeScale=1};
  return G}
const wait=ms=>new Promise(r=>setTimeout(r,ms/(E.timeScale||1)));
function flash(t){const f=$('#flash');f.textContent=t;f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
