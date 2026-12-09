// 以實際遊戲鏡頭截圖：node viewshot.js out/index.html 輸出檔.jpg [寬=815] [高=776] [模型數=12]
const path=require('path'),fs=require('fs');const {chromium}=require(path.join(process.env.USERPROFILE,'node_modules','playwright'));
(async()=>{const W=+(process.argv[4]||815),H=+(process.argv[5]||776),N=+(process.argv[6]||12);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:W,height:H}});
await p.goto('file:///'+path.resolve(process.argv[2]).split(path.sep).join('/'),{waitUntil:'commit'});
await p.waitForFunction(()=>window.__booted===true,null,{timeout:150000});
await p.waitForFunction(n=>window.__models>=n,N,{timeout:120000}).catch(()=>{});
await p.waitForTimeout(9000);
for(let i=0;i<5;i++){const d=await p.evaluate(()=>{const {scene,renderer}=window.__lib;const c=window.__lib.camera;renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',0.9);});
 const buf=Buffer.from(d.split(',')[1],'base64');fs.writeFileSync(process.argv[3],buf);if(buf.length>20000)break;await p.waitForTimeout(3000);}
console.log('ok');await b.close();})().catch(e=>{console.error(e);process.exit(2)});
