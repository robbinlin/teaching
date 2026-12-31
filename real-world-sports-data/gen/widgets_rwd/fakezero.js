/* ---------- W03: fakezero 假零與極端值怎麼處理 → 籃球場平均面積 ---------- */
W.fakezero=(w)=>{
  // 全國運動場館資訊 2026-01-22 版，場館分類為「籃球場」：[0 的處理, 超過 20,000 的處理, 列數, 平均, 中位數]
  const G=[['keep','keep',3747,5084.5,1225.7],['keep','drop',3674,2220.7,1200.0],['na','keep',3725,5114.5,1238.0],['na','drop',3652,2234.1,1202.5]];
  let z='keep',u='keep';
  w.innerHTML=`<div class="widget-title"><strong>籃球場平均多大？四種做法</strong><span class="note">全國運動場館資訊</span></div>
  <div style="display:grid;gap:8px"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><span style="min-width:10em;font-size:14px">面積是 0 的 22 列</span>${segHTML('fzz',[['keep','當成 0'],['na','轉成遺漏']],z)}</div>
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><span style="min-width:10em;font-size:14px">超過 20,000 ㎡ 的 73 列</span>${segHTML('fzu',[['keep','保留'],['drop','排除，另外查證']],u)}</div></div>
  ${SV('0 0 640 165','平均數與中位數')}<div id="fzS"></div><p class="readout" id="fzM"></p>
  <p class="note" style="margin:0">20,000 ㎡ 是示範用的界線，由分析者決定，要寫進規格書。</p>`;
  const svg=w.querySelector('svg');
  const draw=()=>{
    const g=G.find(r=>r[0]===z&&r[1]===u),L=90,R=600,x=v=>L+v/6000*(R-L);
    svg.innerHTML='';axisX(svg,x,0,6000,118,1000,v=>v.toLocaleString(),'平方公尺',L,R);
    [['平均',g[3],'var(--accent)',28],['中位數',g[4],'var(--amber)',72]].forEach(([n,v,c,y])=>{
      const t=el('text',{x:L-10,y:y+15,'text-anchor':'end'},svg);t.textContent=n;
      el('rect',{x:L,y,width:x(v)-L,height:22,fill:c},svg);
      const k=el('text',{x:x(v)+8,y:y+15,style:'font-weight:700'},svg);k.textContent=v.toLocaleString();});
    w.querySelector('#fzS').innerHTML=statsHTML([['列數',g[2].toLocaleString()],['平均',g[3].toLocaleString()+' ㎡','mean'],['中位數',g[4].toLocaleString()+' ㎡','med']]);
    w.querySelector('#fzM').textContent=u==='drop'?'只排除 73 列，平均就少了一半以上，中位數幾乎不動。平均數會被少數極端值拉走。':z==='na'?'把假零轉成遺漏，平均略升。更大的問題在另一端：幾筆大到不合理的面積還在裡面。':'22 列面積是 0，不是真的沒有面積，而是沒填。再看另一端：最大的一筆超過 317 公頃。';
  };
  segBind(w,'fzz',v=>{z=v;draw();});segBind(w,'fzu',v=>{u=v;draw();});draw();
};
