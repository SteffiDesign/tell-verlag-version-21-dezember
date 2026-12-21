/* TELL Verlag: echte 3D-Bücher für Bücherseite, Buchseiten und Autoren.
   Jedes Element mit data-buch3d bekommt seine eigene kleine Bühne (eigene Leinwand).
   So passt jedes Buch immer ganz in seinen Rahmen und wird nie abgeschnitten.
   data-cover="/tell-verlag-version-21-dezember/bilder/..."  Cover-Bild (fehlt es oder steht data-tuch, liegt das Buch unter dem roten Tuch)
   data-farbe="#..."         Farbe von Einband und Rücken
   data-titel / data-autor   Schrift auf dem Buchrücken
   data-ruhig                ohne Mauszug (z. B. auf der Buchseite groß)
   Ohne WebGL oder bei „Bewegung reduzieren“ bleibt das normale Bild im Element stehen. */
import * as THREE from "three";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

var W=2,H=3,T=0.13,C=0.03,OV=0.05;
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var rad=THREE.MathUtils.degToRad;
var elemente=[].slice.call(document.querySelectorAll("[data-buch3d]"));

if(elemente.length){
  var probe=document.createElement("canvas");
  if(probe.getContext("webgl2")||probe.getContext("webgl")){
    Promise.all(["700","800","900"].map(function(w){return document.fonts.load(w+" 24px Archivo")}))
      .catch(function(){})
      .then(function(){elemente.forEach(function(el,i){baue(el,i).catch(function(e){console.warn("3D-Buch nicht verfügbar, Bild bleibt.",e)})})});
  }
}

/* ---------- gemeinsame Texturen ---------- */
function canvasTex(c){var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
var _kante,_stoff;
function kantenTextur(){
  if(_kante) return _kante;
  var c=document.createElement("canvas");c.width=512;c.height=4;var x=c.getContext("2d");
  x.fillStyle="#EEE6D3";x.fillRect(0,0,512,4);
  for(var i=0;i<512;i+=2+Math.random()*3){x.fillStyle="rgba(120,100,70,"+(0.12+Math.random()*0.22)+")";x.fillRect(i,0,1,4)}
  return _kante=c;
}
function stoffCanvas(titel){
  _stoff=_stoff||{};var schl=titel||"";
  if(_stoff[schl]) return _stoff[schl];
  var TU=2048,TV=1100,c=document.createElement("canvas");c.width=TU;c.height=TV;var x=c.getContext("2d");
  x.fillStyle="#AE2915";x.fillRect(0,0,TU,TV);
  for(var j=0;j<26000;j++){x.fillStyle="rgba("+(Math.random()<.5?"0,0,0":"255,220,200")+","+(Math.random()*.05).toFixed(3)+")";x.fillRect(Math.random()*TU,Math.random()*TV,1+Math.random()*2,1)}
  var mx=TU*.75;x.textAlign="center";
  x.fillStyle="rgba(241,239,235,.62)";x.font="700 32px Archivo";x.fillText("W I R D   B A L D   G E L Ü F T E T",mx,TV*.30);
  var zeilen=(titel||"Titel folgt").split("\u00ad"),f=150;
  if(zeilen.length>1)zeilen=[zeilen[0]+"-",zeilen.slice(1).join("")];
  x.font="900 "+f+"px Archivo";
  while(f>60&&Math.max.apply(null,zeilen.map(function(z){return x.measureText(z).width}))>600){f-=4;x.font="900 "+f+"px Archivo"}
  x.fillStyle="#F6F1EA";
  zeilen.forEach(function(z,i){x.fillText(z,mx,TV*.42+i*f*1.06)});
  var unten=TV*.42+(zeilen.length-1)*f*1.06;
  x.fillStyle="rgba(241,239,235,.55)";x.fillRect(mx-30,unten+56,60,3);
  x.fillStyle="rgba(241,239,235,.7)";x.font="800 28px Archivo";x.fillText("TELL VERLAG · 2027",mx,unten+121);
  return _stoff[schl]=c;
}
function rueckenCanvas(farbe,hell,titel,autor){
  var c=document.createElement("canvas");c.width=128;c.height=1024;var x=c.getContext("2d");
  x.fillStyle=farbe;x.fillRect(0,0,128,1024);
  var g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,"rgba(0,0,0,.35)");g.addColorStop(.45,"rgba(255,255,255,.07)");g.addColorStop(1,"rgba(0,0,0,.3)");
  x.fillStyle=g;x.fillRect(0,0,128,1024);
  x.save();x.translate(64,500);x.rotate(-Math.PI/2);x.textAlign="center";x.textBaseline="middle";x.fillStyle=hell?"#1D1A1A":"#F1EFEB";
  var t=(titel||"").toUpperCase(),f=34;x.font="800 "+f+"px Archivo";
  var platz=autor?560:820;
  while(f>18&&x.measureText(t).width>platz){f-=2;x.font="800 "+f+"px Archivo"}
  x.fillText(t,autor?-140:0,2);
  if(autor){x.globalAlpha=.7;x.font="600 22px Archivo";x.fillText(autor.toUpperCase(),270,2)}
  x.restore();
  x.fillStyle=hell?"rgba(0,0,0,.55)":"rgba(241,239,235,.7)";x.font="900 20px Archivo";x.textAlign="center";x.fillText("TELL",64,985);
  return c;
}

