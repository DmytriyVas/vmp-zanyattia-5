// Display and practice only. Graded progress remains in march.html.
const shot = L => 'field/m'+(LESSONS.indexOf(L)+1)+'.webp';
let speech, missing=new Set(), run=0;
function quiet(){if(speech){speech.pause(); speech=null}}
function cue(...codes){
 quiet();
 if(muted||!codes.length)return;
 const code=codes.shift();
 if(missing.has(code))return cue(...codes);
 const a=speech=new Audio('audio/'+code+'.m4a');
 a.onerror=()=>{if(speech===a){missing.add(code);cue(...codes)}};
 a.onended=()=>{if(speech===a)cue(...codes)};
 a.play().catch(()=>{});
}
function hero(n,nx){
 const L=nx?nx[0]:LESSONS[0];
 const stars=LESSONS.reduce((sum,l)=>{let s=lvState(l);return sum+['p','d','s'].reduce((a,k)=>a+Math.max(s[k],0),0)},0);
 return n?'<div class="rank"><span>Польовий курс</span><b>★ '+stars+' / 81</b></div>':
 '<section class="cover"><img src="field/m8.webp" alt=""><div><small>ВМП &nbsp; / &nbsp; 09 МІСІЙ</small><h1>Перші хвилини</h1><p>Оціни небезпеку. Допоможи постраждалому. Передай його бригаді.</p></div></section>';
}
function hub(n){
 const app=$('#app');
 if(!n){
  app.querySelector('.form p').textContent='Викладач отримує твоє ім’я, групу та результати після кожного уроку.';
  app.querySelector('.form').insertAdjacentHTML('afterend','<div class="brief">Спочатку вивчи картки й переглянь щонайменше 70% кожного відео. Потім потренуй рухи пальцем, пройди тест і розв’яжи ситуацію.</div>');
 }
 const active=LESSONS.filter(lessonDone);
 const section=app.querySelector('.sec');
 section.insertAdjacentHTML('beforebegin','<div class="modes"><a href="practicum/START.html"><b>Практикум ↗</b><span>3 вільні сценарії</span></a>'+(n&&active.length?'<button id="shift"><b>Чергування →</b><span>Випадкові виклики</span></button>':'<div><b>Чергування</b><span>Після першого уроку</span></div>')+'</div>');
 if($('#shift'))$('#shift').onclick=()=>dispatchRun(shuf(active.slice()).slice(0,3));
 app.querySelectorAll('.lsn').forEach((row,i)=>{
  const L=LESSONS[i], hd=row.querySelector('.hd');
  hd.querySelector('.num').outerHTML='<img class="thumb" loading="lazy" src="'+shot(L)+'" alt="">';
  const sync=()=>hd.setAttribute('aria-expanded',row.classList.contains('open'));
  sync(); hd.addEventListener('click',()=>{
   app.querySelectorAll('.hd').forEach(b=>b.setAttribute('aria-expanded',b.parentNode.classList.contains('open')));
   if(row.classList.contains('open'))row.scrollIntoView({block:'nearest'});
  });
 });
}
function dispatchRun(queue){
 document.body.classList.add('lock');
 const panel=$('#sto'), b=$('#stoB'), mistakes=[];
 let pos=0, correct=0, streak=0, best=0, total=0;
 panel.classList.add('on');
 function close(){quiet();stoClose();showMenu()}
 function summary(){
  panel.scrollTop=0;
  b.innerHTML='<div class="k">Зміна завершена</div><h2>'+correct+' з '+total+' рішень з першої спроби</h2><p>Найдовша серія без помилок — '+best+'. Це тренування не змінює оцінку за курс.</p>'+review(mistakes)+'<div class="ch"><button class="big" id="again">Повторити зміну</button><button class="ghost" id="leave">До курсу</button></div>';
  $('#leave').onclick=close;$('#again').onclick=()=>dispatchRun(queue);
 }
 function scene(id){
  const L=queue[pos],node=L.story[id];panel.scrollTop=0;
  if(node.end){
   b.innerHTML='<div class="k">Виклик '+(pos+1)+' завершено</div><img class="wide" src="'+shot(L)+'" alt=""><h2>'+esc(L.title)+'</h2><p>'+node.txt+'</p><button class="big" id="more">'+(pos+1<queue.length?'Наступний виклик':'Розбір зміни')+' →</button>';
   $('#more').onclick=()=>++pos===queue.length?summary():scene('n1');return;
  }
  let failed=false; total++;
  b.innerHTML='<div class="rank"><span>Виклик '+(pos+1)+' / '+queue.length+'</span><b>Серія '+streak+'</b></div><img class="wide" src="'+shot(L)+'" alt=""><div class="tx">'+node.txt+'</div>'+(node.pic?'<details><summary>Оглянути детальніше</summary>'+node.pic()+'</details>':'')+'<div class="ch"></div><div id="result" aria-live="polite"></div><button class="ghost" id="leave">Завершити достроково</button>';
  $('#leave').onclick=close;
  shuf(node.ch.slice()).forEach(c=>{
   const btn=document.createElement('button');btn.className='ghost';btn.textContent=c.t;
   b.querySelector('.ch').append(btn);
   btn.onclick=()=>{
    btn.disabled=true;
    if(!c.ok){streak=0;failed=true;SND.bad();mistakes.push([c.t,c.fb,node.ch.find(v=>v.ok).t]);b.querySelector('.rank b').textContent='Серія 0'}
    else{if(!failed){correct++;best=Math.max(best,++streak)}SND.ok();b.querySelectorAll('.ch button').forEach(x=>x.disabled=true)}
    $('#result').innerHTML='<div class="fb '+(c.ok?'ok':'no')+'">'+esc(c.fb||'')+'</div>'+(c.ok?'<button class="big" id="advance">Далі →</button>':'<p>Зміни рішення.</p>');
    if(c.ok)$('#advance').onclick=()=>scene(c.go);
    $('#result').scrollIntoView({block:'nearest'});
   };
  });
 }
 scene('n1');
}
function review(items){
 return items.length?'<h3>Що варто повторити</h3>'+items.map(([t,f,alt])=>'<div class="brief"><s>'+esc(t)+'</s><p>'+esc(f||'')+'</p><b>'+esc(alt)+'</b></div>').join(''):'<p>Усі рішення правильні з першої спроби.</p>';
}
function beginField(L){
 const id=++run, idx=LESSONS.indexOf(L)+1;
 cue('ІНС-'+idx);
 $('#g2').style.setProperty('--scene','url('+shot(L)+')');
 $('#g2f').textContent='';
 $('#g2v').setAttribute('viewBox','0 0 400 520');
 $('#g2v').onpointermove=$('#g2v').onpointerup=null;
 let misses=0;
 return {id,miss(){cue('ПОМ-'+idx+'.'+Math.min(++misses,2),'ПОМ-0')}};
}
new MutationObserver(()=>{
 const m=$('#g2s').textContent.match(/(\d+)\D+(\d+)/);
 $('#g2').style.setProperty('--complete',m?(100*m[1]/m[2])+'%':'100%');
}).observe($('#g2s'),{childList:true});
