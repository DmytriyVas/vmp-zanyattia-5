/* Бліц, значки рятувальника, голос Макса. Підключається після game.js. */
const BLITZ={n:10,sec:15};
let blitz={score:0,right:0,timer:0,left:0,t0:0};
const BL=()=>DATA.max.blitz||{};
function startBlitz(){
 const pool=[];DATA.scenarios.forEach(s=>s.steps.forEach(st=>{if(st.o&&st.o.length>=3&&!st.drill)pool.push({...st,_s:s.id})}));
 const used=new Set(),list=[];
 for(const st of shuf(pool)){if(list.length>=BLITZ.n)break;if(used.has(st._s)&&list.length<13)continue;used.add(st._s);list.push(st)}
 blitz={score:0,right:0,timer:0,left:0};
 start(byId(list[0]._s),'blitz',list,'blitz');
}
function blitzTick(st){
 clearInterval(blitz.timer);blitz.left=BLITZ.sec;blitz.t0=performance.now();
 const bar=$('#blt i'),num=$('#blt b');
 blitz.timer=setInterval(()=>{
  const left=Math.max(0,BLITZ.sec-(performance.now()-blitz.t0)/1000);blitz.left=left;
  if(bar)bar.style.width=(left/BLITZ.sec*100)+'%';if(num)num.textContent=Math.ceil(left);
  if(bar)bar.style.background=left>8?'var(--ok)':left>4?'var(--gold)':'var(--bad)';
  if(left<=3.2&&left>3&&!stepOkDone)beep(880,.05,'square',.05);
  if(left<=0){clearInterval(blitz.timer);if(!stepOkDone)blitzOut(st)}
 },100);
}
function blitzReveal(st){
 stepOkDone=true;
 document.querySelectorAll('#ops .op').forEach(b=>{b.disabled=true;if(st.o[+b.dataset.i][1])b.classList.add('ok')});
}
function blitzOut(st){
 errs.push({index:si,q:g(st.q),wrong:'Час вийшов',why:g(st.o.find(x=>x[1])[3]),right:g(st.o.find(x=>x[1])[0]),ref:st.ref});
 streak=0;SND.bad();flash('bad');blitzReveal(st);say(pick(BL().timeout||['Час! Правильну відповідь я підсвітив.']),'idle');
 nextButton(st.o.find(x=>x[1])[3]);
}
/* ---------- значки ---------- */
const ACH=[
 ['first','Перший виклик','Пройди будь-який розділ сюжету','#ff975e'],
 ['clean','Чисті руки','Розділ сюжету без жодної помилки','#5fd39a'],
 ['nohint','Без суфлера','Пройди всю пору року без жодної підказки','#7fb3e6'],
 ['osin','Осінь позаду','Пройди всі розділи осені','#e0582e'],
 ['zyma','Зиму пережито','Пройди всі розділи зими','#9fc3ef'],
 ['vesna','Весна без паніки','Пройди всі розділи весни','#ef7fa8'],
 ['lito','Літо врятовано','Пройди всі розділи літа','#f0c45a'],
 ['year','Безпека з Максом','Пройди всі 14 розділів','#ffd25e'],
 ['top','Той, кого кличуть першим','Набери довіру від 90 %','#ffd25e'],
 ['blitz8','Бліц-майстер','8 і більше правильних у бліці','#ff683e'],
 ['blitzfast','Блискавка','1200+ очок у бліці','#ffd25e'],
 ['review','Вчуся на помилках','Пройди «Повторити складні кроки»','#86e0cc'],
 ['night','Нічна зміна','Пройди розділ після 22:00','#6a7fd1'],
 ['stars3','Відмінник','5 розділів на 3 зірки','#ffd25e'],
 ['stars14','Без жодного «але»','Усі 14 розділів на 3 зірки','#ff683e'],
 ['comeback','Друга спроба','Пройди без помилок розділ, у якому раніше помилявся','#86e0cc'],
 ['allach','Колекціонер','Збери всі інші значки','#c9a0f0']];
