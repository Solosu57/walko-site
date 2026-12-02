/* 走走遊學 WALKO 共用互動：照片放大、複製詢問訊息 */
(function(){
  var LINE="https://page.line.me/445xbguf";
  /* ---- 照片放大 ---- */
  function bg(el){var m=(el.style.backgroundImage||"").match(/url\(["']?([^"')]+)["']?\)/g);if(!m)return null;var u=m[m.length-1].replace(/^url\(["']?|["']?\)$/g,"");return u}
  var lb,img,cap,list=[],idx=0;
  function build(){lb=document.createElement("div");lb.className="lb";lb.hidden=true;
    lb.innerHTML='<button class="lb-x" type="button" aria-label="關閉">×</button><button class="lb-p" type="button" aria-label="上一張">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-n" type="button" aria-label="下一張">›</button>';
    document.body.appendChild(lb);img=lb.querySelector("img");cap=lb.querySelector("figcaption");
    lb.addEventListener("click",function(e){if(e.target.closest(".lb-p"))go(-1);else if(e.target.closest(".lb-n"))go(1);else if(!e.target.closest("img"))close()});
    document.addEventListener("keydown",function(e){if(lb.hidden)return;if(e.key=="Escape")close();if(e.key=="ArrowLeft")go(-1);if(e.key=="ArrowRight")go(1)})}
  function show(){var it=list[idx];img.src=it.u;cap.textContent=it.c||"";lb.querySelector(".lb-p").hidden=lb.querySelector(".lb-n").hidden=list.length<2}
  function go(d){idx=(idx+d+list.length)%list.length;show()}
  function close(){lb.hidden=true;document.documentElement.classList.remove("lb-open")}
  document.addEventListener("click",function(e){
    var p=e.target.closest(".photo");if(!p||p.classList.contains("ph")||e.target.closest("a"))return;
    var u=bg(p);if(!u)return;if(!lb)build();
    var scope=p.closest("section")||document;list=[].slice.call(scope.querySelectorAll(".photo")).filter(function(x){return bg(x)&&!x.classList.contains("ph")}).map(function(x){var f=x.closest("figure");return{u:bg(x),c:f&&f.querySelector("figcaption")?f.querySelector("figcaption").textContent:"",el:x}});
    idx=Math.max(0,list.findIndex(function(x){return x.el==p}));show();lb.hidden=false;document.documentElement.classList.add("lb-open")});
  /* ---- 探索遊學下拉 ---- */
  document.addEventListener("click",function(e){var t=e.target.closest(".dd-t");document.querySelectorAll(".dd.open").forEach(function(d){if(!t||d!==t.parentNode){d.classList.remove("open");d.querySelector(".dd-t").setAttribute("aria-expanded","false")}});if(t){var d=t.parentNode;var o=d.classList.toggle("open");t.setAttribute("aria-expanded",o?"true":"false")}});
  /* ---- 數字跳動 ---- */
  function countUp(el){var to=+el.dataset.to,t0=null,d=1600;function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/d),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=v.toLocaleString("en-US")+(k>=1?"+":"");if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
  function initCount(){var els=document.querySelectorAll("[data-to]");if(!els.length)return;if(!("IntersectionObserver" in window)){els.forEach(function(e){e.textContent=(+e.dataset.to).toLocaleString("en-US")+"+"});return}
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){io.unobserve(x.target);countUp(x.target)}})},{threshold:.4});els.forEach(function(e){io.observe(e)})}
  if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",initCount);else initCount();
  /* ---- 複製詢問訊息 ---- */
  function msg(school,wk,city){return "你好，我想詢問菲律賓遊學的完整報價單🙌\n・想詢問的學校："+(school||"")+(city?"\n・想去的城市："+city:"")+"\n・想讀幾週："+(wk?wk+" 週":"")+"\n・預計出發時間：\n・想住的房型（單人／雙人／多人）：\n・想加強的部分（口說／雅思／多益／商用）：\n・其他想問的："}
  function box(school,wk,city){var d=document.createElement("div");d.className="askcopy";
    d.innerHTML='<div class="ac-h"><b>想問完整報價？複製這段，加 LINE 直接貼上</b><span>可以先在下面填好再複製</span></div><textarea class="ac-t" rows="8" aria-label="詢問訊息"></textarea><div class="ac-b"><button class="btn btn-sky ac-copy" type="button">複製訊息</button><a class="btn btn-line" href="'+LINE+'" target="_blank" rel="noopener">打開官方 LINE</a><span class="ac-ok" role="status"></span></div>';
    d.querySelector("textarea").value=msg(school,wk,city);return d}
  document.addEventListener("click",function(e){var b=e.target.closest(".ac-copy");if(!b)return;var t=b.closest(".askcopy").querySelector("textarea"),ok=b.closest(".askcopy").querySelector(".ac-ok");
    function done(){ok.textContent="已複製，到 LINE 貼上就好"}
    function fb(){t.focus();t.select();try{document.execCommand("copy");done()}catch(x){ok.textContent="請長按文字框，全選後複製"}}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t.value).then(done,fb)}else fb()});
  function init(){
    var school="";document.querySelectorAll(".cta-row a").forEach(function(a){var m=a.textContent.trim().match(/^用 (.+) 預約諮詢$/);if(m)school=m[1]});
    document.querySelectorAll(".feebar").forEach(function(f){if(f.nextElementSibling&&f.nextElementSibling.classList.contains("askcopy"))return;f.parentNode.insertBefore(box(school),f.nextSibling)});
    var r=document.getElementById("calcres");
    if(r&&!r.querySelector(".askcopy")){var b=box("",8);r.appendChild(b);
      var upd=function(){var t=document.getElementById("cr-t").textContent.match(/^(.+?)・(\d+) 週/);if(t&&!b.dataset.edited)b.querySelector("textarea").value=msg(t[1],t[2])};
      b.querySelector("textarea").addEventListener("input",function(){b.dataset.edited=1});
      new MutationObserver(upd).observe(document.getElementById("cr-t"),{childList:true,characterData:true,subtree:true});upd()}
    var cb=document.querySelector("[data-askcity]");if(cb&&!cb.querySelector(".askcopy"))cb.appendChild(box("","",cb.dataset.askcity));
  }
  if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
