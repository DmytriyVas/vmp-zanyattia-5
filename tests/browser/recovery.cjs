const assert=require('node:assert/strict')
module.exports=async({go,p,log,ev,wait,shot})=>{
 let n=0;
 await go('#practice')
 await p.route('**/real/arm/press_0.webp',async r=>{n++;return n<=3?r.abort():r.fallback()})
 await ev(()=>workshop('tourniquet','big'))
 await p.locator('.rlLoad button').waitFor({timeout:8500})
 assert.equal(n,3)
 await ev(()=>$('#cutsc')?.remove())
 await shot('retry');await p.locator('.rlLoad button').click({timeout:2500});
 await p.waitForSelector('.tqLab[data-phase=look]',{timeout:5000});
 assert(n>=4);log('RETRY OK',n)
 await ev(()=>quit())
 await ev(()=>{
 const box=document.createElement('div');
 document.body.append(box);box.style='position:fixed;inset:0;z-index:100000;background:black;touch-action:none'
 const R={pt:e=>({x:e.clientX,y:e.clientY}),scr:(x,y)=>({x,y})};
 window.result={locked:false};
 window.disposeDial=Real.windlass({box,R,C:[140,140],eff:16,k0:12,chip(){},pop(){},set(k){result.k=k},lost(){},lock(){result.locked=true}})
 })
 await p.mouse.move(140,65);await p.mouse.down();
 for(let i=1;i<=10;i++)await p.mouse.move(140-75*Math.sin(i*Math.PI/10),140-75*Math.cos(i*Math.PI/10))
 await p.mouse.up();assert.equal(await ev(()=>result.locked&&result.k===18),true);log('MARCH dial OK')
}
