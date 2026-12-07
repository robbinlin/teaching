/* 投影片頁上方：講解影片（左）＋本張重點（右）。
   影片 ID 在網站根目錄 lecture-videos.js；各章換頁時間在 slides/times.js（window.SLIDE_TIMES = {"張號": 秒}）。
   有時間表時：影片播到哪一張，右側重點就換到哪一張；在下方點縮圖或翻頁，影片跳到講那一張的地方。
   YouTube 控制程式載入失敗時，影片仍可播放，只是不同步。沒有影片 ID 的章節不顯示，重點留在投影片旁。 */
(function(){
  function init(){
    var box=document.getElementById('lecVid');if(!box)return;
    var ch=box.getAttribute('data-ch'),v=(window.LECTURE_VIDEOS||{})[ch];if(!v)return;
    var id=typeof v==='string'?v:v.id,min=typeof v==='object'?v.minutes:null;
    if(!/^[A-Za-z0-9_-]{11}$/.test(id||''))return;
    var T=window.SLIDE_TIMES||{},keys=Object.keys(T).map(Number).filter(function(k){return isFinite(T[k]);})
      .sort(function(a,b){return T[a]-T[b];}),sync=keys.length>0;
    var http=/^https?:/.test(location.protocol);
    box.innerHTML='<div class="lecvid-head"><h3>完整講解影片</h3><p>逐頁講解本章投影片'+(min?'，約 '+min+' 分鐘':'')+'。'+
      (sync?'右側重點會跟著影片換頁；點下方的投影片縮圖，影片會跳到講那一張的地方。':'')+
      '<a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">在 YouTube 開啟</a></p></div>'+
      '<div class="lecvid-grid"><div class="lecvid-frame"><iframe id="lecPlayer" src="https://www.youtube-nocookie.com/embed/'+id+
      '?rel=0&playsinline=1&enablejsapi=1'+(http?'&origin='+encodeURIComponent(location.origin):'')+'" title="第 '+ch+' 章完整講解影片" '+
      'allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" '+
      'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="lecvid-side" id="lecSide"></div></div>';
    box.hidden=false;
    var notes=document.getElementById('slideNotes'),grid=box.querySelector('.lecvid-grid');
    if(notes&&!notes.hidden){document.getElementById('lecSide').appendChild(notes);
      var sp=document.querySelector('.slide-split');if(sp)sp.classList.add('no-notes');}
    else grid.classList.add('no-side');
    if(!sync)return;

    var player=null,ready=false,shown=null,navAt=0;
    function show(n){if(n!=null&&n!==shown){shown=n;if(window.SlideNotes)window.SlideNotes.show(n);}}
    function slideAt(t){var cur=keys[0];for(var i=0;i<keys.length;i++){if(T[keys[i]]<=t+0.3)cur=keys[i];else break;}return cur;}
    // 下方投影片：使用者自己翻頁或點縮圖時，影片跳到那一張
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#slideStrip button,#slidePrev,#slideNext'))navAt=Date.now();},true);
    document.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight')navAt=Date.now();},true);
    var img=document.getElementById('slideImg');
    if(img)new MutationObserver(function(){
      if(Date.now()-navAt>1500)return;
      var m=/s-(\d+)\.jpg/.exec(img.getAttribute('src')||''),n=m?parseInt(m[1],10):null;
      if(n==null||T[n]==null)return;shown=n;
      if(!ready)return;
      var st=player.getPlayerState();
      if(st===1||st===2||st===3)player.seekTo(T[n],true);
      else player.cueVideoById({videoId:id,startSeconds:T[n]});
    }).observe(img,{attributes:true,attributeFilter:['src']});
    // 影片播放中：每半秒看一次播到哪一張
    setInterval(function(){
      if(!ready)return;var st=player.getPlayerState();
      if(st===1||st===3)show(slideAt(player.getCurrentTime()));
    },500);
    function attach(){
      player=new YT.Player('lecPlayer',{events:{onReady:function(){ready=true;},
        onStateChange:function(e){if(e.data===1||e.data===2)show(slideAt(player.getCurrentTime()));}}});
    }
    if(window.YT&&window.YT.Player)attach();
    else{var prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(prev)prev();attach();};
      var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;document.head.appendChild(s);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
