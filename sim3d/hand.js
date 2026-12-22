// 3D-рука в нітриловій рукавичці + анімаційні примітиви (твіни, маркери цілі)
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {E} from './engine.js?v=4';

const GLOVE=new THREE.MeshStandardMaterial({color:0x3d6fd6,roughness:.45,metalness:0});
const CUFF=new THREE.MeshStandardMaterial({color:0x2d3a4a,roughness:.85});

// Права рука; локальні осі: -Z — напрям пальців, +Y — тильна сторона, X — від мізинця до великого
export function makeHand(scale=1){
  const g=new THREE.Group();const s=scale;
  const palm=new THREE.Mesh(new RoundedBoxGeometry(.075,.024,.085,4,.011),GLOVE);g.add(palm);
  const fingers=[];const FX=[-.027,-.009,.009,.027],FL=[.052,.068,.074,.066];
  for(let i=0;i<4;i++){const base=new THREE.Group();base.position.set(FX[i],0,-.043);g.add(base);
    const segs=[];let parent=base;const L=[FL[i]*.5,FL[i]*.32,FL[i]*.25];
    for(let k=0;k<3;k++){const j=new THREE.Group();parent.add(j);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.0082-k*.0008,L[k]-.012,4,10),GLOVE);m.rotation.x=Math.PI/2;m.position.z=-L[k]/2;j.add(m);
      const nx=new THREE.Group();nx.position.z=-L[k];j.add(nx);segs.push(j);parent=nx}
    fingers.push(segs)}
  const thumb=new THREE.Group();thumb.position.set(.04,-.004,-.005);thumb.rotation.set(0,-.7,-.4);g.add(thumb);
  const t1=new THREE.Mesh(new THREE.CapsuleGeometry(.0105,.03,4,10),GLOVE);t1.rotation.x=Math.PI/2;t1.position.z=-.02;thumb.add(t1);
  const tj=new THREE.Group();tj.position.z=-.04;thumb.add(tj);const t2=new THREE.Mesh(new THREE.CapsuleGeometry(.0095,.022,4,10),GLOVE);t2.rotation.x=Math.PI/2;t2.position.z=-.014;tj.add(t2);
  const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.04,.045,.12,18),CUFF);cuff.rotation.x=Math.PI/2;cuff.scale.y=1;cuff.scale.x=1.05;cuff.scale.z=.65;cuff.position.z=.1;g.add(cuff);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true}});g.scale.setScalar(s);
  g.userData={fingers,thumb,tj,curl:0};
  g.pose=(curl=0,thumbIn=0)=>{g.userData.curl=curl;fingers.forEach((f,i)=>f.forEach((j,k)=>j.rotation.x=-curl*(k===0?1.1:1.35)));thumb.rotation.y=-.7+thumbIn*.6;tj.rotation.x=-thumbIn*.9};
  g.visible=false;return g;
}

// ---- твіни: await tween(ms, t=>{...})
export function tween(ms,fn,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2){return new Promise(res=>{let t=0;const f=dt=>{t+=dt*1000;const k=Math.min(1,t/ms);fn(ease(k),k);if(k>=1){E.tick.splice(E.tick.indexOf(f),1);res()}};E.tick.push(f)})}
export const wait=ms=>tween(ms,()=>{});
// рука летить у точку з орієнтацією (кватерніон), плавно
export async function handTo(h,pos,quat,ms=700){const p0=h.position.clone(),q0=h.quaternion.clone();await tween(ms,k=>{h.position.lerpVectors(p0,pos,k);h.quaternion.slerpQuaternions(q0,quat,k)})}
// орієнтація: пальці вздовж fwd, тильна сторона — up
export function qLook(fwd,up=new THREE.Vector3(0,1,0)){const z=fwd.clone().normalize().negate();const x=up.clone().cross(z).normalize();const y=z.clone().cross(x);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}

// ---- маркер цілі: пульсуюче кільце + стрілка над ним
export function makeMarker(){const g=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.04,.004,8,40),new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,depthTest:false}));ring.rotation.x=Math.PI/2;g.add(ring);
  const ring2=ring.clone();ring2.material=ring.material.clone();g.add(ring2);
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.018,.045,16),new THREE.MeshBasicMaterial({color:0xffc24a,depthTest:false}));arrow.rotation.x=Math.PI;g.add(arrow);
  g.renderOrder=999;g.traverse(o=>o.renderOrder=999);g.visible=false;E.S.add(g);let t=0;
  E.tick.push(dt=>{if(!g.visible)return;t+=dt;const k=(t%1.2)/1.2;ring2.scale.setScalar(1+k*1.4);ring2.material.opacity=1-k;arrow.position.y=.08+Math.sin(t*5)*.015});
  g.at=(p,size=1)=>{g.position.copy(p);g.scale.setScalar(size);g.visible=true};g.off=()=>g.visible=false;return g}
