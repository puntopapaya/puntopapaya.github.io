/* Claqueta en 3D. Mismas medidas que el modelo de Blender: 100 px de la foto = 1 unidad */
(function(){
var T=window.THREE,cfg=window.PAPAYA;if(!T||!cfg)return;
var set=cfg.set,boton=cfg.boton,quieto=cfg.quieto,rd;
try{rd=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
var lz=rd.domElement;lz.className='lienzo';lz.setAttribute('aria-hidden','true');
rd.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
var esc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,400),pos=new T.Group(),cl=new T.Group();esc.add(pos);pos.add(cl);

/* Luz: un estudio chico hecho de paneles, para que el acrílico y los tornillos reflejen algo */
(function(){var e=new T.Scene(),p=function(x,y,z,w,h,i){var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
  e.background=new T.Color(.42,.42,.43);p(-7,8,7,7,5,3.4);p(9,2,6,3,8,1.5);p(0,-9,3,12,4,.5);p(0,4,-10,12,6,1.6);p(-10,0,-3,3,9,1.2);
  var g=new T.PMREMGenerator(rd);esc.environment=g.fromScene(e,.03).texture;g.dispose()})();
var sol=new T.DirectionalLight(0xfffaf2,1.25);sol.position.set(-7,11,11);sol.intensity=1.7;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.radius=5;sol.shadow.bias=-.0006;sol.shadow.normalBias=.012;(function(c){c.left=-9;c.right=9;c.top=9;c.bottom=-9;c.near=1;c.far=45})(sol.shadow.camera);esc.add(sol,sol.target);

var X=function(x){return(x-600)/100},Y=function(y){return(462-y)/100};
var mat=function(c,r,o){return new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:r},o||{}))};
var W=mat(0xffffff,.5,{emissive:0xffffff,emissiveIntensity:.06,clearcoat:.25,clearcoatRoughness:.3}),
 AC=mat(0xffffff,.04,{transparent:true,opacity:.035,clearcoat:1,clearcoatRoughness:.03,depthWrite:false}),CANTO=mat(0xe9fbf8,.12,{transparent:true,opacity:.62,depthWrite:false,emissive:0xcfeee8,emissiveIntensity:.35,clearcoat:1});
