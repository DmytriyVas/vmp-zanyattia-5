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
   hide(s,':scope > rect, :scope > path');const f=img('tq-fig',0,0,w,h);bg(s,'tq-bg').after(f)}},
  mhSvg:{need:['march-bg','march-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect, :scope > path');bg(s,'march-bg');
   const B=s.querySelector('#mhBody');hide(B,':scope > rect, :scope > path, :scope > circle, #mhTorso, #mhHead');B.prepend(img('march-fig',0,0,w,h))}},
  mnSvg:{need:['monitor-bg','monitor-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect');bg(s,'monitor-bg');
   const B=s.querySelector('#mnBody');[...B.children].forEach(e=>{if(e.id==='mnChest')e.style.opacity=0;else e.style.display='none'});
   const f=img('monitor-fig',0,0,w,h);B.prepend(f);
   // дихання: легке «підняття» фігури разом з анімацією грудей
   const ch=s.querySelector('#mnChest');if(ch&&ch.animate){const a=ch.animate.bind(ch);ch.animate=(k,o)=>{try{f.animate([{transform:'scale(1,1)'},{transform:'scale(1.006,1.018)'},{transform:'scale(1,1)'}],{duration:o&&o.duration||1000,easing:'ease-in-out'});f.style.transformOrigin='200px 176px'}catch(e){}return a(k,o)}}}},
  spSvg:{need:['splint-bg','splint-fig'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect:nth-of-type(-n+2)');const leg=s.querySelector(':scope > path');
   const defs=s.querySelector('defs');defs.insertAdjacentHTML('beforeend','<clipPath id="spThigh"><rect x="0" y="0" width="266" height="230"/></clipPath><linearGradient id="spSk2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9b99a"/><stop offset="1" stop-color="#b87d5f"/></linearGradient>');
   const b=bg(s,'splint-bg');const f=img('splint-fig',0,0,w,h);f.setAttribute('clip-path','url(#spThigh)');b.after(f);
   // стопа лежачої людини: пальцями вгору (мальована фігура мала витягнуту стопу)
   if(leg){leg.setAttribute('d','M258 104 L266 106 Q276 102 278 92 L281 66 Q284 54 296 56 Q306 60 304 72 L302 118 Q302 144 286 146 Q270 146 260 138 Z');leg.setAttribute('fill','url(#spSk2)');leg.setAttribute('stroke','#7a4a33');leg.setAttribute('stroke-width','1.5')}}},
  clSvg:{need:['cool-bg','cool-arm'],go(s){const [w,h]=vb(s);
   hide(s,':scope > rect:not(#clStream), #clTap');bg(s,'cool-bg');
   const A=s.querySelector('#clArm');hide(A,':scope > path');A.prepend(img('cool-arm',-210,-140,w,h))}}
 };
 function scan(){for(const id in CFG){const s=document.getElementById(id);if(!s||s.dataset.art)continue;const c=CFG[id];if(c.skip&&c.skip(s)){s.dataset.art='skip';continue}s.dataset.art='wait';
   load(c.need).then(()=>{if(s.isConnected){c.go(s);s.dataset.art='on'}}).catch(()=>{s.dataset.art='none'})}}
 addEventListener('load',()=>{const sh=document.getElementById('sheet');if(sh)new MutationObserver(scan).observe(sh,{childList:true,subtree:true});scan()});
})();
