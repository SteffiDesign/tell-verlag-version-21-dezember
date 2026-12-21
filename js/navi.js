/* TELL Verlag: Menü (Welten-Aufklapper, Handy-Menü) und sanftes Erscheinen. Kein Framework. */
(function(){
  var kopf=document.querySelector(".tn-kopf"); if(!kopf) return;
  var html=document.documentElement;

  /* Aufklapper am Desktop: öffnet bei Maus und Klick, schließt bei Escape oder Klick daneben */
  [].slice.call(kopf.querySelectorAll(".tn-menue .hat-drop")).forEach(function(li){
    var knopf=li.querySelector(".tn-auf"),zu,seit=0;
    function auf(){clearTimeout(zu);li.classList.add("offen");knopf.setAttribute("aria-expanded","true")}
    function schliess(){li.classList.remove("offen");knopf.setAttribute("aria-expanded","false")}
    li.addEventListener("mouseenter",function(){if(!li.classList.contains("offen"))seit=Date.now();auf()});
    li.addEventListener("mouseleave",function(){zu=setTimeout(schliess,160)});
    knopf.addEventListener("click",function(e){e.preventDefault();(li.classList.contains("offen")&&Date.now()-seit>400)?schliess():auf()});
    li.addEventListener("focusout",function(e){if(!li.contains(e.relatedTarget))schliess()});
    document.addEventListener("click",function(e){if(!li.contains(e.target))schliess()});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"){schliess()}});
    addEventListener("scroll",function(){if(li.classList.contains("offen")&&!li.matches(":hover"))schliess()},{passive:true});
  });

  /* Handy-Menü */
  var burger=kopf.querySelector(".tn-burger"),panel=document.getElementById("tn-panel");
  function menue(an){
    kopf.classList.toggle("tn-offen",an);html.classList.toggle("tn-zu",an);
    burger.setAttribute("aria-expanded",an?"true":"false");burger.setAttribute("aria-label",an?"Menü schließen":"Menü öffnen");
  }
  if(burger&&panel){
    burger.addEventListener("click",function(){menue(!kopf.classList.contains("tn-offen"))});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")menue(false)});
    panel.addEventListener("click",function(e){if(e.target.closest("a"))menue(false)});
    [].slice.call(panel.querySelectorAll(".hat-drop")).forEach(function(li){
      var k=li.querySelector(".tn-auf");
      k.addEventListener("click",function(){var an=!li.classList.contains("offen");li.classList.toggle("offen",an);k.setAttribute("aria-expanded",an?"true":"false")});
    });
    matchMedia("(min-width:1081px)").addEventListener("change",function(m){if(m.matches)menue(false)});
  }

  /* Sanftes Erscheinen der Abschnitte */
  var z=[].slice.call(document.querySelectorAll(".tn-seite .zeig"));
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add("an");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
    z.forEach(function(el){io.observe(el)});
    /* Auch Abschnitte zeigen, die beim Springen (Anker, schnelles Scrollen) übersprungen wurden */
    var nach=function(){var h=innerHeight;z=z.filter(function(el){if(el.classList.contains("an"))return false;if(el.getBoundingClientRect().top<h){el.classList.add("an");io.unobserve(el);return false}return true});if(!z.length)removeEventListener("scroll",nach)};
    addEventListener("scroll",nach,{passive:true});addEventListener("load",nach);
  }else z.forEach(function(el){el.classList.add("an")});
})();

/* Zähler bis zum Erscheinen (data-bis) und TELL me more springt auf der Seite zum Newsletter, wenn es ihn gibt (20.12.) */
(function(){
  document.querySelectorAll("[data-bis]").forEach(function(el){
    var bis=new Date(el.dataset.bis+"T00:00:00");
    function z(n){return n<10?"0"+n:""+n}
    function tick(){
      var r=Math.floor((bis-new Date())/1000);if(r<=0){el.hidden=true;return}
      var f={d:Math.floor(r/86400),h:z(Math.floor(r%86400/3600)),m:z(Math.floor(r%3600/60)),s:z(r%60)};
      el.querySelectorAll("[data-t]").forEach(function(b){b.textContent=f[b.dataset.t]});el.hidden=false;
    }
    tick();setInterval(tick,1000);
  });
  var nl=document.getElementById("newsletter");
  if(nl)document.querySelectorAll(".tn-tmm").forEach(function(a){a.addEventListener("click",function(ev){ev.preventDefault();nl.scrollIntoView({behavior:"smooth",block:"start"});var i=nl.querySelector("input");if(i)setTimeout(function(){i.focus({preventScroll:true})},700)})});
})();

// Bühnenbild: Maßstab für das perspektivisch aufgelegte Cover (Bild ist 1344 px breit)
(function(){
  var b = document.querySelectorAll(".bk-bild");
  if (!b.length) return;
  function setze(el){ el.style.setProperty("--s", (el.offsetWidth / 1344).toFixed(5)); }
  if ("ResizeObserver" in window) { var ro = new ResizeObserver(function(es){ es.forEach(function(x){ setze(x.target); }); }); b.forEach(function(el){ ro.observe(el); }); }
  else { b.forEach(setze); window.addEventListener("resize", function(){ b.forEach(setze); }); }
})();

