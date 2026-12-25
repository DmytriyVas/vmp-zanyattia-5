'use strict';
/* Живі голоси Макса (записи викладачів). Якщо фраза є в voice.json і файл
   field/voice/<id>.m4a існує — грає запис замість синтезу мовлення. */
(function(){
 let MAP=null,cur=null;const norm=t=>String(t||'').replace(/\s+/g,' ').trim();
 fetch('voice.json?v='+(window.BUILD||1)).then(r=>r.json()).then(j=>{MAP={};for(const [id,v] of Object.entries(j))MAP[norm(v.text)]=id}).catch(()=>{});
 const on=()=>{try{const v=localStorage.getItem('p441_voice');return v==null?false:JSON.parse(v)}catch(e){return false}};
 addEventListener('load',()=>{const tts=window.speak;window.speak=function(t){let id=MAP&&MAP[norm(t)];if(MAP&&!id){const n=norm(t);let best='';for(const k in MAP)if(k.length>best.length&&n.startsWith(k))best=k;if(best)id=MAP[best]}
  if(id&&on()){try{if(cur)cur.pause();const a=new Audio('../field/voice/'+id+'.m4a');cur=a;a.onerror=()=>{if(cur===a)tts&&tts(t)};try{speechSynthesis.cancel()}catch(e){}a.play().catch(()=>{});return}catch(e){}}
  return tts&&tts(t)}
  // оповідачка читає вступ розділу, коли відкривається картка розділу
  let lastN='';new MutationObserver(()=>{const p=document.querySelector('p.story');const t=p&&norm(p.textContent);if(!t||t===lastN||!MAP)return;lastN=t;const id=MAP[t];if(id&&on()){try{if(cur)cur.pause();const a=new Audio('../field/voice/'+id+'.m4a');cur=a;a.play().catch(()=>{})}catch(e){}}}).observe(document.body,{childList:true,subtree:true})});
})();
