// Kino-Bereich auf Startseite D (21.12.): läuft in /tell-verlag-version-21-dezember/kino-welten.html (eingebettet).
// Jede Welt ist ein Film: erst Buch und Text, dann läuft die Welt von Startseite A von selbst ab, ohne Scrollen.
// Pfeile, Kapitel und Pause unten; die Seite drumherum sagt per Nachricht, ob der Bereich zu sehen ist.
(function(){
  var filme=[].slice.call(document.querySelectorAll("[data-film]"));
  if(!filme.length) return;
  var knoepfe=[].slice.call(document.querySelectorAll(".kf-k"));
  // Auf einer Buchseite läuft nur der Film zu diesem Buch (kino-welten.html?film=w2)
  var nur=new URLSearchParams(location.search).get("film");
  var idx=filme.findIndex(function(f){return f.dataset.film===nur});
  if(nur&&idx>=0){
    filme.forEach(function(f,j){if(j!==idx)f.remove()});
    knoepfe.forEach(function(b,j){if(j!==idx)b.parentNode.style.display="none"});
    filme=[filme[idx]];knoepfe=[knoepfe[idx]];
    document.body.classList.add("kf-einzeln");
  }
  var pauseK=document.querySelector(".kf-pause");
  var INTRO=4200, BLENDE=900;
  var n=-1, t0=0, pausiert=false, gesehen=true, raf=0, standZeit=0;
  var ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches;

  function dauer(f){return (+f.dataset.dauer||18)*1000}
  function welt(f){return document.getElementById(f.dataset.film)}
  function anstoss(){window.dispatchEvent(new Event("scroll"))}

  function zeige(i){
    var alt=filme[n];
    n=(i+filme.length)%filme.length;
    var f=filme[n], w=welt(f);
    filme.forEach(function(x,j){
      x.classList.toggle("an",j===n);
      x.querySelectorAll("a").forEach(function(a){a.tabIndex=j===n?0:-1});
      var ww=welt(x); if(ww&&j!==n){ww.classList.remove("film-an","film-welt")}
    });
    if(w){w._t=0;w.classList.add("film-an");w.classList.remove("film-welt")}
    knoepfe.forEach(function(b,j){b.classList.toggle("an",j===n);b.classList.toggle("fertig",j<n);b.style.setProperty("--kp",j<n?1:0)});
    t0=performance.now(); standZeit=0;
    anstoss();
  }
  function schritt(t){
    raf=requestAnimationFrame(schritt);
    if(n<0) return;
    if(pausiert||!gesehen){t0+=t-(standZeit||t);standZeit=t;return}
    standZeit=t;
    var f=filme[n], w=welt(f), el=t-t0, d=dauer(f);
    if(el>INTRO&&!f.classList.contains("weg")) {f.classList.add("weg");if(w)w.classList.add("film-welt")}
    var p=Math.max(0,Math.min(1,(el-INTRO)/d));
    if(w){w._t=ruhig?Math.min(1,p*1.5):p; w.style.setProperty("--k",p.toFixed(3)); anstoss()}
    if(w&&w.classList.contains("kn-nl"))akte(w,p);
    knoepfe[n].style.setProperty("--kp",Math.min(1,el/(INTRO+d)).toFixed(3));
    if(el>INTRO+d+1200){f.classList.remove("weg");zeige(n+1)}
  }
  // Nachleben: Akte nach Zeit ein- und ausblenden (data-v="von,bis"), Dinge nacheinander (data-d="ab")
  function akte(w,k){
    w.querySelectorAll("[data-v]").forEach(function(el){
      var v=el.dataset.v.split(","),a=+v[0],b=v[1]?+v[1]:2,F=.025;
      var o=Math.max(0,Math.min(1,a===0?1:(k-a)/F,(b-k)/F));
      el.style.setProperty("--o",o.toFixed(3));el.style.setProperty("--lk",Math.max(0,Math.min(1,(k-a)/(Math.min(b,1)-a))).toFixed(3));
      el.classList.toggle("an",o>.5);
    });
    w.querySelectorAll("[data-d]").forEach(function(el){el.style.setProperty("--d",Math.max(0,Math.min(1,(k-el.dataset.d)/.03)).toFixed(3))});
  }
  function neu(i){filme.forEach(function(x){x.classList.remove("weg")});zeige(i)}
  document.querySelector(".kf-vor").addEventListener("click",function(){neu(n+1)});
  document.querySelector(".kf-zurueck").addEventListener("click",function(){neu(n-1)});
  knoepfe.forEach(function(b,j){b.addEventListener("click",function(){neu(j)})});
  function setPause(p){pausiert=p;document.body.classList.toggle("kf-halt",p);pauseK.setAttribute("aria-pressed",p?"true":"false")}
  pauseK.addEventListener("click",function(){setPause(!pausiert)});
  addEventListener("keydown",function(e){
    if(e.key==="ArrowRight")neu(n+1); else if(e.key==="ArrowLeft")neu(n-1); else if(e.key===" "){e.preventDefault();setPause(!pausiert)}
  });
  // Antippen der Leinwand (nicht auf Knöpfe oder Links): nächster Film
  document.addEventListener("click",function(e){if(!e.target.closest("a,button"))neu(n+1)});
  // Scrollen mit Maus oder Finger über dem Film bewegt die Startseite weiter (der Film selbst scrollt nicht)
  var oben=null; try{oben=window.parent!==window?window.parent:null}catch(e){}
  addEventListener("wheel",function(e){if(oben){e.preventDefault();oben.scrollBy({top:e.deltaMode===1?e.deltaY*16:e.deltaY,behavior:"instant"})}},{passive:false});
  // Wischen: seitlich = nächster oder vorheriger Film, hoch und runter = Seite scrollen
  var x0=null,y0=null,yl=null,senk=false;
  addEventListener("touchstart",function(e){x0=e.touches[0].clientX;y0=yl=e.touches[0].clientY;senk=false},{passive:true});
  addEventListener("touchmove",function(e){if(x0===null)return;var t=e.touches[0];
    if(!senk&&Math.abs(t.clientY-y0)>10&&Math.abs(t.clientY-y0)>Math.abs(t.clientX-x0))senk=true;
    if(senk&&oben){e.preventDefault();oben.scrollBy({top:yl-t.clientY,behavior:"instant"})}yl=t.clientY},{passive:false});
  addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(!senk&&Math.abs(dx)>50)neu(n+(dx<0?1:-1));x0=null});
  // Die Startseite meldet, ob der Kino-Bereich gerade zu sehen ist
  addEventListener("message",function(e){if(e.data&&e.data.kino){gesehen=e.data.kino==="sichtbar"}});
  document.addEventListener("visibilitychange",function(){gesehen=!document.hidden});
  // Bühne mit Cover: Maßstab
  function mass(){document.querySelectorAll(".kf-bild").forEach(function(b){b.style.setProperty("--s",(b.offsetWidth/1344).toFixed(5))})}
  addEventListener("resize",mass); mass();
  setTimeout(function(){zeige(0);raf=requestAnimationFrame(schritt)},300);
})();