function rr(x0,y0,x1,y1,r){var p=[];[[x1-r,y0+r,-90],[x1-r,y1-r,0],[x0+r,y1-r,90],[x0+r,y0+r,180]].forEach(function(c){for(var i=0;i<=6;i++){var t=(c[2]+15*i)*Math.PI/180;p.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)])}});return p}
/* pts en px; f y a: frente y atrás en unidades, hacia quien mira */
function prisma(pts,f,a,m,b,par){var s=new T.Shape(pts.map(function(p){return new T.Vector2(X(p[0]),Y(p[1]))})),g=new T.ExtrudeGeometry(s,{depth:f-a-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:4});g.translate(0,0,a+b);var o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;(par||cl).add(o);return o}
/* canto poroso del trovicel */
var po=document.createElement('canvas');po.width=po.height=128;var pc=po.getContext('2d'),pd=pc.createImageData(128,128);for(var pi=0;pi<pd.data.length;pi+=4){var pv=Math.random()<.10?205+Math.random()*25:238+Math.random()*17;pd.data[pi]=pd.data[pi+1]=pd.data[pi+2]=pv;pd.data[pi+3]=255}pc.putImageData(pd,0,0);
var pt=new T.CanvasTexture(po);pt.wrapS=pt.wrapT=T.RepeatWrapping;pt.repeat.set(1.1,1.1);pt.colorSpace=T.SRGBColorSpace;
var TR=mat(0xe9eaea,.85,{emissive:0xffffff,emissiveIntensity:.03}),TC=mat(0xf6f6f2,1,{map:pt,bumpMap:pt,bumpScale:.6}),NE=mat(0x131416,.62),PL=mat(0x0d0e10,.38,{clearcoat:.35,clearcoatRoughness:.25}),BL=mat(0xffffff,.45,{clearcoat:.3,clearcoatRoughness:.25,emissive:0xffffff,emissiveIntensity:.05}),NG=mat(0x141518,.4,{clearcoat:.3,clearcoatRoughness:.25});
var G=.40,P=.14,PLACA=[[5,14],[7,7],[14,3],[160,3],[172,6],[181,15],[243,140],[281,214],[284,226],[284,268],[280,277],[271,281],[16,281],[8,278],[5,270]];
/* plancha de atrás y franjas de abajo, pegadas encima */
prisma(rr(5,145,1195,920,10),0,-G,[TR,TC],.012);
[[467,607,575,433],[662,802,770,629],[858,1001,969,826],[1056,1195,1172,1024]].forEach(function(c){prisma([[c[0],146],[c[1],146],[c[2],279],[c[3],279]],P,0,NG,.01)});
/* vara: mismo grosor que la plancha, gira en el tornillo de arriba */
var eje=new T.Group(),varilla=new T.Group();eje.position.set(X(72),Y(57),0);varilla.position.set(-X(72),-Y(57),0);eje.add(varilla);cl.add(eje);
prisma(rr(12,5,1193,142,5),0,-G,NE,.012,varilla);
[[437,579,607,467],[633,776,803,661],[830,972,1000,857],[1026,1172,1197,1054]].forEach(function(c){prisma([[c[0],4],[c[1],4],[c[2],142],[c[3],142]],P,0,BL,.01,varilla)});
/* placas de la bisagra, una por lado */
prisma(PLACA,P+.012,.006,PL,.02);prisma(PLACA,-G-.006,-G-P-.006,PL,.02);
/* tornillos dorados de cabeza plana, con cruz */
var OR=mat(0xd8b45e,.3,{metalness:1}),OX=mat(0x4a3714,.55,{metalness:.8}),perfil=[[0,0],[.155,0],[.162,.012],[.155,.03],[.12,.046],[0,.05]].map(function(p){return new T.Vector2(p[0],p[1])}),cab=new T.LatheGeometry(perfil,36),vas=new T.CylinderGeometry(.075,.075,.17,16);cab.rotateX(Math.PI/2);vas.rotateX(Math.PI/2);
function torn(x,y,z,g,atras){var q=new T.Group();q.position.set(X(x),Y(y),z);if(atras)q.rotation.y=Math.PI;q.rotation.z=g;var h=new T.Mesh(cab,OR);h.castShadow=true;q.add(h);var v=new T.Mesh(vas,OR);v.position.z=-.085;q.add(v);[0,1].forEach(function(k){var b=new T.Mesh(new T.BoxGeometry(.17,.042,.02),OX);b.rotation.z=k*Math.PI/2;b.position.z=.043;q.add(b)});cl.add(q)}
[[73,57],[37,242],[237,241]].forEach(function(p,i){torn(p[0],p[1],P+.012,.4+i*.7);torn(p[0],p[1],-G-P-.006,.9+i*.5,true)});[[35,321],[1165,312],[36,885],[1160,886]].forEach(function(p,i){torn(p[0],p[1],.165,.2+i*.5)});
/* vinilo pegado al trovicel, acrílico encima; lo escrito con plumón va sobre el acrílico y bota sombra */
function lienzo(a,b){var c=document.createElement('canvas');c.width=a;c.height=b;return c}
function textura(c){var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=rd.capabilities.getMaxAnisotropy();return t}
function lamina(t,z,o,m){var p=new T.Mesh(new T.PlaneGeometry(11.9,6.37),m||new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));p.position.set(0,Y(601.5),z);p.renderOrder=o;cl.add(p);return p}
var vini=lienzo(2048,1096),v=vini.getContext('2d'),texv=textura(vini),tela=lienzo(2048,1096),x=tela.getContext('2d'),tex=textura(tela),tsom=lienzo(1024,548),xs=tsom.getContext('2d'),texs=textura(tsom);
lamina(texv,.004,0).receiveShadow=false;lamina(texs,.007,1);
var acr=prisma([[5,918],[5,313]].concat([180,202,225,247,270].map(function(t){t*=Math.PI/180;return [35+30*Math.cos(t),313+30*Math.sin(t)]}),[270,292,315,337,360].map(function(t){t*=Math.PI/180;return [1167+30*Math.cos(t),313+30*Math.sin(t)]}),[[1197,918],[1195,920],[7,920]]),.20,.01,[AC,CANTO],.014);acr.renderOrder=2;acr.castShadow=acr.receiveShadow=false;
lamina(tex,.206,4);
/* borde pulido y reflejo que se corre al girar */
var bo=lienzo(1024,548),xb=bo.getContext('2d');(function(){var r=function(m){xb.beginPath();xb.moveTo(m,548-m);xb.lineTo(m,26+m);xb.quadraticCurveTo(m,m,26+m,m);xb.lineTo(998-m,m);xb.quadraticCurveTo(1024-m,m,1024-m,26+m);xb.lineTo(1024-m,548-m);xb.closePath()};
  r(7);xb.lineWidth=5;xb.strokeStyle='rgba(70,95,105,.20)';xb.filter='blur(2px)';xb.stroke();xb.filter='none';r(3);xb.lineWidth=3.5;xb.strokeStyle='rgba(255,255,255,.95)';xb.stroke();r(1);xb.lineWidth=1.2;xb.strokeStyle='rgba(90,120,130,.55)';xb.stroke()})();lamina(textura(bo),.208,5);
