'use strict';
/* «Живі» сцени з Blender: базовий кадр + шари (турнікет, кров, наліпка) поверх нього.
   Real.stage(host,set) -> {ready, draw(list), at(name), pt(e), scr(x,y), load(names)} — координати 0..1000. */
const Real=(()=>{
 const ROOT='../field/real/';let man=null;const cache={};
 const manifest=()=>man||(man=fetch(ROOT+'real.json').then(r=>{if(!r.ok)throw Error('real');return r.json()}).catch(e=>{man=null;throw e}));
 function img(u){return cache[u]||(cache[u]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>{delete cache[u];res(null)};i.src=u}))}
 async function stage(host,set){
  const M=(await manifest())[set],F=M.f,I={};const cv=document.createElement('canvas');cv.width=cv.height=1000;cv.className='rlCv';host.prepend(cv);const cx=cv.getContext('2d');
  async function load(names){await Promise.all(names.filter(n=>F[n]&&!I[n]).map(async n=>{const u=ROOT+set+'/'+n+'.webp';for(let k=0;k<3&&!I[n];k++){if(k)await new Promise(r=>setTimeout(r,500*k));I[n]=await img(u)}if(!I[n])throw Error('real '+n)}))}
  function put(n,a=1,dx=0,dy=0){const i=I[n],b=F[n];if(!i||!b||a<=0)return false;cx.globalAlpha=Math.min(1,a);cx.drawImage(i,b[0]+dx,b[1]+dy,b[2],b[3]);cx.globalAlpha=1;return true}
  const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*1000,y:(e.clientY-r.top)/r.height*1000}};
  const scr=(x,y)=>{const r=cv.getBoundingClientRect();return{x:r.left+x/1000*r.width,y:r.top+y/1000*r.height}};
  return{cv,cx,M,F,I,load,put,pt,scr}
 }
 const preload=set=>{manifest().then(m=>{if(m[set])img(ROOT+set+'/'+(m[set].f.base?'base':'c0')+'.webp')}).catch(()=>{})};
 /* Засіб: торкнутись або перетягнути на сцену — обидва способи працюють */
 function tool(b,box,cb){let d=null,fly=null;b.style.touchAction='none';
  b.onpointerdown=e=>{d={x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId)}catch(_){ }};
  b.onpointermove=e=>{if(!d)return;if(!fly&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>14){fly=b.querySelector('img').cloneNode();fly.className='s3Fly';fly.style.width='90px';document.body.append(fly);b.classList.add('out')}if(fly){fly.style.left=e.clientX+'px';fly.style.top=e.clientY-40+'px'}};
  const end=ok=>e=>{if(!d)return;const f=fly;d=fly=null;b.classList.remove('out');if(!f){if(ok)cb();return}f.remove();const r=box.getBoundingClientRect();if(ok&&e.clientX>r.left&&e.clientX<r.right&&e.clientY-40>r.top&&e.clientY-40<r.bottom)cb()};
  b.onpointerup=end(true);b.onpointercancel=end(false);b.onclick=e=>{if(e.detail===0)cb()}}
 /* Вороток: палець іде по колу, відпустиш не в тримачі — розкручується. o={box,R,C,eff,k0,chip,pop,set(k,up),lost(k),lock()} */
 function windlass(o){
  const {box,R,C}=o;
  let k=o.k0||0,ang=k*30,a0=0,unw=0,owner=null,sg=0;
  const hint=delay=>{if(!o.progress)Hint.show(box,{g:'circle',a:()=>R.scr(...C),r:46,label:'Крути по колу, не відпускай',delay})};
  // Ті самі положення тримача й допуск для індикатора та фіксації.
  function slot(){
   const n=Math.round(ang/180)*6;
   return n>0&&Math.abs(ang-n*30)<=40&&(n>=o.eff||n===18)?n:0;
  }
  const update=()=>o.progress?.({angle:ang,canRelease:!!slot(),held:owner!==null});
  const set=n=>{
   n=Math.max(0,Math.min(18,n));if(n===k)return;
   const up=n>k;k=n;
   if(up){buzz(k>o.eff-3?26:14);beep(240+k*22,.03,'square',.04)}
   o.set(k,up);
   if(k===18&&up){buzz([30,30,30]);if(!o.progress)o.chip(k<o.eff?'Далі не крутиться':'У тримачі. Відпускай',k<o.eff?'':'ok')}
  };
  function dispose(){
   clearInterval(unw);owner=null;
   box.onpointerdown=box.onpointermove=box.onpointerup=box.onpointercancel=box.onlostpointercapture=null
  }
  box.onpointerdown=e=>{
   if(owner!==null||e.isPrimary===false||e.button!==0)return;
   const p=R.pt(e);
   if(Math.hypot(p.x-C[0],p.y-C[1])>260){o.miss?.();return}
   e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}
   clearInterval(unw);owner=e.pointerId;sg=0;ang=k*30;
   a0=Math.hypot(p.x-C[0],p.y-C[1])<25?null:Math.atan2(p.y-C[1],p.x-C[0]);Hint.clear();update()
  };
  box.onpointermove=e=>{
   if(owner!==e.pointerId)return;
   const p=R.pt(e);if(Math.hypot(p.x-C[0],p.y-C[1])<25)return;
   const a=Math.atan2(p.y-C[1],p.x-C[0]);
   if(a0===null){a0=a;return}
   const v=Math.atan2(Math.sin(a-a0),Math.cos(a-a0))*180/Math.PI;
   a0=a;if(!sg&&Math.abs(v)>1)sg=Math.sign(v);
   ang=Math.max(0,Math.min(555,ang+v*sg));set(Math.round(ang/30));update()
  };
  function end(e,cancelled){
   if(owner!==e.pointerId)return;
   owner=null;const target=slot();
   if(!cancelled&&target){set(target);dispose();Hint.clear();return o.lock()}
   const was=k;ang=0;update();
   if(cancelled){set(0);o.cancel?.();hint(400);return}
   if(!k){hint(300);return}
   buzz([15,30,15,30]);unw=setInterval(()=>{
    if(owner!==null||!box.isConnected||k<=0){clearInterval(unw);return}
    set(k-1)
   },45);
   if(was>=2){o.pop('Розкрутився','bad');o.lost(was)}hint(900)
  }
  box.onpointerup=e=>end(e,false);
  box.onpointercancel=box.onlostpointercapture=e=>end(e,true);
  hint(500);update();return dispose
 }
 return{stage,preload,windlass,tool,ROOT};
})();
