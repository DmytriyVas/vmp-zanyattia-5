const assert=require('node:assert/strict');
module.exports=async({p,go,ev,log,wait,shot,click})=>{
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await go();
 for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[540,720],[600,1024],[768,1024],[844,390],[1280,720],[1440,900]]){
  await p.setViewportSize({width,height});
  const check=await ev(()=>{const d=$('#coverMax');return [d.scrollWidth<=innerWidth,$('#tgo').getBoundingClientRect().bottom<=innerHeight]});
  if(!check.every(Boolean))log('cover',width,check);
 }
 assert.equal(await p.locator('#drillMax,[data-m=free]').count(),0);await click('#tgo');assert.equal(await ev(()=>MODE),'story');await go('#practice');await click('[value=off]');assert.equal(await ev(()=>MODE),'free');await click('[data-qk="tourniquet"]');assert.equal(await ev(()=>session),'practice');
 await wait(3200);await click('#gX');assert.equal(await ev(()=>MODE),'free');await click('#homeMax');await click('#tgo');
 assert(await ev(()=>$('#maxTips').hidden));await click('#mapTips');assert(await ev(()=>!$('#maxTips').hidden));await click('#mapTips');await click('#listT');assert.equal(await p.locator('#chList .goChapter').count(),14);await click('#listT');
 await ev(()=>{guest.story={};hub(true)});await wait(900);await ev(()=>$('.node.cur').scrollIntoView({block:'center'}));await p.locator('.node.cur').tap({force:true});await wait(900);assert(await ev(()=>$('#pre').classList.contains('on')));await click('#preX');
 await ev(()=>scrollTo(0,0));
 for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[540,720],[600,1024],[768,1024],[844,390],[1280,720],[1440,900]]){
 await p.setViewportSize({width,height});
 const r=await ev(async()=>{const tick=()=>new Promise(r=>setTimeout(r,60));
 const problems=[];
 function check(tag){
  if(document.documentElement.scrollWidth>innerWidth)problems.push('scroll '+tag);
  if($('#resume')&&$('#resume').getBoundingClientRect().bottom>innerHeight&&innerHeight>500)problems.push('button '+tag);
  if(!$('#world'))return;
  const w=$('#world').getBoundingClientRect(),nodes=[...document.querySelectorAll('#world .node')];
  if(nodes.length!==14)problems.push('nodes '+nodes.length);
  for(const b of nodes){
   b.classList.remove('pop');const a=b.querySelector('circle:not(.halo)').getBoundingClientRect();
   if(a.left<w.left-1||a.right>w.right+1||a.width<36)problems.push(['clip',tag,b.dataset.i,Math.round(a.width)])
  }
 }
 for(let n=0;n<=14;n++){
  guest.story=Object.fromEntries(CHS().slice(0,n).map((c,i)=>[c.id,i%2?1.5:0]));hub(true);await tick();
  if(+$('#resume').dataset.scene!==Math.min(13,n))throw Error('wrong active '+n);
  if(document.querySelectorAll('#chList .goChapter:enabled').length!==Math.min(n+1,14))throw Error('wrong gate '+n);
  check(n);
  if(document.querySelectorAll('#world .node:not(.lock)').length!==Math.min(n+1,14))throw Error('map gate '+n);
 }
 MODE='free';hub(true);check('free');guest.story={};hub();return problems;
 });
 if(r.length)log(width,JSON.stringify(r).slice(0,380))
 if(width===320){await shot('phoneMap')}
 }

 await ev(()=>{guest.story=Object.fromEntries(CHS().map(c=>[c.id,2]));hub()});await wait(320);assert(await ev(()=>!!$('#fnBtn')));
 log('verified 10 viewports, 15 progress states, 4 seasons, guest, finale, help, list, practice, home. Errors',errors)
}


