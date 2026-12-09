// 書庫端到端測試：node libtest.js out/index.html [模型數=8]
const path=require('path');const {chromium}=require(path.join(process.env.USERPROFILE,'node_modules','playwright'));
(async()=>{const N=+(process.argv[3]||8);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1100,height:700}});
const errs=[];p.on('pageerror',e=>errs.push('pageerror '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,160));});
await p.goto('file:///'+path.resolve(process.argv[2]).split(path.sep).join('/'),{waitUntil:'commit'});
await p.waitForFunction(()=>window.__booted===true,null,{timeout:150000});
await p.waitForFunction(n=>window.__models>=n,N,{timeout:120000});
const st=()=>p.evaluate(()=>window.__lib.state());const out={models:await p.evaluate(()=>window.__models),books:(await p.evaluate(()=>window.__lib.books)).length};
await p.evaluate(()=>window.__lib.walk(2.75,2.1));await p.waitForTimeout(9000);out.afterWalkToOwl=(await st()).hero;
await p.evaluate(()=>window.__lib.walk(-6.4,2.8));await p.waitForTimeout(12000);out.afterWalkToArmillary=(await st()).hero;
await p.evaluate(()=>window.__lib.choose(3));await p.waitForFunction(()=>{const s=window.__lib.state();return s.selected===3&&!s.busy},null,{timeout:120000});out.selected=(await st()).selected;
await p.evaluate(()=>window.__lib.open());await p.waitForURL(u=>!/index\.html$/.test(u.pathname),{timeout:120000}).catch(()=>{});out.url=decodeURIComponent(p.url().split('/').pop());
await p.waitForFunction(()=>window.__booted===true,null,{timeout:150000}).then(()=>out.bookBooted=true,()=>out.bookBooted=false);
out.errs=errs.filter(e=>!/GL Driver|GPU stall|CONTEXT_LOST/.test(e)).slice(0,6);console.log(JSON.stringify(out));await b.close();})().catch(e=>{console.error(e);process.exit(2)});
