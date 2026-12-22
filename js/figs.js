/* Movimentos dos bonequinhos: um para cada exercício do catálogo.
   F.id={y,x: giro e altura da câmera; c: o que vale para todos os quadros; k: quadros (2 = vai e volta, 3 ou mais = em roda);
   fn: quadro calculado pela fase; p: aparelhos; T: duração da volta em ms; r: o que o rastro segue; pg: pegada}.
   Pose: h quadril, L inclinação do tronco (L2 só do peito), s para o lado, w giro, hd cabeça, sh ombros para cima;
   braços a (ângulos no tronco) v (ângulos no prumo) t (mão num ponto) c (mão num ponto do tronco);
   pernas g (ângulos) f (pé num ponto); o e q ângulo do pé. Com n ou f no fim, só o lado de perto ou o de longe. */
(function(){
'use strict';
var F={},R=Math.PI/180,as=Object.assign;
function lerpF(a,b,t){return a+(b-a)*t}
function sn(a){return Math.sin(a*R)}
function cs(a){return Math.cos(a*R)}
/* V: parte de um exercício pronto e muda só o que é diferente */
function V(id,de,o){
  var b=F[de],d=as({},b,o||{});
  d.c=as({},b.c,(o||{}).c);
  if(o&&o.k&&b.k&&o.k.length===b.k.length&&!o.novo)d.k=b.k.map(function(k,i){return as({},k,o.k[i])});
  F[id]=d;
}
/* ombro, dado o quadril e a inclinação */
function om(h,L){return [h[0]+35*sn(L),h[1]+35*cs(L),0]}
/* ponto do tronco: f à frente, u do quadril para cima */
function tp(h,L,f,u){return [h[0]+f*cs(L)+u*sn(L),h[1]-f*sn(L)+u*cs(L),0]}
/* altura máxima que a mão alcança em x, com a pegada z */
function alc(h,L,x,z){var s=om(h,L);return s[1]-1.5*cs(L)+Math.sqrt(Math.max(1,1705-(z-10.5)*(z-10.5)-Math.pow(x-s[0]+1.5*sn(L),2)))}
/* agachado: coxa e canela em graus do prumo, com o pé em x=0 */
function sq(cx,cn,y){return [33*sn(cn)-35*sn(cx),(y||3.5)+33*cs(cn)+35*cs(cx),0]}
/* corpo reto do pé (ou joelho) ao ombro: posição do apoio e altura do ombro */
function pk(ax,ay,sy,m){m=m||67.6;var a=Math.asin((sy-ay)/(m+35));return {h:[ax+m*Math.cos(a),ay+m*Math.sin(a),0],L:90-a/R}}
/* empurrar deitado ou inclinado: barra desce em kk abaixo do ombro e sobe em cima do ombro */
function sup(h,L,z,o){
  o=o||{};var s=om(h,L),b=tp(h,L,o.f||11.5,35-(o.kk==null?9:o.kk)),x=o.reto?b[0]:o.tx==null?s[0]+(b[0]-s[0])*.15:s[0]+o.tx,z1=o.z1||z,dz=z1-10.5,q=o.p||(z<15?[-.6,-1.4,.25]:[-1,-.8,1.1]),sy=s[1]-1.5*cs(L);
  var y=sy+Math.sqrt(Math.max(1,41.4*41.4-dz*dz-Math.pow(x-s[0]+1.5*sn(L),2)));
  return [{t:[x,y,z1].concat(q)},{t:[b[0],b[1],z].concat(q)}];
}
/* ---------- posições de partida ---------- */
var DEI={h:[0,43,0],L:-90,f:[33,3.5,9]},              /* deitado no banco */
  CHA={h:[0,9.5,0],L:-90,f:[36,3.5,7]},               /* deitado no chão, joelhos dobrados */
  INC={h:[0,41,0],L:-55,f:[38,3.5,9]},                /* banco inclinado */
  DECF=[52.5,59.5,10,1,0,.12],
  DEC={h:[0,56,0],L:-108,g:[22,6,0,76],q:10},         /* banco declinado */
  SEN={h:[0,46,0],L:0,f:[32,3.5,7]},                  /* sentado */
  SEE={h:[0,46,0],L:-6,f:[33,3.5,7]},                 /* sentado no encosto */
  CUR={h:[-15,66.5,0],L:62,f:[0,3.5,6]},              /* tronco inclinado à frente */
  PEN={v:[0,3,0,6]},                                  /* braços soltos no prumo */
  CIN=[2,-33,13,-1,.2,1.6],                           /* mão na cintura (ponto do tronco) */
  AFA={fn:[11,3.5,5.5],ff:[-15,3.5,-5.5]},            /* um pé à frente */
  JOE={h:[0,39,0],g:[2,5,0,88],q:80};                 /* ajoelhado */
var bRETO=['banco',{enc:62,ass:0}],bENC=['banco',{}],bSEN=['banco',{enc:0,ass:14}],bENV=['banco',{enc:48}],bDEC=['banco',{enc:62,ass:0,abre:0}];
var DEITC={y:-26,x:15};
function pil(id,o){F[id]=as({},DEITC,o)}
/* ================= PEITO ================= */
pil('supino-barra',{c:DEI,k:sup(DEI.h,-90,20),p:[bRETO,'barra']});
V('supino-barra-aberto','supino-barra',{y:-44,x:22,k:sup(DEI.h,-90,30),p:[bRETO,['barra',{hl:37}]]});
V('supino-guilhotina','supino-barra',{k:sup(DEI.h,-90,29,{kk:-5,f:13,p:[-1,-.1,1.6]}),p:[bRETO,['barra',{hl:36}]]});
V('supino-smith','supino-barra',{k:sup(DEI.h,-90,20,{reto:1}),p:[bRETO,'smith']});
V('supino-fechado','supino-barra',{y:-44,x:22,k:sup(DEI.h,-90,9,{kk:14})});
V('supino-fechado-ez','supino-fechado',{y:-26,x:15,k:sup(DEI.h,-90,8,{kk:14}),p:[bRETO,['barra',{ez:1,hl:24,r:7}]]});
V('supino-fechado-smith','supino-fechado',{y:-26,x:15,k:sup(DEI.h,-90,9,{kk:14,reto:1}),p:[bRETO,'smith']});
V('supino-fechado-halt','supino-fechado',{y:-40,x:22,k:sup(DEI.h,-90,5.5,{kk:12,f:14}),p:[bRETO,['halter',{e:'u'}]]});
V('supino-inverso','supino-barra',{pg:'s',k:sup(DEI.h,-90,17,{kk:20,p:[-1,-1.4,.3]})});
V('jm-press','supino-barra',{k:[{t:[-34,81,11,.2,-1,.2]},{t:[-41,63,11,.2,-1,.2]}]});
pil('supino-chao',{c:as({},CHA,{f:[66,3.5,8],o:80}),k:[{t:[-34,48.5,19,-.6,-1,1]},{t:[-23,25,24,-1,-.8,1.1]}],p:['barra']});
V('supino-chao-halt','supino-chao',{c:CHA,k:[{t:[-34,48.5,13,-.6,-1,1]},{t:[-21,25,24,-1,-.8,1.1]}],p:['halter']});
pil('supino-chao-kb',{c:as({},CHA,{af:[8,55,0,6]}),k:[{tn:[-35,48.5,12,-.6,-1,1]},{tn:[-21,25,22,-1,-.8,1.1]}],p:[['kb',{m:'n',d:'r'}]]});
F['supino-chao-alt']=as({},DEITC,{T:4200,c:CHA,k:[{tn:[-35,48.5,13,-.6,-1,1],tf:[-35,48.5,-13,-.6,-1,1]},{tn:[-21,25,22,-1,-.8,1.1]},{tn:[-35,48.5,13,-.6,-1,1],tf:[-35,48.5,-13,-.6,-1,1]},{tf:[-21,25,-22,-1,-.8,1.1]}],p:[['kb',{d:'r'}]]});
V('supino-halt','supino-barra',{k:sup(DEI.h,-90,28,{z1:12,kk:7,f:9}),p:[bRETO,['halter',{}]]});
V('supino-halt-neutro','supino-halt',{k:sup(DEI.h,-90,17,{z1:12,kk:13,f:6,p:[-1,-1.2,.1]}),p:[bRETO,['halter',{e:'u'}]]});
V('supino-uni-halt','supino-halt',{c:{af:[-2,48,0,12]},k:[{t:null,tn:[-35,83,12,-1,-.8,1]},{t:null,tn:[-28,52,28,-1,-.8,1.1]}],p:[bRETO,['halter',{m:'n'}]]});
/* inclinado */
pil('supino-inc-barra',{c:INC,k:sup(INC.h,-55,20,{kk:5}),p:[bENC,'barra']});
V('supino-inc-smith','supino-inc-barra',{k:sup(INC.h,-55,20,{kk:5,reto:1}),p:[bENC,'smith']});
V('supino-inc-halt','supino-inc-barra',{k:sup(INC.h,-55,28,{z1:12,kk:4,f:9}),p:[bENC,'halter']});
V('supino-inc-neutro','supino-inc-barra',{k:sup(INC.h,-55,16,{z1:12,kk:11,f:6,p:[-1,-1.2,.1]}),p:[bENC,['halter',{e:'u'}]]});
/* declinado */
pil('supino-dec',{c:DEC,k:sup(DEC.h,-108,20,{kk:13}),p:[bDEC,'barra',['linha',{p:[[26,18,0],[40,50,0]]}],['bloco',{c:[41,51,0],d:[5,5,26]}]]});
V('supino-dec-aberto','supino-dec',{y:-44,x:22,k:sup(DEC.h,-108,30,{kk:13}),p:[bDEC,['barra',{hl:37}],F['supino-dec'].p[2],F['supino-dec'].p[3]]});
V('supino-dec-halt','supino-dec',{k:sup(DEC.h,-108,27,{z1:12,kk:12,f:9}),p:[bDEC,'halter',F['supino-dec'].p[2],F['supino-dec'].p[3]]});
V('supino-dec-smith','supino-dec',{k:sup(DEC.h,-108,20,{kk:13,reto:1}),p:[bDEC,'smith',F['supino-dec'].p[2],F['supino-dec'].p[3]]});
/* crucifixos: vistos de frente e de cima, para mostrar os braços abrindo */
F.crucifixo={y:-60,x:36,c:DEI,k:[{a:[90,6,0,18]},{a:[90,84,0,26]}],p:[bRETO,['halter',{e:'u'}]]};
V('crucifixo-inc','crucifixo',{x:18,c:as({a:null},INC),p:[bENC,['halter',{e:'u'}]]});
V('crucifixo-dec','crucifixo',{x:30,c:as({f:null},DEC),p:[bDEC,['halter',{e:'u'}],F['supino-dec'].p[2],F['supino-dec'].p[3]]});
V('crucifixo-uni','crucifixo',{c:{af:[-8,42,0,60]},k:[{a:null,an:[90,6,0,18]},{a:null,an:[90,84,0,26]}],p:[bRETO,['halter',{e:'u',m:'n'}]]});
function duasPolias(x,y,z){return [['cabo',{de:[x,y,z],a:'hn',tx:0,torre:y>60?128:46}],['cabo',{de:[x,y,-z],a:'hf',tx:0,torre:y>60?128:46}]]}
V('crucifixo-polia-banco','crucifixo',{x:28,p:[bRETO].concat(duasPolias(-35,14,64))});
V('crucifixo-polia-inc','crucifixo-inc',{p:[bENC].concat(duasPolias(-26,14,64))});
/* polias em pé */
F.crossover={y:-72,x:7,c:as({h:[-3,70,0],L:14},AFA),k:[{a:[62,82,0,20]},{t:null,a:[50,-10,0,26]}],p:duasPolias(-4,124,54)};
V('crossover-baixo','crossover',{c:{L:4},k:[{a:[14,46,0,16]},{a:[104,-10,0,30]}],p:duasPolias(-8,8,54)});
V('crossover-uni','crossover',{c:{cf:CIN},k:[{a:null,an:[62,82,0,20]},{a:null,an:[56,-26,0,22]}],p:[['cabo',{de:[-4,124,54],a:'hn',tx:0}]]});
F['supino-polia']={y:-40,x:9,c:as({h:[-3,70,0],L:12},AFA),k:[{t:[14,94,21,-1,-.4,1.3]},{t:[42,98,9,-.4,-1,.9]}],p:[['cabo',{de:[-58,100,24],a:'hn'}],['cabo',{de:[-58,100,-24],a:'hf'}]]};
F['supino-inc-polia']={y:-40,x:14,c:INC,k:[{t:[-14,70,25,-1,-.8,1.1]},{t:[-18,100,9,-1,-.8,1]}],p:[bENC].concat(duasPolias(-44,10,40))};
F['aperto-isometrico']={y:-46,x:8,T:2600,c:{h:[0,71,0]},k:[{t:[24,97,2.5,-.3,-.6,1.4]},{t:[16,95,2.5,-.3,-.1,1.5],sh:2.4}],p:[],r:0};
/* voador e supino sentado */
function almofada(k){return function(E){return ['bloco',{c:{p:'e'+k,o:[4,8,0]},d:[4,20,7],an:0,z:null,cor:'pr'}]}}
F.voador={y:-62,x:10,c:SEE,k:[{a:[88,86,0,88]},{a:[88,8,0,88]}],p:[bENV,['linha',{p:[[-16,112,-22],[-16,112,22]]}],['linha',{p:[[-16,112,22],'hn'],w:3,z:'a'}],['linha',{p:[[-16,112,-22],'hf'],w:3,z:'a'}],['linha',{p:[[-16,0,0],[-16,112,0]]}]]};
V('voador-uni','voador',{c:{cf:[6,-34,13,-1,.2,1]},k:[{a:null,an:[88,86,0,88]},{a:null,an:[88,8,0,88]}],p:[bENV,['linha',{p:[[-16,112,0],[-16,112,22]]}],['linha',{p:[[-16,112,22],'hn'],w:3,z:'a'}],['linha',{p:[[-16,0,0],[-16,112,0]]}]]});
function alav(x,y,z){return [['linha',{p:[[x,y,z],{p:'hn',o:[0,0,0]}],w:3.4,z:'a'}],['linha',{p:[[x,y,-z],{p:'hf',o:[0,0,0]}],w:3.4,z:'a'}],['linha',{p:[[x,0,0],[x,y,0]]}],['linha',{p:[[x,y,-z],[x,y,z]]}]]}
F['supino-maq']={y:-34,x:9,c:SEE,k:[{t:[14,72,19,-1,-.6,.9]},{t:[37,73,17,-.5,-1,.9]}],p:[bENV].concat(alav(-20,120,22))};
V('supino-inc-maq','supino-maq',{c:{L:-28},k:[{t:[4,78,19,-1,-.6,.9]},{t:[15,103,16,-.7,-1,.9]}],p:[bENC].concat(alav(-34,118,22))});
V('supino-dec-maq','supino-maq',{c:{L:2},k:[{t:[14,68,20,-1,.2,1]},{t:[32,54,17,-.7,.6,1]}],p:[bENV].concat(alav(-20,120,22))});
F.svend={y:-46,x:8,c:{h:[0,71,0]},k:[{t:[19,97,2.5,-.3,-.7,1.3]},{t:[40,97,2.5,-.3,-1,.8]}],p:[['anilha',{n:[0,0,1],z:-2,r:9}]]};
F['arremesso-peito']={y:-34,x:8,T:2600,r:'hn',c:AFA,k:[{t:[16,92,6,-1,-.6,1],h:[-6,68,0]},{t:[41,98,7,-.5,-1,.8],h:[3,69.5,0],L:8},{t:[30,94,8,-.5,-1,.8],h:[0,70,0],L:3}],
  p:[['parede',{x:94}],function(E){var f=E.ph*3,x=f<1?1:f<1.9?1+(f-1)/.45:f<2.4?3-(f-1.9)*3:1.5,q=E.J.hm,m=f<.98?q[0]+7:f<2.6?48+36*Math.sin(Math.PI*Math.min(1,(f-.98)/1.62)):q[0]+7;return ['bola',{c:[m,f<.98||f>2.6?q[1]:97,0],r:8.5,cor:'R',z:4,cut:1}]}]};
/* flexões */
function fx(id,z,o){o=o||{};var ay=o.ay||8.5,ax=o.ax==null?-62:o.ax,hy=o.hy||2.6,A=pk(ax,ay,hy+40.5,o.m),B=pk(ax,ay,hy+(o.fu||13),o.m),sx=om(A.h,A.L)[0]-(o.dx||2),q=o.q||(z<9?[-.4,-1.4,.3]:z>22?[-.5,-.3,1.4]:[-.6,-1,.9]);
  F[id]={y:o.y||-30,x:o.x||13,c:as({f:[ax,ay,o.fz||5],o:-54,t:[sx,hy,z].concat(q)},o.c),k:[A,B],p:o.p||[],r:'s'}}
fx('flexao',16);
fx('flexao-aberta',27,{y:-46,x:16});
fx('flexao-fechada',3.5,{y:-46,x:16});
fx('flexao-pes-elevados',16,{ay:44,ax:-58,p:[['bloco',{c:[-66,33,0],d:[34,5,24]}],['linha',{p:[[-76,31,0],[-76,1,0]]}],['linha',{p:[[-56,31,0],[-56,1,0]]}]]});
fx('flexao-bola',16,{ay:46,ax:-56,c:{o:null,q:60},p:[['bola',{c:[-52,20.5,0],r:20.5,z:-60}]]});
fx('flexao-uni',12,{fz:17,c:{cf:[-9,-26,4,-1,0,1]},y:-40});F['flexao-uni'].c.tn=[F['flexao-uni'].c.t[0],2.6,6,-.5,-1,.9];delete F['flexao-uni'].c.t;
(function(){var b=F.flexao,A=b.k[0],Bx=b.k[1],s=om(A.h,A.L),t=b.c.t,q=t.slice(3),P=pk(-62,8.5,50);
  F['flexao-explosiva']={y:-30,x:13,T:2300,r:'s',c:{f:b.c.f,o:-54},k:[as({t:t},A),as({t:t},Bx),as({t:[t[0],12,14].concat(q)},P)],p:[]};
  F['flexao-prancha-lateral']={y:-34,x:13,T:6200,r:'hn',c:{f:b.c.f,o:-54,tf:[t[0],2.6,-9].concat([q[0],q[1],-q[2]])},k:[as({tn:[t[0],2.6,16].concat(q)},A),as({tn:[t[0],2.6,16].concat(q)},Bx),as({tn:[t[0],2.6,16].concat(q)},A),as({tn:[s[0]+4,42,46,-.6,-1,.9],w:42},A),as({tn:[s[0]-4,82,8,-.6,-1,.9],w:84},A),as({tn:[s[0]+4,42,46,-.6,-1,.9],w:42},A)],p:[]};
  F['flexao-relogio']={y:-42,x:22,T:6000,r:'hn',c:{f:b.c.f,o:-54},k:[as({tn:[t[0],2.6,16].concat(q),tf:[t[0],2.6,-16].concat([q[0],q[1],-q[2]])},A),as({tn:[t[0],2.6,16].concat(q),tf:[t[0],2.6,-16].concat([q[0],q[1],-q[2]])},Bx),as({tn:[t[0],2.6,30].concat(q),tf:[t[0],2.6,-12].concat([q[0],q[1],-q[2]])},A,{h:[A.h[0],A.h[1],5]}),as({tn:[t[0],2.6,30].concat(q),tf:[t[0],2.6,2].concat([q[0],q[1],-q[2]])},A,{h:[A.h[0],A.h[1],11]}),as({tn:[t[0],2.6,30].concat(q),tf:[t[0],2.6,2].concat([q[0],q[1],-q[2]])},Bx,{h:[Bx.h[0],Bx.h[1],11]}),as({tn:[t[0],2.6,18].concat(q),tf:[t[0],2.6,-6].concat([q[0],q[1],-q[2]])},A,{h:[A.h[0],A.h[1],5]})],p:[]};
})();
var bBAIXO=[['bloco',{c:[34,32,0],d:[24,5,44]}],['linha',{p:[[26,30,0],[26,1,0]]}],['linha',{p:[[42,30,0],[42,1,0]]}]];
function bInc(id){var x=F[id].c.t[0];F[id].p=[['bloco',{c:[x+2,31,0],d:[22,5,62]}],['linha',{p:[[x-5,30,0],[x-5,1,0]]}],['linha',{p:[[x+9,30,0],[x+9,1,0]]}]]}
fx('flexao-inc',16,{hy:36,dx:-4});bInc('flexao-inc');
fx('flexao-inc-aberta',27,{hy:36,dx:-4,y:-50,x:16});bInc('flexao-inc-aberta');
fx('flexao-fechada-inc',3.5,{hy:36,dx:-4,y:-50,x:16});bInc('flexao-fechada-inc');
fx('flexao-joelhos',16,{ax:-28,ay:5.5,m:35,c:{f:null,g:[0,5,0,40],o:null,q:50}});
/* pullover */
pil('pullover',{c:DEI,k:[{t:[-33,81,3,0,-1,.7]},{t:[-72,52,3,1,-.2,.7]}],p:[bRETO,['halter',{m:'n',p:'hm',e:[0,1,0],g:1.15}]]});
V('pullover-braco-dobrado','pullover',{k:[{t:[-24,66,3,-.2,-1,1.2]},{t:[-64,44,3,1,-.1,1]}]});
V('pullover-barra','pullover',{k:[{t:[-33,80,17,0,-1,.7]},{t:[-72,52,17,1,-.2,.7]}],p:[bRETO,'barra']});
pil('pullover-barra-dec',{c:DEC,k:[{t:[-30,85,17,0,-1,.7]},{t:[-73,42,17,1,-.2,.7]}],p:[bDEC,'barra',F['supino-dec'].p[2],F['supino-dec'].p[3]]});
/* ================= COSTAS ================= */
/* puxadas na polia alta */
function px(id,z,o){o=o||{};var q=o.q||(z>24?[.1,-.6,1.5]:z<9?[-.2,-1,.35]:[.1,-1,1]);
  F[id]={y:o.y||-34,x:9,c:as({h:[0,46,0],f:[31,3.5,7]},o.c),k:[as({L:-4,t:[11,alc([0,46,0],-4,11,z),z].concat(q)},o.a),as({L:o.L==null?-16:o.L,t:[o.tx==null?5:o.tx,o.ty||85,z].concat(q)},o.b)],pg:o.pg,
    p:[bSEN,['bloco',{c:[25,54,0],d:[7,6,24],z:-40}],['linha',{p:[[30,40,0],[30,54,0]]}],['cabo',as({de:[16,138,0],pega:'barra',hl:z+6,tx:20,torre:140},o.cb)]]}}
px('puxada',20);
px('puxada-aberta',32,{z0:112,y:-46,cb:{hl:37}});
px('puxada-fechada',7,{L:-24,tx:3,cb:{hl:11}});
px('puxada-supinada',11,{pg:'s',q:[.35,-1,.1],cb:{hl:20}});
px('puxada-triangulo',3.5,{L:-20,ty:82,q:[.2,-1,.6],cb:{pega:'v',a:{p:'hm',r:'w',o:[2,9,0]}}});
px('puxada-nuca',28,{y:-52,L:14,tx:0,a:{L:8,t:[9,112,29,.2,-1,1.2]},b:{t:[-4,93,29,-.1,-1,1.2]},cb:{de:[4,138,0],hl:33,tx:32}});
px('puxada-uni',11,{L:-8,a:{t:null,tn:[11,117,10,.2,-1,.8]},b:{t:null,tn:[4,82,17,-.4,-1,.5]},c:{cf:[8,-32,8,-1,0,1]},cb:{pega:0,a:'hn'}});
F['puxada-ajoelhado']={y:-34,x:9,c:as({},JOE,{h:[0,40.4,0],q:76}),k:[{L:8,g:[8,5,0,88],t:[31,103,11,.1,-1,.8]},{L:-6,g:[-6,5,0,88],t:[10,78,17,-.6,-1,.6]}],p:[['cabo',{de:[50,134,0],a:['hn','hf'],torre:140}]]};
/* barra fixa */
function fixa(z,o,y){return ['linha',{p:[[2,y||148,-(o||34)],[2,y||148,o||34]],w:3.6,z:0}]}
function bfx(id,z,o){o=o||{};var q=o.q||(z>24?[.05,-.5,1.6]:[.1,-1,1]),dy=Math.sqrt(41.2*41.2-(z-10.5)*(z-10.5)),u=o.u||94;
  F[id]={y:o.y||-34,x:o.x||4,c:as({t:[2,148,z].concat(q),g:[6,2,0,34],q:50},o.c),k:[as({h:[0,148-dy-33.5,0],L:2},o.a),as({h:[-9,u,0],L:-12},o.b)],p:o.p||[fixa(z)],pg:o.pg,r:'p'}}
bfx('barra-fixa',20);
bfx('barra-aberta',32,{y:-52,p:[fixa(0,42)]});
bfx('barra-neutra',11,{q:[.4,-1,.2],p:[['linha',{p:[[2,148,-34],[2,148,34]],w:3.6,z:-8}],['linha',{p:[[-8,148,11],[14,148,11]],w:3.6,z:8}],['linha',{p:[[-8,148,-11],[14,148,-11]],w:3.6,z:-9}]]});
bfx('chinup',10,{pg:'s',q:[.9,-1,.05],c:{g:[34,2,0,82],q:50}});
bfx('barra-assistida',20,{c:{g:null,gf:[6,2,0,34],gn:[66,2,0,96],q:20},p:[fixa(20),['elastico',{p:[[2,148,4],{p:'kn',o:[0,-6,-2]},{p:'kn',o:[5,-5,0]},[2,148,8]],z:14}]]});
bfx('barra-com-peso',20,{p:[fixa(20),['elastico',{p:[{p:'p',r:'p',o:[8,-1,4]},{p:'p',r:'w',o:[10,-22,0]}],w:1.8,z:16}],function(E){var p=E.J.p;return ['anilha',{em:[p[0]+10,p[1]-30,0],n:[.3,0,1],r:10,z:18}]}]});
bfx('barra-escapular',18,{u:78,a:{sh:3},b:{sh:-6,h:[-1,79,0],L:-7}});
F['barra-lado-a-lado']={y:-84,x:3,T:5200,r:'s',c:{t:[2,148,27,.1,-.7,1.3],g:[6,2,0,34],q:50},k:[{h:[0,77,0],L:2},{h:[-8,95,13],L:-10},{h:[0,77,0],L:2},{h:[-8,95,-13],L:-10}],p:[fixa(0,42)]};
/* remadas curvadas */
var CS=om(CUR.h,62);
function rem(id,z,o){o=o||{};var h=o.h||CUR.h,L=o.L||62,s=om(h,L),e=tp(h,L,o.f||13,o.u==null?9:o.u),q=o.q||(z<15?[-1,-.7,.15]:[-1,-.4,.9]),x0=o.reto?e[0]:s[0]+.5;
  F[id]={y:o.y||-32,x:o.x||9,c:as({h:h,L:L,f:CUR.f,hd:-14},o.c),k:[{t:[x0,s[1]-Math.sqrt(1690-(z-10.5)*(z-10.5)-Math.pow(x0-s[0],2)),z].concat(q)},{t:[e[0],e[1],z].concat(q)}],p:o.p||['barra'],pg:o.pg}}
rem('remada-curvada',19);
rem('remada-curvada-supinada',11,{h:[-15,67,0],L:48,u:7,pg:'s',c:{f:CUR.f}});
rem('remada-smith',19,{reto:1,p:[['smith',{top:122}]]});
rem('remada-inc-barra',20,{h:[-20,62,0],L:88,u:16,f:13,c:{f:null,g:[4,4,0,10],hd:0,q:60},p:[['bloco',{c:[-2,50,0],d:[86,4,16],an:2}],['linha',{p:[[-34,49,0],[-34,1,0]]}],['linha',{p:[[26,51,0],[26,1,0]]}],'barra']});
rem('remada-halt',19,{p:['halter']});
rem('remada-halt-neutra',12,{h:[-15,67,0],L:52,u:3,f:9,p:[['halter',{e:'x'}]]});
var bPRONO=['banco',{L:52,enc:56,ass:12,gap:-11,sobe:-4,h:[-12,56,0]}];
rem('remada-inc-halt',14,{h:[-12,56,0],L:52,u:5,f:7,c:{f:null,fn:[-44,8.5,8,1,.05,.2],ff:[-44,8.5,-8,1,.05,-.2],o:-54},p:[['bloco',{c:tp([-12,56],52,11,18),d:[56,4,17],an:38}],['linha',{p:[tp([-12,56],52,12,30),[20,1,0]]}],['linha',{p:[[-2,38,0],[-22,1,0]]}],['linha',{p:[[-22,1,0],[20,1,0]]}],['halter',{e:'x'}]]});
F['remada-kb-alt']=(function(){var h=CUR.h,s=om(h,62),a=[s[0]+.5,s[1]-41,12,-1,-.6,.2],b=[tp(h,62,11,6)[0],tp(h,62,11,6)[1],13,-1,-.7,.15],m=function(v){return [v[0],v[1],-v[2],v[3],v[4],-v[5]]};
  return {y:-32,x:9,T:4200,c:as({hd:-14},CUR),k:[{tn:a,tf:m(a)},{tn:b},{tn:a,tf:m(a)},{tf:m(b)}],p:['kb']}})();
F['encolhimento-escapulas']={y:34,x:16,T:2300,c:as({hd:-10,v:[0,5,0,3]},CUR),k:[{sh:0,pr:4},{pr:-7}],p:[['halter',{e:'x'}]],r:'hn'};
/* barra T */
F['remada-cavalinho']=(function(){var h=[-16,64,0],L=58,s=om(h,L),e=tp(h,L,12,14);return {y:-34,x:9,c:{h:h,L:L,f:[0,3.5,13],hd:-12},k:[{t:[s[0],s[1]-40.5,3.5,-1,-.6,.7]},{t:[e[0],e[1],3.5,-1,-.5,.9]}],p:[['linha',{p:[[-62,3,0],{p:'hm',r:'w',o:[15,0,0]}],c:'bar',w:3,z:-4}],['anilha',{em:{p:'hm',r:'w',o:[12,-1,0]},n:[1,.25,0],r:9.5,z:-2}],['bloco',{c:[-64,3,0],d:[6,6,8]}]]}})();
F['remada-landmine-uni']=(function(){var h=[-14,65,0],L=56,s=om(h,L),e=tp(h,L,9,5);return {y:-34,x:9,c:{h:h,L:L,fn:[-20,3.5,6,1,.05,.12],ff:[12,3.5,-6],cf:null,tf:[17,47,-6,-.5,.2,-1],hd:-12},k:[{tn:[s[0],s[1]-41,9,-1,-.7,.2]},{tn:[e[0],e[1],12,-1,-.6,.2]}],p:[['linha',{p:[[-64,3,8],{p:'hn',r:'w',o:[13,2,0]}],c:'bar',w:3,z:20}],['anilha',{em:{p:'hn',r:'w',o:[10,1.5,0]},n:[1,.25,0],r:9,z:10}],['bloco',{c:[-66,3,8],d:[6,6,8]}]]}})();
F['remada-cavalinho-maq']=(function(){var h=[-20,48,0],L=56,s=om(h,L),e=tp(h,L,7,14);return {y:-34,x:9,c:{h:h,L:L,f:[-44,9,7],o:-30,hd:-10},k:[{t:[s[0]+6,s[1]-40,12,-1,-.6,.7]},{t:[e[0],e[1],17,-1,-.4,.9]}],p:[['bloco',{c:tp(h,L,12,23),d:[34,5,17],an:34}],['linha',{p:[tp(h,L,14,22),[6,1,0]]}],['bloco',{c:[-44,3,0],d:[18,5,28],an:12}],['linha',{p:[[-44,2,0],[30,2,0]]}],['linha',{p:[[34,8,0],{p:'hm',r:'w',o:[2,0,0]}],w:3.4,z:'a'}],['barra',{r:0,seca:1,hl:20}],['anilha',{em:{p:'hm',r:'w',o:[10,-10,0]},n:[1,-.6,0],r:9,z:-6}]]}})();
/* remada unilateral no banco: joelho e mão de longe apoiados */
function bLado(x){return [['bloco',{c:[x,35,-9],d:[72,5,15]}],['linha',{p:[[x-26,33,-9],[x-26,1,-9]]}],['linha',{p:[[x+26,33,-9],[x+26,1,-9]]}]]}
F['remada-uni']=(function(){var h=[-14,69,0],L=78,s=om(h,L);return {y:-32,x:13,c:{h:h,L:L,hd:-14,fn:[-17,3.5,9],gf:[82,2,0,96],qf:80,tf:[s[0]+3,40,-10,-.4,-.3,-1]},k:[{tn:[s[0],s[1]-41,11,-1,-.7,.2]},{tn:[-2,60,14,-1,-.7,.2]}],p:bLado(6).concat([['halter',{m:'n',e:'x'}]])}})();
F['remada-kb-uni']=(function(){var h=[-16,64,0],L=60,s=om(h,L);return {y:-32,x:11,c:{h:h,L:L,hd:-12,fn:[-30,3.5,7],ff:[4,3.5,-6],tf:[31,47,-9,-.5,.2,-1],on:-20},k:[{tn:[s[0],s[1]-40.5,11,-1,-.7,.2]},{tn:[0,57,13,-1,-.7,.2]}],p:[['bloco',{c:[36,42,-9],d:[28,5,16]}],['linha',{p:[[26,40,-9],[26,1,-9]]}],['linha',{p:[[46,40,-9],[46,1,-9]]}],['kb',{m:'n'}]]}})();
F['remada-renegada']=(function(){var A=pk(-62,8.5,47.5),s=om(A.h,A.L),a=[s[0]-1,7,11,-.6,-1,.6],b=[s[0]-20,33,14,-1,-.6,.2],m=function(v){return [v[0],v[1],-v[2],v[3],v[4],-v[5]]};
  return {y:-34,x:13,T:4200,c:as({f:[-62,8.5,12],o:-54},A),k:[{tn:a,tf:m(a)},{tn:b},{tn:a,tf:m(a)},{tf:m(b)}],p:[['halter',{e:'x'}]]}})();
/* levantamento terra */
var PE=[0,71,0],TB={h:[-20,38.5,0],L:62};
function ter(id,o){F[id]={y:o.y||-30,x:o.x||9,c:as({f:[0,3.5,6],hd:-8},o.c),k:[as({},TB,{t:[9,14.5,13,-.4,-.3,1]},o.a),as({h:PE,L:0,t:[7,64,13,-.8,-.4,1]},o.b)],p:o.p||[['barra',{r:14}]],r:'hn',pg:o.pg}}
ter('terra',{});
ter('terra-deficit',{c:{f:[0,11.5,6]},a:{h:[-20,44,0],L:69},b:{h:[0,79,0],t:[7,72,13,-.8,-.4,1]},p:[['degrau',{x:3,y:8,l:30,w:24}],['barra',{r:14}]]});
ter('terra-parcial',{a:{h:[-16,61,0],L:57,t:[9,40,14,-.6,-.4,1]},p:[['barra',{r:14}],['linha',{p:[[9,0,-22],[9,37,-22]]}],['linha',{p:[[9,0,22],[9,37,22]],z:4}],['linha',{p:[[4,37,-22],[15,37,-22]]}],['linha',{p:[[4,37,22],[15,37,22]],z:5}]]});
ter('terra-halt',{a:{h:[-18,38,0],L:58,t:[7,15,15,-.6,-.3,1]},b:{t:[1,64,15,-.8,-.3,1]},p:[['halter',{e:'f'}]]});
ter('terra-polia',{a:{h:[-18,50,0],L:58,t:[15,30,8,-.6,-.4,1]},b:{t:[8,64,9,-.8,-.4,1]},p:[['cabo',{de:[40,8,0],pega:'barra',hl:14,torre:60}]]});
ter('terra-barra-hex',{a:{h:[-18,37,0],L:55,t:[5,15,17,-.6,-.3,1]},b:{t:[1,64,17,-.8,-.3,1]},p:[function(E){var y=E.J.hm[1],x=E.J.hm[0],z=17,P=[[x-19,y,-9],[x-9,y,-z],[x+9,y,-z],[x+19,y,-9]],Q=[[x-19,y,9],[x-9,y,z],[x+9,y,z],[x+19,y,9]];return [['linha',{p:P,c:'bar',w:3,z:-30}],['linha',{p:Q,c:'bar',w:3,z:20}],['linha',{p:[P[0],Q[0]],c:'bar',w:3,z:-12}],['linha',{p:[P[3],Q[3]],c:'bar',w:3,z:6}],['barra',{em:[x,y,0],hl:33,r:14,meio:1}]]}]});
ter('terra-sumo',{y:-66,x:8,c:{f:[0,3.5,25,1,.05,1.1],hd:-6},a:{h:[-13,32,0],L:50,t:[9,14.5,8,-.6,-.4,.8]},b:{h:[0,66,0],t:[8,60,8,-.8,-.4,1]},p:[['barra',{hl:42,r:14}]]});
ter('terra-sumo-elastico',{y:-66,x:8,c:F['terra-sumo'].c,a:F['terra-sumo'].k[0],b:F['terra-sumo'].k[1],p:[['barra',{hl:42,r:14}],['elastico',{p:[[4,2,-34],{p:'hm',r:'w',o:[0,1,-30]}],z:-18}],['elastico',{p:[[4,2,34],{p:'hm',r:'w',o:[0,1,30]}],z:24}]]});
/* braço reto na polia */
F['pulldown-reto']={y:-32,x:8,c:{h:[-4,69.5,0],L:14,f:[0,3.5,6]},k:[{a:[116,7,0,10]},{a:[16,7,0,8]}],p:[['cabo',{de:[52,132,0],pega:'barra',hl:20}]]};
V('pulldown-corda','pulldown-reto',{k:[{a:[116,-3,0,10]},{a:[8,16,0,8]}],p:[['cabo',{de:[52,132,0],a:{p:'hm',r:'w',o:[3,6,0]},pega:'corda'}]]});
/* remada invertida */
function inv(id,o){var A=pk(o.ax||62,5,o.a||32),Bx=pk(o.ax||62,5,o.b||52),f=function(P){return {h:[2*(o.ax||62)-P.h[0],P.h[1],0],L:-P.L}};A=f(A);Bx=f(Bx);var s=om(Bx.h,Bx.L),t=[s[0]+(o.dx==null?6:o.dx),o.ty,o.z||19,-.7,-.5,1.1];
  F[id]={y:-28,x:10,c:{f:[o.ax||62,5,5],o:62,t:t},k:[A,Bx],p:o.p(t),r:'s'}}
inv('remada-inv',{ty:67,p:function(t){return [['linha',{p:[[t[0],67,-32],[t[0],67,32]],w:3.6,z:2}],['linha',{p:[[t[0],67,-32],[t[0],1,-32]]}],['linha',{p:[[t[0],67,32],[t[0],1,32]],z:22}]]}});
inv('remada-inv-mesa',{ty:66,z:15,p:function(t){return [['bloco',{c:[t[0]-22,69,0],d:[44,4,56],z:4}],['linha',{p:[[t[0]-40,67,-24],[t[0]-40,1,-24]]}],['linha',{p:[[t[0]-40,67,24],[t[0]-40,1,24]],z:3}],['linha',{p:[[t[0]-6,67,-24],[t[0]-6,1,-24]]}]]}});
inv('remada-inv-tira',{ax:54,a:58,b:80,ty:90,z:11,dx:8,p:function(t){return [['elastico',{p:[[t[0]+8,140,0],'hn'],w:2,z:8}],['elastico',{p:[[t[0]+8,140,0],'hf'],w:2,z:-6}],['linha',{p:[[t[0]-14,140,0],[t[0]+26,140,0]]}]]}});
F['remada-inv-tira'].p=F['remada-inv-tira'].p;
/* remadas sentadas */
function rs(id,z,o){o=o||{};var q=o.q||(z>14?[-1,.1,1.2]:[-1,-.7,.15]);
  F[id]={y:-32,x:10,c:as({h:[-18,21,0],f:[36,17,6,.4,1,.1],o:72},o.c),k:[as({L:14,t:[31,43,z].concat(q)},o.a),as({L:-7,t:[-5,36,z].concat(q)},o.b)],
    p:[['bloco',{c:[-14,10.5,0],d:[34,4,18]}],['linha',{p:[[-20,9,0],[-20,1,0]]}],['bloco',{c:[45,20,0],d:[4,26,28],an:-14}],['cabo',as({de:[72,42,0],torre:90,pega:'v',a:{p:'hm',r:'w',o:[7,0,0]}},o.cb)]]}}
rs('remada-sentada',3.5);
rs('remada-sentada-aberta',27,{a:{t:[27,46,27,-1,.1,1.2]},b:{t:[-6,46,27,-1,.15,1.2]},cb:{a:'hm',pega:'barra',hl:32}});
rs('remada-sentada-uni',9,{c:{cf:[6,-32,12,-1,0,1]},a:{t:null,tn:[31,43,8,-1,-.7,.2]},b:{t:null,tn:[-10,36,14,-1,-.7,.2]},cb:{a:'hn',pega:0}});
F['remada-maq']={y:-34,x:9,c:{h:[0,46,0],L:4,f:[27,3.5,10]},k:[{t:[39,79,17,-1,-.3,.9]},{t:[8,70,20,-1,-.5,.6]}],p:[bSEN,['bloco',{c:[15,69,0],d:[4,26,15],z:-6}],['linha',{p:[[16,66,0],[34,40,0],[34,1,0]]}]].concat([['linha',{p:[[52,22,17],'hn'],w:3.4,z:'a'}],['linha',{p:[[52,22,-17],'hf'],w:3.4,z:'a'}],['linha',{p:[[34,22,0],[52,22,0]]}],['linha',{p:[[52,22,-17],[52,22,17]]}]])};
V('remada-maq-alta','remada-maq',{c:{L:2},k:[{t:[28,107,17,-.4,-1,.8]},{t:[8,79,20,-1,-1,.5]}],p:[bSEN,['bloco',{c:[14,69,0],d:[4,24,15],z:-6}],['linha',{p:[[15,66,0],[34,40,0],[34,1,0]]}],['linha',{p:[[34,1,0],[56,128,0]]}],['linha',{p:[[56,128,17],'hn'],w:3.4,z:'a'}],['linha',{p:[[56,128,-17],'hf'],w:3.4,z:'a'}],['linha',{p:[[56,128,-17],[56,128,17]]}]]});
/* lombar */
F.hiperextensao={y:-28,x:9,c:{h:[8,58,0],f:[-39,12,6],o:18,c:[8,-8,4,.6,-1,1]},k:[{L:146},{L:46}],p:[['bloco',{c:[8,46,0],d:[18,6,22],an:42}],['linha',{p:[[6,44,0],[-14,1,0]]}],['linha',{p:[[-46,6,0],[-14,24,0]]}],['bloco',{c:[-44,18,0],d:[7,6,24]}],['linha',{p:[[-52,1,0],[16,1,0]]}]],r:'h'};
F['hiperextensao-bola']={y:-28,x:9,c:{h:[-2,42,0],f:[-56,9,9],o:-50,c:[-3,17,10,-.2,.3,1]},k:[{L:128},{L:62}],p:[['bola',{c:[6,22,0],r:22,z:-40}],["parede",{x:-66,alt:64}]],r:'h'};
F['hiperextensao-reversa']={y:-28,x:9,c:{h:[-2,60,0],L:92,t:[22,46,13,-.6,-.4,1],hd:-10,q:60},k:[{g:[62,3,0,34]},{g:[-3,3,0,4]}],p:[['bloco',{c:[18,49,0],d:[46,5,24]}],['linha',{p:[[30,46,0],[30,1,0]]}],['linha',{p:[[4,46,0],[4,1,0]]}],['linha',{p:[[-8,1,0],[40,1,0]]}]],r:'fn'};
F.superman={y:-24,x:13,c:{h:[0,9.5,0],q:70,hd:-6},k:[{L:90,g:[0,4,0,0],a:[176,10,0,4]},{L:84,L2:64,g:[-15,4,0,4],a:[178,12,0,4]}],p:[],r:'hn'};
F['hiperextensao-chao']={y:-24,x:13,c:{h:[0,10.5,0],q:70,g:[0,4,0,0],c:[-3,17,10,-.2,.3,1]},k:[{L:90},{L:82,L2:52,g:[-8,4,0,0]}],p:[],r:'h'};
/* ================= OMBROS ================= */
/* desenvolvimentos: mãos da altura do ombro até em cima */
function dsv(id,o){var z=o.z||24,z1=o.z1||12,b=o.h||[0,46,0],L=o.L||0,s=om(b,L),q=o.q||[.35,-1,1.1],top=s[1]-1.5+Math.sqrt(41.3*41.3-(z1-10.5)*(z1-10.5)-4);
  F[id]={y:o.y||-40,x:7,c:as({h:b,L:L,f:b[1]>60?[0,3.5,6]:[32,3.5,7]},o.c),k:[as({t:[s[0]+(o.fx==null?5:o.fx),s[1]+(o.dy==null?3:o.dy),z].concat(q)},o.a),as({t:[s[0]+(o.tx||1),top,z1].concat(q)},o.b)],p:o.p,pg:o.pg,r:'hn',T:o.T}}
var SX=[0,46,0],PX=[0,71,0];
dsv('desenv-halt',{h:SX,L:-5,p:[bENV,'halter']});
dsv('desenv-halt-pe',{h:PX,p:['halter']});
dsv('desenv-neutro',{h:SX,z:13,z1:11,q:[1,-1,.15],fx:9,p:[bSEN,['halter',{e:'f'}]]});
dsv('desenv-kb',{h:PX,z:15,z1:11,q:[.7,-1,.4],fx:11,p:[['kb',{d:'r'}]]});
dsv('desenv-halt-uni',{h:PX,c:{cf:CIN},a:{t:null,tn:[5,109,24,.35,-1,1.1]},b:{t:null,tn:[1,144,12,.35,-1,1.1]},p:[['halter',{m:'n'}]]});
(function(){var a=[4,84,23,.35,-1,1.1],b=[0,119,12,.35,-1,1.1],m=function(v){return [v[0],v[1],-v[2],v[3],v[4],-v[5]]};
  F['desenv-halt-alt']={y:-40,x:7,T:4200,c:SEE,k:[{tn:a,tf:m(a)},{tn:b},{tn:a,tf:m(a)},{tf:m(b)}],p:[bENV,'halter']}})();
/* Arnold: começa com a palma para o rosto e os cotovelos juntos na frente */
dsv('arnold',{h:SX,L:-5,z:7,z1:12,dy:-1,fx:15,a:{t:[12,82,8,.6,-1,-.2]},b:{t:[-1,120,12,.2,-.7,1.4]},p:[bENV,['halter',{e:'z'}]],pg:'g'});
dsv('arnold-kb',{h:PX,c:{cf:CIN},a:{t:null,tn:[15,104,6,.6,-1,-.2]},b:{t:null,tn:[0,144,12,.2,-.7,1.4]},p:[['kb',{d:'r',m:'n'}]]});
dsv('desenv-maq',{h:SX,L:-6,z:23,z1:19,p:[bENV,['linha',{p:[[-34,70,22],'hn'],w:3.4,z:'a'}],['linha',{p:[[-34,70,-22],'hf'],w:3.4,z:'a'}],['linha',{p:[[-34,1,0],[-34,70,0]]}],['linha',{p:[[-34,70,-22],[-34,70,22]]}]]});
dsv('desenv-polia',{h:SX,p:[bENV,['cabo',{de:[-6,8,42],a:'hn',tx:0,torre:40}],['cabo',{de:[-6,8,-42],a:'hf',tx:0,torre:40}]]});
/* halo: o kettlebell de cabeça para baixo dá a volta na cabeça */
F['halo-kb']={y:-52,x:14,T:3600,r:'hn',fn:function(f){var a=f*2*Math.PI,s=Math.sin(a),c=Math.cos(a);return {t:null,tn:[1+15*c,119+3*c,3-14*s,1,-.3,1.3],tf:[1+15*c,119+3*c,-3-14*s,1,-.3,-1.3]}},c:{},p:[['kb',{junto:1,d:'c'}]]};
/* com barra */
dsv('desenv-barra',{h:PX,z:18,z1:18,fx:9,p:['barra']});
dsv('desenv-barra-sentado',{h:SX,L:-5,z:18,z1:18,fx:9,p:[bENV,'barra']});
dsv('desenv-smith',{h:[-6,46,0],L:-6,z:18,z1:18,fx:9,tx:9,c:{f:[26,3.5,7]},p:[bENV,['smith',{}]]});
dsv('desenv-nuca',{h:SX,z:29,z1:22,fx:-6,dy:7,tx:-2,c:{L2:4,hd:14},y:-52,p:[bSEN,['barra',{hl:35}]]});
dsv('push-press',{h:PX,z:18,z1:18,fx:9,T:2300,novo:1,p:['barra']});
F['push-press'].k=[as({},F['push-press'].k[0]),{h:[-6,61,0],L:3,t:[7,98,18,.35,-1,1.1]},as({h:[0,71,0],o:-38,f:[0,9.8,6]},{h:[0,77.5,0],t:[1,150,18,.35,-1,1.1]}),as({},F['push-press'].k[1])];
F['push-press'].k.forEach(function(k){if(k.o==null){k.o=0;k.f=[0,3.5,6]}});
F.bradford={y:-44,x:7,T:4200,c:{hd:4},k:[{t:[11,108,26,.3,-1,1]},{t:[1,129,26,.1,-1,1.3]},{t:[-8,113,28,.1,-1,1.3]},{t:[1,129,23,.1,-1,1.3]}],p:[['barra',{hl:35}]]};
F['desenv-landmine']={y:-36,x:8,c:{h:[-10,68,0],L:12,fn:[-20,3.5,6],ff:[5,3.5,-6]},k:[{t:[12,95,3,.4,-1,.6]},{t:[28,124,3,-.1,-1,.6],L:16}],p:[['linha',{p:[[82,3,0],{p:'hm',r:'w',o:[-3,3,0]}],c:'bar',w:3,z:'a'}],['anilha',{em:{p:'hm',r:'w',o:[7,-3,0]},n:[1,-1,0],r:8.5,z:-6}],['bloco',{c:[84,3,0],d:[7,6,8]}]]};
F.cubano={y:-74,x:6,T:4600,r:'hn',c:{},k:[{a:[4,10,0,12]},{a:[8,84,-88,90]},{a:[10,86,86,90]},{a:[178,14,0,10]},{a:[10,86,86,90]},{a:[8,84,-88,90]}],p:[['halter',{e:'z'}]]};
F.pike={y:-28,x:9,c:{f:[-44,8.5,6],o:-55,t:[35,2.6,17,1,0,1],hd:8},k:[{h:[-6,63.5,0],L:129},{h:[-2,56,0],L:140}],p:[],r:'s'};
F['flexao-parada-mao']={y:-30,x:7,c:{L:180,t:[7,2.6,18,.5,.3,1.2],g:[-4,2,0,3],q:60,hd:-6},k:[{h:[-3,77.5,0],L:179},{h:[-3,65,0],L:179}],p:[['parede',{x:-20,alt:138}]],r:'fn'};
/* elevações laterais: de frente */
var LA=[8,8,0,12],LB=[10,88,0,14];
F.lateral={y:-76,x:5,c:{},k:[{a:LA},{a:LB}],p:[['halter',{e:'f'}]]};
V('lateral-sentado','lateral',{y:-62,x:9,c:SEN,p:[bSEN,['halter',{e:'f'}]]});
V('lateral-elastico','lateral',{p:[['elastico',{p:['hn',[2,1.5,6]],z:3}],['elastico',{p:['hf',[2,1.5,-6]],z:3}],['elastico',{p:[[2,1.5,6],[2,1.5,-6]]}]]});
F['lateral-uni']={y:-78,x:5,c:{h:[0,69.5,6],s:13,s2:16,tf:[2,92,-27,-.6,-.4,-1],fn:[0,3.5,1],ff:[0,3.5,-9]},k:[{an:[8,-12,0,10]},{an:[10,74,0,12]}],p:[['linha',{p:[[2,0,-28],[2,122,-28]]}],['linha',{p:[[-12,1,-28],[16,1,-28]]}],['halter',{e:'f',m:'n'}]]};
F['lateral-frontal']={y:-52,x:7,T:4400,c:{},k:[{a:[6,8,0,10]},{a:[10,88,0,12]},{a:[6,8,0,10]},{a:[88,2,0,10]}],p:[['halter',{e:'f'}]]};
/* deitado de lado: o corpo vira de frente para quem vê */
var LADO={h:[0,46.5,0],L:-86,w:90,gn:[34,0,0,62],gf:[18,0,0,40],q:30,an:[168,0,-90,118]};
F['lateral-deitado']={y:0,x:14,c:LADO,k:[{af:[22,-4,0,10]},{af:[6,88,0,10]}],p:[bRETO,['halter',{m:'f',e:[0,0,1]}]]};
F['lateral-inc']={y:-18,x:12,c:{h:[0,41,0],L:-48,w:80,fn:[36,3.5,8,.4,1,.3],ff:[33,3.5,-6,.4,1,.3],an:[40,10,-20,60]},k:[{af:[24,-2,0,10]},{af:[4,84,0,10]}],p:[['banco',{gap:10}],['halter',{m:'f',e:[0,0,1]}]]};
/* polia */
F['lateral-polia']={y:-76,x:5,c:{af:null,cf:CIN},k:[{an:[14,-16,0,12]},{an:[12,88,0,14]}],p:[['cabo',{de:[9,8,-38],a:'hn',tx:0,torre:70}]]};
V('lateral-polia-sentado','lateral-polia',{y:-66,x:9,c:as({cf:[12,-28,11,-.5,-.6,1]},SEN),k:[{an:[30,-14,0,12]},{an:[12,88,0,14]}],p:[bSEN,['cabo',{de:[14,8,-44],a:'hn',tx:0,torre:70}]]});
/* elevações frontais */
F['elev-frontal']={y:-34,x:7,c:{},k:[{a:[5,5,0,8]},{a:[100,4,0,8]}],p:[['halter',{e:'z'}]]};
F.scaption={y:-76,x:5,c:{},k:[{a:[5,8,0,6]},{a:[118,42,0,6]}],p:[['halter',{e:'x'}]]};
F['frontal-polia']={y:-34,x:7,c:as({cf:CIN},AFA),k:[{an:[-8,6,0,6]},{an:[100,4,0,8]}],p:[['cabo',{de:[-46,8,11],a:'hn',torre:60}]]};
V('frontal-barra','elev-frontal',{k:[{a:[14,6,0,8]},{a:[100,6,0,8]}],p:['barra']});
F['frontal-anilha']={y:-42,x:7,c:{},k:[{t:[17,68,7,-.4,-1,.9]},{t:[37,114,7,-.2,-1,.9]}],p:[['anilha',{n:[1,.25,0],r:11,z:0}]]};
F['frontal-inc']={y:-32,x:9,c:as({},INC,{h:[0,41,0],L:-42}),k:[{v:[4,8,0,8]},{v:[96,5,0,8]}],p:[bENC,['halter',{e:'z'}]]};
F['frontal-alt']={y:-38,x:7,T:4200,c:{},k:[{an:[5,5,0,8],af:[5,5,0,8]},{an:[100,4,0,8]},{an:[5,5,0,8],af:[5,5,0,8]},{af:[100,4,0,8]}],p:[['halter',{e:'z'}]]};
F['frontal-acima']={y:-34,x:7,c:{},k:[{t:[15,67,2.5,-.4,-1,.9]},{t:[4,145,2.5,-.2,-1,.9]}],p:[['halter',{m:'n',p:'hm',e:'x'}]]};
/* crucifixo inverso e parte de trás do ombro */
var RI=as({hd:-10},CUR,{L:68,h:[-15,66.5,0]});
F['crucifixo-inv']={y:-60,x:9,c:RI,k:[{a:[68,4,0,12]},{a:[72,82,0,16]}],p:[['halter',{e:'z'}]]};
F['crucifixo-inv-sentado']={y:-42,x:13,c:{h:[-12,46,0],L:74,f:[18,3.5,7],hd:-14},k:[{a:[92,4,0,10]},{a:[76,82,0,16]}],p:[bSEN,['halter',{e:'z'}]]};
F['crucifixo-inv-banco']={y:-56,x:14,c:{h:[-12,56,0],L:56,f:[-44,8.5,8],o:-54,hd:-6},k:[{v:[0,3,0,10]},{a:[78,84,0,14]}],p:F['remada-inc-halt'].p.slice(0,4).concat([['halter',{e:'z'}]])};
F['crucifixo-inv-banco'].k=[{a:[54,3,0,10]},{a:[76,84,0,14]}];
F['crucifixo-inv-uni']={y:0,x:14,c:LADO,k:[{af:[104,2,0,12]},{af:[92,86,0,14]}],p:[bRETO,['halter',{m:'f',e:[1,0,0]}]]};
F['crucifixo-inv-polia-baixa']={y:-68,x:8,c:RI,k:[{a:[70,-22,0,12]},{a:[74,80,0,14]}],p:[['cabo',{de:[16,8,50],a:'hf',tx:0,torre:44}],['cabo',{de:[16,8,-50],a:'hn',tx:0,torre:44}]]};
F['crucifixo-inv-elastico']={y:-48,x:8,c:{},k:[{a:[88,4,0,10]},{a:[88,84,0,12]}],p:[['elastico',{p:['hn',[66,100,0],'hf']}],['linha',{p:[[68,0,0],[68,122,0]]}]]};
F['afastar-elastico']={y:-66,x:7,c:{},k:[{a:[88,2,0,6]},{a:[88,84,0,6]}],p:[['elastico',{p:['hn','hf'],z:26}]]};
F['crucifixo-inv-maq']={y:-128,x:11,c:{h:[0,46,0],L:3,f:[27,3.5,11]},k:[{a:[88,5,0,8]},{a:[88,88,0,12]}],p:[bSEN,['bloco',{c:[13,68,0],d:[4,28,16],z:-8}],['linha',{p:[[15,66,0],[24,40,0],[24,1,0]]}],['linha',{p:[[0,122,0],[24,122,0],[24,40,0]],z:-60}],['linha',{p:[[0,122,0],{p:'hn',r:'w',o:[0,14,0]},'hn'],w:3,z:'a'}],['linha',{p:[[0,122,0],{p:'hf',r:'w',o:[0,14,0]},'hf'],w:3,z:'a'}]]};
F['crucifixo-inv-polia']={y:-62,x:7,c:{},k:[{a:[92,-18,0,10]},{a:[88,84,0,12]}],p:[['cabo',{de:[52,106,30],a:'hf'}],['cabo',{de:[52,106,-30],a:'hn'}]]};
/* face pull e rotações */
F['face-pull']={y:-44,x:7,c:AFA,k:[{t:[40,108,5,-.2,-.6,1.4]},{t:[13,119,19,-.5,-.2,1.5],L:-4}],p:[['cabo',{de:[74,118,0],a:{p:'hm',r:'w',o:[7,0,0]},pega:'corda'}]]};
F['remada-alta-polia']={y:-44,x:7,c:AFA,k:[{t:[40,96,17,-.5,-.3,1.4]},{t:[10,101,24,-1,.1,1.2],L:-5}],p:[['cabo',{de:[74,100,0],pega:'barra',hl:24}]]};
F['rotacao-externa-polia']={y:-58,x:22,c:{af:null,cf:CIN},k:[{an:[0,3,-62,90]},{an:[0,3,68,90]}],p:[['cabo',{de:[14,75,-50],a:'hn',tx:0,torre:100}]]};
F['rotacao-interna-polia']={y:-58,x:22,c:{cf:CIN},k:[{an:[0,3,68,90]},{an:[0,3,-62,90]}],p:[['cabo',{de:[14,75,58],a:'hn',tx:0,torre:100}]]};
F['rotacao-elastico']={y:-66,x:18,c:{},k:[{a:[0,3,-10,90]},{a:[0,3,64,90]}],p:[['elastico',{p:['hn','hf'],z:28}]]};
F['rotacao-externa']={y:0,x:14,c:LADO,k:[{af:[0,4,-34,90]},{af:[0,4,62,90]}],p:[bRETO,['halter',{m:'f',e:[1,0,0]}]]};
/* encolhimentos: o ombro sobe, o braço fica reto */
function enc(id,o){F[id]={y:o.y||-62,x:6,T:2300,c:as({hd:2},o.c),k:[as({sh:-2.5},o.a),as({sh:6.5},o.b)],p:o.p,r:'hn'}}
enc('encolhimento',{c:{a:[2,7,0,3]},p:[['halter',{e:'f'}]]});
enc('encolhimento-barra',{c:{a:[15,9,0,3]},p:[['barra',{r:10.5}]]});
enc('encolhimento-barra-costas',{y:48,c:{a:[-19,9,0,3]},p:[['barra',{r:10.5}]]});
enc('encolhimento-smith',{y:-52,c:{},a:{t:[10,61.5,18,-1,-.3,.6]},b:{t:[10,70.5,18,-1,-.3,.6]},p:['smith']});
enc('encolhimento-polia',{y:-40,c:{L:-3},a:{t:[12,61,8,-1,-.3,.6]},b:{t:[12,70,8,-1,-.3,.6]},p:[['cabo',{de:[36,8,0],pega:'barra',hl:14,torre:50}]]});
enc('encolhimento-maq',{y:-48,c:{t:[13,101,13,-.6,-1,.5]},a:{t:[13,97,13,-.6,-1,.5]},b:{t:[13,106,13,-.6,-1,.5]},p:[['bloco',{c:{p:'sn',r:'w',o:[2,8.5,0]},d:[18,5,11],z:20}],['bloco',{c:{p:'sf',r:'w',o:[2,8.5,0]},d:[18,5,11],z:-12}],['linha',{p:[{p:'sn',r:'w',o:[2,9,2]},{p:'sn',r:'w',o:[32,9,2]},[44,40,12]],z:18}],['linha',{p:[{p:'sf',r:'w',o:[2,9,-2]},{p:'sf',r:'w',o:[32,9,-2]},[44,40,-12]]}],['linha',{p:[[44,1,0],[44,40,0]]}],['linha',{p:[[44,40,-12],[44,40,12]]}]]});
/* remada alta */
function ra(id,o){F[id]={y:o.y||-62,x:6,c:o.c||{},k:[as({t:[10,63,o.z,-.2,.6,1.3]},o.a),as({t:[o.tx||11,o.ty||103,o.z1||o.z,-.1,.75,1.5]},o.b)],p:o.p,r:'hn'}}
ra('remada-alta',{z:14,p:['barra']});
ra('remada-alta-smith',{z:14,y:-50,tx:10,p:['smith']});
ra('remada-alta-halt',{z:14,z1:16,p:[['halter',{e:'z'}]]});
ra('remada-alta-polia-barra',{z:11,y:-44,ty:100,p:[['cabo',{de:[30,8,0],pega:'barra',hl:18,torre:50}]]});
ra('remada-polia-rosto',{z:7,y:-44,ty:109,tx:16,b:{t:[16,109,7,-.1,.5,1.5]},p:[['cabo',{de:[30,8,0],pega:'barra',hl:13,torre:50}]]});
ra('remada-alta-kb',{z:3.5,y:-66,c:{f:[0,3.5,22,1,.05,1]},a:{h:[-14,35,0],L:47,t:[9,22,3.5,-.4,-.2,1]},b:{h:[0,66.5,0],t:[13,104,3.5,-.1,.75,1.5]},p:[['kb',{junto:1}]]});
/* ================= BÍCEPS E ANTEBRAÇO ================= */
function rc(id,o){F[id]={y:o.y||-36,x:o.x||7,c:o.c||{},k:o.k||[{a:[3,o.ab||4,o.r||0,10]},{a:[o.fx||10,o.ab||4,o.r||0,o.e||134]}],p:o.p||['barra'],pg:o.pg,T:o.T,r:'hn'}}
rc('rosca-barra',{});
rc('rosca-barra-fechada',{y:-58,k:[{a:[8,4,-26,16]},{a:[14,4,-26,132]}]});
rc('rosca-barra-aberta',{y:-58,k:[{a:[3,17,16,10]},{a:[8,17,16,134]}],p:[['barra',{hl:36}]]});
rc('rosca-ez',{p:[['barra',{ez:1,hl:25,r:7.5}]]});
rc('rosca-inversa',{pg:'p',e:122,fx:4});
rc('rosca-inversa-halt',{pg:'p',e:122,fx:4,p:['halter']});
rc('rosca-arrastada',{k:[{t:[9,63,14,-1,-.4,.3]},{t:[10.5,90,14,-1,-.4,.3]}]});
rc('rosca-inversa-polia',{pg:'p',e:122,fx:4,p:[['cabo',{de:[42,8,0],pega:'barra',hl:18,torre:60}]]});
rc('rosca-polia',{y:-34,k:[{a:[10,4,0,16]},{a:[14,4,0,134]}],p:[['cabo',{de:[42,8,0],pega:'barra',hl:18,torre:60}]]});
rc('rosca-martelo-corda',{k:[{a:[8,2,-12,20]},{a:[14,2,-12,128]}],p:[['cabo',{de:[42,8,0],a:{p:'hm',r:'w',o:[5,-4,0]},pega:'corda',torre:60}]]});
rc('rosca-polia-uni',{c:as({cf:CIN},AFA),k:[{an:[2,4,0,12]},{an:[8,4,0,134]}],p:[['cabo',{de:[42,8,14],a:'hn',torre:60}]]});
rc('rosca-polia-alta',{y:-84,x:5,k:[{a:[8,86,86,8]},{a:[8,88,86,124]}],p:duasPolias(0,124,62)});
rc('rosca-polia-deitado',{y:-26,x:15,c:{h:[0,9.5,0],L:-90,f:[60,3.5,6],q:0},k:[{a:[8,6,0,12]},{a:[14,6,0,124]}],p:[['cabo',{de:[82,10,0],pega:'barra',hl:18,torre:44}]]});
rc('rosca-maq',{c:{h:[0,46,0],L:6,f:[32,3.5,8]},k:[{a:[62,6,0,18]},{a:[62,6,0,118]}],p:[bSEN,['bloco',{c:[19,70,0],d:[26,5,30],an:-32,z:-30}],['linha',{p:[[22,68,0],[30,40,0],[30,1,0]]}],['linha',{p:['en','hn'],w:3,z:'a'}],['linha',{p:[[34,74,20],'hn'],w:3.4,z:'a'}],['linha',{p:[[34,74,-20],'hf'],w:3.4,z:'a'}]]});
/* halteres */
F['rosca-halt']={y:-40,x:7,T:4200,r:'hn',c:{},k:[{an:[2,4,0,10],af:[2,4,0,10]},{an:[8,4,0,134]},{an:[2,4,0,10],af:[2,4,0,10]},{af:[8,4,0,134]}],p:[['halter',{e:'z'}]]};
rc('rosca-halt-simult',{y:-52,p:[['halter',{e:'z'}]]});
rc('rosca-sentado',{c:SEN,k:[{a:[2,6,0,10]},{a:[8,6,0,132]}],p:[bSEN,['halter',{e:'z'}]]});
F['rosca-zottman']={y:-40,x:7,T:4200,r:'hn',c:{},k:[{a:[3,4,0,10]},{a:[10,4,0,134]},{a:[10,4,0,133]}],p:[['halter',{e:'z',e2:'x',gt:function(f){return f<.33?0:f<.66?Math.sin(Math.PI*(f-.33)/.33):0}}]],pg:'g'};
rc('martelo',{p:[['halter',{e:'x'}]]});
F['rosca-martelo-alt']={y:-40,x:7,T:4200,r:'hn',c:SEN,k:[{an:[2,5,0,10],af:[2,5,0,10]},{an:[8,5,0,130]},{an:[2,5,0,10],af:[2,5,0,10]},{af:[8,5,0,130]}],p:[bSEN,['halter',{e:'x'}]]};
rc('rosca-martelo-cruzada',{y:-62,c:{af:[2,6,0,8]},k:[{an:[2,4,0,10]},{an:[14,2,-52,128]}],p:[['halter',{e:'x',m:'n'}]]});
rc('rosca-inclinada',{y:-32,x:9,c:as({},INC,{L:-42}),k:[{v:[-3,6,0,8]},{v:[0,6,0,126]}],p:[bENC,['halter',{e:'z'}]]});
V('rosca-martelo-inc','rosca-inclinada',{c:{L:-30},p:[bENC,['halter',{e:'x'}]]});
/* de barriga no banco inclinado: cb devolve o banco */
function bBarriga(h,L){return [['bloco',{c:tp(h,L,11,20),d:[52,4,17],an:90-L}],['linha',{p:[tp(h,L,13,32),[tp(h,L,13,32)[0]+4,1,0]]}],['linha',{p:[tp(h,L,13,0),[tp(h,L,13,0)[0]-8,1,0]]}],['linha',{p:[[tp(h,L,13,0)[0]-8,1,0],[tp(h,L,13,32)[0]+4,1,0]]}]]}
var BAR={h:[-12,56,0],L:50,f:[-44,8.5,8],o:-54,hd:-8};
rc('rosca-prona-inc',{y:-32,x:9,c:BAR,k:[{v:[2,4,0,8]},{v:[4,4,0,122]}],p:bBarriga(BAR.h,50).concat([['halter',{e:'z'}]])});
rc('rosca-inc-barra',{y:-32,x:9,c:as({},BAR,{L:62}),k:[{v:[2,4,0,8]},{v:[4,4,0,122]}],p:bBarriga(BAR.h,62).concat(['barra'])});
/* Scott */
var SC={h:[0,46,0],L:16,f:[32,3.5,8]},pSC=[bSEN,['bloco',{c:[27,63,0],d:[28,5,30],an:-46,z:-30}],['linha',{p:[[26,60,0],[26,1,0]]}]];
function sco(id,o){rc(id,{y:o.y||-32,x:9,pg:o.pg,c:as({},SC,o.c),k:o.k||[{a:[62,3,0,12]},{a:[62,3,0,122]}],p:pSC.concat(o.p)})}
sco('rosca-scott',{p:[['barra',{ez:1,hl:25,r:7.5}]]});
sco('rosca-inversa-scott',{pg:'p',k:[{a:[62,3,0,12]},{a:[62,3,0,108]}],p:[['barra',{ez:1,hl:25,r:7.5}]]});
sco('rosca-martelo-scott',{p:[['halter',{e:'x'}]]});
sco('rosca-scott-halt-dupla',{p:[['halter',{e:'z'}]]});
sco('rosca-scott-halt',{c:{cf:[14,-30,6,-.5,-.5,1]},k:[{an:[62,-4,0,12]},{an:[62,-4,0,122]}],p:[['halter',{e:'z',m:'n'}]]});
sco('rosca-scott-polia',{p:[['cabo',{de:[74,8,0],pega:'barra',hl:18,torre:60}]]});
sco('rosca-scott-maq',{p:[['linha',{p:[[31,62,21],'hn'],w:3.6,z:'a'}],['linha',{p:[[31,62,-21],'hf'],w:3.6,z:'a'}],['roda',{c:[31,62,21],r:5,cheia:1,z:4}],['barra',{r:0,seca:1,hl:21}]]});
rc('rosca-aranha',{y:-32,x:9,c:{h:[-20,60,0],L:44,f:[-26,3.5,7],hd:-8},k:[{v:[0,3,0,8]},{v:[4,3,0,124]}],p:[['bloco',{c:tp([-20,60],44,12,24),d:[30,5,26],an:62}],['linha',{p:[tp([-20,60],44,14,20),[8,1,0]]}],['linha',{p:[[-6,1,0],[24,1,0]]}],['barra',{ez:1,hl:25,r:7.5}]]});
/* concentrada */
F['rosca-concentrada']={y:-52,x:9,r:'hn',c:{h:[0,46,0],L:34,f:[26,3.5,17,1,.2,.9],cf:[14,-22,17,-.6,-.4,1]},k:[{vn:[8,-3,-10,10]},{vn:[8,-3,-10,126]}],p:[bSEN,['halter',{e:'z',m:'n'}]]};
F['rosca-concentrada-pe']={y:-38,x:8,r:'hn',c:{h:[-15,66,0],L:58,f:[0,3.5,11],hd:-12,tf:[8,46,-10,-.6,.2,-1]},k:[{vn:[2,2,0,8]},{vn:[4,2,-14,124]}],p:[['halter',{e:'z',m:'n'}]]};
F['rosca-concentrada-barra']={y:-52,x:9,r:'hn',c:{h:[0,46,0],L:32,f:[26,3.5,17,1,.2,.9]},k:[{v:[10,-3,-4,12]},{v:[10,-3,-4,122]}],p:[bSEN,['barra',{hl:22,r:7}]]};
/* antebraço: só o punho se mexe. O halter ou a barra gira em volta do punho */
function punho(id,o){var sg=o.s||1;F[id]={y:o.y||-36,x:o.x||9,T:2200,r:0,m:'antebraco',c:o.c,k:[{},{}],pg:o.pg,p:(o.p||[]).concat([function(E){
    var t=(1-Math.cos(2*Math.PI*E.ph))/2,an=(-34+78*t)*R,out=[],P=[];['n','f'].forEach(function(k){if(o.m&&o.m!==k)return;var A=E.J['a'+k],d=A.d,u=o.u||[0,1,0],q;u=[u[0]-d[0]*(d[0]*u[0]+d[1]*u[1]+d[2]*u[2]),u[1]-d[1]*(d[0]*u[0]+d[1]*u[1]+d[2]*u[2]),u[2]-d[2]*(d[0]*u[0]+d[1]*u[1]+d[2]*u[2])];
      q=[0,1,2].map(function(i){return E.J['h'+k][i]+8.5*(d[i]*Math.cos(an)+u[i]*Math.sin(an))});P.push(q);out.push(['linha',{p:['h'+k,q],c:'mao',w:6,z:E.V(q)[2]+(o.zm||2)}]);
      if(o.halter)out.push(['halter',{m:k,p:q,e:'z'}]);});
    if(!o.halter)out.push(['barra',{em:P.length>1?[0,1,2].map(function(i){return (P[0][i]+P[1][i])/2}):P[0],n:[0,0,1],hl:o.hl||27,r:o.cabo?0:7,seca:o.cabo?1:0}]);
    if(o.cabo)out.push(['cabo',{de:o.cabo,a:[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2,0],torre:60}]);return out}])}}
var PU={h:[0,46,0],L:34,f:[32,3.5,7]};
punho('punho-flexao-barra',{pg:'s',c:as({},PU,{t:[38,53,7,-1,-.6,.4]}),p:[bSEN]});
punho('punho-extensao-barra',{pg:'p',c:as({},PU,{t:[38,53,7,-1,-.6,.4]}),p:[bSEN]});
punho('punho-polia',{pg:'s',c:as({},PU,{t:[38,53,7,-1,-.6,.4]}),p:[bSEN],cabo:[76,8,0]});
var PB=[['bloco',{c:[17,48,0],d:[40,5,30],z:-30}],['linha',{p:[[8,46,0],[8,1,0]]}],['linha',{p:[[30,46,0],[30,1,0]]}]],PJ=as({},JOE,{h:[-20,38,0],L:32,t:[38,54,9,-1,-.6,.4]});
punho('punho-flexao-halt',{pg:'s',c:PJ,p:PB,halter:1});
punho('punho-extensao-halt',{pg:'p',c:PJ,p:PB,halter:1});
punho('punho-atras',{y:46,c:{a:[-17,8,0,3]},u:[-1,0,0],hl:27});
F['rolo-punho']={y:-38,x:7,T:3600,r:0,m:'antebraco',c:{a:[86,3,0,4]},k:[{},{}],p:[['linha',{p:['hn','hf'],c:'bar',w:4,z:24}],function(E){var t=(1-Math.cos(2*Math.PI*E.ph))/2,p=E.J.hm,y=lerpF(12,p[1]-22,t);return [['linha',{p:[p,[p[0],y,0]],c:'cab',w:1.7,z:10}],['anilha',{em:[p[0],y,0],n:[1,0,.5],r:9,z:12}],['roda',{c:'hm',n:[0,0,1],r:3+3*t,cheia:1,z:25}]]}]};
F['aperto-anilha']={y:-62,x:6,T:2800,r:0,m:'antebraco',c:{a:[2,9,0,4]},k:[{a:[-2,8,0,2],sh:-1},{a:[7,15,0,12],sh:2}],p:[['anilha',{em:{p:'hn',r:'w',o:[0,-9,1.4]},n:[0,0,1],r:9.5}],['anilha',{em:{p:'hn',r:'w',o:[0,-9,-1.4]},n:[0,0,1],r:9.5,z:-3}],['anilha',{em:{p:'hf',r:'w',o:[0,-9,1.4]},n:[0,0,1],r:9.5}],['anilha',{em:{p:'hf',r:'w',o:[0,-9,-1.4]},n:[0,0,1],r:9.5,z:-3}]]};
/* ================= TRÍCEPS ================= */
function tr(id,o){F[id]={y:o.y||-34,x:o.x||7,c:as({L:9,h:[-2,70,0]},o.c),k:o.k||[{a:[2,o.ab||4,0,o.e||118]},{a:[2,o.ab||4,0,8]}],p:o.p,pg:o.pg,r:'hn'}}
tr('pulley',{p:[['cabo',{de:[24,132,0],pega:'barra',hl:17,tx:14}]]});
tr('pulley-v',{e:98,p:[['cabo',{de:[24,132,0],a:{p:'hm',r:'w',o:[3,6,0]},pega:'v',tx:14}]]});
tr('pulley-inverso',{pg:'s',e:104,c:{L:2},p:[['cabo',{de:[24,132,0],pega:'barra',hl:17,tx:14}]]});
tr('triceps-corda',{y:-50,k:[{a:[2,3,-12,118]},{a:[2,13,10,8]}],p:[['cabo',{de:[24,132,0],a:{p:'hm',r:'w',o:[2,7,0]},pega:'corda',tx:14}]]});
tr('pulley-uni',{c:{cf:CIN},k:[{an:[2,4,0,118]},{an:[2,4,0,8]}],p:[['cabo',{de:[24,132,13],a:'hn',tx:14}]]});
tr('triceps-maq',{c:{h:[0,46,0],L:4,f:[32,3.5,8]},k:[{a:[56,5,0,104]},{a:[56,5,0,14]}],p:[bENV,['bloco',{c:[17,66,0],d:[24,5,30],an:-32,z:-30}],['linha',{p:[[18,64,0],[24,40,0],[24,1,0]]}],['linha',{p:[[25,70,20],'hn'],w:3.6,z:'a'}],['linha',{p:[[25,70,-20],'hf'],w:3.6,z:'a'}]]});
/* testa: deitado, o cotovelo fica parado */
function tst(id,o){pil(id,as({c:as({},DEI,o.c),k:o.k||[{a:[94,o.ab||2,0,6]},{a:[o.f||104,o.ab||2,0,o.e||112]}],p:[bRETO].concat(o.p),pg:o.pg,r:'hn'},o.d))}
tst('testa',{p:[['barra',{ez:1,hl:25,r:7.5}]]});
F['testa-ez']=F.testa;
tst('testa-ez-nuca',{k:[{a:[112,2,0,6]},{a:[132,2,0,112]}],p:[['barra',{ez:1,hl:25,r:7.5}]]});
tst('testa-halt',{p:[['halter',{e:'u'}]]});
tst('testa-halt-pronado',{pg:'p',p:[['halter',{e:'z'}]]});
tst('testa-halt-uni',{c:{af:[-4,30,0,20]},k:[{an:[94,2,0,6]},{an:[104,2,0,114]}],p:[['halter',{e:'u',m:'n'}]]});
tst('tate',{d:{y:-56,x:26},k:[{a:[90,4,0,8]},{a:[86,34,-104,128]}],p:[['halter',{e:'z'}]]});
F['triceps-polia-deitado']=as({},DEITC,{r:'hn',c:DEI,k:[{a:[104,2,0,112]},{a:[94,2,0,6]}],p:[bRETO,['cabo',{de:[-92,12,0],pega:'barra',hl:17,torre:60}]]});
F['testa-inc']={y:-28,x:10,r:'hn',c:INC,k:[{a:[128,2,0,6]},{a:[142,2,0,108]}],p:[bENC,['barra',{hl:26}]]};
F['triceps-polia-inc']={y:-28,x:10,r:'hn',c:INC,k:[{a:[148,2,0,108]},{a:[136,2,0,8]}],p:[bENC,['cabo',{de:[-74,12,0],pega:'barra',hl:17,torre:60}]]};
F['testa-dec']=as({},DEITC,{r:'hn',c:DEC,k:[{a:[80,2,0,6]},{a:[94,2,0,112]}],p:[bDEC,['barra',{ez:1,hl:25,r:7.5}],F['supino-dec'].p[2],F['supino-dec'].p[3]]});
V('testa-halt-dec','testa-dec',{p:[bDEC,['halter',{e:'u'}],F['supino-dec'].p[2],F['supino-dec'].p[3]]});
/* francês: cotovelo para o alto, desce atrás da cabeça */
function fr(id,o){F[id]={y:o.y||-36,x:7,c:as({hd:4},o.c),k:o.k||[{t:[0,143,3.5,.6,.2,.9]},{t:[-15,113,3.5,.6,.4,.9]}],p:o.p,r:'hn',T:o.T}}
fr('frances',{y:34,p:[['halter',{m:'n',p:{p:'hm',r:'w',o:[0,-4,0]},e:'x',g:1.1}]]});
fr('frances-sentado',{c:SEN,k:[{t:[0,118,3.5,.6,.2,.9]},{t:[-15,88,3.5,.6,.4,.9]}],p:[['banco',{enc:34}],['halter',{m:'n',p:{p:'hm',r:'w',o:[0,-4,0]},e:'x',g:1.1}]]});
fr('frances-uni',{c:{cf:CIN},k:[{an:[172,2,0,6]},{an:[172,2,0,128]}],p:[['halter',{e:'z',m:'n'}]]});
fr('frances-barra',{k:[{a:[172,4,0,6]},{a:[172,4,0,122]}],p:[['barra',{hl:26}]]});
fr('frances-kb',{y:58,p:[['kb',{junto:1,d:'b'}]]});
fr('frances-toalha',{y:44,x:8,T:3000,k:[{tn:[-14,112,8,.6,.4,1],tf:[-13,86,-3,-.6,-1,-1]},{tn:[-2,142,11,.6,.4,1],tf:[-13,96,-3,-.6,-1,-1]}],p:[['elastico',{p:['hn','hf'],w:3.4,z:8}]]});
var GAR=as({L:16,h:[-4,69,0]},AFA);
fr('triceps-corda-acima',{c:as({},GAR,{L:26}),k:[{a:[158,3,0,112]},{a:[148,6,0,8]}],p:[['cabo',{de:[-54,120,0],a:{p:'hm',r:'w',o:[-6,1,0]},pega:'corda'}]]});
fr('triceps-polia-acima-uni',{c:{cf:CIN},k:[{an:[170,2,0,122]},{an:[172,2,0,6]}],p:[['cabo',{de:[-46,8,11],a:'hn',torre:60}]]});
fr('triceps-polia-ajoelhado',{c:as({},JOE,{L:32,h:[0,38.5,0]}),k:[{a:[140,3,0,112]},{a:[132,6,0,8]}],p:[['cabo',{de:[-58,108,0],pega:'barra',hl:15}]]});
/* coice */
F['triceps-coice']=(function(){var b=F['remada-uni'].c;return {y:-32,x:13,r:'hn',c:b,k:[{an:[-6,3,0,84]},{an:[-10,3,0,4]}],p:bLado(6).concat([['halter',{m:'n',e:'x'}]])}})();
F['coice-duplo']={y:-34,x:9,r:'hn',c:as({hd:-14},CUR,{L:66}),k:[{a:[-6,3,0,80]},{a:[-10,3,0,4]}],p:[['halter',{e:'x'}]]};
F['triceps-coice-polia']={y:-34,x:9,r:'hn',c:{h:[-15,66,0],L:62,fn:[-14,3.5,6],ff:[8,3.5,-6],hd:-12,tf:[12,44,-10,-.6,.2,-1]},k:[{an:[-6,3,0,88]},{an:[-10,3,0,4]}],p:[['cabo',{de:[56,16,11],a:'hn',torre:60}]]};
/* mergulhos */
var MB=[['bloco',{c:[-22,35,0],d:[20,5,52]}],['linha',{p:[[-28,33,0],[-28,1,0]]}],['linha',{p:[[-16,33,0],[-16,1,0]]}]];
F.mergulho={y:-32,x:9,r:'s',c:{t:[-17,39.5,16,-1,.2,.3],f:[52,3.5,6],q:0},k:[{h:[-3,43,0],L:-3},{h:[-1,29,0],L:-2}],p:MB};
V('mergulho-peso','mergulho',{p:MB.concat([['anilha',{em:{p:'p',r:'w',o:[13,9,0]},n:[.25,1,0],r:12,z:26}]])});
F['triceps-corpo']={y:-32,x:9,r:'s',c:{f:[-62,8.5,6],o:-54,t:[36,60,13,.6,-.3,.3]},k:[pk(-62,8.5,84),pk(-62,8.5,66)],p:[['linha',{p:[[36,60,-32],[36,60,32]],w:3.6,z:0}],['linha',{p:[[36,60,-32],[36,1,-32]]}],['linha',{p:[[36,60,32],[36,1,32]],z:20}]]};
function par(id,o){F[id]=as({y:-34,x:9,r:'s',c:as({t:[2,62,18,-1,.1,.3],g:[-4,2,0,64],q:60},o.c),k:[as({h:[0,68,0],L:3},o.a),as({h:[-1,47,0],L:12},o.b)],p:o.p||[['linha',{p:[[-32,62,-18],[24,62,-18]]}],['linha',{p:[[-28,62,-18],[-28,1,-18]]}],['linha',{p:[[20,62,-18],[20,1,-18]]}],['linha',{p:[[-32,62,18],[24,62,18]],z:4}],['linha',{p:[[-28,62,18],[-28,1,18]],z:-3}],['linha',{p:[[20,62,18],[20,1,18]],z:-3}]]},o.d)}
par('paralelas',{});
par('mergulho-peito',{c:{t:[2,62,21,-1,.2,1],g:[30,2,0,84]},a:{h:[-11,69,0],L:20},b:{h:[-25,53,0],L:46}});
par('mergulho-anel',{d:{y:-58,x:7},c:{t:[2,60,17,-1,.1,.5],g:[8,2,0,78]},a:{h:[0,66,0]},b:{h:[-2,45,0]},p:[['elastico',{p:[[2,150,17],{p:[2,60,17],r:'w',o:[0,7,0]}],w:2,z:16}],['elastico',{p:[[2,150,-17],{p:[2,60,-17],r:'w',o:[0,7,0]}],w:2}],['roda',{c:[2,64,17],n:[.9,0,.5],r:6,z:17}],['roda',{c:[2,64,-17],n:[.9,0,.5],r:6}],['linha',{p:[[2,150,-26],[2,150,26]]}]]});
par('mergulho-maq',{c:{g:null,f:[32,3.5,8],q:null},a:{h:[0,46,0],L:3,t:[8,63,18,-1,.1,.3]},b:{h:[0,46,0],L:3,t:[8,41.5,17,-1,-.2,.3]},p:[bENV,['linha',{p:[[-40,60,17],'hn'],w:3.6,z:'a'}],['linha',{p:[[-40,60,-17],'hf'],w:3.6,z:'a'}],['linha',{p:[[-40,1,0],[-40,60,0]]}],['linha',{p:[[-40,60,-17],[-40,60,17]]}]]});
/* ================= PERNAS ================= */
var NUCA=[-7,-2,24,-.8,-1,.4],bNUCA=['barra',{em:'nuca',r:9.5}],FR=[1,.05,.12],FA=[1,.05,1],LADOH=[1,-41,13,-.8,-.3,.6];
function fz(x,z,p){return [x,3.5,z].concat(p||FR)}
function ag(id,o){F[id]={y:o.y==null?-30:o.y,x:o.x||8,c:as({c:NUCA,f:fz(0,5.5)},o.c),k:o.k||[as({h:[0,71,0],L:3},o.a),as({h:sq(87,32),L:35},o.b)],p:o.p||[bNUCA],r:o.r||'s',T:o.T,pg:o.pg}}
ag('agach-livre',{});
ag('agach-profundo',{b:{h:sq(110,36),L:28}});
ag('agach-aberto',{y:-64,c:{f:fz(0,25,FA)},a:{h:[0,66,0]},b:{h:[-13,34,0],L:28}});
ag('agach-fechado',{y:-64,c:{f:fz(0,2.5)},b:{h:sq(84,35),L:38}});
ag('agach-caixa',{y:-34,b:{h:[-22,38,0],L:40},p:[bNUCA,['bloco',{c:[-24,14,0],d:[24,28,28]}]]});
ag('smith',{c:{f:fz(12,6)},a:{h:[-1,70,0],L:2},b:{h:[-6,37,0],L:9},p:[['smith',{em:'nuca'}]]});
ag('agach-pistol-smith',{c:{f:null,fn:[8,3.5,2].concat(FR),gf:[34,4,0,6]},k:[{h:[-1,70,0],L:2,gf:[44,4,0,4]},{h:[-6,39,0],L:12,gf:[70,4,0,4]}],p:[['smith',{em:'nuca'}]]});
/* peso do corpo */
var BF={c:null,v:[88,4,0,4]};
ag('agach-corpo',{c:BF,p:[]});
ag('agach-cadeira',{y:-34,c:as({f:fz(6,6)},{c:null,c_:0,v:[70,4,0,4]}),a:{h:[4,70,0],L:3},b:{h:[-18,44,0],L:26},p:[['bloco',{c:[-20,33,0],d:[26,4,26]}],['bloco',{c:[-33,56,0],d:[4,42,26]}],['linha',{p:[[-32,31,10],[-32,1,10]]}],['linha',{p:[[-9,31,10],[-9,1,10]]}],['linha',{p:[[-32,31,-10],[-32,1,-10]]}],['linha',{p:[[-9,31,-10],[-9,1,-10]]}]]});
delete F['agach-cadeira'].c.c_;
ag('agach-elastico',{y:-48,c:{c:[12,-1,15,-.2,-1,.8]},p:[['elastico',{p:['hn',[4,1.5,8]],z:9}],['elastico',{p:['hf',[4,1.5,-8]]}],['elastico',{p:[[4,1.5,8],[4,1.5,-8]]}]]});
ag('agach-pistol',{c:{c:null,v:[86,3,0,4],f:null,fn:[0,3.5,2].concat(FR)},k:[{h:[0,70.5,0],L:3,gf:[32,2,0,4]},{h:sq(100,36),L:36,gf:[118,2,0,6]}]  ,p:[]});
ag('agach-pistol-banco',{y:-38,c:{c:null,v:[84,3,0,4],f:null,fn:[0,43.5,5].concat(FR)},k:[{h:[0,111,0],L:3,gf:[4,3,0,6]},{h:sq(84,33,43.5),L:40,gf:[42,3,0,4]}],p:[['bloco',{c:[1,20,8],d:[30,40,18]}]]});
ag('agach-sissy',{c:{c:null,tf:[24,84,-22,-.3,-1,-.6],vn:[10,12,0,16],f:[0,11.5,5],o:-58},k:[{h:[3,79,0],L:0},{h:[13,40,0],L:-46,tf:[24,72,-22,-.3,-1,-.6]}],p:[['linha',{p:[[26,0,-23],[26,120,-23]],z:-60}],['linha',{p:[[16,1,-23],[36,1,-23]]}]]});
ag('agach-parede',{c:{c:null,v:[6,6,0,10],f:fz(20,6)},k:[{h:[-14.5,41,0],L:0},{h:[-14.5,37.3,0],L:0,sh:-.8}],T:3000,r:0,p:[['parede',{x:-27}]]});
/* halteres e kettlebells */
ag('goblet',{y:-36,c:{c:[14,-12,3.5,-.4,-1,.7]},p:[['halter',{m:'n',p:'hm',e:'u',g:1.1}]],b:{L:26,h:sq(94,34)}});
ag('agach-halt',{c:{c:null,v:[2,8,0,4]},b:{L:28,h:sq(84,32)},p:[['halter',{e:'f'}]]});
ag('agach-halt-banco',{y:-36,c:{c:null,v:[2,8,0,4]},b:{L:34,h:[-22,40,0]},p:[['bloco',{c:[-28,28,0],d:[24,5,44]}],['linha',{p:[[-28,26,-16],[-28,1,-16]]}],['linha',{p:[[-28,26,16],[-28,1,16]]}],['halter',{e:'f'}]]});
ag('agach-frontal-kb',{y:-44,c:{c:[10,-4,8,-.1,-1,.4]},b:{L:20,h:sq(90,35)},p:[['kb',{d:'r'}]]});
ag('agach-acima',{y:-40,c:{c:null,vn:[178,4,0,3],af:[10,34,0,20]},b:{L:20,h:sq(90,35)},p:[['kb',{m:'n',d:'r'}]]});
/* barra na frente */
ag('agach-frontal',{y:-34,c:{c:[10,1,12,1,.2,.35]},b:{L:19,h:sq(92,37)},p:[['barra',{em:{p:'rack',o:[1,1,0]},r:9.5}]]});
ag('agach-zercher',{y:-34,c:{c:null,a:[30,4,-10,116]},b:{L:22,h:sq(90,36)},p:[function(E){var a=E.J.en,b=E.J.ef,d=E.J.cf.F;return ['barra',{em:[(a[0]+b[0])/2+d[0]*4,(a[1]+b[1])/2+d[1]*4+3,0],r:9.5}]}]});
/* pés afastados */
ag('agach-sumo',{y:-68,c:{c:null,f:fz(0,25,FA)},k:[{h:[0,65.5,0],L:3,t:[5,56,3,-.6,-.3,1]},{h:[-9,33,0],L:18,t:[7,23,3,-.6,-.3,1]}],p:[['halter',{m:'n',p:{p:'hm',r:'w',o:[0,-4,0]},e:'u',g:1.15}]]});
ag('agach-jefferson',{y:-52,x:10,c:{c:null,f:null,fn:[-6,3.5,20].concat(FA),ff:[8,3.5,-20,1,.05,-1],w2:26},k:[{h:[0,66.5,0],L:3,tn:[-14,62,8,-.8,-.2,1],tf:[19,62,-4,.3,-.5,-1]},{h:[-2,34,0],L:12,tn:[-16,26,8,-.8,-.2,1],tf:[20,26,-4,.3,-.5,-1]}],p:[function(E){return ['barra',{em:[2,E.J.hm[1],2],n:[1,0,-.1],hl:40,r:9.5}]}]});
/* hack e pêndulo: costas no apoio inclinado */
function hk(id,o){var L=o.L||-26,P0=o.a,P1=o.b;F[id]={y:o.y||-30,x:9,r:'s',c:as({L:L,f:o.f,o:o.o==null?22:o.o,c:[9,2,14,.2,-1,.9]},o.c),k:[{h:P0},{h:P1}],p:o.p}}
function trilho(L){return [['linha',{p:[tp([0,0],L,-15,8),tp([0,0],L,-15,150)],w:4.6}],['linha',{p:[tp([0,0],L,-15,150),[tp([0,0],L,-15,150)[0],1,0]]}],['linha',{p:[tp([0,0],L,-15,8),[tp([0,0],L,-15,150)[0],1,0]]}],function(E){return [['bloco',{c:{p:'w',r:'p',o:[-11,2,0]},d:[4,44,19],an:-L}],['bloco',{c:{p:'sn',o:[1,8,1]},d:[12,4,8],an:-L,z:30}],['bloco',{c:{p:'sf',o:[1,8,-1]},d:[12,4,8],an:-L,z:-20}]]}]}
hk('hack',{L:-30,a:[8,62,0],b:tp([8,62],-30,0,-31),f:[41,9,8],p:trilho(-30).concat([['bloco',{c:[45,3.5,0],d:[24,4,34],an:22}]])});
hk('hack-fechado',{y:-52,L:-30,a:[8,62,0],b:tp([8,62],-30,0,-33),f:[37,8,2.5],p:trilho(-30).concat([['bloco',{c:[45,3.5,0],d:[24,4,34],an:22}]])});
hk('agach-maq',{L:-14,a:[0,66,0],b:[-9,37,0],f:[20,5,8],o:10,c:{},p:[['linha',{p:[[-58,1,0],[-58,128,0]]}],['linha',{p:[[-58,1,0],[34,1,0]]}],function(E){return [['linha',{p:[[-58,128,0],{p:'w',r:'p',o:[-12,16,0]}]}],['bloco',{c:{p:'w',r:'p',o:[-11,2,0]},d:[4,42,19],an:14}],['bloco',{c:{p:'sn',o:[1,8,1]},d:[12,4,8],z:30}],['bloco',{c:{p:'sf',o:[1,8,-1]},d:[12,4,8],z:-20}],['disc_',{}]].slice(0,4)},['bloco',{c:[21,1.5,0],d:[26,3,34],an:10}]]});
F['agach-maq'].k[1].L=-4;F['agach-maq'].k[0].L=-14;
ag('hack-barra',{y:38,x:9,c:{c:null},k:[{h:[1,71,0],L:2,t:[-11,66,14,-1,-.3,.4]},{h:[-4,42,0],L:22,t:[-15,36,14,-1,-.3,.6]}],p:[['barra',{r:10}]]});
/* leg press */
function lp45(z,y,x){return {y:y,x:x,r:'fn',c:{h:[-6,22,0],L:-50,a:[16,8,0,26],q:0},k:[{f:[33,52,z,.35,1,z<4?.02:.25]},{f:[48,62,z,.35,1,z<4?.02:.2]}],p:[['banco',{enc:46,ass:6,sa:-14}],['linha',{p:[[-10,8,0],[72,84,0]],z:-88}],['linha',{p:[[64,1,0],[72,84,0]]}],['linha',{p:[[-20,1,0],[66,1,0]]}],function(E){return ['bloco',{c:{p:'am',r:'w',o:[3.5,6.5,0]},d:[5,34,36],an:44,z:-12}]}]}}
F['leg-press']=lp45(9,-26,12);
F['leg-press-fechado']=lp45(2.5,-52,20);
F['leg-press-horizontal']={y:-26,x:12,r:'fn',c:{h:[-14,30,0],L:-24,c:[2,-34,14,-1,-.2,.6],q:0},k:[{f:[30,33,8,.2,1,.25]},{f:[50,33,8,.2,1,.2]}],p:[['banco',{enc:46,ass:12}],function(E){return ['bloco',{c:{p:'am',r:'w',o:[5.5,5,0]},d:[5,38,36],an:4,z:-12}]},['linha',{p:[[-10,6,0],[72,6,0]]}],['linha',{p:[{p:'am',r:'w',o:[8,-10,0]},[66,6,0]],z:-40}]]};
F['leg-press-smith']={y:-28,x:14,r:'fn',c:{h:[0,10,0],L:-90,v:[70,16,0,6],q:0},k:[{f:[2,50,8,-1,.2,.35]},{f:[2,75,8,-1,.2,.2]}],p:[['smith',{em:{p:'am',r:'w',o:[3,4,0]},top:112}]]};
F['leg-press-smith'].c.v=null;F['leg-press-smith'].c.a=[-2,26,0,8];
/* cadeiras */
var CAD={h:[0,50,0],L:-8,c:[3,-36,13,-1,-.2,.6]},pCAD=[['banco',{enc:46,ass:20}]];
function rolo(k,d,o){return function(E){return [['linha',{p:[['kn','kf'].indexOf(k)>-1?k:[33,50,0],{p:'am',o:[0,0,0]}],w:3.4,z:-20}]].slice(0,0).concat([['roda',{c:{p:'am',r:'w',o:d},n:[0,0,1],r:4.6,cheia:1,z:o||14}],['linha',{p:[[33,48,-14],{p:'am',r:'w',o:d}],w:3.6,z:-22}]])}}
F.extensora={y:-32,x:9,r:'fn',c:CAD,k:[{g:[76,3,0,74]},{g:[78,3,0,4]}],p:pCAD.concat([rolo(0,[5,4,0])])};
F['extensora-uni']={y:-44,x:9,r:'fn',c:as({gf:[76,3,0,74]},CAD),k:[{gn:[76,3,0,74]},{gn:[78,3,0,4]}],p:pCAD.concat([function(E){return [['roda',{c:{p:'fn',r:'w',o:[5,4,0]},n:[0,0,1],r:4.6,cheia:1,z:14}],['linha',{p:[[33,48,14],{p:'fn',r:'w',o:[5,4,0]}],w:3.6,z:20}]]}])};
F['flexora-sent']={y:-32,x:9,r:'fn',c:CAD,k:[{g:[82,3,0,6]},{g:[82,3,0,98]}],p:pCAD.concat([['bloco',{c:[22,63,0],d:[16,5,24],z:30}],rolo(0,[-3,-6,0])])};
F['flexora-elastico']={y:-32,x:9,r:'fn',c:{h:[0,46,0],L:-4,c:[2,-33,14,-1,-.2,.6],gf:[86,4,0,84]},k:[{gn:[84,3,0,22]},{gn:[84,3,0,104]}],p:[bSEN,['elastico',{p:[[82,30,6],'fn'],z:4}],['linha',{p:[[82,1,6],[82,48,6]],z:-20}],['linha',{p:[[74,1,6],[90,1,6]],z:-21}]]};
F.flexora={y:-28,x:12,r:'fn',c:{h:[0,45,0],L:92,t:[39,30,12,-.3,-1,1],hd:-8,q:20},k:[{g:[-2,3,0,4]},{g:[2,3,0,112]}],p:[['bloco',{c:[14,34,0],d:[84,5,20],an:-2}],['linha',{p:[[42,32,0],[42,1,0]]}],['linha',{p:[[-14,34,0],[-14,1,0]]}],['roda',{c:{p:'am',r:'w',o:[2,6,0]},n:[0,0,1],r:4.6,cheia:1,z:14}],['linha',{p:[[-34,40,0],{p:'am',r:'w',o:[2,6,0]}],w:3.6,z:-22}]]};
F['flexora-bola']={y:-28,x:12,r:'fn',c:{L:-118,t:[2,2.6,25,0,-.3,1],q:20},k:[{h:[0,31,0],f:[66,44,5,1,.05,.1],L:-118,hd:22},{h:[-1,38,0],f:[34,44,5,1,.05,.1],L:-128,hd:32}],p:[function(E){return ['bola',{c:[E.J.am[0]+1,20,0],r:20,z:-40}]}]};
F['flexora-deslizante']={y:-28,x:12,r:'fn',c:{t:[0,2.6,25,0,-.3,1],q:0},k:[{h:[0,14,0],L:-98,hd:6,f:[65,6,6,1,.05,.1]},{h:[-1,30,0],L:-120,hd:26,f:[29,6,6,1,.05,.1]}],p:[function(E){return [['bloco',{c:[E.J.fn[0],1.5,6],d:[14,2.5,9],cor:'ela',z:3,top:0}],['bloco',{c:[E.J.ff[0],1.5,-6],d:[14,2.5,9],cor:'ela',z:-30,top:0}]]}]};
F['flexora-pe']={y:-32,x:8,r:'fn',c:{h:[0,71,0],L:7,ff:fz(0,-5.5),t:[24,82,12,-.4,-1,.5]},k:[{gn:[-2,2,0,6]},{gn:[-2,2,0,104]}],p:[['linha',{p:[[28,0,0],[28,96,0]]}],['linha',{p:[[24,82,-14],[24,82,14]],w:4,z:0}],['bloco',{c:[13,52,0],d:[5,14,20],z:-8}],['roda',{c:{p:'fn',o:[-5,2,0]},n:[0,0,1],r:4.6,cheia:1,z:16}],['linha',{p:[[8,38,14],{p:'fn',o:[-5,2,3]}],w:3.6,z:17}],['linha',{p:[[16,1,0],[42,1,0]]}]]};
/* afundos: de dois em dois quadros, com o pé no lugar */
var BAI={h:[0,38,0],fn:[25,3.5,5.5].concat(FR),ff:[-29,10,-5.5,1,.05,-.12],on:0,of:-52},EMP={h:[0,71,0],fn:[0,3.5,5.5].concat(FR),ff:[0,3.5,-5.5,1,.05,-.12],on:0,of:0};
function mv(P,dx){var o=as({},P);o.h=[P.h[0]+dx,P.h[1],0];o.fn=[P.fn[0]+dx].concat(P.fn.slice(1));o.ff=[P.ff[0]+dx].concat(P.ff.slice(1));return o}
function af(id,o){F[id]={y:o.y||-32,x:8,c:o.c,k:[as({},EMP),as({},mv(BAI,o.dx||0),o.b)],p:o.p,r:o.r||'p'}}
var HV={v:[2,7,0,4]},hF=['halter',{e:'f'}];
af('afundo',{c:HV,dx:26,p:[hF],r:'fn'});
af('afundo-reverso',{c:HV,dx:-25,p:[hF],r:'fn'});F['afundo-reverso'].y=-38;
af('afundo-barra',{c:{c:NUCA},dx:26,p:[bNUCA],r:'fn'});
af('afundo-corpo',{c:{c:CIN},dx:26,p:[],r:'fn'});
af('afundo-elevado',{c:{c:NUCA},dx:-25,p:[bNUCA,['degrau',{x:3,y:9,l:26}]],r:'fn'});
(function(){var k=F['afundo-elevado'].k;F['afundo-elevado'].c={c:NUCA};k[0]=as({},k[0],{h:[0,80,0],fn:[0,12.5,5.5].concat(FR),ff:[0,12.5,-5.5,1,.05,-.12]});k[1]=as({},k[1],{h:[-25,40,0],fn:[0,12.5,5.5].concat(FR),ff:[-54,10,-5.5,1,.05,-.12],L:6});F['afundo-elevado'].p[1]=['degrau',{x:3,y:9,l:26,w:30}]})();
F['afundo-suspenso']={y:-32,x:8,r:'p',c:{c:CIN,fn:[0,3.5,2].concat(FR)},k:[{h:[-3,70,0],L:4,ff:[-30,30,-6,1,-.2,-.1],qf:60},{h:[-18,40,0],L:14,ff:[-58,34,-6,1,-.6,-.1],qf:60}],p:[['elastico',{p:[[-44,142,-6],'ff'],w:2}],['linha',{p:[[-58,142,-6],[-30,142,-6]]}]]};
F['afundo-lateral']={y:-74,x:7,r:'s',c:{c:NUCA},k:[{h:[0,71,0],L:3,fn:[0,3.5,5].concat(FR),ff:[0,3.5,-5,1,.05,-.12]},{h:[-14,38,26],L:32,fn:[0,3.5,34,1,.05,.5],ff:[0,3.5,-22,1,.05,-.1]}],p:[bNUCA]};
/* passada: anda de verdade, e o chão passa por baixo */
function passada(id,c,p){var D=50;F[id]={y:-32,x:8,T:4200,r:'p',c:c,fn:function(f){
    var q=f*2,x=D*q,o={h:[0,38+32.5*Math.pow(Math.sin(Math.PI*q),2),0]};
    function pe(a,b){/* apoiado em a; sai em a+.6 e pousa em a+1.4 */var u=(q-b-.62)/.76,i=0;while(u>2.632){u-=2.632;i++}while(u<-0.001){u+=2.632;i--}
      var base=a+i*2*D;if(u<1){var e=(1-Math.cos(Math.PI*u))/2;return [base-2*D*0+2*D*e-x,3.5+16*Math.sin(Math.PI*u),-46*Math.sin(Math.PI*Math.min(1,u*1.3))*(u<.77?1:0)]}
      return null}
    /* pé de perto pousa em D/2 no instante 0; o de longe, em 3D/2 no instante 1 */
    function onde(t0){var r=q-t0;while(r<0)r+=2;while(r>=2)r-=2;var X;
      if(r<.66){X=D*.5-D*r;return [X,3.5,0]}
      if(r<1){var v=(r-.66)/.34;return [D*.5-D*r,3.5+6.5*v*v,-52*v]}
      if(r<1.12){return [D*.5-D*r,10+0*r,-52]}
      var w=(r-1.12)/.88,e=(1-Math.cos(Math.PI*w))/2,x0=D*.5-D*1.12,x1=D*.5;return [x0+(x1-x0)*e,10*(1-w)+3.5*w+13*Math.sin(Math.PI*w),-52*(1-e)]}
    var a=onde(0),b=onde(1);o.fn=[a[0],a[1],5.5,1,.05,.12];o.on=a[2];o.ff=[b[0],b[1],-5.5,1,.05,-.12];o.of=b[2];return o},p:p.concat([chao(2*D,4)])}}
/* marcas no chão que passam para trás: volta = quanto anda em um ciclo */
function chao(volta,n,o){o=o||{};return function(E){var P=[],i,d=volta/n,x;for(i=-3;i<6;i++){x=i*d-(E.ph*volta)%d;if(x<-(o.l||56)||x>(o.l||56))continue;P.push(['linha',{p:[[x,(o.y||0)+(o.s||0)*x+.4,-15],[x,(o.y||0)+(o.s||0)*x+.4,15]],w:1.6,z:-84}])}return P}}
passada('passada',HV,[hF]);
passada('passada-barra',{c:NUCA},[bNUCA]);
passada('passada-corpo',{c:CIN},[]);
/* búlgaro */
var bPE=[['bloco',{c:[-46,33,0],d:[18,5,34]}],['linha',{p:[[-46,31,-10],[-46,1,-10]]}],['linha',{p:[[-46,31,10],[-46,1,10]]}]];
F.bulgaro={y:-32,x:8,r:'p',c:as({fn:[12,3.5,4].concat(FR),ff:[-44,39,-5,1,-.6,-.1],qf:78},HV),k:[{h:[2,69.5,0],L:8},{h:[-8,40,0],L:16}],p:bPE.concat([hF])};
F['bulgaro-smith']={y:-32,x:8,r:'p',c:{fn:[17,3.5,4].concat(FR),ff:[-42,39,-5,1,-.6,-.1],qf:78,c:NUCA},k:[{h:[1,69,0],L:3},{h:[1,41,0],L:3}],p:bPE.concat([['smith',{em:'nuca'}]])};
/* subida no banco */
var CX=[['bloco',{c:[25,16,0],d:[34,32,34]}]];
function su(id,o){F[id]={y:-34,x:9,r:'p',c:as({fn:[20,35.5,5].concat(FR)},o.c),k:[as({h:[4,68.5,0],L:12,ff:[-8,7,-5.5,1,.05,-.12],of:-34},o.a),as({h:[20,103,0],L:2,ff:[10,41,-5.5,1,.05,-.12],of:-10},o.b)],p:CX.concat(o.p)}}
su('step-up',{c:HV,p:[hF]});
su('step-up-barra',{c:{c:NUCA},p:[bNUCA]});
F['step-up-joelho']={y:-34,x:9,r:'kf',c:{fn:[20,35.5,5].concat(FR)},k:[{h:[4,68.5,0],L:12,gf:[-4,2,0,14],an:[36,5,0,70],af:[-20,5,0,60]},{h:[20,103,0],L:0,gf:[92,2,0,88],an:[-24,5,0,70],af:[42,5,0,80]}],p:CX};
/* ================= POSTERIOR ================= */
var HD={h:[-17.5,68.2,0],L:78};
function st(id,o){F[id]={y:o.y||-32,x:o.x||8,r:'hn',c:as({f:fz(0,5.5),hd:-8},o.c),k:[as({h:[0,71,0],L:2},o.a),as({},HD,o.b)],p:o.p||['barra']}}
st('stiff',{a:{t:[9,62,13,-.8,-.4,.7]},b:{t:[12,30,13,-.8,-.4,.7]}});
st('stiff-romeno',{a:{t:[9,62,13,-.8,-.4,.7]},b:{h:[-21,58,0],L:62,t:[7,38,13,-.8,-.4,.7]},p:[['barra',{r:10.5}]]});F['stiff-romeno'].y=-46;
st('stiff-smith',{a:{h:[-3,70.5,0],t:[9,62,13,-.8,-.4,.7]},b:{h:[-20,67,0],L:78,t:[9,31,13,-.8,-.4,.7]},p:[['smith',{top:112}]]});
st('stiff-halt',{y:-44,c:{v:[4,5,0,4]},p:[['halter',{e:'z'}]]});
st('stiff-elastico',{y:-40,c:{v:[4,3,0,4]},b:{L:70},p:[['elastico',{p:['hn',[3,1.5,6]],z:12}],['elastico',{p:['hf',[3,1.5,-6]],z:-4}]]});
function su1(id,c,p,y){F[id]={y:y||-32,x:8,r:'fn',c:as({ff:fz(0,-1,[1,.05,0])},c),k:[{h:[0,70.5,0],L:2,gn:[-2,2,0,8]},{h:[-14,66.5,0],L:80,gn:[-6,2,0,6]}],p:p}}
su1('stiff-uni',{v:[14,30,0,8]},[]);
su1('stiff-halt-uni',{vn:[4,4,0,4],af:[-10,34,0,8]},[['halter',{m:'n',e:'z'}]]);
su1('stiff-kb-uni',{vn:[4,4,0,4],cf:CIN},[['kb',{m:'n'}]],-46);
/* bom dia */
ag('good-morning',{k:[{h:[0,71,0],L:3},{h:[-19,67.3,0],L:78}],c:{hd:-10},r:'s'});
ag('bom-dia-sentado',{c:{f:fz(26,16,[1,.3,.6]),hd:-8},k:[{h:[0,46,0],L:3},{h:[0,46,0],L:56}],p:[bSEN,bNUCA]});
ag('bom-dia-elastico',{c:{c:[13,-2,12,-.3,-1,.6],hd:-10},k:[{h:[0,71,0],L:3},{h:[-19,67.3,0],L:76}],p:[['elastico',{p:[[3,1.5,6],{p:'hn',o:[0,0,0]},{p:'nuca',o:[2,3,6]}],z:14}],['elastico',{p:[[3,1.5,-6],{p:'hf',o:[0,0,0]},{p:'nuca',o:[2,3,-6]}],z:-6}]]});
/* nórdica */
var NO=JOE.h;
/* gira em volta do joelho: t = quanto o corpo desceu, em graus */
function nor(t,o){return as({h:[35*sn(t)+.6,4.6+35*cs(t),0],L:t,g:[0,4,0,90-t]},o)}
var pNO=[['bloco',{c:[-34,14,0],d:[10,7,28],z:10}],['linha',{p:[[-34,14,-16],[-34,1,-16]]}],['linha',{p:[[-34,14,16],[-34,1,16]],z:11}]];
function suave(a,b,f){return a+(b-a)*(1-Math.cos(Math.PI*f))/2}
F.nordica={y:-30,x:9,r:'s',c:{q:80},fn:function(f){var u=(1-Math.cos(2*Math.PI*f))/2;return nor(55*u,{a:[20+58*u,6+8*u,0,96-36*u]})},p:pNO};
F['glute-ham-chao']={y:-30,x:9,r:'s',T:4200,c:{q:80},fn:function(f){var t,m;
  /* desce, encosta as mãos no chão, empurra e sobe */
  if(f<.45){t=suave(0,68,f/.45);m=suave(0,1,f/.45)}else if(f<.55){t=68;m=1}else{t=suave(68,0,(f-.55)/.45);m=suave(1,0,Math.min(1,(f-.55)/.25))}
  var s=om(nor(t).h,t),tx=[s[0]+22*(1-m)+13*m,0,0],ty=(s[1]-18)*(1-m)+2.8*m;if(f>=.55){var z=om(nor(68).h,68)[0]+13;tx[0]=z*m+(s[0]+22)*(1-m);ty=2.8*m+(s[1]-18)*(1-m)}
  return nor(t,{t:[tx[0],Math.max(2.8,ty),13,-.6,-1,.6]})},p:pNO};
F['glute-ham']={y:-30,x:9,r:'s',c:{f:[-34,52,6,.2,-1,.1],q:0,c:[9,-6,4,.6,-1,.8]},k:[{h:[22,60,0],L:88},{h:[3,87,0],L:8}],p:[['bloco',{c:[4,42,0],d:[20,14,24]}],['linha',{p:[[4,36,0],[4,1,0]]}],['bloco',{c:[-42,52,0],d:[4,26,26]}],['linha',{p:[[-40,40,0],[-40,1,0]]}],['linha',{p:[[-44,1,0],[14,1,0]]}],['roda',{c:[-31,59,7],n:[0,0,1],r:4,cheia:1,z:16}],['linha',{p:[[-42,59,0],[-30,59,0]],z:-20}]]};
/* ================= GLÚTEOS ================= */
var HT={f:[33,3.5,8]},HTk=[{h:[-3,20,0],L:-49},{h:[-7,39,0],L:-88}],bHT=[['bloco',{c:[-43,26,0],d:[16,5,52]}],['linha',{p:[[-43,24,-20],[-43,1,-20]]}],['linha',{p:[[-43,24,20],[-43,1,20]]}]];
(function(){/* as costas giram na borda do banco */
  HTk=[{h:[-5,19,0],L:-57},{h:[-1,41,0],L:-91}];
})();
function htr(id,o){F[id]={y:o.y||-30,x:o.x||11,r:'p',c:as({},HT,o.c),k:o.k||HTk,p:o.p}}
var COLO={p:'p',r:'p',o:[12,1,0]};
htr('hip-thrust',{c:{a:[20,16,0,16]},p:bHT.concat([['barra',{em:COLO,r:10}]])});
htr('hip-thrust-smith',{c:{a:[20,16,0,16]},k:[{h:[-5,19,0],L:-57},{h:[-3,40,0],L:-90}],p:bHT.concat([['smith',{em:[7,0,0],top:96}]])});
F['hip-thrust-smith'].p[3]=function(E){var q=E.J.p,f=E.J.pf.F;return ['smith',{em:[3,q[1]+12.5*Math.max(.4,f[1]),0],top:96}]};
htr('hip-thrust-halt',{y:-40,c:{c:[12,-33,9,-.6,-.6,1]},p:bHT.concat([['halter',{m:'n',p:COLO,e:'z',g:1.35}]])});
htr('hip-thrust-maq',{y:-36,c:{c:[2,-20,15,-1,-.2,1]},p:[['bloco',{c:[-43,30,0],d:[7,30,26],an:8}],['linha',{p:[[-46,18,0],[-46,1,0]]}],['linha',{p:[[-50,1,0],[52,1,0]]}],['bloco',{c:[36,1.5,0],d:[26,3,34]}],function(E){return [['elastico',{p:[{p:'p',r:'p',o:[2,0,12]},{p:'p',r:'p',o:[10,1,9]},{p:'p',r:'p',o:[10,1,-9]},{p:'p',r:'p',o:[2,0,-12]}],w:6,z:18}],['linha',{p:[{p:'p',r:'p',o:[8,0,13]},[14,6,22]],w:3.4,z:17}],['linha',{p:[[14,6,22],[52,6,22]],w:3.4,z:16}]]}]});
F['hip-thrust-uni']={y:-34,x:11,r:'p',c:{fn:[31,3.5,3].concat(FR),v:[0,0,0,0],gf:[84,3,0,86]},k:[{h:[-5,19,0],L:-57,gf:[96,3,0,86]},{h:[-1,41,0],L:-91,gf:[84,3,0,86]}],p:bHT};
F['hip-thrust-uni'].c.v=null;F['hip-thrust-uni'].c.a=[10,62,0,30];
/* pontes no chão */
var PO={f:[31,3.5,7],a:[-2,20,0,4]},POk=[{h:[0,9.5,0],L:-90},{h:[-1,33,0],L:-122,hd:26}];
function pn(id,o){F[id]={y:o.y||-28,x:o.x||13,r:'p',c:as({},PO,o.c),k:o.k||POk,p:o.p||[]}}
pn('ponte',{});
pn('ponte-barra',{c:{a:[24,14,0,14]},p:[['barra',{em:COLO,r:9}]]});
pn('ponte-elastico',{y:-40,x:17,k:[{h:[0,9.5,0],L:-90,f:[31,3.5,7,1,.05,.02]},{h:[-1,33,0],L:-120,hd:26,f:[31,3.5,7,1,.05,.5]}],p:[function(E){var a=E.J.kn,b=E.J.kf;return ['elastico',{p:[[a[0]-7,a[1]-3,a[2]+5],[a[0]-9,a[1]+4,a[2]+3],[b[0]-9,b[1]+4,b[2]-3],[b[0]-7,b[1]-3,b[2]-5]],w:4,z:22}]}]});
pn('ponte-pes-elevados',{c:{f:[32,41,7,1,.05,.1]},k:[{h:[0,9.5,0],L:-90},{h:[-3,37,0],L:-128,hd:32}],p:[['bloco',{c:[36,34,0],d:[18,5,40]}],['linha',{p:[[36,32,-14],[36,1,-14]]}],['linha',{p:[[36,32,14],[36,1,14]]}]]});
pn('ponte-bola',{y:-30,x:11,c:{f:[35,3.5,8],c:CIN},k:[{h:[-3,20,0],L:-52},{h:[0,45,0],L:-90}],p:[function(E){return ['bola',{c:[-32,22,0],r:22,z:-40}]}]});
pn('ponte-uni',{c:{f:null,fn:[29,3.5,3].concat(FR)},k:[{h:[0,9.5,0],L:-90,gf:[52,3,0,4]},{h:[-1,33,0],L:-122,hd:26,gf:[6,3,0,4]}]});
ag('agach-ajoelhado',{c:{f:null},k:[{h:[0,41.4,0],L:4,g:[4,6,0,93],q:78},{h:[-23,26.2,0],L:34,g:[83,8,0,140],q:78}],r:'s'});
/* coices */
F['coice-polia']={y:-32,x:8,r:'fn',c:{h:[0,70,0],L:24,ff:fz(3,-3),t:[42,92,11,-.6,-.6,.8]},k:[{gn:[52,2,0,56]},{gn:[-12,2,0,16]}],p:[['cabo',{de:[46,8,6],a:'fn',torre:120}]]};
F['coice-polia-uni']={y:-32,x:8,r:'fn',c:{h:[0,71,0],L:8,ff:fz(1,-3),t:[36,88,11,-.6,-.6,.8]},k:[{gn:[14,2,0,3]},{gn:[-32,2,0,3]}],p:[['cabo',{de:[40,8,6],a:'fn',torre:120}]]};
F['gluteo-maq']={y:-32,x:8,r:'fn',c:{h:[-4,66,0],L:52,ff:fz(1,-4),t:[42,72,12,-.6,-.4,.8],hd:-10,qn:0},k:[{gn:[110,2,0,104]},{gn:[20,2,0,26]}],p:[['bloco',{c:[25,76,0],d:[30,5,18],an:38}],['linha',{p:[[28,72,0],[36,1,0]]}],['linha',{p:[[42,72,-13],[42,72,13]],w:4,z:0}],['linha',{p:[[36,72,0],[42,72,0]]}],['linha',{p:[[-30,1,0],[48,1,0]]}],function(E){var f=E.J.fn,d=E.J.ln.d;return [['bloco',{c:[f[0]+d[0]*6,f[1]+d[1]*6,f[2]],d:[4,18,14],an:Math.atan2(d[1],d[0])/R,z:20}],['linha',{p:[[24,40,12],[f[0]+d[0]*9,f[1]+d[1]*9,f[2]+4]],w:3.6,z:15}]]}]};
var Q4={L:80,h:[-2,39,0],tn:[34,2.6,11,-.6,-.6,.3],tf:[34,2.6,-11,-.6,-.6,-.3],gf:[82,3,0,88],qf:78,hd:-14};
F['coice-quatro']={y:-30,x:10,r:'fn',c:Q4,k:[{gn:[82,3,0,88]},{gn:[-6,3,0,88]}],p:[]};
F['coice-elastico']={y:-30,x:10,r:'fn',c:Q4,k:[{gn:[96,3,0,104]},{gn:[-4,3,0,6]}],p:[['elastico',{p:['hn',{p:'fn',o:[0,0,0]}],z:16}]]};
F['elevacao-perna-tras']={y:-26,x:12,r:'fn',c:{h:[0,9.5,0],L:90,q:70,hd:-4,gf:[0,3,0,2],t:[44,4,10,.2,.2,1]},k:[{gn:[0,3,0,2]},{gn:[-26,3,0,2]}],p:[]};
/* abrir e fechar as pernas, vistos de frente */
function abr(id,a,b,pads){F[id]={y:-68,x:11,r:'kn',c:{h:[0,48,0],L:-10,c:[3,-35,14,-1,-.2,.6],w:0},k:[{g:[80,a,0,86]},{g:[80,b,0,86]}],p:[['banco',{enc:46,ass:8,w:20}],function(E){var s=pads,q=['n','f'].map(function(k,i){var z=i?-1:1,c=E.J['k'+k];return [['bloco',{c:[c[0]-5,c[1],c[2]+z*s*8.5],d:[15,11,4],z:s>0?26:24}],['linha',{p:[[10,34,0],[c[0]-5,c[1]-6,c[2]+z*s*8.5]],w:3.6,z:-30}]]});return q[0].concat(q[1])}]}}
abr('abdutora',4,40,1);
abr('adutora',40,4,-1);
function lat1(id,o){F[id]={y:-78,x:6,r:'fn',c:as({h:[0,71,0],ff:[0,3.5,-3,1,.05,-.05],cf:CIN,tn:null},o.c),k:o.k,p:o.p}}
lat1('abducao-polia',{c:{cn:CIN,cf:null,tf:[4,96,-30,-.4,-.6,-1]},k:[{gn:[6,-8,0,3]},{gn:[2,38,0,3]}],p:[['cabo',{de:[8,8,-46],a:'fn',tx:0,torre:122}],['linha',{p:[[4,96,-30],[4,96,-44]],w:4,z:-50}]]});
lat1('adutora-polia',{c:{cn:CIN},k:[{gn:[6,34,0,3]},{gn:[16,-16,0,3]}],p:[['cabo',{de:[8,8,56],a:'fn',tx:0,torre:80}]]});
lat1('adutora-elastico',{c:{cn:CIN},k:[{gn:[6,30,0,3]},{gn:[16,-16,0,3]}],p:[['elastico',{p:[[8,10,56],'fn'],z:20}],['linha',{p:[[8,1,56],[8,40,56]]}],['linha',{p:[[0,1,56],[16,1,56]]}]]});
/* deitado de lado (a perna de cima é a de longe) */
var DL={h:[0,12.5,0],L:-87,w:86,gn:[14,2,0,26],q:20,an:[168,0,-90,112],tf:[-22,3,22,.2,-.6,-1]};
F['abducao-deitado']={y:-14,x:10,r:'ff',c:DL,k:[{gf:[4,0,0,3]},{gf:[4,42,0,3]}],p:[]};
F['abducao-elastico']={y:-14,x:10,r:'ff',c:as({},DL,{gn:[42,2,0,78]}),k:[{gf:[42,0,0,78]},{gf:[42,40,0,78]}],p:[function(E){var a=E.J.kn,b=E.J.kf,m=function(k,t){var j=E.J['j'+k],q=E.J['k'+k];return [0,1,2].map(function(i){return j[i]+(q[i]-j[i])*t})},A=m('n',.78),B=m('f',.78);return ['elastico',{p:[[A[0]-3,A[1]-4,A[2]+6],[B[0]-3,B[1]+6,B[2]+4],[B[0]+3,B[1]+6,B[2]+4],[A[0]+3,A[1]-4,A[2]+6]],w:4,z:40}]}]};
F['caminhada-elastico']={y:-78,x:7,T:2600,r:'p',c:{L:22,c:[17,-14,4,-.4,-1,1]},k:[{h:[-9,58,0],fn:[0,3.5,12,1,.05,.4],ff:[0,3.5,-12,1,.05,-.4]},{h:[-9,57,8],fn:[0,8,30,1,.05,.5],ff:[0,3.5,-12,1,.05,-.4]},{h:[-9,57,16],fn:[0,3.5,30,1,.05,.5],ff:[0,3.5,-12,1,.05,-.4]},{h:[-9,57,8],fn:[0,3.5,24,1,.05,.4],ff:[0,8,-4,1,.05,-.4]}],p:[function(E){var a=E.J.fn,b=E.J.ff;return ['elastico',{p:[[a[0]+2,a[1]+5,a[2]+4],[a[0]+4,a[1]+5,a[2]],[b[0]+4,b[1]+5,b[2]],[b[0]+2,b[1]+5,b[2]-4]],w:4,z:30}]}]};
/* swing */
function sw(id,o){F[id]={y:o.y||-32,x:8,T:2200,r:'hn',c:as({f:fz(0,o.z||10),hd:-6},o.c),k:[as({h:[-21,58,0],L:62,t:[-8,42,3,-.6,-.3,.8]},o.a),as({h:[1,71,0],L:-3,t:[41,100,3,-.3,-1,.6]},o.b)],p:o.p}}
sw('swing',{p:[['kb',{junto:1,d:'m'}]]});
sw('swing-halt',{y:-44,z:13,a:{t:[-4,38,2.5,-.6,-.3,.8]},b:{t:[41,103,2.5,-.3,-1,.6]},p:[function(E){return ['halter',{m:'n',p:{p:'hm',r:'w',o:[E.J.an.d[0]*8,E.J.an.d[1]*8,0]},e:E.J.an.d}]}]});
sw('swing-uni',{c:{},a:{t:null,tn:[-8,42,2,-.6,-.3,.5],af:[-44,16,0,10]},b:{t:null,tn:[42,100,8,-.3,-1,.5],af:[4,20,0,10]},p:[['kb',{m:'n',d:'m'}]]});
sw('puxada-entre-pernas',{a:{t:[-10,42,2.5,-.6,-.3,.8]},b:{h:[1,71,0],L:-1,t:[10,64,3,-.6,-.4,.8]},p:[['cabo',{de:[-56,14,0],a:{p:'hm',r:'w',o:[-4,-1,0]},pega:'corda',torre:70}]]});
/* ================= PANTURRILHA ================= */
var DG=['degrau',{x:9,y:12,l:18,w:30}];
/* sobe na ponta do pé com o apoio no degrau: a é a altura do calcanhar */
function pt(id,o){var lo=o.lo==null?-24:o.lo,hi=o.hi||44,b=o.deg?12:0,X=o.deg?2:0;
  function q(a,L,hx){var y=b+2.8-10.5*Math.sin(-a*R)*-1;y=b+3+10.5*Math.sin(a*R);var x=X+10.5*(1-Math.cos(a*R));return as({h:[x+(hx||0),y+67.6,0],f:[x,y,o.z||5.5].concat(FR),o:-a},L)}
  F[id]={y:o.y||-32,x:8,T:2300,r:'p',c:o.c,k:[q(o.deg?lo:0,o.a),q(hi,o.b)],p:(o.deg?[DG]:[]).concat(o.p||[])}}
pt('pant-pe',{deg:1,c:{c:[12,1,13,.1,-1,.8]},p:[['bloco',{c:{p:'sn',r:'w',o:[1,8.5,1]},d:[18,5,11],z:20}],['bloco',{c:{p:'sf',r:'w',o:[1,8.5,-1]},d:[18,5,11],z:-12}],['linha',{p:[[42,0,0],[42,132,0]]}],['linha',{p:[{p:'sn',r:'w',o:[8,9,2]},{p:'sn',r:'w',o:[36,9,-9]}],w:3.6,z:14}],['linha',{p:[{p:'sf',r:'w',o:[8,9,-2]},{p:'sf',r:'w',o:[36,9,9]}],w:3.6}]]});
pt('pant-barra',{deg:1,c:{c:NUCA},p:[bNUCA]});
pt('pant-smith',{deg:1,c:{c:NUCA,L:2},p:[['smith',{em:'nuca',top:146}]]});
F['pant-smith'].p[1]=function(E){return ['smith',{em:[-5,E.J.s[1]-1,0],top:146}]};
pt('pant-halt',{deg:1,c:{v:[1,7,0,4]},p:[hF]});
pt('pant-corpo',{deg:1,c:{c:CIN}});
pt('pant-elastico',{hi:46,y:-40,c:{v:[0,10,0,26]},p:[function(E){return [['elastico',{p:['hn',[E.J.tn[0]-1,1.2,6]],z:14}],['elastico',{p:['hf',[E.J.tf[0]-1,1.2,-6]]}]]}]});
(function(){function uni(id,c,p,y){pt(id,{deg:1,y:y,c:c,p:p});F[id].k=F[id].k.map(function(k){var f=k.f;return as({},k,{f:null,fn:[f[0],f[1],1].concat(FR),gf:[4,2,0,74]})})}
  uni('pant-uni',{cn:CIN,tf:[42,108,-10,-.4,-1,-.6]},[['parede',{x:47,l:30}]]);
  uni('pant-uni-halt',{vn:[1,6,0,4],tf:[36,104,-14,-.4,-1,-.6]},[['linha',{p:[[38,0,-14],[38,132,-14]],z:-40}],['linha',{p:[[28,1,-14],[48,1,-14]]}],['halter',{m:'n',e:'f'}]],-44);})();
F['pant-invertida']={y:-32,x:8,T:2200,r:'tn',c:{h:[-8,70,0],L:-3,f:[2,3.5,5.5].concat(FR),v:[-6,8,0,8]},k:[{o:0},{o:42}],p:[['parede',{x:-24}]]};
F['pant-burrinho']=(function(){var P=pt,d;pt('pant-burrinho',{deg:1,c:{L:88,tn:[50,56,11,-.4,-.6,.6],tf:[50,56,-11,-.4,-.6,-.6],hd:-10}});d=F['pant-burrinho'];d.k.forEach(function(k){k.h=[k.h[0]-4,k.h[1],0]});d.p.push(['bloco',{c:[50,50,0],d:[22,6,36]}],['linha',{p:[[50,47,0],[50,1,0]]}],['bloco',{c:{p:'p',r:'w',o:[-2,11,0]},d:[24,5,20],z:20}],['linha',{p:[{p:'p',r:'w',o:[-12,11,0]},[-34,70,0],[-34,1,0]],z:-40}]);return d})();
function ps(id,o){function q(a){return {fn:[29+10.5*(1-Math.cos(a*R)),3+10.5*Math.sin(a*R),5].concat([.3,1,.05]),ff:o.uni?[29,3.5,-5,.3,1,-.05]:[29+10.5*(1-Math.cos(a*R)),3+10.5*Math.sin(a*R),-5,.3,1,-.05],on:-a,of:o.uni?0:-a}}
  F[id]={y:o.y||-32,x:9,T:2300,r:'kn',c:as({h:[0,46,0],L:3},o.c),k:[q(0),q(44)],p:[bSEN].concat(o.p)}}
function joelho(z,h){return function(E){var k=E.J.kn;return [k[0]-7,k[1]+h,z]}}
ps('pant-sent',{y:-44,c:{t:[27,51,9,-1,-.4,.8]},p:[function(E){return [['halter',{m:'n',p:[E.J.kn[0]-8,E.J.kn[1]+9,5],e:'z'}],['halter',{m:'n',p:[E.J.kf[0]-8,E.J.kf[1]+9,-7],e:'z'}]]}]});
ps('pant-sent-uni',{y:-44,uni:1,c:{tn:[27,51,9,-1,-.4,.8],cf:[4,-33,12,-1,-.2,.8]},p:[function(E){return ['halter',{m:'n',p:[E.J.kn[0]-8,E.J.kn[1]+9,5],e:'z',g:1.1}]}]});
ps('pant-sentado-barra',{c:{t:[27,51,14,-1,-.4,.8]},p:[function(E){return ['barra',{em:[E.J.kn[0]-8,E.J.kn[1]+9,0]}]}]});
ps('pant-sentado-maq',{c:{t:[40,62,9,-.8,-.6,.8]},p:[function(E){var k=E.J.kn;return [['bloco',{c:[k[0]-6,k[1]+9,0],d:[16,6,24],z:22}],['linha',{p:[[k[0]-2,k[1]+11,0],[58,k[1]+4,0]],w:4.6,z:-20}],['linha',{p:[[40,k[1]+6,0],[40,62,0]],w:3.6,z:-19}],['anilha',{em:[58,k[1]+3,0],n:[0,0,1],r:9.5,z:-18}]]},['linha',{p:[[70,1,0],[70,44,0]]}],['linha',{p:[[0,1,0],[74,1,0]]}],['degrau',{x:39,y:3,l:14}]]});
F['pant-leg']=(function(){var d=lp45(7,-28,12);d.c.q=null;delete d.c.q;d.k=[{f:[48,60,7,.35,1,.1],q:-14},{f:[49.5,62.6,7,.35,1,.1],q:44}];d.c.h=[-6,22,0];d.p=d.p.slice(0,4).concat([function(E){var t=E.J.tn;return ['bloco',{c:[t[0]+4,t[1]+9,0],d:[5,34,36],an:44,z:-12}]}]);return d})();
/* ================= ABDÔMEN ================= */
var CAB=[-4,17,9,-.1,.3,1.3];            /* mãos atrás da cabeça */
function ab(id,o){F[id]={y:o.y||-26,x:o.x||12,r:o.r||'s',T:o.T,c:as({h:CHA.h,L:-90,f:CHA.f,c:CAB},o.c),k:o.k||[as({L:-90},o.a),as({L:-88,L2:-54,hd:8},o.b)],p:o.p||[]}}
ab('crunch',{});
ab('abd-reto',{c:{c:null,c_:0,a:[48,6,-50,104]},k:[{L:-90},{L:-14,L2:6}]});
ab('abd-tres-quartos',{k:[{L:-68,L2:-58},{L:-32,L2:-14}]});
ab('abd-maos-acima',{c:{c:null,a:[172,6,0,6]}});
ab('abd-pernas-bola',{c:{f:[44,45,6,-.2,1,.1],q:20},p:[['bola',{c:[46,20,0],r:20,z:-60}]]});
ab('abd-bola',{x:10,c:{h:[12,40,0],f:[40,3.5,8]},k:[{L:-94,L2:-112},{L:-84,L2:-42,hd:8}],p:[['bola',{c:[-3,20,0],r:20.5,z:-60}]]});
ab('abd-declinado',{c:as({},DEC,{c:CAB,g:null,q:null,f:DECF}),k:[{L:-108},{L:-54,L2:-26}],p:[bDEC].concat(F['supino-dec'].p.slice(2))});
ab('abd-peso',{c:{c:[13,-11,5,-.4,-1,.8]},p:[['anilha',{em:{p:'hm',o:[2,0,0]},n:'f',r:9.5,z:14}]]});
ab('abd-calcanhar',{y:-44,x:26,T:3000,r:'hn',c:{c:null,f:[30,3.5,7],L2:-62,L:-88,hd:6,a:[2,14,0,4]},k:[{s2:0},{s2:20,an:[8,10,0,2],af:[8,14,0,4]},{s2:0},{s2:-20,an:[5,14,0,4],af:[8,10,0,2]}]});
F['abd-calcanhar'].k.forEach(function(k){if(!k.an){k.an=[5,14,0,4];k.af=[5,14,0,4]}});F['abd-calcanhar'].c.a=null;
ab('abd-sapo',{y:-52,x:22,c:{c:null,f:null,f:[27,3.5,3,1,0,2.4]},k:[{L:-90,a:[172,8,0,6]},{L:-6,L2:10,a:[92,6,0,6]}]});
F['abd-arremesso']={y:-24,x:10,r:'hn',T:2800,c:{h:CHA.h,f:CHA.f},k:[{L:-90,a:[176,2,0,8]},{L:-22,L2:0,a:[112,2,0,6]},{L:-14,L2:4,a:[96,4,0,4]},{L:-60,a:[140,4,0,8]}],p:[function(E){var f=E.ph*4,q=E.J.hm,d=E.J.an.d,h=[q[0]+d[0]*6,q[1]+d[1]*6,0];if(f>1.15&&f<3.4){var t=(f-1.15)/2.25,x=40+58*Math.sin(Math.PI*Math.min(1,t)),y=62-8*t+16*Math.sin(Math.PI*2*Math.min(.5,t));if(t>.85){var m=(t-.85)/.15;x=x*(1-m)+h[0]*m;y=y*(1-m)+h[1]*m}h=[x,y,0]}return ['bola',{c:h,r:8.5,cor:'R',z:10,cut:1}]},['parede',{x:108,alt:96}]]};
/* pranchas */
var PC=(function(){var A=pk(-62,8.5,27),B=pk(-62,8.5,28.5);return {A:as({},A,{h:[A.h[0],A.h[1]+.2,0]}),B:as({},B,{h:[B.h[0],B.h[1]+2.4,0]}),s:om(A.h,A.L)}})();
F.prancha={y:-28,x:12,T:3200,r:0,c:{f:[-62,8.5,5],o:-54,t:[PC.s[0]+19,4,9,-.2,.2,.3]},k:[PC.A,PC.B],p:[]};
F.prancha.c.t=null;F.prancha.k=[PC.A,PC.B].map(function(P){return as({},P,{v:[2,4,-14,90]})});
(function(){var A=pk(-62,8.5,43.5),B=pk(-62,8.5,43.5),s=om(A.h,A.L);
  F['prancha-alta']={y:-28,x:12,T:3200,r:0,c:{f:[-62,8.5,5],o:-54,t:[s[0]-1,2.6,11,-.6,-1,.4]},k:[A,as({},B,{h:[B.h[0],B.h[1]+2.6,0]})],p:[]};
  var g=function(P,o){return as({f:null},P,o)},q=[-.6,-1,.4];
  /* a perna vai do pé apoiado atrás até o joelho perto do peito; m = quanto já foi */
  function joe(L,x,y,z,ab){var h=[s[0]-35*sn(L),s[1]-35*cs(L),0],bx=h[0]-Math.sqrt(67.4*67.4-Math.pow(h[1]-8.5,2));
    return {h:h,L:L,ft:function(m,g){return [lerpF(bx,h[0]+x,m),8.5+(y-8.5)*m+5*Math.sin(Math.PI*m),g*lerpF(5.5,z,m),1,.05,g*lerpF(.12,ab,m)]}}}
  var es=joe(84,-15,14,5,.12),ar=joe(80,-9,22,27,1.5),mao=[s[0]-1,2.6,11].concat(q);
  F.escalador={y:-28,x:12,m:'abdomen',T:1300,r:0,c:{},fn:function(f){var m=(1+Math.cos(2*Math.PI*f))/2;return {h:es.h,L:es.L,t:mao,fn:es.ft(m,1),ff:es.ft(1-m,-1),on:-54+20*m,of:-34-20*m}},p:[]};
  F['prancha-aranha']={y:-40,x:20,m:'abdomen',T:4200,r:'kn',c:{},fn:function(f){var m=Math.max(0,Math.sin(2*Math.PI*f)),n=Math.max(0,-Math.sin(2*Math.PI*f));m=m*m*(3-2*m);n=n*n*(3-2*n);return {h:ar.h,L:ar.L,t:mao,fn:ar.ft(m,1),ff:ar.ft(n,-1),on:-54+34*m,of:-54+34*n}},p:[]};
  var A2=pk(-52,46,43.5),s2=om(A2.h,A2.L);
  F['abd-bola-joelhos']={y:-28,x:10,m:'abdomen',r:'kn',c:{o:null,q:60,t:[s2[0]-1,2.6,12].concat(q)},k:[as({},A2,{f:[-52,46,5,1,.05,.1]}),{h:[7,58,0],L:112,f:[-14,46,5,1,.05,.1]}],p:[function(E){return ['bola',{c:[E.J.am[0]+4,20.5,0],r:20.5,z:-60}]}]};
  F['abd-bola-joelhos'].k[1]=(function(){var h=[s2[0]-34,50.5,0];return {h:h,L:100,f:[h[0]-20,46,5,1,.05,.1]}})();
  var A3=pk(-54,34,43.5),s3=om(A3.h,A3.L);
  F['abd-suspenso-joelhos']={y:-28,x:9,m:'abdomen',r:'kn',c:{q:30,t:[s3[0]-1,2.6,12].concat(q)},k:[as({},A3,{f:[-54,34,5,1,.05,.1]}),{h:[s3[0]-34,51,0],L:99,f:[s3[0]-52,34,5,1,.05,.1]}],p:[['elastico',{p:[[-26,118,0],'fn'],w:2,z:8}],['elastico',{p:[[-26,118,0],'ff'],w:2,z:-10}],['linha',{p:[[-44,118,0],[-8,118,0]]}]]};
})();
/* prancha lateral: corpo de lado, de frente para quem vê; o braço de baixo é o de perto */
F['prancha-lateral']={y:-8,x:9,T:3200,r:0,c:{w:88,f:null,gn:[0,1,0,0],gf:[0,-1,0,0],q:0,af:[0,88,0,4]},k:[{h:[-2,18,0],L:-73,an:[4,72,-6,90]},{h:[-2,23,0],L:-77,an:[4,76,-6,90]}],p:[]};
F['prancha-lateral'].k=(function(){function k(y,L){var ax=58,h=[ax-67*Math.cos((y-7)/67),y,0],s=om(h,L);return {h:h,L:L,fn:[ax,5,3,.2,0,-.4],ff:[ax,8,-3,.2,0,-.4],an:[0,-L,0,90]}}return [k(22,-69),k(26.5,-76.8)]})();
F['prancha-lateral'].c={w:88,q:0,af:[0,88,0,4]};
/* suspensas */
var PEND={t:[2,150,18,.1,-1,1],h:[0,75.6,0],L:2};
function pend(id,A,Bk,o){o=o||{};F[id]={y:o.y||-30,x:5,r:'fn',c:as({q:50},PEND),k:[A,Bk],p:[fixa(18,0,150)]}}
pend('elev-pernas',{g:[2,2,0,8]},{g:[88,2,0,6],L:-6});
pend('abd-joelhos-pendurado',{g:[2,2,0,8]},{g:[112,2,0,112],L:-12,h:[4,76,0]});
pend('abd-pike-pendurado',{g:[2,2,0,8]},{g:[128,2,0,4],L:-36,h:[17,82,0]});
F['abd-pernas-paralelas']={y:-32,x:8,r:'kn',c:{h:[0,80,0],L:-3,a:[58,8,0,88],q:30},k:[{g:[2,2,0,8]},{g:[108,2,0,108]}],p:[['bloco',{c:[-13,100,0],d:[4,46,18],z:-60}],['linha',{p:[[-16,1,0],[-16,122,0]]}],['bloco',{c:[8,91,15],d:[30,4,6],z:8}],['bloco',{c:[8,91,-15],d:[30,4,6],z:-50}],['linha',{p:[[-30,1,0],[22,1,0]]}],['linha',{p:[[-16,88,-15],[-16,88,15]]}]]};
/* pernas no chão */
F['elev-chao']={y:-26,x:12,r:'fn',c:{h:CHA.h,L:-90,a:[-3,14,0,4],q:40},k:[{g:[8,2,0,4]},{g:[88,2,0,4]}],p:[]};
F['abd-pernas-banco-deitado']={y:-26,x:13,r:'fn',c:{h:[0,43,0],L:-90,c:[-9,24,8,.5,.6,1],q:40},k:[{g:[4,2,0,4]},{g:[88,2,0,4]}],p:[bRETO]};
F['batida-pernas']={y:-30,x:13,T:900,r:0,c:{h:CHA.h,L:-90,L2:-78,hd:10,a:[-3,14,0,4],q:60},k:[{gn:[26,2,0,4],gf:[8,2,0,4]},{gn:[8,2,0,4],gf:[26,2,0,4]}],p:[]};
/* bicicleta e cruzados: o peito gira de verdade */
F.bicicleta={y:-34,x:20,T:2000,r:0,c:{h:CHA.h,L:-88,L2:-52,c:CAB,hd:8,q:30},k:[{gn:[104,4,0,96],gf:[22,3,0,8],w2:-30},{gn:[22,3,0,8],gf:[104,4,0,96],w2:30}],p:[]};
F['abd-bicicleta-ar']=F.bicicleta;
F['abd-cruzado']={y:-36,x:18,r:'s',c:{h:CHA.h,L:-90,c:CAB,ff:[34,3.5,-8].concat([1,.05,-.1]),gn:[118,34,42,104],q:0},k:[{L2:-90,w2:0},{L2:-50,w2:26,hd:8}],p:[]};
F['abd-obliquo']={y:-8,x:12,r:'s',c:{h:[0,12.5,0],L:-87,w:86,gn:[52,2,0,92],gf:[52,-2,0,92],q:20,cf:[-4,17,9,-.1,.3,1.3],an:[40,-14,-40,60]},k:[{L2:-87},{L2:-62}],p:[]};
F['abd-obliquo-dec']={y:-34,x:16,r:'s',T:4400,c:as({},DEC,{c:CAB,g:null,q:null,f:DECF}),k:[{L:-108,L2:-108,w2:0},{L:-66,L2:-42,w2:34},{L:-108,L2:-108,w2:0},{L:-66,L2:-42,w2:-34}],p:[bDEC].concat(F['supino-dec'].p.slice(2))};
/* infra */
var IN=[{h:[0,9.5,0],L:-90,g:[90,2,0,92]},{h:[-7,17,0],L:-118,L2:-93,g:[122,2,0,104]}];
F['abd-infra']={y:-26,x:12,r:'kn',c:{a:[-3,14,0,4],q:30,L2:-91},k:IN,p:[]};
F['abd-reverso']=F['abd-infra'];
F['abd-reverso-dec']={y:-26,x:13,r:'kn',c:{c:[-9,22,8,.5,.6,1],q:30},k:[{h:[0,40,0],L:-66,g:[80,2,0,84]},{h:[-4,47,0],L:-96,L2:-70,g:[118,2,0,104]}],p:[['bloco',{c:[-24,40,0],d:[70,4,18],an:-24,z:-80}],['linha',{p:[[-50,50,0],[-50,1,0]]}],['linha',{p:[[4,26,0],[4,1,0]]}],['roda',{c:[-49,62,0],n:[0,0,1],r:4,cheia:1,z:-50}],['linha',{p:[[-52,50,0],[-49,62,0]]}]]};
F['abd-reverso-polia']={y:-26,x:12,r:'kn',c:{a:[-3,14,0,4],q:0,L2:-91},k:[{h:[0,9.5,0],L:-90,g:[62,2,0,66]},{h:[-5,14,0],L:-110,L2:-92,g:[116,2,0,104]}],p:[['cabo',{de:[92,10,0],a:['fn','ff'],torre:60}]]};
F['abd-quadril-elevado']={y:-26,x:10,r:'fn',c:{a:[-3,16,0,4],q:0,L2:-91},k:[{h:[0,9.5,0],L:-90,g:[88,2,0,4]},{h:[-6,18.5,0],L:-120,L2:-93,g:[118,2,0,4]}],p:[]};
/* giros sentados: o tronco gira de um lado para o outro */
var RT={h:[0,9.5,0],L:-34,g:[92,4,0,58],q:10};
function gi(id,o){F[id]={y:o.y||-46,x:o.x||14,T:o.T||2600,r:o.r||'hn',c:as({},RT,o.c),k:o.k||[{w2:44,c:[24,-20,2.5,-.4,-1,.8]},{w2:-44,c:[24,-20,2.5,-.4,-1,.8]}],p:o.p||[]}}
gi('russian-twist',{});
gi('russian-bola',{p:[['bola',{c:{p:'hm',o:[6,0,0]},r:8.5,cor:'R',z:12,cut:1}]],k:[{w2:44,c:[21,-20,7,-.4,-1,.8]},{w2:-44,c:[21,-20,7,-.4,-1,.8]}]});
gi('russian-anilha',{c:{g:null,f:[40,3.5,7]},p:[['anilha',{em:{p:'hm',o:[3,0,0]},n:'f',r:10,z:12}]],k:[{w2:44,c:[21,-20,9,-.4,-1,.8]},{w2:-44,c:[21,-20,9,-.4,-1,.8]}]});
gi('russian-polia',{x:12,c:{g:null,f:[38,3.5,8],L:-20},k:[{w2:-52,c:[36,-9,3,-.3,-1,.8]},{w2:44,c:[36,-9,3,-.3,-1,.8]}],p:[['cabo',{de:[14,46,-66],a:'hm',tx:0,torre:80}]]});
gi('giro-barra',{y:-58,x:14,c:{h:[0,46,0],L:3,g:null,f:[30,3.5,13]},k:[{w2:48,c:NUCA},{w2:-48,c:NUCA}],p:[bSEN,['barra',{em:'nuca',r:0,seca:1,hl:34}]]});
F.lenhador={y:-58,x:8,r:'hn',c:{h:[0,68,0],f:[0,3.5,13],L:4},k:[{w2:-42,w:-14,tn:[18,122,-15,-.2,-1,.7],tf:[14,124,-20,-.2,-1,-.7]},{w2:46,w:14,L:24,tn:[24,64,21,-.5,-1,.9],tf:[26,66,16,-.2,-1,-.9]}],p:[['cabo',{de:[6,132,-54],a:'hm',tx:0,torre:136}]]};
F['lenhador-baixo']={y:-58,x:8,r:'hn',c:{f:[0,3.5,13]},k:[{h:[-14,46,0],w2:-42,w:-12,L:40,tn:[18,42,-13,-.4,-1,.7],tf:[15,42,-19,-.4,-1,-.7]},{h:[0,69,0],w2:42,w:14,L:0,tn:[17,124,20,-.2,-1,.7],tf:[21,122,15,-.2,-1,-.7]}],p:[['cabo',{de:[8,8,-54],a:'hm',tx:0,torre:80}]]};
/* em pé contra a rotação e inclinações laterais */
F.pallof={y:-62,x:12,r:'hn',c:{h:[0,68,0],f:[0,3.5,11]},k:[{t:[14,93,2.5,-.4,-1,.9]},{t:[41,95,2.5,-.3,-1,.6]}],p:[['cabo',{de:[14,93,-62],a:'hm',tx:0,torre:110}]]};
F['pallof-giro']={y:-62,x:12,r:'hn',T:4200,c:{h:[0,68,0],f:[0,3.5,11]},k:[{c:[14,-11,2.5,-.4,-1,.9],w2:0},{c:[42,-9,2.5,-.3,-1,.6],w2:0},{c:[42,-9,2.5,-.3,-1,.6],w2:48},{c:[42,-9,2.5,-.3,-1,.6],w2:0}],p:[['cabo',{de:[14,93,-62],a:'hm',tx:0,torre:110}]]};
function il(id,o){F[id]={y:-80,x:5,r:o.r||'hn',c:as({h:[0,70.5,0],f:[0,3.5,8]},o.c),k:o.k||[{s:2,s2:26,h:[0,70.3,-2]},{s:-1,s2:-14,h:[0,70.3,1]}],p:o.p}}
il('inclinacao-lateral-halt',{c:{vn:[2,2,0,3],cf:[-4,17,9,-.1,.3,1.3]},p:[['halter',{m:'n',e:'f'}]]});
il('inclinacao-lateral-barra',{c:{c:NUCA},k:[{s:3,s2:28,h:[0,70.3,-3]},{s:-3,s2:-28,h:[0,70.3,3]}],p:[bNUCA],r:'s'});
il('inclinacao-lateral-polia',{c:{vn:[2,10,0,3],cf:CIN},k:[{s:2,s2:24,h:[0,70.3,-2]},{s:-2,s2:-22,h:[0,70.3,2]}],p:[['cabo',{de:[2,8,50],a:'hn',tx:0,torre:70}]]});
F['moinho-kb']={y:-84,x:6,r:'hf',c:{an:null,f:null,fn:[-3,3.5,18].concat([.6,.05,.8]),ff:[3,3.5,-15,1,.05,-.4]},k:[{h:[0,67,0],s:0,s2:0,L:0,w2:0,vn:[178,6,0,4],vf:[5,9,0,5]},{h:[-6,64.5,8],s:-34,s2:-62,L:14,w2:-46,vn:[178,2,0,4],vf:[5,2,0,5]}],p:[['kb',{m:'n',d:'r'}]]};
/* polia alta: enrolar o tronco */
var CC=[8,14,6,.6,-1,.6];
function ec(id,o){F[id]={y:o.y||-32,x:9,r:'s',T:o.T,c:as({c:CC},o.c),k:o.k,p:o.p||[['cabo',{de:[34,138,0],a:{p:'hm',o:[1,6,0]},pega:'corda',torre:142}]]}}
ec('abd-polia',{c:as({},JOE,{h:null}),k:[{h:[-2,38.8,0],L:6,L2:10,g:[8,5,0,94]},{h:[-7,38,0],L:42,L2:86,g:[54,5,0,102],hd:10}]});
F['abd-polia'].k[0].g=[9,5,0,93];
ec('abd-polia-giro',{y:-44,c:{q:80},T:4400,k:[{h:[-2,38.8,0],L:6,L2:10,w2:0,g:[9,5,0,93]},{h:[-7,38,0],L:40,L2:72,w2:36,g:[54,5,0,102]},{h:[-2,38.8,0],L:6,L2:10,w2:0,g:[9,5,0,93]},{h:[-7,38,0],L:40,L2:72,w2:-36,g:[54,5,0,102]}]});
ec('abd-polia-pe',{c:{f:[0,3.5,8]},k:[{h:[-1,70,0],L:2,L2:4},{h:[-8,68.5,0],L:24,L2:66,hd:10}],p:[['cabo',{de:[-34,138,0],a:{p:'hm',o:[-6,8,0]},pega:'corda',torre:142}]]});
ec('abd-polia-sentado',{c:{f:[32,3.5,7]},k:[{h:[0,46,0],L:-4,L2:-2},{h:[0,46,0],L:20,L2:62,hd:10}],p:[bSEN,['cabo',{de:[-36,134,0],a:{p:'hm',o:[-6,8,0]},pega:'corda',torre:140}]]});
F['abd-maq']={y:-32,x:9,r:'s',c:{h:[0,46,0],f:[30,6,7],c:[12,4,13,.4,-1,.8]},k:[{L:-6,L2:-6},{L:14,L2:46,hd:8}],p:[['banco',{enc:38,L:-6}],function(E){return [['bloco',{c:{p:'s',o:[13,-7,0]},d:[5,16,26],an:-E.J.cf.F[1]*-57,z:16}],['linha',{p:[{p:'s',o:[15,-7,0]},[34,66,0],[34,1,0]],w:4.4,z:-30}],['roda',{c:[34,66,0],n:[0,0,1],r:5,cheia:1,z:-29}]]},['roda',{c:[33,10,9],n:[0,0,1],r:4,cheia:1,z:18}],['linha',{p:[[34,10,0],[34,40,0]]}]]};
/* rodinha */
F['abd-roda']={y:-28,x:10,r:'hn',c:{q:80,p_:0},k:[{h:[-2,40.2,0],L:72,g:[74,4,0,93],t:[33,9,5,0,-1,.6]},{h:[24,28.6,0],L:78,g:[31,4,0,43],t:[90,9,5,.6,-.6,.6]}],p:[['barra',{r:0,seca:1,hl:11}],['roda',{c:'hm',r:9,z:3,w:4}],['roda',{c:'hm',r:4,cheia:1,z:4}]]};
delete F['abd-roda'].c.p_;
V('abd-roda-joelhos','abd-roda',{y:-36,k:[{t:[33,10.5,15,0,-1,.6]},{t:[88,10.5,15,.6,-.6,.6]}],p:[['barra',{hl:31,r:10.5}]]});
F['abd-roda-pe']={y:-28,x:9,r:'hn',c:{f:[-52,8.5,6].concat(FR),o:-55},k:[{h:[-28,66,0],L:138,f:[-22,3.5,6].concat(FR),o:0,t:[21,9,5,-.4,.6,.8]},{h:[4,34,0],L:90,f:[-58,8.5,6].concat(FR),o:-54,t:[74,9,5,-.2,1,.6]}],p:[['barra',{r:0,seca:1,hl:11}],['roda',{c:'hm',r:9,z:3,w:4}],['roda',{c:'hm',r:4,cheia:1,z:4}]]};
F['abd-roda-pe'].k=[{h:[-40,66,0],L:140,f:[-58,8.5,6].concat(FR),o:-50,t:[8,9,5,.3,-.6,.8]},{h:[6,30,0],L:86,f:[-58,8.5,6].concat(FR),o:-54,t:[75,9,5,.6,-.6,.6]}];
F['abd-deslize']=(function(){var A=pk(-62,8.5,54),B=pk(-58,8.5,40);return {y:-28,x:9,r:'hn',c:{o:-54},k:[as({},A,{f:[-62,8.5,6].concat(FR),t:[om(A.h,A.L)[0]+4,14,12,-.5,-1,.5]}),as({},B,{f:[-62,8.5,6].concat(FR),h:[B.h[0]-4,B.h[1],0],t:[om(B.h,B.L)[0]+32,24,12,.6,-.6,.6]})],p:[['elastico',{p:[[62,128,0],'hn'],w:2,z:20}],['elastico',{p:[[62,128,0],'hf'],w:2,z:-6}],['linha',{p:[[42,128,0],[82,128,0]]}]]}})();
/* canivetes e grupados */
F.canivete={y:-26,x:11,r:'fn',c:{h:[0,9,0],q:50},k:[{L:-90,a:[174,6,0,4],g:[0,2,0,2]},{L:-40,L2:-28,a:[96,4,0,4],g:[80,2,0,3]}],p:[]};
F['abd-jackknife']={y:-6,x:10,r:'ff',c:{h:[0,13.2,0],w:86,q:40,cf:[-4,17,9,-.1,.3,1.3],an:[40,-14,-40,60],hd:0},k:[{L:-87,gn:[4,2,0,4],gf:[4,2,0,4]},{L:-78,L2:-56,gn:[4,-9,0,4],gf:[6,42,0,3]}],p:[]};
F['dead-bug']={y:-28,x:12,r:0,T:4800,c:{h:CHA.h,L:-90,q:20},k:[{an:[90,4,0,4],af:[90,4,0,4],gn:[90,3,0,90],gf:[90,3,0,90]},{an:[168,4,0,4],af:[90,4,0,4],gn:[90,3,0,90],gf:[14,3,0,6]},{an:[90,4,0,4],af:[90,4,0,4],gn:[90,3,0,90],gf:[90,3,0,90]},{an:[90,4,0,4],af:[168,4,0,4],gn:[14,3,0,6],gf:[90,3,0,90]}],p:[]};
F['abd-remador']={y:-28,x:11,r:'kn',c:{h:[0,9.5,0],q:20},k:[{L:-62,g:[36,2,0,8],a:[74,8,0,4]},{L:-30,L2:-20,g:[106,2,0,100],a:[70,14,0,10]}],p:[]};
F['abd-casulo']={y:-28,x:11,r:'hn',c:{h:[0,9.5,0],q:30},k:[{L:-90,g:[4,2,0,4],a:[174,6,0,4]},{L:-46,L2:-24,g:[116,3,0,116],a:[56,16,0,30]}],p:[]};
F['abd-tuck']={y:-28,x:11,r:'s',c:{h:[0,9.5,0],q:30,g:[96,3,0,100]},k:[{L:-90,a:[0,12,0,4]},{L:-46,L2:-26,g:[112,3,0,112],a:[52,16,-20,44]}],p:[]};
F['abd-pernas-banco']={y:-32,x:9,r:'kn',c:{h:[0,46,0],t:[-17,38,13,-1,.2,.4],q:20},k:[{L:-36,g:[58,2,0,10]},{L:-20,g:[112,2,0,108]}],p:[['bloco',{c:[-12,35,0],d:[46,5,30]}],['linha',{p:[[-28,33,0],[-28,1,0]]}],['linha',{p:[[4,33,0],[4,1,0]]}]]};
/* ================= CARDIO ================= */
/* passo: cada pé apoia, é levado para trás pelo chão e volta pelo ar. S passo, d parte do ciclo no chão */
function passo(o){return function(f){
  var S=o.S,d=o.d,r={},hb=o.h,cx=o.cx||0,sl=o.sl||0;
  function pe(q){q-=Math.floor(q);var x,y,a;
    if(q<d){var u=q/d;x=S*(.5-u);var v=Math.max(0,(u-.62)/.38);y=3.5+7*v*v;a=-(o.oa||46)*v*v}
    else{var w=(q-d)/(1-d),e=(1-Math.cos(Math.PI*w))/2;x=-S/2+S*e;y=3.5+7*(1-w)*(1-w)+o.lf*Math.pow(Math.sin(Math.PI*Math.pow(w,o.sk||.8)),1);a=-(o.oa||46)*(1-w)+(o.pq||8)*Math.sin(Math.PI*w)*w}
    return [cx+x,y+sl*x,a]}
  var a=pe(f),b=pe(f+.5);
  r.fn=[a[0],a[1],5,1,.05,.08];r.on=a[2];r.ff=[b[0],b[1],-5,1,.05,-.08];r.of=b[2];
  r.h=[cx+(o.hx||0),hb+(o.bb||1.5)*Math.cos(4*Math.PI*(f-(o.bf||0))),0];
  var c=Math.cos(2*Math.PI*f)*o.A,e=o.e;
  if(o.A){r.an=[-c+(o.a0||0),5,o.ar||0,e+(o.ed||0)*(-Math.cos(2*Math.PI*f))];r.af=[c+(o.a0||0),5,o.ar||0,e+(o.ed||0)*Math.cos(2*Math.PI*f)]}
  r.w2=Math.cos(2*Math.PI*f)*(o.tw||0);r.L=o.L||0;return o.mais?o.mais(r,f):r}}
function anda(id,o,p,x){F[id]=as({y:-30,x:7,T:o.T,r:o.r||0,c:x||{},fn:passo(o),p:p})}
var CAM={S:44,d:.6,h:68.2,lf:9,A:24,e:16,ed:8,L:4,bb:1.4,bf:.3,tw:7,T:1500},
  COR={S:38,d:.36,h:66.5,hx:-2,lf:26,A:42,e:92,ed:10,L:13,bb:2.6,bf:.02,tw:9,sk:.62,T:900,oa:58};
var pES=[['bloco',{c:[2,-3,0],d:[108,5,34],z:-86}],['linha',{p:[[52,0,-15],[44,86,-15]],z:-85}],['linha',{p:[[52,0,15],[44,86,15]],z:16}],['linha',{p:[[44,86,-15],[44,86,15]]}],['linha',{p:[[44,86,-15],[24,84,-15]]}],['bloco',{c:[45,90,0],d:[4,10,22],an:-20,z:-40}]];
anda('esteira-caminhada',CAM,pES.concat([chao(44/.6,4,{l:46})]));
anda('esteira-corrida',COR,pES.concat([chao(38/.36,5,{l:46})]));
anda('caminhada',CAM,[chao(44/.6,3)]);
anda('corrida',as({},COR,{S:43,h:65.5,lf:30,T:880}),[chao(43/.36,4)]);
anda('tiro-corrida',as({},COR,{S:46,d:.32,h:62.5,hx:-6,lf:34,A:62,e:96,L:27,T:700,bb:3}),[chao(46/.32,4)]);
/* trilha: subida, com o chão inclinado e pedras */
anda('corrida-trilha',as({},CAM,{S:36,sl:.3,h:63.5,lf:15,A:26,e:46,L:17,T:1600,hx:3}),[['linha',{p:[[-60,-17,0],[60,19,0]],w:4,z:-84}],chao(60,3,{s:.3,y:.4}),function(E){var out=[],i,x;for(i=-1;i<3;i++){x=i*60-(E.ph*60)+24;if(x<-54||x>54)continue;out.push(['bloco',{c:[x,x*.3+2.5,-19],d:[9,6,8],an:20,z:-83}])}return out}]);
F['corrida-trilha'].rampa=.3;
/* corrida entre cones: corre, abaixa e toca o chão, volta */
F['tiro-cones']={y:-34,x:9,T:3600,r:'hn',c:{},k:[{h:[-4,64,0],L:20,fn:[16,3.5,5].concat(FR),ff:[-36,14,-5,1,.05,-.1],on:0,of:-50,an:[-46,6,0,84],af:[48,6,0,92]},{h:[2,64,0],L:20,fn:[-26,12,5].concat(FR),ff:[24,3.5,-5,1,.05,-.1],on:-48,of:0,an:[48,6,0,92],af:[-46,6,0,84]},{h:[4,38,0],L:62,fn:[22,3.5,8].concat(FR),ff:[-18,9,-7,1,.05,-.3],on:0,of:-48,an:[78,6,0,8],af:[-20,20,0,40]},{h:[-2,60,0],L:26,fn:[10,3.5,6].concat(FR),ff:[-24,9,-6,1,.05,-.2],on:0,of:-48,an:[20,8,0,60],af:[10,14,0,70]}],p:[function(E){return [['bloco',{c:[58,2,-8],d:[15,3,15],cor:'ela',top:0}],['linha',{p:[[58,3,-8],[58,17,-8]],c:'ela',w:7,z:-70}]]}]};
F['tiro-cones'].k[2].an=null;F['tiro-cones'].k.forEach(function(k,i){});
F['tiro-cones'].k[2].an=[96,2,0,4];
/* no lugar */
function lugar(id,o){F[id]={y:o.y||-32,x:7,T:o.T,r:o.r||0,c:{},fn:o.fn,p:o.p||[]}}
function pulso(f){return Math.max(0,Math.sin(2*Math.PI*f))}
lugar('skipping',{T:760,fn:function(f){var a=pulso(f),b=pulso(f+.5),c=Math.sin(2*Math.PI*f);return {h:[0,70+1.5*Math.abs(c),0],L:3,fn:[2+18*a,3.5+47*Math.pow(a,1.2)+3*(1-a)*b,5,1,.3,.05],ff:[2+18*b,3.5+47*Math.pow(b,1.2)+3*(1-b)*a,-5,1,.3,-.05],on:-28*b*(1-a),of:-28*a*(1-b),an:[-38*c,5,0,92],af:[38*c,5,0,92]}}});
lugar('chute-gluteo',{T:760,fn:function(f){var a=pulso(f),b=pulso(f+.5),c=Math.sin(2*Math.PI*f);return {h:[0,69.5+1.5*Math.abs(c),0],L:8,gn:[2+8*a,2,0,8+122*a],gf:[2+8*b,2,0,8+122*b],qn:20*a,qf:20*b,an:[26*c,5,0,88],af:[-26*c,5,0,88]}}});
/* bicicletas */
function pedal(f,cx,cy,r,z){var a=-2*Math.PI*f;return [cx+r*Math.cos(a),cy+r*Math.sin(a),z]}
function bic(o){return function(f){var a=pedal(f,o.cx,o.cy,o.r,6),b=pedal(f+.5,o.cx,o.cy,o.r,-6),r=as({},o.pose,{fn:a.concat(o.pp||[1,.2,.05]),ff:b.concat(o.pp?[o.pp[0],o.pp[1],-o.pp[2]]:[1,.2,-.05]),on:o.o||0,of:o.o||0});return o.mais?o.mais(r,f):r}}
function pecas(cx,cy,r){return function(E){return [['linha',{p:[[cx,cy,4],E.J.fn],w:3.4,z:12}],['linha',{p:[[cx,cy,-4],E.J.ff],w:3.4,z:-30}],['roda',{c:[cx,cy,0],r:5,cheia:1,z:-20}]]}}
F.bike={y:-28,x:8,T:1300,r:0,c:{},fn:bic({cx:15,cy:29,r:13.5,pose:{h:[-9,78,0],L:32,t:[43,88,11,-.4,-1,.6]}}),p:[['bloco',{c:[-11,67,0],d:[24,5,15]}],['linha',{p:[[-10,65,0],[15,29,0]]}],['linha',{p:[[15,29,0],[42,78,0]]}],['linha',{p:[[42,78,0],[44,88,0]]}],['linha',{p:[[44,88,-12],[44,88,12]],w:4}],['roda',{c:[46,26,0],r:17,z:-60,w:3.4}],function(E){var a=E.ph*4*Math.PI,c=[46,26,0];return ['linha',{p:[[c[0]+15*Math.cos(a),c[1]-15*Math.sin(a),0],[c[0]-15*Math.cos(a),c[1]+15*Math.sin(a),0]],w:2.2,z:-59}]},['linha',{p:[[15,29,0],[46,26,0]]}],['linha',{p:[[15,29,0],[4,2,0]]}],['linha',{p:[[-22,1.5,0],[66,1.5,0]]}],['linha',{p:[[46,26,0],[50,2,0]]}],pecas(15,29,13)]};
F['bike-assault']={y:-30,x:8,T:1300,r:'hn',c:{},fn:bic({cx:13,cy:29,r:13.5,pose:{h:[-13,77,0],L:10},mais:function(r,f){var s=Math.sin(2*Math.PI*f)*11;r.tn=[24+s,100,14,-.7,-1,.6];r.tf=[24-s,100,-14,-.7,-1,-.6];r.w2=-s*.9;return r}}),p:[['bloco',{c:[-15,66,0],d:[24,5,15]}],['linha',{p:[[-14,64,0],[13,29,0]]}],['roda',{c:[52,34,0],r:27,z:-60,w:3.4}],function(E){var a=E.ph*4*Math.PI,c=[52,34,0],o=[],i;for(i=0;i<3;i++){var b=a+i*Math.PI/3;o.push(['linha',{p:[[c[0]+25*Math.cos(b),c[1]-25*Math.sin(b),0],[c[0]-25*Math.cos(b),c[1]+25*Math.sin(b),0]],w:3,z:-59}])}o.push(['linha',{p:[[24,40,10],'hn'],w:3.6,z:14}],['linha',{p:[[24,40,-10],'hf'],w:3.6,z:-34}]);return o},['linha',{p:[[13,29,0],[52,34,0]]}],['linha',{p:[[13,29,0],[2,2,0]]}],['linha',{p:[[-24,1.5,0],[78,1.5,0]]}],pecas(13,29,13)]};
F['bike-horizontal']={y:-28,x:9,T:1400,r:0,c:{},fn:bic({cx:43,cy:38,r:12,o:58,pp:[1,.3,.05],pose:{h:[-12,34,0],L:-24,t:[-2,34,16,-1,-.2,.6]}}),p:[['banco',{h:[-12,34,0],L:-24,enc:46,ass:10}],['linha',{p:[[-22,2,0],[70,2,0]]}],['linha',{p:[[43,38,0],[47,2,0]]}],['roda',{c:[58,24,0],r:14,z:-60,w:3.4}],['linha',{p:[[52,40,0],[40,84,0]]}],['bloco',{c:[39,87,0],d:[4,11,18],an:20,z:-50}],['linha',{p:[[-2,34,13],[-2,24,13]],w:3.6,z:0}],pecas(43,38,12)]};
/* elíptico */
F.eliptico={y:-30,x:8,T:1500,r:0,c:{},fn:function(f){var a=2*Math.PI*f,x=18*Math.cos(a),y=8*Math.sin(a);return {h:[0,76,0],L:5,fn:[3+x,16-y,6].concat(FR),ff:[3-x,16+y,-6,1,.05,-.12],on:-12-10*Math.sin(a),of:-12+10*Math.sin(a),tn:[30-x*.6,92,13,-.6,-1,.6],tf:[30+x*.6,92,-13,-.6,-1,-.6],w2:x*.45}},
  p:[['linha',{p:[[-52,2,0],[64,2,0]]}],['linha',{p:[[54,2,0],[46,96,0]]}],['roda',{c:[-38,22,0],r:16,z:-60,w:3.4}],function(E){var a=E.J.fn,b=E.J.ff;return [['linha',{p:[[-38+(a[0]-3)*.7,22+(a[1]-16)*.9,8],[a[0]-4,a[1]-6,6],[40,14,8],[46,60,13],E.J.hn],w:3.8,z:14}],['linha',{p:[[-38+(b[0]-3)*.7,22+(b[1]-16)*.9,-8],[b[0]-4,b[1]-6,-6],[40,14,-8],[46,60,-13],E.J.hf],w:3.8,z:-40}],['bloco',{c:[a[0]+3,a[1]-5.5,6],d:[22,3,8],an:-12,z:-3}],['bloco',{c:[b[0]+3,b[1]-5.5,-6],d:[22,3,8],an:-12,z:-41}]]},['bloco',{c:[45,99,0],d:[4,10,20],an:-15,z:-50}]]};
/* remo */
var RK=[{h:[1,22,0],L:14,t:[45,42,7,-.6,-1,.6]},{h:[-24,22,0],L:12,t:[26,41,7,-.6,-1,.6]},{h:[-28,22,0],L:-24,t:[-28,41,9,-1,-.6,.6]},{h:[-26,22,0],L:10,t:[22,41,7,-.6,-1,.6]}];
F['remo-ergo']={y:-28,x:9,T:3400,r:'hn',c:{f:[38,17,6,.5,1,.1],o:44},k:RK,p:[['linha',{p:[[-52,10,0],[60,14,0]],w:5}],['linha',{p:[[-48,10,0],[-48,1,0]]}],['linha',{p:[[62,14,0],[66,1,0]]}],function(E){return ['bloco',{c:[E.J.p[0]-1,13,0],d:[17,4,17],z:-50}]},['bloco',{c:[43,18,0],d:[4,20,26],an:-44,z:-40}],['roda',{c:[66,28,0],r:15,z:-60,w:4}],['roda',{c:[66,28,0],r:5,cheia:1,z:-59}],['cabo',{de:[58,38,0],torre:0,a:'hm'}],['barra',{r:0,seca:1,hl:14}]]};
F['remo-agua']={y:-34,x:18,T:3400,r:'hn',c:{f:[38,14,6,.5,1,.1],o:44},k:[as({},RK[0],{t:[43,38,8,-.6,-1,.6]}),as({},RK[1],{t:[24,38,8,-.6,-1,.6]}),as({},RK[2],{t:[-26,38,10,-1,-.6,.6]}),as({},RK[3],{t:[20,34,8,-.6,-1,.6]})].map(function(k){return k}),p:[['bloco',{c:[4,5,0],d:[128,9,18],z:-60}],function(E){var up=E.ph>.52&&E.ph<.98?Math.sin((E.ph-.52)/.46*Math.PI):0,o=[];['n','f'].forEach(function(k,i){var s=i?-1:1,h=E.J['h'+k],t=[14,20,s*20],d=[t[0]-h[0],t[1]-h[1],t[2]-h[2]],l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),b=[t[0]+d[0]/l*44,1+up*11,t[2]+d[2]/l*44];o.push(['linha',{p:[h,t,b],c:'bar',w:2.8,z:s>0?40:-65}],['linha',{p:[b,[b[0]+(b[0]-t[0])*.22,b[1]-1,b[2]+(b[2]-t[2])*.22]],c:'ela',w:6,z:s>0?41:-66}],['linha',{p:[[14,8,s*8],t],w:3,z:s>0?20:-62}])});return o},['chaoagua',{y:2}]]};
/* escadas */
F.escada={y:-32,x:8,T:1700,r:0,c:{},fn:function(f){var s=(1+Math.cos(2*Math.PI*f))/2,y=11*s,z=11*(1-s);return {h:[0,71+2*Math.abs(Math.sin(2*Math.PI*f)),0],L:12,fn:[8+3*s,8+y*1.7,6,1,.1,.05],ff:[8+3*(1-s),8+z*1.7,-6,1,.1,-.05],on:0,of:0,t:[38,82,12,-.6,-1,.5]}},p:[['linha',{p:[[-24,2,0],[58,2,0]]}],['linha',{p:[[50,2,0],[42,96,0]]}],['linha',{p:[[40,82,-13],[40,82,13]],w:4}],['bloco',{c:[43,98,0],d:[4,10,20],an:-15,z:-50}],function(E){var a=E.J.fn,b=E.J.ff;return [['bloco',{c:[a[0]+3,a[1]-5.5,6],d:[22,3,9],z:-3}],['bloco',{c:[b[0]+3,b[1]-5.5,-6],d:[22,3,9],z:-41}],['linha',{p:[[a[0]+12,a[1]-5.5,6],[48,24,6]],w:3.6,z:-4}],['linha',{p:[[b[0]+12,b[1]-5.5,-6],[48,24,-6]],w:3.6,z:-42}]]}]};
/* escada rolante: os degraus descem e a pessoa sobe no mesmo lugar */
F['escada-rolante']={y:-32,x:9,T:2400,r:0,c:{},fn:function(f){
  /* dois degraus por ciclo; cada degrau 20 x 13. pé apoiado desce com o degrau por 1,3 passo e sobe dois degraus */
  function pe(q){q-=Math.floor(q);var u=q*2;if(u<1.3)return [14-20*u*.9,16.5+13*(1-u)*.9+0,0];var w=(u-1.3)/.7,e=(1-Math.cos(Math.PI*w))/2,x0=14-20*1.3*.9,y0=16.5+13*(-.3)*.9;return [x0+(14-x0)*e,y0+(16.5+13*.9-y0)*e+13*Math.sin(Math.PI*w),0]}
  var a=pe(f),b=pe(f+.5);return {h:[1,79+1.2*Math.cos(4*Math.PI*f),0],L:12,fn:[a[0],a[1],6,1,.1,.05],ff:[b[0],b[1],-6,1,.1,-.05],on:0,of:0,t:[36,92,12,-.6,-1,.5]}},
  p:[function(E){var o=[],i,u=E.ph*2;for(i=-2;i<4;i++){var x=18-18*(u%1)-18*i,y=24-11.7*(u%1)-11.7*i-.2;if(y<2||x>62||x<-40)continue;o.push(['bloco',{c:[x+1,y/2,0],d:[18,y,30],z:-80-i}])}return o},['linha',{p:[[44,2,-17],[40,96,-17]],z:-90}],['linha',{p:[[40,92,-14],[40,92,14]],w:4}],['linha',{p:[[40,92,-16],[-2,72,-16]],z:-70}]]};
/* corda e saltos no lugar */
function corda(E){var a=2*Math.PI*E.ph*1,i,P=[],h=E.J.hn,g=E.J.hf,cy=(h[1]+g[1])/2,cx=(h[0]+g[0])/2;for(i=0;i<=16;i++){var t=i/16,s=Math.sin(Math.PI*t),r=72*Math.pow(s,.62);P.push([cx+r*Math.sin(a),cy-r*Math.cos(a)*1,g[2]+(h[2]-g[2])*t+Math.sin(2*Math.PI*t)*-6])}return ['linha',{p:P,c:'ela',w:2,z:Math.sin(a)*Math.sign(1)>0?30:-30}]}
F['pular-corda']={y:-52,x:8,T:800,r:0,c:{},fn:function(f){var j=Math.pow(Math.cos(Math.PI*f),2)*7;return {h:[0,68.5+j*1.25,0],L:3,f:[0,3.5+j+2,3.5,1,.05,.05],o:-22-j*2.2,a:[-4,26,38,58]}},p:[corda]};
F.saltitos={y:-32,x:7,T:760,r:0,c:{},fn:function(f){var j=Math.pow(Math.cos(Math.PI*f),2)*6,g=2*Math.PI*f*2;return {h:[0,68.8+j*1.2,0],L:5,f:[0,3.5+j+2,3.5,1,.05,.05],o:-22-j*2.4,a:[2+8*Math.cos(g),14,24+14*Math.sin(g),74+12*Math.cos(g)]}},p:[]};
F.polichinelo={y:-82,x:5,T:1200,r:'hn',c:{},fn:function(f){var t=(1-Math.cos(2*Math.PI*f))/2,j=Math.abs(Math.sin(2*Math.PI*f))*6;return {h:[0,69.5-5*t+j,0],L:2,f:[0,3.5+j,4+17*t,1,.05,.3],o:-14*Math.min(1,j/4),a:[6,6+156*t,20,10+14*(1-Math.abs(2*t-1))]}},p:[]};
F['salto-estrela']={y:-82,x:5,T:2200,r:'hn',c:{},k:[{h:[-14,42,0],L:36,f:[0,3.5,8,1,.05,.3],a:[30,6,0,30],o:0},{h:[0,88,0],L:0,f:[0,28,29,1,.05,.4],a:[4,132,10,6],o:-40},{h:[-14,42,0],L:36,f:[0,3.5,8,1,.05,.3],a:[30,6,0,30],o:0}],p:[]};
F['salto-estrela'].k=F['salto-estrela'].k.slice(0,2);
F['deslocamento-lateral']={y:-76,x:7,T:1900,r:'p',c:{L:30,c:[20,-8,8,-.4,-1,.8]},k:[{h:[-13,47,-24],fn:[0,3.5,-3,1,.05,.6],ff:[0,3.5,-45,1,.05,-.6]},{h:[-11,55,0],fn:[0,6,9,1,.05,.5],ff:[0,7,-9,1,.05,-.5]},{h:[-13,47,24],fn:[0,3.5,45,1,.05,.6],ff:[0,3.5,3,1,.05,-.6]},{h:[-11,55,0],fn:[0,7,9,1,.05,.5],ff:[0,6,-9,1,.05,-.5]}],p:[]};
F['salto-lateral']={y:-76,x:7,T:2200,r:'p',c:{},k:[{h:[-8,54,26],L:30,fn:[0,3.5,28,1,.05,.3],ff:[-20,13,14,1,.05,.5],on:0,of:-40,an:[-34,18,0,40],af:[46,-14,0,60]},{h:[-6,66,0],L:20,fn:[-3,20,17,1,.05,.3],ff:[-3,20,-17,1,.05,-.3],on:-30,of:-30,an:[10,26,0,50],af:[10,26,0,50]},{h:[-8,54,-26],L:30,fn:[-20,13,-14,1,.05,-.5],ff:[0,3.5,-28,1,.05,-.3],on:-40,of:0,an:[46,-14,0,60],af:[-34,18,0,40]},{h:[-6,66,0],L:20,fn:[-3,20,17,1,.05,.3],ff:[-3,20,-17,1,.05,-.3],on:-30,of:-30,an:[10,26,0,50],af:[10,26,0,50]}],p:[]};
F.patinacao={y:-52,x:9,T:2600,r:0,c:{},k:[{h:[-10,54,5],L:42,fn:[4,8,8].concat(FR),ff:[-20,11,-34,1,.05,-.7],on:0,of:-20,an:[-52,14,0,14],af:[62,4,0,30]},{h:[-10,57,0],L:38,fn:[2,8,8].concat(FR),ff:[-14,14,-8,1,.05,-.2],on:0,of:-30,an:[4,16,0,30],af:[4,16,0,30]},{h:[-10,54,-5],L:42,fn:[-20,11,34,1,.05,.7],ff:[4,8,-8,1,.05,-.12],on:-20,of:0,an:[62,4,0,30],af:[-52,14,0,14]},{h:[-10,57,0],L:38,fn:[-14,14,8,1,.05,.2],ff:[2,8,-8,1,.05,-.12],on:-30,of:0,an:[4,16,0,30],af:[4,16,0,30]}],
  p:[function(E){var o=[];['n','f'].forEach(function(k){var a=E.J['f'+k],t=E.J['t'+k],i;for(i=0;i<3;i++)o.push(['roda',{c:[a[0]+(t[0]-a[0])*(-.1+i*.55),a[1]-4.8+(t[1]-a[1])*(-.1+i*.55),a[2]+(t[2]-a[2])*(-.1+i*.55)],r:2.2,cheia:1,z:k==='n'?20:-20}])});return o},chao(120,3)]};
/* burpee: em pé, agacha, prancha, agacha, salta */
(function(){var A=pk(-34,8.5,43.5),s=om(A.h,A.L),mx=s[0]-1,q=[-.6,-1,.5];
  function pp(x,y){return {fn:[x,y,7].concat(FR),ff:[x,y,-7,1,.05,-.12]}}
  var no=[mx-8,2.6,12].concat(q),AG=as({h:[10,34,0],L:76,o:-40,t:no},pp(16,8.5)),ME=as({h:[12.5,42,0],L:85,o:-52,t:no},pp(-8,14));
  F.burpee={y:-30,x:8,T:6600,r:'s',c:{},k:[as({h:[16,71,0],L:3,o:0,t:[22,62,14].concat(q)},pp(16,3.5)),AG,ME,as({},A,{o:-54,t:[mx-3,2.6,12].concat(q)},pp(-34,8.5)),ME,AG,
    as({h:[12,62,0],L:18,o:-10,t:[54,84,12].concat(q)},pp(16,4.5)),as({h:[16,85,0],L:0,o:-46,t:[21,157,12].concat(q)},pp(16,18)),as({h:[14,64,0],L:10,o:-8,t:[52,96,13].concat(q)},pp(16,4))],p:[]};
  var dx=0;})();
F.slam={y:-34,x:8,T:3400,r:'hn',c:{f:[0,3.5,9]},k:[{h:[2,71,0],L:-5,t:[4,145,6,-.1,-1,1]},{h:[-6,66,0],L:22,t:[42,104,6,-.3,-1,1]},{h:[-16,50,0],L:54,t:[28,34,6,-.5,-1,1]},{h:[-18,40,0],L:62,t:[24,17,7,-.5,-.6,1]},{h:[-8,62,0],L:26,t:[38,84,7,-.4,-1,1]}],p:[function(E){var f=E.ph*5,h=E.J.hm,d=E.J.an.d,y=h[1]+d[1]*6,x=h[0]+d[0]*6;if(f>1.5&&f<2.9){var u=(f-1.5)/1.4;y=u<.35?y+(9-y)*(u/.35):u<.7?9+14*Math.sin(Math.PI*(u-.35)/.35):9+(y-9)*((u-.7)/.3);x=x+(30-x)*Math.sin(Math.PI*u)}return ['bola',{c:[x,Math.max(9,y),0],r:9,cor:'R',z:14,cut:1}]}]};
/* boxe e corda naval */
var GN=[56,10,-26,128],GF=[52,10,-26,124];
F['boxe-sombra']={y:-36,x:7,T:1900,r:'hn',c:{fn:[-14,3.5,7].concat(FR),ff:[15,3.5,-6,1,.05,-.12],h:[-1,67,0],L:6,on:-18},k:[{an:GN,af:GF,w2:0},{an:GN,af:[92,-4,0,6],w2:20},{an:GN,af:GF,w2:0},{an:[92,-6,0,6],af:GF,w2:-34,L:10}],p:[function(E){return ['n','f'].map(function(k){return ['bola',{c:E.J['h'+k],r:6,cor:'R',z:E.V(E.J['h'+k])[2]+4,cut:1}]})}]};
F['corda-naval']={y:-34,x:10,T:760,r:'hn',c:{h:[-10,57,0],L:28,f:[0,3.5,10]},k:[{tn:[32,82,12,-.6,-1,.5],tf:[27,53,-12,-.6,-1,-.5]},{tn:[27,53,12,-.6,-1,.5],tf:[32,82,-12,-.6,-1,-.5]}],p:[function(E){return ['n','f'].map(function(k,i){var h=E.J['h'+k],P=[],j,s=i?-1:1;for(j=0;j<=20;j++){var t=j/20;P.push([h[0]+t*72,(h[1])*Math.pow(1-t,1.6)+3+Math.sin(t*9-2*Math.PI*E.ph+(i?Math.PI:0)+1.6)*11*Math.sin(Math.PI*Math.min(1,t*1.1))*(1-t*.4)+4*t,h[2]*(1-t*.8)])}P.forEach(function(p){p[1]=Math.max(2.5,p[1])});return ['linha',{p:P,c:'ela',w:4,z:s>0?20:-20}]})},['bloco',{c:[106,5,0],d:[7,10,12]}]]};
/* natação */
function nado(id,o){F[id]={sem:1,y:o.y||-24,x:o.x||16,T:o.T||2200,r:0,c:{},fn:o.fn,k:o.k,p:[['chaoagua',{y:o.ag}]].concat(o.p||[])}}
nado('natacao',{ag:42,fn:function(f){var a=180-360*f,b=a-180,k=Math.sin(6*Math.PI*f)*11;function br(q){q=((q%360)+360)%360;var r=q>180?Math.sin((q-180)/180*Math.PI):0;return r}return {h:[-4,40,0],L:87,hd:-12,w2:Math.sin(2*Math.PI*f)*16,q:70,gn:[4+k,3,0,10],gf:[4-k,3,0,10],an:[a,6+52*br(a),0,10+60*br(a)],af:[b,6+52*br(b),0,10+60*br(b)]}}});
nado('natacao-costas',{ag:37,fn:function(f){var a=360*f,k=Math.sin(6*Math.PI*f)*11;function bt(q){q=((q%360)+360)%360;return q>180?Math.sin((q-180)/180*Math.PI):0}return {h:[4,38,0],L:-86,hd:6,w2:Math.sin(2*Math.PI*f)*-14,q:70,gn:[6+k,3,0,10],gf:[6-k,3,0,10],an:[a,6+58*bt(a),0,6+50*bt(a)],af:[a+180,6+58*bt(a+180),0,6+50*bt(a+180)]}}});
nado('natacao-peito',{ag:42,y:-20,x:26,T:2600,k:[{h:[-4,38,0],L:89,a:[176,4,0,4],g:[0,4,0,4],q:70},{h:[-4,37,0],L:78,a:[132,50,0,30],g:[2,6,0,20],q:40,hd:-14},{h:[-4,36,0],L:66,a:[60,16,-20,118],g:[46,34,0,118],q:0,hd:-20},{h:[-4,38,0],L:86,a:[168,6,0,20],g:[12,40,0,20],q:20}]});
nado('corrida-agua',{ag:103,y:-32,x:9,T:1500,fn:function(f){var r=passo(as({},COR,{S:36,d:.45,h:74,lf:24,L:8,A:40,T:1500,bb:1.2}))(f);r.fn[1]+=9;r.ff[1]+=9;return r},p:[function(E){var h=E.J.p,F1=E.J.pf;return ['elastico',{p:[{p:'p',r:'p',o:[7,6,8]},{p:'p',r:'p',o:[9,6,0]},{p:'p',r:'p',o:[7,6,-8]}],w:7,z:26}]}]});
/* ================= SALTOS ================= */
var AT=[-38,10,0,20],SA={h:sq(74,30),L:34,o:0};
function sl(id,o){F[id]={y:o.y||-32,x:o.x||8,T:o.T||2400,r:o.r||'p',c:as({f:[0,3.5,6].concat(FR)},o.c),k:o.k,p:o.p||[]}}
sl('agach-salto',{k:[as({a:[-30,10,0,14]},SA),{h:[0,71,0],L:4,o:-20,f:[0,7,6].concat(FR),a:[40,8,0,16]},{h:[0,91,0],L:0,f:[0,24,6].concat(FR),o:-48,a:[160,8,0,12]},{h:[0,71,0],L:4,o:-20,f:[0,7,6].concat(FR),a:[60,8,0,16]}]});
sl('agach-salto-peso',{k:[as({v:[2,7,0,4]},SA),{h:[0,71,0],L:4,o:-20,f:[0,7,6].concat(FR),v:[2,7,0,4]},{h:[0,84,0],L:0,f:[0,17,6].concat(FR),o:-48,v:[2,9,0,6]},{h:[0,71,0],L:4,o:-20,f:[0,7,6].concat(FR),v:[2,7,0,4]}],p:[hF]});
sl('salto-joelhos',{k:[as({a:[-30,10,0,14]},SA),{h:[0,72,0],L:4,o:-24,f:[0,8,6].concat(FR),a:[60,8,0,16]},{h:[0,94,0],L:10,f:[14,58,6,1,.4,.12],o:-20,a:[72,12,0,24]},{h:[0,72,0],L:4,o:-24,f:[0,8,6].concat(FR),a:[40,8,0,16]}]});
sl('salto-caixa',{T:4200,k:[{h:[-46,44,0],L:36,f:[-30,3.5,6].concat(FR),o:0,a:[-34,10,0,14]},{h:[-22,92,0],L:14,f:[-12,44,6,1,.3,.12],o:-30,a:[110,8,0,12]},{h:[4,74,0],L:36,f:[22,41.5,6].concat(FR),o:0,a:[60,8,0,14]},{h:[22,108.5,0],L:3,f:[22,41.5,6].concat(FR),o:0,a:[4,8,0,8]},{h:[-14,86,0],L:12,f:[-10,28,6,1,.3,.12],o:-10,a:[30,14,0,20]}],p:[['bloco',{c:[25,19,0],d:[36,38,36]}]]});
F['salto-caixa'].k=F['salto-caixa'].k.map(function(k){return k});
sl('salto-distancia',{T:3400,y:-28,k:[{h:[-54,46,0],L:40,f:[-38,3.5,6].concat(FR),o:0,a:[-46,10,0,10]},{h:[-16,76,0],L:30,f:[-34,16,6].concat(FR),o:-52,a:[140,8,0,8]},{h:[14,66,0],L:22,f:[34,26,6,1,.3,.12],o:20,a:[84,8,0,8]},{h:[28,42,0],L:42,f:[44,3.5,6].concat(FR),o:0,a:[56,10,0,14]},{h:[42,70,0],L:4,f:[44,3.5,6].concat(FR),o:0,a:[4,8,0,8]},{h:[-6,69.5,0],L:4,f:[-4,5,6].concat(FR),o:-10,a:[4,8,0,8]}],p:[['linha',{p:[[-26,.6,-16],[-26,.6,16]],c:'ela',w:2.4}]]});
sl('salto-tesoura',{T:2600,r:'p',k:[{h:[0,38,0],L:4,f:null,fn:[25,3.5,5].concat(FR),ff:[-29,10,-5,1,.05,-.12],on:0,of:-52,an:[-34,8,0,70],af:[34,8,0,70]},{h:[0,86,0],L:3,f:null,fn:[4,24,5].concat(FR),ff:[-4,24,-5,1,.05,-.12],on:-40,of:-40,an:[10,8,0,60],af:[10,8,0,60]},{h:[0,38,0],L:4,f:null,fn:[-29,10,5].concat(FR),ff:[25,3.5,-5,1,.05,-.12],on:-52,of:0,an:[34,8,0,70],af:[-34,8,0,70]},{h:[0,86,0],L:3,f:null,fn:[-4,24,5].concat(FR),ff:[4,24,-5,1,.05,-.12],on:-40,of:-40,an:[10,8,0,60],af:[10,8,0,60]}]});
F['salto-tesoura'].c={};
sl('salto-profundidade',{T:3000,k:[{h:[-26,103,0],L:3,f:[-26,35.5,6].concat(FR),o:0,a:[4,8,0,10]},{h:[-2,86,0],L:8,f:[4,22,6].concat(FR),o:-20,a:[-16,16,0,20]},{h:[4,46,0],L:36,f:[20,3.5,6].concat(FR),o:0,a:[-34,10,0,14]},{h:[20,96,0],L:0,f:[20,30,6].concat(FR),o:-48,a:[164,8,0,10]},{h:[16,58,0],L:20,f:[20,3.5,6].concat(FR),o:0,a:[40,10,0,16]},{h:[-14,94,0],L:6,f:[-10,40,6,1,.3,.12],o:0,a:[10,12,0,14]}],p:[['bloco',{c:[-28,16,0],d:[30,32,34]}]]});
/* de um lado para o outro do banco, mãos apoiadas */
F['salto-banco']={y:-64,x:18,T:2000,r:'fn',c:{t:[36,40.5,7,-.5,-.4,1],hd:-8},k:[{h:[-3,54,19],L:62,w:-8,fn:[-16,3.5,33,1,.05,.2],ff:[-16,3.5,23,1,.05,.2],o:-18,s:-14,s2:-10},{h:[-1,68,0],L:76,w:0,fn:[-14,49,5,1,.2,.1],ff:[-14,49,-5,1,.2,-.1],o:-40,s:0,s2:0},{h:[-3,54,-19],L:62,w:8,fn:[-16,3.5,-23,1,.05,-.2],ff:[-16,3.5,-33,1,.05,-.2],o:-18,s:14,s2:10},{h:[-1,68,0],L:76,w:0,fn:[-14,49,5,1,.2,.1],ff:[-14,49,-5,1,.2,-.1],o:-40,s:0,s2:0}],p:[['bloco',{c:[12,35,0],d:[84,5,17]}],['linha',{p:[[44,33,0],[44,1,0]]}],['linha',{p:[[-22,33,0],[-22,1,0]]}]]};
/* ================= MESMO MOVIMENTO =================
   Nomes diferentes para o mesmo exercício: usam o mesmo boneco de propósito (lista em scripts/conferir-bonecos.js). */
F['pullover-polia']=F['pulldown-reto'];
/* ângulo de câmera de cada um dos parecidos, escolhido para mostrar o que muda (pegada, barra, pesos) */
var CAMS={pulley:[-54,8],'pulley-v':[-24,7],'pulley-inverso':[-40,7],'punho-extensao-barra':[-58,11],'punho-flexao-barra':[-30,9],'punho-extensao-halt':[-52,12],'punho-flexao-halt':[-26,9],'terra-sumo-elastico':[-48,12],'mergulho-peso':[-44,20],
  'rosca-ez':[-60,9],'rosca-barra':[-30,8],'rosca-inversa':[-44,9],'barra-com-peso':[-54,7],'barra-neutra':[-66,9],'pulldown-corda':[-54,8],'pulldown-reto':[-28,8],'passada-corpo':[-56,9],'arnold-kb':[-66,7],'rosca-inversa-halt':[-58,8],'rosca-martelo-corda':[-56,8],
  'desenv-halt-pe':[-58,7],'adutora-elastico':[-46,9],'pant-sent-uni':[-54,10],'frontal-acima':[-26,7],'agach-frontal-kb':[-58,8],'remada-halt':[-50,9],'rosca-halt-simult':[-42,8],martelo:[-28,8],'pant-smith':[-52,8],'frances-kb':[62,7],'frances-toalha':[28,9],'puxada-triangulo':[-54,9],
  'swing-uni':[-50,9],'stiff-elastico':[-46,9],'bom-dia-elastico':[-30,8],'rosca-inversa-scott':[-54,9],'stiff-halt':[-52,9],'terra-deficit':[-46,11],'remada-polia-rosto':[-60,8],'frontal-alt':[-54,8],'puxada-supinada':[-48,10],'desenv-barra':[-46,8],'push-press':[-28,8],'russian-bola':[-46,12],'encolhimento-polia':[-52,8]};
Object.keys(CAMS).forEach(function(k){F[k].y=CAMS[k][0];F[k].x=CAMS[k][1]});
/* deitado de lado com a cabeça no braço: a cabeça fica na frente do braço */
['lateral-deitado','crucifixo-inv-uni','rotacao-externa','abducao-deitado','abducao-elastico'].forEach(function(k){F[k].cz=40});
window.MT_FIGS=F;
})();
