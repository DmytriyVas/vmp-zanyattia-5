'use strict';
// Gesture cues are drawn in the source image's coordinate space. They never
// receive pointer events or synthesize input. The actual task still validates it.
const training=()=>!examToken&&!recall?.soloRepeat&&data('showGestures',true);
const secondsLabel=ms=>String(Math.ceil(ms/100)/10).replace('.',',')+' с';
function markTraining(){
 if(training()&&!recall.guided)remember({guided:true})
}
function modeControl(){
 if(examToken)return '';
 return `<div class="practiceMode" role="group" aria-label="Режим вправи">
 <button id="learnMove" aria-pressed="${training()}">${glyph('hand')}Навчання</button>
 <button id="soloMove" aria-pressed="${!training()}">${glyph('target')}Самостійно</button></div>`
}
function bindMode(refresh){
 if(examToken)return;
 const set=v=>{
  if(training()===v)return;
  if(recall.soloRepeat)remember({soloRepeat:false});
  put('showGestures',v);tickSound('beat');refresh()
 };
 $('#learnMove').onclick=()=>set(true);
 $('#soloMove').onclick=()=>set(false)
}
function pointVars([x,y]){return 'left:'+x+'%;top:'+y+'%'}
function fingerIcon(){
 return '<svg class="cueHand" viewBox="0 0 40 46" aria-hidden="true"><path d="M12 25V6a3.2 3.2 0 0 1 6.4 0v12-4a3 3 0 0 1 6 0v5-3a3 3 0 0 1 6 0v5-2a3 3 0 0 1 6 0v8c0 8-5 10-6 15H15c-1-7-7-9-12-18-2-4 2-7 5-4Z"/></svg>'
}
function guideLabel(pos,caption,more=''){
 const [x,y]=pos;
 const above=y>37;
 return `<span class="cueLabel ${above?'above':'below'} ${more}" style="left:clamp(62px,${x}%,calc(100% - 62px));top:${y}%"><b>${clean(caption)}</b><i></i></span>`
}
function guideTrace(from,to,ratio=1){
 const dx=to[0]-from[0],dy=(to[1]-from[1])/ratio;
 const angle=Math.atan2(dy,dx),length=Math.hypot(dx,dy);
 return `<span class="cueLine" style="${pointVars(from)};width:${length}%;transform:rotate(${angle}rad)"><i></i></span><span class="cueEnd" style="${pointVars(to)}"></span>`
}
function cueMarkup({from,to,ms=0,name='',ratio=1,more='',beat=false}){
 if(!from)return '';
 const style='--ax:'+from[0]+'%;--ay:'+from[1]+'%;--bx:'+(to||from)[0]+'%;--by:'+(to||from)[1]+'%;--demo:'+Math.max(700,Math.min(1800,ms))+'ms';
 const verb=name||(to?'Тягни звідси':beat?'Натискай':ms?'Тримай '+secondsLabel(ms):'Торкнись');
 return `<div aria-hidden="true" class="moveCue ${to?'slide':ms?'linger':beat?'repeatBeat':'touch'} ${more}" style="${style}">
 ${to?guideTrace(from,to,ratio):''}
 <span class="cueStart"><i></i></span><span class="cueMotion">${fingerIcon()}</span>
 ${guideLabel(from,verb)}</div>`
}
function updatePress(node,progress){
 const f=Math.min(1,Math.max(0,progress));
 node.style.setProperty('--held',f);
 if(f===1)node.classList.add('releaseNow')
}
function showPress(node,on){
 node.classList.toggle('hasContact',on);
 node.classList.remove('releaseNow');
 node.style.setProperty('--held',0)
}
function nameGesture(text,icon='hand'){
 msg(text);
 const box=$('#msg');
 box.className='moveText';
 box.innerHTML='<span class="moveGlyph">'+glyph(icon)+'</span><span>'+clean(text)+'</span>'
}
function pointerAdvice(p){
 if(p.cool)return 'Тримай палець на опіку під струменем. 5 с у грі відповідають 20 хв охолодження.';
 if(p.cars)return recall.carSide?'Торкнися кабіни іншої машини.':'Торкнися кабін обох авто по черзі.';
 if(p.band)return 'Тягни вільний ремінь униз. Відпусти в зеленій зоні натягу.';
 if(p.sticker)return 'Перетягни наліпку до отвору. Сумісти помаранчевий центр із раною.';
 if(p.peeling)return 'Потягни за помаранчевий язичок угору, щоб зняти наліпку.';
 if(p.pan)return 'Проведи пальцем справа наліво, щоб оглянути спину манекена.';
 if(p.photo===10)return 'Затисни помаранчеву клавішу рації. Запроси підтримку й доручи пораненому самодопомогу.';
 if(p.photo===11)return 'Торкнися позначки пораненого, щоб передати групі його місце.';
 if(p.photo===25&&p.tool==='pulse')return 'Затисни позначку на зап’ястку здорової руки й перевір пульс.';
 if(p.photo===25&&p.tool==='look')return 'Утримуй палець біля рани. Перевір, чи знову не з’явилася кров.';
 if(p.tool==='pinpoint')return 'Затисни орієнтир на фото, щоб передати адресу диспетчеру.';
 if(p.tool==='exhale')return 'Затисни позначку на грудях, щоб попросити зробити максимально можливий видих.';
 if(p.tool==='notify')return 'Затисни значок телефона на сцені, щоб зв’язатися з 103.';
 if(p.tool==='report')return p.help;
 if(p.tool==='contact'&&p.photo===25)return 'Утримуй палець біля обличчя й звернися до пораненого.';
 if(p.tool==='cat')return 'Торкнися травмованої руки, щоб перейти до накладання турнікета.';
 if(p.tool==='hazard')return p.photo===52?'Затисни дим над двигуном, щоб попередити про небезпеку.':'Затисни уламки на дорозі, щоб попередити про небезпеку.';
 if(p.tool==='turn')return 'Торкнися дальнього коліна для переходу до повороту на бік.';
 if(p.tool==='mark'&&p.photo===59)return 'Торкнись другого отвору під лопаткою.';
 if(p.tool==='look'&&p.photo===58)return 'Оглянь спину. Інших ран немає. Утримуй палець до заповнення кільця.';
 if(p.tool==='mat')return 'Проведи зліва направо, щоб розгорнути килимок під тілом.';
 if(p.tool==='remove')return 'Посунь склянку до правого краю. Не давай їжу й пиття.';
 if(p.tool==='pulse'&&[48,49].includes(p.photo))return 'Затисни позначку на тилі стопи, щоб перевірити пульс.';
 if(p.tool==='faucet')return 'Затисни важіль крана праворуч, щоб відкрити воду.';
 if(p.tool==='heat'&&p.photo===25)return 'Утримуй палець на тулубі, щоб укрити пораненого. Обличчя залиши відкритим.';
 if(p.tool==='gauze')return 'Затисни позначку на екрані. Наклади суху стерильну марлю без тиску на шкіру.';
 return p.help
}
function incidentCue(p){
 // Anchor the cue on the radio body. Keep display coordinates separate from
 // the validated input area.
 const from=p.cars&&recall.carSide===1?[80,57]:p.photo===10?[35,67]:p.zone;
 let to=p.swipe;
 if(p.tool==='remove')to=[99,81];
 const badge=p.tool==='notify'||p.tool==='report'||p.tool==='call'?'<i class="callObject" style="'+pointVars(from)+'">'+glyph(p.tool==='report'?'report':'call')+'</i>':'';
 const extra=p.cars&&!recall.carSide?'<i class="secondCar" style="left:80%;top:57%"></i>':'';
 return badge+extra+cueMarkup({from,to,ms:p.ms,name:p.photo===10?'Рація · '+secondsLabel(p.ms):p.band?'Тягни вниз':p.tool==='remove'?'Посунь →':p.cool?'Тримай '+secondsLabel(Math.max(1,p.ms-(recall.cooled||0))):''})
}
// One mapping for the handheld equipment, the body scenes and the enlarged
// windlass. Keep running counters and the AED analysis intact on mode changes.
function wheelGraphic(){
 return `<div class="wheelGuide" aria-hidden="true"><div class="orbitRing"></div><div class="rotator"><i>${fingerIcon()}</i></div><span>Крути по колу</span></div>`
}
function sceneSupport(step,stage,skill){
 if(examToken)return;
 const manually=()=>step.kind!=='form'&&step.kind!=='turn'&&!step.noHint;
 const controls={on:'#power',shock:'#shock',clear:'#clearTeam'};
 const control=controls[step.device]||step.primary||null;
 const cue=$('#clue');
 const pad=step.pad?$('#pad'):null;
 function sceneCue(){
  if(!step.a)return '';
  const subset=step.img===0;
  return cueMarkup({from:step.a,to:step.b,ms:step.ms,ratio:subset?1.5:1,beat:step.beat,
   name:step.cueName||'',more:(subset?'compactCue ':'')+(step.beat?'rhythmCue':'')})
 }
 function sync(){
  const guided=training();
  root.classList.toggle('teaching',guided);
  $('#learnMove').setAttribute('aria-pressed',String(guided));
  $('#soloMove').setAttribute('aria-pressed',String(!guided));
  if(manually())$('#motion').hidden=guided;
  if(step.primary)$('#careTip').hidden=guided;
  if(control)$(control)?.classList.toggle('cueButton',guided);
  if(pad)pad.classList.toggle('wheelActive',guided);
  cue.innerHTML=guided?sceneCue():'';
  if(!guided){
   msg(instruction(step,skill));return
  }
  const devicePrompt={
   on:'Натисни зелену кнопку живлення на панелі АЗД.',
   clear:'Натисни «Відійти від постраждалого». До завершення аналізу не торкайся манекена.',
   shock:'Попередь усіх уголос, переконайся у відсутності контакту й натисни помаранчеву кнопку розряду.'
  };
  const text=devicePrompt[step.device]||step.guidance||step.text;
  nameGesture(text,step.beat?'heart':step.pad?'redo':step.device==='shock'?'bolt':'hand')
 }
 if(pad)pad.insertAdjacentHTML('beforeend',wheelGraphic());
 if(control)$(control)?.addEventListener?.('click',markTraining,{capture:true});
 if(step.device)stage.addEventListener?.('pointerdown',markTraining,{capture:true});
 bindMode(sync);sync();
 if(manually())$('#motion').onclick=()=>{
  if(!step.usedHint){step.usedHint=true;coach()}
  cue.innerHTML=sceneCue();
  $('#motion').textContent='Показати ще раз';
  msg(step.help||step.text)
 }
}
function showAim(stage,step,p){
 if(!step.b||!training())return;
 const scale=step.img===0?1.5:1;
 const valid=step.containsTarget?step.containsTarget(p):Math.hypot((p.x-step.b[0])*scale,p.y-step.b[1])<=(step.r2||16);
 stage.classList.toggle('atTarget',valid)
}


