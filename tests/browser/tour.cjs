const assert=require('node:assert/strict')
module.exports=async({p,go,wait,click,ev,shot,log,ui})=>{
 const failures=[];p.on('pageerror',err=>failures.push(err.message));p.setDefaultTimeout(6300);
 await go('#practice');
 const size=async(width=390,height=844)=>{await p.setViewportSize({width,height});await wait(110)}
 const phase=async v=>{await p.waitForFunction(v=>document.querySelector('.tqLab')?.dataset.phase===v,v);await wait(50)};
 const data=()=>ev(()=>{const {R,kind,pos,s,effort}=__tq3,info=R.M.info,part=s.num===2?R.M.binfo:info;
 const at=a=>a?R.scr(a[0]*1000,a[1]*1000):null;
 return {kind,pos,num:s.num,phase:s.phase,wound:at(info.wound),points:info.pos.map(at),tail:at(part['pos:'+pos]?.tail),rod:at(part['belt:'+pos]?.rod),effort,span:R.cv.getBoundingClientRect().width,errs:errs.length,task:$('#rlTask').innerText}
 });
 const cd=await p.context().newCDPSession(p);
 let touch=false;
 async function send(type,a){
 if(touch)return cd.send('Input.dispatchTouchEvent',{type,touchPoints:a?[{x:a.x,y:a.y,id:1}]:[]});
 if(type==='touchStart'){await p.mouse.move(a.x,a.y);return p.mouse.down()}
 if(type==='touchMove')return p.mouse.move(a.x,a.y);
 return p.mouse.up()
 }
 const down=a=>send('touchStart',a),move=a=>send('touchMove',a),up=()=>send('touchEnd');
 const drag=async(a,b)=>{await down(a);await move({x:a.x*.4+b.x*.6,y:a.y*.4+b.y*.6});await move(b);await up();await wait(90)}
 const tap=async a=>{await down(a);await up();await wait(140)};
 const tool=k=>click('[data-k="'+k+'"]');
 const inspect=async(tag)=>{
  const r=await ev(()=>[...document.querySelectorAll('#rlBox button,#rlTask,#rlState,#rlStage')].filter(b=>b.offsetHeight).filter(b=>{let r=b.getBoundingClientRect();return r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1}).map(b=>[b.id||b.textContent,Math.ceil(b.getBoundingClientRect().bottom-innerHeight)]));
  if(r.length)log('overflow',tag,r)
 };
 async function start(kind){
  await p.evaluate(k=>{if($('#game').classList.contains('on'))quit();MODE='free';workshop('tourniquet',k)},kind);
  await p.waitForFunction(kind=>window.__tq3?.R?.cv?.isConnected&&(!kind||__tq3.kind===kind),kind);
  await wait(160);await ev(()=>$('#cutsc')?.remove());await wait(150);await inspect(kind)
 }
 async function hold(test){
  const {wound}=await data();
  if(test){
   await down(wound);await move({x:20,y:20});await wait(150);await up();
   assert.equal(await ev(()=>__tq3.s.hand),false);
   await down(wound);await wait(320);await up();assert.equal((await data()).phase,'press')
  }
  await down(wound);await wait(1050);if(test)await shot('hold');
  await p.waitForSelector('.tqStatus.ready',{timeout:5800});await up();await phase('judge');await inspect('judge')
 }
 async function bindTour(target,test=false){
  await phase('place');const d=await data();
  if(test)await shot('place');
  if(d.pos!==target)await drag(d.points[d.pos],d.points[target]);
  let q=await data();assert.equal(q.pos,target);await wait(130);if(test)await shot('pull');
  await drag(q.tail,{x:q.tail.x-.105*q.span,y:q.tail.y+.14*q.span});await phase('turn');await inspect('turn');
  const {rod,span}=await data();
  const polar=t=>({x:rod.x+span*.146*Math.sin(t*Math.PI/180),y:rod.y-span*.146*Math.cos(t*Math.PI/180)});
  if(test){
    await shot('knob');await down(polar(0));for(let i=15;i<=105;i+=15)await move(polar(i));await up();await wait(650);
    assert.equal((await data()).phase,'turn');
  }
  await down(polar(0));let ready=false;
  for(let i=18;i<=540;i+=18){await move(polar(i));if(await ev(()=>$('.tqStatus').classList.contains('ready'))){ready=true;break}}
  assert(ready,'No green release prompt');if(test)await shot('ready');await up();await phase('check');
  const w=(await data()).wound;await tap(w);await inspect('check')
 }
 async function record(){
  await phase('time');const hh=await ev(()=>$('#rlTask').innerText.match(/\d\d:\d\d/)[0]);await p.locator('#rlT').fill('9999');await click('#rlSave');assert.equal((await data()).phase,'time');
  await p.locator('#rlT').fill(hh);await p.locator('#rlT').press('Enter');await phase('done');await wait(180);assert.equal(await ev(()=>stepOkDone),await ev(()=>$('.tqLab').dataset.part!=='1/2'))
 }
 try{
  const pair=process.env.KINDS==='pair';
  if(pair){await size(360,640);await start(null)}
  for(const which of pair?[1,2]:(process.env.KINDS||'big,leg,double,small').split(',')){
   if(pair&&which===2)await click('#rlAct .cta');
   const kind=pair?(await data()).kind:which;
   touch=kind==='big'||kind==='double';
   if(!pair){await size(...({big:[320,568],leg:[844,390],double:[390,844],small:[1280,740]})[kind]);await start(kind);await shot('start'+kind)}
   else {await shot('pair'+which);assert.equal(await ev(()=>$('.tqLab').dataset.part),which+'/2')}
   if(kind!=='leg'){if(kind==='small')await tool('gauze');await hold(!pair&&kind==='big')}
   if(kind==='small'){await tool('bandage');await phase('fingers');const hand=await ev(()=>__tq3.R.scr(880,700));await tap(hand);await phase('done')}
   else{
    await tool('tq');await bindTour(kind==='leg'?6:3,!pair&&kind==='big');
    if(kind==='double'){await phase('second');await p.getByText('Другий турнікет вище першого',{exact:true}).tap();await wait(170);await bindTour(7)}
    await record()
   }
   log('PASS',kind,await ev(()=>[errs.length,stepOkDone]));assert.equal(await ev(()=>errs.length),0);assert.equal(await ev(()=>stepOkDone),which!==1)
  }
  assert.deepEqual(failures,[])
 }catch(e){await shot('fail');await ui();throw e}
}
