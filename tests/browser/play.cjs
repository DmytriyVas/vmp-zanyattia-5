const assert=require('node:assert/strict')
module.exports=async({p,go,wait,ev,log,shot,click,ui})=>{
 await go('#practice')
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const cd=await p.context().newCDPSession(p);
 const touch=async(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y,id:1}]:[]})
 for(let [key,width,height] of [['child',320,568],['adult',390,844],['child',844,390],['adult',360,640]]){
  await p.setViewportSize({width,height});await p.evaluate(k=>{if($('#game').classList.contains('on'))quit();workshop(k)},key);
  await p.waitForSelector('#c3Stage canvas');await p.waitForFunction(()=>document.querySelector('#c3Stage')&&!document.querySelector('.rlLoad'));await ev(()=>$('#cutsc')?.remove());await wait(650);await shot('place'+width);
  let r=await p.locator('#c3Stage').boundingBox();
  await p.touchscreen.tap(r.x+r.width*.53,r.y+r.height*.58);await p.waitForSelector('#c3Met',{timeout:3000});await wait(390);await shot('pump'+width)
  let b=await p.locator('#c3Met').boundingBox();log(key,width,b.y+b.height,height)
  assert(b.y+b.height<=height+1);if(width>400||width===360)continue;
  await click('#c3Met')
  r=await p.locator('#c3Stage').boundingBox()
  const x=r.x+r.width*.65,y=r.y+r.height*.36,dist=63
  await touch('touchStart',x,y);await touch('touchMove',x,y+dist);await touch('touchCancel');const t=Date.now()+500;await wait(80)
  assert.equal(await ev(()=>$('#c3N').textContent.split(' ')[0]),'1') // скасований телефоном дотик не губить натискання
  for(let i=0;i<(key==='adult'?29:14);i++){
   await wait(Math.max(1,t+i*545-Date.now()));await touch('touchStart',x,y);await touch('touchMove',x,y+dist/2);await touch('touchMove',x,y+dist);await wait(85);if(i===1)await shot('hit'+width);await touch('touchEnd')
  }
  await wait(320);await shot('result'+width);await ui();assert.equal(await ev(()=>stepOkDone),true);assert.equal(await ev(()=>errs.length),0)
 }
 assert.deepEqual(errors,[]);log('ALL PASS')
}
