'use strict';
// Equipment animation. All moving parts are drawn at runtime, independent
// of the background. Coordinates match the pointer surface, including resize.
const equipmentMovie=(()=>{
 const pi=Math.PI,half=pi/2,clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>1-(1-clamp(v))**3;
 const idle={press(){},drag(){},turn(){},release(){},dispose(){}};
 const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function paint(ctx){
  const c=ctx;
  const path=(x,y,w,h,r=0)=>{c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
  const rect=(x,y,w,h,r,fill,edge,weight=1)=>{path(x,y,w,h,r);c.fillStyle=fill;c.fill();if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke()}};
  const dot=(x,y,w,h,col)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fillStyle=col;c.fill()};
  const line=(x,y,u,v,col,l=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=l;c.stroke()};
  const grad=(x,y,w,h,...colors)=>{const g=c.createLinearGradient(x,y,x+w,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g};
  const text=(label,x,y,size,col,font='system-ui',weight=700)=>{c.fillStyle=col;c.textAlign='center';c.font=weight+' '+size+'px '+font;c.fillText(label,x,y)};
  const shade=(blur=0,alpha=.7,x=0,y=0)=>{c.shadowColor='rgba(0,0,0,'+alpha+')';c.shadowBlur=blur;c.shadowOffsetX=x;c.shadowOffsetY=y};
  function screw(x,y,r){
   dot(x,y,r+2,r+2,'#080909');dot(x,y,r,r,grad(x-r,y-r,2*r,r,'#a9aa9f','#484b49','#16191a'));
   line(x-r*.65,y+r*.42,x+r*.65,y-r*.42,'#0b0e0f',2)
  }
  // Crossed threads on a flexible strap. Compression increases around the
  // sides of the limb as the retaining loop closes.
  function webbing(x,y,w,h,vertical=false){
   c.save();c.translate(x,y);if(vertical){c.translate(w,0);c.rotate(half);[w,h]=[h,w]}
   rect(0,0,w,h,3,grad(0,0,0,h,'#45484a','#16191c','#363839','#17191b','#060708'),'#08090b',1);
   for(let i=1;i<w-1;i+=2)line(i,1,i-.3,h-1,i%4===1?'#b0babc30':'#00000060',.8);
   for(let j=1;j<h;j+=2.8)line(0,j,w,j,'#03040860',.8);
   c.setLineDash([3,2]);for(let z of [3,h-3])line(1,z,w-1,z,'#9e9b8870',.9);c.restore()
  }
  return {rect,dot,line,grad,text,shade,screw,webbing}
 }
 function movie(host,W,H,kind,build){
  if(!host?.isConnected||!document.createElement)return idle;
  const canvas=document.createElement('canvas');
  canvas.className='equipmentFilm '+kind;canvas.setAttribute('aria-hidden','true');
  const c=canvas.getContext?.('2d');if(!c)return idle;
  const scale=Math.min(2,Math.max(1,(host.getBoundingClientRect().width||360)*(window.devicePixelRatio||1)/W));
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
  host.appendChild(canvas);
  const opts={down:false,progress:0,at:null,angle:0,reduced:reduce(),updated:0};
  const draw=build(c,paint(c),opts),born=performance.now();
  let disposed=false,raf=0,last=-1e3;
  function frame(time){
   raf=0;
   if(disposed||!canvas.isConnected)return;
   if(document.hidden){raf=requestAnimationFrame(frame);return}
   const t=Math.max(0,time-born);
   if(time-last<=(opts.down||t<1100?29:75)){raf=requestAnimationFrame(frame);return}
   last=time;
   c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.clearRect(0,0,W,H);
   c.save();
   const again=draw(opts.reduced?2000:t);
   c.restore();
   if(again&&!opts.reduced)raf=requestAnimationFrame(frame)
  }
  function wake(){
   opts.updated=performance.now()-born;
   if(!raf&&!disposed)raf=requestAnimationFrame(frame)
  }
  frame(born);
  host.classList.add(kind+'Ready');
  return {
   press(f){opts.down=true;opts.progress=f;wake()},
   drag(x,y){opts.down=true;opts.at=[x*W/100,y*H/100];wake()},
   turn(angle,progress){opts.angle=angle;opts.progress=progress;opts.down=true;wake()},
   release(){opts.down=false;opts.at=null;wake()},
   dispose(){disposed=true;cancelAnimationFrame(raf)}
  }
 }
 function radio(host){
  return movie(host,600,600,'radio', (c,d,s)=>{
   const {rect,dot,line,grad,text,shade,screw}=d;
   const rubber=(x,w)=>grad(x,0,w,0,'#131619','#43484a','#292c30','#1c1e21','#0a0c0c');
   const sound=[1,2,5,8,5,4,1,3,2,7,10,3,4,1,3,9,6,4,7,3,1,3,4,7,2,4,8,5,3,4,2,6];
   // Static cast shell is cached in a private bitmap, leaving only the
   // button travel, LCD trace, lamps, dust and hand to update each frame.
   const body=document.createElement('canvas');body.width=640;body.height=1080;
   const b=body.getContext('2d');b.scale(2,2);b.translate(56,199);
   const k=paint(b);
   k.rect(15,-188,18,198,8,rubber(15,18),'#17191b',2);
   k.rect(9,-68,30,78,5,rubber(9,30));
   for(let j=0;j<6;j++)k.rect(8,-63+j*7,32,4,1,'#0c0e10','#373b3e');
   k.rect(3,-20,42,31,6,rubber(3,42),'#101113',2);
   for(const [x,h,w] of [[90,37,40],[151,47,45]]){
    k.rect(x,-h,w,h+7,7,rubber(x,w),'#0c0e0f',2);
    for(let i=3;i<w;i+=5)k.line(x+i,-h+3,x+i,-7,'#050809be',2);
    k.rect(x-3,-11,w+6,12,3,rubber(x-3,w+6));
    k.rect(x+w*.57,-h+2,4,11,1,'#ddd4c2')
   }
   k.rect(58,-16,26,26,5,k.grad(58,0,26,0,'#4b1209','#e3692d','#69200c'));
   k.rect(-18,0,241,344,25,k.grad(-20,0,233,0,'#292d30','#141819','#07080a'),'#090a0b',5);
   k.rect(4,-3,218,339,21,k.grad(0,2,200,286,'#666763','#303539','#151719','#353a3c'),'#0b0d0e',3);
   k.rect(12,6,201,315,16,rubber(12,201),'#151717',2);
   k.rect(21,14,184,124,12,'#101214','#4e5151',2);
   for(let i=0;i<10;i++){
    const x=i===0||i===9?38:28;
    k.rect(x,23+i*11,226-2*x,8,4,'#06080a','#393d3d',1.5);
    k.line(x+5,29+i*11,220-x,29+i*11,'#27282a')
   }
   k.rect(18,147,190,96,10,'#0c0e0f','#515759',1.6);
   k.rect(24,154,178,82,6,'#060907','#232929',3);
   for(const x of [21,201])for(const y of [15,303])k.screw(x,y,4.2);
   for(let j=0;j<3;j++){
    k.rect(25+j*61,253,52,33,6,k.grad(0,252,0,31,'#404549','#202326','#111416'),'#05080b',2);
    k.text(['◀','OK','▶'][j],51+61*j,275,13,'#abb3b4')
   }
   k.rect(-25,36,26,146,8,rubber(-25,26),'#070909',3);
   k.rect(-23,194,19,43,6,rubber(-23,19),'#050606',2);
   k.rect(-23,244,19,43,6,rubber(-23,19),'#050606',2);
   // Thumb and three independently articulated, gloved fingers.
   function glove(x,y,w,h,a){
    c.save();c.translate(x,y);c.rotate(a);
    rect(-w*.5,-h*.5,w,h,h*.44,grad(0,-h*.5,0,h,'#525556','#24292c','#15191c','#090a0b'),'#111214',2);
    rect(-w*.4,-h*.34,w*.48,h*.66,h*.2,grad(0,-h*.34,0,h*.66,'#353739','#171b1d'),'#080b0d',1.8);
    for(let j=0;j<4;j++)line(10+j*4,-h*.32,7+j*5,h*.35,'#080a0baf',1.5);
    c.restore()
   }
   return t=>{
    const p=s.down?s.progress:0;
    const spring=s.down?ease(p*5):s.reduced?0:Math.max(0,1-(t-s.updated)/140)*(s.updated>0?1:0);
    const intro=ease(t/460),live=s.down,phase=live?'ПЕРЕДАЧА':'КАНАЛ 01';
    const lamp=live?'#a4ffd4':'#ffc082',ink=live?'#183e31':'#342d1d';
    const light=grad(0,260,0,350,'#10141b00','#11151a2b');
    rect(0,260,600,350,0,light);
    c.save();c.translate(232,303+(1-intro)*380);c.rotate(-.092+(1-intro)*.18);
    shade(17,.6,6,9);dot(40,320,171,182,'#14191c');shade();
    glove(-85,267,235,117,-1.22);
    shade(13,.63,6,6);
    c.drawImage(body,-56,-199,320,540);shade();
    for(let i=0;i<3;i++)glove(229-i*2,174+i*53,84,52,-.31+i*.13);
    const x=-37+spring*10;
    rect(x,51,31,115,7,grad(x,0,31,0,'#982e0b','#ff8138','#e9531c','#742305'),'#39150c',2);
    for(let j=0;j<9;j++)line(x+2,64+j*11,x+21,64+j*11,'#63291099',2);
    shade(9,.7,3,7);glove(-95+spring*18,150-spring*11,154,75,-.87+spring*.2);shade();
    rect(28,158,170,74,4,grad(28,158,170,74,lamp,live?'#5cd7a4':'#c9914c'));
    text(phase,94,182,15,ink,'system-ui',800);
    for(let j=0;j<4;j++)rect(155+j*8,179-j*4,5,5+j*4,1,ink);
    line(37,190,189,190,ink,1);
    if(!live)text('PTT   •   ОЧІКУЮ',113,216,14,ink,'system-ui',700);
    else for(let j=0;j<32;j++){
     const h=2+sound[(j+Math.floor(t/64))%32]*Math.abs(Math.sin(t/165+j*.78))*2.35;
     rect(37+4.78*j,210-h/2,3,h,1,ink)
    }
    rect(30,226,166*p,4,1,ink);
    c.shadowColor=lamp;c.shadowBlur=live?20:5;
    dot(62,4,6,4,lamp);shade();
    c.restore();
    return t<600||live||spring>0
   }
  })
 }


 // Orthographic projection of a strap around an elliptical upper arm.
 // Front faces appear as the free end follows the back half of the loop.
 function cuff(c,d,xx,r,amount,slack,locked){
  const {rect,grad,line,shade}=d;
  c.save();c.translate(xx,202);shade(7,.74,2,4);
  const w=38,h=r+slack*8;
  rect(-w*.5,-h,w,2*h,5,'#101114');shade();
  for(let i=0;i<42;i++){
   const a=-half+i*pi/42,b=a+pi/42;
   const fa=Math.sin(a),fb=Math.sin(b),y=fa*h,y1=fb*h;
   const z=Math.cos(a),u=Math.sin(a+.5)*slack*4;
   const shade=12+Math.round(31*clamp(Math.cos(a+.54))**3);
   rect(-w/2+u,y,w,y1-y+1,0,'rgb('+shade+','+(shade+2)+','+(shade+5)+')');
   line(-w/2+u,y,w/2+u,y,'#05060885',.8);
   if(i%2===1)for(let e of [-1,1])line(e*(w/2-3)+u,y,e*(w/2-3)+u,y1,'#b7b495b0',1.2);
   if((a+half)/pi>amount){
    const l=1-amount;
    rect(-w/2-1,y,w+2,y1-y+2,0,'rgba(6,7,8,'+(.6*l)+')')
   }
   if(z>.65)for(let f=-15;f<=15;f+=4)line(f+u,y,f+u,y1,'#90949433',.6)
  }
  rect(-17,-h*.7,34,h*1.4,4,grad(-17,0,34,0,'#54585c','#111316','#343a40','#101114'),'#08090a',2);
  rect(-13,-h*.52,26,h,3,'#111418','#55595c',1);
  for(let x of [-15,11])rect(x,32,5,22,2,'#14171b','#898a88',1.4);
  if(locked)rect(-16,33,32,10,1,'#ece9de');
  c.restore()
 }
 // The rod endpoints are projected from length, pitch and azimuth.
 // Ridged grips, offset shadow and specular edge track the turning shaft.
 function spindle(c,d,x,y,angle,pitch,length,width,offset){
  const {rect,grad,line,shade,dot}=d;
  c.save();c.translate(x,y);c.rotate(angle);
  const l=length*Math.cos(pitch),r=width*.5,near=Math.sin(pitch),s=Math.sin(angle+.6);
  shade(3+offset*.28,.72,offset*.25,offset*.65);
  rect(-l/2,-r,l,width,r*.42,'#101316','#030506',1);shade();
  const surface=s>=0?['#4b5259','#8e9294','#353c40','#141518','#0a0c0e']:['#090b0c','#22272c','#596064','#999c9b','#363b41'];
  rect(-l/2,-r,l,width,r*.36,grad(0,-r,0,width,...surface));
  for(const side of [-1,1]){
   const x=side*l*.32;
   rect(x-.167*l,-r*1.12,l*.334,width*1.12,r*.32,grad(0,-r,0,width,...surface),'#0a0b0c',.85);
   for(let i=-10;i<=10;i++){
    const xx=x+l*i*.015;
    line(xx,-r*.94,xx,r*.94,'#050708ca',l*.006);
    line(xx+l*.004,-r*.85,xx+l*.004,r*.85,'#bbc3bf60',l*.002)
   }
   if(side*near>0)dot(l*.494*side,0,.8+near*side*r,r,'#1d2122')
  }
  line(-l*.48,-r*.76*s,l*.48,-r*.76*s,'#e5f4f52b',Math.max(.6,.05*width));
  c.restore()
 }
 function windlass(host){
  return movie(host,380,380,'wind', (c,d,s)=>{
   const {rect,dot,grad,line,webbing,shade}=d;
   return t=>{
    const p=s.progress,z=ease(t/420),pitch=.13*(1-p);
    c.translate(190,190);c.scale(.86+z*.14,.86+z*.14);
    rect(-230,-230,460,460,0,grad(0,-206,0,410,'#1a1411','#735345','#bb8664','#895b40','#39271b','#161311'));
    for(let i=0;i<1700;i++)dot((i*57.92)%380-190,(i*79.126+i*i*.18)%380-190,i%3*.25+.4,.8,i%2?'#00000012':'#fce1af18');
    const w=129-p*7;
    shade(12,.7,5,7);webbing(-w*.5,-220,w,440,true);shade();
    rect(-52,-130,104,268,16,grad(-52,0,104,0,'#282a2c','#777a77','#232629','#0a0d10','#46474a'),'#080909',3);
    rect(-46,-125,92,249,12,grad(-46,-120,78,235,'#4b5056','#121619','#1e2023','#080808'),'#050606',2);
    for(let side of [-1,1]){
     rect(40*side-8,85,16,63,5,grad(-5+40*side,0,16,0,'#74797a','#34383d','#191c20'),'#080b0b',3);
     rect(side*34-12,82,24,20,6,'#272b2f','#0b0b0b',2)
    }
    webbing(-30,-149,60,288,true);
    // Two strands progressively cross and shorten as the rod rotates.
    for(let j=0;j<106;j++){
     const a=Math.sin(j/106*pi)*s.angle;
     const dx=18*Math.cos(a),y=(j-53)*1.8;
     for(const f of [-1,1]){
      const l=40+Math.round(28*f*Math.sin(a));
      rect(dx*f-13,y,26,2.6,0,'rgb('+l+','+(l+1)+','+(l+4)+')')
     }
    }
    spindle(c,d,0,0,s.angle,pitch,309-9*p,32,20-11*p);
    c.rotate(s.angle);webbing(-17,-19,34,38,true);
    return t<450
   }
  })
 }
 function band(host,model){
  return movie(host,600,400,'band', (c,d,s)=>{
   const {rect,grad,text,line,webbing,shade,dot}=d;
   const {phase,second,flow,slipped,angle}=model,x=second?108:150;
   const closed=!['place','pull','turn','clip','secure'].includes(phase);
   const set=phase==='secure'||closed;
   function clasp(x){
    rect(x-17,240,34,16,2,grad(0,240,0,16,'#fffdf0','#bdbbb3'));
    text('TIME',x,251,8,'#252a30')
   }
   return t=>{
    const a=s.at||[366,328],intro=ease(t/490),contact=s.down;
    if(flow&&phase!=='turn'){
     const f=(t%1190)/1190;
     c.save();c.globalAlpha=.72*(1-f*f);
     dot(212+f*3,188+36*f,3+Math.sin(pi*f)*1.3,5+f*5,'#680e11');
     dot(211+f*3,186+36*f,1,2,'#c45850');c.restore()
    }
    if(second){cuff(c,d,150,61,1,0,true);spindle(c,d,150,196,half,0,99,10,6);clasp(150)}
    if(phase==='place'){
     // Folded strap lifts from the tray and rotates toward the limb.
     const f=contact?clamp((330-a[1])/114):0;
     c.translate(a[0],a[1]+(1-intro)*48);c.rotate(.08*(1-f)-half*f);
     const w=155-29*f;
     shade(9,.85,6,10);webbing(-w/2,-24,w,48);shade();
     rect(w/2-22,-23,21,46,3,grad(0,-24,0,48,'#a52b1b','#f4442a','#8c1714'));
     for(let i=0;i<4;i++)rect(-w/2+5,-21+i*4,17,32,4,'#0000','#575c5f',2);
     spindle(c,d,-8,-1,-.12,0,w*.67,13,9);rect(-8,-21,21,42,2,'#ede9dbcc');
     if(!contact){rect(23,14,61,22,6,'#eeeddf');text('CAT '+(second?2:1),53,30,14,'#11161a')}
     return t<500||flow
    }
    const pulling=phase==='pull',wrap=pulling&&!contact?intro:1;
    const pull=pulling&&contact?clamp((a[0]-x-102)/236):0;
    const r=(second?64:61)+(pulling?(1-pull)*5:0);
    c.save();
    if(wrap<1){
     c.translate(x,202+(1-wrap)*21);c.rotate((1-wrap)*.49);
     c.translate(-x,-202);
     c.beginPath();c.rect(x-65,125,130,25+150*wrap);c.clip()
    }
    cuff(c,d,x,r,wrap,pulling?1-pull:0,closed);c.restore();
    if(pulling){
     const y=contact?Math.min(232,Math.max(185,a[1])):208;
     const len=contact?Math.max(46,Math.min(586-x,a[0]-x)):102;
     c.save();c.translate(x,208);c.rotate(Math.atan2(y-208,len));
     shade(8,.69,2,8);webbing(0,-16,len,32);shade();
     rect(len-14,-16,27,32,4,grad(0,-16,0,32,'#d45a38','#fa4c31','#b41f18'),'#471e1a');
     for(let j=-12;j<14;j+=3)line(len-11,j,len+10,j,'#540b0644');
     c.restore()
    }
    let rot=half,pitch=.04,length=105,height=6;
    if(phase==='turn'){
     const reverse=slipped&&!contact?(1-ease(t/620))*2.2*pi:0;
     rot=s.angle+reverse;pitch=.24*(1-s.progress);length=133;height=14
    }
    if(phase==='clip'){
     const dock=Math.sign(angle)*Math.ceil(Math.abs(angle)/pi)*pi;
     rot=contact?Math.atan2(a[1]-192,a[0]-x):angle+(dock-angle)*intro;
     length=178-53*clamp(Math.sin(rot));pitch=.23*(1-clamp(Math.sin(rot)));height=14-10*clamp(Math.sin(rot))
    }
    if(phase==='secure'){rot=half-(1-intro)*.11;length=105+(1-intro)*21}
    if(!pulling){
     spindle(c,d,x,193,rot,pitch,length,11,height);
     webbing(x-7,185,14,17,true);
     if(!set&&phase==='clip'){
      for(let l of [-14,10])rect(x+l,247,5,19,2,'#303338','#dad3b9',1);
      rect(x-14,262,29,5,2,'#24282a','#e3d5aa',1);
      dot(x+Math.cos(rot)*length*.49,193+Math.sin(rot)*length*.49,5,5,'#f69743')
     }
    }
    if(closed)clasp(x);
    if(phase==='secure'){
     const u=contact?clamp((a[0]-(x-42))/96):0;
     const edge=x-42+87*u;
     const y=247-23*Math.sin(u*pi);
     c.save();c.translate(x-16,249);
     c.rotate(Math.atan2(y-249,edge-x+16));
     const w=Math.hypot(edge-x+16,y-249)+16;
     rect(0,-10,w,20,3,grad(0,-10,0,20,'#fffff4','#dedfd2','#989993'));
     if(edge>x-16)text('TIME',w*.5,3,10,'#14161a');
     c.restore()
    }
    return t<720||flow&&phase!=='turn'
   }
  })
 }
 return {radio,band,windlass}
})();
