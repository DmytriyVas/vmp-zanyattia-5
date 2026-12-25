'use strict';
/* Мальовані підкладки для інтерактивних вправ (field/drill/*.webp).
   Інтерактив (турнікет, шина, рани, кулак, струмінь, кільце-мішень) лишається SVG поверх.
   Схематичні фігури ховаються лише тоді, коли картинки завантажились. */
(function(){
 const NS='http://www.w3.org/2000/svg',P='../field/drill/';
 const img=(name,x=0,y=0,w,h,extra='')=>{const i=document.createElementNS(NS,'image');i.setAttribute('href',P+name+'.webp');i.setAttribute('x',x);i.setAttribute('y',y);i.setAttribute('width',w);i.setAttribute('height',h);i.setAttribute('preserveAspectRatio','none');i.setAttribute('pointer-events','none');if(extra)i.setAttribute('class',extra);return i};
 const hide=(root,sel)=>root.querySelectorAll(sel).forEach(e=>e.style.display='none');
 const vb=s=>{const b=s.viewBox.baseVal;return[b.width,b.height]};
 const bg=(s,name)=>{const [w,h]=vb(s);const d=s.querySelector('defs');const i=img(name,0,0,w,h);d?d.after(i):s.prepend(i);return i};
 const load=names=>Promise.all(names.map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=P+n+'.webp'})));
 const FX='<filter id="aSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="0.6"/></filter><filter id="aBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="aSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.4" flood-color="#000" flood-opacity=".45"/></filter><radialGradient id="aWound"><stop offset="0" stop-color="#2a0303"/><stop offset=".45" stop-color="#6e0b0b"/><stop offset=".8" stop-color="#9b1d1d" stop-opacity=".85"/><stop offset="1" stop-color="#b83a3a" stop-opacity="0"/></radialGradient><radialGradient id="aPool"><stop offset="0" stop-color="#4a0606" stop-opacity=".95"/><stop offset=".7" stop-color="#6d0d0d" stop-opacity=".85"/><stop offset="1" stop-color="#6d0d0d" stop-opacity="0"/></radialGradient>';
 const fx=s=>{const d=s.querySelector('defs')||s.insertBefore(document.createElementNS(NS,'defs'),s.firstChild);if(!d.querySelector('#aSoft'))d.insertAdjacentHTML('beforeend',FX)};
 const CFG={
  obSvg:{need:['obstr-bg','obstr-legs','obstr-body','obstr-body-blue'],go(s){const [w,h]=vb(s);
   hide(s,':scope > ellipse');bg(s,'obstr-bg');
   const L=s.querySelector('#obLegs');hide(L,'*');L.prepend(img('obstr-legs',0,0,w,h));
   const B=s.querySelector('#obBody');hide(B,':scope > path, #obHead, #obArm');
   const blue=img('obstr-body-blue',0,0,w,h);blue.style.opacity=0;B.prepend(img('obstr-body',0,0,w,h));B.children[0].after(blue);
   const iv=setInterval(()=>{if(!s.isConnected)return clearInterval(iv);const t=document.getElementById('obO2v');const v=t?parseFloat(t.textContent):97;blue.style.opacity=Math.max(0,Math.min(1,(90-v)/28)).toFixed(2)},200)}},
  cpSvg:{need:['cpr-bg','cpr-fig','cpr-hands'],skip:s=>!!s.querySelector('ellipse[cy="96"]'),go(s){const [w,h]=vb(s);
   hide(s,':scope > rect, :scope > path:not(#cpEcg)');bg(s,'cpr-bg');
   const B=s.querySelector('#cpBody');hide(B,':scope > *:not(#cpGlow)');B.prepend(img('cpr-fig',0,0,w,h));
   const H=s.querySelector('#cpHands');hide(H,':scope > path');H.append(img('cpr-hands',0,0,w,h))}},
  tqSvg:{need:['tq-bg','tq-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect, :scope > path');const f=img('tq-fig',0,0,w,h);bg(s,'tq-bg').after(f);fx(s);
   const W=s.querySelector('#tqWound');if(W){W.querySelectorAll('ellipse').forEach((e,i)=>{if(i===0){e.setAttribute('fill','url(#aWound)');e.setAttribute('rx',13);e.setAttribute('ry',6)}else{e.setAttribute('fill','#1a0202');e.setAttribute('opacity','.8');e.setAttribute('filter','url(#aSoft)')}})}
   const pool=s.querySelector('#tqPool');if(pool){pool.setAttribute('fill','url(#aPool)');pool.setAttribute('rx',16);pool.setAttribute('ry',5)}
   const band=s.querySelector('#tqBand');if(band)band.setAttribute('filter','url(#aSh)')}},
  mhSvg:{need:['march-bg','march-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect, :scope > path');bg(s,'march-bg');
   const B=s.querySelector('#mhBody');hide(B,':scope > rect, :scope > path, :scope > circle, #mhTorso, #mhHead');B.prepend(img('march-fig',0,0,w,h));fx(s);
   const T=s.querySelector('#mhTq');if(T){T.setAttribute('filter','url(#aSh)');const r=T.querySelectorAll('rect');if(r[0]){r[0].setAttribute('fill','#111');r[0].setAttribute('stroke','#c9ced4');r[0].setAttribute('stroke-width','1.8')}if(r[1]){r[1].setAttribute('fill','#d23b2a');r[1].setAttribute('stroke','#2a1a12')}}
   B.querySelectorAll(':scope > ellipse').forEach(e=>{e.setAttribute('fill','url(#aPool)');e.setAttribute('opacity','1')});
   ['#mhWoundC ellipse'].forEach(q=>s.querySelectorAll(q).forEach(e=>e.setAttribute('fill','url(#aWound)')));
   s.querySelectorAll('#mhMinor path').forEach(p=>{p.setAttribute('stroke','#7a0d0d');p.setAttribute('filter','url(#aSoft)')});
   const bgI=s.querySelector(':scope > image');if(bgI)bgI.style.filter='brightness(.62) saturate(.8)';
   s.querySelector('defs').insertAdjacentHTML('beforeend','<linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a1a"/><stop offset=".2" stop-color="#ffe9a0"/><stop offset=".38" stop-color="#b8902e"/><stop offset=".55" stop-color="#fff1c0"/><stop offset=".72" stop-color="#a07a22"/><stop offset="1" stop-color="#f3d98a"/></linearGradient>');
   const bp=s.querySelector('#mhBlP');if(bp){bp.setAttribute('fill','url(#foil)');bp.setAttribute('stroke','#7a5a14');bp.setAttribute('opacity','.96');bp.setAttribute('filter','url(#aSh)')}}},
  mnSvg:{need:['monitor-bg','monitor-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect');bg(s,'monitor-bg');
   const B=s.querySelector('#mnBody');[...B.children].forEach(e=>{if(e.id==='mnChest')e.style.opacity=0;else e.style.display='none'});
   const f=img('monitor-fig',0,0,w,h);B.prepend(f);
   // дихання: легке «підняття» фігури разом з анімацією грудей
   const ch=s.querySelector('#mnChest');if(ch&&ch.animate){const a=ch.animate.bind(ch);ch.animate=(k,o)=>{try{f.animate([{transform:'scale(1,1)'},{transform:'scale(1.006,1.018)'},{transform:'scale(1,1)'}],{duration:o&&o.duration||1000,easing:'ease-in-out'});f.style.transformOrigin='200px 176px'}catch(e){}return a(k,o)}}}},
  spSvg:{need:['splint-bg','splint-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect:nth-of-type(-n+2)');s.querySelectorAll(':scope > path').forEach((p,i)=>{if(i<2)p.style.display='none'});fx(s);
   const defs=s.querySelector('defs');defs.insertAdjacentHTML('beforeend','<linearGradient id="spLegG" gradientUnits="userSpaceOnUse" x1="250" y1="0" x2="266" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="spThigh" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="230"><rect x="0" y="0" width="360" height="143" fill="url(#spLegG)"/></mask><linearGradient id="spFootG" gradientUnits="userSpaceOnUse" x1="256" y1="0" x2="272" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="spFootC" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="230"><rect x="0" y="0" width="360" height="230" fill="url(#spFootG)"/></mask>');
   const b=bg(s,'splint-bg');const leg=img('splint-fig',0,0,w,h);leg.setAttribute('mask','url(#spThigh)');
   // стопа лежачої людини: пальцями вгору — та сама мальована стопа, повернута в гомілковостопі
   const g=document.createElementNS(NS,'g');g.setAttribute('transform','rotate(-74 264 124)');const foot=img('splint-fig',0,0,w,h);foot.setAttribute('mask','url(#spFootC)');g.append(foot);
   const patch=document.createElementNS(NS,'ellipse');patch.setAttribute('cx',262);patch.setAttribute('cy',123);patch.setAttribute('rx',7);patch.setAttribute('ry',13);patch.setAttribute('opacity','.85');patch.setAttribute('fill','#cf9175');patch.setAttribute('filter','url(#aBlur)');
   b.after(leg);leg.after(g);g.after(patch);
   const band=s.querySelector(':scope > rect:nth-of-type(3)');if(band){band.setAttribute('fill','#f3efe6');band.setAttribute('stroke','#d5cdbf');band.setAttribute('filter','url(#aSh)');band.setAttribute('rx',3)}
   const st=band&&band.nextElementSibling;if(st&&st.tagName==='path'){st.setAttribute('stroke','#b04848');st.setAttribute('opacity','.35');st.setAttribute('stroke-width','5');st.setAttribute('filter','url(#aBlur)')}
   s.querySelectorAll('text.tqLbl').forEach(t=>{t.style.fill='#fff';t.style.paintOrder='stroke';t.style.stroke='#0008';t.style.strokeWidth='3px'})}},
  clSvg:{need:['cool-bg','cool-arm'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect:not(#clStream), #clTap');bg(s,'cool-bg');fx(s);
   const defs=s.querySelector('defs');defs.insertAdjacentHTML('beforeend','<linearGradient id="clSleeve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d77a"/><stop offset=".5" stop-color="#e9c35c"/><stop offset="1" stop-color="#b98f37"/></linearGradient><pattern id="clFlor" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="#e08a2e" opacity=".8"/><circle cx="11" cy="10" r="1.6" fill="#5a8a3a" opacity=".8"/></pattern><linearGradient id="clGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1a"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#8a6a1a"/></linearGradient><radialGradient id="clBurnG"><stop offset="0" stop-color="#c2281f" stop-opacity=".9"/><stop offset=".55" stop-color="#d84a3c" stop-opacity=".75"/><stop offset="1" stop-color="#e88a7a" stop-opacity="0"/></radialGradient>');
   const A=s.querySelector('#clArm');hide(A,':scope > path');const arm=img('cool-arm',-210,-140,w,h);A.prepend(arm);
   // рукав сукні: рука не «обрізана» на лівому краї, коли її тягнеш праворуч
   A.insertAdjacentHTML('afterbegin','<g filter="url(#aSh)"><path d="M-520 -24 L-152 -21 Q-142 0 -152 22 L-520 26 Z" fill="url(#clSleeve)"/><path d="M-520 -24 L-152 -21 Q-142 0 -152 22 L-520 26 Z" fill="url(#clFlor)"/></g>');
   A.querySelector('g').after(arm);
   const burn=s.querySelector('#clBurn');if(burn){burn.setAttribute('fill','url(#clBurnG)');burn.setAttribute('rx',42);burn.setAttribute('ry',11);burn.setAttribute('opacity','1')}
   const bl=burn&&burn.nextElementSibling;if(bl&&bl.tagName==='ellipse'){bl.setAttribute('fill','#fff6ee');bl.setAttribute('opacity','.55');bl.setAttribute('filter','url(#aSoft)');bl.setAttribute('rx',6);bl.setAttribute('ry',3.2)}
   const ring=s.querySelector('#clRing rect');if(ring){ring.setAttribute('fill','url(#clGold)');ring.setAttribute('stroke','#6a4e12');ring.setAttribute('width',5);ring.setAttribute('rx',2.5);ring.parentNode.setAttribute('filter','url(#aSh)')}
   const wt=s.querySelector('#clWatch');if(wt){const r=wt.querySelector('rect'),c=wt.querySelector('circle');if(r){r.setAttribute('fill','#5a3a22');r.setAttribute('stroke','#3a2414');r.setAttribute('width',12)}if(c){c.setAttribute('r',7.5);c.setAttribute('fill','#f4f1ea');c.setAttribute('stroke','#c9ced4');c.setAttribute('stroke-width',2)}wt.setAttribute('filter','url(#aSh)')}
   const gz=s.querySelector('#clGauze');if(gz){gz.setAttribute('fill','#f6f3ec');gz.setAttribute('filter','url(#aSh)')}}}
 };
 function scan(){for(const id in CFG){const s=document.getElementById(id);if(!s||s.dataset.art)continue;const c=CFG[id];if(c.skip&&c.skip(s)){s.dataset.art='skip';continue}s.dataset.art='wait';
   load(c.need).then(()=>{if(s.isConnected){c.go(s);s.dataset.art='on'}}).catch(()=>{s.dataset.art='none'})}}
 addEventListener('load',()=>{const sh=document.getElementById('sheet');if(sh)new MutationObserver(scan).observe(sh,{childList:true,subtree:true});scan()});
})();
