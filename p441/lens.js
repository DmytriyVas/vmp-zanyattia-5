'use strict';
/* Лупа над пальцем: коли студент тягне/тримає палець на сцені вправи з телефона,
   над пальцем з'являється кругле збільшене віконце — видно, що саме під пальцем
   (рана, турнікет, кулак, пульс), а не власний ніготь. Лише для дотику (pointerType touch). */
(function(){
 const IDS=['obSvg','tqSvg','mhSvg','mnSvg','spSvg','clSvg'];
 const NS='http://www.w3.org/2000/svg',R=58,ZOOM=1.9;
 let lens=null,cur=null;
 function make(){if(lens&&lens.isConnected)return lens;
  lens=document.createElement('div');lens.id='lens';
  lens.innerHTML=`<svg width="${R*2}" height="${R*2}"></svg><i></i>`;
  document.body.append(lens);return lens}
 function toSvg(s,x,y){const p=s.createSVGPoint();p.x=x;p.y=y;const m=s.getScreenCTM();return m?p.matrixTransform(m.inverse()):null}
 let raf=0,pend=null;
 function show(s,e){pend={s,x:e.clientX,y:e.clientY};if(!raf)raf=requestAnimationFrame(draw)}
 function draw(){raf=0;if(!pend||!cur)return;const {s,x,y}=pend;make();const q=toSvg(s,x,y);if(!q)return;
  const vb=s.viewBox.baseVal,sc=s.getBoundingClientRect().width/vb.width,half=R/(sc*ZOOM);
  const old=lens.querySelector('svg');const c=s.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(n=>{if(n.tagName!=='linearGradient'&&n.tagName!=='radialGradient'&&n.tagName!=='filter'&&n.tagName!=='mask'&&n.tagName!=='clipPath'&&n.tagName!=='pattern')n.removeAttribute('id')});
  c.setAttribute('width',R*2);c.setAttribute('height',R*2);c.setAttribute('viewBox',`${q.x-half} ${q.y-half} ${half*2} ${half*2}`);c.style.cssText='display:block;pointer-events:none';
  old.replaceWith(c);
  let lx=x-R,ly=y-R*2-34;if(ly<8)ly=y+40;lx=Math.max(6,Math.min(innerWidth-R*2-6,lx));
  lens.style.transform=`translate(${lx}px,${ly}px)`;lens.classList.add('on')}
 function hide(){if(lens)lens.classList.remove('on');cur=null}
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const s=e.target.closest&&e.target.closest('svg');if(!s||!IDS.includes(s.id))return;cur={s,id:e.pointerId,e};cur.t=setTimeout(()=>{if(cur)show(cur.s,cur.e)},120)},true);
 document.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==cur.id)return;cur.e=e;show(cur.s,e)},true);
 ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{if(cur&&e.pointerId===cur.id){clearTimeout(cur.t);hide()}},true));
})();
