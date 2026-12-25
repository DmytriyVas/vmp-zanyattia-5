
'use strict';
// Each mini-simulation owns its state. No timers, DOM, names or network in these rules.
const Practice = (() => {
 const points = (errors,hints)=>Math.max(0,(errors===0?3:errors<=2?2:errors<=4?1:0)-.5*hints);
 const profileKey = (person,mode)=>'p441.v2.'+mode+'.'+JSON.stringify([person.n,person.gr].map(x=>x.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('uk')));
 const list = s=>{
  const steps=[];
  for(const st of s.steps){
   if(s.id==='krov' && st.f==='b04-prosochuietsia'){
    steps.push({...st,drill:'band',q:'Турнікет на передпліччі'});
    continue;
   }
   steps.push(st);
   if((s.id==='slr'&&st.f==='06-kompresiia' || s.id==='slrdity'&&st.f==='06-kompresii') && !steps.some(x=>x.drill==='beat')){
    steps.push({drill:'beat',rhythm:s.id==='slr'?30:15,q:'Темп натискань',f:st.f,b:'01-zagalnyi',ref:st.ref});
   }
  }
  return steps;
 };
 function cadence(times){
  const gaps=times.slice(1).map((t,i)=>t-times[i]);
  if(!gaps.length || gaps.some(d=>!Number.isFinite(d)||d<=0))return {bpm:0,even:0,ok:false};
  const mean=gaps.reduce((a,b)=>a+b,0)/gaps.length;
  const bpm=60000/mean;
  const even=gaps.filter(d=>d>=440 && d<=680).length/gaps.length;
  // Consistency is a game objective, not an additional clinical norm.
  return {bpm,even,ok:bpm>=100 && bpm<=120 && even>=.6 && Math.max(...gaps)<1000};
 }
 // Ruler increases proximally. The wound is visible. First aid has been called,
 // direct pressure and a pressure dressing have failed. This model is schematic.
 function tourniquet(wound,variant,effort){
  const state={wound,elbow:29,variant,effort,phase:'place',pos:2,first:null,turn:0,belt:0,bleeding:true,number:1};
  const s=state;
  function place(){
   if(s.phase!=='place')return;
   if(Math.abs(s.pos-s.elbow)<=2)return 'Смуга потрапила на лікоть. Пересунь її з суглоба.';
   if(s.pos<=s.wound)return 'Тут рана або ділянка ближче до кисті. Перемісти ремінь у бік тулуба.';
   if(s.number===1&&(s.pos-s.wound<5||s.pos-s.wound>7))return 'Відміряй 5–7 см від видимої рани в бік тулуба. Не накладай на суглоб.';
   if(s.number===2 && s.pos<s.first+4)return 'Не перекривай перший ремінь. Для другого є місце вище, ближче до тулуба.';
   s.phase='belt';
  }
  // Gesture progress is in arbitrary screen units; it is never shown as clinical force or time.
  function move(delta){
   if(s.phase==='belt'){
    s.belt=Math.min(1,s.belt+delta);
    if(s.belt>=1)s.phase='turn';
   }else if(s.phase==='turn'){
    s.turn=Math.min(1,s.turn+delta);
    s.bleeding= s.number===1 && s.variant==='double' || s.turn<s.effort;
   }
  }
  function lock(){
   if(s.phase!=='turn')return;
   if(s.bleeding && s.turn<1)return 'Кровотеча триває. Є запас ходу, дотягни вороток і знову оціни рану.';
   s.phase='locked';
  }
  function check(){
   if(s.phase==='turn'){
    s.turn=0;s.bleeding=true;
    return 'Вороток розкрутився без фіксації. Дотягни й закріпи його, потім перевір кровотечу.';
   }
   if(s.phase!=='locked')return;
   if(!s.bleeding){s.phase='record';return}
   s.phase='next';
  }
  function add(){
   if(s.phase!=='next')return;
   s.first=s.pos;s.pos=2;s.number=2;s.phase='place';s.turn=0;s.belt=0;
  }
  return {state,place,move,lock,check,add};
 }
 // Finger travel (px) -> depth (cm). The chest gets stiffer, so the wanted depth is a wide band:
 // at 110/min nobody can stop a finger inside a few pixels.
 const PRESS={from:40,to:86,tol:.25};
 function pressDepth(px,lo,hi){
  const a=lo-PRESS.tol,b=hi+PRESS.tol;
  if(px<=0)return 0;
  if(px<=PRESS.from)return px/PRESS.from*a;
  if(px<=PRESS.to)return a+(px-PRESS.from)/(PRESS.to-PRESS.from)*(b-a);
  return b+(px-PRESS.to)/20;
 }
 // Inverse of pressDepth: the on-screen scale is drawn in finger travel, so the green band is as wide as it feels.
 function pressTravel(d,lo,hi){
  const a=lo-PRESS.tol,b=hi+PRESS.tol;
  if(d<=0)return 0;
  if(d<=a)return d/a*PRESS.from;
  if(d<=b)return PRESS.from+(d-a)/(b-a)*(PRESS.to-PRESS.from);
  return PRESS.to+(d-b)*20;
 }
 return {points,profileKey,list,cadence,tourniquet,PRESS,pressDepth,pressTravel};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Practice;