/* ---------- Geometrie ---------- */
function rueckenGeo(){
  var M=18,pos=new Float32Array((M+1)*6),uv=new Float32Array((M+1)*4),idx=[],g=new THREE.BufferGeometry(),hh=H/2+OV;
  var ax=0,az=-C/2,bx=0,bz=2*T+C/2,L=0.5*(bz-az);
  for(var i=0;i<=M;i++){
    var t=i/M,m=1-t,x=3*m*m*t*(ax-L)+3*m*t*t*(bx-L),z=m*m*m*az+3*m*m*t*az+3*m*t*t*bz+t*t*t*bz;
    pos.set([x,-hh,z,x,hh,z],i*6);uv.set([t,0,t,1],i*4);
    if(i<M){var a=2*i;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
  }
  g.setIndex(idx);g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("uv",new THREE.BufferAttribute(uv,2));g.computeVertexNormals();
  return g;
}

/* Rotes Tuch, wie ein neues Auto vor der Enthüllung: eine durchgehende Stoffhaut ohne Kanten,
   über der Buchkante ein weicher Grat, zum Boden hin Falten, die sich aufstellen. Der Stoff atmet. */
function tuch(mat,nr,animiere){
  var A=(W+OV)/2+.07,B=T+C+.09,HH=H+2*OV+.08,KAP=.75,NU=150,NV=64;
  function rauschen(u,v){var w=1-v*.6;return Math.sin(u*6.283*5+nr*1.7+v*1.4)*.6*w+Math.sin(u*6.283*9+nr*.4)*.25*(1-v)+Math.sin(u*6.283*13+nr*.9-v*3.3)*.3+Math.sin(u*6.283*3+nr*2.3+v*1.2)*.4}
  var roh=[],len=[0],M=720;
  for(var j=0;j<=M;j++){var th=j/M*Math.PI*2,c=Math.cos(th),sn=Math.sin(th);roh.push([Math.sign(c)*Math.pow(Math.abs(c),.42),Math.sign(sn)*Math.pow(Math.abs(sn),.42)]);if(j)len.push(len[j-1]+Math.hypot((roh[j][0]-roh[j-1][0])*A,(roh[j][1]-roh[j-1][1])*B))}
  var L=len[M];
  function quer(u){var z=u*L,k=1;while(k<M&&len[k]<z)k++;var f=(z-len[k-1])/((len[k]-len[k-1])||1);return [roh[k-1][0]+(roh[k][0]-roh[k-1][0])*f,roh[k-1][1]+(roh[k][1]-roh[k-1][1])*f]}
  var ring=[],iu;for(iu=0;iu<=NU;iu++)ring.push(quer(iu/NU));
  var pos=[],uv=[],idx=[],basis=[];
  for(var iv=0;iv<=NV;iv++){
    var t=iv/NV,y,sx,sz,amp,ts=.8;
    if(t<=ts){var v=t/ts;y=-HH/2+v*(HH-KAP*B*1.2);var fl=Math.pow(1-v,2.2);sx=1+.24*fl;sz=1+2.2*fl;amp=.15*Math.pow(1-v,1.5)+.014}
    else{var ph=(t-ts)/(1-ts)*Math.PI/2;y=HH/2-KAP*B*1.2+KAP*B*1.2*Math.sin(ph);sz=Math.cos(ph);sx=1-.05*Math.sin(ph);amp=.012*Math.cos(ph)}
    for(iu=0;iu<=NU;iu++){
      var u=iu/NU,q=ring[iu],px=q[0]*A*sx,pz=q[1]*B*sz;
      var nl=Math.hypot(q[0]/A,q[1]/B)||1,dx=q[0]/A/nl,dz=q[1]/B/nl;
      var d=amp*rauschen(u,t);
      var sack=t>ts?0:.05*(1-q[0]*q[0])*Math.pow(t/ts,6);
      pos.push(px+dx*d,y-sack,pz+dz*d);
      basis.push(px,y-sack,pz,dx,dz,amp,u,t);
      uv.push(1-u,t);
      if(iv<NV&&iu<NU){var a0=iv*(NU+1)+iu,b0=a0+NU+1;idx.push(a0,a0+1,b0,a0+1,b0+1,b0)}
    }
  }
  var g=new THREE.BufferGeometry();g.setIndex(idx);
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  var m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;m.position.set(0,-(H/2+OV)+HH/2-.004,0);
  animiere.push(function(zeit){
    var P=g.attributes.position,arr=P.array,k=0;
    for(var j=0;j<basis.length;j+=8){
      var u=basis[j+6],t=basis[j+7],tief=Math.pow(Math.max(0,1-t/.8),1.6);
      var d=basis[j+5]*(rauschen(u,t)+.6*Math.sin(u*6.283*4+zeit*1.4+nr)*tief+.32*Math.sin(u*6.283*7-zeit*1+t*4)*tief);
      var weh=.06*tief*Math.sin(zeit*1.1+nr*1.3+t*2);
      arr[k]=basis[j]+basis[j+3]*d+weh;arr[k+1]=basis[j+1];arr[k+2]=basis[j+2]+basis[j+4]*d+weh*.35;k+=3;
    }
    P.needsUpdate=true;g.computeVertexNormals();
  });
  return m;
}

/* ---------- eine Bühne je Element ---------- */
async function baue(el,nr){
  var rr=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
  rr.setPixelRatio(Math.min(devicePixelRatio,2));
  rr.outputColorSpace=THREE.SRGBColorSpace;rr.toneMapping=THREE.ACESFilmicToneMapping;rr.toneMappingExposure=1.05;
  rr.shadowMap.enabled=true;rr.shadowMap.type=THREE.PCFSoftShadowMap;rr.setClearColor(0x000000,0);
  var aniso=rr.capabilities.getMaxAnisotropy();
  var cv=rr.domElement;cv.className="b3d-gl";cv.setAttribute("aria-hidden","true");

  var sc=new THREE.Scene();
  var pm=new THREE.PMREMGenerator(rr);sc.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;pm.dispose();
  var cam=new THREE.PerspectiveCamera(24,1,0.1,100);
  var licht=new THREE.SpotLight(0xfff0d8,520,0,rad(34),1,2);
  licht.position.set(-2.4,11,6.5);licht.target.position.set(0,-.6,0);licht.castShadow=true;
  licht.shadow.mapSize.set(1024,1024);licht.shadow.bias=-0.0004;licht.shadow.normalBias=0.03;licht.shadow.radius=7;
  licht.shadow.camera.near=4;licht.shadow.camera.far=30;
  sc.add(licht,licht.target,new THREE.HemisphereLight(0xffeedd,0x1d1320,0.5));
  var rand=new THREE.DirectionalLight(0xd8c8ff,0.55);rand.position.set(5,3,-8);sc.add(rand);
  var boden=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.45}));
  boden.rotation.x=-Math.PI/2;boden.position.y=-(H/2+OV)-0.005;boden.receiveShadow=true;sc.add(boden);

  var animiere=[],buch=new THREE.Group();sc.add(buch);
  var coverUrl=el.dataset.cover, verhuellt=el.hasAttribute("data-tuch")||!coverUrl;
  if(verhuellt){
    var st=new THREE.CanvasTexture(stoffCanvas(el.dataset.titelUmbruch||el.dataset.titel));st.colorSpace=THREE.SRGBColorSpace;st.anisotropy=aniso;
    var stoffMat=new THREE.MeshPhysicalMaterial({map:st,roughness:.86,sheen:.7,sheenColor:new THREE.Color(0xff7a5c),sheenRoughness:.55,envMapIntensity:.18,side:THREE.DoubleSide});
    buch.add(tuch(stoffMat,nr+1,animiere));
  }else{
    var farbe=el.dataset.farbe||"#241827",hell=el.hasAttribute("data-hell");
    var tex=await new THREE.TextureLoader().loadAsync(coverUrl);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=aniso;
    var vorn=new THREE.MeshPhysicalMaterial({map:tex,roughness:.5,clearcoat:.18,clearcoatRoughness:.4,envMapIntensity:.3});
    var bezug=new THREE.MeshPhysicalMaterial({color:farbe,roughness:.55,clearcoat:.2,clearcoatRoughness:.5,envMapIntensity:.4});
    var kt=canvasTex(kantenTextur());kt.anisotropy=aniso;
    var kq=kt.clone();kq.center.set(.5,.5);kq.rotation=Math.PI/2;kq.needsUpdate=true;
    var schnitt=new THREE.MeshStandardMaterial({map:kt,roughness:.95,envMapIntensity:.2});
    var schnittQuer=new THREE.MeshStandardMaterial({map:kq,roughness:.95,envMapIntensity:.2});
    var rt=canvasTex(rueckenCanvas(farbe,hell,el.dataset.titel,el.dataset.autor));rt.anisotropy=aniso;
    var rm=new THREE.MeshPhysicalMaterial({map:rt,roughness:.55,clearcoat:.2,clearcoatRoughness:.5,envMapIntensity:.4,side:THREE.DoubleSide});
    var brettGeo=new RoundedBoxGeometry(W+OV,H+2*OV,C,3,C*.42),blockGeo=new THREE.BoxGeometry(W-0.03,H,2*T);
    var kern=new THREE.Group();kern.position.set(-W/2,0,-T);buch.add(kern);
    var hinten=new THREE.Mesh(brettGeo,bezug);hinten.position.set((W+OV)/2,0,-C/2);
    var vorne=new THREE.Mesh(brettGeo,[bezug,bezug,bezug,bezug,vorn,bezug]);vorne.position.set((W+OV)/2,0,2*T+C/2);
    var block=new THREE.Mesh(blockGeo,[schnitt,bezug,schnittQuer,schnittQuer,bezug,bezug]);block.position.set((W-0.03)/2,0,T);
    kern.add(hinten,vorne,block,new THREE.Mesh(rueckenGeo(),rm));
    kern.children.forEach(function(m){m.castShadow=true;m.receiveShadow=true});
  }

  el.appendChild(cv);el.classList.add("gl");

  /* Kamera so setzen, dass Buch und Schatten mit Rand ganz hineinpassen */
  var R=1.86,ZIEL=new THREE.Vector3(0,-.1,0);
  function rahmen(aspect){
    var v=rad(cam.fov/2),h=Math.atan(Math.tan(v)*aspect);
    var d=Math.max(R/Math.sin(v),R/Math.sin(h))*1.04;
    var richt=new THREE.Vector3(0,.2,1).normalize();
    cam.position.copy(ZIEL).addScaledVector(richt,d);cam.lookAt(ZIEL);
  }

  var sichtbar=false,ziel=0,dreh=0,mx=0,my=0,gr="",t0=performance.now(),ruhig=el.hasAttribute("data-ruhig");
  new IntersectionObserver(function(e){sichtbar=e[0].isIntersecting},{rootMargin:"120px"}).observe(el);
  var karte=el.closest("a,.b3d-karte")||el;
  karte.addEventListener("pointerenter",function(){ziel=1});
  karte.addEventListener("pointerleave",function(){ziel=0;mx=my=0});
  karte.addEventListener("focusin",function(){ziel=1});
  karte.addEventListener("focusout",function(){ziel=0});
  if(!ruhig) karte.addEventListener("pointermove",function(e){var b=el.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=(e.clientY-b.top)/b.height*2-1});

  var basis=verhuellt?.5:.46;
  (function los(t){
    requestAnimationFrame(los);
    if(!sichtbar||document.hidden) return;
    var cw=cv.clientWidth,ch=cv.clientHeight,key=cw+"x"+ch;
    if(!cw||!ch) return;
    if(key!==gr){gr=key;rr.setSize(cw,ch,false);cam.aspect=cw/ch;cam.updateProjectionMatrix();rahmen(cam.aspect)}
    var z=(t-t0)/1000;
    dreh+=(ziel-dreh)*.08;
    var schwing=reduce?0:Math.sin(z*.55+nr)*.07;
    buch.rotation.y=basis-dreh*(basis-.1)+schwing+mx*.18*dreh;
    buch.rotation.x=my*.05*dreh;
    buch.position.y=dreh*.08;
    if(!reduce) for(var i=0;i<animiere.length;i++) animiere[i](z);
    rr.render(sc,cam);
  })(t0);
}
