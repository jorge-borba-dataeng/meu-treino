/* Bonequinhos que fazem os exercícios. As poses e os aparelhos são os mesmos de sempre (js/app.js);
   aqui fica só o desenho: corpo com volume, músculo que trabalha aceso e um rastro do movimento.
   Desenha em <canvas> e só anima o que está na tela, para não pesar no celular. */
window.MTFig=(function(){
'use strict';
var POSES={},PROPS={},PI=Math.PI,G={},DOC=document;
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
function sub(a,b){return [a[0]-b[0],a[1]-b[1]]}
function len(a){return Math.sqrt(a[0]*a[0]+a[1]*a[1])}
function lerp(a,b,t){return a+(b-a)*t}
function lp(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function pt(A,k){return [A[2*k],A[2*k+1]]}
/* membros abertos de frente para quem olha, ou barra apoiada no ombro: seguem o caminho reto */
var LIN={pec:1,cross:1,goodmorning:1,frontsq:1,cablecrunch:1,revpec:1,climber:1},cur='';
/* osso girando em volta da junta: mantém o comprimento do membro no meio do caminho */
function swing(o0,c0,o1,c1,o,t){
  var a=sub(c0,o0),b=sub(c1,o1),la=len(a),lb=len(b);if(la<1||lb<1)return lp(c0,c1,t);
  var x=Math.atan2(a[1],a[0]),d=Math.atan2(b[1],b[0])-x;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;
  if(Math.abs(d)>2.35){if(LIN[cur])return lp(c0,c1,t);if(cur==='preacher'&&d>0)d-=2*PI}
  var L=lerp(la,lb,t),an=x+d*t;return [o[0]+Math.cos(an)*L,o[1]+Math.sin(an)*L];
}
/* ponta parada (mão na barra, pé no chão): a junta do meio dobra para o lado certo */
function ik(r,e,l1,l2,side,fb){
  var d=sub(e,r),L=len(d);if(L<.01)return fb;
  var c=Math.min(L,l1+l2-.01),a=Math.max(-1,Math.min(1,(l1*l1+c*c-l2*l2)/(2*l1*c))),an=Math.atan2(d[1],d[0])+side*Math.acos(a);
  return [r[0]+Math.cos(an)*l1,r[1]+Math.sin(an)*l1];
}
function sd(r,m,e){var a=sub(e,r),b=sub(m,r);return a[0]*b[1]-a[1]*b[0]}
function chain(A,B,r0,m,e,R,t){
  var rA=pt(A,r0),rB=pt(B,r0),mA=pt(A,m),mB=pt(B,m),eA=pt(A,e),eB=pt(B,e);
  if(len(sub(eA,eB))<3.5){
    var E=lp(eA,eB,t),sA=sd(rA,mA,eA),sB=sd(rB,mB,eB),Q=lp(mA,mB,t);
    if(sA*sB>=0||Math.abs(sA)<60||Math.abs(sB)<60){
      var s=Math.abs(sA)>Math.abs(sB)?sA:sB,M=ik(R,E,lerp(len(sub(mA,rA)),len(sub(mB,rB)),t),lerp(len(sub(eA,mA)),len(sub(eB,mB)),t),s>=0?1:-1,Q);
      if(len(sub(M,Q))<14){var w=Math.min(1,8*t*(1-t));return [[lerp(Q[0],M[0],w),lerp(Q[1],M[1],w)],E]}
    }
    return [Q,E];
  }
  var N=swing(rA,mA,rB,mB,R,t);return [N,swing(mA,eA,mB,eB,N,t)];
}
function joints(id,P,t){
  cur=id;var A=P.A,B=P.B,s=lp(pt(A,1),pt(B,1),t),p=lp(pt(A,4),pt(B,4),t),J={s:s,p:p,h:swing(pt(A,1),pt(A,0),pt(B,1),pt(B,0),s,t)},c;
  c=chain(A,B,1,2,3,s,t);J.e=c[0];J.w=c[1];c=chain(A,B,4,5,6,p,t);J.k=c[0];J.f=c[1];
  if(A.length>14){c=chain(A,B,4,7,8,p,t);J.k2=c[0];J.f2=c[1]}
  if(A.length>18){c=chain(A,B,1,9,10,s,t);J.e2=c[0];J.w2=c[1]}
  return J;
}
/* aparelhos: o SVG curto do catálogo vira uma lista de traços */
function parseProps(str){
  var out=[],re=/<(line|rect|path|polyline|circle)\b([^>]*?)\/?>/g,m;
  while(m=re.exec(str||'')){
    var at={},r2=/([a-z0-9-]+)="([^"]*)"/g,q;while(q=r2.exec(m[2]))at[q[1]]=q[2];
    out.push({k:m[1],c:' '+(at['class']||'')+' ',x1:+at.x1,y1:+at.y1,x2:+at.x2,y2:+at.y2,x:+at.x,y:+at.y,w:+at.width,h:+at.height,rx:+at.rx||0,cx:+at.cx,cy:+at.cy,r:+at.r,d:at.d,pts:at.points});
  }
  return out;
}
/* medidas de cada pose, calculadas uma vez */
function geo(a){
  if(G[a])return G[a];
  var P=POSES[a];if(!P)return null;
  var g={P:P,pr:parseProps(PROPS[a]),wr:(P.wr||6)+.6},x0=999,y0=999,x1=-999,y1=-999,i,k,J;
  function ad(p,r){x0=Math.min(x0,p[0]-r);y0=Math.min(y0,p[1]-r);x1=Math.max(x1,p[0]+r);y1=Math.max(y1,p[1]+r)}
  for(i=0;i<=8;i++){J=joints(a,P,i/8);for(k in J)ad(J[k],k==='h'?14:k==='s'||k==='p'?9:7);if(P.wt){ad(J.w,(P.wr||6)+2);if(J.w2)ad(J.w2,(P.wr||6)+2)}}
  g.pr.forEach(function(o){
    if(o.k==='rect'){x0=Math.min(x0,o.x-2);x1=Math.max(x1,o.x+o.w+2)}
    else if(o.k==='circle'){x0=Math.min(x0,o.cx-2);x1=Math.max(x1,o.cx+2)}
    else if(o.k==='line'){x0=Math.min(x0,o.x1-2,isFinite(o.x2)?o.x2-2:999);x1=Math.max(x1,o.x1+2,isFinite(o.x2)?o.x2+2:-999)}
  });
  g.box=[x0-3,y0-3,x1-x0+6,Math.max(y1,158)-y0+4];
  var mv=function(j){return len(sub(pt(P.A,j),pt(P.B,j)))};
  var key=P.wt||mv(3)>14?'w':mv(6)>14?'f':mv(4)>8?'p':'h';g.tr=[];
  for(i=0;i<=48;i++)g.tr.push(joints(a,P,i/48)[key]);
  return G[a]=g;
}
var SK={
 d:{hi:'#ffffff',lo:'#b9b3b8',far:'#77727a',m1:'#ff9a6b',m2:'#e5281f',pr:'#6b6870',pr2:'#4f4c54',fl:'rgba(255,255,255,.14)',tr:'255,106,72'},
 l:{hi:'#4a4a52',lo:'#121216',far:'#9a979f',m1:'#ff7a55',m2:'#d3221a',pr:'#b5b0b5',pr2:'#8d888e',fl:'rgba(0,0,0,.13)',tr:'240,84,52'},
 r:{hi:'#ffffff',lo:'#ffe3da',far:'#ff9f88',m1:'#5a0c12',m2:'#2c0508',pr:'#8c1016',pr2:'#7a0c12',fl:'rgba(255,255,255,.2)',tr:'255,255,255'}};
function capPath(c,a,b,r1,r2){
  var d=sub(b,a),L=len(d);
  if(L<.6){c.moveTo(a[0]+r1,a[1]);c.arc(a[0],a[1],r1,0,2*PI);c.closePath();return}
  var an=Math.atan2(d[1],d[0]),q=Math.acos(Math.max(-1,Math.min(1,(r1-r2)/L)));
  c.moveTo(a[0]+Math.cos(an+q)*r1,a[1]+Math.sin(an+q)*r1);c.arc(a[0],a[1],r1,an+q,an-q+2*PI);c.arc(b[0],b[1],r2,an-q,an+q);c.closePath();
}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function sm(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
/* desenha a pose no instante t (0 a 1). ph: fase do ciclo, para o rastro */
function paint(c,a,g,W,H,o){
  var M=geo(a);if(!M)return;
  var K=SK[o.skin]||SK.d,P=M.P,t=o.t,J=joints(a,P,t),x=M.box[0],y=M.box[1],w=M.box[2],h=M.box[3],k=Math.max(w/W,h/H),nw=W*k,nh=H*k;
  x-=(nw-w)/2;y-=nh-h;
  c.save();c.scale(1/k,1/k);c.translate(-x,-y);c.lineJoin='round';
  function grad(c1,c2){var q=c.createLinearGradient(x+nw*.25,y,x+nw*.7,y+nh);q.addColorStop(0,c1);q.addColorStop(1,c2);return q}
  var B=grad(K.hi,K.lo),R=grad(K.m1,K.m2),i,q;
  function cut(st){c.globalCompositeOperation='destination-out';c.fillStyle=c.strokeStyle='#000';c.lineWidth=st;c.fill();if(st)c.stroke();c.globalCompositeOperation='source-over'}
  function circ(p,r,f){c.beginPath();c.arc(p[0],p[1],r,0,2*PI);c.fillStyle=f;c.fill()}
  function on(){for(var z=0;z<arguments.length;z++)if(arguments[z]===g)return true;return false}
  /* chão */
  c.beginPath();c.ellipse(x+nw/2,153.5,Math.min(w*.46,84),3.2,0,0,2*PI);c.fillStyle=K.fl;c.fill();
  /* aparelho */
  M.pr.forEach(function(e){
    c.beginPath();c.lineCap='butt';
    if(e.c.indexOf(' cab ')>-1){c.moveTo(e.x1,e.y1);c.lineTo(J.w[0],J.w[1]);c.strokeStyle=K.pr;c.lineWidth=1.7;c.stroke();return}
    if(e.c.indexOf(' plt ')>-1){c.moveTo(J.f[0]+8,J.f[1]-16);c.lineTo(J.f[0]+8,J.f[1]+16);c.strokeStyle=K.pr;c.lineWidth=5;c.lineCap='round';c.stroke();return}
    var th=/ (ring|rope) /.test(e.c);
    if(e.k==='line'){c.moveTo(e.x1,e.y1);c.lineTo(e.x2,e.y2)}
    else if(e.k==='rect')rr(c,e.x,e.y,e.w,e.h,e.rx);
    else if(e.k==='circle')c.arc(e.cx,e.cy,e.r,0,2*PI);
    else if(e.k==='path'){if(window.Path2D){c.strokeStyle=th?K.pr:K.pr2;c.lineWidth=th?2.6:4.6;c.stroke(new window.Path2D(e.d))}return}
    if(th){c.strokeStyle=K.pr;c.lineWidth=2.6;c.stroke()}
    else if(e.k==='line'){c.strokeStyle=K.pr2;c.lineWidth=4.6;c.lineCap='round';c.stroke()}
    else{c.fillStyle=c.strokeStyle=K.pr;c.lineWidth=2.4;c.fill();c.stroke()}
  });
  /* rastro vivo: segue a mão, o pé ou o quadril e some */
  if(o.trail&&o.ph!=null){
    var n=14,sp=.17,pp=function(f){var v=(1-Math.cos(2*PI*f))/2*48,z=Math.min(47,Math.floor(v));return lp(M.tr[z],M.tr[z+1],v-z)},p0=pp(o.ph-sp),p1;c.lineCap='round';
    for(i=1;i<=n;i++){p1=pp(o.ph-sp*(1-i/n));c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.strokeStyle='rgba('+K.tr+','+(.6*Math.pow(i/n,1.6)).toFixed(3)+')';c.lineWidth=3+3.5*i/n;c.stroke();p0=p1}
  }
  function duo(u,v,z,a1,a2,b1,b2,f1,f2,ft){
    c.beginPath();capPath(c,u,v,a1,a2);capPath(c,v,z,b1,b2);if(ft)capPath(c,z,ft,2.9,2.5);cut(3);
    c.beginPath();capPath(c,v,z,b1,b2);if(ft)capPath(c,z,ft,2.9,2.5);c.fillStyle=f2;c.fill();
    c.beginPath();capPath(c,u,v,a1,a2);c.fillStyle=f1;c.fill();
  }
  function foot(kn,ft){
    var d=sub(ft,kn),l=len(d)||1,st=sm(d[1]/l,.45,.8);if(st<.05)return null;
    var L=9.5*st,fl=sm(ft[1],128,143),dx=lerp(d[1]/l,1,fl),dy=lerp(-d[0]/l,/^calf|lpcalf/.test(a)?(150.5-ft[1])/L:0,fl);
    return [ft[0]+dx*L,ft[1]+Math.min(dy*L,Math.max(0,151-ft[1]))];
  }
  function disc(p){
    var r=M.wr;c.beginPath();c.arc(p[0],p[1],r+1.3,0,2*PI);cut(0);circ(p,r,o.skin==='r'?'#2a0608':R);
    c.beginPath();c.arc(p[0],p[1],r*.66,0,2*PI);c.strokeStyle='rgba(255,255,255,.38)';c.lineWidth=1;c.stroke();circ(p,Math.max(1.3,r*.24),'rgba(255,255,255,.9)');
  }
  /* lado de trás */
  if(J.e2){duo(J.s,J.e2,J.w2,5.2,4.2,4.2,3.3,K.far,K.far);if(P.wt){c.globalAlpha=.72;disc(J.w2);c.globalAlpha=1}}
  if(J.k2)duo(J.p,J.k2,J.f2,7,5.2,5.1,3.4,K.far,K.far,foot(J.k2,J.f2));
  /* perna da frente, tronco, cabeça e braço */
  duo(J.p,J.k,J.f,7.7,5.4,5.4,3.6,on('quadriceps','posterior')?R:B,on('panturrilha')?R:B,foot(J.k,J.f));
  function tr(u,v,r1,r2,f){c.beginPath();capPath(c,u,v,r1,r2);c.fillStyle=f;c.fill()}
  tr(lp(J.s,J.p,.04),J.p,9.4,7.7,B);
  if(on('peito','costas'))tr(lp(J.s,J.p,.04),lp(J.s,J.p,.5),9.4,8.5,R);
  if(on('abdomen'))tr(lp(J.s,J.p,.46),lp(J.s,J.p,.92),8.6,7.8,R);
  if(on('gluteos'))circ(J.p,9.2,R);
  var hd=sub(J.h,J.s),hl=len(hd)||1,hh=Math.max(hl,19.5)/hl;q=[J.s[0]+hd[0]*hh,J.s[1]+hd[1]*hh];
  c.beginPath();c.arc(q[0],q[1],11.6,0,2*PI);cut(0);circ(q,10.2,B);
  duo(J.s,J.e,J.w,5.9,4.5,4.5,3.4,on('biceps','triceps')?R:B,B);
  if(on('ombros'))circ(J.s,7,R);
  if(P.wt)disc(J.w);
  c.restore();
}

/* ---------- animação ---------- */
var items=[],raf=0,last=0,io=null,mo=null,light=false,DPR=1,slow=0,lento=false,odd=false;
function tema(){
  var v=DOC.documentElement.getAttribute('data-theme');light=v==='light';
  if(!v){try{light=matchMedia('(prefers-color-scheme: light)').matches}catch(e){}}
}
function add(el){
  if(el._mt)return;
  var W=+el.getAttribute('data-w')||72,H=+el.getAttribute('data-h')||54,big=W>=120;
  DPR=Math.min(window.devicePixelRatio||1,big?2.5:2.25);
  el.width=Math.round(W*DPR);el.height=Math.round(H*DPR);
  var it=el._mt={el:el,c:el.getContext&&el.getContext('2d'),a:el.getAttribute('data-a'),g:el.getAttribute('data-g')||'',s:el.getAttribute('data-s'),W:W,H:H,k:el.width/W,big:big,vis:!io};
  if(!it.c)return;items.push(it);draw(it,last||performance.now());if(io)io.observe(el);
}
function draw(it,ts){
  var T=RM?5000:2500,ph=(ts%T)/T,c=it.c;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,it.el.width,it.el.height);c.scale(it.k,it.k);
  paint(c,it.a,it.g,it.W,it.H,{t:(1-Math.cos(2*PI*ph))/2,ph:ph,trail:it.big,skin:it.s||(light?'l':'d')});
}
function scan(){
  items=items.filter(function(it){if(it.el.isConnected)return true;if(io)io.unobserve(it.el);return false});
  var L=DOC.querySelectorAll('canvas.fig'),i;for(i=0;i<L.length;i++)add(L[i]);
  /* com janela aberta por cima, só o que está nela se mexe */
  var top=DOC.querySelector('.rest')||DOC.querySelector('.modal');
  items.forEach(function(it){it.on=!top||top.contains(it.el)});
  if(items.length&&!raf)raf=requestAnimationFrame(tick);
}
function tick(ts){
  raf=0;if(DOC.hidden)return;
  var dt=ts-last,n=0,i,it;
  /* celular lento: se os quadros atrasam por alguns segundos, os miúdos passam a 15 por segundo e o desfoque do vidro sai */
  if(dt>0&&dt<250){slow=slow*.97+dt*.03;if(!lento&&slow>30&&++add.n>90){lento=true;DOC.documentElement.classList.add('lento')}else if(slow<=30)add.n=0}
  last=ts;odd=!odd;
  for(i=0;i<items.length;i++){it=items[i];if(!it.vis||!it.on)continue;n++;if(!it.big&&ts-(it.last||0)<(lento?64:30))continue;it.last=ts;draw(it,ts)}
  if(n)raf=requestAnimationFrame(tick);else slow=0;
}
add.n=0;
function wake(){if(!raf&&items.length)raf=requestAnimationFrame(tick)}
function start(){
  tema();
  if(window.IntersectionObserver)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target._mt)e.target._mt.vis=e.isIntersecting});wake()},{rootMargin:'40px'});
  mo=new MutationObserver(scan);mo.observe(DOC.body,{childList:true,subtree:true});
  var re=function(){tema();items.forEach(function(it){draw(it,last)})};
  new MutationObserver(re).observe(DOC.documentElement,{attributes:true,attributeFilter:['data-theme']});
  try{var q=matchMedia('(prefers-color-scheme: light)');if(q.addEventListener)q.addEventListener('change',re)}catch(e){}
  DOC.addEventListener('visibilitychange',function(){if(!DOC.hidden){last=performance.now();wake()}});
  scan();
}
return {
  init:function(poses,props){POSES=poses;PROPS=props;G={};if(DOC.body)start();else DOC.addEventListener('DOMContentLoaded',start)},
  has:function(a){return !!POSES[a]},
  html:function(a,g,W,H,skin,label){return '<canvas class="fig" data-a="'+a+'" data-g="'+(g||'')+'" data-w="'+W+'" data-h="'+H+'"'+(skin?' data-s="'+skin+'"':'')+' style="width:'+W+'px;height:'+H+'px"'+(label?' role="img" aria-label="Demonstração do movimento"':' aria-hidden="true"')+'></canvas>'},
  paint:paint,joints:function(a,t){return joints(a,POSES[a],t)},scan:scan
};
})();