// значки й рекорд — окремо для кожного учасника; гість має свої
const own=k=>player?k+'.'+Practice.profileKey(player,'story'):k;
const achGot=()=>LS.get(own('p441_ach'),[]);
const achLog=()=>LS.get(own('p441_achlog'),{nohint:{},practice:[]});
function achCheck(ev={}){
 const got=new Set(achGot()),R=results('story'),log=achLog(),fresh=[];
 const add=k=>{if(!got.has(k)){got.add(k);fresh.push(k)}};
 if(ev.session==='chapter'&&MODE==='story'){add('first');if(ev.errors===0)add('clean');log.nohint[ev.id]=log.nohint[ev.id]===true||ev.hints===0}
 const seas={'осінь':'osin','зима':'zyma','весна':'vesna','літо':'lito'};
 Object.entries(seas).forEach(([s,k])=>{const ch=CHS().filter(c=>c.season===s);if(ch.every(c=>R[c.id]!=null))add(k);if(ch.every(c=>log.nohint[c.id]===true))add('nohint')});
 if(CHS().every(c=>R[c.id]!=null))add('year');
 if(trust()>=90)add('top');
 if(ev.session==='blitz'){if(ev.right>=8)add('blitz8');if(ev.score>=1200)add('blitzfast')}
 if(ev.session==='review')add('review');
 if(ev.session==='chapter'&&MODE==='story'){const h=new Date().getHours();if(h>=22||h<5)add('night');if(ev.errors===0&&log.failed&&log.failed[ev.id])add('comeback');if(ev.errors>0){log.failed=log.failed||{};log.failed[ev.id]=1}}
 {const three=CHS().filter(c=>(R[c.id]||0)>=3).length;if(three>=5)add('stars3');if(three>=CHS().length)add('stars14')}
 if(ACH.filter(a=>a[0]!=='allach').every(a=>got.has(a[0])))add('allach');
 LS.set(own('p441_achlog'),log);LS.set(own('p441_ach'),[...got]);
 fresh.forEach((k,i)=>setTimeout(()=>achToast(k),600+i*2600));
 return fresh;
}
const badge=(a,on)=>`<svg viewBox="0 0 40 46" class="bdg ${on?'on':''}" aria-hidden="true"><path d="M20 2l16 7v13c0 11-7 18-16 22C11 40 4 33 4 22V9z" fill="${on?a[3]:'#2a333d'}" stroke="#2a1a12" stroke-width="2.5"/><path d="M20 12l2.6 5.6 6 .7-4.5 4 1.3 6-5.4-3-5.4 3 1.3-6-4.5-4 6-.7z" fill="${on?'#fff4dc':'#3a434d'}" stroke="#2a1a12" stroke-width="1.5"/></svg>`;
function achToast(k){const a=ACH.find(x=>x[0]===k);if(!a)return;const d=document.createElement('div');d.className='achT';d.setAttribute('role','status');
 d.innerHTML=`${badge(a,1)}<div><small>НОВИЙ ЗНАЧОК</small><b>${esc(a[1])}</b><span>${esc(a[2])}</span></div>`;const res=$('#end').classList.contains('on')&&$('#endW .big');if(res)d.querySelector('small').textContent='Новий значок';
 if(res){d.classList.add('inRes');let bx=$('#endW .achNew');if(!bx){bx=document.createElement('div');bx.className='achNew';(res.nextElementSibling||res).after(bx)}bx.append(d);SND.ok();try{buzz([30,40,60])}catch(e){}return}
 document.body.appendChild(d);
 beep(784,.08);setTimeout(()=>beep(1047,.14),100);try{buzz([30,40,60])}catch(e){}
 let y0=null;const gone=()=>{d.classList.add('out');setTimeout(()=>d.remove(),500)};d.onpointerdown=e=>{y0=e.clientY;d.setPointerCapture(e.pointerId)};d.onpointermove=e=>{if(y0==null)return;const dy=Math.min(0,e.clientY-y0);d.style.transform=`translate(-50%,${dy}px)`};d.onpointerup=e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;if(dy<-25||Math.abs(dy)<6)gone();else d.style.transform=''};
 setTimeout(gone,4200)}
function achStrip(){const got=new Set(achGot());
 return `<section class="achS"><div class="achH"><b>Значки рятувальника</b><span>${got.size} з ${ACH.length}</span></div><div class="achL">${ACH.map(a=>`<button class="achB" data-ach="${a[0]}" aria-label="${esc(a[1])}: ${esc(a[2])}${got.has(a[0])?'':' · ще не отримано'}">${badge(a,got.has(a[0]))}<em>${esc(a[1])}</em></button>`).join('')}</div><p class="achD" id="achD">Тисни на значок, щоб дізнатися, як його отримати.</p></section>`}
