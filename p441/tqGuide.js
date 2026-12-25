'use strict';
// Усі мітки прив’язані до тих самих координат, що й ілюстрації.
function tourniquetGuide(box){
 const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
 overlay.setAttribute('viewBox','0 0 1000 1000');
 overlay.setAttribute('aria-hidden','true');
 overlay.classList.add('tqGuide');
 box.append(overlay);
 const hand='<path d="M-10 59V10a10 10 0 0 1 20 0v26q11-7 19 0q11-4 18 5q20-1 20 13v30q-1 22-22 30H16q-13 0-22-12L-36 70q-6-16 10-16z" fill="#ffe0b2" stroke="#392416" stroke-width="6"/>';
 let mode='',origin=[],lastReady=false;
 const clear=()=>{mode='';overlay.innerHTML='';overlay.removeAttribute('data-ready');overlay.removeAttribute('data-active')};
 const marker=(a,color='#ffdb6f')=>`<circle cx="${a[0]}" cy="${a[1]}" r="55" fill="#0e1e2e22" stroke="#112233c9" stroke-width="17"/><circle cx="${a[0]}" cy="${a[1]}" r="55" fill="none" stroke="${color}" stroke-width="8" class="tqPulse"/>`;
 const pointer=(a,b)=>`<g transform="translate(${a.join(' ')})"><g class="tqFinger" style="--dx:${b[0]-a[0]}px;--dy:${b[1]-a[1]}px">${hand}</g></g>`;
 function mark(a,type='tap'){
  clear();mode=type;origin=a;
  overlay.innerHTML=marker(a)+pointer(a,a);
 }
 function pressing(a,value){
  if(mode!=='hold'){
   clear();mode='hold';
   overlay.innerHTML=`<g transform="translate(${a.join(' ')}) rotate(-90)"><circle r="115" fill="none" stroke="#0b1e2eaa" stroke-width="19"/><circle class="tqStroke" r="115" fill="none" stroke="#ffd269" stroke-width="13" pathLength="100" stroke-linecap="round"/></g>`;
  }
  const ring=overlay.querySelector('.tqStroke');
  ring.setAttribute('stroke-dasharray',Math.min(value,1)*100+' 100');
  overlay.dataset.ready=String(value>=1);
 }
 function aim(a,b,tail){
  clear();mode='place';origin=a;
  const dx=b[0]-a[0],dy=b[1]-a[1],deg=Math.atan2(dy,dx)*180/Math.PI;
  const angle=`translate(${b.join(' ')}) rotate(${deg})`;
  const d=`M${a.join(' ')}L${b.join(' ')}`;
  overlay.innerHTML=`<path d="${d}" stroke="#1b2634c9" stroke-width="19"/><path d="${d}" stroke="#ffec92" stroke-width="11" stroke-dasharray="16 9"/><path transform="${angle}" d="M-34 -27L0 0L-34 27" stroke="#ffefb4" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${marker(a,tail?'#fff1cd':'#ffd05a')}${pointer(a,b)}`;
 }
 function turn(c){
  clear();mode='turn';origin=c;lastReady=false;
  const r=146;
  overlay.innerHTML=`<g transform="translate(${c.join(' ')})">
   <circle r="${r}" fill="none" stroke="#061526a6" stroke-width="24"/>
   <circle r="${r}" fill="none" stroke="#fff4cb" stroke-width="6" stroke-dasharray="12 14"/>
   <circle class="tqStroke" r="${r}" transform="rotate(-90)" fill="none" stroke="#ffcc56" stroke-width="16" pathLength="100" stroke-linecap="round" stroke-dasharray="0 100"/>
   <g class="tqSpin"><circle cy="-${r}" r="25" fill="#ffcc56" stroke="#322111" stroke-width="5"/><g transform="translate(0 -${r})"><g class="tqCounter">${hand}</g></g></g>
  </g>`;
 }
 function update({angle,canRelease,held}){
  if(mode!=='turn')return;
  overlay.dataset.active=String(held);overlay.dataset.ready=String(canRelease);
  overlay.querySelector('.tqStroke').setAttribute('stroke-dasharray',(canRelease?100:Math.min(98,angle/540*100))+' 100');
  if(canRelease&&!lastReady)buzz(24);
  lastReady=canRelease;
 }
 return {clear,mark,pressing,aim,turn,update};
}
