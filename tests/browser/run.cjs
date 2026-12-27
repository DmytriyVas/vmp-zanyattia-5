const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
// Запуск: npm i playwright, потім node tests/browser/run.cjs verify (або choices, play, recovery, retry, tour, coachtest). Потрібен встановлений Chrome.
const root=path.resolve(__dirname,'../..'),out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'maks-'));
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),base='https://maks.test/',bad=new Set(),files=new Set()
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''))
if(u.origin!==base.slice(0,-1)||!(f.startsWith(root+path.sep))||!fs.existsSync(f)){bad.add(u.pathname);return r.abort()}
files.add(f);return r.fulfill({path:f})})
const wait=(t=250)=>p.waitForTimeout(t),ev=f=>p.evaluate(f),log=console.log,shot=async n=>p.screenshot({path:path.join(out,n+'.png')}),ui=async()=>log((await p.locator('body').innerText()).slice(-700)),go=async(hash='')=>{await p.goto(base+'p441/?x='+Math.random()+hash);await p.waitForFunction(()=>typeof DATA!=='undefined'&&DATA);await wait()},click=async s=>{await p.locator(s).first().tap({timeout:2100});await wait()},stats=async()=>log('assets',files.size,[...files].reduce((s,f)=>s+fs.statSync(f).size,0),'bad',[...bad].slice(0,8))
await require('./'+process.argv[2]+'.cjs')({p,base,ev,wait,ui,go,click,shot,stats,log});await stats()
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
