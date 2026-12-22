// Процедурний манекен (вигляд навчального манекена). Одиниці — метри.
// Лежить на спині: голова в бік -X, ноги в бік +X, обличчя вгору (+Y). Камера зазвичай з боку +Z.
import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const MAT={
  skin:new THREE.MeshStandardMaterial({color:0xc98f6e,roughness:.62,metalness:0,envMapIntensity:.6}),
  shirt:new THREE.MeshStandardMaterial({color:0x3e4a3c,roughness:.9}),
  pants:new THREE.MeshStandardMaterial({color:0x4a4f3a,roughness:.92}),
  boot:new THREE.MeshStandardMaterial({color:0x1d1d1f,roughness:.7}),
  lip:new THREE.MeshStandardMaterial({color:0xb7837a,roughness:.6}),
  eye:new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.3})
};

// Конус-«сосиска» між двома точками з кулями на кінцях
export function limb(a,b,ra,rb,mat,seg=28){
  const g=new THREE.Group();
  const len=a.distanceTo(b);
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(rb,ra,len,seg,6,false),mat);
  cyl.castShadow=cyl.receiveShadow=true;
  const mid=a.clone().add(b).multiplyScalar(.5);cyl.position.copy(mid);
  cyl.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
  g.add(cyl);
  for(const [p,r] of [[a,ra],[b,rb]]){const s=new THREE.Mesh(new THREE.SphereGeometry(r,seg,16),mat);s.position.copy(p);s.castShadow=s.receiveShadow=true;g.add(s)}
  g.userData={a:a.clone(),b:b.clone(),ra,rb,cyl};
  return g;
}

export function buildManikin(optTex){if(optTex){optTex(MAT.skin,'skin.webp',2);optTex(MAT.pants,'fabric-pants.webp',6,0x9a9a9a);optTex(MAT.shirt,'fabric-shirt.webp',6,0x9a9a9a);optTex(MAT.boot,'boot.webp',1)}
  const root=new THREE.Group();root.name='manikin';
  const parts={};
  // Тулуб (сорочка поверх шкіри)
  const torsoSkin=new THREE.Mesh(new THREE.CapsuleGeometry(.155,.38,8,32),MAT.skin);
  torsoSkin.rotation.z=Math.PI/2;torsoSkin.scale.set(.82,1,1.25);torsoSkin.position.set(-.33,.135,0);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.158,.38,8,32),MAT.shirt);
  torso.rotation.z=Math.PI/2;torso.scale.set(.84,1,1.27);torso.position.set(-.33,.136,0);
  torso.castShadow=torsoSkin.castShadow=true;root.add(torsoSkin,torso);parts.torso=torso;parts.torsoSkin=torsoSkin;
  // Таз (штани)
  const pelvis=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),MAT.pants);pelvis.scale.set(.17,.11,.19);pelvis.position.set(.0,.115,0);pelvis.castShadow=true;root.add(pelvis);
  // Шия, голова
  root.add(limb(V(-.6,.13,0),V(-.68,.13,0),.055,.05,MAT.skin));
  const head=new THREE.Group();head.position.set(-.79,.135,0);
  const skull=new THREE.Mesh(new THREE.SphereGeometry(.105,40,28),MAT.skin);skull.scale.set(1.08,.98,.9);skull.castShadow=true;head.add(skull);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.016,.035,16),MAT.skin);nose.position.set(.015,.105,0);head.add(nose);
  const lips=new THREE.Mesh(new THREE.CapsuleGeometry(.008,.03,4,10),MAT.lip);lips.rotation.x=Math.PI/2;lips.position.set(.058,.088,0);head.add(lips);parts.lips=lips;
  for(const z of [-.033,.033]){const e=new THREE.Mesh(new THREE.SphereGeometry(.011,12,10),MAT.eye);e.scale.y=.45;e.position.set(-.012,.096,z);head.add(e)}
  const brow=new THREE.Mesh(new THREE.TorusGeometry(.098,.012,8,32,Math.PI),MAT.skin);brow.rotation.set(Math.PI/2,0,Math.PI/2);brow.position.set(-.035,.04,0);
  root.add(head);parts.head=head;
  // Руки
  for(const s of [-1,1]){
    const sh=V(-.5,.13,.2*s),el=V(-.23,.07,.27*s),wr=V(.02,.055,.29*s);
    const up=limb(sh,el,.058,.045,MAT.shirt);root.add(up);
    const fo=limb(el,wr,.04,.03,MAT.skin);root.add(fo);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),MAT.skin);hand.scale.set(.06,.022,.038);hand.position.set(.08,.05,.295*s);hand.castShadow=true;root.add(hand);
    parts[s>0?'armL':'armR']={up,fo,hand,wr};
  }
  // Ноги: стегно, гомілка, черевик
  for(const s of [-1,1]){
    const hip=V(.06,.1,.1*s),knee=V(.52,.085,.11*s),ank=V(.95,.065,.11*s);
    const thighSkin=limb(hip,knee,.083,.056,MAT.skin);thighSkin.visible=false;
    const thigh=limb(hip,knee,.087,.06,MAT.pants);
    const shin=limb(knee,ank,.058,.04,MAT.pants);
    const shinSkin=limb(knee,ank,.054,.036,MAT.skin);shinSkin.visible=false;
    const boot=new THREE.Mesh(new THREE.BoxGeometry(.11,.13,.09),MAT.boot);boot.position.set(.99,.11,.11*s);boot.castShadow=true;
    const toe=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),MAT.boot);toe.scale.set(.06,.05,.048);toe.position.set(1.0,.16,.11*s);
    root.add(thighSkin,thigh,shin,shinSkin,boot,toe);
    parts[s>0?'legL':'legR']={thigh,thighSkin,shin,shinSkin,boot,hip,knee,ank};
  }
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  return {root,parts};
}

// Точка на осі кінцівки за параметром t (0 — проксимально, 1 — дистально) і радіус
export function axisAt(l,t){const {a,b,ra,rb}=l.userData;return{p:a.clone().lerp(b,t),r:ra+(rb-ra)*t,dir:b.clone().sub(a).normalize(),len:a.distanceTo(b)}}
export function axisT(l,p){const {a,b}=l.userData;const ab=b.clone().sub(a);return THREE.MathUtils.clamp(p.clone().sub(a).dot(ab)/ab.lengthSq(),0,1)}

// Текстура «рана» для шкіри стегна (UV циліндра: u — по колу, v — вздовж)
export function woundTexture(v=0.38,u=0.25){
  const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
  x.fillStyle='#c98f6e';x.fillRect(0,0,512,512);
  const cx=u*512,cy=(1-v)*512;
  // розмазана кров
  const gr=x.createRadialGradient(cx,cy,4,cx,cy,120);gr.addColorStop(0,'rgba(120,8,8,.95)');gr.addColorStop(.45,'rgba(140,20,16,.55)');gr.addColorStop(1,'rgba(140,20,16,0)');
  x.fillStyle=gr;x.beginPath();x.ellipse(cx,cy+40,70,150,0,0,7);x.fill();
  // сама рана
  x.fillStyle='#3d0505';x.beginPath();x.ellipse(cx,cy,26,10,.3,0,7);x.fill();
  x.fillStyle='#7a0b0b';x.beginPath();x.ellipse(cx-3,cy-2,18,6,.3,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t;
}
