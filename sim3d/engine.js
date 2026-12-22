// Рушій: рендер, сцена, камера з плавними переходами, кров, звук, привид-рука
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export const $=s=>document.querySelector(s);
// Необов'язкові текстури з папки tex/ (якщо файлу нема — лишається процедурний вигляд)
const TL=new THREE.TextureLoader();
export function optTex(mat,name,rep=1,tint=0xffffff){TL.load('tex/'+name,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);mat.map=t;mat.color&&mat.color.set(tint);mat.needsUpdate=true},undefined,()=>{})}
export const E={};

export function initEngine(){
  const cv=$('#cv');
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  const S=new THREE.Scene();S.background=new THREE.Color(0x11151a);S.fog=new THREE.Fog(0x11151a,4,9);
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(R),.04).texture;
  const C=new THREE.PerspectiveCamera(40,1,.02,30);C.position.set(.2,1.6,2.2);
  // світло: тепла лампа зверху + холодне заповнення
  const key=new THREE.DirectionalLight(0xfff0dc,2.2);key.position.set(.8,3.2,1.6);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6,near:.5,far:7});key.shadow.bias=-.0006;key.shadow.radius=4;
  S.add(key,new THREE.HemisphereLight(0xbcd2ff,0x2a2118,.55));
  const rim=new THREE.DirectionalLight(0x9fc0ff,.6);rim.position.set(-2,1.2,-2);S.add(rim);
  // підлога: бетон з плямами + килимок
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({map:concreteTex(),roughness:.95}));
  fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;S.add(fl);optTex(fl.material,'concrete.webp',6,0x8a8a8a);
  const mat=new THREE.Mesh(new THREE.BoxGeometry(2.1,.012,.9),new THREE.MeshStandardMaterial({color:0x2f4a37,roughness:.85}));
  mat.position.set(.1,.006,0);mat.receiveShadow=true;S.add(mat);
  // стіна укриття з мішками
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(14,4),new THREE.MeshStandardMaterial({color:0x2a2c2e,roughness:1}));wall.position.set(0,2,-1.6);S.add(wall);
  const bagM=new THREE.MeshStandardMaterial({color:0x6d6450,roughness:1});optTex(bagM,'sandbag.webp',1);
  for(let r=0;r<3;r++)for(let i=-6;i<6;i++){const b=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.32,4,10),bagM);b.rotation.z=Math.PI/2;b.scale.set(1,1,.7);b.position.set(i*.46+(r%2)*.23,.12+r*.2,-1.45);b.castShadow=true;b.receiveShadow=true;S.add(b)}
  Object.assign(E,{R,S,C,key,clock:new THREE.Clock(),tick:[],ray:new THREE.Raycaster(),cam:{from:null,to:null,t:1,dur:1}});
  const fit=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};addEventListener('resize',fit);fit();
  E.blood=new Blood(S);
  const loop=()=>{requestAnimationFrame(loop);const dt=Math.min(.05,E.clock.getDelta())*(E.timeScale||1);camStep(dt);for(const f of E.tick.slice())f(dt);E.blood.step(dt);R.render(S,C)};loop();
}
function concreteTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#4a4743';x.fillRect(0,0,512,512);
  for(let i=0;i<3500;i++){x.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()*.05})`;x.fillRect(Math.random()*512,Math.random()*512,2+Math.random()*4,2+Math.random()*4)}
  for(let i=0;i<14;i++){const g=x.createRadialGradient(0,0,0,0,0,60);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(Math.random()*512,Math.random()*512);x.fillStyle=g;x.fillRect(-60,-60,120,120);x.restore()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,6);t.colorSpace=THREE.SRGBColorSpace;return t}

// ---- камера: перелітає між позиціями
export function camTo(pos,look,dur=1.1){const C=E.C;const l=new THREE.Vector3(...look);let p=new THREE.Vector3(...pos);const k=C.aspect<1?Math.pow(1/C.aspect,.7):1;p=l.clone().add(p.sub(l).multiplyScalar(k));E.cam={from:{p:C.position.clone(),l:E.look?E.look.clone():new THREE.Vector3()},to:{p,l},t:0,dur}}
function camStep(dt){const k=E.cam;if(!k.to)return;k.t=Math.min(1,k.t+dt/k.dur);const e=k.t<.5?2*k.t*k.t:1-Math.pow(-2*k.t+2,2)/2;
  E.C.position.lerpVectors(k.from.p,k.to.p,e);E.look=k.from.l.clone().lerp(k.to.l,e);E.C.lookAt(E.look)}

// ---- екран <-> світ
export function ndc(e){return new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1)}
export function pick(e,objs){E.ray.setFromCamera(ndc(e),E.C);return E.ray.intersectObjects(objs,true)[0]}
// параметр t (0..1) точки відрізка a→b, найближчої до променя з пальця
export function rayT(e,a,b){E.ray.setFromCamera(ndc(e),E.C);const o=E.ray.ray.origin,d=E.ray.ray.direction;const u=b.clone().sub(a);const w=a.clone().sub(o);
  const A=u.dot(u),B=u.dot(d),C=d.dot(d),D=u.dot(w),F=d.dot(w);const den=A*C-B*B;if(Math.abs(den)<1e-9)return 0;return THREE.MathUtils.clamp((B*F-C*D)/den,0,1)}
export function toScreen(v){const p=v.clone().project(E.C);return{x:(p.x+1)/2*innerWidth,y:(1-p.y)/2*innerHeight}}

// ---- привид-рука: показує жест (масив точок світу або екрана)
let gT=null;
export function ghost(pts,{loops=2,ms=1400,world=true}={}){const g=$('#ghost');clearInterval(gT);let k=0;const n=pts.length;const t0=performance.now();g.classList.add('on');
  gT=setInterval(()=>{const f=((performance.now()-t0)%ms)/ms;const i=Math.min(n-2,Math.floor(f*(n-1)));const lf=f*(n-1)-i;const a=pts[i],b=pts[Math.min(n-1,i+1)];
    let p;if(world){const v=a.clone().lerp(b,lf);p=toScreen(v)}else p={x:a.x+(b.x-a.x)*lf,y:a.y+(b.y-a.y)*lf};g.style.transform=`translate(${p.x}px,${p.y}px)`;
    if(performance.now()-t0>ms*loops){clearInterval(gT);g.classList.remove('on')}},16)}
export function ghostOff(){clearInterval(gT);$('#ghost').classList.remove('on')}

// ---- кров: частинки + калюжа
class Blood{
  constructor(S){this.N=900;const g=new THREE.BufferGeometry();this.pos=new Float32Array(this.N*3);this.vel=new Float32Array(this.N*3);this.life=new Float32Array(this.N);
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));this.g=g;
    this.m=new THREE.PointsMaterial({color:0x8a0a0a,size:.011,sizeAttenuation:true,transparent:true,opacity:.95,depthWrite:false});
    this.pts=new THREE.Points(g,this.m);this.pts.frustumCulled=false;S.add(this.pts);this.i=0;this.acc=0;this.src=null;this.rate=0;this.spurt=0;this.beat=0;this.hr=80;
    this.pool=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshStandardMaterial({color:0x3a0404,roughness:.18,metalness:.05}));
    this.pool.rotation.x=-Math.PI/2;this.pool.scale.setScalar(.001);S.add(this.pool);this.vol=0;this.poolBase=null}
  // src: {p:Vector3, n:Vector3 нормаль}, rate 0..1, venous — темніша, без пульсації
  set(src,rate,venous=false){this.src=src;this.rate=rate;this.venous=venous;if(src&&!this.poolBase){this.poolBase=src.p.clone().add(new THREE.Vector3(0,0,.12));this.poolBase.y=.014;this.pool.position.copy(this.poolBase)}}
  reset(){this.life.fill(0);this.vol=0;this.ml=0;this.pool.scale.setScalar(.001);this.poolBase=null;this.src=null;this.rate=0}
  step(dt){const {pos,vel,life,N}=this;
    if(this.src&&this.rate>0){this.beat+=dt*this.hr/60;const ph=this.beat%1;const pulse=this.venous?.6:(ph<.25?1.3:.35);
      this.acc+=dt*this.rate*420*pulse;this.m.color.set(this.venous?0x4a0303:0x8a0a0a);
      while(this.acc>1){this.acc--;const i=this.i++%N;const {p,n}=this.src;const sp=(this.venous?.25:.55+.6*(ph<.25?1:0))*(.6+.4*this.rate);
        pos[i*3]=p.x+(Math.random()-.5)*.01;pos[i*3+1]=p.y+(Math.random()-.5)*.006;pos[i*3+2]=p.z+(Math.random()-.5)*.01;
        vel[i*3]=n.x*sp+(Math.random()-.5)*.25;vel[i*3+1]=n.y*sp+Math.random()*.15;vel[i*3+2]=n.z*sp+(Math.random()-.5)*.25+.12;life[i]=1.6}}
    for(let i=0;i<N;i++){if(life[i]<=0){pos[i*3+1]=-9;continue}life[i]-=dt;vel[i*3+1]-=9.8*dt;pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt;
      if(pos[i*3+1]<.014){life[i]=0;this.vol+=1}}
    this.g.attributes.position.needsUpdate=true;if(this.poolBase){const r=Math.min(.5,.015+Math.sqrt(this.ml||0)*.0085);this.pool.scale.set(r,r*.72,1)}}
}

// ---- звук (Web Audio, без файлів)
let AC=null;export let muted=false;export function setMuted(v){muted=v}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
export function tone(f=440,d=.12,type='sine',v=.08,f2){const a=ac();if(!a||muted)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);
  g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d+.02)}
export const SND={ok:()=>{tone(660,.09,'sine',.07);setTimeout(()=>tone(990,.13,'sine',.07),90)},bad:()=>tone(180,.25,'sawtooth',.06),
  click:()=>tone(1400,.03,'square',.03),beat:()=>tone(70,.08,'sine',.12),
  // «мавпячий крик»: кілька швидких глісандо
  monkey:()=>{[0,140,270,420].forEach((t,i)=>setTimeout(()=>tone(700+i*120,.13,'sawtooth',.05,1500+i*200),t))},
  yay:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.15,'triangle',.07),i*90))},
  ratchet:()=>tone(2200,.02,'square',.025)};
export function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
