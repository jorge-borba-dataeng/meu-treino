/* Bonequinhos que fazem os exercícios. O corpo é um esqueleto de verdade, em três dimensões: cada osso tem
   sempre o mesmo tamanho, e cotovelo e joelho só dobram para o lado certo. Os movimentos de cada exercício
   ficam em js/figs.js; aqui fica o cálculo das juntas, a câmera e o desenho.
   Desenha em <canvas> e só anima o que está na tela, para não pesar no celular.
   Eixos: x = para onde a pessoa olha, y = para cima, z = para quem vê (lado "n", o de perto; "f" é o de longe).
   Conferência automática: node scripts/conferir-bonecos.js */
window.MTFig=(function(){
'use strict';
var FIGS={},ALIAS={},PI=Math.PI,RAD=PI/180,G={},DOC=document;
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
/* tamanho dos ossos */
var B={sh:33,th:35,t1:17,t2:18,ua:21.5,fa:20.5,ft:10.5,hd:19.5,sw:10.5,hw:5};
function lerp(a,b,t){return a+(b-a)*t}
function add(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function len(a){return Math.sqrt(dot(a,a))}
function nrm(a){var l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
function crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function mid(a,b,t){t=t==null?.5:t;return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
/* tira de v a parte que corre junto com u */
function perp(v,u){return add(v,u,-dot(v,u))}
/* eixos do tronco: L inclina à frente, s inclina para o lado de quem vê, w gira em volta do próprio corpo */
function frame(L,s,w){
  L*=RAD;s*=RAD;w*=RAD;var cL=Math.cos(L),sL=Math.sin(L),cs=Math.cos(s),ss=Math.sin(s),cw=Math.cos(w),sw=Math.sin(w);
  function m(v){var x=v[0]*cw-v[2]*sw,z=v[0]*sw+v[2]*cw,y=v[1]*cs-z*ss,q=v[1]*ss+z*cs;return [x*cL+y*sL,-x*sL+y*cL,q]}
  return {F:m([1,0,0]),U:m([0,1,0]),S:m([0,0,1])};
}
function loc(R,v,o){return add(add(add(o||[0,0,0],R.F,v[0]),R.U,v[1]),R.S,v[2])}
/* membro por ângulos: [à frente, para o lado, giro, dobra]. sg: 1 perto, -1 longe. dir: 1 braço, -1 perna */
function fk(R,o,q,l1,l2,sg,dir){
  var a=q[0]*RAD,b=q[1]*RAD,r=q[2]*RAD,e=q[3]*RAD,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cr=dir*Math.cos(r),sr=dir*Math.sin(r);
  var y=sr*sb,u=loc(R,[sa*cb,-ca*cb,sg*sb]),f=loc(R,[cr*ca-y*sa,cr*sa+y*ca,sg*sr*cb]);
  var m=add(o,u,l1),d=add([u[0]*Math.cos(e),u[1]*Math.cos(e),u[2]*Math.cos(e)],f,Math.sin(e));
  return {m:m,e:add(m,d,l2),u:u,f:f,d:d,k:e};
}
/* membro por destino: a mão ou o pé fica em T e a junta do meio aponta para P */
function ik(o,T,P,l1,l2){
  var v=sub(T,o),L=len(v),n=nrm(v),c=Math.min(Math.max(L,Math.abs(l1-l2)+.01),l1+l2-.001),x=(l1*l1+c*c-l2*l2)/(2*c),h=Math.sqrt(Math.max(0,l1*l1-x*x)),q=nrm(perp(P,n));
  var m=add(add(o,n,x),q,h),e=add(o,n,c),u=nrm(sub(m,o)),d=nrm(sub(e,m)),g=perp(d,u);
  return {m:m,e:e,u:u,f:len(g)>.02?nrm(g):nrm(perp([-q[0],-q[1],-q[2]],u)),d:d,q:q,k:Math.acos(Math.max(-1,Math.min(1,dot(u,d)))),er:Math.abs(L-c)};
}
function sm(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
/* da pose (números) para as juntas (pontos) */
function solve(P){
  var J={},pf=frame(P.L,P.s,P.w),cf=frame(P.L2,P.s2,P.w2),hf=frame(P.L2+P.hd,P.s2,P.w2);
  J.pf=pf;J.cf=cf;J.p=P.h;J.w=add(P.h,pf.U,B.t1);J.s=add(add(J.w,cf.U,B.t2+P.sh),cf.F,P.pr);J.h=add(J.s,hf.U,B.hd);J.er=J.ec=J.ep=0; /* quanto faltou para a mão, a mão no chão e o pé chegarem ao ponto */
  [['n',1],['f',-1]].forEach(function(z){
    var k=z[0],sg=z[1],o=add(add(J.s,cf.S,sg*B.sw),cf.U,-1.5),q,R,t,e,g,i;
    function pick(l){var m,x;for(m=0;m<l.length;m++)if(x=P[l[m]+k]){M=l[m];return x}for(m=0;m<l.length;m++)if(x=P[l[m]]){M=l[m];return x}}
    var M;J['s'+k]=o;q=pick('avtc');
    if(M==='a')R=fk(cf,o,q,B.ua,B.fa,sg,1);
    else if(M==='v')R=fk(frame(0,0,P.w2),o,q,B.ua,B.fa,sg,1);
    else{
      if(M==='t')t=[q[0],q[1],P['t'+k]?q[2]:sg*q[2]];
      else t=loc(cf,[q[0],q[1],sg*q[2]],J.s);
      R=ik(o,t,loc(cf,[q[3],q[4],M==='t'&&P['t'+k]?q[5]:sg*q[5]]),B.ua,B.fa);J.er=Math.max(J.er,R.er);if(t[1]<4)J.ec=Math.max(J.ec,R.er);
    }
    J['e'+k]=R.m;J['h'+k]=R.e;J['a'+k]=R;
    o=add(J.p,pf.S,sg*B.hw);J['j'+k]=o;
    q=pick('gf');
    if(M==='g')R=fk(pf,o,q,B.th,B.sh,sg,-1);
    else{/* o joelho aponta sempre para a frente do quadril; o último número só abre para os lados */
      t=[q[0],q[1],P['f'+k]?q[2]:sg*q[2]];e=nrm(sub(t,o));R=ik(o,t,add(nrm(crs(pf.S,e)),pf.S,(P['f'+k]?q[5]:sg*q[5])/Math.sqrt(q[3]*q[3]+q[4]*q[4])),B.th,B.sh);J.ep=Math.max(J.ep,R.er)}
    J['k'+k]=R.m;J['f'+k]=R.e;J['l'+k]=R;
    /* ponta do pé: deitada no chão quando apoiado; com q, ângulo escolhido (0 = 90° com a canela, 90 = esticada) */
    e=add([-R.f[0]*Math.cos(R.k),-R.f[1]*Math.cos(R.k),-R.f[2]*Math.cos(R.k)],R.u,Math.sin(R.k));
    q=P['q'+k]!=null?P['q'+k]:P.q;i=P['o'+k]!=null?P['o'+k]:P.o;
    /* rumo do pé no chão: para onde o corpo olha, abrindo junto com o joelho */
    g=add([pf.F[0]-pf.U[0]*pf.F[1],0,pf.F[2]-pf.U[2]*pf.F[1]],[pf.S[0],0,pf.S[2]],Math.max(-1.2,Math.min(1.2,dot(R.q||[-R.f[0],-R.f[1],-R.f[2]],pf.S))));g=nrm(g);
    if(i!=null)e=add([0,Math.sin(i*RAD),0],g,Math.cos(i*RAD));
    else if(q!=null)e=add([e[0]*Math.cos(q*RAD),e[1]*Math.cos(q*RAD),e[2]*Math.cos(q*RAD)],R.d,Math.sin(q*RAD));
    else{i=1-sm(R.e[1],5,16);if(i>0)e=nrm(add([e[0]*(1-i),e[1]*(1-i),e[2]*(1-i)],g,i))}
    J['t'+k]=add(R.e,e,B.ft);
  });
  J.hm=mid(J.hn,J.hf);J.am=mid(J.fn,J.ff);J.km=mid(J.kn,J.kf);
  return J;
}
/* ---------- quadros ---------- */
var DEF={L:0,s:0,w:0,hd:0,sh:0,pr:0,h:[0,71,0]};
function norm(k,d){
  var o={},x;for(x in DEF)o[x]=DEF[x];for(x in d.c||{})o[x]=d.c[x];for(x in k||{})o[x]=k[x];
  for(x in o)if(o[x]==null)delete o[x];
  if(o.L2==null)o.L2=o.L;if(o.s2==null)o.s2=o.s;if(o.w2==null)o.w2=o.w;
  if(!o.a&&!o.v&&!o.t&&!o.c)o.a=[4,6,0,8];
  if(!o.g&&!o.f)o.f=[0,3.5,5.5];
  for(x in o)if(/^f[nf]?$/.test(x)&&o[x].length<6)o[x]=o[x].slice(0,3).concat([1,.05,x==='ff'?-.12:.12]);
  for(x in o)if(/^[tc][nf]?$/.test(x)&&o[x].length<6)o[x]=o[x].slice(0,3).concat([-.5,-1,x==='tf'?-.5:.5]);
  return o;
}
function mixp(a,b,t){
  var o={},x,i,p,q;for(x in a){p=a[x];q=b[x];if(q==null)q=p;if(p&&p.length){o[x]=[];for(i=0;i<p.length;i++)o[x].push(lerp(p[i],q[i],t))}else o[x]=p==null?p:lerp(p,q,t)}
  return o;
}
function get(id){
  if(G[id])return G[id];
  var d=FIGS[id]||FIGS[ALIAS[id]];if(!d)return null;
  if(typeof d==='function')d=d();
  var g={d:d,K:(d.k||[{}]).map(function(k){return norm(k,d)}),y:d.y||-24,x:d.x==null?9:d.x,n:(d.k||[]).length,T:d.T||(d.k&&d.k.length>2?1150*d.k.length:2500)};
  g.K.forEach(function(k){g.K.forEach(function(z){for(var x in z)if(k[x]==null)k[x]=z[x]})});
  return G[id]=g;
}
/* ph: volta do ciclo, de 0 a 1 */
function pose(g,ph){
  ph-=Math.floor(ph);
  if(g.d.fn)return norm(g.d.fn(ph),g.d);
  if(g.n<2)return g.K[0];
  if(g.n===2)return mixp(g.K[0],g.K[1],(1-Math.cos(2*PI*ph))/2);
  var z=ph*g.n,i=Math.floor(z)%g.n,f=z-Math.floor(z);
  return mixp(g.K[i],g.K[(i+1)%g.n],g.d.lin?f:(1-Math.cos(PI*f))/2);
}
function cam(g){
  var y=g.y*RAD,x=g.x*RAD,c=Math.cos(y),s=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x);
  return function(p){var d=-p[0]*s+p[2]*c;return [p[0]*c+p[2]*s,-(p[1]*cx-d*sx),d*cx+p[1]*sx]};
}
/* ---------- aparelhos ---------- */
/* cada peça vira um pedaço de desenho com profundidade; E junta tudo de um quadro */
var FLOOR=150.5;
function at(E,p){
  var J=E.J,q;if(typeof p!=='string')return p.o?at2(E,p):p;
  if(q=J[p])return q;
  if(p==='nuca')return loc(J.cf,[-8,-1,0],J.s);
  if(p==='rack')return loc(J.cf,[9.5,-1,0],J.s);
  if(p==='colo')return loc(J.pf,[11,3,0],J.p);
  return J.s;
}
function at2(E,p){return loc(p.r==='p'?E.J.pf:p.r==='w'?frame(0,0,0):E.J.cf,p.o,at(E,p.p))}
function seg(E,a,b,col,w,z,cap){
  var p=E.V(a),q=E.V(b);E.ad(p,w/2);E.ad(q,w/2);
  E.L.push({z:z==null?(p[2]+q[2])/2:z,f:function(c){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap=cap||'round';c.stroke()}});
}
function hull(P){
  P=P.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});var l=[],u=[],i;
  function cr(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])}
  for(i=0;i<P.length;i++){while(l.length>1&&cr(l[l.length-2],l[l.length-1],P[i])<=0)l.pop();l.push(P[i])}
  for(i=P.length-1;i>=0;i--){while(u.length>1&&cr(u[u.length-2],u[u.length-1],P[i])<=0)u.pop();u.push(P[i])}
  l.pop();u.pop();return l.concat(u);
}
/* bloco: centro, [comprimento, altura, largura], ângulo no plano do corpo */
function box(E,c0,d,an,col,z,top){
  var R=frame(-(an||0),0,0),P=[],T=[],i,q;
  for(i=0;i<8;i++){q=E.V(loc(R,[(i&1?1:-1)*d[0]/2,(i&2?1:-1)*d[1]/2,(i&4?1:-1)*d[2]/2],c0));P.push(q);if(i&2)T.push(q);E.ad(q,1.5)}
  var H=hull(P),U=hull(T),k=E.K;
  function pl(c,h){c.beginPath();h.forEach(function(p,j){j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath()}
  E.L.push({z:z==null?-80:z,f:function(c){pl(c,H);c.fillStyle=c.strokeStyle=col||k.pr2;c.lineWidth=2.4;c.fill();c.stroke();if(top!==0){pl(c,U);c.fillStyle=k.pr;c.fill()}}});
}
/* disco (anilha, roda): centro, eixo, raio */
function disc(E,c0,n,r,o){
  o=o||{};n=nrm(n);var p=E.V(c0),q=E.V(add(c0,n,1)),dx=q[0]-p[0],dy=q[1]-p[1],m=Math.sqrt(Math.max(0,1-dx*dx-dy*dy)),an=Math.atan2(dy,dx),K=E.K,R=E.R;E.ad(p,r+1);
  E.L.push({z:p[2]+(o.z||0),f:function(c){
    function el(k,f,st,w){c.beginPath();c.ellipse(p[0],p[1],Math.max(r*k*m,1.7),r*k,an,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=w;c.stroke()}}
    if(o.ring){el(1,null,o.col||K.pr,o.w||2.6);return}
    E.cut(c,function(){c.beginPath();c.ellipse(p[0],p[1],Math.max(r*m,1.7)+1.2,r+1.2,an,0,2*PI)});
    el(1,o.col||R);if(m>.3&&!o.liso){el(.64,null,'rgba(255,255,255,.36)',1);el(.22,'rgba(255,255,255,.85)')}
  }});
}
function ball(E,c0,r,o){
  o=o||{};var p=E.V(c0);E.ad(p,r+1);
  E.L.push({z:p[2]+(o.z||0),f:function(c){
    if(o.cut)E.cut(c,function(){c.beginPath();c.arc(p[0],p[1],r+1.2,0,2*PI)});
    c.beginPath();c.arc(p[0],p[1],r,0,2*PI);c.fillStyle=o.col||E.K.pr;c.fill();
    c.beginPath();c.ellipse(p[0],p[1],r*.98,r*.42,-.35,0,2*PI);c.moveTo(p[0]+r*.42,p[1]);c.ellipse(p[0],p[1],r*.42,r*.98,-.35,0,2*PI);c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1;c.stroke();
    c.beginPath();c.arc(p[0]-r*.35,p[1]-r*.4,r*.22,0,2*PI);c.fillStyle='rgba(255,255,255,.22)';c.fill();
  }});
}
function path(E,P,col,w,z){
  var Q=P.map(function(p){var q=E.V(p);E.ad(q,w/2);return q}),d=0;Q.forEach(function(q){d+=q[2]/Q.length});
  E.L.push({z:z==null?d:z,f:function(c){c.beginPath();Q.forEach(function(q,i){i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}});
}
function hands(o){return o.m==='n'?['n']:o.m==='f'?['f']:['n','f']}
var PR={
  /* barra: hl metade do comprimento, r anilha, em: onde fica (mãos, nuca, colo...), ez barra W, seca sem anilha */
  barra:function(E,o){
    var J=E.J,c=o.em?at(E,o.em):o.m?J['h'+o.m]:J.hm,d=sub(J.hn,J.hf),n=o.n||(o.em||o.m||len(d)<7?J.cf.S:nrm(d)),h=o.hl||31,r=o.r==null?8.5:o.r,K=E.K,i,a,b,w=o.ez||o.seca?2.5:2.9;
    if(o.ez){var u=nrm(crs(n,E.J.an.d)),z=[-h,-11,-7,-2.5,2.5,7,11,h],y=[0,0,2.2,-1.5,-1.5,2.2,0,0];for(i=0;i<7;i++)seg(E,add(add(c,n,z[i]),u,y[i]),add(add(c,n,z[i+1]),u,y[i+1]),K.bar,w)}
    else for(i=0;i<4;i++){if(o.meio&&(i===1||i===2))continue;a=-h+i*h/2;b=a+h/2;seg(E,add(c,n,a),add(c,n,b),K.bar,w)}
    if(r)[-1,1].forEach(function(g){if(!o.lado||o.lado===g)disc(E,add(c,n,g*(h-3)),n,r)});
  },
  /* Smith: a mesma barra, presa em dois trilhos */
  smith:function(E,o){
    var c=o.em?at(E,o.em):E.J.hm,K=E.K;PR.barra(E,Object.assign({r:6.5,hl:31},o));
    [-24,24].forEach(function(z){seg(E,[c[0],0,z],[c[0],o.top||134,z],K.pr2,3.4,z>0?z-6:-90);seg(E,[c[0],c[1]-3.5,z],[c[0],c[1]+3.5,z],K.pr,6.5,z>0?z-5:-89)});
  },
  /* halter: e = eixo do cabo: z (para os lados), f (à frente), x (de pé quando o braço dobra), ou vetor */
  halter:function(E,o){
    hands(o).forEach(function(k){
      var J=E.J,A=J['a'+k],p=J['h'+k],e=o.e||'z',v=e==='z'?perp(J.cf.S,A.d):e==='f'?perp(J.cf.F,A.d):e==='x'?crs(J.cf.S,A.d):e==='u'?perp(J.cf.U,A.d):e,q;
      if(o.e2!=null){q=typeof o.e2==='string'?({z:perp(J.cf.S,A.d),x:crs(J.cf.S,A.d),f:perp(J.cf.F,A.d)})[o.e2]:o.e2;if(dot(v,q)<0)q=[-q[0],-q[1],-q[2]];var t=o.gt?o.gt(E.ph):0;v=add([v[0]*(1-t),v[1]*(1-t),v[2]*(1-t)],nrm(q),t)}
      if(len(v)<.2)v=J.cf.F;v=nrm(v);p=o.p?at(E,o.p):add(p,A.d,1);
      var s=o.g||1,far=E.dim===k;
      seg(E,add(p,v,-5*s),add(p,v,5*s),E.K.bar,2.6,E.V(p)[2]+1);
      [-1,1].forEach(function(g){var c=add(p,v,g*6*s),a=E.V(add(c,v,-1.7*s)),b=E.V(add(c,v,1.7*s));E.ad(a,5*s);E.ad(b,5*s);
        E.L.push({z:Math.max(E.V(p)[2],0)*.3+a[2]*.7+2,f:function(x){E.cut(x,function(){x.beginPath();cap(x,a,b,5.3*s,5.3*s)});x.beginPath();cap(x,a,b,4.2*s,4.2*s);x.fillStyle=far?E.RF:E.R;x.fill()}})});
    });
  },
  /* kettlebell: d = para onde a bola fica: b (pendurada), r (no antebraço), c (de cabeça para baixo) */
  kb:function(E,o){
    hands(o).forEach(function(k){
      if(o.junto&&k==='f')return;
      var J=E.J,A=J['a'+k],p=o.junto?J.hm:J['h'+k],d=o.d||'b',v=d==='b'?[0,-1,0]:d==='c'?[0,1,0]:d==='m'?nrm(add(A.d,[0,-1,0],.5)):nrm(add([-A.d[0],-A.d[1],-A.d[2]],J.cf.F,-.75)),c=add(p,v,8.5),q=E.V(c),h=E.V(p),far=E.dim===k;E.ad(q,8);
      E.L.push({z:q[2]+(d==='r'&&!far?14:1),f:function(x){var dx=q[0]-h[0],dy=q[1]-h[1],l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l*4,ny=dx/l*4;
        x.beginPath();x.moveTo(q[0]+nx,q[1]+ny);x.lineTo(h[0]+nx*.8,h[1]+ny*.8);x.lineTo(h[0]-nx*.8,h[1]-ny*.8);x.lineTo(q[0]-nx,q[1]-ny);x.strokeStyle=E.K.bar;x.lineWidth=2.6;x.stroke();
        E.cut(x,function(){x.beginPath();x.arc(q[0],q[1],7.6,0,2*PI)});x.beginPath();x.arc(q[0],q[1],6.6,0,2*PI);x.fillStyle=far?E.RF:E.R;x.fill();x.beginPath();x.arc(q[0]-2,q[1]-2.2,1.5,0,2*PI);x.fillStyle='rgba(255,255,255,.4)';x.fill()}});
    });
  },
  /* anilha solta */
  anilha:function(E,o){disc(E,at(E,o.em||'hm'),o.n==='f'?E.J.cf.F:o.n==='u'?E.J.cf.U:o.n||E.J.cf.S,o.r||9.5,{z:o.z==null?3:o.z})},
  /* cabo com polia: de = ponto fixo, a = onde prende; torre desenha a coluna; pega: barra, corda, v ou nada */
  cabo:function(E,o){
    var K=E.K,d=o.de,l=o.a||'hm',J=E.J,y=d[1];if(typeof l==='string'||!l.length||typeof l[0]==='number')l=[l];
    if(o.torre!==0&&o.torre!=null||o.torre==null){var tx=d[0]+(o.tx==null?(d[0]>0?5:-5):o.tx);seg(E,[tx,0,d[2]],[tx,Math.max(y+6,o.torre||128),d[2]],K.pr2,5,-85);seg(E,[tx-9,0,d[2]],[tx+9,0,d[2]],K.pr2,4,-86);disc(E,d,[0,0,1],3.4,{col:K.pr,z:-84-E.V(d)[2]})}
    l.forEach(function(a){seg(E,d,at(E,a),K.cab,1.7)});
    if(o.pega==='barra')PR.barra(E,{r:0,hl:o.hl||17,seca:1});
    if(o.pega==='corda')['n','f'].forEach(function(k){var h=J['h'+k];seg(E,at(E,l[0]),h,K.bar,2.6);disc(E,add(h,J['a'+k].d,3.5),[1,0,0],2.3,{col:K.bar})});
    if(o.pega==='v')['n','f'].forEach(function(k){seg(E,at(E,l[0]),J['h'+k],K.bar,2.6)});
  },
  /* elástico: passa pelos pontos */
  elastico:function(E,o){path(E,o.p.map(function(p){return at(E,p)}),E.K.ela,o.w||2.8,o.z)},
  /* linhas e blocos do aparelho */
  linha:function(E,o){path(E,o.p.map(function(p){return at(E,p)}),o.c?E.K[o.c]:E.K.pr2,o.w||4.6,o.z==null?-82:o.z==='a'?null:o.z)},
  bloco:function(E,o){box(E,at(E,o.c),o.d,o.an,o.cor?E.K[o.cor]:null,o.z,o.top)},
  roda:function(E,o){disc(E,at(E,o.c),o.n||[0,0,1],o.r||10,{ring:!o.cheia,col:E.K.pr,liso:o.cheia,z:o.z||0,w:o.w})},
  bola:function(E,o){ball(E,at(E,o.c),o.r||22,{z:o.z,cut:o.cut,col:o.cor==='R'?E.R:null})},
  parede:function(E,o){var h=o.alt||132;box(E,[o.x,h/2,0],[5,h,o.l||34],0,null,o.z,0)},
  degrau:function(E,o){box(E,[o.x,o.y/2,0],[o.l||26,o.y,o.w||26],0)},
  /* banco que acompanha o tronco: enc = comprimento do encosto, ass = assento à frente do quadril */
  banco:function(E,o){
    var J=E.g.K[0],L=o.L==null?J.L:o.L,h=o.h||J.h,R=frame(L,0,0),b=o.enc==null?46:o.enc,g=o.gap==null?11:o.gap,s=o.ass==null?18:o.ass,K=E.K,w=o.w||18,p,q,a,sa=o.sa||0;
    if(b){p=loc(R,[-g,b/2-4+(o.sobe||0),0],h);box(E,p,[b,4,w],90-L,null,-80);}
    var S0=[h[0]-(L<-60?6:9),h[1]-g+(L<-60?0:.5),0],S1=add(S0,[Math.cos(sa*RAD),Math.sin(sa*RAD),0],s+9);
    if(s)box(E,mid(S0,S1),[s+9,4,w],sa,null,-79);
    q=b?loc(R,[-g-1,b*.72,0],h):S0;a=s?mid(S0,S1,b?.75:.85):S0;
    if(o.pe!==0){seg(E,[q[0],q[1],0],[q[0]-(o.abre||0),1.5,0],K.pr2,4.6,-90);seg(E,a,[a[0],1.5,0],K.pr2,4.6,-90);if(L>-60||o.trave)seg(E,[q[0]-(o.abre||0),1.5,0],[a[0],1.5,0],K.pr2,4.2,-91)}
  },
  chaoagua:function(E,o){var y=o.y,i,P=[];for(i=0;i<=24;i++)P.push([-70+i*140/24,y+Math.sin(i*1.05+E.ph*2*PI)*1.8,14]);path(E,P,E.K.agua,2.4,60)}
};
/* ---------- desenho ---------- */
var SK={
 d:{hi:'#ffffff',lo:'#b9b3b8',far:'#7d7880',m1:'#ff9a6b',m2:'#e5281f',mf:'#97342c',pr:'#6b6870',pr2:'#4f4c54',bar:'#a9a4ac',cab:'#8d8890',mao:'#f1eef0',ela:'#ffc04d',agua:'#5fb4e8',fl:'rgba(255,255,255,.12)',tr:'255,106,72'},
 l:{hi:'#4a4a52',lo:'#121216',far:'#96939b',m1:'#ff7a55',m2:'#d3221a',mf:'#e2948b',pr:'#c3bfc4',pr2:'#a09ba1',bar:'#77727a',cab:'#8d888e',mao:'#2b2b31',ela:'#e08a00',agua:'#3a8fc4',fl:'rgba(0,0,0,.11)',tr:'240,84,52'},
 r:{hi:'#ffffff',lo:'#ffe3da',far:'#ff9f88',m1:'#5a0c12',m2:'#2c0508',mf:'#7d1a1c',pr:'#8c1016',pr2:'#7a0c12',bar:'#ffd0c4',cab:'#ffb3a2',mao:'#fff3ef',ela:'#ffd98a',agua:'#bfe4ff',fl:'rgba(255,255,255,.2)',tr:'255,255,255'}};
function cap(c,a,b,r1,r2){
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);
  if(L<.6||L<=Math.abs(r1-r2)){var g=r1>r2,o=g?a:b,r=g?r1:r2;c.moveTo(o[0]+r,o[1]);c.arc(o[0],o[1],r,0,2*PI);c.closePath();return}
  var an=Math.atan2(dy,dx),q=Math.acos(Math.max(-1,Math.min(1,(r1-r2)/L)));
  c.moveTo(a[0]+Math.cos(an+q)*r1,a[1]+Math.sin(an+q)*r1);c.arc(a[0],a[1],r1,an+q,an-q+2*PI);c.arc(b[0],b[1],r2,an-q,an+q);c.closePath();
}
/* junta tudo o que aparece num quadro. c nulo = só medir */
function scene(g,ph,grp,K,R,RF,Bd,ad){
  var J=solve(pose(g,ph)),V=cam(g),E={g:g,J:J,V:V,K:K,R:R,RF:RF,L:[],ph:ph,ad:ad},S=V(J.cf.S)[2]-V([0,0,0])[2],Sp=V(J.pf.S)[2]-V([0,0,0])[2];
  E.dim=S>.5?'f':S<-.5?'n':'';E.dimp=Sp>.5?'f':Sp<-.5?'n':'';
  E.cut=function(c,p,st){c.globalCompositeOperation='destination-out';p();c.fillStyle='#000';c.fill();if(st){c.strokeStyle='#000';c.lineWidth=st;c.stroke()}c.globalCompositeOperation='source-over'};
  if(g.d.m)grp=g.d.m;
  function on(){for(var z=0;z<arguments.length;z++)if(arguments[z]===grp)return true;return false}
  function duo(z,A,b,c0,ft,r,f1,f2){
    A=V(A);b=V(b);c0=V(c0);ft=ft&&V(ft);ad(A,r[0]);ad(b,r[1]);ad(c0,r[3]+1);if(ft)ad(ft,3);
    E.L.push({z:z,f:function(c){
      /* contorno: o mesmo desenho um pouco maior, apagado antes (mais leve que traçar a borda) */
      E.cut(c,function(){c.beginPath();cap(c,A,b,r[0]+1.5,r[1]+1.5);cap(c,b,c0,r[2]+1.5,r[3]+1.5);if(ft)cap(c,c0,ft,4.5,4.1)});
      c.beginPath();cap(c,b,c0,r[2],r[3]);if(ft)cap(c,c0,ft,3,2.6);if(f1!==f2){c.fillStyle=f2;c.fill();c.beginPath()}
      cap(c,A,b,r[0],r[1]);c.fillStyle=f1;c.fill()}});
  }
  var mb=on('biceps','triceps'),mt=on('quadriceps','posterior'),mp=on('panturrilha'),me=on('antebraco'),zt=(V(J.p)[2]+V(J.s)[2])/2;
  ['n','f'].forEach(function(k){
    var dA=E.dim===k,dL=E.dimp===k,a=J['s'+k],b=J['e'+k],h=J['h'+k];
    E['zb'+k]=V(a)[2]*.35+V(b)[2]*.35+V(h)[2]*.3+(dA?-3:3);duo(E['zb'+k],a,b,h,null,[5.7,4.4,4.4,3.5],mb?(dA?RF:R):dA?K.far:Bd,me?(dA?RF:R):dA?K.far:Bd);
    a=J['j'+k];b=J['k'+k];h=J['f'+k];
    duo(V(a)[2]*.35+V(b)[2]*.35+V(h)[2]*.3+(dL?-3:0),a,b,h,J['t'+k],[7.6,5.4,5.4,3.6],mt?(dL?RF:R):dL?K.far:Bd,mp?(dL?RF:R):dL?K.far:Bd);
  });
  /* tronco */
  var sn=V(add(J.s,J.cf.S,6.2)),sf=V(add(J.s,J.cf.S,-6.2)),ch=V(add(J.s,J.cf.U,-6)),w=V(J.w),p=V(J.p),pn=V(add(J.p,J.pf.S,2.4)),pf=V(add(J.p,J.pf.S,-2.4)),hd=V(J.h);
  ad(sn,7);ad(sf,7);ad(p,8);ad(hd,10.4);
  function trunk(c,m){cap(c,sn,sf,6.6+m,6.6+m);cap(c,sn,w,6.6+m,7.4+m);cap(c,sf,w,6.6+m,7.4+m);cap(c,ch,w,8.8+m,8.2+m);cap(c,w,pn,8.1+m,7.4+m);cap(c,w,pf,8.1+m,7.4+m)}
  E.L.push({z:zt,f:function(c){
    E.cut(c,function(){c.beginPath();trunk(c,1.5)});c.beginPath();trunk(c,0);c.fillStyle=Bd;c.fill();
    if(on('peito','costas')){c.beginPath();cap(c,sn,sf,6.6,6.6);cap(c,sn,w,6.6,6.5);cap(c,sf,w,6.6,6.5);cap(c,ch,mid(ch,w,.8),8.8,8.2);c.fillStyle=R;c.fill()}
    if(on('abdomen')){c.beginPath();cap(c,mid(ch,w,.75),mid(w,p,.75),8.4,8);c.fillStyle=R;c.fill()}
  }});
  if(on('gluteos')){var gl=V(add(J.p,J.pf.F,-2.5));E.L.push({z:Math.max(V(J.jn)[2],V(J.jf)[2])+20,f:function(c){c.beginPath();c.arc(gl[0],gl[1],8.8,0,2*PI);c.fillStyle=R;c.fill()}})}
  if(on('ombros'))['n','f'].forEach(function(k){var o=V(J['s'+k]),dA=E.dim===k;E.L.push({z:E['zb'+k]+.4,f:function(c){c.beginPath();c.arc(o[0],o[1],6.7,0,2*PI);c.fillStyle=dA?RF:R;c.fill()}})});
  E.L.push({z:hd[2]*.5+zt*.5+.5+(g.d.cz||0),f:function(c){E.cut(c,function(){c.beginPath();c.arc(hd[0],hd[1],11.6,0,2*PI)});c.beginPath();c.arc(hd[0],hd[1],10.2,0,2*PI);c.fillStyle=Bd;c.fill()}});
  function put(o){if(typeof o==='function')o=o(E);if(typeof o==='string')o=[o,{}];if(!o)return;if(typeof o[0]!=='string')o.forEach(put);else PR[o[0]](E,o[1]||{})}
  (g.d.p||[]).forEach(put);
  E.L.forEach(function(o,i){o.i=i});
  E.L.sort(function(a,b){return a.z-b.z||a.i-b.i});
  return E;
}
/* medidas de cada boneco, calculadas uma vez */
function geo(a){
  var g=get(a);if(!g)return null;if(g.box)return g;
  var x0=999,y0=999,x1=-999,y1=-999,i,ks=[],n=g.n===2||g.n<2&&!g.d.fn?9:25,mv={};
  function ad(p,r){x0=Math.min(x0,p[0]-r);y0=Math.min(y0,p[1]-r);x1=Math.max(x1,p[0]+r);y1=Math.max(y1,p[1]+r)}
  for(i=0;i<n;i++)ks.push(scene(g,n===9?i/16:i/24,'',SK.d,0,0,0,ad));
  /* rastro: segue o que mais se mexe */
  ['hn','fn','p','s'].forEach(function(j){var m=0;ks.forEach(function(e){m=Math.max(m,len(sub(e.J[j],ks[0].J[j])))});mv[j]=m*(j==='hn'?1.6:j==='fn'?1.3:1)});
  var key=g.d.r||Object.keys(mv).sort(function(a,b){return mv[b]-mv[a]})[0],V=cam(g);
  g.tr=[];if(key!==0)for(i=0;i<=48;i++)g.tr.push(V(solve(pose(g,i/48))[key]));
  /* sombra no chão, embaixo do corpo */
  var X0=999,X1=-999,Z=0,X=0,m=0;ks.forEach(function(e){['p','s','fn','ff','hn','hf'].forEach(function(j){var q=e.J[j],v=V([q[0],0,q[2]]);X0=Math.min(X0,v[0]);X1=Math.max(X1,v[0]);X+=q[0];Z+=q[2];m++})});
  g.fy=V([X/m,0,Z/m])[1];g.sx=(X0+X1)/2;g.sw=(X1-X0)/2+14;y1=Math.max(y1,g.fy+5);
  g.box=[x0-3,y0-3,x1-x0+6,y1-y0+5];
  return g;
}
/* desenha no instante t (0 a 1, ida) ou na fase ph do ciclo (ida e volta) */
function paint(c,a,g,W,H,o){
  var M=geo(a);if(!M)return;
  var K=SK[o.skin]||SK.d,ph=o.ph!=null?o.ph:Math.acos(1-2*Math.max(0,Math.min(1,o.t||0)))/(2*PI),x=M.box[0],y=M.box[1],w=M.box[2],h=M.box[3],k=Math.max(w/W,h/H),nw=W*k,nh=H*k,i;
  x-=(nw-w)/2;y-=nh-h;
  c.save();c.scale(1/k,1/k);c.translate(-x,-y);c.lineJoin='round';
  function grad(c1,c2){var q=c.createLinearGradient(x+nw*.25,y,x+nw*.7,y+nh);q.addColorStop(0,c1);q.addColorStop(1,c2);return q}
  var E=scene(M,ph,g,K,o.skin==='r'?K.m2:grad(K.m1,K.m2),K.mf,grad(K.hi,K.lo),function(){});
  if(!M.d.sem){c.beginPath();c.ellipse(M.sx,M.fy,Math.min(M.sw,86),Math.max(4.2,Math.min(M.sw,86)*Math.sin(M.x*RAD)*.62),0,0,2*PI);c.fillStyle=K.fl;c.fill()}
  var back=0;
  function trail(){
    if(!o.trail||o.ph==null||!M.tr.length)return;
    var n=14,sp=.17,pp=function(f){f=(f-Math.floor(f))*48;var z=Math.min(47,Math.floor(f));return [lerp(M.tr[z][0],M.tr[z+1][0],f-z),lerp(M.tr[z][1],M.tr[z+1][1],f-z)]},p0=pp(ph-sp),p1;c.lineCap='round';
    for(i=1;i<=n;i++){p1=pp(ph-sp*(1-i/n));c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.strokeStyle='rgba('+K.tr+','+(.6*Math.pow(i/n,1.6)).toFixed(3)+')';c.lineWidth=3+3.5*i/n;c.stroke();p0=p1}
  }
  E.L.forEach(function(q){if(!back&&q.z>-70){back=1;trail()}q.f(c)});
  c.restore();if(M.d.pg)pega(c,M.d.pg==='g'?(ph>.2&&ph<.7?M.d.pg2||'p':M.d.pg2==='s'?'p':'s'):M.d.pg,W,H,K);
}
/* detalhe da pegada, no canto: polegares para fora = palma para cima; para dentro = palma para baixo */
function pega(c,m,W,H,K){
  var r=Math.max(9.5,Math.min(W,H)*.15),x=W-r-2,y=r+2,u=r/10,s=m==='s'?1:-1;
  c.save();c.translate(x,y);c.scale(u,u);c.beginPath();c.arc(0,0,10,0,2*PI);c.fillStyle=K.fl;c.fill();c.lineCap='round';
  c.beginPath();c.moveTo(-8.6,0);c.lineTo(8.6,0);c.strokeStyle=K.m1;c.lineWidth=1.7;c.stroke();
  [-1,1].forEach(function(z){var a=z*3.7,o=z*s;
    c.fillStyle=c.strokeStyle=K.hi;c.beginPath();c.moveTo(a-1.9,3);c.lineTo(a+1.9,3);c.lineTo(a+1.5,8);c.lineTo(a-1.5,8);c.closePath();c.fill();
    c.beginPath();cap(c,[a-.7,-.3],[a+.7,-.3],2.5,2.5);c.fill();c.beginPath();cap(c,[a-.6,2],[a+.6,2],2,2);c.fill();
    c.beginPath();c.moveTo(a+o*2,1);c.lineTo(a+o*4,-2.3);c.lineWidth=1.8;c.stroke();
    if(s>0){c.strokeStyle=K.lo==='#121216'?'#8a8a94':'#6b6169';c.lineWidth=.6;[-1.5,0,1.5].forEach(function(q){c.beginPath();c.moveTo(a+q,-1.8);c.lineTo(a+q,.9);c.stroke()})}});
  c.restore();
}

/* ---------- animação ---------- */
var items=[],raf=0,last=0,io=null,mo=null,light=false,DPR=1,slow=0,lento=false,odd=false;
function tema(){
  var v=DOC.documentElement.getAttribute('data-theme');light=v==='light';
  if(!v){try{light=matchMedia('(prefers-color-scheme: light)').matches}catch(e){}}
}
function addEl(el){
  if(el._mt)return;
  var W=+el.getAttribute('data-w')||72,H=+el.getAttribute('data-h')||54,big=W>=120;
  DPR=Math.min(window.devicePixelRatio||1,big?2.5:2.25);
  el.width=Math.round(W*DPR);el.height=Math.round(H*DPR);
  var it=el._mt={el:el,c:el.getContext&&el.getContext('2d'),a:el.getAttribute('data-a'),g:el.getAttribute('data-g')||'',s:el.getAttribute('data-s'),W:W,H:H,k:el.width/W,big:big,vis:!io};
  if(!it.c)return;items.push(it);
  /* os miúdos de uma lista longa só são desenhados quando aparecem na tela */
  if(big||!io)draw(it,last||performance.now());if(io)io.observe(el);
}
function draw(it,ts){
  it.d=1;
  var q=get(it.a),T=(q?q.T:2500)*(RM?2:1),ph=(ts%T)/T,c=it.c;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,it.el.width,it.el.height);c.scale(it.k,it.k);
  paint(c,it.a,it.g,it.W,it.H,{ph:ph,trail:it.big,skin:it.s||(light?'l':'d')});
}
function scan(){
  items=items.filter(function(it){if(it.el.isConnected)return true;if(io)io.unobserve(it.el);return false});
  var L=DOC.querySelectorAll('canvas.fig'),i;for(i=0;i<L.length;i++)addEl(L[i]);
  /* com janela aberta por cima, só o que está nela se mexe */
  var top=DOC.querySelector('.rest')||DOC.querySelector('.modal');
  items.forEach(function(it){it.on=!top||top.contains(it.el)});
  if(items.length&&!raf)raf=requestAnimationFrame(tick);
}
function tick(ts){
  raf=0;if(DOC.hidden)return;
  var dt=ts-last,n=0,i,it;
  /* celular lento: se os quadros atrasam por alguns segundos, os miúdos passam a 15 por segundo e o desfoque do vidro sai */
  if(dt>0&&dt<250){slow=slow*.97+dt*.03;if(!lento&&slow>30&&++addEl.n>90){lento=true;DOC.documentElement.classList.add('lento')}else if(slow<=30)addEl.n=0}
  last=ts;odd=!odd;
  for(i=0;i<items.length;i++){it=items[i];if(!it.vis||!it.on)continue;n++;if(!it.big&&ts-(it.last||0)<(lento?64:30))continue;it.last=ts;draw(it,ts)}
  if(n)raf=requestAnimationFrame(tick);else slow=0;
}
addEl.n=0;
function wake(){if(!raf&&items.length)raf=requestAnimationFrame(tick)}
function start(){
  tema();
  if(window.IntersectionObserver)io=new IntersectionObserver(function(es){es.forEach(function(e){var it=e.target._mt;if(!it)return;it.vis=e.isIntersecting;if(it.vis&&!it.d)draw(it,last||performance.now())});wake()},{rootMargin:'40px'});
  mo=new MutationObserver(scan);mo.observe(DOC.body,{childList:true,subtree:true});
  var re=function(){tema();items.forEach(function(it){draw(it,last)})};
  new MutationObserver(re).observe(DOC.documentElement,{attributes:true,attributeFilter:['data-theme']});
  try{var q=matchMedia('(prefers-color-scheme: light)');if(q.addEventListener)q.addEventListener('change',re)}catch(e){}
  DOC.addEventListener('visibilitychange',function(){if(!DOC.hidden){last=performance.now();wake()}});
  scan();
}
return {
  init:function(alias){FIGS=window.MT_FIGS||{};ALIAS=alias||{};G={};if(DOC.body)start();else DOC.addEventListener('DOMContentLoaded',start)},
  has:function(a){return !!(FIGS[a]||FIGS[ALIAS[a]])},
  html:function(a,g,W,H,skin,label){return '<canvas class="fig" data-a="'+a+'" data-g="'+(g||'')+'" data-w="'+W+'" data-h="'+H+'"'+(skin?' data-s="'+skin+'"':'')+' style="width:'+W+'px;height:'+H+'px"'+(label?' role="img" aria-label="Demonstração do movimento"':' aria-hidden="true"')+'></canvas>'},
  paint:paint,scan:scan,
  /* para a conferência automática */
  _:{get:get,pose:pose,solve:solve,scene:scene,geo:geo,cam:cam,frame:frame,B:B,ids:function(){return Object.keys(FIGS)}}
};
})();