/* ---------- голос ---------- */
let UKV=null;function ukVoice(){try{const v=speechSynthesis.getVoices();UKV=v.find(x=>/^uk/i.test(x.lang))||null}catch(e){}return UKV}
try{speechSynthesis.onvoiceschanged=ukVoice;ukVoice()}catch(e){}
speak=function(t){try{if(!LS.get('p441_voice',false)||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[«»]/g,''));u.lang='uk-UA';if(UKV||ukVoice())u.voice=UKV;u.rate=1.05;u.pitch=1.15;speechSynthesis.speak(u)}catch(e){}};
function voiceBtn(){const on=LS.get('p441_voice',false);return `<button class="vbtn ${on?'on':''}" id="vbtn" aria-pressed="${on}" aria-label="Голос Макса ${on?'увімкнено':'вимкнено'}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${on?'<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>':'<path d="M17 9l5 6M22 9l-5 6"/>'}</svg></button>`}
/* ---------- вбудовування в головну ---------- */
const _hub=hub;
hub=function(keep){_hub(keep);
 const best=LS.get(own('p441_blitz'),0);
 const seg=$('#moreModes');
 if(seg)seg.insertAdjacentHTML('afterend',`<button class="blitzC" id="blitzB"><span class="bz">⚡</span><span><b>Бліц · 10 ситуацій по 15 секунд</b><em>Усі теми впереміш · найкраще: ${best} очок</em></span><span class="bgo">Старт</span></button>`);
 const tr=$('#moreModes');if(tr)tr.insertAdjacentHTML('afterend',achStrip());
 const prof=$('#profile');if(prof)prof.insertAdjacentHTML('beforebegin',voiceBtn());
 const bzb=$('#blitzB');if(bzb)bzb.onclick=startBlitz;
 document.querySelectorAll('[data-ach]').forEach(b=>b.onclick=()=>{const a=ACH.find(x=>x[0]===b.dataset.ach),on=achGot().includes(a[0]);$('#achD').innerHTML=`<b>${esc(a[1])}</b> · ${esc(a[2])}${on?' · <span class="ok">отримано ✓</span>':''}`});
 const vb=$('#vbtn');if(vb)vb.onclick=()=>{const on=!LS.get('p441_voice',false);LS.set('p441_voice',on);if(on&&!ukVoice()){alert('На цьому пристрої немає українського голосу. Макс говоритиме тим, що є, або встанови український голос у налаштуваннях телефона.')}hub(true);if(on)speak(g('Привіт! Тепер я говорю. Не кажи, що не попереджав.'))};
};
/* ---------- вбудовування в гру ---------- */
const _setPhoto=setPhoto;
setPhoto=function(fr,red=false){const st=steps[si];if(session==='blitz'&&st&&st._s&&S.id!==st._s){S=byId(st._s)}return _setPhoto(fr,red)};
const _show=show;
show=function(){
 if(session!=='blitz')return _show();
 clearInterval(blitz.timer);
 const st=steps[si];if(st)S=byId(st._s);
 _show();if(!st)return;
 $('#gT').textContent=themeTitles[S.id];
 $('#gK').textContent=`Бліц · ${si+1} з ${steps.length} · ${blitz.score} очок`;
 $('#hB')?.remove();
 $('#sheet .k').insertAdjacentHTML('beforeend','<div class="blt" id="blt"><i></i><b>15</b></div>');
 clearTimeout(idleT);
 if(si===0)say(pick(BL().start||['Бліц! На кожну ситуацію 15 секунд.']),'point');
 blitzTick(st);
};
const _answer=answer;
answer=function(i,btn){
 if(session!=='blitz')return _answer(i,btn);
 if(stepOkDone||btn.disabled)return;
 const st=steps[si],o=st.o[i];clearInterval(blitz.timer);
 if(o[1]){const pts=100+Math.round(blitz.left*10);blitz.score+=pts;blitz.right++;streak++;
  blitzReveal(st);btn.classList.add('ok');SND.ok();flash('ok');
  say(`+${pts}! `+(blitz.left>10?pick(BL().fast||['Блискавично!']):o[2]),'ok');nextButton(o[3]);
 }else{streak=0;btn.classList.add('x');SND.bad();buzz(50);flash('bad');
  errs.push({index:si,q:g(st.q),wrong:g(o[0]),why:g(o[3]),right:g(st.o.find(x=>x[1])[0]),ref:st.ref});
  blitzReveal(st);say(o[2],'bad');nextButton(st.o.find(x=>x[1])[3]);
 }
 $('#gK').textContent=`Бліц · ${si+1} з ${steps.length} · ${blitz.score} очок`;
};
const _finish=finish;
finish=function(){
 clearInterval(blitz.timer);
 if(session!=='blitz'){const ev={session,id:S.id,errors:errs.length,hints,key:session==='practice'?steps[0]?.id:null};_finish();achCheck(ev);return}
 $('#game').classList.remove('on');
 const best=LS.get(own('p441_blitz'),0),rec=blitz.score>best;if(rec)LS.set(own('p441_blitz'),blitz.score);
 const r=blitz.right,line=pick((r>=9?BL().end9:r>=6?BL().end6:BL().end0)||['Бліц завершено.']);
 $('#endW').innerHTML=`<button class="back" id="eOk">← На головну</button>
 <div style="display:flex;gap:14px;align-items:center"><div class="mxf" style="background-position:${r>=6?'100% 100%':'0 100%'}"></div><div><span class="micro">БЛІЦ</span><h2>${r} з ${steps.length} правильно</h2></div></div>
 <div class="blS"><b>${blitz.score}</b><span>очок${rec?' · <em>новий рекорд!</em>':` · рекорд ${best}`}</span></div>
 <div class="bub ok">${esc(g(line))}</div>
 <div class="row2"><button class="ghost" id="eOk2">На головну</button><button class="cta" id="eRe">Ще бліц</button></div>
 ${errs.length?'<h3>Що варто повторити</h3>'+errs.map(x=>`<div class="mis"><b>${esc(x.q)}</b><div class="wr">✗ ${esc(x.wrong)}</div><div class="rt">✓ ${esc(x.right)}</div><small>${esc(x.why)} · ${esc(x.ref)}</small></div>`).join(''):'<div class="mis"><b>Жодної помилки.</b></div>'}`;
 $('#end').classList.add('on');$('#end').scrollTop=0;
 $('#eOk').onclick=$('#eOk2').onclick=quit;$('#eRe').onclick=startBlitz;SND.ok();
 achCheck({session:'blitz',right:r,score:blitz.score});
};
const _quit=quit;quit=function(){clearInterval(blitz.timer);_quit()};
