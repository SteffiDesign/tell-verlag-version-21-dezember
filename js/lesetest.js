/* TELL Lesetest: sechs Fragen, sechs Lesetypen, Ergebnis mit Buchtipps und einem Bild zum Teilen (1080 × 1350, Instagram).
   Daten: lesetest-daten.js (Nora). Ein Ergebnis lässt sich verlinken: /tell-verlag-version-21-dezember/lesetest.html#voyeur */
(function(){
  var T=window.LESETYPEN,F=window.LESEFRAGEN,app=document.getElementById("lt");
  if(!T||!F||!app) return;
  var TYPEN=Object.keys(T);
  var BUCH={ /* TELL-Titel: Cover und Buchseite */
    "Nachleben":{c:"/tell-verlag-version-21-dezember/bilder/cover-nachleben.jpg",u:"/tell-verlag-version-21-dezember/buch/nachleben.html"},
    "Durst":{c:"/tell-verlag-version-21-dezember/bilder/cover-durst.jpg",u:"/tell-verlag-version-21-dezember/buch/durst.html"},
    "Das Followship-Prinzip":{c:"/tell-verlag-version-21-dezember/bilder/cover-followship.jpg",u:"/tell-verlag-version-21-dezember/buch/das-followship-prinzip.html"},
    "Pommes zum Frühstück":{c:"/tell-verlag-version-21-dezember/bilder/cover-pommes.jpg",u:"/tell-verlag-version-21-dezember/buch/pommes-zum-fruehstueck.html"},
    "Cottoncandycountry":{c:"",u:"/tell-verlag-version-21-dezember/buch/cottoncandycountry.html"},
    "Kleine Fluten":{c:"",u:"/tell-verlag-version-21-dezember/buch/kleine-fluten.html"}
  };
  /* Bild je Typ: das Lesezeichen aus Frage 2 */
  var Z2=F[1].a.map(function(x){return x[0]});
  function symbol(typ){return "/tell-verlag-version-21-dezember/bilder/lesetest/f2-"+(Z2.indexOf(typ)+1)+".webp"}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  var punkte,antworten,nr;
  /* Test verlassen: dorthin zurück, wo man herkam, sonst zur Startseite */
  function weg(){
    var von="";try{von=new URL(document.referrer).origin}catch(e){}
    if(von===location.origin&&history.length>1){history.back();return}
    try{window.top.location.href="/tell-verlag-version-21-dezember/"}catch(e){location.href="/tell-verlag-version-21-dezember/"}
  }
  function neu(){punkte={};TYPEN.forEach(function(k){punkte[k]=0});antworten=[];nr=0}

  function start(){
    neu();
    app.innerHTML='<div class="lt-start zeig an">'+
      '<button type="button" class="lt-zurueck lt-zurueck-oben" id="lt-weg0">← Zurück</button>'+
      '<p class="eyebrow">Lesetest<b> · </b>6 Fragen<b> · </b>2 Minuten</p>'+
      '<h1>Was verrät Dein Bücherregal über Dich<span class="d">?</span></h1>'+
      '<p class="lead">Sechs Lesetypen, ein bisschen Wahrheit und viel Augenzwinkern. Am Ende weißt Du, welcher Typ Du bist, welche zwei Bücher zu Dir passen, und bekommst Dein Ergebnis als Bild für Instagram.</p>'+
      '<div class="lt-typen">'+TYPEN.map(function(k){return '<span><img src="'+symbol(k)+'" alt="" loading="lazy">'+esc(T[k].name)+'</span>'}).join("")+'</div>'+
      '<button class="btn" type="button" id="lt-los">Test starten →</button>'+
      '<p class="lt-tipp">Tipp: Du kannst den Test auch für jemand anderen machen, zum Beispiel, wenn Du ein Buch verschenken willst.</p></div>';
    document.getElementById("lt-los").addEventListener("click",function(){frage(true)});
    document.getElementById("lt-weg0").addEventListener("click",weg);
  }

  function frage(fokus){
    var q=F[nr];
    app.innerHTML='<div class="lt-frage">'+
      '<div class="lt-kopf"><span class="lt-zahl">Frage '+(nr+1)+' von '+F.length+'</span>'+
      '<span class="lt-wege"><button type="button" class="lt-zurueck" id="lt-zurueck">← Zurück</button>'+
      '<button type="button" class="lt-zurueck lt-weg" id="lt-weg">Test verlassen ✕</button></span></div>'+
      '<div class="lt-balken" aria-hidden="true"><span style="width:'+(nr/F.length*100)+'%"></span></div>'+
      '<h2 id="lt-q" tabindex="-1">'+esc(q.f)+'</h2>'+
      '<div class="lt-antworten lt-regal" role="group" aria-labelledby="lt-q">'+q.a.map(function(a,i){
        return '<button type="button" class="lt-a regal-platz" data-typ="'+a[0]+'" style="--i:'+i+'"><span class="ding"><img src="/tell-verlag-version-21-dezember/bilder/lesetest/f'+(nr+1)+'-'+(i+1)+'.webp" alt="" width="360" height="360"></span><span class="brett" aria-hidden="true"></span><span class="schild">'+esc(a[1])+'</span></button>'}).join("")+'</div></div>';
    [].slice.call(app.querySelectorAll(".lt-a")).forEach(function(b){b.addEventListener("click",function(){
      b.classList.add("gewaehlt");
      punkte[b.dataset.typ]++;antworten.push(b.dataset.typ);
      setTimeout(function(){nr++;if(nr<F.length)frage(true);else ergebnis(auswerten())},260);
    })});
    var z=document.getElementById("lt-zurueck");
    z.addEventListener("click",function(){if(nr===0){start();app.scrollIntoView({behavior:"smooth",block:"start"});return}var t=antworten.pop();if(t)punkte[t]--;nr--;frage(true)});
    document.getElementById("lt-weg").addEventListener("click",weg);
    if(fokus){var h=document.getElementById("lt-q");h.focus({preventScroll:true});app.scrollIntoView({behavior:"smooth",block:"start"})}
  }

  /* Gleichstand: die letzte Antwort entscheidet */
  function auswerten(){
    var best=null;TYPEN.forEach(function(k){if(best===null||punkte[k]>punkte[best])best=k});
    var max=punkte[best],gleich=TYPEN.filter(function(k){return punkte[k]===max});
    if(gleich.length>1){for(var i=antworten.length-1;i>=0;i--){if(gleich.indexOf(antworten[i])>=0)return antworten[i]}}
    return best;
  }

  function buchkarte(b){
    var info=BUCH[b.t],cover;
    if(info&&info.c) cover='<img src="'+info.c+'" alt="Cover: '+esc(b.t)+'" loading="lazy">';
    else if(info) cover='<span class="lt-tuch">Wird bald<br>gelüftet.</span>';
    else cover='<span class="lt-klassik">'+esc(b.t)+'<small>'+esc(b.a)+'</small></span>';
    var inner='<span class="lt-cover">'+cover+'</span><span class="lt-btext"><span class="eyebrow">'+(info?'TELL-Buch':'Klassiker')+'</span><b>'+esc(b.t)+'</b><span class="lt-autor">'+esc(b.a)+'</span><span class="lt-bz">'+esc(b.z)+'</span>'+(info?'<span class="lt-mehr">Zum Buch →</span>':'')+'</span>';
    return info?'<a class="lt-buch" href="'+info.u+'">'+inner+'</a>':'<div class="lt-buch">'+inner+'</div>';
  }

  function ergebnis(typ,geteilt){
    var t=T[typ];
    try{history.replaceState(null,"","#"+typ)}catch(e){}
    var summe=antworten.length,reihe=TYPEN.slice().sort(function(a,b){return a===typ?-1:b===typ?1:punkte[b]-punkte[a]});
    var balken=summe?'<div class="lt-zahlen"><p class="eyebrow">Dein Lesetyp in Zahlen</p>'+reihe.map(function(k){var pz=Math.round(punkte[k]*100/summe);
      return '<div class="lt-z'+(k===typ?' eigen':'')+'"><span class="n">'+pz+' %</span><span class="t">'+esc(T[k].name)+'</span><span class="b"><i style="width:'+pz+'%"></i></span></div>'}).join("")+'</div>':'';
    app.innerHTML='<div class="lt-ergebnis">'+
      '<div class="lt-ekopf"><div><p class="eyebrow">'+(geteilt?'Diese Lesepersönlichkeit wurde geteilt':'Deine Lesepersönlichkeit')+'</p>'+
      '<h1>'+esc(t.name)+'<span class="d">.</span></h1><p class="lt-kurz">… '+esc(t.kurz)+'.</p><p class="lt-text">'+esc(t.text)+'</p></div>'+
      '<img class="lt-sym" src="'+symbol(typ)+'" alt="" width="360" height="360"></div>'+
      balken+
      '<p class="eyebrow" style="margin-top:56px">Diese zwei Bücher passen zu Dir</p><div class="lt-buecher">'+t.buecher.map(buchkarte).join("")+'</div>'+
      '<div class="lt-teilen"><div><p class="eyebrow">Für Deine Story</p><h2>Dein Ergebnis zum Teilen<span class="d">.</span></h2>'+
      '<p>Speicher das Bild und teil es auf Instagram. Markier uns gern, wir sind gespannt, wer bei Dir im Regal wohnt.</p>'+
      '<div class="knoepfe"><button class="btn" type="button" id="lt-teilen">Bild teilen</button><a class="btn ghost" id="lt-laden" download="tell-lesetest-'+typ+'.png" href="#">Bild speichern</a></div>'+
      '<button type="button" class="lt-neu" id="lt-neu">'+(geteilt?'Selbst den Test machen →':'Test noch einmal machen')+'</button></div>'+
      '<div class="lt-karte"><canvas id="lt-bild" width="1080" height="1350" aria-label="Ergebnisbild: '+esc(t.name)+'" role="img"></canvas></div></div>'+
      '</div>';
    app.scrollIntoView({behavior:"smooth",block:"start"});
    document.getElementById("lt-neu").addEventListener("click",function(){try{history.replaceState(null,"",location.pathname)}catch(e){}start();frage(true)});
    karte(typ).then(function(c){
      var ziel=document.getElementById("lt-bild");if(!ziel)return;ziel.getContext("2d").drawImage(c,0,0);
      c.toBlob(function(blob){
        var url=URL.createObjectURL(blob),dl=document.getElementById("lt-laden");dl.href=url;
        var datei=new File([blob],"tell-lesetest-"+typ+".png",{type:"image/png"}),knopf=document.getElementById("lt-teilen");
        var kann=navigator.canShare&&navigator.canShare({files:[datei]});
        if(!kann){knopf.textContent="Link kopieren"}
        knopf.addEventListener("click",function(){
          var link=location.origin+"/tell-verlag-version-21-dezember/lesetest.html#"+typ,text="Ich bin "+t.name+". Und Du? "+link;
          if(kann){navigator.share({files:[datei],text:text}).catch(function(){})}
          else if(navigator.clipboard){navigator.clipboard.writeText(text).then(function(){knopf.textContent="Link kopiert ✓"})}
        });
      },"image/png");
    });
  }

  /* Ergebnisbild in TELL-Gestaltung: Aubergine, Rot, Archivo */
  function lade(src){return new Promise(function(ok){var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=src})}
  function karte(typ){
    var t=T[typ],W=1080,H=1350,m=96;
    return Promise.all([lade(symbol(typ)),lade("/tell-verlag-version-21-dezember/bilder/tell-logo.png"),document.fonts?document.fonts.load("800 100px Archivo"):0]).then(function(r){
      var sym=r[0],logo=r[1],c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
      g.fillStyle="#1D1320";g.fillRect(0,0,W,H);
      var rg=g.createRadialGradient(W*.78,H*.7,20,W*.78,H*.7,W*.75);rg.addColorStop(0,"rgba(211,58,31,.30)");rg.addColorStop(1,"rgba(211,58,31,0)");g.fillStyle=rg;g.fillRect(0,0,W,H);
      var lg=g.createLinearGradient(0,0,0,H*.5);lg.addColorStop(0,"rgba(58,42,60,.55)");lg.addColorStop(1,"rgba(58,42,60,0)");g.fillStyle=lg;g.fillRect(0,0,W,H*.5);
      g.fillStyle="#D33A1F";g.fillRect(0,0,W,10);
      if(logo){var lh=74,lw=logo.width/logo.height*lh;g.drawImage(logo,m,96,lw,lh)}
      g.textBaseline="alphabetic";
      g.fillStyle="#A0929D";g.font="700 30px Archivo";
      (function(){var s="MEINE LESEPERSÖNLICHKEIT",x=m;for(var i=0;i<s.length;i++){g.fillText(s[i],x,330);x+=g.measureText(s[i]).width+5}})();
      function umbruch(text,font,zeile,maxw,farbe,y){g.font=font;g.fillStyle=farbe;var w=text.split(" "),z="";w.forEach(function(o){var s=z?z+" "+o:o;if(g.measureText(s).width>maxw&&z){g.fillText(z,m,y);y+=zeile;z=o}else z=s});if(z){g.fillText(z,m,y);y+=zeile}return y}
      var fs=118;g.font="800 "+fs+"px Archivo";while(fs>60&&Math.max.apply(null,t.name.split(" ").map(function(w){return g.measureText(w).width}))>W-2*m){fs-=4;g.font="800 "+fs+"px Archivo"}
      var y=umbruch(t.name,"800 "+fs+"px Archivo",fs*.98,W-2*m,"#F1EFEB",460);
      g.fillStyle="#D33A1F";g.fillRect(m,y-40,90,8);
      y=umbruch("… "+t.kurz+".","500 50px Archivo",64,W-2*m-330,"#E8DDE3",y+50);
      if(sym){g.save();g.translate(W-m-150,Math.max(H-300,y+170));g.rotate(-.12);g.shadowColor="rgba(5,2,8,.6)";g.shadowBlur=50;g.shadowOffsetY=24;g.drawImage(sym,-170,-170,340,340);g.restore()}
      g.fillStyle="#A0929D";g.font="600 36px Archivo";g.fillText("Und Du?",m,H-200);
      g.fillStyle="#F1EFEB";g.font="800 46px Archivo";g.fillText("tell-verlag.de/lesetest",m,H-138);
      g.fillStyle="rgba(241,239,235,.45)";g.font="600 26px Archivo";g.fillText("Manche Bücher liest man. Unsere erlebt man.",m,H-86);
      return c;
    });
  }

  var hash=location.hash.replace("#","");
  var st=/^start-([1-6])$/.exec(hash);
  if(T[hash]){neu();ergebnis(hash,true)}
  else if(st){ /* von der Startseite: erste Frage schon beantwortet, weiter mit Frage 2 */
    neu();var typ=F[0].a[+st[1]-1][0];punkte[typ]++;antworten.push(typ);nr=1;
    try{history.replaceState(null,"",location.pathname)}catch(e){}
    frage(false);
  }else start();
})();