var br=lienzo(1024,256),xr=br.getContext('2d');(function(){xr.filter='blur(5px)';[[300,150,.36],[490,46,.26],[800,90,.18]].forEach(function(f){xr.fillStyle='rgba(255,255,255,'+f[2]+')';xr.beginPath();xr.moveTo(f[0]+70,-20);xr.lineTo(f[0]+70+f[1],-20);xr.lineTo(f[0]-70+f[1],276);xr.lineTo(f[0]-70,276);xr.fill()})})();
var trf=textura(br);trf.wrapS=T.RepeatWrapping;trf.repeat.x=.8;lamina(trf,.203,3);
/* sombra blanda detrás */
var sc=document.createElement('canvas');sc.width=sc.height=256;var sx=sc.getContext('2d');sx.filter='blur(18px)';sx.fillStyle='#000';sx.fillRect(44,60,168,136);
var som=new T.Mesh(new T.PlaneGeometry(18.5,16),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,opacity:.34,depthWrite:false}));som.position.set(.3,-1.1,-7);som.renderOrder=-1;pos.add(som);

function calar(im,w,h,tinta){var c=lienzo(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);var D=g.getImageData(0,0,w,h),d=D.data;for(var i=0;i<d.length;i+=4){if(tinta){var l=(d[i]+d[i+1]+d[i+2])/3;d[i+3]=Math.max(0,Math.min(255,(240-l)*1.18));d[i]=18;d[i+1]=20;d[i+2]=23}else{var n=Math.min(d[i],d[i+1],d[i+2]);if(n>228)d[i+3]*=Math.max(0,(250-n)/22)}}g.putImageData(D,0,0);return c}
var base=null,dat=null,hecho=null,logo=null,im=new Image();im.onload=function(){base=calar(im,2048,1096,true);pinta()};im.src=cfg.cara;
function pinta(){if(!base||!dat)return;var k=2048/1190,px=function(a){return(a-5)*k},py=function(b){return(b-283)*k};x.clearRect(0,0,2048,1096);v.clearRect(0,0,2048,1096);
  /* campo destacado desde la franja de arriba */
  var C={E:[57,471,373,160],P:[434,471,315,160],T:[753,471,385,160],S:[692,636,446,145]}[dat.foco];if(C){v.fillStyle='#f4e409';v.fillRect(px(C[0]),py(C[1]),C[2]*k,C[3]*k)}
  v.drawImage(base,0,0);
  var bx=px(98),by=py(320),bw=436*k,bh=112*k;
  if(dat.vacio){v.save();v.setLineDash([16,12]);v.lineWidth=4;v.strokeStyle='#77777a';v.strokeRect(px(74),py(306),484*k,140*k);v.restore()}
  if(dat.logo){if(hecho!==dat.logo){hecho=dat.logo;var z=Math.min(1,1000/Math.max(hecho.naturalWidth,hecho.naturalHeight));logo=calar(hecho,Math.max(1,Math.round(hecho.naturalWidth*z)),Math.max(1,Math.round(hecho.naturalHeight*z)))}
    var s=Math.min(bw/logo.width,bh/logo.height),w=logo.width*s,h=logo.height*s;v.save();if(dat.negro)v.filter='grayscale(1) brightness(.25) contrast(3)';v.drawImage(logo,bx+(bw-w)/2,by+(bh-h)/2,w,h);v.restore()}
  else{v.save();v.textAlign='center';v.textBaseline='middle';v.fillStyle='#111';v.font='900 100px Anybody';var m=v.measureText(dat.texto).width,f=Math.min(100*bw/m,bh*1.02,150);v.font='900 '+f+'px Anybody';v.fillText(dat.texto,bx+bw/2,by+bh/2+f*.04);v.restore()}
  if(!dat.vacio||dat.escrito){var e=function(t,l,a,z){x.save();x.translate(px(l),py(a));x.rotate(-.052);x.font=z*k+'px "Permanent Marker"';x.textBaseline='top';x.fillStyle='#16181d';x.fillText(t,0,0);x.restore()};
    e(dat.E,156,527,88);e(dat.P,552,527,88);e(dat.T,900,522,88);e(dat.F,240,650,48);e(dat.R,312,722,48);e('Tú',312,798,48);e(dat.S||'SYNC',792,706,62)}
  /* sombra del plumón: la misma forma, corrida y difusa */
  xs.globalCompositeOperation='source-over';xs.clearRect(0,0,1024,548);xs.filter='blur(2.6px)';xs.globalAlpha=.42;xs.drawImage(tela,6,8,1024,548);xs.globalAlpha=1;xs.filter='none';xs.globalCompositeOperation='source-in';xs.fillStyle='#3b4650';xs.fillRect(0,0,1024,548);
  tex.needsUpdate=texs.needsUpdate=texv.needsUpdate=true;pide()}

