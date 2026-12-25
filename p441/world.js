/* Карта світу «Рік з Максом»: чотири острови-пори року, стежка з 14 зупинками,
   Макс ходить між ними, нові острови відкриваються з анімацією.
   Малює все сама (SVG). Якщо GPT надішле ілюстрації — підставляє їх:
   field/map/<season>.webp (острів), field/map/title.webp (заставка), field/map/node-<id>.webp (значок зупинки). */
const World=(()=>{
 const W=400,ISL=600,TOP=150;
 const SEA=['осінь','зима','весна','літо'];
 const KEY={'осінь':'osin','зима':'zyma','весна':'vesna','літо':'lito'};
 const PAL={
  'осінь':{land:'#d9a45b',dark:'#a8693a',grass:'#c88c45',acc:'#e0582e',sky:'#f6c27a',name:'Осінь',sub:'вересень — листопад'},
  'зима':{land:'#e9f1f7',dark:'#9fb5c8',grass:'#d6e4ee',acc:'#5b8fd0',sky:'#cfe3f5',name:'Зима',sub:'грудень — лютий'},
  'весна':{land:'#9fcf72',dark:'#5f9a45',grass:'#86bd5c',acc:'#ef7fa8',sky:'#d7f0c3',name:'Весна',sub:'березень — травень'},
  'літо':{land:'#f0d88a',dark:'#c7a24c',grass:'#e6c96b',acc:'#2fb6c9',sky:'#fff0b8',name:'Літо',sub:'червень — серпень'}};
 const INK='#2a1a12';
 const ART={};
 const has=(k,src)=>new Promise(r=>{if(k in ART)return r(ART[k]);const i=new Image();i.onload=()=>r(ART[k]=src);i.onerror=()=>r(ART[k]=null);i.src=src});
 // маленькі значки біля зупинок
 const GLYPH={
  obstr:'<path d="M-7 -4h12v9a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" fill="#fff8ec" stroke="'+INK+'" stroke-width="2"/><path d="M5 -1h3a3 3 0 0 1 0 6h-3" fill="none" stroke="'+INK+'" stroke-width="2"/><path d="M-4 -9q2-3 0-5M0 -9q2-3 0-5" stroke="'+INK+'" stroke-width="1.6" fill="none"/>',
  bokove:'<rect x="-9" y="-8" width="18" height="15" rx="2" fill="#7fb3e6" stroke="'+INK+'" stroke-width="2"/><path d="M0 -8v15M-9 -1h18" stroke="'+INK+'" stroke-width="1.6"/>',
  insult:'<rect x="-10" y="-11" width="3" height="20" fill="'+INK+'"/><rect x="-10" y="-11" width="16" height="8" rx="2" fill="#ffd25e" stroke="'+INK+'" stroke-width="2"/>',
  infarkt:'<path d="M0 8C-12 0-10-10-4-10c2 0 3 1 4 3 1-2 2-3 4-3 6 0 8 10-4 18z" fill="#ff6b5a" stroke="'+INK+'" stroke-width="2"/>',
  slr:'<path d="M0 8C-12 0-10-10-4-10c2 0 3 1 4 3 1-2 2-3 4-3 6 0 8 10-4 18z" fill="#ffd25e" stroke="'+INK+'" stroke-width="2"/><path d="M-1-6l-3 6h5l-3 6" stroke="'+INK+'" stroke-width="2" fill="none"/>',
  perelom:'<path d="M-10 6l20-12" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M-10 6l20-12" stroke="'+INK+'" stroke-width="2" stroke-dasharray="3 3" fill="none"/>',
  shok:'<rect x="-11" y="-5" width="22" height="9" rx="3" fill="#5b8fd0" stroke="'+INK+'" stroke-width="2"/><circle cx="-6" cy="5" r="3" fill="'+INK+'"/><circle cx="6" cy="5" r="3" fill="'+INK+'"/><path d="M-6-5l3-5h7l3 5" fill="#cfe3f5" stroke="'+INK+'" stroke-width="2"/>',
  krov:'<path d="M0-11c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z" fill="#d23b2a" stroke="'+INK+'" stroke-width="2"/>',
  stz:'<rect x="-11" y="-6" width="22" height="7" fill="#b8b0a4" stroke="'+INK+'" stroke-width="2"/><rect x="-7" y="2" width="14" height="6" fill="#d8d0c4" stroke="'+INK+'" stroke-width="2"/>',
  hrudy:'<path d="M-10 9V-2l5-6h10l5 6v11" fill="#ffb15c" stroke="'+INK+'" stroke-width="2"/><path d="M-10-2h20" stroke="'+INK+'" stroke-width="2"/>',
  opik:'<ellipse cx="0" cy="2" rx="5" ry="10" fill="#ffd25e" stroke="'+INK+'" stroke-width="2"/><path d="M0-8v20" stroke="#c7a24c" stroke-width="1.5"/><path d="M-5 6q-6-6 0-14" fill="#86bd5c" stroke="'+INK+'" stroke-width="1.6"/>',
  slrdity:'<circle cx="0" cy="-5" r="5" fill="#ffd9b8" stroke="'+INK+'" stroke-width="2"/><path d="M-7 10q7-14 14 0" fill="#7fb3e6" stroke="'+INK+'" stroke-width="2"/>',
  march:'<path d="M-9 -2l9-6 9 6-9 3z" fill="#5c6b45" stroke="'+INK+'" stroke-width="2"/><path d="M-5 0v6M5 0v6" stroke="'+INK+'" stroke-width="2"/>',
  sort:'<rect x="-9" y="-9" width="6" height="18" fill="#5fd39a" stroke="'+INK+'" stroke-width="1.6"/><rect x="-3" y="-9" width="6" height="18" fill="#ffd25e" stroke="'+INK+'" stroke-width="1.6"/><rect x="3" y="-9" width="6" height="18" fill="#ff6b5a" stroke="'+INK+'" stroke-width="1.6"/>'};
 // дерева й декор островів
 const tree={
  'осінь':(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-4" width="6" height="16" rx="2" fill="#7a4a2a" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-14" r="15" fill="${['#e0582e','#f0a03a','#c9452a','#e8c04a'][(x*7+y)%4|0]}" stroke="${INK}" stroke-width="2.5"/><circle cx="-5" cy="-19" r="4" fill="#fff3" /></g>`,
  'зима':(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="2" width="5" height="9" fill="#6b4a33" stroke="${INK}" stroke-width="2"/><path d="M0-30L13-6H-13Z" fill="#3f7a5a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0-30l6 11h-12z" fill="#fff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0-14L16 4H-16Z" fill="#3f7a5a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-9-4h18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`,
  'весна':(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-4" width="6" height="16" rx="2" fill="#7a4a2a" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-14" r="15" fill="${(x+y)%2?'#f7b3cf':'#9fd67a'}" stroke="${INK}" stroke-width="2.5"/><circle cx="-6" cy="-16" r="2.4" fill="#fff"/><circle cx="5" cy="-9" r="2.4" fill="#fff"/><circle cx="3" cy="-21" r="2.4" fill="#fff"/></g>`,
  'літо':(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 12q-3-16 2-30" stroke="#8a5a32" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M2-18q-14-6-20 4M2-18q14-6 20 4M2-18q-6-12-16-10M2-18q8-12 16-8" stroke="#3f9a55" stroke-width="5" fill="none" stroke-linecap="round"/></g>`};
 function blob(cx,cy,rx,ry,seed){const n=14;let d='';const pts=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=1+.13*Math.sin(seed+i*2.3)+.07*Math.sin(seed*1.7+i*5.1);pts.push([cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r])}
  for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];d+=(i?'':`M${((pts[n-1][0]+p[0])/2).toFixed(1)} ${((pts[n-1][1]+p[1])/2).toFixed(1)}`)+`Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`}
  return d+'Z'}
 // розставляємо зупинки змійкою по острову
 function layout(chs){const bySea={};chs.forEach(c=>(bySea[c.season]=bySea[c.season]||[]).push(c));
  const nodes=[];SEA.forEach((s,k)=>{const list=bySea[s]||[],y0=TOP+k*ISL;
   list.forEach((c,i)=>{const t=(i+1)/(list.length+1);const x=k%2?320-240*t+30*Math.sin(t*6):80+240*t-30*Math.sin(t*6);nodes.push({c,x:Math.round(x),y:Math.round(y0+120+t*330),k})})});
  return nodes}
 function path(nodes){let d=`M${nodes[0].x} ${nodes[0].y-90}L${nodes[0].x} ${nodes[0].y}`;
  for(let i=1;i<nodes.length;i++){const a=nodes[i-1],b=nodes[i],my=(a.y+b.y)/2;d+=` C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`}return d}
 let state={};
 async function render(el,opt){
  // opt: {chs, results, unlocked(i), current, onOpen(c), seasonPose, mapSeen, setMapSeen}
  const nodes=layout(opt.chs);state={el,opt,nodes};
  const H=TOP+ISL*4+80;
  const art={};for(const s of SEA)art[s]=await has('i'+s,`../field/map/${KEY[s]}.webp`);
  const icon={};await Promise.all(opt.chs.map(async c=>{icon[c.id]=await has('n'+c.id,`../field/map/node-${c.id}.webp`)}));
  if(!el.isConnected||state.el!==el)return;
  const seaOpen=s=>opt.chs.some((c,i)=>c.season===s&&opt.unlocked(i));
  const anyArt=SEA.some(s=>art[s]),VY=anyArt?TOP-24:0;state.vy=VY;
  let svg=`<svg class="wmap" viewBox="0 ${VY} ${W} ${H-VY}" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Карта «Безпека з Максом»">
  <defs><pattern id="wv" width="60" height="24" patternUnits="userSpaceOnUse"><path class="wave" d="M0 12q15-8 30 0t30 0" stroke="#ffffff22" stroke-width="2" fill="none"/></pattern>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
  <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology operator="dilate" radius="0"/></filter></defs>
  <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#011c2e"/><stop offset=".3" stop-color="#03263d"/><stop offset=".55" stop-color="#0a3252"/><stop offset="1" stop-color="#08344e"/></linearGradient>
  <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".05" stop-color="#fff"/><stop offset=".95" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="fadeM" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeG)"/></mask>
  <rect y="${VY}" width="${W}" height="${H}" fill="${anyArt?'url(#seaG)':'#163a52'}"/><rect y="${VY}" width="${W}" height="${H}" fill="url(#wv)" class="sea" opacity="${anyArt?.35:1}"/>`;
  // острови
  SEA.forEach((s,k)=>{const P=PAL[s],y0=TOP+k*ISL,cy=y0+ISL/2-10,open=seaOpen(s);
   svg+=`<g class="isle ${open?'':'shut'}" data-sea="${s}">`;
   if(art[s])svg+=`<image href="${art[s]}" x="-10" y="${y0-20}" width="${W+20}" height="${ISL+20}" preserveAspectRatio="xMidYMid slice" mask="url(#fadeM)"/>`;
   else{
    svg+=`<path d="${blob(200,cy+14,178,ISL/2-40,k*3.1+1)}" fill="#0d2738" opacity=".55"/>`;
    svg+=`<path d="${blob(200,cy,176,ISL/2-44,k*3.1+1)}" fill="${P.dark}" stroke="${INK}" stroke-width="4"/>`;
    svg+=`<path d="${blob(200,cy-10,166,ISL/2-58,k*3.1+1)}" fill="${P.land}"/>`;
    svg+=`<path d="${blob(150,cy-60,70,40,k+2)}" fill="${P.grass}" opacity=".8"/><path d="${blob(270,cy+80,80,46,k+5)}" fill="${P.grass}" opacity=".8"/>`;
    // декор
    const T=tree[s];const spots=[[60,90],[340,120],[48,260],[352,300],[70,430],[330,460],[200,70],[150,500],[260,40]];
    spots.forEach(([x,y],i)=>{const yy=y0+y;if(yy<y0+40||yy>y0+ISL-60)return;svg+=T(x+(i%2?-6:6),yy,.9+(i%3)*.12)});
    if(s==='осінь')svg+=`<g class="leafpile"><ellipse cx="300" cy="${y0+380}" rx="26" ry="9" fill="#e0582e" stroke="${INK}" stroke-width="2"/></g><path d="M100 ${y0+180}h50v30h-50z" fill="#c9b79a" stroke="${INK}" stroke-width="2.5"/><path d="M95 ${y0+180}l30-20 30 20z" fill="#a8693a" stroke="${INK}" stroke-width="2.5"/>`;
    if(s==='зима')svg+=`<g transform="translate(300 ${y0+400})"><circle r="13" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cy="-19" r="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M0-19l9 2-9 2z" fill="#f0a03a"/><circle cx="-3" cy="-22" r="1.6" fill="${INK}"/><circle cx="3" cy="-22" r="1.6" fill="${INK}"/></g>`;
    if(s==='весна')svg+=`<ellipse cx="290" cy="${y0+410}" rx="30" ry="10" fill="#7fb3e6" stroke="${INK}" stroke-width="2"/><path d="M80 ${y0+200}h46v36h-46z" fill="#ff8a5c" stroke="${INK}" stroke-width="2.5"/><path d="M80 ${y0+200}h46l-6-14h-34z" fill="#c9b79a" stroke="${INK}" stroke-width="2.5"/>`;
    if(s==='літо')svg+=`<g transform="translate(300 ${y0+410})"><path d="M0 0v-28" stroke="${INK}" stroke-width="3"/><path d="M-24-28q24-22 48 0z" fill="#ff6b5a" stroke="${INK}" stroke-width="2.5"/><path d="M-8-28q8-22 16 0" fill="#fff" stroke="${INK}" stroke-width="2"/></g><circle cx="90" cy="${y0+200}" r="16" fill="#ffd25e" stroke="${INK}" stroke-width="2.5"/>`;
   }
   // табличка острова
   svg+=`<g transform="translate(200 ${y0+30})"><path d="M-74-18h148l10 18-10 18h-148l-10-18z" fill="#fff4dc" stroke="${INK}" stroke-width="3"/><text y="2" text-anchor="middle" class="sign">${P.name.toUpperCase()}</text><text y="14" text-anchor="middle" class="signs">${P.sub}</text></g>`;
   svg+='</g>';
   // мостик між островами
   if(k<3)svg+=`<g class="bridge"><path d="M${k%2?110:290} ${y0+ISL-58}L${k%2?110:290} ${y0+ISL+70}" stroke="#7a4a2a" stroke-width="26"/><path d="M${k%2?110:290} ${y0+ISL-58}L${k%2?110:290} ${y0+ISL+70}" stroke="#b07a4a" stroke-width="20" stroke-dasharray="6 4"/><path d="M${(k%2?110:290)-14} ${y0+ISL-58}V${y0+ISL+70}M${(k%2?110:290)+14} ${y0+ISL-58}V${y0+ISL+70}" stroke="${INK}" stroke-width="2.5"/></g>`;
  });
  // стежка
  const done=i=>opt.results[opt.chs[i].id]!=null;
  svg+=`<path d="${path(nodes)}" fill="none" stroke="#00000033" stroke-width="10" stroke-linecap="round" transform="translate(0 4)"/>
   <path d="${path(nodes)}" fill="none" stroke="#fff6e3" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12" id="trail"/>`;
  // зупинки
  nodes.forEach((n,i)=>{const c=n.c,ok=opt.unlocked(i),r=opt.results[c.id],cur=opt.current===c.id;
   svg+=`<g class="node ${ok?'':'lock'} ${cur?'cur':''} ${r!=null?'done':''}" data-i="${i}" transform="translate(${n.x} ${n.y})" tabindex="${ok?0:-1}" role="button" aria-label="${c.date}${ok?'':' · закрито'}">
    ${cur?'<circle r="40" fill="url(#glow)" class="halo"/>':''}
    <ellipse cy="14" rx="26" ry="9" fill="#0005"/>
    <circle r="24" fill="${ok?(r!=null?'#ffd25e':'#fff4dc'):'#8a8f95'}" stroke="${INK}" stroke-width="3.5"/>
    ${icon[c.id]?`<image href="${icon[c.id]}" x="-25" y="-25" width="50" height="50" ${ok?'':'style="filter:grayscale(1) brightness(.6)"'}/>${ok?'':'<g transform="translate(14 12)"><circle r="9" fill="#2a1a12"/><rect x="-4.5" y="-1" width="9" height="7" rx="1.5" fill="#cfd3d8"/><path d="M-2.5 -1v-2.5a2.5 2.5 0 0 1 5 0V-1" stroke="#cfd3d8" stroke-width="1.6" fill="none"/></g>'}`:`<g transform="scale(${ok?1.05:.9})">${ok?GLYPH[c.id]||'':'<rect x="-7" y="-2" width="14" height="11" rx="2" fill="#5a5f66" stroke="'+INK+'" stroke-width="2"/><path d="M-4-2v-3a4 4 0 0 1 8 0v3" stroke="'+INK+'" stroke-width="2" fill="none"/>'}</g>`}
    <g transform="translate(${n.x>200?-34:34} -20)"><rect x="-13" y="-10" width="26" height="18" rx="6" fill="${INK}"/><text y="3.5" text-anchor="middle" class="num">${String(i+1).padStart(2,'0')}</text></g>
    ${r!=null?`<g transform="translate(0 32)">${[0,1,2].map(j=>`<text x="${(j-1)*13}" text-anchor="middle" class="star ${r>=j+1?'on':r>j?'half':''}">★</text>`).join('')}</g>`:''}
   </g>`});
  // хмари над закритими островами
  SEA.forEach((s,k)=>{if(seaOpen(s))return;const y0=TOP+k*ISL;svg+=`<g class="fog" data-sea="${s}">${[[90,140],[250,110],[160,260],[320,300],[80,400],[230,440],[330,180]].map(([x,y],i)=>`<g transform="translate(${x} ${y0+y})"><g class="cl" style="--d:${i%2?-1:1}"><ellipse rx="70" ry="34" fill="#e8eef3"/><ellipse cx="-34" cy="8" rx="40" ry="24" fill="#f6f9fb"/><ellipse cx="38" cy="10" rx="44" ry="26" fill="#dfe7ee"/></g></g>`).join('')}<g transform="translate(200 ${y0+ISL/2})"><rect x="-108" y="-24" width="216" height="48" rx="24" fill="#2a1a12d9"/><text y="7" text-anchor="middle" class="lockt">Пройди попередню пору року</text></g></g>`});
  svg+='</svg>';
  el.innerHTML=`<div class="wwrap">${svg}<div class="mx-token" id="tok" aria-hidden="true"><i></i><b></b></div><div class="wfx" id="wfx"></div><div class="wsay" id="wsay" hidden></div></div>`;
  ambient();
  placeToken();
  el.querySelectorAll('.node:not(.lock)').forEach(g=>{const go=()=>walkTo(+g.dataset.i);g.addEventListener('click',go);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  el.querySelectorAll('.node.lock').forEach(g=>g.addEventListener('click',()=>bubble(pick(opt.lines.locked))));
  // анімація відкриття нового острова / нової зупинки
  const seen=opt.mapSeen();const fresh=SEA.filter(s=>seaOpen(s)&&!seen.includes('S'+s)&&s!=='осінь');
  if(fresh.length){const s=fresh[0];const y0=TOP+SEA.indexOf(s)*ISL;scrollToY(y0+ISL/2,()=>{burst(s);bubble(opt.lines.unlockSeason[s]||'Нова пора року відкрита!',4200)});opt.setMapSeen([...seen,...fresh.map(x=>'S'+x)])}
  else{const n=nodes.find(n=>n.c.id===opt.current);if(n)scrollToY(n.y,()=>{const seenN=opt.mapSeen();if(!seenN.includes('N'+n.c.id)){popNode(nodes.indexOf(n));opt.setMapSeen([...seenN,'N'+n.c.id])}bubble(opt.lines.greet[n.c.season]?pick(opt.lines.greet[n.c.season]):'Куди йдемо?',3600)})}
 }
 const pick=a=>a[Math.random()*a.length|0];
 function px(n){const svg=state.el.querySelector('svg');const k=svg.getBoundingClientRect().width/W;return{x:n.x*k,y:(n.y-(state.vy||0))*k,k}}
 let tokAt=-1;
 function placeToken(){const {nodes,opt}=state;let i=nodes.findIndex(n=>n.c.id===opt.current);if(i<0)i=0;
  const last=+(sessionStorage.getItem('p441_tok')??i);tokAt=Math.min(last,nodes.length-1);if(!opt.unlocked(tokAt))tokAt=i;
  const t=document.getElementById('tok');const pose=opt.seasonPose(nodes[tokAt].c.season);t.querySelector('i').style.backgroundPosition=pose;
  const p=px(nodes[tokAt]);t.style.setProperty('--s',Math.max(1,p.k*.9));t.style.transform=`translate(${p.x}px,${p.y-34*p.k}px)`;
  if(tokAt!==i&&opt.unlocked(i))setTimeout(()=>walkTo(i,true),900)}
 let walking=false;
 function walkTo(i,auto){const {nodes,opt}=state;if(walking)return;const t=document.getElementById('tok');
  if(i===tokAt){if(!auto)openNode(i);return}
  walking=true;const seq=[];const dir=i>tokAt?1:-1;for(let j=tokAt;j!==i;j+=dir)seq.push(j+dir);
  t.classList.add('walk');let idx=0;
  const stepTo=()=>{if(idx>=seq.length){walking=false;t.classList.remove('walk');tokAt=i;sessionStorage.setItem('p441_tok',i);if(!auto)setTimeout(()=>openNode(i),250);else bubble(opt.lines.next||'Наступний виклик тут.',3000);return}
   const a=nodes[seq[idx]-dir],b=nodes[seq[idx]];const pa=px(a),pb=px(b);const t0=performance.now(),dur=Math.max(420,Math.hypot(pb.x-pa.x,pb.y-pa.y)*3.2);
   t.querySelector('i').style.backgroundPosition=opt.seasonPose(b.c.season);t.classList.toggle('flip',pb.x<pa.x);
   const fr=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const x=pa.x+(pb.x-pa.x)*e,y=pa.y+(pb.y-pa.y)*e-Math.abs(Math.sin(k*Math.PI*3))*10*pa.k;
    t.style.transform=`translate(${x}px,${y-34*pa.k}px)`;follow(y);if(k<1)requestAnimationFrame(fr);else{idx++;stepTo()}};
   requestAnimationFrame(fr);try{opt.sfx&&opt.sfx('step')}catch(e){}};
  stepTo()}
 function openNode(i){const {nodes,opt}=state;tokAt=i;sessionStorage.setItem('p441_tok',i);const t=document.getElementById('tok');t.classList.add('jump');setTimeout(()=>t.classList.remove('jump'),450);setTimeout(()=>opt.onOpen(nodes[i].c),380)}
 function follow(y){const r=state.el.getBoundingClientRect();const top=r.top+window.scrollY+y;const vh=window.innerHeight;if(top<window.scrollY+vh*.25||top>window.scrollY+vh*.7)window.scrollTo({top:top-vh*.45,behavior:'auto'})}
 function scrollToY(y,cb){const svg=state.el.querySelector('svg');const k=svg.getBoundingClientRect().width/W;const r=state.el.getBoundingClientRect();window.scrollTo({top:r.top+window.scrollY+(y-(state.vy||0))*k-innerHeight*.45,behavior:'smooth'});setTimeout(cb,650)}
 function bubble(t,ms=2600){const b=document.getElementById('wsay');if(!b)return;const tok=document.getElementById('tok');b.textContent=t;b.hidden=false;
  const m=/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(tok.style.transform)||[0,0,0];const x=Math.max(8,Math.min(state.el.clientWidth-228,+m[1]-110));b.style.left=x+'px';b.style.top=Math.max(0,+m[2]-118)+'px';
  clearTimeout(bubble.t);bubble.t=setTimeout(()=>b.hidden=true,ms)}
 function popNode(i){const g=state.el.querySelector(`.node[data-i="${i}"]`);if(g){g.classList.add('pop');setTimeout(()=>g.classList.remove('pop'),900)}}
 function burst(s){const fog=state.el.querySelector(`.fog[data-sea="${s}"]`);if(fog)fog.classList.add('go');
  const fx=document.getElementById('wfx');if(!fx)return;const y0=TOP+SEA.indexOf(s)*ISL;const k=state.el.querySelector('svg').getBoundingClientRect().width/W;
  for(let j=0;j<26;j++){const e=document.createElement('span');e.className='conf';e.style.left=(30+Math.random()*340)*k+'px';e.style.top=(y0+ISL/2-(state.vy||0))*k+'px';e.style.setProperty('--dx',(Math.random()*2-1)*160+'px');e.style.setProperty('--dy',-(80+Math.random()*180)+'px');e.style.background=['#ffd25e','#ff6b5a','#5fd39a','#7fb3e6','#ef7fa8'][j%5];fx.appendChild(e);setTimeout(()=>e.remove(),1500)}}
 function ambient(){const fx=document.getElementById('wfx');if(!fx)return;const k=state.el.querySelector('svg').getBoundingClientRect().width/W;
  const kinds={'осінь':['leaf','#e0582e'],'зима':['snow','#fff'],'весна':['petal','#f7b3cf'],'літо':['spark','#fff3b0']};
  SEA.forEach((s,i)=>{for(let j=0;j<9;j++){const e=document.createElement('span');e.className='amb '+kinds[s][0];e.style.left=(Math.random()*W)*k+'px';e.style.top=(TOP+i*ISL+40-(state.vy||0)+Math.random()*(ISL-120))*k+'px';e.style.animationDelay=(-Math.random()*8)+'s';e.style.animationDuration=(6+Math.random()*6)+'s';e.style.color=kinds[s][1];fx.appendChild(e)}})}
 addEventListener('resize',()=>{if(state.el&&state.el.isConnected&&tokAt>=0){const t=document.getElementById('tok');const p=px(state.nodes[tokAt]);t.style.transform=`translate(${p.x}px,${p.y-34*p.k}px)`}});
 /* ---------- заставка ---------- */
 async function title(opt){if(sessionStorage.getItem('p441_title'))return;
  const bg=await has('title','../field/map/title.webp');
  const d=document.createElement('div');d.id='title';d.innerHTML=`<div class="tbg" ${bg?`style="background-image:url(${bg})"`:''}></div><div class="tfx">${Array.from({length:28},(_,i)=>`<span class="tp t${i%4}" style="left:${Math.random()*100}%;animation-delay:${-Math.random()*9}s;animation-duration:${7+Math.random()*6}s"></span>`).join('')}</div>
  <div class="tin"><p class="tby tbyTop">Паламарчук Д. В. · КЗ «Одеський обласний базовий медичний фаховий коледж»</p><div class="tlogo"><small>ВМП та МНС · наказ МОЗ № 441</small><h1><span>БЕЗПЕКА</span><span>з МАКСОМ</span></h1></div>
  <div class="tmax"><i style="background-position:0 0"></i></div>
  <div class="tseas">${['Осінь','Зима','Весна','Літо'].map((s,i)=>`<b style="--i:${i}">${s}</b>`).join('')}</div>
  <button class="tgo" id="tgo">Тисни, щоб почати</button><p class="tby">Паламарчук Д. В. · КЗ «Одеський обласний базовий медичний фаховий коледж»</p></div>`;
  document.body.appendChild(d);document.body.classList.add('titled');
  const poses=['0 0','100% 0','0 100%','100% 100%'];let k=0;const iv=setInterval(()=>{k=(k+1)%4;const i=d.querySelector('.tmax i');i.classList.add('flip');setTimeout(()=>{i.style.backgroundPosition=poses[k];i.classList.remove('flip')},180);d.querySelectorAll('.tseas b').forEach((b,j)=>b.classList.toggle('on',j===k))},1700);
  d.querySelector('.tseas b').classList.add('on');
  const go=()=>{clearInterval(iv);sessionStorage.setItem('p441_title',1);try{opt&&opt.sfx&&opt.sfx('start')}catch(e){}d.classList.add('out');document.body.classList.remove('titled');setTimeout(()=>d.remove(),650)};
  d.querySelector('#tgo').onclick=go;d.addEventListener('keydown',e=>{if(e.key==='Enter')go()});d.querySelector('#tgo').focus()}
 return {render,title,bubble};
})();
