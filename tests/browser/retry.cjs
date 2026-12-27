const assert=require('node:assert/strict')
module.exports=async({p,go,ev,wait,click,log})=>{
 const faults=[];p.on('pageerror',e=>faults.push(e.message));
 await go('#child');await p.waitForSelector('#c3Stage canvas');await p.locator('#cutsc').tap();await wait(730);
 const at=async()=>{
  const r=await p.locator('#c3Stage').boundingBox();
  await p.touchscreen.tap(r.x+.53*r.width,r.y+.58*r.height);await p.waitForSelector('#c3Met',{timeout:1600})
  return [r.x+r.width*.65,r.y+r.height*.36]
 }
 const [x,y]=await at()
 for(let i=0;i<15;i++){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+35);await p.mouse.up();await wait(165)}
 assert.equal(await ev(()=>stepOkDone),false);assert.equal(await ev(()=>errs.length),1);
 await click('#c3Act .ghost');await at(); // повтор без метронома
 assert.equal(await ev(()=>$('#c3N').textContent),'0 / 15');await click('#c3Met')
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+64)
 await ev(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden})
 await p.mouse.up();await wait(150);
 assert.equal(await ev(()=>$('#c3N').textContent),'0 / 15');assert.equal(await ev(()=>$('#c3Met').getAttribute('aria-checked')),'false')
 await p.setViewportSize({width:844,height:390});await wait(230);
 const r=await p.locator('#c3Stage').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/3);await p.mouse.down();await p.mouse.move(r.x+r.width/2,r.y+r.height/3+50);await p.mouse.up()
 assert.equal(await ev(()=>$('#c3N').textContent),'1 / 15')
 await ev(()=>quit());await wait(500);assert.deepEqual(faults,[]);log('bad series, retry, app switch, orientation, exit OK')
}
