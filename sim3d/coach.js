// Макс — мавпа-тренер. Кадри спрайта max.webp (2×2): 0 спокій, 1 думає, 2 вказує, 3 задоволений
import {$,SND,buzz,muted} from './engine.js?v=3';
const POS=['0 0','100% 0','0 100%','100% 100%'];
let T=null,lastYell=0;
// Голос Макса: український синтез мови, якщо є на пристрої
let VOICE=null;const pickV=()=>{try{VOICE=speechSynthesis.getVoices().find(v=>/^uk/i.test(v.lang))||null}catch(e){}};try{pickV();speechSynthesis.onvoiceschanged=pickV}catch(e){}
function speak(t,yell){if(muted||!VOICE)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[🍌✓]/g,''));u.voice=VOICE;u.lang=VOICE.lang;u.rate=yell?1.15:1.02;u.pitch=yell?1.5:1.15;speechSynthesis.speak(u)}catch(e){}}
// Кадри «Макс кричить» (якщо GPT додасть field/max-yell.webp 2×2)
let YS=false;{const i=new Image();i.onload=()=>{YS=true};i.src='../field/max-yell.webp'}
function show(txt,mood,frame,ms){const m=$('#max');speak(txt,mood==='yell');$('#maxFace').style.backgroundImage=(mood==='yell'&&YS)?'url(../field/max-yell.webp)':'';{const t=$('#tip'),v=$('#vit');const r=(t&&t.textContent.trim()?t:v)?.getBoundingClientRect();if(r&&r.bottom>0)m.style.top=(r.bottom+8)+'px'}m.className='on '+(mood||'');$('#maxFace').style.backgroundPosition=POS[frame];$('#maxSay').textContent=txt;clearTimeout(T);if(ms)T=setTimeout(()=>{m.classList.remove('on','yell','yay')},ms)}
export const Max={
  say(t,ms=0){show(t,'',0,ms)},
  hint(t,ms=0){show(t,'',1,ms)},
  point(t,ms=0){show(t,'',2,ms)},
  yell(t,ms=4200){const now=performance.now();show(t,'yell',YS?Math.floor(Math.random()*3):2,ms);if(now-lastYell>900){SND.monkey();buzz([60,40,60])}lastYell=now},
  yay(t,ms=3200){show(t,'yay',3,ms);SND.yay()},
  hide(){$('#max').className=''}
};
// Банк вигуків: без лайки, смішно, з поясненням
export const YELL={
  below:['А-А-А! НИЖЧЕ РАНИ?! Кров іде ЗВЕРХУ, з серця! Перекладай вище!','Нижче рани турнікет — як парасолька під дощем знизу. ВИЩЕ!'],
  joint:['На КОЛІНО?! Там кістки, артерію не перетиснеш! Вище суглоба!','Суглоб — не місце для турнікета! Підійми вище!'],
  twistFirst:['Стоп-стоп-стоп! Спершу ЗАТЯГНИ СТРІЧКУ до упору! Вороток — не чарівна паличка!'],
  venous:['Недокрутив! Тепер кров іде ще СИЛЬНІШЕ — вени перетиснуті, артерія ні! КРУТИ далі!'],
  slow:['Він стікає кров\'ю, а ти думаєш?! Дій, людино, ДІЙ!','У-у-у-а-а! Кожна секунда — це кров на підлозі!'],
  pulse:['Пульс є?! Значить, кров іде далі! Ще оберт!'],
  noTime:['А ЧАС?! Хірург має знати, коли ти наклав турнікет!'],
  loose:['ПОСЛАБИТИ?! Ніколи! Турнікет знімає тільки лікар!'],
  lockEarly:['Фіксуєш, а кров іще йде?! Спершу зупини, потім фіксуй!'],
  idle:['Агов! Я тут не банани їсти прийшов. Що далі?','Мавпа чекає… Пацієнт теж, але недовго!']
};
export const pickL=a=>a[Math.floor(Math.random()*a.length)];
