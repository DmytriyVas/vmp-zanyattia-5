'use strict';
/* 1) «Як це працює» — коротка пам'ятка на головній для того, хто відкрив сайт уперше.
   2) Фінал: після всіх 14 викликів Макс сідає в човен і відпливає в літній захід сонця. */
(function(){
 const LSg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
 const LSs=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 function howto(){if(LSg('p441_howto',0))return;const hero=document.querySelector('#hub .hero');if(!hero||document.getElementById('howto'))return;
  const d=document.createElement('section');d.id='howto';d.innerHTML=`<h2>Що це і як грати</h2>
  <p class="hwLead">Тренажер домедичної допомоги за наказом МОЗ № 441. Рік навчання в коледжі — 14 ситуацій з життя: вдавився в кав'ярні, знепритомніла однокурсниця, кровотеча, опік, обстріл. Ти допомагаєш, Макс підказує — і чесно підколює за помилки.</p>
  <ol><li><b>📍 Обери зупинку</b><span>на карті — це виклик. Пори року відкриваються по черзі.</span></li>
  <li><b>🤔 Вирішуй</b><span>що робити першим. Помилка — не кінець: Макс пояснить, чому так не можна.</span></li>
  <li><b>👆 Роби руками</b><span>тягни турнікет, тисни на груди, тримай палець на пульсі. Рука-підказка покаже, де і як.</span></li></ol>
  <button class="ghost" id="hwOk">Зрозуміло, поїхали</button>`;
  hero.after(d);d.querySelector('#hwOk').onclick=()=>{LSs('p441_howto',1);d.remove()}}
 function done(){try{return typeof results==='function'&&typeof CHS==='function'&&CHS().every(c=>results('story')[c.id]!=null)}catch(e){return false}}
 function finale(){if(document.getElementById('finale'))return;
  let tp=0;try{tp=trust()}catch(e){}
  const d=document.createElement('div');d.id='finale';
  d.innerHTML=`<div class="fnSky"></div><div class="fnSun"></div>
  <svg class="fnSea" viewBox="0 0 400 220" preserveAspectRatio="none"><path class="w1" d="M-40 40 Q10 20 60 40 T160 40 T260 40 T360 40 T460 40 V220 H-40Z"/><path class="w2" d="M-40 70 Q10 52 60 70 T160 70 T260 70 T360 70 T460 70 V220 H-40Z"/><path class="w3" d="M-40 110 Q10 94 60 110 T160 110 T260 110 T360 110 T460 110 V220 H-40Z"/></svg>
  <div class="fnGulls"><i></i><i></i><i></i></div>
  <div class="fnBoat"><div class="fnMax"></div><svg viewBox="0 0 160 110"><path d="M78 6 L78 70" stroke="#5a3a22" stroke-width="5"/><path d="M82 10 Q126 38 84 66 Z" fill="#fff4dc" stroke="#2a1a12" stroke-width="3"/><path d="M84 30 h22" stroke="#ff8a3d" stroke-width="4"/><path d="M6 70 H154 L132 104 H28 Z" fill="#c8693a" stroke="#2a1a12" stroke-width="4" stroke-linejoin="round"/><path d="M20 82 H140" stroke="#8a3f1e" stroke-width="3"/><circle cx="118" cy="88" r="6" fill="#fff" stroke="#d23b2a" stroke-width="4"/></svg></div>
  <div class="fnText"><small>Безпека з Максом · фінал</small><h2>Рік позаду</h2><p>14 викликів — від кав'ярні восени до обстрілу влітку. Довіра бригади: <b>${tp}%</b>.<br>Макс пливе у відпустку. А ти тепер той, кого кличуть першим.</p>
  <div class="fnS2"><small>Далі буде</small><b>Сезон 2 · скоро</b><span>Нові виклики, нові пори року — і Макс повернеться з відпустки.</span></div><div class="fnBtns"><button class="cta" id="fnClose">До карти</button><button class="ghost" id="fnAgain">Ще раз фінал</button></div></div>`;
  document.body.append(d);requestAnimationFrame(()=>d.classList.add('on'));
  try{if(typeof SND!=='undefined'&&SND.ok)SND.ok()}catch(e){}
  d.querySelector('#fnClose').onclick=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),500)};
  d.querySelector('#fnAgain').onclick=()=>{d.remove();finale()}}
 window.Finale={show:finale};
 function afterHub(){howto();
  if(done()){const bar=document.querySelector('.worldbar');if(bar&&!document.getElementById('fnBtn')){const b=document.createElement('button');b.id='fnBtn';b.className='listbtn';b.textContent='⛵ Фінал';b.onclick=finale;bar.append(b)}
   if(!LSg('p441_finale',0)){LSs('p441_finale',1);setTimeout(finale,900)}}}
 addEventListener('load',()=>{const h=window.hub;if(typeof h==='function'){window.hub=function(){const r=h.apply(this,arguments);setTimeout(afterHub,60);return r}}setTimeout(afterHub,300)});
})();
