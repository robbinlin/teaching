/* 投影片旁的「本張重點」。資料在各章 slides/notes.js（window.SLIDE_NOTES = {"張號": {t, p:[...]}}），
   跟著 #slideImg 的 src 換頁，所以不需要改動各章的翻頁程式。沒有資料時整塊隱藏、投影片恢復原寬。 */
(function(){
  var img=document.getElementById('slideImg'),box=document.getElementById('slideNotes');
  if(!img||!box)return;
  var N=window.SLIDE_NOTES||{};
  if(!Object.keys(N).length){box.hidden=true;box.parentNode.classList.add('no-notes');return;}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var last=null;
  function render(force){
    var m=/s-(\d+)\.jpg/.exec(img.getAttribute('src')||''),n=force!=null?String(force):(m?String(parseInt(m[1],10)):null);
    if(n===last)return;last=n;var d=N[n];
    box.innerHTML=d?('<span class="label">第 '+n+' 張重點</span><h3>'+esc(d.t)+'</h3><ul>'+
      d.p.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'):'<p class="sn-empty">這一張沒有重點說明。</p>';
  }
  new MutationObserver(function(){render();}).observe(img,{attributes:true,attributeFilter:['src']});
  window.SlideNotes={show:function(n){render(n);}};   // 講解影片播放時由 lecvid.js 呼叫
  render();
})();
