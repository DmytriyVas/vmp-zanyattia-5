'use strict';
/* Підказка жесту: «рука-привид» прямо на сцені показує, КУДИ і ЯК торкатися.
   Hint.show(root,{g:'tap'|'hold'|'swipe'|'drag'|'circle', a, b, r, label})
   root — <svg> сцени (a/b у координатах viewBox) або HTML-контейнер (a/b — елемент
   чи функція, що повертає {x,y} у пікселях екрана). a/b можуть бути функціями —
   тоді позиція рахується щокадру (тіло рухається, кулак переміщується тощо).
   Ховається, коли людина торкається сцени, і повертається через кілька секунд бездіяльності. */
(function(){
 const NS='http://www.w3.org/2000/svg';
 const HAND=`<path d="M0 2c-6 0-9 4-9 9v33c-5-5-13-5-17 0-3 4-1 9 2 13l15 21c5 7 12 11 21 11h11c13 0 21-9 21-22V48c0-5-4-8-8-8s-8 3-8 8v-5c0-5-4-8-8-8s-8 3-8 8v-3c0-5-4-8-8-8-3 0-5 1-5 3V11c0-5-3-9-9-9z" fill="#ffdcbf" stroke="#2a1a12" stroke-width="3.2" stroke-linejoin="round"/><path d="M-3 9h6" stroke="#e8b996" stroke-width="2.4" stroke-linecap="round"/>`;
 const GI={tap:'tap',hold:'hold',swipe:'swipe-side',drag:'drag',circle:'circle'};
 let cur=null,layer=null;
 function ensure(){if(layer&&layer.isConnected)return layer;
  layer=document.createElementNS(NS,'svg');layer.setAttribute('class','hnLayer');
  layer.innerHTML=`<defs><filter id="hnSh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter></defs>
  <g id="hnG" opacity="0"><path id="hnTrail" fill="none" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>
  <circle id="hnRB" r="20" fill="rgba(255,138,61,.12)" stroke="#ff8a3d" stroke-width="3" stroke-dasharray="6 5"/>
  <circle id="hnRA" r="20" fill="rgba(255,138,61,.18)" stroke="#ff8a3d" stroke-width="3.5"/><circle id="hnWave" r="20" fill="none" stroke="#ffb27a" stroke-width="3"/>
  <circle id="hnProg" r="30" fill="none" stroke="#ffd25e" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/>
  <g id="hnHand" filter="url(#hnSh)">${HAND}</g>
  <g id="hnChip"><rect id="hnChipR" rx="15" height="30" fill="#ff8a3d" stroke="#2a1a12" stroke-width="2.5"/><image id="hnChipI" width="40" height="40" y="-6"/><text id="hnChipT" y="20.5" text-anchor="middle" fill="#1b0f08" font-weight="800" font-size="15"></text></g></g>`;
  document.body.append(layer);return layer}
 const $=id=>document.getElementById(id);
 function toScreen(root,v){v=typeof v==='function'?v():v;if(!v)return null;
  if(v instanceof Element){const r=v.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
  if(Array.isArray(v)&&root instanceof SVGSVGElement){const m=root.getScreenCTM();if(!m)return null;return{x:m.a*v[0]+m.c*v[1]+m.e,y:m.b*v[0]+m.d*v[1]+m.f,k:m.a}}
  if(Array.isArray(v)){const r=root.getBoundingClientRect();return{x:r.left+v[0],y:r.top+v[1]}}
  return v}
 const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 function stop(){if(!cur)return;cancelAnimationFrame(cur.raf);clearTimeout(cur.to);document.removeEventListener('pointerdown',cur.down,true);const G=$('hnG');if(G)G.setAttribute('opacity',0);cur=null}
 function show(root,spec){stop();if(!root||!spec)return;ensure();
  const c={root,spec,vis:false,t0:0,raf:0,to:0};cur=c;
  const G=$('hnG');const g0=typeof spec.g==='function'?spec.g():spec.g;$('hnChipT').textContent=spec.label||'';$('hnChipI').setAttribute('href',`../field/p441/ui/gest-${GI[g0]||'tap'}.webp`);
  const tw=$('hnChipT').getComputedTextLength?$('hnChipT').getComputedTextLength():120;const W=tw+64;$('hnChipR').setAttribute('width',W);$('hnChipR').setAttribute('x',-W/2);$('hnChipI').setAttribute('x',-W/2-6);$('hnChipT').setAttribute('x',17);
  c.down=e=>{if(!c.root.isConnected)return stop();const r=c.root.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){c.vis=false;G.setAttribute('opacity',0);clearTimeout(c.to);c.to=setTimeout(()=>{if(cur===c){c.vis=true;c.t0=performance.now()}},spec.wait||4500)}};
  document.addEventListener('pointerdown',c.down,true);
  c.to=setTimeout(()=>{if(cur===c){c.vis=true;c.t0=performance.now()}},spec.delay??500);
  const frame=now=>{if(cur!==c)return;if(!c.root.isConnected)return stop();c.raf=requestAnimationFrame(frame);
   if(!c.vis){G.setAttribute('opacity',0);return}
   const g=typeof spec.g==='function'?spec.g():spec.g;let pth=typeof spec.path==='function'?spec.path():spec.path;pth=pth?pth.map(v=>toScreen(root,v)).filter(Boolean):null;
   const A=pth&&pth.length>1?pth[0]:toScreen(root,spec.a),B=pth&&pth.length>1?pth.at(-1):spec.b?toScreen(root,spec.b):null;if(!A){G.setAttribute('opacity',0);return}
   const R=root.getBoundingClientRect();if(R.bottom<0||R.top>innerHeight){G.setAttribute('opacity',0);return}
   const fade=Math.min(1,(now-c.t0)/250);G.setAttribute('opacity',fade);
   const k=A.k||1,rad=(spec.r||22)*(spec.r?k:1);
   const T=g==='tap'?1100:g==='hold'?2400:g==='circle'?2000:pth&&pth.length>2?3200:1900,t=((now-c.t0)%T)/T;
   let hx=A.x,hy=A.y,press=0;
   const ra=$('hnRA'),rb=$('hnRB'),wv=$('hnWave'),pr=$('hnProg'),tr=$('hnTrail');
   ra.setAttribute('cx',A.x);ra.setAttribute('cy',A.y);ra.setAttribute('r',18+Math.sin(now/220)*3);
   rb.setAttribute('opacity',0);tr.setAttribute('d','');pr.setAttribute('opacity',0);wv.setAttribute('opacity',0);
   if(g==='tap'){press=t<.25?t/.25:t<.45?1-(t-.25)/.2:0;if(t>.2&&t<.8){const q=(t-.2)/.6;wv.setAttribute('cx',A.x);wv.setAttribute('cy',A.y);wv.setAttribute('r',18+q*30);wv.setAttribute('opacity',1-q)}}
   else if(g==='hold'){press=t<.12?t/.12:t<.85?1:1-(t-.85)/.15;const q=Math.max(0,Math.min(1,(t-.12)/.7));pr.setAttribute('opacity',1);pr.setAttribute('cx',A.x);pr.setAttribute('cy',A.y);pr.setAttribute('stroke-dasharray',`${q*100} 100`);pr.setAttribute('transform',`rotate(-90 ${A.x} ${A.y})`)}
   else if((g==='swipe'||g==='drag')&&B){const P=pth&&pth.length>1?pth:[A,B];tr.setAttribute('d','M'+P.map(p=>p.x+' '+p.y).join('L'));rb.setAttribute('opacity',g==='drag'?1:.0);rb.setAttribute('cx',B.x);rb.setAttribute('cy',B.y);
    const q=t<.15?0:t<.75?ease((t-.15)/.6):1;press=t<.12?t/.12:t<.8?1:Math.max(0,1-(t-.8)/.1);{const seg=[];let tot=0;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);seg.push(l);tot+=l}let d=q*tot,i=0;while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++}const f=seg[i]?d/seg[i]:0;hx=P[i].x+(P[i+1].x-P[i].x)*f;hy=P[i].y+(P[i+1].y-P[i].y)*f}if(t>.88){G.setAttribute('opacity',fade*(1-(t-.88)/.12))}}
   else if(g==='circle'){const rr=Math.max(26,rad);tr.setAttribute('d',`M${A.x+rr} ${A.y}a${rr} ${rr} 0 1 1 -${2*rr} 0a${rr} ${rr} 0 1 1 ${2*rr} 0`);const an=t*Math.PI*2-Math.PI/2;press=1;hx=A.x+Math.cos(an)*rr;hy=A.y+Math.sin(an)*rr}
   const sc=.95-press*.12;$('hnHand').setAttribute('transform',`translate(${hx} ${hy+(1-press)*10}) scale(${sc}) rotate(-12)`);
   const low=root.classList&&root.classList.contains('rlStage'),cy=low?Math.min(innerHeight-40,R.bottom-42):Math.max(8,R.top+8);$('hnChip').setAttribute('transform',`translate(${R.left+R.width/2} ${cy})`);$('hnChip').setAttribute('opacity',spec.label?1:0)};
  c.raf=requestAnimationFrame(frame)}
 window.Hint={show,clear:stop};
 // Автопідказка для кнопкових вправ: якщо явної підказки немає — показати першу «службову» дію
 // (розкрити пункт, вписати число, головна кнопка). Варіанти відповіді не підсвічуються, щоб не підказувати рішення.
 const AUTO=[['#sheet [data-ct]','Відкрий кожен пункт'],['#sheet input.fld','Порахуй і впиши число',e=>!e.value],['#sheet #tr-act','Натисни'],['#sheet #nx','Далі'],['#sheet .cta','Натисни']];
 let autoT=0;
 function auto(){clearTimeout(autoT);autoT=setTimeout(()=>{if(cur&&!cur.auto)return;const sheet=document.getElementById('sheet');if(!sheet||!sheet.offsetParent){if(cur&&cur.auto)stop();return}
   for(const [sel,label,ok] of AUTO){const el=document.querySelector(sel);if(el&&el.offsetParent&&!el.disabled&&(!ok||ok(el))){if(cur&&cur.auto&&cur.spec.a===el)return;show(sheet,{g:'tap',a:el,label,delay:sel.includes('nx')?1500:900,wait:6000});cur.auto=true;return}}
   if(cur&&cur.auto)stop()},350)}
 addEventListener('load',()=>{const sh=document.getElementById('sheet');if(sh)new MutationObserver(auto).observe(sh,{childList:true,subtree:true})});
 // прибирати підказку при переході між кроками / виході
 const wrap=n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){stop();return f.apply(this,arguments)}};
 addEventListener('load',()=>{['nextButton','exerciseTop','finish','quit','hub','show'].forEach(wrap)});
})();