// Station controls. These merely identify interactive surfaces and the next
// input. The learner still chooses quantities, sorting tags and destinations.
function focusPart(selector,on=true){
 const node=$(selector);
 node?.classList.toggle('nextInput',!!on&&!examToken);
}
function formGuide(id,ready=t=>!!t){
 if(examToken)return ()=>{};
 const input=$(id+' input');
 const sync=()=>{
  const ok=ready(input.value.trim());
  focusPart(id+' input',!ok);
  focusPart(id+' button',ok);
 };
 input.oninput=sync;sync();
 return sync
}
function inspectCue(){
 return cueMarkup({from:[32,53],to:[73,53],name:'Веди лупу',more:'lensCue'})
}
function wardSupport({stage,ready,seen,help,draw}){
 if(examToken)return;
 bindMode(draw);
 if(!training())return;
 $('#helpWard').hidden=true;
 if(!ready){
  const b=$('[data-test="'+stage+'"]');
  b?.classList.add('cueButton');
  nameGesture('Натисни «'+wardTests[stage]+'». '+help[stage],['person','breath','heart','hand'][stage])
 }else{
  focusPart('.ribbons');
  nameGesture(seen[stage-1]+'. Обери пріоритет за ознаками. Торкнись кольорової стрічки або перетягни її на фото.','hand')
 }
}
function nudgeTask(){
 if(examToken)return;
 const card=$('.cargo');
 card.classList.add('liftCard');
 card.onanimationend=()=>card.classList.remove('liftCard')
}
function activeDrop(view,part,p,to){
 if(!training()||!part.swipe)return;
 const [x,y,r]=part.swipe;
 const dx=x-part.zone[0],dy=y-part.zone[1],dist=Math.hypot(dx,dy);
 const travel=((to[0]-p[0])*dx+(to[1]-p[1])*dy)/(dist||1);
 let ok=Math.hypot(to[0]-x,to[1]-y)<=r&&travel>=Math.min(.55*dist,part.reveal||part.pan?40:10);
 if(part.band){
  const anchor=p[0]<40?13:71,stretch=to[1]-p[1];
  ok=Math.abs(to[0]-anchor)<=13&&stretch>=16&&stretch<=33
 }
 view.classList.toggle('atTarget',ok)
}

