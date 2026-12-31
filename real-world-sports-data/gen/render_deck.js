// 用法：node gen/render_deck.js w02 /tmp/slides  把簡報原始檔輸出成 s-01.jpg…，再自行合併成 deck.pdf
const {chromium}=require('playwright');const fs=require('fs');const W=process.argv[2];
const path=require("path");const P=path.join(__dirname,"../course-materials/簡報原始檔",W,"project"),O=path.join(process.argv[3]||"/tmp/slides",W);fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O,{recursive:true});
const deck=JSON.parse(fs.readFileSync(P+'/deck.json'));const css=fs.readFileSync(P+'/deck.css','utf8');const fonts=Object.values(deck.faces).map(f=>`<link rel="stylesheet" href="${f.href}">`).join('');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:2/3});const over=[];const q=deck.order.map((id,i)=>[id,i+1]);
const work=async()=>{const pg=await ctx.newPage();while(q.length){const [id,i]=q.shift();const sec=fs.readFileSync(`${P}/slides/${id}.html`,'utf8');
await pg.setContent(`<!doctype html><meta charset="utf-8">${fonts}<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden}section{position:relative;width:1920px;height:1080px;overflow:hidden}aside{display:none}table{border-collapse:collapse}th,td{text-align:left;padding:14px 20px;border-bottom:2px solid #C9C2B2;vertical-align:top}${css}</style>${sec}`,{waitUntil:'networkidle'});await pg.evaluate(()=>document.fonts.ready);
const o=await pg.evaluate(()=>{const s=document.querySelector('section'),f=s.querySelector('.foot'),ft=f?f.getBoundingClientRect().top:1080;let m=0;for(const e of s.children)if(e!==f&&e.tagName!=='ASIDE')m=Math.max(m,e.getBoundingClientRect().bottom);return[Math.round(m),Math.round(ft)]});if(o[0]>o[1]-10)over.push(id+' '+o);
await pg.screenshot({path:`${O}/s-${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:88});}};
await Promise.all([1,2,3,4].map(work));console.log('rendered',deck.order.length,'overflow:',over);await b.close();})();
