// 書庫截圖：node libshot.js out/index.html 輸出資料夾 [模型數=8]
const path=require('path'),fs=require('fs');const {chromium}=require(path.join(process.env.USERPROFILE,'node_modules','playwright'));
const SHOTS={all:[[0,2.6,9.5],[0,1.6,-1]],owl:[[1.2,1.5,5.6],[3.4,0.9,1.4]],desk:[[2.6,1.7,3.6],[4.5,0.8,0.9]],chair:[[-2.2,1.6,4.6],[-5.4,0.9,0.6]],plant:[[-3.8,1.7,-0.6],[-6.6,0.9,-4.0]],ladder:[[2.2,2.2,0.6],[4.3,1.7,-4.1]],scope:[[2.6,1.9,7.4],[6.1,1.2,3.3]],lectern:[[-2.6,1.8,2.2],[-6.3,0.8,-1.4]],pile:[[3.6,1.6,0.2],[6.2,0.6,-4.3]],clock:[[-2.6,2.0,1.0],[-4.95,1.4,-4.75]],shelfL:[[-2.2,1.7,-0.6],[-2.6,1.5,-4.6]],shelfR:[[3.4,2.6,-1.2],[2.6,1.9,-4.6]],bookA:[[-2.4,2.75,-3.2],[-3.4,2.45,-4.6]],bookB:[[0.9,1.6,-3.3],[0.3,1.5,-4.6]]};
(async()=>{const out=process.argv[3]||'.',N=+(process.argv[4]||9);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1100,height:700}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text().slice(0,160));});
await p.goto('file:///'+path.resolve(process.argv[2]).split(path.sep).join('/'),{waitUntil:'commit'});
await p.waitForFunction(()=>window.__booted===true,null,{timeout:150000});
const ok=await p.waitForFunction(n=>window.__models>=n,N,{timeout:120000}).then(()=>true,()=>false);
for(const [k,[pos,look]] of Object.entries(SHOTS)){for(let i=0;i<5;i++){await p.waitForTimeout(3000);
  const d=await p.evaluate(([pos,look])=>{const {scene,renderer}=window.__lib;const c=new THREE.PerspectiveCamera(32,1100/700,.1,60);c.position.set(...pos);c.lookAt(...look);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',0.9);},[pos,look]);
  const buf=Buffer.from(d.split(',')[1],'base64');fs.writeFileSync(path.join(out,'v_'+k+'.jpg'),buf);if(buf.length>20000)break;}}
console.log(JSON.stringify({models:await p.evaluate(()=>window.__models),loaded:ok,errs:errs.filter(e=>!/GL Driver|GPU stall|CONTEXT_LOST/.test(e)).slice(0,6)}));await b.close();})().catch(e=>{console.error(e);process.exit(2)});
