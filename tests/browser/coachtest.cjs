const assert=require('node:assert/strict')
module.exports=async({p,go,ev,log,wait,shot,click,ui})=>{
 await go('#practice');const errors=[];p.on('pageerror',e=>errors.push(e.message));
 log('mode',await ev(()=>MODE))
 for(let key of await ev(()=>Object.keys(quick))){
  await p.evaluate(key=>document.querySelector('[data-qk="'+key+'"]').click(),key);
  assert.equal(await ev(()=>!!document.querySelector('dialog[open]')),true)
  for(let n=0;n<5;n++){
   let action=await ev(()=>$('.deskMax').classList[1]);
   if(key==='airway'){await wait(850);await shot('coach'+n)}
   if(action==='expand')await p.locator('#moreTry').click()
   else if(action==='number'){await p.locator('.deskMax input').fill('12');await p.locator('.deskMax form button').click()}
   else {
    let a=await p.locator('.padMax').boundingBox(),b=await p.locator('.goalMax').count()?await p.locator('.goalMax').boundingBox():null;
    let x=a.x+a.width/2,y=a.y+a.height/2;
    if(action==='pump'){
     await wait(150);await shot('coach'+key)
     let d=await p.locator('.pumpTarget').boundingBox();
     for(let j=0;j<3;j++){
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,d.y+d.height/2,{steps:6});await p.mouse.up()
     }
    }else if(action==='turn'){
     await wait(450);await shot('demo');
     for(let sign of [1,-1]){
      await p.mouse.move(x+54,y);await p.mouse.down();
      for(let i=1;i<=(sign>0?8:32);i++)await p.mouse.move(x+54*Math.cos(i*Math.PI/16),y+sign*54*Math.sin(i*Math.PI/16))
      await p.mouse.up();
      if(sign>0)assert(await ev(()=>$('#coachNext').hidden))
     }
    }else if(b){
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:3});await p.mouse.up();
    }else if(action==='hold'){await p.mouse.move(x,y);await p.mouse.down();await wait(1280);await p.mouse.up()}
    else for(let t=0;t<(action==='rhythm'?3:1);t++)await p.mouse.click(x,y)
   }
   assert(await ev(()=>!$('#coachNext').hidden),key+action)
   if(await ev(()=>$('#coachNext').textContent.includes('Почати'))){
    if(key==='airway'){
     await click('#coachNext');assert.equal(await ev(()=>session),'practice');await ev(()=>quit())
    }else await ev(()=>$('#coachClose').click())
    log('ok',key);break
   }else await ev(()=>$('#coachNext').click())
  }
 }
 assert.deepEqual(errors,[]);log('all done')
}