/* 首頁大圖：極光＋星星閃 */
(function(){
  function init(){
    if(document.documentElement.dataset.hero!=="g")return;
    var hero=document.querySelector(".hero.hero-photo");if(!hero||hero.querySelector(".hero-aur"))return;
    var au=document.createElement("div");au.className="hero-aur";au.innerHTML="<i></i><i></i><i></i>";
    var cv=document.createElement("canvas");cv.className="hero-stars";var ctx=cv.getContext("2d");
    hero.insertBefore(cv,hero.firstChild);hero.insertBefore(au,cv);
    var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,stars=[],w=0,h=0;
    function size(){var b=hero.getBoundingClientRect(),d=window.devicePixelRatio||1;w=b.width;h=b.height;cv.width=w*d;cv.height=h*d;cv.style.width=w+"px";cv.style.height=h+"px";ctx.setTransform(d,0,0,d,0,0);
      stars=[];var n=Math.round(110*w/1280)+40;for(var i=0;i<n;i++)stars.push({x:Math.random()*w,y:Math.random()*h*.55,r:Math.random()*1.3+.3,p:Math.random()*6.28,s:Math.random()*1.5+.5});if(still)draw(0)}
    function draw(t){ctx.clearRect(0,0,w,h);ctx.fillStyle="#fff";stars.forEach(function(s){ctx.globalAlpha=.35+.65*Math.abs(Math.sin(s.p+t/1000*s.s));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.28);ctx.fill()});ctx.globalAlpha=1}
    var on=true;if("IntersectionObserver" in window)new IntersectionObserver(function(e){on=e[0].isIntersecting}).observe(hero);
    function loop(t){if(on)draw(t);requestAnimationFrame(loop)}
    window.addEventListener("resize",size);size();if(!still)requestAnimationFrame(loop)}
  if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* 影片與地圖：正式網站才嵌入 YouTube／Google 地圖（預覽環境擋 iframe，就開新分頁） */
(function(){
  var top = true; try { top = window.top === window.self; } catch(e) { top = false; }
  if (!top) return;
  document.querySelectorAll('.mapbox[data-src]').forEach(function(m){
    var f = document.createElement('iframe'); f.src = m.getAttribute('data-src'); f.loading = 'lazy'; f.title = '學校地圖';
    f.referrerPolicy = 'no-referrer-when-downgrade'; m.appendChild(f);
  });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.vcard[data-yt]'); if (!a) return;
    var t = a.querySelector('.vthumb'); if (!t || t.querySelector('iframe')) return;
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-yt') + '?autoplay=1&rel=0';
    f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = 'YouTube 影片';
    t.innerHTML = ''; t.appendChild(f);
  });
})();