/* tamaño: la claqueta 3D ocupa lo mismo que la plana */
var ancho=1,alto=1;
function mide(){ancho=set.clientWidth;alto=set.clientHeight;if(!ancho||!alto||!boton.offsetWidth)return;rd.setSize(ancho,alto,false);var w=boton.offsetWidth,u=12/w,cx=boton.offsetParent?boton.offsetParent:set,r=set.getBoundingClientRect(),q=cx.getBoundingClientRect();
  var mx=q.left-r.left+boton.offsetLeft,my=q.top-r.top+boton.offsetTop;
  cam.aspect=ancho/alto;cam.position.z=alto*u/2/Math.tan(13*Math.PI/180);cam.updateProjectionMatrix();pos.position.set((mx-ancho/2)*u,-(my-alto/2)*u,0);pide()}

/* girar: arrastre libre en los dos ejes, con inercia */
var giro=new T.Quaternion(),vuelta=null,vx=0,vy=0,ag=null,t0=0,ver=true,rot=false,q1=new T.Quaternion(),q2=new T.Quaternion(),EX=new T.Vector3(1,0,0),EY=new T.Vector3(0,1,0),I=new T.Quaternion(),E=new T.Euler();
function suma(a,b){q1.setFromAxisAngle(EY,a);q2.setFromAxisAngle(EX,b);giro.premultiply(q1).premultiply(q2).normalize()}
function marca(v){if(rot!==v){rot=v;cfg.girada(v)}}
function frente(){vx=vy=0;vuelta=0;marca(false);pide()}
lz.addEventListener('pointerdown',function(e){if(e.button)return;ag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,m:false,t:performance.now()};vx=vy=0;lz.setPointerCapture(e.pointerId)});
lz.addEventListener('pointermove',function(e){if(!ag)return;if(!ag.m&&Math.hypot(e.clientX-ag.x0,e.clientY-ag.y0)<6)return;if(!ag.m){ag.m=true;vuelta=null;marca(true);lz.classList.add('agarrada')}
  var k=Math.PI/Math.max(260,Math.min(ancho,700)),a=(e.clientX-ag.x)*k,b=(e.clientY-ag.y)*k;suma(a,b);vx=vx*.6+a*.4;vy=vy*.6+b*.4;ag.x=e.clientX;ag.y=e.clientY;ag.t=performance.now();pide()});
function suelta(e){if(!ag)return;var m=ag.m;if(performance.now()-ag.t>90)vx=vy=0;ag=null;lz.classList.remove('agarrada');if(!m&&e.type==='pointerup')cfg.toca();pide()}
lz.addEventListener('pointerup',suelta);lz.addEventListener('pointercancel',suelta);
boton.addEventListener('keydown',function(e){var d={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(!d)return;e.preventDefault();vuelta=null;suma(d[0],d[1]);marca(true);pide()});

var pend=0;function pide(){if(!pend&&ver)pend=requestAnimationFrame(cuadro)}
function cuadro(t){pend=0;var sigue=!quieto;
  if(!ag&&(Math.abs(vx)>.0004||Math.abs(vy)>.0004)){suma(vx,vy);vx*=.945;vy*=.945;sigue=true}
  if(vuelta!==null){giro.slerp(I,quieto?1:.14);if(giro.angleTo(I)<.004){giro.copy(I);vuelta=null}else sigue=true}
  cl.quaternion.copy(giro);
  if(!quieto&&!ag){var s=t/1000;E.set(.045*Math.sin(s*.8),.085*Math.sin(s*.55),.008*Math.sin(s*.7));q1.setFromEuler(E);cl.quaternion.premultiply(q1);cl.position.y=.05*Math.sin(s*.9)}
  E.setFromQuaternion(cl.quaternion,'YXZ');trf.offset.x=-E.y*.55+E.x*.25;
  var n=Math.abs(new T.Vector3(0,0,1).applyQuaternion(cl.quaternion).z);som.scale.x=.35+.65*n;
  rd.render(esc,cam);if(sigue)pide()}
new IntersectionObserver(function(e){ver=e[0].isIntersecting;if(ver)pide()}).observe(set);
new ResizeObserver(mide).observe(set);
set.insertBefore(lz,cfg.antes);mide();
cfg.lista({cara:function(d){dat=d;pinta()},vara:function(a){eje.rotation.z=-a*Math.PI/180;pide()},frente:frente});
set.classList.add('en3d');
})();
