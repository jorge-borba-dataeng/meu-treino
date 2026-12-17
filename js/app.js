(function(){
'use strict';
if(window.MT_FRAMED)return;
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})};
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
var LS='meutreino.v2';
function lsAll(){try{return JSON.parse(localStorage.getItem(LS))||{}}catch(e){return {}}}
function lsPut(k,v){try{var o=lsAll();o[k]=v;localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}

/* ---------- Catálogo ---------- */
var GL={peito:'Peito',costas:'Costas',ombros:'Ombros',biceps:'Bíceps',triceps:'Tríceps',quadriceps:'Quadríceps',posterior:'Posterior de coxa',gluteos:'Glúteos',panturrilha:'Panturrilha',abdomen:'Abdômen',cardio:'Cardio'};
var RANK={b:0,h:1,g:2};
function X(id,n,g,t,r,f,a,dica,o){return Object.assign({id:id,n:n,g:g,t:t,r:r,f:f,a:a,dica:dica},o||{})}
var EX=[
X('supino-barra','Supino reto (barra)','peito','c','g',.6,'bench','Escápulas juntas e pés firmes. Desça a barra até a linha do peito e empurre sem tirar o quadril do banco.',{bar:1}),
X('supino-inc-halt','Supino inclinado (halteres)','peito','c','h',.2,'incline','Banco a 30°. Desça os halteres até o peito alto, com os cotovelos a cerca de 45° do tronco.',{h:1}),
X('supino-halt','Supino reto (halteres)','peito','c','h',.22,'benchdb','Desça devagar até sentir o peito alongar e suba aproximando os halteres sem bater um no outro.',{h:1}),
X('flexao','Flexão de braço','peito','c','b',0,'pushup','Corpo em linha reta, da cabeça aos calcanhares. Desça até o peito quase tocar o chão.'),
X('crucifixo','Crucifixo (halteres)','peito','i','h',.08,'fly','Cotovelos levemente flexionados e fixos. Abra até alongar o peito e feche como quem abraça uma árvore.',{h:1}),
X('voador','Voador (peck deck)','peito','i','g',.3,'pec','Costas apoiadas e ombros para baixo. Feche os braços à frente do peito e segure 1 segundo.'),
X('crossover','Crossover (polia)','peito','i','g',.12,'cross','Tronco levemente inclinado. Traga as mãos juntas à frente do umbigo contraindo o peito.',{h:1}),
X('puxada','Puxada frontal (polia)','costas','c','g',.5,'pulldown','Peito aberto. Puxe a barra até o queixo levando os cotovelos para baixo e para trás.'),
X('barra-fixa','Barra fixa','costas','c','g',0,'pullup','Comece com os braços estendidos e suba até o queixo passar da barra, sem balançar o corpo.'),
X('remada-curvada','Remada curvada (barra)','costas','c','g',.5,'row','Tronco inclinado e coluna neutra. Leve a barra ao abdômen e os cotovelos para trás.',{bar:1}),
X('remada-sentada','Remada sentada (polia)','costas','c','g',.5,'srow','Tronco firme, sem balançar. Puxe o triângulo ao abdômen juntando as escápulas.'),
X('remada-uni','Remada unilateral (halter)','costas','c','h',.25,'row1','Apoie uma mão no banco. Puxe o halter em direção ao quadril, com o cotovelo rente ao corpo.',{h:1}),
X('terra','Levantamento terra','costas','c','g',.9,'deadlift','Barra rente às pernas e coluna neutra. Empurre o chão com os pés e estenda o quadril junto com o tronco.',{bar:1}),
X('pulldown-reto','Pulldown braço reto (polia)','costas','i','g',.25,'straightarm','Braços quase retos. Leve a barra até as coxas usando as costas, não os cotovelos.'),
X('remada-inv','Remada invertida (barra baixa)','costas','c','b',0,'invrow','Corpo reto sob uma barra firme. Puxe o peito até a barra e desça controlando.'),
X('desenv-halt','Desenvolvimento (halteres)','ombros','c','h',.16,'ohpseat','Abdômen firme. Empurre os halteres acima da cabeça sem arquear a lombar.',{h:1}),
X('desenv-barra','Desenvolvimento militar (barra)','ombros','c','g',.4,'ohp','Glúteos e abdômen contraídos. Empurre a barra em linha reta, passando rente ao rosto.',{bar:1}),
X('lateral','Elevação lateral (halteres)','ombros','i','h',.06,'lat','Cotovelos levemente flexionados. Suba até a altura dos ombros e desça devagar, sem balançar.',{h:1}),
X('face-pull','Face pull (corda)','ombros','i','g',.2,'facepull','Puxe a corda em direção ao rosto abrindo os cotovelos. Ótimo para ombro posterior e postura.'),
X('encolhimento','Encolhimento (halteres)','ombros','i','h',.25,'shrug','Braços estendidos. Suba os ombros em direção às orelhas, segure 1 segundo e desça.',{h:1}),
X('elev-frontal','Elevação frontal (halteres)','ombros','i','h',.06,'front','Suba o halter à frente até a altura dos olhos, sem impulso do tronco.',{h:1}),
X('crucifixo-inv','Crucifixo inverso (halteres)','ombros','i','h',.05,'rfly','Tronco inclinado. Abra os braços para os lados trabalhando a parte de trás do ombro.',{h:1}),
X('rosca-barra','Rosca direta (barra)','biceps','i','g',.3,'curl','Cotovelos colados ao corpo. Suba a barra sem balançar o tronco e desça devagar.',{bar:0}),
X('rosca-halt','Rosca alternada (halteres)','biceps','i','h',.12,'curl2','Alterne os braços, girando a palma para cima durante a subida.',{h:1}),
X('martelo','Rosca martelo (halteres)','biceps','i','h',.13,'hammer','Pegada neutra, palmas voltadas uma para a outra. Cotovelos fixos ao lado do corpo.',{h:1}),
X('rosca-scott','Rosca Scott (barra W)','biceps','i','g',.22,'preacher','Braços apoiados no banco. Desça até quase estender, sem perder a tensão.'),
X('pulley','Tríceps pulley (barra)','triceps','i','g',.3,'tri','Cotovelos fixos ao lado do corpo. Estenda os braços para baixo e volte controlando.'),
X('testa','Tríceps testa (barra W)','triceps','i','g',.22,'skull','Cotovelos apontados para o teto. Desça a barra em direção à testa e estenda.'),
X('frances','Tríceps francês (halter)','triceps','i','h',.2,'frenchext','Segure o halter com as duas mãos atrás da cabeça. Estenda os braços para cima.',{h:1}),
X('mergulho','Mergulho no banco','triceps','i','b',0,'dip','Mãos no banco atrás do corpo. Desça flexionando os cotovelos para trás e suba.'),
X('agach-livre','Agachamento livre (barra)','quadriceps','c','g',.8,'squat','Pés na largura dos ombros, coluna neutra. Desça até as coxas ficarem paralelas ao chão e empurre o chão para subir.',{bar:1}),
X('agach-corpo','Agachamento (peso do corpo)','quadriceps','c','b',0,'bwsquat','Joelhos acompanham a ponta dos pés. Desça com o peso nos calcanhares e suba firme.'),
X('goblet','Agachamento goblet (halter)','quadriceps','c','h',.35,'goblet','Segure um halter junto ao peito. Desça mantendo o tronco ereto.',{h:0}),
X('leg-press','Leg press 45°','quadriceps','c','g',1.5,'legpress','Lombar apoiada no encosto. Desça até 90° nos joelhos e não trave os joelhos ao estender.'),
X('extensora','Cadeira extensora','quadriceps','i','g',.45,'legext','Estenda os joelhos até quase travar, segure 1 segundo e desça controlando.'),
X('afundo','Afundo (halteres)','quadriceps','c','h',.15,'lunge','Passo largo. Desça o joelho de trás em direção ao chão com o tronco ereto.',{h:1}),
X('bulgaro','Agachamento búlgaro (halteres)','quadriceps','c','h',.12,'bulgaro','Pé de trás apoiado em um banco. Desça com o tronco levemente inclinado à frente.',{h:1}),
X('stiff','Stiff (barra)','posterior','c','g',.6,'hinge','Joelhos levemente flexionados. Leve o quadril para trás deslizando a barra rente às pernas.',{bar:1}),
X('stiff-halt','Stiff (halteres)','posterior','c','h',.2,'hingedb','Quadril para trás, coluna neutra. Desça até sentir o posterior alongar e volte contraindo os glúteos.',{h:1}),
X('flexora','Mesa flexora','posterior','i','g',.35,'legcurl','Quadril colado ao banco. Leve os calcanhares em direção aos glúteos e desça devagar.'),
X('flexora-sent','Cadeira flexora','posterior','i','g',.35,'legcurls','Flexione os joelhos puxando o rolo para baixo, sem tirar as costas do encosto.'),
X('hip-thrust','Elevação pélvica (barra)','gluteos','c','g',.9,'hipthrust','Costas apoiadas no banco. Suba o quadril até o tronco ficar alinhado e contraia os glúteos no topo.',{bar:1}),
X('ponte','Ponte de glúteos','gluteos','i','b',0,'bridge','Deitado, pés no chão. Suba o quadril apertando os glúteos e segure 1 segundo.'),
X('pant-pe','Panturrilha em pé (máquina)','panturrilha','i','g',.8,'calf','Suba o máximo que conseguir, segure 1 segundo e desça alongando bem.'),
X('pant-halt','Panturrilha em pé (halteres)','panturrilha','i','h',.2,'calfdb','Em um degrau, suba na ponta dos pés e desça abaixo da linha do degrau.',{h:1}),
X('pant-corpo','Panturrilha em pé (peso do corpo)','panturrilha','i','b',0,'calfbw','Em um degrau, suba na ponta dos pés, segure e desça devagar.'),
X('crunch','Abdominal crunch','abdomen','i','b',0,'crunch','Lombar no chão. Suba só as escápulas contraindo o abdômen, sem puxar o pescoço.'),
X('prancha','Prancha','abdomen','i','b',0,'plank','Cotovelos sob os ombros, corpo reto. Contraia abdômen e glúteos e respire normalmente.',{iso:1}),
X('elev-pernas','Elevação de pernas (barra fixa)','abdomen','i','g',0,'legraise','Pendurado, suba as pernas à frente sem balançar, controlando a descida.'),
X('elev-chao','Elevação de pernas (deitado)','abdomen','i','b',0,'legraiseflat','Lombar colada ao chão. Suba as pernas juntas até 90° e desça sem encostar.'),
X('bicicleta','Abdominal bicicleta','abdomen','i','b',0,'bike','Leve o cotovelo ao joelho oposto alternando os lados, com ritmo controlado.'),
X('pike','Flexão pike (ombros)','ombros','c','b',0,'pike','Quadril alto, formando um V invertido. Desça a cabeça entre as mãos e empurre de volta.'),
X('chinup','Barra fixa supinada (chin-up)','biceps','c','g',0,'chinup','Palmas voltadas para você, mãos na largura dos ombros. Suba até o queixo passar da barra sentindo o bíceps.'),
X('stiff-uni','Stiff unilateral (peso do corpo)','posterior','c','b',0,'hingeuni','Apoie-se em uma perna e leve a outra para trás, inclinando o tronco com a coluna reta. Volte contraindo o glúteo.'),
X('coice-polia','Coice na polia (glúteo)','gluteos','i','g',.15,'kick','Apoie as mãos na torre, tronco firme. Leve a perna para trás sem arquear a lombar e aperte o glúteo.'),
X('step-up','Subida no banco (step-up)','gluteos','c','h',.15,'stepup','Pé inteiro apoiado no banco. Suba empurrando com a perna da frente, sem impulso da perna de trás.',{h:1}),
X('abdutora','Cadeira abdutora','gluteos','i','g',.4,'abduct','Costas apoiadas. Abra as pernas contra a resistência, segure 1 segundo e feche devagar.'),
X('pant-sent','Panturrilha sentado (halter nos joelhos)','panturrilha','i','h',.15,'calfsit','Sentado, apoie o halter sobre os joelhos. Suba os calcanhares ao máximo, segure e desça alongando.',{h:1}),
/* ---- adicionados em dez/2026: cardio e mais exercícios ---- */
X('esteira-caminhada','Esteira (caminhada)','cardio','c','g',0,'walk','Passos firmes, braços soltos acompanhando. Para gastar mais sem correr, aumente a inclinação aos poucos e evite segurar no apoio.',{cardio:1}),
X('esteira-corrida','Esteira (corrida)','cardio','c','g',0,'run','Comece devagar por 3 a 5 minutos. Passadas curtas, pisando embaixo do corpo, e tronco levemente à frente.',{cardio:1}),
X('bike','Bicicleta ergométrica','cardio','c','g',0,'cycle','Banco na altura do quadril: com o pedal embaixo, o joelho fica quase estendido. Mantenha um ritmo em que ainda dá para falar.',{cardio:1}),
X('eliptico','Elíptico (transport)','cardio','c','g',0,'ellip','Empurre e puxe as alças junto com as pernas. Pés inteiros nos pedais e tronco ereto.',{cardio:1}),
X('remo-ergo','Remo ergômetro','cardio','c','g',0,'rower','Empurre primeiro com as pernas, depois incline o tronco para trás e só no fim puxe com os braços. Volte na ordem inversa.',{cardio:1}),
X('escada','Escada (simulador)','cardio','c','g',0,'stair','Pise com o pé inteiro em cada degrau e use o apoio só para equilíbrio, sem pendurar o peso do corpo.',{cardio:1}),
X('bike-horizontal','Bicicleta horizontal','cardio','c','g',0,'recumbent','Costas apoiadas no encosto. Boa opção para quem sente a lombar ou os joelhos.',{cardio:1}),
X('caminhada','Caminhada ao ar livre','cardio','c','b',0,'walkout','Ritmo em que você consegue conversar, mas sente a respiração mais forte. Tênis confortável e postura ereta.',{cardio:1}),
X('corrida','Corrida ao ar livre','cardio','c','b',0,'runout','Se está começando, alterne 1 minuto correndo e 2 caminhando. Aumente o tempo correndo aos poucos.',{cardio:1}),
X('pular-corda','Pular corda','cardio','i','b',0,'jumprope','Saltos baixos na ponta dos pés, girando a corda com os punhos e cotovelos perto do corpo. Sem corda, faça o mesmo movimento simulando.',{iso:1}),
X('polichinelo','Polichinelo','cardio','i','b',0,'jacks','Abra pernas e braços ao mesmo tempo e volte. Aterrisse leve, com os joelhos levemente flexionados.',{iso:1}),
X('burpee','Burpee','cardio','c','b',0,'burpee','Agache, apoie as mãos, jogue as pernas para trás em prancha, volte e salte com os braços para cima.',{iso:1}),
X('escalador','Escalador (mountain climber)','cardio','c','b',0,'climber','Em prancha alta, traga os joelhos ao peito alternando rápido, sem subir o quadril.',{iso:1}),
X('skipping','Skipping (joelho alto)','cardio','i','b',0,'highknee','Corra no lugar levando os joelhos até a altura do quadril e movimentando os braços.',{iso:1}),
X('boxe-sombra','Boxe no ar (shadow boxing)','cardio','i','b',0,'box','Base com uma perna à frente, guarda alta. Solte socos alternados girando o tronco, sem travar os cotovelos.',{iso:1}),
X('supino-inc-barra','Supino inclinado (barra)','peito','c','g',.5,'incline','Banco a 30°. Desça a barra até a parte alta do peito e empurre sem tirar as escápulas do banco.',{bar:1}),
X('supino-dec','Supino declinado (barra)','peito','c','g',.6,'decline','Pernas presas no apoio. Desça a barra até a parte baixa do peito e empurre de volta.',{bar:1}),
X('supino-maq','Supino sentado (máquina)','peito','c','g',.45,'chestpress','Pegadas na linha do peito e costas apoiadas. Empurre à frente sem travar os cotovelos e volte devagar.'),
X('flexao-inc','Flexão inclinada (mãos no banco)','peito','c','b',0,'pushinc','Mais leve que a flexão no chão. Corpo reto e peito descendo até perto do banco.'),
X('flexao-joelhos','Flexão com joelhos apoiados','peito','c','b',0,'pushknee','Joelhos no chão e corpo reto dos joelhos à cabeça. Desça o peito entre as mãos.'),
X('pullover','Pullover (halter)','peito','i','h',.12,'pullover','Deitado, segure um halter com as duas mãos acima do peito. Leve-o para trás da cabeça com os cotovelos levemente flexionados e volte.',{h:0}),
X('puxada-supinada','Puxada supinada (polia)','costas','c','g',.5,'pulldown','Palmas voltadas para você. Puxe a barra até o peito alto levando os cotovelos rente ao corpo.'),
X('remada-cavalinho','Remada cavalinho (barra T)','costas','c','g',.45,'tbar','Tronco inclinado e coluna neutra. Puxe a pegada até o abdômen apertando as escápulas.',{bar:1}),
X('remada-halt','Remada curvada (halteres)','costas','c','h',.2,'rowdb','Tronco inclinado, um halter em cada mão. Puxe os halteres em direção ao quadril.',{h:1}),
X('hiperextensao','Hiperextensão lombar (banco romano)','costas','i','g',0,'hyper','Quadril apoiado no banco. Desça o tronco com a coluna reta e suba até alinhar com as pernas, sem passar disso.'),
X('superman','Superman (deitado)','costas','i','b',0,'superman','Deitado de barriga para baixo, levante braços e pernas juntos, segure 2 segundos e desça.'),
X('arnold','Desenvolvimento Arnold (halteres)','ombros','c','h',.14,'ohpseat','Comece com as palmas voltadas para você na altura do queixo e gire as mãos enquanto empurra para cima.',{h:1}),
X('desenv-maq','Desenvolvimento (máquina)','ombros','c','g',.35,'ohpseat','Costas apoiadas. Empurre as pegadas para cima sem arquear a lombar e desça até a altura das orelhas.'),
X('lateral-polia','Elevação lateral (polia)','ombros','i','g',.05,'latcab','Cabo passando à frente do corpo. Suba o braço para o lado até a altura do ombro e desça devagar.'),
X('remada-alta','Remada alta (barra)','ombros','c','g',.3,'uprow','Pegada na largura dos ombros. Puxe a barra até o peito alto com os cotovelos acima das mãos.',{bar:1}),
X('crucifixo-inv-maq','Crucifixo inverso (máquina)','ombros','i','g',.2,'revpec','Peito no apoio. Abra os braços para trás até a linha do corpo, apertando a parte de trás dos ombros.'),
X('rosca-concentrada','Rosca concentrada (halter)','biceps','i','h',.1,'conc','Sentado, cotovelo apoiado na parte interna da coxa. Suba o halter sem mover o cotovelo.',{h:1}),
X('rosca-polia','Rosca na polia (barra)','biceps','i','g',.25,'curlcab','Cotovelos colados ao corpo. Suba a barra até o peito e desça sem deixar o peso bater.'),
X('rosca-inversa','Rosca inversa (barra)','biceps','i','g',.2,'curl','Palmas voltadas para baixo. Suba a barra com os cotovelos fixos. Trabalha também o antebraço.'),
X('rosca-inclinada','Rosca inclinada (halteres)','biceps','i','h',.1,'inccurl','Encosto a 45°, braços soltos para baixo. Suba os halteres sem levar os cotovelos para a frente.',{h:1}),
X('triceps-corda','Tríceps corda (polia)','triceps','i','g',.25,'tri','Cotovelos fixos. Estenda os braços e abra a corda no final do movimento.'),
X('triceps-coice','Tríceps coice (halter)','triceps','i','h',.07,'kickback','Tronco inclinado, braço colado ao corpo. Estenda o cotovelo levando o halter para trás.',{h:1}),
X('paralelas','Mergulho nas paralelas','triceps','c','g',0,'pdip','Tronco ereto, desça até os cotovelos formarem 90° e empurre de volta. Inclinar o tronco puxa mais o peito.'),
X('supino-fechado','Supino fechado (barra)','triceps','c','g',.45,'bench','Mãos na largura dos ombros e cotovelos rentes ao corpo ao descer a barra.',{bar:1}),
X('testa-halt','Tríceps testa (halteres)','triceps','i','h',.1,'skull','Deitado, cotovelos apontados para o teto. Desça os halteres ao lado da cabeça e estenda.',{h:1}),
X('agach-sumo','Agachamento sumô (halter)','quadriceps','c','h',.35,'sumo','Pés bem afastados e pontas para fora. Desça com o halter entre as pernas e o tronco ereto.',{h:0}),
X('hack','Agachamento hack (máquina)','quadriceps','c','g',1,'hack','Costas e ombros no apoio. Desça até 90° nos joelhos e empurre a plataforma.'),
X('smith','Agachamento no Smith','quadriceps','c','g',.7,'squat','A barra corre em trilho: pés um pouco à frente do corpo. Desça até as coxas ficarem paralelas.',{bar:1}),
X('agach-frontal','Agachamento frontal (barra)','quadriceps','c','g',.6,'frontsq','Barra apoiada na frente dos ombros com os cotovelos altos. Desça com o tronco ereto.',{bar:1}),
X('afundo-reverso','Afundo reverso (halteres)','quadriceps','c','h',.15,'lunge','Dê um passo para trás e desça o joelho de trás em direção ao chão. Mais fácil para os joelhos.',{h:1}),
X('passada','Passada andando (halteres)','quadriceps','c','h',.15,'lunge','Dê passos largos à frente descendo o joelho de trás. Tronco ereto o tempo todo.',{h:1}),
X('agach-salto','Agachamento com salto','quadriceps','c','b',0,'jumpsquat','Agache e salte estendendo o corpo. Aterrisse leve, já descendo para o próximo agachamento.'),
X('agach-parede','Agachamento isométrico na parede','quadriceps','i','b',0,'wallsit','Costas na parede, joelhos a 90° acima dos tornozelos. Segure a posição respirando normalmente.',{iso:1}),
X('adutora','Cadeira adutora','quadriceps','i','g',.4,'adduct','Feche as pernas contra a resistência e volte devagar. Trabalha a parte interna da coxa.'),
X('good-morning','Bom dia (good morning, barra)','posterior','c','g',.3,'goodmorning','Barra nas costas, joelhos levemente flexionados. Leve o quadril para trás inclinando o tronco com a coluna reta.',{bar:1}),
X('flexora-pe','Flexora em pé (máquina)','posterior','i','g',.15,'standcurl','Uma perna por vez. Leve o calcanhar em direção ao glúteo sem mexer o quadril.'),
X('nordica','Flexão nórdica','posterior','i','b',0,'nordic','Ajoelhado com os pés presos. Desça o tronco reto à frente o mais devagar possível e use as mãos para amortecer.'),
X('terra-sumo','Levantamento terra sumô','posterior','c','g',.85,'deadlift','Pés afastados e mãos por dentro das pernas. Empurre o chão e estenda quadril e joelhos juntos.',{bar:1}),
X('ponte-uni','Ponte de glúteos unilateral','gluteos','i','b',0,'bridge1','Uma perna estendida no ar. Suba o quadril com a outra, apertando o glúteo no topo.'),
X('coice-quatro','Coice de quatro apoios','gluteos','i','b',0,'donkey','De quatro, joelho a 90°. Empurre o pé em direção ao teto sem arquear a lombar.'),
X('abducao-deitado','Abdução de quadril deitado','gluteos','i','b',0,'sidelift','Deitado de lado, perna de cima estendida. Suba a perna sem girar o quadril e desça devagar.'),
X('swing','Swing com kettlebell (ou halter)','gluteos','c','h',.25,'swing','O movimento vem do quadril: leve-o para trás e projete à frente para o peso subir até a altura do peito.',{h:0}),
X('gluteo-maq','Glúteo na máquina (coice)','gluteos','i','g',.2,'kick','Tronco firme. Leve a perna para trás até alinhar com o corpo e aperte o glúteo.'),
X('pant-leg','Panturrilha no leg press','panturrilha','i','g',1,'lpcalf','Só a ponta dos pés na plataforma e joelhos estendidos. Empurre com os dedos e volte alongando.'),
X('pant-uni','Panturrilha unilateral (peso do corpo)','panturrilha','i','b',0,'calfbw','Uma perna por vez em um degrau, apoiando a mão na parede. Suba ao máximo e desça devagar.'),
X('prancha-lateral','Prancha lateral','abdomen','i','b',0,'sideplank','Cotovelo embaixo do ombro e corpo reto. Não deixe o quadril cair. Troque de lado.',{iso:1}),
X('abd-infra','Abdominal infra (elevação de quadril)','abdomen','i','b',0,'revcrunch','Deitado, joelhos dobrados no alto. Tire o quadril do chão levando os joelhos ao peito.'),
X('russian-twist','Russian twist (rotação)','abdomen','i','b',0,'russian','Sentado, tronco inclinado para trás e pés no ar. Gire o tronco levando as mãos de um lado ao outro.'),
X('abd-polia','Abdominal na polia (ajoelhado)','abdomen','i','g',.3,'cablecrunch','Corda junto à cabeça. Enrole o tronco para baixo contraindo o abdômen, sem sentar sobre os calcanhares.'),
X('abd-roda','Abdominal com rodinha','abdomen','c','g',0,'rollout','Ajoelhado, role à frente com o abdômen firme e a lombar sem afundar. Volte puxando com o abdômen.'),
X('canivete','Abdominal canivete (V-up)','abdomen','i','b',0,'vup','Deitado, suba tronco e pernas ao mesmo tempo tentando tocar os pés.'),
X('dead-bug','Dead bug','abdomen','i','b',0,'deadbug','Deitado, braços para cima e joelhos a 90°. Estenda um braço e a perna oposta sem tirar a lombar do chão.'),
X('abd-remador','Abdominal remador','abdomen','i','b',0,'tuck','Sentado e inclinado para trás. Traga os joelhos ao peito e estenda as pernas de novo sem apoiar os pés.')
];
/* extras (js/ex-extra.js): entram nas buscas, trocas, variações e no treino automático (ac e adv com cuidado no pick) */
(window.MT_EX_EXTRA||[]).forEach(function(r){if(Array.isArray(r)&&r.length>7)EX.push(X(r[0],r[1],r[2],r[3],r[4],+r[5]||0,r[6],r[7],Object.assign({},r[8]||{},{x:1})))});
var EXBY={};EX.forEach(function(e){if(!EXBY[e.id])EXBY[e.id]=e});
var VAR={
'supino-barra':['supino-halt','flexao','voador','supino-inc-halt'],
'supino-inc-halt':['supino-halt','flexao','crossover','supino-barra'],
'supino-halt':['supino-inc-halt','flexao','voador','crossover'],
'flexao':['supino-halt','crucifixo','voador','crossover'],
'crucifixo':['voador','crossover','flexao','supino-halt'],
'voador':['crucifixo','crossover','flexao','supino-halt'],
'crossover':['voador','crucifixo','flexao','supino-halt'],
'puxada':['barra-fixa','pulldown-reto','remada-inv','remada-uni'],
'barra-fixa':['puxada','remada-inv','chinup','pulldown-reto'],
'remada-curvada':['remada-uni','remada-sentada','remada-inv','terra'],
'remada-sentada':['remada-curvada','remada-uni','remada-inv','puxada'],
'remada-uni':['remada-sentada','remada-curvada','remada-inv','puxada'],
'terra':['remada-curvada','remada-uni','stiff','pulldown-reto'],
'pulldown-reto':['puxada','remada-sentada','remada-inv','remada-uni'],
'remada-inv':['remada-uni','remada-sentada','puxada','barra-fixa'],
'desenv-halt':['desenv-barra','pike','elev-frontal','lateral'],
'desenv-barra':['desenv-halt','pike','elev-frontal','lateral'],
'lateral':['elev-frontal','face-pull','crucifixo-inv','desenv-halt'],
'face-pull':['crucifixo-inv','lateral','encolhimento','remada-inv'],
'encolhimento':['lateral','face-pull','desenv-halt','elev-frontal'],
'elev-frontal':['lateral','desenv-halt','pike','face-pull'],
'crucifixo-inv':['face-pull','lateral','remada-inv','elev-frontal'],
'rosca-barra':['rosca-halt','martelo','rosca-scott','chinup'],
'rosca-halt':['martelo','rosca-barra','rosca-scott','chinup'],
'martelo':['rosca-halt','rosca-barra','chinup','rosca-scott'],
'rosca-scott':['rosca-barra','rosca-halt','martelo','chinup'],
'chinup':['rosca-halt','martelo','rosca-barra','remada-inv'],
'pulley':['frances','testa','mergulho','flexao'],
'testa':['frances','pulley','mergulho','flexao'],
'frances':['testa','pulley','mergulho','flexao'],
'mergulho':['pulley','frances','testa','flexao'],
'agach-livre':['goblet','leg-press','agach-corpo','bulgaro'],
'agach-corpo':['goblet','afundo','bulgaro','step-up'],
'goblet':['agach-corpo','leg-press','afundo','bulgaro'],
'leg-press':['agach-livre','goblet','extensora','afundo'],
'extensora':['leg-press','afundo','bulgaro','agach-corpo'],
'afundo':['bulgaro','goblet','agach-corpo','step-up'],
'bulgaro':['afundo','goblet','agach-corpo','step-up'],
'stiff':['stiff-halt','stiff-uni','flexora','hip-thrust'],
'stiff-halt':['stiff','stiff-uni','flexora-sent','ponte'],
'flexora':['flexora-sent','stiff-halt','stiff-uni','ponte'],
'flexora-sent':['flexora','stiff-halt','stiff-uni','ponte'],
'stiff-uni':['stiff-halt','stiff','flexora','ponte'],
'hip-thrust':['ponte','coice-polia','step-up','abdutora'],
'ponte':['hip-thrust','step-up','coice-polia','stiff-uni'],
'coice-polia':['hip-thrust','ponte','step-up','abdutora'],
'step-up':['hip-thrust','ponte','coice-polia','afundo'],
'abdutora':['coice-polia','ponte','hip-thrust','step-up'],
'pant-pe':['pant-sent','pant-halt','pant-corpo'],
'pant-halt':['pant-pe','pant-corpo','pant-sent'],
'pant-corpo':['pant-halt','pant-sent','pant-pe'],
'pant-sent':['pant-pe','pant-halt','pant-corpo'],
'crunch':['bicicleta','elev-chao','prancha','elev-pernas'],
'prancha':['crunch','elev-chao','bicicleta','elev-pernas'],
'elev-pernas':['elev-chao','crunch','bicicleta','prancha'],
'elev-chao':['elev-pernas','crunch','bicicleta','prancha'],
'bicicleta':['crunch','elev-chao','prancha','elev-pernas'],
'esteira-caminhada':['eliptico','bike','escada','caminhada','esteira-corrida'],
'esteira-corrida':['esteira-caminhada','eliptico','bike','corrida','remo-ergo'],
'bike':['bike-horizontal','eliptico','esteira-caminhada','remo-ergo','escada'],
'eliptico':['bike','esteira-caminhada','escada','remo-ergo','bike-horizontal'],
'remo-ergo':['bike','eliptico','esteira-corrida','escada','burpee'],
'escada':['esteira-caminhada','eliptico','bike','step-up','remo-ergo'],
'bike-horizontal':['bike','eliptico','esteira-caminhada','caminhada'],
'caminhada':['corrida','esteira-caminhada','polichinelo','skipping'],
'corrida':['caminhada','esteira-corrida','skipping','pular-corda'],
'pular-corda':['polichinelo','skipping','escalador','burpee','boxe-sombra'],
'polichinelo':['pular-corda','skipping','boxe-sombra','escalador'],
'burpee':['escalador','agach-salto','polichinelo','pular-corda'],
'escalador':['burpee','skipping','polichinelo','prancha'],
'skipping':['polichinelo','pular-corda','escalador','corrida'],
'boxe-sombra':['polichinelo','skipping','pular-corda','escalador'],
'supino-inc-barra':['supino-inc-halt','supino-barra','supino-maq','flexao-inc'],
'supino-dec':['supino-barra','supino-halt','paralelas','crossover'],
'supino-maq':['supino-barra','supino-halt','voador','flexao'],
'flexao-inc':['flexao-joelhos','flexao','supino-maq','supino-halt'],
'flexao-joelhos':['flexao-inc','flexao','supino-halt','supino-maq'],
'pullover':['crucifixo','pulldown-reto','voador','crossover'],
'puxada-supinada':['puxada','chinup','barra-fixa','remada-sentada'],
'remada-cavalinho':['remada-curvada','remada-halt','remada-sentada','remada-uni'],
'remada-halt':['remada-curvada','remada-uni','remada-cavalinho','remada-inv'],
'hiperextensao':['superman','stiff','good-morning','terra'],
'superman':['hiperextensao','prancha','dead-bug','ponte'],
'arnold':['desenv-halt','desenv-maq','desenv-barra','pike'],
'desenv-maq':['desenv-halt','arnold','desenv-barra','pike'],
'lateral-polia':['lateral','remada-alta','elev-frontal','face-pull'],
'remada-alta':['lateral','encolhimento','lateral-polia','face-pull'],
'crucifixo-inv-maq':['crucifixo-inv','face-pull','lateral','remada-inv'],
'rosca-concentrada':['rosca-halt','rosca-scott','martelo','rosca-inclinada'],
'rosca-polia':['rosca-barra','rosca-halt','rosca-scott','martelo'],
'rosca-inversa':['martelo','rosca-barra','rosca-polia','rosca-halt'],
'rosca-inclinada':['rosca-halt','rosca-concentrada','martelo','rosca-barra'],
'triceps-corda':['pulley','frances','testa','triceps-coice'],
'triceps-coice':['frances','testa-halt','triceps-corda','mergulho'],
'paralelas':['mergulho','supino-fechado','pulley','flexao'],
'supino-fechado':['paralelas','testa','pulley','flexao'],
'testa-halt':['testa','frances','triceps-coice','pulley'],
'agach-sumo':['goblet','agach-livre','leg-press','adutora'],
'hack':['leg-press','agach-livre','smith','goblet'],
'smith':['agach-livre','hack','leg-press','goblet'],
'agach-frontal':['agach-livre','goblet','hack','smith'],
'afundo-reverso':['afundo','passada','bulgaro','step-up'],
'passada':['afundo','afundo-reverso','bulgaro','step-up'],
'agach-salto':['agach-corpo','burpee','afundo','step-up'],
'agach-parede':['agach-corpo','goblet','extensora','prancha'],
'adutora':['agach-sumo','abdutora','goblet','leg-press'],
'good-morning':['stiff','stiff-halt','hiperextensao','terra'],
'flexora-pe':['flexora','flexora-sent','stiff-halt','nordica'],
'nordica':['flexora','flexora-sent','stiff-uni','ponte'],
'terra-sumo':['terra','stiff','agach-sumo','hip-thrust'],
'ponte-uni':['ponte','hip-thrust','coice-quatro','step-up'],
'coice-quatro':['coice-polia','gluteo-maq','ponte','abducao-deitado'],
'abducao-deitado':['abdutora','coice-quatro','ponte','ponte-uni'],
'swing':['hip-thrust','stiff-halt','ponte','agach-salto'],
'gluteo-maq':['coice-polia','coice-quatro','hip-thrust','ponte'],
'pant-leg':['pant-pe','pant-halt','pant-sent','pant-uni'],
'pant-uni':['pant-corpo','pant-halt','pant-pe','pant-leg'],
'prancha-lateral':['prancha','russian-twist','dead-bug','bicicleta'],
'abd-infra':['elev-chao','elev-pernas','abd-remador','canivete'],
'russian-twist':['bicicleta','prancha-lateral','crunch','abd-remador'],
'abd-polia':['crunch','abd-infra','canivete','abd-roda'],
'abd-roda':['prancha','escalador','dead-bug','abd-polia'],
'canivete':['crunch','abd-remador','abd-infra','elev-chao'],
'dead-bug':['prancha','elev-chao','superman','abd-infra'],
'abd-remador':['canivete','abd-infra','crunch','bicicleta']
};
function varsOf(id,n){
  var out=[],seen={};seen[id]=1;
  (VAR[id]||[]).forEach(function(k){if(EXBY[k]&&!seen[k]){seen[k]=1;out.push(EXBY[k])}});
  EX.forEach(function(e){if(!seen[e.id]&&VAR[e.id]&&VAR[e.id].indexOf(id)>-1){seen[e.id]=1;out.push(e)}});
  var b=EXBY[id];n=n||6;
  if(b&&out.length<n){
    var sc=function(e){return (e.a===b.a?0:4)+(e.t===b.t?0:2)+(e.x?1:0)};
    EX.filter(function(e){return !seen[e.id]&&e.g===b.g&&!e.cardio===!b.cardio}).map(function(e,i){return {e:e,s:sc(e)*1000+i}}).sort(function(p,q){return p.s-q.s}).slice(0,n-out.length).forEach(function(o){out.push(o.e)});
  }
  return out.slice(0,n);
}
function varsFor(it,items){var ids={};items.forEach(function(x){ids[x.ex]=1});return varsOf(it.ex,10).filter(function(e){return !ids[e.id]}).slice(0,6)}
function exNorm(t){t=String(t||'').toLowerCase();return t.normalize?t.normalize('NFD').replace(/[\u0300-\u036f]/g,''):t}
function exResHTML(m,d){
  var mode=({gym:'g',home:'h',body:'b'})[S.profile&&S.profile.local||'gym'],q=exNorm(m.q).trim(),list;
  var ok=function(e){return RANK[e.r]<=RANK[mode]};
  var cur=m.t==='swap'?rx(d.items[m.i]):null;
  if(m.t==='swap')list=EX.filter(function(e){return e.g===cur.g&&e.id!==cur.id&&ok(e)});
  else list=EX.filter(function(e){return (q.length>1||e.g===(m.g||'peito'))&&ok(e)});
  if(q){var ws=q.split(/\s+/);list=list.filter(function(e){var nn=exNorm(e.n);return ws.every(function(w){return nn.indexOf(w)>-1})})}
  list=list.filter(function(e){return !e.x}).concat(list.filter(function(e){return e.x}));
  var more=list.length>60;list=list.slice(0,60);
  var act=m.t==='swap'?'swapto':'addto';
  if(!list.length)return '<p class="mut">'+(q?'Nada com esse nome. Tente outra palavra.':'Sem alternativas no catálogo para este grupo. Peça ao Claude um exercício diferente.')+'</p>';
  return list.map(function(e){return '<button class="card ex" data-a="'+act+'"'+(m.t==='swap'?' data-v="'+m.i+'"':'')+' data-id="'+e.id+'"><span class="thumb">'+figSVG(e.a)+'</span><span class="grow nm">'+esc(e.n)+(q.length>1&&m.t==='add'?'<br><span class="tag">'+esc(GL[e.g]||'')+'</span>':'')+'</span></button>'}).join('')+(more?'<p class="mut sm">Mostrando 60. Escreva mais do nome para achar outros.</p>':'');
}
function eqLabel(e){return e.r==='b'?'Sem equipamento':(e.r==='h'?'Halteres':'Máquina / barra')}

/* ---------- Figuras animadas (ordem: cabeça, ombro, cotovelo, mão, quadril, joelho, pé, [joelho2, pé2], [cotovelo2, mão2]) ---------- */
var ST=[100,30,100,46,100,68,102,88,100,80,100,114,100,148];
var STL=[100,114,100,148];
var HANG_A=[98,36,100,50,103,28,104,8,100,86,101,118,100,148];
var BENCH_LEGS=[106,116,136,104,142,150];
var HING_A=[131,57,118,64,120,86,121,108,84,84,92,116,98,148];
var POSES={
squat:{wt:1,wr:8,A:[100,30,100,46,90,56,103,45,100,80,100,114,100,148],B:[110,57,106,72,98,86,109,71,88,104,124,116,100,148]},
bwsquat:{A:[100,30,100,46,120,46,140,46,100,80,100,114,100,148],B:[110,57,106,72,126,72,146,72,88,104,124,116,100,148]},
goblet:{wt:1,wr:6,A:[100,30,100,46,104,64,112,52,100,80,100,114,100,148],B:[110,57,106,72,114,88,120,76,88,104,124,116,100,148]},
hinge:{wt:1,wr:8,A:[100,30,100,46,102,68,104,90,100,80,100,114,100,148],B:HING_A},
hingedb:{wt:1,wr:5,A:[100,30,100,46,102,68,104,90,100,80,100,114,100,148,100,114,100,148,98,68,96,90],B:[131,57,118,64,120,86,121,110,84,84,94,116,98,148,94,116,98,148,116,86,117,110]},
deadlift:{wt:1,wr:9,A:[130,70,116,84,118,106,118,128,86,110,112,122,100,148],B:[100,30,100,46,102,68,104,90,100,80,100,114,100,148]},
bench:{wt:1,wr:8,A:[40,114,58,116,60,94,60,74].concat(BENCH_LEGS),B:[40,114,58,116,72,120,60,102].concat(BENCH_LEGS)},
benchdb:{wt:1,wr:5,A:[40,114,58,116,58,94,58,74].concat(BENCH_LEGS),B:[40,114,58,116,80,114,68,104].concat(BENCH_LEGS)},
incline:{wt:1,wr:5,A:[46,98,60,104,66,84,72,64,104,122,134,110,142,150],B:[46,98,60,104,78,106,66,92,104,122,134,110,142,150]},
fly:{wt:1,wr:5,A:[40,114,58,116,61,96,61,76].concat(BENCH_LEGS),B:[40,114,58,116,72,106,86,112].concat(BENCH_LEGS)},
pec:{A:[88,60,88,76,70,80,76,58,90,112,120,108,122,148],B:[88,60,88,76,108,80,116,60,90,112,120,108,122,148]},
cross:{A:[100,30,100,46,84,52,70,44,100,80,100,114,100,148],B:[100,30,100,46,112,64,126,80,100,80,100,114,100,148]},
pushup:{A:[50,102,64,104,64,126,64,146,112,124,138,136,162,146],B:[52,134,66,132,82,138,64,146,112,138,138,142,162,146]},
ohp:{wt:1,wr:8,A:[100,30,100,46,106,64,108,44,100,80,100,114,100,148],B:[100,30,100,46,108,28,104,8,100,80,100,114,100,148]},
ohpseat:{wt:1,wr:5,A:[94,56,94,72,104,84,104,64,96,112,124,110,126,148],B:[94,56,94,72,100,50,100,30,96,112,124,110,126,148]},
lat:{wt:1,wr:5,A:ST,B:[100,30,100,46,120,48,140,48,100,80,100,114,100,148]},
front:{wt:1,wr:5,A:ST,B:[100,30,100,46,116,40,134,26,100,80,100,114,100,148]},
rfly:{wt:1,wr:5,A:HING_A,B:[131,57,118,64,130,78,150,86,84,84,92,116,98,148]},
shrug:{wt:1,wr:5,A:ST,B:[100,24,100,40,100,62,102,82,100,80,100,114,100,148]},
row:{wt:1,wr:8,A:HING_A,B:[131,57,118,64,104,80,124,90,84,84,92,116,98,148]},
row1:{wt:1,wr:6,A:[147,74,134,78,134,100,134,120,96,88,94,118,96,148,94,118,96,148,138,92,138,102],B:[147,74,134,78,118,88,132,100,96,88,94,118,96,148,94,118,96,148,138,92,138,102]},
invrow:{A:[46,108,60,114,61,98,62,82,104,126,128,136,152,146],B:[48,98,62,102,78,92,62,82,104,122,128,134,152,146]},
srow:{A:[86,68,86,84,108,88,130,92,80,120,112,116,118,148],B:[86,68,86,84,76,100,100,98,80,120,112,116,118,148]},
facepull:{A:[100,30,100,46,122,46,143,44,100,80,100,114,100,148],B:[100,30,100,46,116,38,102,28,100,80,100,114,100,148]},
pulldown:{A:[98,68,98,84,108,64,116,44,96,118,126,114,128,148],B:[98,68,98,84,90,102,108,88,96,118,126,114,128,148]},
straightarm:{A:[104,30,102,46,112,30,122,14,100,80,100,114,100,148],B:[104,30,102,46,108,66,110,86,100,80,100,114,100,148]},
pullup:{A:HANG_A,B:[98,16,100,30,114,22,104,8,100,66,102,98,100,128]},
curl:{wt:1,wr:8,A:ST,B:[100,30,100,46,102,68,116,56,100,80,100,114,100,148]},
curl2:{wt:1,wr:5,A:[100,30,100,46,102,68,104,88,100,80,100,114,100,148,100,114,100,148,104,66,118,54],B:[100,30,100,46,102,68,116,56,100,80,100,114,100,148,100,114,100,148,98,68,96,88]},
hammer:{wt:1,wr:5,A:[100,56,100,72,102,94,104,114,98,108,128,106,130,148],B:[100,56,100,72,102,94,118,80,98,108,128,106,130,148]},
preacher:{wt:1,wr:7,A:[106,60,100,76,122,92,134,112,92,112,124,108,126,148],B:[106,60,100,76,122,92,110,78,92,112,124,108,126,148]},
tri:{A:[100,30,100,46,104,66,118,56,100,80,100,114,100,148],B:[100,30,100,46,104,66,106,86,100,80,100,114,100,148]},
skull:{wt:1,wr:6,A:[40,114,58,116,62,92,62,72].concat(BENCH_LEGS),B:[40,114,58,116,62,92,46,100].concat(BENCH_LEGS)},
frenchext:{wt:1,wr:6,A:[100,30,100,46,102,26,102,6,100,80,100,114,100,148],B:[100,30,100,46,104,26,92,42,100,80,100,114,100,148]},
dip:{A:[88,52,90,68,86,88,84,108,106,102,134,122,160,146],B:[90,72,92,90,78,100,84,108,108,118,136,126,160,146]},
lunge:{wt:1,wr:5,A:ST.concat(STL),B:[100,52,100,68,100,90,100,110,100,102,128,106,128,148,78,134,60,148]},
bulgaro:{wt:1,wr:5,A:[100,30,100,46,100,68,102,88,100,80,106,116,110,148,86,102,66,120],B:[102,50,102,66,102,88,102,108,100,100,128,108,122,148,82,116,66,120]},
legpress:{A:[44,126,60,122,72,114,86,116,92,128,112,100,140,88],B:[44,126,60,122,72,114,86,116,92,128,122,104,152,84]},
legext:{A:[86,50,86,66,94,82,106,92,90,100,124,100,126,134],B:[86,50,86,66,94,82,106,92,90,100,124,100,158,94]},
legcurl:{A:[30,114,46,118,36,130,52,134,84,120,122,120,158,122],B:[30,114,46,118,36,130,52,134,84,120,122,120,124,86]},
legcurls:{A:[86,50,86,66,94,82,106,92,90,100,124,100,158,96],B:[86,50,86,66,94,82,106,92,90,100,124,100,116,134]},
hipthrust:{wt:1,wr:7,A:[44,112,56,116,74,124,92,128,92,130,122,114,128,148],B:[44,112,56,116,76,114,96,106,96,108,124,110,126,148]},
bridge:{A:[34,142,48,140,66,142,82,144,84,140,114,112,122,148],B:[34,142,52,140,68,142,84,144,86,114,116,112,122,148]},
calf:{A:[100,30,100,46,92,58,104,42,100,80,100,114,100,148],B:[100,20,100,36,92,48,104,32,100,70,100,104,100,138]},
calfdb:{wt:1,wr:5,A:ST,B:[100,20,100,36,100,58,102,78,100,70,100,104,100,138]},
calfbw:{A:[100,30,100,46,118,50,134,42,100,80,100,114,100,148],B:[100,20,100,36,118,40,134,32,100,70,100,104,100,138]},
crunch:{A:[40,134,56,138,46,124,38,128,104,140,134,112,144,146],B:[60,114,74,122,70,106,62,110,104,140,134,112,144,146]},
legraiseflat:{A:[40,134,56,138,70,142,86,144,104,140,134,140,164,140],B:[40,134,56,138,70,142,86,144,104,140,106,108,108,76]},
bike:{A:[58,114,66,122,56,108,48,112,104,140,134,140,164,140,130,112,146,126],B:[58,114,66,122,56,108,48,112,104,140,130,112,146,126,134,140,164,140]},
plank:{A:[42,116,58,124,58,142,74,146,100,128,130,138,160,146],B:[42,114,58,122,58,142,74,146,100,122,130,134,160,146]},
legraise:{A:HANG_A,B:[98,36,100,50,103,28,104,8,100,86,130,88,160,92]},
pike:{A:[56,112,66,106,62,127,58,148,96,88,120,118,140,148],B:[62,138,68,124,84,136,58,148,92,96,118,118,140,148]},
chinup:{A:[98,36,100,50,96,28,104,8,100,86,106,116,92,140],B:[100,16,100,32,88,24,104,8,100,66,106,96,92,120]},
hingeuni:{A:[100,30,100,46,100,68,102,88,100,80,100,114,100,148,100,114,100,148],B:[131,57,118,64,122,86,124,108,84,84,90,116,96,148,62,86,38,90]},
kick:{A:[110,32,108,48,126,56,146,52,98,82,100,114,100,148,104,112,92,140],B:[118,36,112,50,130,56,146,52,96,82,100,114,100,148,68,100,40,114]},
stepup:{wt:1,wr:5,A:[100,30,100,46,100,68,102,88,100,80,122,102,118,130,96,114,92,148],B:[112,12,110,28,110,50,112,70,110,62,116,96,118,130,130,84,124,108]},
abduct:{A:[86,52,86,68,96,84,108,92,90,102,122,98,124,134,124,102,126,138],B:[86,52,86,68,96,84,108,92,90,102,118,84,130,116,122,112,122,148]},
calfsit:{wt:1,wr:6,A:[88,48,88,66,104,86,122,98,88,106,122,106,122,144],B:[88,48,88,66,104,86,122,98,88,106,122,106,126,136]},
walk:{A:[103,25,102,40,93,61,88,80,100,74,112,106,116,140,87,106,66,133,111,61,124,76],B:[103,25,102,40,111,61,124,76,100,74,87,106,66,133,112,106,116,140,93,61,88,80]},
walkout:{A:[103,33,102,48,93,69,88,88,100,82,112,114,116,148,87,114,66,141,111,69,124,84],B:[103,33,102,48,111,69,124,84,100,82,87,114,66,141,112,114,116,148,93,69,88,88]},
run:{A:[110,37,107,53,92,69,108,81,100,86,127,107,120,140,82,115,48,119,118,72,133,58],B:[110,33,107,49,118,68,133,54,100,82,82,111,48,115,127,103,120,136,92,65,108,77]},
runout:{A:[110,45,107,61,92,77,108,89,100,94,127,115,120,148,82,123,48,127,118,80,133,66],B:[110,40,107,56,118,75,133,61,100,89,82,118,48,122,127,110,120,143,92,72,108,84]},
cycle:{A:[109,54,102,68,114,86,130,74,86,98,120,102,121,136,119,90,103,120],B:[109,54,102,68,114,86,130,74,86,98,119,90,103,120,120,102,121,136]},
ellip:{A:[105,32,104,48,90,65,108,74,100,82,126,104,122,138,114,113,86,132,109,70,128,64],B:[105,32,104,48,109,70,128,64,100,82,114,113,86,132,126,104,122,138,90,65,108,74]},
rower:{A:[117,90,110,104,115,125,134,118,94,134,116,108,132,138],B:[37,90,44,104,54,123,72,114,60,134,94,135,128,138]},
stair:{A:[105,28,103,44,110,65,118,84,98,78,130,90,120,122,100,112,100,146],B:[107,22,105,38,111,60,117,79,100,72,101,106,100,140,129,89,120,122]},
recumbent:{A:[51,78,57,92,64,113,82,122,70,124,104,124,138,126,91,97,122,110],B:[51,78,57,92,64,113,82,122,70,124,91,97,122,110,104,124,138,126]},
jumprope:{A:[100,30,100,46,90,66,82,84,100,80,102,114,104,148,98,114,96,148,110,66,118,84],B:[100,22,100,38,90,58,82,76,100,72,102,106,104,140,98,106,96,140,110,58,118,76]},
jacks:{A:[100,30,100,46,98,68,97,88,100,80,102,114,103,148,98,114,97,148,102,68,103,88],B:[100,34,100,50,86,33,79,14,100,84,112,116,122,148,88,116,78,148,114,33,121,14]},
burpee:{A:[150,30,150,46,142,25,137,6,150,80,149,114,148,148],B:[56,100,70,106,66,125,66,146,101,119,133,133,164,146]},
climber:{A:[56,100,70,106,66,125,66,146,101,119,130,138,96,140,133,133,164,146],B:[56,100,70,106,66,125,66,146,101,119,133,133,164,146,130,138,96,140]},
highknee:{A:[102,30,101,46,90,65,106,78,100,80,134,81,134,115,99,114,95,148,112,65,125,50],B:[102,30,101,46,112,65,125,50,100,80,99,114,95,148,134,81,134,115,90,65,106,78]},
box:{A:[105,32,104,48,126,48,146,48,100,81,109,114,112,148,88,113,82,147,115,67,121,48],B:[105,32,104,48,115,67,121,48,100,81,109,114,112,148,88,113,82,147,126,48,146,48]},
swing:{wt:1,wr:7,A:[132,61,118,68,111,89,103,107,88,84,104,114,104,148],B:[100,30,100,46,122,45,142,45,100,80,101,114,100,148]},
goodmorning:{wt:1,wr:8,A:[100,30,100,46,78,44,98,42,100,80,101,114,100,148],B:[133,72,117,76,132,59,112,56,84,84,100,114,98,148]},
standcurl:{A:[107,30,105,46,110,68,124,82,100,80,101,114,100,148,101,114,100,148],B:[107,30,105,46,110,68,124,82,100,80,101,114,100,148,99,114,69,97]},
nordic:{A:[70,62,70,78,91,83,76,96,70,112,70,146,40,146],B:[139,98,126,107,108,120,126,128,98,126,70,146,40,146]},
bridge1:{A:[34,142,48,140,66,142,82,144,84,140,114,112,122,148,113,123,142,106],B:[34,142,48,140,66,142,82,144,86,114,116,112,122,148,120,110,153,104]},
donkey:{A:[54,104,70,106,70,126,70,146,104,106,104,140,138,144,106,140,140,142],B:[54,104,70,106,70,126,70,146,104,106,104,140,138,144,138,104,138,70]},
sidelift:{A:[30,134,46,138,34,146,26,130,80,140,114,141,148,142,114,137,148,137],B:[30,134,46,138,34,146,26,130,80,140,114,141,148,142,111,124,142,108]},
jumpsquat:{A:[110,57,106,72,126,72,146,72,88,104,124,116,100,148],B:[100,28,100,44,92,65,88,84,100,78,118,107,100,136]},
sumo:{wt:1,wr:7,A:[100,34,100,50,100,72,100,92,100,84,86,115,73,146,114,115,127,146,100,72,100,92],B:[100,60,100,76,100,98,100,118,100,110,66,114,72,148,134,114,128,148,100,98,100,118]},
hack:{A:[79,40,83,56,105,56,86,60,94,88,123,106,126,140],B:[89,66,93,82,115,82,96,86,104,114,137,108,126,140]},
wallsit:{A:[82,62,82,78,94,94,108,106,82,112,116,112,116,146],B:[82,61,82,77,94,93,108,106,82,112,116,112,116,146]},
frontsq:{wt:1,wr:8,A:[100,30,100,46,109,26,110,46,100,80,101,114,100,148],B:[100,59,97,75,111,92,108,72,90,108,121,121,100,148]},
adduct:{A:[86,52,86,68,96,84,108,92,90,102,118,84,130,116,122,112,122,148],B:[86,52,86,68,96,84,108,92,90,102,122,98,124,134,124,102,126,138]},
lpcalf:{A:[44,126,60,122,72,114,86,116,92,128,119,108,145,89],B:[44,126,60,122,72,114,86,116,92,128,120,107,152,84]},
decline:{wt:1,wr:8,A:[40,130,56,126,58,104,58,84,100,114,124,98,138,112],B:[40,130,56,126,74,130,62,110,100,114,124,98,138,112]},
chestpress:{A:[88,60,88,76,74,88,98,82,90,112,120,108,122,148],B:[88,60,88,76,110,78,130,78,90,112,120,108,122,148]},
pushinc:{A:[57,82,71,90,81,110,72,128,99,109,128,127,156,146],B:[46,103,61,108,83,111,72,128,93,121,124,133,156,146]},
pushknee:{A:[54,97,66,106,72,127,66,146,94,126,122,146,152,130],B:[42,121,57,126,79,130,66,146,90,136,122,146,152,130]},
pullover:{wt:1,wr:6,A:[40,114,58,116,60,96,62,76,106,116,136,104,142,150],B:[40,114,58,116,38,108,20,100,106,116,136,104,142,150]},
hyper:{A:[138,135,127,123,123,101,112,118,104,98,80,122,56,146],B:[139,63,128,74,144,89,124,89,104,98,80,122,56,146]},
superman:{A:[36,137,52,140,32,140,12,140,86,142,120,143,154,144],B:[38,128,54,136,34,128,15,120,86,142,119,137,151,128]},
rowdb:{wt:1,wr:5,A:[131,57,118,64,120,86,121,108,84,84,92,116,98,148],B:[131,57,118,64,104,80,124,90,84,84,92,116,98,148]},
latcab:{A:[100,30,100,46,100,68,102,88,100,80,100,114,100,148],B:[100,30,100,46,120,48,140,48,100,80,100,114,100,148]},
uprow:{wt:1,wr:8,A:[100,30,100,46,102,68,104,88,100,80,101,114,100,148],B:[100,30,100,46,121,38,106,52,100,80,101,114,100,148]},
revpec:{A:[88,60,88,76,108,76,128,74,90,112,120,108,122,148],B:[88,60,88,76,68,77,48,76,90,112,120,108,122,148]},
conc:{wt:1,wr:5,A:[118,74,108,86,114,106,118,126,86,112,120,112,124,148],B:[118,74,108,86,114,106,104,90,86,112,120,112,124,148]},
curlcab:{A:[100,30,100,46,100,68,102,88,100,80,100,114,100,148],B:[100,30,100,46,102,68,116,56,100,80,100,114,100,148]},
inccurl:{wt:1,wr:5,A:[46,98,60,104,62,126,64,146,104,122,134,110,142,150],B:[46,98,60,104,62,126,78,114,104,122,134,110,142,150]},
kickback:{wt:1,wr:5,A:[147,74,134,78,113,80,114,100,96,88,94,118,96,148,94,118,96,148,138,92,138,102],B:[147,74,134,78,113,80,93,82,96,88,94,118,96,148,94,118,96,148,138,92,138,102]},
pdip:{A:[100,40,99,56,101,78,104,98,98,90,91,123,60,137],B:[101,56,100,72,86,89,104,98,98,106,91,139,60,153]},
sideplank:{A:[49,118,65,122,66,146,86,146,98,130,131,138,164,146,131,138,164,146,66,104,66,84],B:[51,114,66,118,66,146,86,146,99,127,131,137,164,146,131,137,164,146,66,100,66,80]},
revcrunch:{A:[46,139,62,140,84,142,104,145,96,142,96,108,130,108],B:[49,125,65,128,85,136,103,145,98,134,79,106,107,87]},
russian:{wt:1,wr:6,A:[67,98,76,110,89,128,100,145,96,138,123,117,152,134],B:[67,98,76,110,94,98,112,108,96,138,123,117,152,134]},
cablecrunch:{A:[110,63,107,79,129,78,112,68,100,112,100,146,66,146],B:[140,91,126,98,115,79,132,90,96,114,100,146,66,146]},
rollout:{wt:1,wr:6,A:[92,80,104,90,101,112,99,132,130,112,130,146,162,146],B:[50,122,65,126,44,120,40,140,98,135,130,146,162,146]},
vup:{A:[40,138,56,140,36,140,14,140,90,142,124,143,158,144],B:[63,107,73,119,95,115,110,102,96,144,120,120,145,97]},
deadbug:{A:[46,139,62,140,62,118,62,98,96,142,96,108,130,108,98,108,132,108,64,118,64,98],B:[46,139,62,140,42,134,22,128,96,142,126,134,160,130,96,108,130,108,62,118,62,98]},
tuck:{A:[52,117,66,124,74,145,94,146,96,140,129,132,163,127],B:[77,94,83,108,98,125,116,116,96,140,117,113,144,133]},
tbar:{wt:1,wr:8,A:[131,57,118,64,120,86,121,108,84,84,92,116,98,148],B:[131,57,118,64,104,80,120,90,84,84,92,116,98,148]}
};
var RACK='<line class="prop" x1="34" y1="88" x2="34" y2="124"/>';
var BENCHP='<rect class="prop" x="26" y="124" width="94" height="6" rx="2"/><line class="prop" x1="40" y1="130" x2="40" y2="150"/><line class="prop" x1="106" y1="130" x2="106" y2="150"/>';
var BAR8='<line class="prop" x1="70" y1="8" x2="130" y2="8"/>';
var PROPS={
bench:BENCHP+RACK,benchdb:BENCHP,fly:BENCHP,skull:BENCHP,
incline:'<line class="prop" x1="36" y1="108" x2="100" y2="126"/><line class="prop" x1="100" y1="126" x2="100" y2="150"/><line class="prop" x1="36" y1="108" x2="30" y2="150"/>',
pec:'<rect class="prop" x="76" y="112" width="30" height="5" rx="2"/><line class="prop" x1="80" y1="58" x2="84" y2="112"/>',
cross:'<line class="cab" x1="70" y1="4" x2="70" y2="44"/>',
straightarm:'<line class="cab" x1="124" y1="4" x2="122" y2="14"/>',
facepull:'<line class="cab" x1="192" y1="44" x2="143" y2="44"/>',
invrow:'<line class="prop" x1="50" y1="82" x2="76" y2="82"/><line class="prop" x1="52" y1="82" x2="52" y2="150"/><line class="prop" x1="74" y1="82" x2="74" y2="150"/>',
row1:'<rect class="prop" x="120" y="104" width="56" height="5" rx="2"/><line class="prop" x1="128" y1="109" x2="128" y2="150"/><line class="prop" x1="168" y1="109" x2="168" y2="150"/>',
ohpseat:'<rect class="prop" x="80" y="112" width="34" height="5" rx="2"/><line class="prop" x1="84" y1="50" x2="88" y2="112"/>',
pulldown:'<rect class="prop" x="82" y="122" width="40" height="5" rx="2"/><line class="cab" x1="116" y1="4" x2="116" y2="44"/>',
srow:'<rect class="prop" x="64" y="122" width="40" height="5" rx="2"/><line class="cab" x1="192" y1="94" x2="130" y2="92"/>',
hammer:'<rect class="prop" x="84" y="108" width="34" height="5" rx="2"/>',
preacher:'<line class="prop" x1="106" y1="78" x2="136" y2="106"/><rect class="prop" x="78" y="112" width="30" height="5" rx="2"/>',
tri:'<line class="cab" x1="112" y1="4" x2="118" y2="56"/>',
dip:'<rect class="prop" x="60" y="110" width="46" height="5" rx="2"/><line class="prop" x1="66" y1="115" x2="66" y2="150"/><line class="prop" x1="100" y1="115" x2="100" y2="150"/>',
bulgaro:'<rect class="prop" x="50" y="122" width="30" height="5" rx="2"/><line class="prop" x1="56" y1="127" x2="56" y2="150"/>',
legext:'<rect class="prop" x="78" y="104" width="30" height="5" rx="2"/><line class="prop" x1="80" y1="48" x2="84" y2="104"/>',
legcurls:'<rect class="prop" x="78" y="104" width="30" height="5" rx="2"/><line class="prop" x1="80" y1="48" x2="84" y2="104"/>',
legcurl:'<rect class="prop" x="22" y="126" width="84" height="5" rx="2"/>',
legpress:'<line class="prop" x1="60" y1="120" x2="44" y2="150"/><line class="plt prop" x1="0" y1="0" x2="0" y2="0"/>',
hipthrust:'<rect class="prop" x="30" y="122" width="40" height="6" rx="2"/><line class="prop" x1="38" y1="128" x2="38" y2="150"/>',
calf:'<rect class="prop" x="90" y="38" width="20" height="8" rx="3"/>',
calfbw:'<line class="prop" x1="136" y1="10" x2="136" y2="150"/>',
pullup:BAR8,legraise:BAR8,chinup:BAR8,
kick:'<rect class="prop" x="146" y="20" width="8" height="130" rx="3"/>',
stepup:'<rect class="prop" x="96" y="130" width="46" height="20" rx="2"/>',
abduct:'<rect class="prop" x="76" y="108" width="34" height="5" rx="2"/><line class="prop" x1="78" y1="52" x2="82" y2="108"/>',
calfsit:'<rect class="prop" x="70" y="110" width="44" height="5" rx="2"/><line class="prop" x1="76" y1="115" x2="76" y2="150"/><line class="prop" x1="108" y1="115" x2="108" y2="150"/>',
run:'<rect class="prop" x="44" y="141" width="118" height="5" rx="2"/><line class="prop" x1="150" y1="141" x2="146" y2="70"/><line class="prop" x1="146" y1="70" x2="124" y2="72"/><line class="prop" x1="50" y1="146" x2="50" y2="150"/><line class="prop" x1="156" y1="146" x2="156" y2="150"/>',
walk:'<rect class="prop" x="44" y="141" width="118" height="5" rx="2"/><line class="prop" x1="150" y1="141" x2="146" y2="70"/><line class="prop" x1="146" y1="70" x2="124" y2="72"/><line class="prop" x1="50" y1="146" x2="50" y2="150"/><line class="prop" x1="156" y1="146" x2="156" y2="150"/>',
cycle:'<rect class="prop" x="76" y="94" width="20" height="5" rx="2"/><line class="prop" x1="88" y1="99" x2="112" y2="128"/><line class="prop" x1="112" y1="128" x2="134" y2="78"/><line class="prop" x1="128" y1="76" x2="138" y2="76"/><circle class="ring" cx="140" cy="126" r="11"/><line class="prop" x1="78" y1="150" x2="152" y2="150"/><line class="prop" x1="100" y1="128" x2="124" y2="128"/>',
ellip:'<line class="prop" x1="60" y1="148" x2="152" y2="148"/><line class="prop" x1="146" y1="148" x2="138" y2="44"/><line class="cab" x1="138" y1="50" x2="108" y2="74"/>',
rower:'<rect class="prop" x="30" y="140" width="112" height="4" rx="2"/><line class="prop" x1="132" y1="128" x2="138" y2="146"/><circle class="ring" cx="156" cy="128" r="10"/><line class="cab" x1="148" y1="122" x2="134" y2="118"/><line class="prop" x1="36" y1="144" x2="36" y2="150"/><line class="prop" x1="156" y1="138" x2="156" y2="150"/>',
stair:'<rect class="prop" x="110" y="124" width="34" height="5" rx="1"/><rect class="prop" x="90" y="148" width="20" height="3"/><line class="prop" x1="144" y1="124" x2="144" y2="150"/><line class="prop" x1="146" y1="124" x2="140" y2="86"/><line class="prop" x1="140" y1="88" x2="118" y2="90"/>',
recumbent:'<rect class="prop" x="56" y="126" width="30" height="5" rx="2"/><line class="prop" x1="54" y1="128" x2="42" y2="86"/><line class="prop" x1="74" y1="131" x2="74" y2="150"/><line class="prop" x1="74" y1="140" x2="132" y2="118"/><line class="prop" x1="132" y1="118" x2="132" y2="150"/><line class="prop" x1="60" y1="150" x2="150" y2="150"/>',
jumprope:'<path class="rope" d="M80 88 Q 100 226 120 88"/>',
standcurl:'<line class="prop" x1="132" y1="60" x2="132" y2="150"/><rect class="prop" x="112" y="78" width="20" height="5" rx="2"/>',
nordic:'<rect class="prop" x="30" y="136" width="14" height="10" rx="2"/>',
hack:'<line class="prop" x1="68" y1="20" x2="106" y2="134"/><line class="prop" x1="116" y1="144" x2="142" y2="134"/><line class="prop" x1="106" y1="134" x2="106" y2="150"/>',
wallsit:'<rect class="prop" x="70" y="10" width="6" height="141"/>',
adduct:'<rect class="prop" x="76" y="108" width="34" height="5" rx="2"/><line class="prop" x1="78" y1="52" x2="82" y2="108"/>',
lpcalf:'<line class="prop" x1="60" y1="120" x2="44" y2="150"/><line class="plt prop" x1="0" y1="0" x2="0" y2="0"/>',
decline:'<line class="prop" x1="30" y1="136" x2="112" y2="120" style="stroke-width:6"/><line class="prop" x1="44" y1="134" x2="44" y2="150"/><line class="prop" x1="100" y1="122" x2="100" y2="150"/><line class="prop" x1="132" y1="104" x2="140" y2="114"/>',
chestpress:'<rect class="prop" x="76" y="112" width="30" height="5" rx="2"/><line class="prop" x1="80" y1="58" x2="84" y2="112"/>',
pushinc:'<rect class="prop" x="50" y="130" width="44" height="5" rx="2"/><line class="prop" x1="56" y1="135" x2="56" y2="150"/><line class="prop" x1="88" y1="135" x2="88" y2="150"/>',
pullover:'<rect class="prop" x="26" y="124" width="94" height="6" rx="2"/><line class="prop" x1="40" y1="130" x2="40" y2="150"/><line class="prop" x1="106" y1="130" x2="106" y2="150"/>',
hyper:'<line class="prop" x1="94" y1="112" x2="116" y2="92" style="stroke-width:6"/><line class="prop" x1="104" y1="104" x2="96" y2="150"/><line class="prop" x1="48" y1="146" x2="62" y2="136"/><line class="prop" x1="60" y1="150" x2="96" y2="150"/>',
latcab:'<line class="cab" x1="84" y1="146" x2="102" y2="88"/><rect class="prop" x="78" y="144" width="12" height="6"/>',
revpec:'<rect class="prop" x="76" y="112" width="30" height="5" rx="2"/><line class="prop" x1="98" y1="64" x2="100" y2="106"/>',
conc:'<rect class="prop" x="62" y="116" width="50" height="5" rx="2"/><line class="prop" x1="68" y1="121" x2="68" y2="150"/><line class="prop" x1="104" y1="121" x2="104" y2="150"/>',
curlcab:'<line class="cab" x1="126" y1="146" x2="102" y2="88"/><rect class="prop" x="120" y="144" width="12" height="6"/>',
inccurl:'<line class="prop" x1="36" y1="108" x2="100" y2="126"/><line class="prop" x1="100" y1="126" x2="100" y2="150"/><line class="prop" x1="36" y1="108" x2="30" y2="150"/>',
kickback:'<rect class="prop" x="120" y="104" width="56" height="5" rx="2"/><line class="prop" x1="128" y1="109" x2="128" y2="150"/><line class="prop" x1="168" y1="109" x2="168" y2="150"/>',
pdip:'<line class="prop" x1="88" y1="100" x2="134" y2="100"/><line class="prop" x1="128" y1="100" x2="128" y2="150"/>',
cablecrunch:'<line class="cab" x1="116" y1="4" x2="112" y2="68"/>',
tbar:'<line class="cab" x1="40" y1="148" x2="121" y2="108"/><rect class="prop" x="34" y="144" width="12" height="6"/>'
};
function figSVG(a){
  var P=POSES[a];if(!P)return '<div class="figph">Sem animação para este exercício</div>';
  var wr=P.wr||6;
  return '<svg class="fig" viewBox="0 0 200 160" data-a="'+a+'" role="img" aria-label="Demonstração do movimento">'+
    '<line class="floor" x1="10" y1="151" x2="190" y2="151"/>'+(PROPS[a]||'')+
    '<g class="bd">'+'<line/>'.repeat(9)+'<circle r="9"/>'+(P.wt?'<circle class="wt" r="'+wr+'"/>'+(P.A.length>18?'<circle class="wt" r="'+wr+'"/>':''):'')+'</g></svg>';
}
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
function frame(ts){
  var t=RM?0.5:(1-Math.cos(ts/1250*Math.PI))/2;
  var svgs=document.querySelectorAll('svg.fig');
  for(var n=0;n<svgs.length;n++){
    var svg=svgs[n],P=POSES[svg.getAttribute('data-a')];if(!P)continue;
    var v=[],i;for(i=0;i<P.A.length;i++)v.push(P.A[i]+(P.B[i]-P.A[i])*t);
    var g=svg.querySelector('.bd'),L=g.children;
    var J=function(k){return [v[2*k],v[2*k+1]]};
    var h=J(0),s=J(1),e=J(2),w=J(3),p=J(4),k=J(5),f=J(6);
    var segs=[[s,p],[s,e],[e,w],[p,k],[k,f]];
    if(v.length>14){segs.push([p,J(7)],[J(7),J(8)])}
    if(v.length>18){segs.push([s,J(9)],[J(9),J(10)])}
    for(i=0;i<9;i++){
      var ln=L[i];
      if(i<segs.length){ln.setAttribute('x1',segs[i][0][0]);ln.setAttribute('y1',segs[i][0][1]);ln.setAttribute('x2',segs[i][1][0]);ln.setAttribute('y2',segs[i][1][1]);ln.style.display=''}
      else ln.style.display='none';
    }
    L[9].setAttribute('cx',h[0]);L[9].setAttribute('cy',h[1]);
    if(L[10]){L[10].setAttribute('cx',w[0]);L[10].setAttribute('cy',w[1])}
    if(L[11]){var w2=J(10);L[11].setAttribute('cx',w2[0]);L[11].setAttribute('cy',w2[1])}
    var cab=svg.querySelector('.cab');if(cab){cab.setAttribute('x2',w[0]);cab.setAttribute('y2',w[1])}
    var plt=svg.querySelector('.plt');if(plt){plt.setAttribute('x1',f[0]+8);plt.setAttribute('y1',f[1]-16);plt.setAttribute('x2',f[0]+8);plt.setAttribute('y2',f[1]+16)}
  }
  requestAnimationFrame(frame);
}

/* ---------- Estado e persistência ---------- */
var S={wt:[],profile:null,plan:null,last:{},sessions:[],sesIds:[],nut:{days:{},goals:null,diet:null},gyms:null,db:null,C:null,uid:null,user:null,sample:null,meta:null,pid:'p1',subPid:null};
/* ?conectar=<id>: veio da página de permissão do Claude sem estar logado; depois do login volta para lá. */
var CONECTAR=(function(){try{var v=new URLSearchParams(location.search).get('conectar')||'';return /^[A-Za-z0-9_-]{1,128}$/.test(v)?v:null}catch(e){return null}})();
var UI={tab:'inicio',gym:0,day:0,modal:null,session:null,rest:null,chat:{busy:false,turns:[],text:''},nd:0,dv:0,fq:'',ftxt:'',fsel:null,est:null,err:'',confirmDel:false};
function todayKey(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function ageFrom(n){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(n||'');if(!m)return null;var t=new Date(),a=t.getFullYear()-(+m[1]);if(t.getMonth()+1<+m[2]||(t.getMonth()+1===+m[2]&&t.getDate()<+m[3]))a--;return a}
function fixProf(p){if(p&&p.nasc){var a=ageFrom(p.nasc);if(a!=null&&a>0&&a<120)p.idade=a}return p}
function normWt(o){var a=o&&Array.isArray(o.items)?o.items:[];return a.filter(function(x){return x&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&isFinite(+x.w)&&+x.w>0}).map(function(x){return {d:x.d,w:+x.w}}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0}).slice(-400)}
function logWeight(w){
  var k=todayKey(),l=S.wt[S.wt.length-1];
  if(l&&l.d===k){if(l.w===w)return false;l.w=w}else{if(l&&l.w===w)return false;S.wt.push({d:k,w:w})}
  W('wt',{items:S.wt});return true;
}
function fmtKg(v){return (Math.round(v*10)/10).toLocaleString('pt-BR')}
function fmtDK(k){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(k);return m?m[3]+'/'+m[2]:''}
function fmtDelta(d){var r=Math.round(d*10)/10;return (r>0?'+':r<0?'−':'')+fmtKg(Math.abs(r))+' kg'}
function wtSpark(){
  var a=S.wt.slice(-30);if(a.length<2)return '';
  var W_=300,H=70,mn=Math.min.apply(null,a.map(function(x){return x.w})),mx=Math.max.apply(null,a.map(function(x){return x.w}));if(mx-mn<1){mx+=.5;mn-=.5}
  var pts=a.map(function(x,i){return [6+i*(W_-12)/(a.length-1),H-8-(x.w-mn)/(mx-mn)*(H-16)]});
  return '<svg viewBox="0 0 '+W_+' '+H+'" width="100%" height="'+H+'" role="img" aria-label="Evolução do peso" preserveAspectRatio="none"><polyline points="'+pts.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'+pts.map(function(q,i){return i===pts.length-1?'<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="4.5" fill="var(--ac)"/>':''}).join('')+'</svg>';
}
function loadLocal(){
  var o=lsAll(),pid=S.pid,lg=pid==='p1';
  S.wt=normWt(o['wt:'+pid]);
  S.profile=fixProf(o['prof:'+pid]||(lg?o['profile/main']:null)||null);
  S.plan=normPlan(o['plan:'+pid]||(lg?o['plan/current']:null));
  S.last=o['last:'+pid]||(lg?o['state/last']:null)||{};
  S.sessions=o['hist:'+pid]||(lg?o['sessions']:null)||[];
  S.nut=normNut(o['nut:'+pid]);
  if(ensureHist())lsPut('last:'+pid,S.last);
}
(function(){var o=lsAll();S.meta=o.meta||{profiles:[{id:'p1',name:''}]};S.pid=o.pid||S.meta.profiles[0].id;S.gyms=o.gyms||null;loadLocal()})();
/* PWA: lista inicial de academias vem do arquivo estático do app */
if(!S.gyms&&window.fetch){fetch('data/gyms.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(g){if(g&&Array.isArray(g.items)&&!S.gyms){S.gyms=g;if(!UI.session&&!UI.rest&&!UI.modal)render()}}).catch(function(){})}
var wq=Promise.resolve();
var SAVE_ERR='Não consegui salvar na nuvem do app agora. Os dados continuam neste aparelho e eu tento de novo sozinho.';
function online(){return navigator.onLine!==false}
function fail(e){if(!online())return;UI.err=SAVE_ERR;render()}
/* fila de envio: tudo é salvo primeiro neste aparelho e vai para a nuvem quando der.
   'docs' guarda quais documentos mudaram (o valor é lido na hora de enviar) e 'ses' os treinos terminados. */
function outGet(){var o=lsAll().out;return o&&typeof o==='object'?{docs:o.docs&&typeof o.docs==='object'?o.docs:{},ses:Array.isArray(o.ses)?o.ses:[],n:+o.n||0}:{docs:{},ses:[],n:0}}
function outPut(o){lsPut('out',o)}
function outClear(){outPut({docs:{},ses:[],n:0})}
function outCount(){var o=outGet();return Object.keys(o.docs).length+o.ses.length}
function isDirty(path){return !!outGet().docs[path]}
function dirty(path){if(!S.cloud)return;var o=outGet();o.n++;o.docs[path]=o.n;outPut(o);flushSoon()}
function lkey(path){return path==='meta'?'meta':path.replace('_',':')}
var flT=null,flBusy=false,flWait=1500;
function flushSoon(ms){clearTimeout(flT);flT=setTimeout(flush,ms==null?1500:ms)}
function flush(){
  if(!S.C||!online()||flBusy)return;
  var C=S.C,o=outGet(),all=lsAll(),jobs=[];
  Object.keys(o.docs).forEach(function(p){
    var seq=o.docs[p],v=all[lkey(p)];
    jobs.push(function(){
      var done=function(){var q=outGet();if(q.docs[p]===seq){delete q.docs[p];outPut(q)}};
      if(v==null){done();return}
      return C.doc(p).set(v).then(done);
    });
  });
  o.ses.forEach(function(x){
    jobs.push(function(){return C.doc('hist_'+x.pid).collection('items').add(x.rec).then(function(){
      var q=outGet();q.ses=q.ses.filter(function(y){return !(y.pid===x.pid&&y.rec&&x.rec&&y.rec.d===x.rec.d)});outPut(q);
    })});
  });
  if(!jobs.length)return;
  flBusy=true;
  wq=wq.then(function(){return jobs.reduce(function(pr,f){return pr.then(f)},Promise.resolve())}).then(function(){
    flBusy=false;flWait=1500;
    if(UI.err===SAVE_ERR){UI.err='';if(!UI.session&&!UI.rest&&!UI.modal)render()}
    if(outCount())flushSoon();
    else if(!UI.session&&!UI.rest&&!UI.modal&&UI.tab==='perfil')render();
  },function(e){
    flBusy=false;if(S.C!==C)return;
    fail(e);flWait=Math.min(flWait*2,60000);flushSoon(flWait);
  });
}
function W(kind,data){var pid=S.pid;lsPut(kind+':'+pid,data);dirty(kind+'_'+pid)}
function putMeta(){lsPut('meta',S.meta);dirty('meta')}
window.addEventListener('online',function(){if(S.cloud&&UI.sync==='off')retrySync();else flushSoon(0)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='visible'){clearTimeout(flT);flush();return}if(S.cloud&&UI.sync==='off')retrySync();else flushSoon(0)});
function savePlan(orig){orig=orig||'manual';S.plan.updatedAt=Date.now();S.plan.by=orig;W('plan',S.plan);regPlan(orig)}
/* histórico dos treinos e dietas montados: o atual e os 5 anteriores (edições seguidas contam como um só).
   Fica neste aparelho (funciona sem internet e sem conta) e, com conta, também na nuvem.
   de = id na nuvem da versão anterior que a pessoa trouxe de volta */
function regPlan(orig,de){if(!S.plan)return;hPush('tr',S.plan,orig);if(!S.cloud||!S.C)return;var c=S.cloud,pid=S.pid,pl=JSON.parse(JSON.stringify(S.plan));wq=wq.then(function(){return c.registrarTreino(pid,orig,pl,de)}).catch(function(){})}
function regDiet(orig,de){var dt=S.nut&&S.nut.diet;if(!dt)return;hPush('dt',dt,orig);if(!S.cloud||!S.C||!S.cloud.registrarDieta)return;var c=S.cloud,pid=S.pid,dd=JSON.parse(JSON.stringify(dt));wq=wq.then(function(){return c.registrarDieta(pid,orig,dd,de)}).catch(function(){})}
var HMAX=6;
function hKey(k){return (k==='dt'?'hd:':'hp:')+S.pid}
function hSig(k,o){try{var n=k==='dt'?normDiet(o):normPlan(o);if(!n)return '';return JSON.stringify(k==='dt'?[n.title,n.note||'',n.variants,n.goals||null]:[n.title,n.days])}catch(e){return ''}}
function hHash(str){var h=5381;for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))|0;return (h>>>0).toString(36)}
function hGet(k){var o=lsAll()[hKey(k)];if(!o||!Array.isArray(o.l)||(o.u||'')!==(S.uid||''))return [];return o.l.filter(function(e){return e&&e.d&&typeof e.s==='string'})}
function hPut(k,l){lsPut(hKey(k),{u:S.uid||'',l:l.slice(0,HMAX)})}
function hPush(k,obj,orig){if(!obj)return;var l=hGet(k),sg=hSig(k,obj),f=l[0],now=Date.now();if(!sg||(f&&f.s===sg))return;
  if(f&&orig==='manual'&&f.o==='manual'&&now-f.t<72e5)l.shift();
  l=l.filter(function(e){return e.s!==sg});l.unshift({t:now,o:orig||'app',s:sg,d:JSON.parse(JSON.stringify(obj))});hPut(k,l)}
/* lista para a tela: a versão atual primeiro, depois as anteriores sem repetir */
function hList(k){var cur=k==='dt'?(S.nut&&S.nut.diet):S.plan,cs=cur?hSig(k,cur):'',seen={},l=[];if(cs)seen[cs]=1;
  hGet(k).forEach(function(e){if(!seen[e.s]){seen[e.s]=1;e.h=hHash(e.s);l.push(e)}});return {cur:cur,ce:cs?hGet(k).filter(function(e){return e.s===cs})[0]:null,l:l.slice(0,HMAX-1)}}
/* junta a lista da nuvem com versões feitas sem internet que ainda não subiram */
function hMerge(k,rows){var norm=k==='dt'?normDiet:normPlan,cl=[];
  (rows||[]).forEach(function(r){var d=norm(k==='dt'?r.dieta:r.plano);if(d)cl.push({id:r.id,t:Date.parse(r.criado_em)||0,o:r.origem,s:hSig(k,d),d:d})});
  var top=cl.length?cl[0].t:0,have={};cl.forEach(function(e){have[e.s]=1});
  hGet(k).forEach(function(e){if(!have[e.s]&&e.t>top){have[e.s]=1;cl.push(e)}});
  cl.sort(function(a,b){return b.t-a.t});hPut(k,cl)}
function hLoad(k){var m=UI.modal,c=S.cloud;if(!c||!S.C||!c.listarTreinos||!navigator.onLine){m.busy=false;m.off=!!S.cloud;return}
  var pid=S.pid;m.busy=true;(k==='dt'?c.listarDietas(pid):c.listarTreinos(pid)).then(function(rows){if(pid!==S.pid)return;hMerge(k,rows);var mm=UI.modal;if(mm&&mm.t==='hist'&&mm.k===k){mm.busy=false;mm.off=false;render()}})
  .catch(function(){var mm=UI.modal;if(mm&&mm.t==='hist'&&mm.k===k){mm.busy=false;mm.off=true;render()}})}
function hOrig(o){return o==='claude'?(S.sample?'Pelo Claude':'Pela sua IA'):o==='manual'?'Editado por você':o==='restaurado'?'Trazido de volta':'Montado pelo app'}
function hWhen(t){if(!t)return '';try{var d=new Date(t);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function dietKcal(d){var v=d.variants[0];return v?v.meals.reduce(function(a,m){return a+m.items.reduce(function(b,x){return b+(+x.k||0)},0)},0):0}
function hSum(k,d){if(k==='dt')return fmt(dietKcal(d))+' kcal'+(d.variants.length>1?' · '+d.variants.length+' opções':'');
  return d.days.length+(d.days.length===1?' treino':' treinos')+' ('+d.days.map(function(x){return x.name}).join(', ')+')'}
function hBody(k,d){if(k==='dt')return d.variants.map(function(v){return '<div class="col hday"><b class="sm">'+esc(v.name)+'</b>'+v.meals.map(function(m){return '<span class="xs mut">'+(m.time?esc(m.time)+' · ':'')+esc(m.name)+': '+esc(m.items.map(function(x){return x.n}).join(', '))+'</span>'}).join('')+'</div>'}).join('');
  return d.days.map(function(x){return '<div class="col hday"><b class="sm">Treino '+esc(x.name)+' · '+esc(x.title)+'</b><span class="xs mut">'+esc(x.items.map(function(it){return rx(it).n}).join(', '))+'</span></div>'}).join('')}
function histHTML(m){
  var k=m.k,tr=k!=='dt',H=hList(k),h='<div class="col"><div class="row between"><h2>'+(tr?'Treinos anteriores':'Dietas anteriores')+'</h2><button class="btn sm" data-a="close">Fechar</button></div>'+
    '<p class="sm mut">O app guarda '+(tr?'o treino atual e os 5 anteriores':'a dieta atual e as 5 anteriores')+'. Se trocou sem querer, é só voltar para o anterior.</p>';
  if(m.msg)h+='<p class="sm hok">'+esc(m.msg)+'</p>';
  if(H.cur)h+='<div class="card col hentry cur"><div class="row between"><b>'+esc(H.cur.title)+'</b><span class="hbadge">Atual</span></div><span class="xs mut">'+esc(hSum(k,H.cur))+(H.ce?' · '+esc(hOrig(H.ce.o))+' · '+esc(hWhen(H.ce.t)):'')+'</span></div>';
  if(m.busy&&!H.l.length)h+='<p class="sm mut">Buscando as versões anteriores…</p>';
  else if(!H.l.length)h+='<p class="sm mut">Ainda não há '+(tr?'treino anterior':'dieta anterior')+'. Quando você trocar, '+(tr?'o que está agora aparece':'a que está agora aparece')+' aqui.</p>';
  H.l.forEach(function(e){var op=m.open===e.h,ask=m.ask===e.h;
    h+='<div class="card col hentry"><button class="hhead" data-a="histver" data-v="'+e.h+'"><span class="grow"><b>'+esc(e.d.title)+'</b><br><span class="xs mut">'+esc(hWhen(e.t))+' · '+esc(hOrig(e.o))+' · '+esc(hSum(k,e.d))+'</span></span><span class="chev hchev'+(op?' up':'')+'" aria-hidden="true">›</span></button>'+
      (op?'<div class="col hbody">'+hBody(k,e.d)+'</div>':'')+
      (ask?'<div class="col hask"><p class="sm">'+(tr?'Trocar o treino atual por este? O atual continua nesta lista.':'Trocar a dieta atual por esta? A atual continua nesta lista. O que você já registrou de refeições e água não muda.')+'</p><div class="row wrap"><button class="btn pri sm" data-a="histok" data-v="'+e.h+'">Trocar</button><button class="btn sm" data-a="histno">Cancelar</button></div></div>'
        :'<div class="row wrap"><button class="btn sm" data-a="histuse" data-v="'+e.h+'">'+(tr?'Usar este treino':'Usar esta dieta')+'</button></div>')+
    '</div>'});
  if(m.off)h+='<p class="xs mut">Sem conexão com a nuvem agora: mostrando o que ficou salvo neste aparelho.</p>';
  return h+'</div>';
}
function hRestore(k,hh){var H=hList(k),e=H.l.filter(function(x){return x.h===hh})[0];if(!e)return false;
  var l=hGet(k),cur=H.cur;
  if(cur&&!l.some(function(x){return x.s===hSig(k,cur)})){l.unshift({t:Date.now()-1,o:cur.by==='claude'?'claude':cur.by==='manual'?'manual':'app',s:hSig(k,cur),d:JSON.parse(JSON.stringify(cur))})}
  hPut(k,l.filter(function(x){return x.s!==e.s}));
  var d=JSON.parse(JSON.stringify(e.d));
  if(k==='dt'){var nd=normDiet(d);if(!nd)return false;nd.updatedAt=Date.now();S.nut.diet=nd;if(nd.goals)S.nut.goals=nd.goals;UI.dv=0;saveNut();regDiet('restaurado',e.id)}
  else{var np=normPlan(d);if(!np)return false;np.updatedAt=Date.now();S.plan=np;UI.day=0;W('plan',S.plan);regPlan('restaurado',e.id)}
  return true}

/* ---------- Plano ---------- */
function normItem(it){
  if(!it||typeof it!=='object')return null;
  var b=EXBY[it.ex];if(!b&&!it.n)return null;
  var o={sets:clamp(Math.round(+it.sets||3),1,10),reps:String(it.reps||'10–12').slice(0,14).replace('-','–'),rest:clamp(Math.round(+it.rest||60),15,300)};
  if(b)o.ex=b.id;
  if(it.n)o.n=String(it.n).slice(0,60);
  if(it.g&&GL[it.g])o.g=it.g;
  if(it.a&&POSES[it.a])o.a=it.a;
  if(it.t==='c'||it.t==='i')o.t=it.t;
  if(it.w!=null&&isFinite(+it.w))o.w=Math.max(0,+it.w);
  if(it.note)o.note=String(it.note).slice(0,220);
  if(it.iso)o.iso=1;
  if(it.cardio)o.cardio=1;
  return o;
}
function normPlan(r){
  if(!r||!Array.isArray(r.days))return null;
  var days=r.days.slice(0,8).map(function(d,i){return {name:String((d&&d.name)||'ABCDEFGH'[i]).slice(0,12),title:String((d&&d.title)||'').slice(0,60),items:(d&&Array.isArray(d.items)?d.items:[]).slice(0,14).map(normItem).filter(Boolean)}}).filter(function(d){return d.items.length});
  return days.length?{title:String(r.title||'Meu treino').slice(0,60),days:days,updatedAt:r.updatedAt||Date.now(),by:r.by||'app'}:null;
}
function rx(it){
  var b=EXBY[it.ex]||{};
  return {id:it.ex||('c:'+it.n),n:it.n||b.n||'Exercício',g:it.g||b.g||'',t:it.t||b.t||'i',a:it.a||b.a||'',f:b.f||0,h:b.h,bar:b.bar,iso:it.iso||b.iso,dica:it.note||b.dica||'',w:it.w};
}
/* tipo de medida do exercício: '' = repetições, 's' = segundos (isometria e intervalos), 'min' = minutos (cardio contínuo) */
function tk(it){var b=EXBY[it.ex];if(it.cardio||(b&&b.cardio)||(!b&&it.g==='cardio'))return 'min';if(it.iso||(b&&b.iso))return 's';return ''}
function setSec(it){var k=tk(it);return k==='min'?(repLo(it.reps)+repHi(it.reps))/2*60:(k==='s'?45:40)}
function suggBase(r){
  var p=S.profile;if(!p||!r.f)return null;
  var v=p.peso*r.f*({ini:.6,int:1,avc:1.3}[p.nivel]||1);
  v*=p.sexo==='F'?.65:(p.sexo==='O'?.82:1);
  if(p.idade>=60)v*=.75;else if(p.idade>=50)v*=.85;else if(p.idade>=40)v*=.93;
  if(p.obj==='forca')v*=1.15;else if(p.obj==='emag')v*=.85;else if(p.obj==='saude')v*=.9;
  var step=(r.h&&v<12)?1:2.5;
  v=Math.round(v/step)*step;
  return Math.max(v,r.bar?20:(r.h?1:5));
}
function sw(r){if(r.w!=null)return r.w||null;return suggBase(r)}
function nextW(r){
  var L=S.last[r.id];
  if(L&&L.w!=null&&L.w>0)return L.ok?L.w+((r.h&&L.w<10)?1:2.5):L.w;
  return sw(r);
}
function presc(e,p){
  if(e.cardio){var cm=p.obj==='emag'?'20–30':(p.obj==='saude'?'15–25':'10–15');if(+p.tempo===45)cm='10–15';return {sets:1,reps:cm+' min',rest:60}}
  if(e.iso)return {sets:3,reps:'30–45 s',rest:45};
  var c=e.t==='c',l=p.nivel,sets,reps,rest;
  if(p.obj==='forca'){sets=c?(l==='ini'?3:5):3;reps=c?'3–6':'8–10';rest=c?150:90}
  else if(p.obj==='emag'){sets=3;reps='12–15';rest=45}
  else if(p.obj==='saude'){sets=l==='ini'?2:3;reps='10–12';rest=60}
  else{sets=c?(l==='ini'?3:4):3;reps=c?'8–12':'10–15';rest=c?90:60}
  return {sets:sets,reps:reps,rest:rest};
}
var SPLITS={
2:[['Corpo inteiro',['quadriceps:c','peito:c','costas:c','ombros:c','biceps:i','triceps:i','abdomen:i']],['Corpo inteiro',['posterior:c','costas:c','peito:c','ombros:i','gluteos:i','panturrilha:i','abdomen:i']]],
3:[['Peito, ombros e tríceps',['peito:c','peito:c','ombros:c','peito:i','ombros:i','triceps:i','triceps:i']],['Costas e bíceps',['costas:c','costas:c','costas:c','biceps:i','biceps:i','ombros:i','abdomen:i']],['Pernas',['quadriceps:c','quadriceps:c','posterior:c','posterior:i','gluteos:i','panturrilha:i','abdomen:i']]],
4:[['Peito e tríceps',['peito:c','peito:c','peito:i','triceps:i','triceps:i','triceps:i']],['Costas e bíceps',['costas:c','costas:c','costas:c','biceps:i','biceps:i','biceps:i']],['Pernas',['quadriceps:c','quadriceps:c','posterior:c','posterior:i','quadriceps:i','panturrilha:i']],['Ombros e abdômen',['ombros:c','ombros:i','ombros:i','ombros:i','abdomen:i','abdomen:i','gluteos:i']]],
5:[['Peito',['peito:c','peito:c','peito:i','peito:i','abdomen:i']],['Costas',['costas:c','costas:c','costas:c','costas:i','ombros:i']],['Pernas',['quadriceps:c','quadriceps:c','posterior:c','posterior:i','gluteos:i','panturrilha:i']],['Ombros',['ombros:c','ombros:i','ombros:i','ombros:i','ombros:i']],['Braços e abdômen',['biceps:i','triceps:i','biceps:i','triceps:i','abdomen:i','abdomen:i']]],
6:[['Empurrar (peito, ombros, tríceps)',['peito:c','ombros:c','peito:c','ombros:i','triceps:i','triceps:i']],['Puxar (costas e bíceps)',['costas:c','costas:c','costas:c','biceps:i','biceps:i','ombros:i']],['Pernas',['quadriceps:c','posterior:c','quadriceps:c','posterior:i','gluteos:i','panturrilha:i']],['Empurrar (peito, ombros, tríceps)',['peito:c','ombros:c','peito:c','ombros:i','triceps:i','triceps:i']],['Puxar (costas e bíceps)',['costas:c','costas:c','costas:c','biceps:i','biceps:i','ombros:i']],['Pernas e abdômen',['quadriceps:c','posterior:c','quadriceps:c','gluteos:i','panturrilha:i','abdomen:i']]]
};
/* respostas extras do perfil: foco, dores, máquinas ou pesos livres, cardio */
var FOCO={peito:['peito'],costas:['costas'],ombros:['ombros'],bracos:['biceps','triceps'],pernas:['quadriceps','posterior'],gluteos:['gluteos'],abdomen:['abdomen']};
var FOCO_L=[['peito','Peito'],['costas','Costas'],['ombros','Ombros'],['bracos','Braços'],['pernas','Pernas'],['gluteos','Glúteos'],['abdomen','Abdômen']];
var LIM={
 ombro:['desenv-barra','desenv-halt','arnold','remada-alta','paralelas','mergulho','pullover','pike','elev-frontal','supino-dec','barra-fixa','chinup'],
 joelho:['agach-livre','agach-frontal','agach-salto','afundo','afundo-reverso','passada','bulgaro','hack','smith','nordica','step-up','burpee','pular-corda','corrida','esteira-corrida','skipping','escada','polichinelo'],
 lombar:['terra','terra-sumo','remada-curvada','good-morning','stiff','stiff-halt','stiff-uni','agach-livre','agach-frontal','remada-cavalinho','abd-roda','canivete','elev-chao','hiperextensao','swing','desenv-barra','burpee','abd-infra'],
 punho:['flexao','flexao-inc','flexao-joelhos','pike','testa','rosca-barra','mergulho','paralelas','escalador','burpee','rosca-scott','supino-fechado','abd-roda']
};
var LIM_L=[['ombro','Ombro'],['joelho','Joelho'],['lombar','Lombar'],['punho','Punho']];
var MAQ_RE=/máquina|polia|corda|cadeira|mesa|leg press|voador|crossover|smith|puxada|pulley|remada sentada|hack/i;
function avoidSet(p){var o={},po={};(p&&Array.isArray(p.lim)?p.lim:[]).forEach(function(k){(LIM[k]||[]).forEach(function(id){o[id]=1;if(EXBY[id])po[EXBY[id].a]=1})});
  EX.forEach(function(e){if(e.x&&po[e.a])o[e.id]=1});return o}
function focoGroups(p){var o={};(p&&Array.isArray(p.foco)?p.foco:[]).forEach(function(k){(FOCO[k]||[]).forEach(function(g){o[g]=1})});return o}
function pick(g,t,used,glob,mode,pref){
  pref=pref||{};var av=EX.filter(function(e){return e.g===g&&RANK[e.r]<=RANK[mode]&&!used[e.id]&&!(pref.avoid&&pref.avoid[e.id])&&!e.na&&!(e.ac&&mode!=='g')&&!(e.adv&&pref.nivel!=='avc')});
  if(!av.length)return null;
  var sc=function(e){var m=MAQ_RE.test(e.n),s=(e.t===t?0:2)+(glob[e.id]?1:0);if(pref.maq==='maq'&&mode==='g'&&!m)s+=1.5;if(pref.maq==='livre'&&m)s+=1.5;if(pref.maq&&mode==='g'&&e.r==='b'&&e.t==='c')s+=1;return s};
  /* o primeiro composto de cada músculo no dia sai do catálogo principal (supino, agachamento, puxada...); o resto sorteia no catálogo todo */
  var base=t==='c'&&g!=='cardio'&&!Object.keys(used).some(function(id){return EXBY[id]&&EXBY[id].g===g});
  av=av.map(function(e,i){return {e:e,i:i,s:sc(e)+(base?(e.x?3:0)+i*0.04+Math.random()*0.3:Math.random()*0.9)}}).sort(function(a,b){return a.s-b.s||a.i-b.i});
  return av[0].e;
}
/* encaixa os grupos de foco: um exercício a mais nos dias que já treinam o grupo, ou no dia mais próximo */
var FOCO_REL={gluteos:'quadriceps',posterior:'quadriceps',panturrilha:'quadriceps',ombros:'peito',biceps:'costas',triceps:'peito'};
function slotsFoco(split,fg,maxN){
  var days=split.map(function(d){return d[1].slice()}),gs=Object.keys(fg);
  gs.forEach(function(g){
    var tgt=[],has=function(sl,k){return sl.some(function(x){return x.split(':')[0]===k})};
    if(g==='gluteos'||g==='posterior'||g==='panturrilha')days.forEach(function(sl,i){if(has(sl,'quadriceps'))tgt.push(i)});
    if(!tgt.length)days.forEach(function(sl,i){if(has(sl,g))tgt.push(i)});
    if(!tgt.length){var r=FOCO_REL[g];days.forEach(function(sl,i){if(r&&sl.some(function(x){return x.split(':')[0]===r}))tgt.push(i)})}
    if(!tgt.length)tgt=[days.length-1];
    tgt.forEach(function(i){var sl=days[i],last=-1,hasC=false;sl.forEach(function(x,j){var q=x.split(':');if(q[0]===g){last=j;if(q[1]==='c')hasC=true}});
      var add=g+':'+(hasC||g==='abdomen'||g==='panturrilha'?'i':'c');sl.splice(last<0?sl.length:last+1,0,add)});
  });
  return days.map(function(sl){
    while(sl.length>maxN){var cut=-1;for(var j=sl.length-1;j>=0;j--){var q=sl[j].split(':');if(!fg[q[0]]&&q[1]==='i'){cut=j;break}}
      if(cut<0)for(j=sl.length-1;j>=0;j--){if(!fg[sl[j].split(':')[0]]){cut=j;break}}
      if(cut<0){var cnt={};sl.forEach(function(x){var k=x.split(':')[0];cnt[k]=(cnt[k]||0)+1});var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0];
        for(j=sl.length-1;j>=0;j--){if(sl[j]===top+':i'){cut=j;break}}if(cut<0)for(j=sl.length-1;j>=0;j--){if(sl[j].split(':')[0]===top){cut=j;break}}}
      sl.splice(cut,1)}
    return sl});
}
function gen(p){
  var modeMap={gym:'g',home:'h',body:'b'},mode=modeMap[p.local]||'g';
  var maxN={45:5,60:6,90:8}[p.tempo]||6,glob={},days=[],fg=focoGroups(p),pref={avoid:avoidSet(p),maq:p.maq||'',nivel:p.nivel||''};
  var split=SPLITS[p.dias]||SPLITS[3],slots=slotsFoco(split,fg,maxN);
  var cardio=p.cardio==='sim'||(p.cardio!=='nao'&&(p.obj==='emag'||p.obj==='saude'));
  split.forEach(function(d,i){
    var used={},items=[];
    slots[i].forEach(function(sl){
      var gt=sl.split(':'),e=pick(gt[0],gt[1],used,glob,mode,pref);
      if(!e)return;used[e.id]=1;glob[e.id]=1;
      var pr=presc(e,p),st=pr.sets;if(fg[e.g]&&!e.iso)st=Math.min(st+1,5);
      items.push({ex:e.id,sets:st,reps:pr.reps,rest:pr.rest});
    });
    if(cardio&&items.length){var ce=pick('cardio','c',used,glob,mode,pref);if(ce){used[ce.id]=1;glob[ce.id]=1;var cp=presc(ce,p);items.push({ex:ce.id,sets:cp.sets,reps:cp.reps,rest:cp.rest})}}
    if(items.length)days.push({name:'ABCDEF'[days.length],title:d[0],items:items});
  });
  return {title:'Meu treino',days:days,updatedAt:Date.now(),by:'app'};
}

/* ---------- Telas ---------- */
function nav(){
  var IC={inicio:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',dieta:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-2 1.5-3 3-3M15 7c0-2-1.5-3-3-3"/>',treino:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',hist:'<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>'};
  var cur=UI.tab==='perfil'||UI.tab==='claude'?(UI.back&&UI.back[0])||'':UI.tab;
  function b(k,l){return '<button class="tab'+(cur===k?' on':'')+'" data-a="tab" data-v="'+k+'"'+(cur===k?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>'+l+'</button>'}
  return '<nav class="nav" aria-label="Seções">'+b('inicio','Início')+b('treino','Treino')+
    '<button class="tab plus" data-a="plus" aria-label="Registrar treino, refeição, água ou peso"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span></button>'+
    b('dieta','Dieta')+b('hist','Progresso')+'</nav>';
}
/* barra do topo: marca e avatar (leva ao perfil); no perfil e na tela da IA, botão de voltar */
function topBar(back){
  if(back)return '<div class="topbar"><button class="btn sm backb" data-a="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Voltar</button></div>';
  var p=S.profile||{},ini=String(p.nome||'').trim().charAt(0).toUpperCase();
  return '<div class="topbar"><span class="brand"><span class="brandmk" aria-hidden="true">MT</span>Meu Treino</span>'+
    '<button class="avatar" data-a="tab" data-v="perfil" aria-label="Seu perfil e configurações">'+(ini?esc(ini):'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>')+'</button></div>';
}
function themeCard(){
  var t=window.MTTheme?MTTheme.get():'auto';
  return '<div class="card col"><b>Aparência</b><div class="segbar" role="radiogroup" aria-label="Tema do app">'+
    [['light','Claro'],['dark','Escuro'],['auto','Automático']].map(function(o){return '<button class="sgb'+(t===o[0]?' on':'')+'" role="radio" aria-checked="'+(t===o[0])+'" data-a="theme" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+
    '</div><p class="xs mut">No automático, o app segue o tema do celular. A escolha fica só neste aparelho.</p></div>';
}
function aiNames(){return S.sample?[]:AIS.filter(aiConn).map(function(a){return a[0]})}
function joinE(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L[L.length-1]}
function aiCard(noload){
  if(!noload)setTimeout(grantsLoad,0);
  var con=aiNames();
  return '<button class="card aicard" id="aicard" data-a="tab" data-v="claude"><span class="fiti"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></span>'+
    '<span class="grow"><b>'+(S.sample?'Falar com o Claude':'IA conectada')+'</b><span class="sm '+(con.length?'aic':'mut')+'">'+(con.length?OKC+esc(joinE(con)):S.sample?'Peça ajustes de treino e dieta':'Nenhuma ainda. Toque para conectar a sua IA.')+'</span></span><span class="chev" aria-hidden="true">›</span></button>';
}
var AI_URL={'Claude':'https://claude.ai/new','ChatGPT':'https://chatgpt.com/','Perplexity':'https://www.perplexity.ai/','Le Chat (Mistral)':'https://chat.mistral.ai/chat'};
function aiReq(){
  var d=S.plan&&planDay(),it=d&&d.items[0];
  if(!it)return 'No Meu Treino, monte um treino novo para mim pelo meu perfil.';
  var r=rx(it);return 'No Meu Treino, troque o exercício "'+r.n+'" do Treino '+d.name+' por outro que trabalhe o mesmo músculo.';
}
function aiAdjModal(){
  setTimeout(grantsLoad,0);
  var con=aiNames(),wait=S.cloud&&!UI.grAt&&online()&&!S.sample,lk=con.filter(function(n){return AI_URL[n]})[0];
  var h='<div class="col"><div class="row between"><h2>Ajustar com a sua IA</h2><button class="btn sm" data-a="close">Fechar</button></div>';
  if(con.length){
    h+='<div class="card col"><p class="sm aion">'+OKC+'<span>Conectado: '+esc(joinE(con))+'</span></p><p class="sm">Peça na conversa com a sua IA, do jeito que quiser. O treino novo aparece aqui sozinho.</p></div>'+
    '<p class="kl">Exemplo de pedido</p><div class="mcpurl reqbox">'+esc(aiReq())+'</div>'+
    '<div class="row wrap"><button class="btn pri" data-a="copyreq">'+(UI.reqCopied?'Pedido copiado':'Copiar pedido')+'</button>'+(lk?'<a class="btn" href="'+AI_URL[lk]+'" target="_blank" rel="noopener noreferrer">Abrir o '+esc(lk.replace(/ \(.*\)$/,''))+'</a>':'')+'</div>';
  }else if(wait){
    h+='<p class="sm mut">Conferindo se você já conectou alguma IA…</p>';
  }else{
    h+='<div class="card col"><p class="sm">Para pedir ajustes conversando, ligue o Meu Treino à IA que você usa (Claude, ChatGPT e outras). Leva poucos minutos.</p>'+
    '<button class="btn pri" data-a="tab" data-v="claude">Conectar a sua IA</button></div>';
  }
  h+='<p class="xs mut">Sem IA também dá: toque num exercício para ver as variações e trocar, ou use “+ Adicionar exercício”.</p>'+(UI.err?'<p class="sm" style="color:var(--warn)">'+esc(UI.err)+'</p>':'')+'</div>';
  return h;
}
function plusModal(){
  var ni=S.plan?nextDayIdx():-1,nd=ni>=0?S.plan.days[ni]:null,cm=copoMl(),dm=defMeal(),mn=(MEALS.filter(function(x){return x[0]===dm})[0]||['',''])[1],m=UI.modal;
  function tile(a,v,ic,t,sub){return '<button class="ptile" data-a="'+a+'" data-v="'+esc(String(v))+'"><span class="pic"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg></span><span class="grow"><b>'+t+'</b><span class="sm mut">'+sub+'</span></span></button>'}
  return '<div class="col"><div class="row between"><h2>Registrar</h2><button class="btn sm" data-a="close">Fechar</button></div><div class="col" style="gap:10px">'+
    (nd?tile('startday',ni,'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>','Começar treino','Treino '+esc(nd.name)+' · '+esc(nd.title)):'')+
    tile('fadd',dm,'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-2 1.5-3 3-3M15 7c0-2-1.5-3-3-3"/>','Registrar refeição',esc(mn))+
    (cm>0?tile('water',cm,'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>','+ '+cm+' ml de água','Soma no dia de hoje'):'')+
    '</div><div class="card col"><b>Registrar peso</b><div class="row"><label class="grow">Peso de hoje (kg)<input id="wt-plus" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="'+esc(S.profile&&S.profile.peso||'')+'"></label><button class="btn pri" style="align-self:flex-end" data-a="wtplus">Salvar</button></div></div>'+
    (m.msg?'<p class="sm okt" role="status">'+esc(m.msg)+'</p>':'')+(m.err?'<p class="sm" role="alert" style="color:var(--warn)">'+esc(m.err)+'</p>':'')+'</div>';
}
function sel(id,opts,val){return '<select id="'+id+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(val)?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select>'}
function wtCard(p){
  var a=S.wt.slice().reverse().slice(0,6),l=S.wt[S.wt.length-1];
  return '<div class="card col"><div class="row between"><h3>Peso</h3><span class="sm mut">'+(l?'último: '+fmtDK(l.d):'sem registros')+'</span></div>'+
  '<div class="row"><label class="grow">Novo peso (kg)<input id="wt-new" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="'+esc(p.peso||'')+'"></label><button class="btn pri" style="align-self:flex-end" data-a="wtadd">Registrar</button></div>'+
  wtSpark()+
  (a.length?'<div class="col" style="gap:4px">'+a.map(function(x,i){var pv=a[i+1],d=pv?x.w-pv.w:null;return '<div class="row between sm"><span class="mut">'+fmtDK(x.d)+'</span><b>'+fmtKg(x.w)+' kg</b><span class="mut" style="min-width:64px;text-align:right">'+(d==null?'':fmtDelta(d))+'</span></div>'}).join('')+'</div>':'<p class="sm mut">Cada vez que o peso mudar, o app guarda a data aqui.</p>')+
  '</div>';
}
function pfBad(f){var b=UI.pfBad&&UI.pfBad[f];return b?' class="bad" aria-invalid="true"':''}
function pfMsg(f){var b=UI.pfBad&&UI.pfBad[f];return b?'<span class="fmsg">'+esc(b)+'</span>':''}
function opts(name,list,val){val=Array.isArray(val)?val:[];return '<div class="opts">'+list.map(function(o){return '<label class="opt"><input type="checkbox" name="'+name+'" value="'+o[0]+'"'+(val.indexOf(o[0])>-1?' checked':'')+'><span>'+o[1]+'</span></label>'}).join('')+'</div>'}
function radios(name,list,val){return '<div class="opts">'+list.map(function(o){return '<label class="opt"><input type="radio" name="'+name+'" value="'+o[0]+'"'+(String(val)===String(o[0])?' checked':'')+'><span>'+o[1]+'</span></label>'}).join('')+'</div>'}
function checked(name){return Array.prototype.map.call(document.querySelectorAll('input[name="'+name+'"]:checked'),function(x){return x.value})}
/* ---------- Perguntas "do seu jeito" (treino na aba Treino, dieta na aba Dieta) ----------
   As respostas ficam só no perfil da pessoa, junto com o resto do perfil. */
var QZ={
 tr:{t:'Treino do seu jeito',done:'Montar meu treino',steps:[
  {k:'foco',q:'Quer dar mais atenção a alguma região?',h:'Escolha até 2. Elas ganham mais exercícios e uma série a mais.',m:2,l:FOCO_L,none:'Nenhuma em especial'},
  {k:'lim',q:'Sente dor ou tem lesão em algum lugar?',h:'O app tira os exercícios que mais forçam a região. Com dor, procure um profissional antes de treinar.',m:4,l:LIM_L,none:'Não sinto dor'},
  {k:'maq',q:'Na academia, você prefere',h:'O app dá preferência ao tipo escolhido.',l:[['','Tanto faz'],['maq','Máquinas'],['livre','Pesos livres']],gym:1},
  {k:'cardio',q:'Cardio no fim do treino?',h:'Conforme o objetivo: entra quando o objetivo é emagrecer ou saúde.',l:[['auto','Conforme o objetivo'],['sim','Sempre'],['nao','Não']]}]},
 dt:{t:'Dieta do seu jeito',done:'Montar minha dieta',steps:[
  {k:'ref',q:'Quantas refeições por dia?',h:'O app divide as calorias do dia entre elas.',l:[[3,'3'],[4,'4'],[5,'5'],[6,'6']]},
  {k:'rest',q:'Tem alguma restrição na comida?',h:'Escolha quantas quiser.',m:6,l:null,none:'Como de tudo'},
  {k:'econ',q:'Qual o orçamento da dieta?',h:'No econômico, o app evita os alimentos mais caros.',l:[[0,'Normal'],[1,'Econômico']]}]}
};
function qzSteps(k){var p=S.profile||{};QZ.dt.steps[1].l=QZ.dt.steps[1].l||REST_L;return QZ[k].steps.filter(function(x){return !x.gym||p.local==='gym'})}
function qzVals(k){var p=S.profile||{};return k==='tr'?{foco:(p.foco||[]).slice(),lim:(p.lim||[]).filter(function(x){return LIM[x]}),maq:p.maq||'',cardio:p.cardio||'auto'}:{ref:p.ref||4,rest:(p.rest||[]).slice(),econ:p.econ?1:0}}
function qzLab(l,v){for(var i=0;i<l.length;i++)if(String(l[i][0])===String(v))return l[i][1];return ''}
function qzDone(k){var p=S.profile||{};return k==='tr'?!!(p.ajt||(p.foco||[]).length||(p.lim||[]).length||p.maq||(p.cardio&&p.cardio!=='auto')):!!(p.ajd||(p.rest||[]).length||p.econ||(p.ref&&+p.ref!==4))}
function qzSum(k){var v=qzVals(k),o=[];
  if(k==='tr'){
    o.push(v.foco.length?'Foco em '+v.foco.map(function(x){return qzLab(FOCO_L,x).toLowerCase()}).join(' e '):'Corpo todo por igual');
    if(v.lim.length)o.push('Poupando '+v.lim.map(function(x){return qzLab(LIM_L,x).toLowerCase()}).join(' e '));
    if(v.maq&&(S.profile||{}).local==='gym')o.push(v.maq==='maq'?'Mais máquinas':'Mais pesos livres');
    o.push(v.cardio==='sim'?'Com cardio':v.cardio==='nao'?'Sem cardio':'Cardio conforme o objetivo');
  }else{
    o.push(v.ref+' refeições');
    if(v.rest.length)o.push(v.rest.map(function(x){return qzLab(REST_L,x)}).join(', '));
    if(v.econ)o.push('Econômica');
  }
  return o}
function fitCard(k){
  if(!S.profile)return '';
  var ok=qzDone(k),n=qzSteps(k).length;
  return '<div class="card col fit"><div class="row" style="align-items:flex-start"><span class="fiti" aria-hidden="true">'+(k==='tr'?'<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-2 1.5-3 3-3M15 7c0-2-1.5-3-3-3"/></svg>')+'</span>'+
  '<div class="grow col" style="gap:4px"><b class="fitt">'+QZ[k].t+'</b>'+
  (ok?'<div class="fitchips">'+qzSum(k).map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>':
   '<p class="sm mut">'+(k==='tr'?'Responda '+n+' perguntas rápidas e o app monta um treino com o seu foco, sem os exercícios que doem.':'Responda '+n+' perguntas rápidas e o app monta um cardápio com as suas refeições e restrições.')+'</p>')+
  '</div></div><button class="btn'+(ok?'':' pri')+'" data-a="qzopen" data-v="'+k+'">'+(ok?'Mudar respostas':'Responder agora · 1 min')+'</button></div>';
}
function qzHTML(m){
  var st=qzSteps(m.k),x=st[m.s],v=m.a[x.k],multi=!!x.m,last=m.s===st.length-1;
  var on=function(val){return multi?v.indexOf(val)>-1:String(v)===String(val)};
  var aiOwned=m.k==='tr'?(S.plan&&S.plan.by==='claude'):(S.nut&&S.nut.diet&&S.nut.diet.by==='claude');
  return '<div class="col qz"><div class="row between"><span class="kl">'+QZ[m.k].t+'</span><button class="btn sm" data-a="close">Fechar</button></div>'+
  '<div class="qzbar" aria-hidden="true">'+st.map(function(_,i){return '<i'+(i<=m.s?' class="on"':'')+'></i>'}).join('')+'</div>'+
  '<p class="xs mut">Pergunta '+(m.s+1)+' de '+st.length+'</p>'+
  '<h2>'+x.q+'</h2><p class="sm mut">'+x.h+'</p>'+
  '<div class="qzopts" role="group" aria-label="'+esc(x.q)+'">'+x.l.map(function(o){return '<button class="qo'+(on(o[0])?' on':'')+'" aria-pressed="'+on(o[0])+'" data-a="qzt" data-v="'+esc(String(o[0]))+'">'+esc(o[1])+'</button>'}).join('')+
  (x.none?'<button class="qo'+(v.length?'':' on')+'" aria-pressed="'+!v.length+'" data-a="qzt" data-v="__none">'+esc(x.none)+'</button>':'')+'</div>'+
  (multi&&x.m<x.l.length?'<p class="xs mut">'+(v.length>=x.m?'Você já escolheu '+x.m+'. Toque numa escolhida para trocar.':'Até '+x.m+'.')+'</p>':'')+
  (last&&aiOwned?'<p class="xs mut">'+(m.k==='tr'?'O treino atual, montado pela sua IA, será trocado pelo montado pelo app.':'A dieta atual, montada pela sua IA, será trocada pela montada pelo app.')+'</p>':'')+
  '<div class="row">'+(m.s?'<button class="btn" data-a="qzb">Voltar</button>':'')+'<button class="btn pri grow" data-a="qzn">'+(last?QZ[m.k].done:'Próxima')+'</button></div></div>';
}
function qzSave(m){
  var a=m.a,p=Object.assign({},S.profile);
  if(m.k==='tr'){p.foco=a.foco.filter(function(x){return FOCO[x]}).slice(0,2);p.lim=a.lim.filter(function(x){return LIM[x]});p.maq={maq:1,livre:1}[a.maq]?a.maq:'';p.cardio={sim:1,nao:1}[a.cardio]?a.cardio:'auto';p.ajt=1}
  else{p.ref=clamp(+a.ref||4,3,6);p.rest=a.rest.filter(function(x){return REST_L.some(function(r){return r[0]===x})});p.econ=!!+a.econ;p.ajd=1}
  S.profile=p;W('prof',p);
  if(m.k==='tr'){S.plan=gen(p);UI.day=0;savePlan('app')}
  else{var gd=dietGen();if(gd){S.nut.diet=gd;UI.dv=0;UI.dopen=true;saveNut();regDiet('app')}}
}
function viewProfile(){
  var p=S.profile||{sexo:'M',peso:75,alt:175,obj:'hip',nivel:'ini',dias:3,tempo:60,local:'gym'};
  if(UI.pf)p=Object.assign({},p,UI.pf);
  var first=!S.profile;
  var imc=p.peso&&p.alt?(p.peso/Math.pow(p.alt/100,2)).toFixed(1):'';
  var wiz=first&&S.cloud;
  return '<div class="col'+(wiz?' pfwiz'+(UI.pfStep===2?' s2':''):'')+'">'+
  (wiz?'<div class="pfs1"><div class="wzbar" aria-hidden="true"><i class="on"></i><i></i></div><p class="kl">Passo 1 de 2</p><h1>Seus dados</h1><p class="mut sm" style="margin-top:6px">Só neste primeiro acesso. Com eles o app monta seu treino, a carga inicial e a sua dieta.</p></div>'+
   '<div class="pfs2"><div class="wzbar" aria-hidden="true"><i class="on"></i><i class="on"></i></div><p class="kl">Passo 2 de 2</p><h1>Seu treino</h1><p class="mut sm" style="margin-top:6px">Conte como você quer treinar. Dá para mudar tudo depois no perfil.</p></div>':
  '<div><h1>'+(first?'Vamos montar seu treino':'Seu perfil')+'</h1><p class="mut sm" style="margin-top:6px">Os dados abaixo definem exercícios, séries, repetições e a carga inicial sugerida. Tudo fica salvo no app.</p></div>')+
  (first&&!S.cloud?acctCard(true):'')+
  '<div class="card col pfs1">'+
  '<label>Nome (opcional)<input id="pf-nome" value="'+esc(p.nome||'')+'" autocomplete="off"></label>'+
  '<div class="grid2"><label>Sexo'+sel('pf-sexo',[['M','Masculino'],['F','Feminino'],['O','Outro']],p.sexo)+'</label>'+
  '<label>Data de nascimento<input id="pf-nasc"'+pfBad('nasc')+' type="date" min="1930-01-01" max="'+todayKey()+'" value="'+esc(p.nasc||'')+'">'+pfMsg('nasc')+'</label></div>'+
  (p.idade?'<p class="sm mut">Idade: <b>'+p.idade+' anos</b>'+(p.nasc?' (calculada, atualiza sozinha)':' · informe a data de nascimento para o app calcular sozinho')+'</p>':'')+
  '<div class="grid2"><label>Peso (kg)<input id="pf-peso"'+pfBad('peso')+' type="number" inputmode="decimal" min="30" max="250" step="0.1" value="'+esc(p.peso)+'">'+pfMsg('peso')+'</label>'+
  '<label>Altura (cm)<input id="pf-alt"'+pfBad('alt')+' type="number" inputmode="numeric" min="120" max="230" value="'+esc(p.alt)+'">'+pfMsg('alt')+'</label></div>'+
  (imc?'<p class="sm mut">IMC atual: <b>'+imc+'</b></p>':'')+
  (wiz?'</div><div class="card col pfs2">':'')+
  '<label>Objetivo'+sel('pf-obj',[['hip','Ganhar massa (hipertrofia)'],['forca','Ganhar força'],['emag','Emagrecer'],['saude','Saúde e condicionamento']],p.obj)+'</label>'+
  '<div class="grid2"><label>Nível'+sel('pf-nivel',[['ini','Iniciante'],['int','Intermediário'],['avc','Avançado']],p.nivel)+'</label>'+
  '<label>Dias por semana'+sel('pf-dias',[[2,'2 (AB)'],[3,'3 (ABC)'],[4,'4 (ABCD)'],[5,'5 (ABCDE)'],[6,'6 (ABCDEF)']],p.dias)+'</label></div>'+
  '<div class="grid2"><label>Tempo por treino'+sel('pf-tempo',[[45,'45 min'],[60,'60 min'],[90,'90 min']],p.tempo)+'</label>'+
  '<label>Onde treina'+sel('pf-local',[['gym','Academia completa'],['home','Halteres e banco'],['body','Peso do corpo']],p.local)+'</label></div>'+
  '<label>Água por toque (ml)<input id="pf-copo"'+pfBad('copo')+' type="number" inputmode="numeric" min="0" max="2000" step="10" value="'+esc(UI.pf&&'copo' in UI.pf?UI.pf.copo:copoMl())+'">'+pfMsg('copo')+'</label>'+
  '<p class="xs mut" style="margin-top:-4px">Quanto o botão de água soma a cada toque, de 0 a 2000 ml. Use o tamanho do seu copo ou garrafa. Com 0, o botão rápido some da tela inicial.</p>'+
  '</div>'+
  (first?'':wtCard(p))+
  '<p class="xs mut'+(wiz?' pfs2':'')+'">As cargas são estimativas gerais para a primeira semana. Comece leve, ajuste pela sua sensação e procure um profissional se tiver dor ou lesão.</p>'+
  (UI.err?'<p class="sm" style="color:var(--warn)">'+esc(UI.err)+'</p>':'')+
  (wiz?'<div class="col pfs1"><button class="btn pri lg" data-a="pfstep" data-v="2">Continuar</button><button class="btn sm ghost" data-a="logout">Entrar com outro e-mail</button></div>'+
   '<div class="col pfs2"><button class="btn pri lg" data-a="saveprofile" data-gen="1">Montar meu treino</button><button class="btn sm ghost" data-a="pfstep" data-v="1">Voltar</button></div>':
   first?'<button class="btn pri lg" data-a="saveprofile" data-gen="1">Montar meu treino</button>':
   '<div class="col"><button class="btn pri lg" data-a="saveprofile" data-gen="1">Salvar e remontar o plano</button><button class="btn lg" data-a="saveprofile" data-gen="0">Salvar só o perfil</button></div>')+
  (first?'':themeCard()+aiCard()+remCard()+acctCard(false)+backupCard()+saudeCard())+
  '</div>';
}
/* ---------- Lembrete de treino (web push gratuito do próprio navegador) ----------
   O servidor guarda só o endereço de push deste aparelho e as horas em UTC. Nada de fuso ou localização. */
var DSEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function remOk(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function remCfg(){var r=lsAll().rem;r=r&&typeof r==='object'?r:{};return {on:!!r.on,dias:Array.isArray(r.dias)?r.dias.filter(function(d){return d>=0&&d<=6}):[1,3,5],hora:r.hora>=5&&r.hora<=23?+r.hora:18,ep:r.ep||'',off:r.off}}
function remSlots(c){var off=new Date().getTimezoneOffset(),o={};c.dias.forEach(function(d){var m=(d*24+c.hora)*60+off;m=((m%10080)+10080)%10080;o[Math.floor(m/60)]=1});return Object.keys(o).map(Number)}
function b64uBytes(s){var b=atob(String(s).replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((String(s).length+3)%4)),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function remCard(){
  var c=UI.rem||(UI.rem=remCfg()),msg=UI.remMsg?'<p class="sm" role="status">'+esc(UI.remMsg)+'</p>':'';
  var head='<b>Lembrete de treino</b><p class="sm mut">Um aviso no celular nos dias e na hora que você escolher. Se você já treinou nas últimas horas, ele não toca.</p>';
  if(!remOk())return '<div class="card col">'+head+'<p class="sm">Este navegador não recebe avisos. No iPhone, adicione o app à tela de início e abra por lá.</p></div>';
  if(!S.uid)return '<div class="card col">'+head+'<p class="sm">Entre no app com seu e-mail para ligar o lembrete.</p></div>';
  if(Notification.permission==='denied')return '<div class="card col">'+head+'<p class="sm">As notificações do app estão bloqueadas neste celular. Libere nas configurações do navegador e volte aqui.</p></div>';
  return '<div class="card col">'+head+
  '<div class="chips" role="group" aria-label="Dias">'+DSEM.map(function(n,i){return '<button class="chip'+(c.dias.indexOf(i)>=0?' on':'')+'" data-a="remdia" data-v="'+i+'" aria-pressed="'+(c.dias.indexOf(i)>=0)+'">'+n+'</button>'}).join('')+'</div>'+
  '<label>Horário'+sel('rem-hora',Array.from({length:19},function(_,i){return [i+5,(i+5)+':00']}),c.hora)+'</label>'+msg+
  '<div class="row wrap"><button class="btn pri grow" data-a="remon">'+(c.on?'Salvar horários':'Ligar lembrete')+'</button>'+(c.on?'<button class="btn" data-a="remoff">Desligar</button>':'')+'</div>'+
  (c.on?'<p class="xs mut">Ligado neste celular.</p>':'')+'</div>';
}
function remCall(body){var sb=sbClient();if(!sb)return Promise.reject(new Error('off'));return sb.functions.invoke('lembrete',{body:body}).then(function(r){if(r.error)throw r.error;return r.data})}
function remOn(quiet){
  var c=UI.rem||remCfg();if(!c.dias.length){UI.remMsg='Escolha pelo menos um dia.';render();return Promise.resolve()}
  if(!quiet){UI.remMsg='Ligando…';render()}
  var reg;
  return Notification.requestPermission().then(function(p){if(p!=='granted')throw new Error('perm');return navigator.serviceWorker.ready})
  .then(function(r){reg=r;return reg.pushManager.getSubscription()})
  .then(function(sub){return sub||remCall({acao:'chave'}).then(function(d){return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uBytes(d.k)})})})
  .then(function(sub){return remCall({acao:'assinar',endpoint:sub.endpoint,slots:remSlots(c)}).then(function(){c.on=true;c.ep=sub.endpoint;c.off=new Date().getTimezoneOffset();lsPut('rem',c);UI.rem=c;if(!quiet){UI.remMsg='Lembrete ligado: '+c.dias.slice().sort().map(function(d){return DSEM[d]}).join(', ')+' às '+c.hora+':00.';render()}})})
  .catch(function(e){if(quiet)return;UI.remMsg=e&&e.message==='perm'?'O celular não liberou as notificações. Toque em Permitir quando ele perguntar.':'Não consegui ligar o lembrete agora. Tente de novo em instantes.';render()});
}
function remOff(){
  var c=UI.rem||remCfg(),ep=c.ep;c.on=false;c.ep='';lsPut('rem',c);UI.rem=c;UI.remMsg='Lembrete desligado.';render();
  var p=ep?remCall({acao:'cancelar',endpoint:ep}).catch(function(){}):Promise.resolve();
  return p.then(function(){return navigator.serviceWorker&&navigator.serviceWorker.ready}).then(function(reg){return reg&&reg.pushManager.getSubscription()}).then(function(sub){return sub&&sub.unsubscribe()}).catch(function(){});
}
/* ao entrar: se o fuso do celular mudou, regrava os horários em UTC sem perguntar nada */
function remResync(){try{var c=remCfg();if(c.on&&remOk()&&Notification.permission==='granted'&&c.off!==new Date().getTimezoneOffset()){UI.rem=c;remOn(true)}}catch(e){}}
/* ---------- Saúde do app (só aparece para quem administra o app; quem confere é o servidor) ----------
   Só números somados, calculados na hora em que o painel abre. Nada de nome, e-mail ou localização.
   Para as outras contas o servidor devolve vazio e o cartão nem aparece. */
var SFN=[['academias','Busca de academias'],['mcp','Conector de IA'],['lembrete','Lembrete de treino']];
function admCheck(force){if(!S.uid||!navigator.onLine||(!force&&UI.adm!==undefined))return;var sb=sbClient();if(!sb)return;var uid=S.uid;if(!force)UI.adm=null;
  if(UI.modal&&UI.modal.t==='saude')UI.modal.busy=true;
  sb.rpc('painel_saude').then(function(r){if(S.uid!==uid)return;UI.adm=!r.error&&r.data&&typeof r.data==='object'?r.data:false;var m=UI.modal;if(m&&m.t==='saude')m.busy=false;if(UI.tab==='perfil'||m)render()},
    function(){if(S.uid!==uid)return;var m=UI.modal;if(m&&m.t==='saude'){m.busy=false;m.off=true;render()}else UI.adm=false})}
function saudeCard(){admCheck();if(!UI.adm||typeof UI.adm!=='object')return '';
  return '<div class="card col"><b>Saúde do app</b><p class="sm mut">Só você vê este cartão. Usuários, banco de dados e falhas das funções, em números somados.</p><button class="btn" data-a="saude">Abrir painel</button></div>'}
function mb(b){return (b/1048576).toLocaleString('pt-BR',{maximumFractionDigits:b<10485760?1:0})+' MB'}
function saudeHTML(m){
  var d=UI.adm&&typeof UI.adm==='object'?UI.adm:null;
  var h='<div class="col"><div class="row between"><h2>Saúde do app</h2><button class="btn sm" data-a="close">Fechar</button></div>';
  if(!d)return h+'<p class="sm">Não consegui ler o painel agora. Tente de novo com internet.</p></div>';
  var pct=d.limite_bytes?d.banco_bytes/d.limite_bytes*100:0,hoje=String(d.hoje||''),fs=Array.isArray(d.funcoes)?d.funcoes:[];
  var dias=[];try{var b=new Date(hoje+'T12:00:00Z');for(var i=6;i>=0;i--){var x=new Date(b.getTime()-i*864e5);dias.push(x.toISOString().slice(0,10))}}catch(e){}
  var errHoje=0,okHoje=0;fs.forEach(function(f){if(f.dia===hoje){errHoje+=+f.erro||0;okHoje+=+f.ok||0}});
  var alerta=pct>=80?'O banco passou de 80% do limite grátis.':errHoje&&errHoje>=okHoje?'Hoje as funções falharam mais do que acertaram.':errHoje?'Houve '+errHoje+' falha'+(errHoje>1?'s':'')+' hoje nas funções.':'';
  var em='';try{em=new Date(d.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}catch(e){}
  h+='<p class="xs mut">Calculado agora'+(em?', às '+em:'')+'. Só números somados, nada de nome, e-mail ou localização.</p>'+
  '<div class="card sdst'+(alerta?' warn':'')+'"><b>'+(alerta?'Atenção':'Tudo certo')+'</b><span class="sm">'+(alerta||'Banco folgado e nenhuma falha hoje.')+'</span></div>'+
  '<p class="kl">Usuários</p><div class="kpis grid3">'+kpi('Contas',fmt(d.contas),d.novas_7d?'+'+d.novas_7d+' em 7 dias':'nenhuma nova em 7 dias')+kpi('Ativos hoje',fmt(d.ativos_1d),'últimas 24 h')+kpi('Ativos 7 dias',fmt(d.ativos_7d),fmt(d.ativos_30d)+' em 30 dias')+'</div>'+
  '<p class="xs mut">Ativo é quem entrou no app ou salvou algo no período.</p>'+
  '<p class="kl">Banco de dados</p><div class="card col"><div class="row between"><b>'+mb(d.banco_bytes)+'</b><span class="sm mut">de '+mb(d.limite_bytes)+' grátis</span></div>'+
  '<div class="bar sdbar" role="img" aria-label="'+pct.toFixed(1).replace('.',',')+'% usado"><i style="width:'+Math.max(1,Math.min(100,pct)).toFixed(1)+'%"></i></div>'+
  '<div class="sdtab">'+Object.keys(d.tabelas||{}).map(function(k){return '<span class="sm">'+esc(k)+'</span><b class="sm">'+fmt(+d.tabelas[k]||0)+'</b>'}).join('')+'</div></div>'+
  '<p class="kl">Funções do servidor, últimos 7 dias</p><div class="card col">'+SFN.map(function(n){
    var por={};fs.forEach(function(f){if(f.funcao===n[0])por[f.dia]=f});var mx=1;dias.forEach(function(dd){var f=por[dd];if(f)mx=Math.max(mx,(+f.ok||0)+(+f.erro||0))});
    var t=por[hoje]||{ok:0,erro:0},tot=dias.reduce(function(a,dd){var f=por[dd];return a+(f?(+f.ok||0)+(+f.erro||0):0)},0);
    return '<div class="sdfn"><div class="row between"><b class="sm">'+n[1]+'</b><span class="xs'+(t.erro?' sdbad':' mut')+'">Hoje: '+fmt(t.ok)+' ok'+(t.erro?', '+fmt(t.erro)+' falha'+(t.erro>1?'s':''):'')+'</span></div>'+
    '<div class="sdbars" aria-hidden="true">'+dias.map(function(dd){var f=por[dd]||{ok:0,erro:0},ok=+f.ok||0,er=+f.erro||0;
      return '<span title="'+dd.slice(8,10)+'/'+dd.slice(5,7)+'"><i class="o" style="height:'+(ok/mx*100).toFixed(0)+'%"></i><i class="e" style="height:'+(er/mx*100).toFixed(0)+'%"></i></span>'}).join('')+'</div>'+
    (tot?'':'<p class="xs mut">Sem chamadas nos últimos 7 dias.</p>')+'</div>'}).join('')+
  '<p class="xs mut">Verde é sucesso, vermelho é falha. O contador guarda só 7 dias e se apaga sozinho.</p></div>'+
  '<p class="xs mut">Tráfego e velocidade das funções ficam no painel do próprio Supabase, que também é grátis.</p>'+
  '<div class="row wrap"><button class="btn grow" data-a="saudeup"'+(m.busy?' disabled':'')+'>'+(m.busy?'Atualizando…':'Atualizar')+'</button>'+
  '<a class="btn grow" href="https://supabase.com/dashboard/project/ofdavkuuufmqrrnarnjq/reports" target="_blank" rel="noopener noreferrer">Abrir o Supabase</a></div>'+
  (m.off?'<p class="sm" role="status">Não consegui atualizar agora. Os números acima são da última leitura.</p>':'')+'</div>';
  return h;
}
/* ---------- Backup: exportar e importar os dados deste aparelho ---------- */
function backupCard(){
  return '<div class="card col"><b>Backup dos seus dados</b><p class="sm mut">Tudo fica salvo neste aparelho. Exporte um arquivo para guardar ou levar para outro celular, e importe para restaurar.</p>'+
  (UI.imp?'<div class="col"><p class="sm">Importar troca todos os perfis, planos e histórico deste aparelho pelos do arquivo. Isso não pode ser desfeito.</p><div class="row"><button class="btn pri grow" data-a="impyes">Importar agora</button><button class="btn grow" data-a="impno">Cancelar</button></div></div>':
  '<div class="row wrap"><button class="btn sm" data-a="export">Exportar meus dados</button><label class="btn sm" style="cursor:pointer">Importar backup<input id="imp-file" type="file" accept="application/json,.json" hidden></label></div>')+'</div>';
}
function exportData(){
  try{var dat=JSON.parse(localStorage.getItem(LS)||'{}');delete dat.gps;delete dat.ref;/* a localização fica só no aparelho, nunca no backup */var blob=new Blob([JSON.stringify({app:'meu-treino',v:2,at:new Date().toISOString(),data:dat},null,1)],{type:'application/json'});
    var u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download='meu-treino-backup-'+todayKey()+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
  catch(e){UI.err='Não consegui gerar o arquivo de backup.';render()}
}
function importData(file){
  if(file.size>5e6){UI.err='Arquivo grande demais para ser um backup do app.';render();return}
  file.text().then(function(t){var j=JSON.parse(t),d=j&&j.app==='meu-treino'&&j.data?j.data:j;
    if(!d||typeof d!=='object'||!d.meta||!Array.isArray(d.meta.profiles))throw new Error('fmt');
    UI.imp=JSON.stringify(d);UI.err='';render()}).catch(function(){UI.err='Esse arquivo não é um backup do Meu Treino.';render()});
}
/* ---------- Início: KPIs e academias ---------- */
function wkStart(t){var d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()}
function stats(){
  var ss=S.sessions,now=Date.now(),w0=wkStart(now),W=7*864e5;
  var inWk=function(a){return ss.filter(function(x){return x.d>=a&&x.d<a+W})};
  var cnt=function(i){return inWk(w0-i*W).length};
  var cur=inWk(w0),prev=inWk(w0-W);
  var sum=function(a,f){return a.reduce(function(t,x){return t+f(x)},0)};
  var weeks=[];for(var i=3;i>=0;i--)weeks.push({n:cnt(i),cur:i===0});
  var streak=0,k=cnt(0)>0?0:1;while(k<60&&cnt(k)>0){streak++;k++}
  var dur=ss.filter(function(x){return x.dur>0}).slice(0,10);
  var pr=null;ss.forEach(function(x){(x.ex||[]).forEach(function(e){(e.s||[]).forEach(function(q){if(q.w>0&&(!pr||q.w>pr.w))pr={w:q.w,n:e.n}})})});
  var NG={};EX.forEach(function(e){if(!NG[e.n])NG[e.n]=e.g});
  var mg={};cur.forEach(function(x){(x.ex||[]).forEach(function(e){var g=e.g||NG[e.n];if(g)mg[g]=(mg[g]||0)+(e.s||[]).length})});
  var days={};cur.forEach(function(x){days[(new Date(x.d).getDay()+6)%7]=1});
  return {wk:cur.length,vol:sum(cur,function(x){return x.vol||0}),pvol:sum(prev,function(x){return x.vol||0}),sets:sum(cur,function(x){return x.sets||0}),
    weeks:weeks,streak:streak,avgDur:dur.length?Math.round(sum(dur,function(x){return x.dur})/dur.length/60000):null,pr:pr,
    mg:Object.keys(mg).map(function(g){return [g,mg[g]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,6),days:days,last:ss[0]||null};
}
function nextDayIdx(){
  if(!S.plan)return -1;var last=S.sessions[0];if(!last)return 0;
  var i=-1;S.plan.days.forEach(function(d,j){if(d.name===last.day)i=j});
  return i<0?0:(i+1)%S.plan.days.length;
}
function estMin(d){return Math.max(10,Math.round(d.items.reduce(function(a,it){return a+it.sets*(setSec(it)+it.rest)},0)/60/5)*5)}
function ring(frac,big,sub){
  var c=2*Math.PI*26;
  return '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style="flex:none"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--card2)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="butt" stroke-dasharray="'+(c*Math.min(1,frac)).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle" style="font:700 18px var(--fd);fill:var(--fg)">'+big+'</text></svg>';
}
/* anilha com a letra do treino; cada dia tem a cor de uma anilha */
var PLATE=[['#d62a1f','#ffffff'],['#f2c230','#121212'],['#2b8a3e','#ffffff'],['#f4f3ef','#121212'],['#26282c','#ffffff']];
function plateSVG(letter,i,size){
  var c=PLATE[(i||0)%PLATE.length];
  return '<svg class="plate" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" aria-hidden="true">'+
    '<circle cx="50" cy="50" r="48" fill="'+c[0]+'"/>'+
    '<circle cx="50" cy="50" r="47" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="70 300" transform="rotate(200 50 50)"/>'+
    '<circle cx="50" cy="50" r="38" fill="none" stroke="'+c[1]+'" stroke-opacity=".28" stroke-width="2"/>'+
    '<text x="50" y="52" text-anchor="middle" dominant-baseline="central" fill="'+c[1]+'">'+esc(String(letter).slice(0,2))+'</text></svg>';
}
/* ---------- Mapa de calor dos músculos (desenho próprio do app) ---------- */
/* exercícios compostos também trabalham músculos de apoio; o peso diz quanto conta para cada um */
var APOIO={peito:{triceps:.5,ombros:.35},costas:{biceps:.5},ombros:{triceps:.35},quadriceps:{gluteos:.5,posterior:.25},posterior:{gluteos:.5,costas:.2},gluteos:{posterior:.35},triceps:{peito:.35,ombros:.25},biceps:{costas:.35}};
var APOIO_ID={terra:{posterior:.6,gluteos:.6},'terra-sumo':{gluteos:.6,quadriceps:.4},'remada-alta':{costas:.4},pike:{triceps:.35},'abd-roda':{ombros:.2}};
var MAPA_G=['peito','costas','ombros','biceps','triceps','abdomen','quadriceps','posterior','gluteos','panturrilha'];
function gruposDe(id,g,t){
  var o={};if(!g||g==='cardio'||!GL[g])return o;o[g]=1;
  if(t==='c'){var a=APOIO_ID[id]||APOIO[g]||{};Object.keys(a).forEach(function(k){if(k!==g)o[k]=(o[k]||0)+a[k]})}
  return o;
}
/* plano: séries por semana de cada músculo, com o plano inteiro repetido nos dias por semana do perfil */
function mapaPlano(){
  var r={},pl=S.plan;if(!pl||!pl.days||!pl.days.length)return r;
  var f=((S.profile&&S.profile.dias)||pl.days.length)/pl.days.length;
  pl.days.forEach(function(d){(d.items||[]).forEach(function(it){
    if(tk(it)==='min')return;var x=rx(it),gs=gruposDe(x.id,x.g,x.t);
    Object.keys(gs).forEach(function(k){r[k]=(r[k]||0)+it.sets*gs[k]*f});
  })});
  return r;
}
/* semana (de segunda até hoje): carga × repetições de verdade; sem carga conta parte do peso do corpo */
function mapaSemana(){
  var vol={},ser={},w0=wkStart(Date.now()),bw=(S.profile&&+S.profile.peso)||70,n=0;
  S.sessions.forEach(function(x){if(!x||x.d<w0)return;n++;(x.ex||[]).forEach(function(e){
    if(e.u==='min')return;var b=EXBY[e.id]||{},g=e.g||b.g,gs=gruposDe(e.id,g,b.t||'i');
    (e.s||[]).forEach(function(q){
      var reps=e.u==='s'?10:(+q.r||0),carga=(+q.w>0?+q.w:bw*.6),v=reps*carga;
      Object.keys(gs).forEach(function(k){vol[k]=(vol[k]||0)+v*gs[k];ser[k]=(ser[k]||0)+gs[k]});
    });
  })});
  return {vol:vol,ser:ser,n:n};
}
function heatOf(v){var mx=0,o={};MAPA_G.forEach(function(g){if((v[g]||0)>mx)mx=v[g]});MAPA_G.forEach(function(g){o[g]=mx?(v[g]||0)/mx:0});return o}
function heatFill(t){
  if(!(t>0))return 'fill:var(--card2)';t=Math.max(.12,Math.min(1,t));
  var a=[242,211,90],b=[242,144,31],c=[230,58,46],k=t<.5?t/.5:(t-.5)/.5,p=t<.5?a:b,q=t<.5?b:c;
  return 'fill:rgb('+p.map(function(x,i){return Math.round(x+(q[i]-x)*k)}).join(',')+')';
}
var BODY={
 f:[['','M60,34 L49,36 C41,37 35,39 32,45 L33,62 L37,80 L39,98 L42,108 L60,111 Z',1],['','M53,27 L67,27 L68,37 L52,37 Z',0],['','E60,17,10,12',0],
  ['','M32.5,57 C28.5,65 26.5,75 27,85 C25,94 23,104 21,113 L27,115 C30,106 33,96 35,86 C36.5,76 36.5,66 34.5,58 Z',1],
  ['','M42,104 C38,116 36,134 37,150 C38,160 40,166 41,172 C39,184 39,196 41,208 L49,208 C50,196 51,184 51,172 C52,166 54,158 56,148 C58,135 59.5,120 60,108 Z',1],
  ['','E23.5,120,3.8,6',1],['','M40,210 L49,210 L51,219 L37,219 Z',1],
  ['ombros','M48,37 C40,36 33,39 30,46 C29,52 30,57 32,60 C34,54 38,48 44,44 Z',1],
  ['peito','M58.5,41 L47,43 C41,47 37,53 37.5,59 C43,63 52,63.5 58.5,61.5 Z',1],
  ['biceps','M31,62 C28,68 27,76 28,83 C31,84.5 34,84 35,82 C36,74 35.5,67 33.5,61 Z',1],
  ['abdomen','R50.5,66,7.5,8.5',1],['abdomen','R50.5,76,7.5,8.5',1],['abdomen','R50.5,86,7.5,10',1],['abdomen','M48.5,66 C44,72 42,82 43,95 L48.5,100 Z',1],
  ['quadriceps','M46,110 C40,114 37,125 37,138 C37.5,148 40,155 43,158 L50.5,158 C53.5,148 56.5,134 57.5,119 L58.5,112 Z',1],
  ['panturrilha','M42,171 C40,181 40,193 42,205 L46.5,207 C49,196 50,184 49.5,171 Z',1]],
 b:[['','M60,34 L49,36 C41,37 35,39 32,45 L33,62 L37,80 L39,98 L42,104 L60,105 Z',1],['','M53,27 L67,27 L68,37 L52,37 Z',0],['','E60,17,10,12',0],
  ['','M32.5,57 C28.5,65 26.5,75 27,85 C25,94 23,104 21,113 L27,115 C30,106 33,96 35,86 C36.5,76 36.5,66 34.5,58 Z',1],
  ['','M42,104 C38,116 36,134 37,150 C38,160 40,166 41,172 C39,184 39,196 41,208 L49,208 C50,196 51,184 51,172 C52,166 54,158 56,148 C58,135 59.5,120 60,108 Z',1],
  ['','E23.5,120,3.8,6',1],['','M40,210 L49,210 L51,219 L37,219 Z',1],
  ['costas','M60,29 L53,32 C47,35 41,37 37,39 L47,45 L59.2,64 Z',1],
  ['ombros','M44,39.5 C38,38 32,41 30,47 C29,53 30,57 32,60 C34,54 38,48 44,45 Z',1],
  ['costas','M46.5,47 C40,50 36.5,56 36.5,62 C38,72 42,82 47.5,91 L54.5,84 L57,67 Z',1],
  ['costas','M58.8,68 L56,86 L52,95 L52,104 L58.8,104 Z',1],
  ['triceps','M31,62 C28,68 27,76 28,83 C31,84.5 34,84 35,82 C36,74 35.5,67 33.5,61 Z',1],
  ['gluteos','M59,107 C52,105 44,107 42,115 C41,123 44,130 51,131.5 C55.5,132 59,129 59,124 Z',1],
  ['posterior','M44,134 C40,140 38.5,150 39.5,160 L50,162 C53.5,152 56.5,142 57.5,134 Z',1],
  ['panturrilha','M42,168 C38,176 38,188 40.5,199 L47,201 C50,191 51,179 49.5,168 Z',1]]};
/* corpo feminino: ombros mais estreitos, cintura e quadril, cabelo; mesmos músculos */
var BODY_F={"f":[["h","M60,4C49,4,46.5,13,47.5,22C48,28,46.8,33,48.6,37L53.2,35C51.5,28,51.5,22,52.5,18Z",1],["","M60,34L52.1,36C46,37,41.7,39,39.4,44L41.5,58C43.1,66,45.4,72,46.8,78C45.2,86,41.1,94,38.2,102L41.5,110L60,112Z",1],["","M54.5,27L65.5,27L65.3,37L54.7,37Z",0],["","E60,17,9,11.5",0],["h","M60,4.5C53,4.5,49.5,8,49.5,13C53,9.5,57,9,60,9Z",1],["","M39.7,56C36.8,64,35.6,74,35.6,84C33.9,93,32.3,103,31.5,112L35.6,114C37.6,105,39.7,95,41.3,85C42.5,75,42.5,65,41.3,57Z",1],["","M39.5,104C36.2,118,37.3,136,39.8,150C40.7,160,42.4,166,43.3,172C42.1,184,42.6,196,44.3,208L50.5,208C51.3,196,52.1,184,52.1,172C52.9,166,54.6,158,56.2,148C57.8,135,59.5,122,60,112Z",1],["","E32.3,119,3,5.5",1],["","M43.9,210L50.5,210L51.8,218L41.9,218Z",1],["ombros","M51.2,37C45.5,36.5,40.8,39,39,45C38.5,50,39.5,55,41.1,58C41.8,53,44.3,48,48.4,44.5Z",1],["peito","M58.7,44L50.6,45.5C45.5,48,43,53,43.9,58.5C45.9,63.5,50.8,65.5,54.6,64.5C56.9,64,58.4,62.5,58.8,61Z",1],["biceps","M39.8,60C37.8,66,36.9,74,37.3,81C39.4,82.5,41.4,82,42.3,80C43.1,72,42.7,66,41.4,59.5Z",1],["abdomen","R53.4,68,5.1,8",1],["abdomen","R53.7,77.5,4.9,8",1],["abdomen","R52.8,87,5.6,9",1],["abdomen","M51.7,68C50,74,49.1,82,47.7,94L50.4,99Z",1],["quadriceps","M45.2,112C40.7,117,39.5,128,40.6,140C41.5,149,43.2,155,45.3,158L51.6,158C54.1,148,56.5,135,57.3,121L58.6,114Z",1],["panturrilha","M44.6,171C43.4,181,43.4,193,45.1,205L48.9,207C50.5,196,51.3,184,50.8,171Z",1]],"b":[["","M60,34L52.1,36C46,37,41.7,39,39.4,44L41.5,58C43.1,66,45.4,72,46.8,78C45.2,86,41.1,94,38.7,100L41.4,104L60,105Z",1],["","M54.5,27L65.5,27L65.3,37L54.7,37Z",0],["","E60,17,9,11.5",0],["h","M60,4C48,4,46,14,47,24C47,30,47.4,35,49.6,40L60,41Z",1],["","M39.7,56C36.8,64,35.6,74,35.6,84C33.9,93,32.3,103,31.5,112L35.6,114C37.6,105,39.7,95,41.3,85C42.5,75,42.5,65,41.3,57Z",1],["","M39.5,104C36.2,118,37.3,136,39.8,150C40.7,160,42.4,166,43.3,172C42.1,184,42.6,196,44.3,208L50.5,208C51.3,196,52.1,184,52.1,172C52.9,166,54.6,158,56.2,148C57.8,135,59.5,122,60,112Z",1],["","E32.3,119,3,5.5",1],["","M43.9,210L50.5,210L51.8,218L41.9,218Z",1],["costas","M60,41L54.8,40C50.4,39,46,38.5,42.6,40L50.2,46L59.4,62Z",1],["ombros","M47.8,39.5C43.4,38.5,39.6,41,38.7,46.5C38.7,51,39.5,55,41.1,58C41.8,53,44.3,48,48.4,45Z",1],["costas","M49.8,47.5C45.3,50,43.2,55,43.7,61C45.3,68,47.1,74,50.5,80L55.9,80L57.7,66Z",1],["costas","M59.1,66L57.2,82L54.5,90L53.8,100L58.9,100Z",1],["triceps","M39.8,60C37.8,66,36.9,74,37.3,81C39.4,82.5,41.4,82,42.3,80C43.1,72,42.7,66,41.4,59.5Z",1],["gluteos","M59.1,103C51.9,101,42.3,104,40.2,113C39.6,122,43.2,131,50.8,133C55.6,133.5,59.1,130,59.1,125Z",1],["posterior","M44.3,136C41.5,142,41.1,151,42.4,160L51.2,162C54.1,152,56.6,143,57.4,136Z",1],["panturrilha","M44.5,168C41.7,176,41.7,188,43.9,199L48.8,201C51.3,191,52.1,179,50.8,168Z",1]]};
function bodySVG(side,heat,label){
  var h='',B=(S.profile&&S.profile.sexo==='F')?BODY_F:BODY;B[side].forEach(function(p){
    var st=(p[0]==='h'?'fill:var(--bd)':p[0]?heatFill(heat[p[0]]):'fill:var(--card2)')+';stroke:var(--card);stroke-width:.8',d=p[1],a=d.slice(1).split(','),one;
    if(d[0]==='E')one='<ellipse cx="'+a[0]+'" cy="'+a[1]+'" rx="'+a[2]+'" ry="'+a[3]+'" style="'+st+'"/>';
    else if(d[0]==='R')one='<rect x="'+a[0]+'" y="'+a[1]+'" width="'+a[2]+'" height="'+a[3]+'" rx="2.2" style="'+st+'"/>';
    else one='<path d="'+d+'" style="'+st+'"/>';
    h+=one;if(p[2])h+='<g transform="matrix(-1 0 0 1 120 0)">'+one+'</g>';
  });
  return '<svg viewBox="16 2 88 222" class="corpo" role="img" aria-label="'+esc(label)+'">'+h+'</svg>';
}
function nomesG(a){a=a.map(function(g){return GL[g]});return a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a[0]||''}
function mapaCard(){
  if(!S.plan||!S.plan.days||!S.plan.days.length)return '';
  var pp=mapaPlano(),sw=mapaSemana(),hp=heatOf(pp),hs=heatOf(sw.vol),side=UI.mapSide||'f';
  var noPlano=MAPA_G.filter(function(g){return pp[g]>0});
  if(!noPlano.length)return '';
  var ord=noPlano.slice().sort(function(a,b){return pp[b]-pp[a]});
  var fora=MAPA_G.filter(function(g){return !(pp[g]>0)});
  var mais=ord.slice(0,2),menos=fora.length?[]:ord.slice(-2).reverse();
  var faltou=sw.n?noPlano.filter(function(g){return !(sw.vol[g]>0)}):[];
  var lab=side==='f'?'de frente':'de costas',fmt=function(v){return v>=.5?String(Math.round(v)):'–'};
  var h='<div class="card col mapa"><div class="row between"><h3>Mapa dos músculos</h3><div class="seg">'+
    '<button class="chip sm'+(side==='f'?' on':'')+'" data-a="mapside" data-v="f" aria-pressed="'+(side==='f')+'">Frente</button>'+
    '<button class="chip sm'+(side==='b'?' on':'')+'" data-a="mapside" data-v="b" aria-pressed="'+(side==='b')+'">Costas</button></div></div>'+
    '<div class="corpos"><figure>'+bodySVG(side,hp,'Plano da semana, '+lab)+'<figcaption><b>Seu plano</b><span class="xs mut">o treino montado</span></figcaption></figure>'+
    '<figure>'+bodySVG(side,hs,'Feito nesta semana, '+lab)+'<figcaption><b>Esta semana</b><span class="xs mut">'+(sw.n?'carga e repetições feitas':'nenhum treino ainda')+'</span></figcaption></figure></div>'+
    '<div class="heatleg"><span class="xs mut">pouco</span><i></i><span class="xs mut">muito</span></div><div class="col" style="gap:6px">'+
    '<p class="sm"><b>Mais trabalhado no plano:</b> '+nomesG(mais)+'</p>'+
    (fora.length?'<p class="sm"><b>Fora do plano:</b> '+nomesG(fora)+'</p>':'<p class="sm"><b>Menos trabalhado no plano:</b> '+nomesG(menos)+'</p>')+
    (faltou.length?'<p class="sm"><b>Ainda falta nesta semana:</b> '+nomesG(faltou)+'</p>':'')+'</div>'+
    '<details><summary class="sm">Ver por músculo</summary><table class="mtab"><thead><tr><th>Músculo</th><th>Plano</th><th>Semana</th></tr></thead><tbody>'+
    MAPA_G.slice().sort(function(a,b){return (pp[b]||0)-(pp[a]||0)}).map(function(g){return '<tr><td>'+GL[g]+'</td><td>'+fmt(pp[g])+'</td><td>'+fmt(sw.ser[g])+'</td></tr>'}).join('')+
    '</tbody></table><p class="xs mut">Séries por semana. Exercícios compostos contam em parte para os músculos de apoio, como o tríceps no supino.</p></details></div>';
  return h;
}
function kpi(l,v,s,extra){return '<div class="kpi"><div class="kl">'+l+'</div>'+(extra||'<div class="kv">'+v+'</div>')+'<div class="ks">'+s+'</div></div>'}
function imcInfo(p){
  if(!p||!p.peso||!p.alt)return null;
  var v=p.peso/Math.pow(p.alt/100,2),c='';
  if(p.idade>=18)c=v<18.5?'abaixo do peso':v<25?'faixa normal':v<30?'sobrepeso':'obesidade';
  return {v:v.toFixed(1),c:c};
}
var DIAS=['S','T','Q','Q','S','S','D'];
function wtSub(imc){
  var n=S.wt.length,l=S.wt[n-1],pv=S.wt[n-2],t='';
  if(pv)t=fmtDelta(l.w-pv.w)+' desde '+fmtDK(pv.d);else t='registre no perfil para acompanhar';
  return (imc?'IMC '+String(imc.v).replace('.',',')+' · ':'')+t;
}
function wtCardHome(){
  var n=S.wt.length;if(n<2)return '';
  var f=S.wt[0],l=S.wt[n-1],mn=Math.min.apply(null,S.wt.map(function(x){return x.w})),mx=Math.max.apply(null,S.wt.map(function(x){return x.w}));
  return '<div class="card col"><div class="row between"><h3>Evolução do peso</h3><span class="sm mut">'+n+' registros</span></div>'+wtSpark()+
  '<div class="row between sm"><span class="mut">Desde '+fmtDK(f.d)+'</span><b>'+fmtDelta(l.w-f.w)+'</b></div><div class="row between xs mut"><span>Mínimo '+fmtKg(mn)+' kg</span><span>Máximo '+fmtKg(mx)+' kg</span></div></div>';
}
function viewHome(){
  var p=S.profile||{},st=stats(),pl=S.plan,hr=new Date().getHours();
  var gr=hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
  var ni=nextDayIdx(),nd=ni>=0?pl.days[ni]:null,meta=p.dias||3;
  var h='<div class="col" style="gap:14px"><div><p class="mut sm">'+esc(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))+'</p><h1>'+gr+(p.nome?', '+esc(p.nome):'')+'</h1></div>'+resumeCard();
  if(nd){
    var r0=nd.items.length?rx(nd.items[0]):null;
    h+='<section class="hero"><div class="row between"><span class="eyebrow">'+(S.sessions.length?'Próximo treino':'Seu primeiro treino')+'</span><span class="tag">≈ '+estMin(nd)+' min</span></div>'+
    '<div class="hrow"><span class="htile" aria-hidden="true">'+esc(String(nd.name).slice(0,2))+'</span><div class="grow"><h2>'+esc(nd.title)+'</h2><p class="sm mut">'+nd.items.length+' exercícios · '+nd.items.reduce(function(a,b){return a+b.sets},0)+' séries</p></div>'+(r0&&r0.a?'<span class="hfig" aria-hidden="true">'+figSVG(r0.a)+'</span>':'')+'</div>'+
    '<div class="hact"><button class="btn pri lg" data-a="startday" data-v="'+ni+'">Começar agora</button>'+
    (pl.days.length>1?pl.days.map(function(d,i){return i===ni?'':'<button class="chip herochip" data-a="startday" data-v="'+i+'" aria-label="Começar o treino '+esc(d.name)+'">'+esc(d.name)+'</button>'}).join(''):'')+'</div></section>';
  }else h+='<div class="card col"><p>Você ainda não tem um plano de treino.</p><button class="btn pri" data-a="tab" data-v="claude">'+askAI()+'</button></div>';
  h+=todayCard();
  var dv=st.pvol>0?Math.round((st.vol-st.pvol)/st.pvol*100):null,imc=imcInfo(p);
  h+='<div class="kpis">'+
    kpi('Treinos na semana','',' meta de '+meta+' por semana',ring(st.wk/meta,st.wk+'/'+meta).replace('<svg','<div style="margin-top:6px"><svg')+'</div>')+
    kpi('Sequência',st.streak+'<small>'+(st.streak===1?'semana':'semanas')+'</small>','seguidas com treino')+
    kpi('Volume da semana',st.vol?Math.round(st.vol).toLocaleString('pt-BR')+'<small>kg</small>':'–',dv==null?'carga × repetições':(dv>=0?'+':'')+dv+'% vs. semana passada')+
    kpi('Maior carga',st.pr?st.pr.w+'<small>kg</small>':'–',st.pr?esc(st.pr.n):'registre uma série com carga')+
  '</div>';
  h+=mapaCard();
  h+='<div class="card col"><div class="row between"><h3>Esta semana</h3><span class="sm mut">segunda a domingo</span></div><div class="dots">'+
    DIAS.map(function(d,i){var today=(new Date().getDay()+6)%7===i;return '<span class="'+(st.days[i]?'on':'')+(today?' today':'')+'">'+d+'</span>'}).join('')+'</div>'+
    '<div class="kl" style="margin-top:4px">Treinos por semana</div><div class="wbars">'+
    (function(){var mx=Math.max(1,meta,Math.max.apply(null,st.weeks.map(function(w){return w.n})));return st.weeks.map(function(w,i){return '<div class="'+(w.cur?'cur':'')+'"><span class="xs mut">'+w.n+'</span><i style="height:'+Math.max(6,Math.round(w.n/mx*48))+'px"></i><span class="xs mut">'+(w.cur?'esta':(3-i)+' sem.')+'</span></div>'}).join('')})()+'</div></div>';
  h+=wtCardHome();
  return h+viewGyms()+'</div>';
}
function dist(a,b){var R=6371,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lng-a.lng)*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x))}
function bearing(a,b){var r=Math.PI/180,y=Math.sin((b.lng-a.lng)*r)*Math.cos(b.lat*r),x=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos((b.lng-a.lng)*r);return Math.atan2(y,x)}
function fmtKm(d){return d<1?Math.round(d*1000/10)*10+' m':(Math.round(d*10)/10).toLocaleString('pt-BR')+' km'}
var WST={sim:['Aceita Wellhub','ok'],nao:['Não aceita Wellhub','warn'],q:['Wellhub: confirmar no app','']};
var REFS=[['Centro (Florianópolis)',-27.5954,-48.5480],['Trindade',-27.5950,-48.5210],['Itacorubi',-27.5850,-48.5050],['Córrego Grande',-27.5980,-48.4990],['Lagoa da Conceição',-27.6050,-48.4650],['Campeche',-27.6700,-48.4830],['Estreito',-27.5870,-48.5800],['Capoeiras',-27.5960,-48.5900],['Ingleses',-27.4400,-48.4040],['Canasvieiras',-27.4300,-48.4640],['São José – Kobrasol',-27.5990,-48.6150],['São José – Campinas',-27.5960,-48.6100],['São José – Barreiros',-27.5840,-48.6050],['Palhoça – Centro',-27.6534,-48.6735],['Palhoça – Pagani',-27.6410,-48.6800],['Palhoça – Pedra Branca',-27.6240,-48.6770],['São José – Forquilhas',-27.5830,-48.6700]];
var DEFREF=16;
function curRef(){var i=DEFREF;try{var v=lsAll().ref;if(v!=null&&v!=='gps')i=+v}catch(e){}return REFS[i]?i:DEFREF}
function gpsHome(){var o=lsAll();return o.ref==='gps'&&o.gps&&isFinite(+o.gps.lat)&&isFinite(+o.gps.lng)?o.gps:null}
function useGps(){var m=$('#gpsmsg');if(!navigator.geolocation){if(m)m.textContent='Este aparelho não informa a localização. Escolha o bairro na lista.';return}
  if(m)m.textContent='Pegando sua localização…';
  navigator.geolocation.getCurrentPosition(function(pos){lsPut('gps',{lat:+pos.coords.latitude.toFixed(4),lng:+pos.coords.longitude.toFixed(4),t:Date.now()});lsPut('ref','gps');UI.gym=0;UI.gymAll=false;render()},
  function(){var mm=$('#gpsmsg');if(mm)mm.textContent='Não consegui a localização (permissão negada ou sem sinal). Escolha o bairro na lista.'},{enableHighAccuracy:false,timeout:15000,maximumAge:600000})}
/* ---------- Academias: mapa real (OpenStreetMap) ---------- */
var OSMK='meutreino.osm2',OSM_TTL=3*864e5;
function osmCell(h){return (Math.round(h.lat*100)/100).toFixed(2)+','+(Math.round(h.lng*100)/100).toFixed(2)}
function osmSaved(){try{return JSON.parse(localStorage.getItem(OSMK))||null}catch(e){return null}}
function softRender(){if(!UI.session&&!UI.modal&&!UI.rest&&UI.tab==='inicio'&&S.profile)render()}
function loadOsm(home){
  var cell=osmCell(home),o=UI.osm;
  if(o&&o.cell===cell&&!(o.st==='err'&&Date.now()-(o.t||0)>30000))return;
  var sv=osmSaved();
  if(sv&&sv.cell===cell&&Date.now()-sv.t<OSM_TTL&&Array.isArray(sv.items)){UI.osm={cell:cell,items:sv.items,st:'ok'};return}
  var sb=sbClient();
  if(!sb||!S.cloud||!sb.functions){UI.osm={cell:cell,items:[],st:'off'};return}
  UI.osm={cell:cell,items:sv&&sv.cell===cell&&Array.isArray(sv.items)?sv.items:[],st:'loading'};
  var cc=cell.split(',');sb.functions.invoke('academias',{body:{lat:+cc[0],lng:+cc[1]}}).then(function(r){
    if(r.error||!r.data||!Array.isArray(r.data.items))throw r.error||new Error('resposta');
    var it=r.data.items.filter(function(x){return x&&x.n&&isFinite(+x.lat)&&isFinite(+x.lng)}).slice(0,250);
    try{localStorage.setItem(OSMK,JSON.stringify({cell:cell,t:Date.now(),items:it}))}catch(e){}
    if(UI.osm&&UI.osm.cell===cell){UI.osm={cell:cell,items:it,st:'ok'};softRender()}
  }).catch(function(){
    /* plano B: o celular pergunta direto ao OpenStreetMap, com a mesma área arredondada; nada é gravado */
    osmDireto(+cc[0],+cc[1]).then(function(it){
      try{localStorage.setItem(OSMK,JSON.stringify({cell:cell,t:Date.now(),items:it}))}catch(e){}
      if(UI.osm&&UI.osm.cell===cell){UI.osm={cell:cell,items:it,st:'ok'};softRender()}
    }).catch(function(){if(UI.osm&&UI.osm.cell===cell){UI.osm.st='err';UI.osm.t=Date.now();softRender()}});
  });
}
var OSM_SERV=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
function osmLimpa(v,max){return typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,max):''}
function osmFoto(t){
  var nome='';
  if(typeof t.wikimedia_commons==='string')nome=t.wikimedia_commons;
  else if(typeof t.image==='string'){var m=/^https:\/\/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)$/.exec(t.image);if(m){try{nome=decodeURIComponent(m[1])}catch(e){}}}
  nome=osmLimpa(nome.replace(/^(File|Arquivo|Ficheiro):/i,'').replace(/_/g,' '),200);
  if(!nome||/[\/#?|\[\]{}]/.test(nome)||!/\.(jpe?g|png|webp|gif|svg|tiff?)$/i.test(nome))return null;
  var e=encodeURIComponent(nome.replace(/ /g,'_'));
  return {img:'https://commons.wikimedia.org/wiki/Special:FilePath/'+e+'?width=160',foto:'https://commons.wikimedia.org/wiki/File:'+e};
}
function osmConv(el){
  var t=el&&el.tags||{},n=osmLimpa(t.name||t.brand,80),lat=el.lat!=null?el.lat:el.center&&el.center.lat,lng=el.lon!=null?el.lon:el.center&&el.center.lon;
  if(!n||typeof lat!=='number'||typeof lng!=='number')return null;
  var rua=[osmLimpa(t['addr:street'],60),osmLimpa(t['addr:housenumber'],10)].filter(Boolean).join(', '),lugar=osmLimpa(t['addr:suburb']||t['addr:city'],40);
  var a={n:n,lat:+lat.toFixed(6),lng:+lng.toFixed(6),osm:String(el.type||'n').charAt(0)+el.id},addr=[rua,lugar].filter(Boolean).join(' – ');
  if(addr)a.addr=addr;var oh=osmLimpa(t.opening_hours,200);if(oh)a.oh=oh;
  var web=osmLimpa(t.website||t['contact:website'],200);if(/^https:\/\/[^\s"'<>]+$/.test(web))a.web=web;
  var f=osmFoto(t);if(f){a.img=f.img;a.foto=f.foto}
  return a;
}
function osmDireto(lat,lng){
  if(!isFinite(lat)||!isFinite(lng))return Promise.reject(new Error('local'));
  var R=7000,q='[out:json][timeout:12];(nwr["leisure"="fitness_centre"](around:'+R+','+lat+','+lng+');nwr["leisure"="sports_centre"]["sport"~"fitness|crossfit|gym|weightlifting"](around:'+R+','+lat+','+lng+'););out center tags 200;';
  var i=0;
  function tenta(){
    if(i>=OSM_SERV.length)return Promise.reject(new Error('overpass'));
    var url=OSM_SERV[i++],ctl=window.AbortController?new AbortController():null,tm=ctl?setTimeout(function(){ctl.abort()},15000):0;
    return fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:ctl?ctl.signal:undefined,referrerPolicy:'no-referrer',credentials:'omit'})
      .then(function(r){clearTimeout(tm);if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(d){var vis={};return (d&&Array.isArray(d.elements)?d.elements:[]).map(osmConv).filter(function(a){if(!a)return false;var k=a.n.toLowerCase()+'|'+a.lat.toFixed(3)+'|'+a.lng.toFixed(3);if(vis[k])return false;vis[k]=1;return true}).slice(0,250)})
      .catch(function(){clearTimeout(tm);return tenta()});
  }
  return tenta();
}
/* horário no formato do OpenStreetMap (ex.: "Mo-Fr 06:00-22:00; Sa 08:00-12:00") */
var OHD=['Mo','Tu','We','Th','Fr','Sa','Su'],OHN=['seg','ter','qua','qui','sex','sáb','dom'];
function ohParse(s){
  s=String(s||'').trim();if(!s)return null;
  if(s==='24/7')return {d:[0,1,2,3,4,5,6].map(function(){return [[0,1440]]}),all:1};
  var wk=[null,null,null,null,null,null,null],ok=false;
  var parts=s.split(';');
  for(var i=0;i<parts.length;i++){
    var p=parts[i].trim();if(!p)continue;
    if(/^PH\b/.test(p))continue;
    var m=p.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)(?:,(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)*)?(?:,PH)?\s*(.*)$/);
    if(!m)return null;
    var days=[];
    if(m[1])m[1].split(',').forEach(function(g){var ab=g.split('-'),a=OHD.indexOf(ab[0]),b=ab[1]?OHD.indexOf(ab[1]):a;for(var k=a;;k=(k+1)%7){days.push(k);if(k===b)break}});
    else days=[0,1,2,3,4,5,6];
    var rest=m[2].trim(),iv=[];
    if(/^(off|closed)$/i.test(rest))iv=[];
    else{
      if(!rest)return null;
      var ts=rest.split(',');
      for(var j=0;j<ts.length;j++){var t=ts[j].trim().match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})\+?$/);if(!t)return null;
        var a1=+t[1]*60+ +t[2],b1=+t[3]*60+ +t[4];if(a1>1440||b1>1440)return null;if(b1<=a1)b1+=1440;iv.push([a1,b1])}
    }
    days.forEach(function(d){wk[d]=iv});ok=true;
  }
  if(!ok)return null;
  return {d:wk.map(function(x){return x||[]})};
}
function hm(m){m=m%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function ohNow(o,now){
  if(!o)return null;now=now||new Date();
  if(o.all)return {open:true,t:'Aberta 24 horas'};
  var wd=(now.getDay()+6)%7,mins=now.getHours()*60+now.getMinutes();
  var prev=o.d[(wd+6)%7]||[];
  for(var i=0;i<prev.length;i++)if(prev[i][1]>1440&&mins<prev[i][1]-1440)return {open:true,t:'Aberta agora · fecha às '+hm(prev[i][1])};
  var td=o.d[wd]||[];
  for(i=0;i<td.length;i++)if(mins>=td[i][0]&&mins<td[i][1])return {open:true,t:'Aberta agora · fecha às '+hm(td[i][1])};
  for(i=0;i<td.length;i++)if(td[i][0]>mins)return {open:false,t:'Fechada · abre hoje às '+hm(td[i][0])};
  for(var k=1;k<=7;k++){var dd=o.d[(wd+k)%7]||[];if(dd.length)return {open:false,t:'Fechada · abre '+(k===1?'amanhã':OHN[(wd+k)%7])+' às '+hm(dd[0][0])}}
  return {open:false,t:'Fechada'};
}
function ohWeek(o){
  if(!o)return '';if(o.all)return 'Todos os dias, 24 horas';
  var txt=o.d.map(function(iv){return iv.length?iv.map(function(x){return hm(x[0])+'–'+hm(x[1])}).join(', '):'fechada'});
  var out=[],i=0;
  while(i<7){var j=i;while(j+1<7&&txt[j+1]===txt[i])j++;out.push((j>i?OHN[i]+'–'+OHN[j]:OHN[i])+' '+txt[i]);i=j+1}
  return out.join(' · ');
}
function gymHome(){var r0=REFS[curRef()],gp=gpsHome();return gp?{lat:+gp.lat,lng:+gp.lng}:{lat:r0[1],lng:r0[2]}}
/* foto da academia: só link da Wikimedia Commons, carregado direto de lá; o app não baixa nem guarda a imagem */
var GIMG=/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/[^\s"'<>]+$/,GFOTO=/^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^\s"'<>]+$/,GVIS=5;
document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('gimg'))t.remove()},true);
function gymIni(n){var w=String(n).replace(/^(academia|studio|estúdio|centro de treinamento|ct)\s+/i,'').trim();return (w.charAt(0)||'?').toUpperCase()}
function gymPic(x,cls,num){return '<span class="gph '+cls+(x.logo?' logo':'')+'" aria-hidden="true"><span class="gini">'+esc(gymIni(x.n))+'</span>'+
  (x.img&&GIMG.test(x.img)?'<img class="gimg" src="'+esc(x.img)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'')+
  (num?'<b class="gnum">'+num+'</b>':'')+'</span>'}
function gymRows(){
  var home=gymHome();
  var cur=(S.gyms&&Array.isArray(S.gyms.items)?S.gyms.items:[]).filter(function(x){return x&&x.n&&isFinite(+x.lat)&&isFinite(+x.lng)}).map(function(x){var y={};for(var k in x)y[k]=x[k];y.lat=+x.lat;y.lng=+x.lng;return y});
  var osm=UI.osm&&UI.osm.cell===osmCell(home)?UI.osm.items:[];
  var all=cur.slice();
  osm.forEach(function(o){var o2={n:String(o.n),lat:+o.lat,lng:+o.lng,addr:o.addr,oh:o.oh,web:o.web,osm:1};
    if(GIMG.test(o.img||'')&&GFOTO.test(o.foto||'')){o2.img=o.img;o2.foto=o.foto;if(o.logo)o2.logo=1}
    var twin=cur.filter(function(c){return dist(c,o2)<0.12})[0];
    if(twin){if(!twin.oh&&o2.oh)twin.oh=o2.oh;if(!twin.web&&o2.web)twin.web=o2.web;if(!twin.img&&o2.img){twin.img=o2.img;twin.foto=o2.foto;twin.logo=o2.logo}return}
    all.push(o2)});
  var rows=all.map(function(x){return {x:x,d:dist(home,x)}}).filter(function(r){return r.d<=15}).sort(function(a,b){return a.d-b.d}).slice(0,30);
  rows.forEach(function(r,i){r.n=i+1;r.st=r.x.wellhub==='sim'?'sim':(r.x.wellhub==='nao'?'nao':'q');r.oh=ohParse(r.x.oh);r.now=ohNow(r.oh)});
  return {rows:rows,home:home,total:all.length};
}
function viewGyms(){
  var home=gymHome();loadOsm(home);
  var gr=gymRows(),rows=gr.rows,ri=curRef(),os=UI.osm||{};
  var h='<section class="col"><h3>Academias perto de você</h3><div class="card col"><label class="xs mut" for="gym-ref">Estou em</label>'+sel('gym-ref',[['gps','Minha localização (GPS)']].concat(REFS.map(function(r,i){return [i,r[0]]})),gpsHome()?'gps':ri)+
    '<button class="btn sm" data-a="gps">'+(gpsHome()?'Atualizar minha localização':'Usar minha localização')+'</button>'+
    '<p class="xs mut" id="gpsmsg">'+(gpsHome()?'Usando a localização do celular. Ela fica só neste aparelho e não é gravada em lugar nenhum. ':'Toque em "Usar minha localização" ou escolha o bairro mais perto. ')+'A lista vai da mais perto para a mais longe.</p></div>';
  h+='<div id="gymmap-slot" class="gmapslot" role="region" aria-label="Mapa das academias"></div>';
  var info=os.st==='loading'?'Procurando academias no mapa…':os.st==='err'?'Não consegui buscar as academias do mapa agora. Mostrando as salvas no app.':os.st==='off'?'Entre no app para buscar as academias do mapa.':'';
  if(info)h+='<p class="xs mut">'+info+'</p>';
  if(!rows.length)return h+'<div class="card"><p>Nenhuma academia encontrada por perto.</p><p class="sm mut" style="margin-top:6px">Peça '+(S.sample?'ao Claude':'à sua IA')+' na conversa: "busque academias perto de [seu bairro] e diga quais aceitam Wellhub".</p></div></section>';
  var si=Math.min(UI.gym||0,rows.length-1),sel_=rows[si];
  var q=encodeURIComponent(sel_.x.n+(sel_.x.addr?' '+sel_.x.addr:''));
  var wh=sel_.x.wh&&/^https:\/\/wellhub\.com\//.test(sel_.x.wh)?sel_.x.wh:'https://wellhub.com/pt-br/search/';
  var hrs=sel_.oh?'<p class="sm"><b class="'+(sel_.now.open?'okt':'')+'">'+esc(sel_.now.t)+'</b></p><p class="xs mut">'+esc(ohWeek(sel_.oh))+'</p>':
    (sel_.x.oh?'<p class="xs mut">Horário: '+esc(sel_.x.oh)+'</p>':'<p class="xs mut">Horário não informado no mapa. Confira no Google Maps.</p>');
  var det='<div class="card col"><div class="row" style="align-items:flex-start;gap:12px">'+gymPic(sel_.x,'big')+'<div class="grow col" style="gap:6px"><div class="row between" style="align-items:flex-start"><b>'+sel_.n+'. '+esc(sel_.x.n)+'</b><span class="tag '+WST[sel_.st][1]+'">'+WST[sel_.st][0]+'</span></div>'+
    '<p class="sm mut">'+(sel_.x.addr?esc(sel_.x.addr)+' · ':'')+fmtKm(sel_.d)+' em linha reta'+(sel_.x.note?' · '+esc(sel_.x.note):'')+'</p>'+
    (sel_.x.img&&GFOTO.test(sel_.x.foto||'')?'<a class="xs mut" href="'+esc(sel_.x.foto)+'" target="_blank" rel="noopener nofollow">'+(sel_.x.logo?'Logotipo da rede':'Foto')+': Wikimedia Commons (autor e licença)</a>':'<p class="xs mut">Sem foto livre desta academia no mapa.</p>')+'</div></div>'+hrs+
    '<div class="row wrap"><a class="btn sm" href="https://www.google.com/maps/search/?api=1&query='+q+'" target="_blank" rel="noopener">Ver no Maps</a><a class="btn sm" href="https://www.google.com/maps/dir/?api=1&destination='+sel_.x.lat+','+sel_.x.lng+'&travelmode=driving" target="_blank" rel="noopener">Como chegar</a>'+
    (sel_.x.web&&/^https:\/\/[^\s"'<>]+$/.test(sel_.x.web)?'<a class="btn sm" href="'+esc(sel_.x.web)+'" target="_blank" rel="noopener nofollow">Site</a>':'')+
    '<a class="btn sm pri" href="'+wh+'" target="_blank" rel="noopener" data-a="copyname" data-v="'+si+'">Abrir Wellhub</a></div>'+
    '<p class="xs mut" id="cpmsg">'+(sel_.x.wh?'Abre a página desta academia no Wellhub. ':'O Wellhub não abre uma academia específica por link: o botão abre a busca e copia o nome para você colar. ')+'</p></div>';
  var all_=!!UI.gymAll,vis=rows.filter(function(r,i){return all_||i<GVIS||i===si}),resto=rows.length-vis.length;
  var list='<div class="col" style="gap:8px">'+vis.map(function(r){var i=r.n-1;return '<button class="card ex" data-a="gym" data-v="'+i+'" style="padding:10px 12px'+(i===si?';border-color:var(--ac)':'')+'">'+gymPic(r.x,'sm',r.n)+'<span class="grow"><span class="nm">'+esc(r.x.n)+'</span><br><span class="sm mut">'+fmtKm(r.d)+(r.now?' · '+(r.now.open?'<b class="okt">Aberta</b>':'Fechada'):'')+(r.st!=='q'?' · '+WST[r.st][0]:'')+'</span></span></button>'}).join('')+
    (resto>0?'<button class="btn" data-a="gymall">Ver mais '+resto+' academia'+(resto>1?'s':'')+'</button>':(all_&&rows.length>GVIS?'<button class="btn" data-a="gymall">Mostrar menos</button>':''))+'</div>';
  var legend='<div class="row wrap xs mut" style="gap:12px"><span><i class="lg sim"></i> aceita Wellhub</span><span><i class="lg q"></i> confirmar no app</span><span><i class="lg nao"></i> não aceita</span><span><i class="lg me"></i> você</span></div>';
  return h+legend+det+list+
    '<p class="xs mut">Dados de academias e horários: OpenStreetMap, mapa aberto feito por voluntários. A busca manda só a região arredondada (cerca de 1 km), e nada fica gravado. Pode faltar academia ou horário; o Google Maps tem mais detalhes. "Aceita Wellhub" só aparece quando há confirmação.</p></section>';
}
/* o mapa (Leaflet) vive fora da tela redesenhada e é encaixado no lugar a cada render */
var GMAP={el:null,map:null,lay:null,key:'',home:''};
function mountMap(){
  var slot=document.getElementById('gymmap-slot');if(!slot)return;
  if(!window.L){slot.innerHTML='<p class="xs mut" style="padding:12px">O mapa não carregou. A lista abaixo continua valendo.</p>';return}
  var gr=gymRows(),rows=gr.rows,home=gr.home,si=Math.min(UI.gym||0,Math.max(0,rows.length-1));
  if(!GMAP.el){
    GMAP.el=document.createElement('div');GMAP.el.className='gmap';
    GMAP.map=L.map(GMAP.el,{zoomControl:true,attributionControl:true,tap:true});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(GMAP.map);
    GMAP.map.attributionControl.setPrefix(false);
    GMAP.lay=L.layerGroup().addTo(GMAP.map);
  }
  slot.appendChild(GMAP.el);
  if(!GMAP.key)GMAP.map.setView([home.lat,home.lng],14);
  var hk=home.lat+','+home.lng,key=hk+'|'+si+'|'+rows.map(function(r){return r.x.n+r.x.lat}).join(';');
  if(key!==GMAP.key){
    GMAP.lay.clearLayers();
    L.marker([home.lat,home.lng],{icon:L.divIcon({className:'',html:'<span class="gme" aria-label="Você"></span>',iconSize:[18,18],iconAnchor:[9,9]}),title:'Você',keyboard:false,zIndexOffset:-100}).addTo(GMAP.lay);
    rows.forEach(function(r,i){
      var ic=L.divIcon({className:'',html:'<span class="gpin '+r.st+(i===si?' on':'')+'">'+r.n+'</span>',iconSize:[30,30],iconAnchor:[15,15]});
      L.marker([r.x.lat,r.x.lng],{icon:ic,title:r.x.n,keyboard:true,zIndexOffset:i===si?1000:0}).addTo(GMAP.lay).on('click',function(){UI.gym=i;render()});
    });
    if(hk!==GMAP.home||!GMAP.key){
      var pts=[[home.lat,home.lng]].concat(rows.slice(0,8).map(function(r){return [r.x.lat,r.x.lng]}));
      GMAP.map.fitBounds(L.latLngBounds(pts),{padding:[28,28],maxZoom:15});GMAP.home=hk;
    }else if(rows[si]&&GMAP.key.split('|')[1]!==String(si))GMAP.map.panTo([rows[si].x.lat,rows[si].x.lng]);
    GMAP.key=key;
  }
  setTimeout(function(){if(GMAP.map)GMAP.map.invalidateSize()},0);
}
function swapItem(old,e){
  var pr=presc(e,S.profile||{nivel:'ini',obj:'hip'}),n={ex:e.id,sets:old.sets,rest:old.rest,reps:old.reps};
  if(tk(n)||tk(old)){n.reps=pr.reps;n.sets=pr.sets;n.rest=pr.rest}
  return n;
}
function planDay(){return S.plan.days[Math.min(UI.day,S.plan.days.length-1)]}
function wTxt(r,it){
  if(tk(it))return '';
  var w=nextW(r);
  if(w==null)return 'peso do corpo';
  return w+' kg'+(r.h?' cada':'');
}
function viewPlan(){
  var pl=S.plan,p=S.profile,d=planDay(),di=pl.days.indexOf(d);
  var status=S.dbState==='ok'?'':'';
  return '<div class="col">'+
  '<div class="row between"><div class="grow"><h1>'+esc(p&&p.nome?'Olá, '+p.nome:pl.title)+'</h1><p class="mut sm">'+esc(pl.title)+' · '+pl.days.length+' dias'+(pl.by==='claude'?(S.sample?' · montado pelo Claude':' · montado pela IA'):'')+'</p></div></div>'+
  fitCard('tr')+
  (S.sample?'':'<button class="aipill" data-a="aiadj"><span class="aidot" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg></span><span class="grow"><b>Ajustar com a sua IA</b><span class="xs">'+(aiNames().length?'Conectado: '+esc(joinE(aiNames())):'Troque exercícios conversando')+'</span></span><span class="chev" aria-hidden="true">›</span></button>')+
  '<div class="chips" role="tablist">'+pl.days.map(function(x,i){return '<button class="chip'+(i===di?' on':'')+'" data-a="day" data-v="'+i+'"><span class="pdot" style="background:'+PLATE[i%PLATE.length][0]+'"></span>Treino '+esc(x.name)+'</button>'}).join('')+'</div>'+
  '<div><h2>'+esc(d.name)+' · '+esc(d.title)+'</h2><p class="mut sm">'+d.items.length+' exercícios · '+d.items.reduce(function(a,b){return a+b.sets},0)+' séries</p></div>'+
  '<button class="btn pri lg" data-a="start">Começar treino guiado</button>'+
  '<div class="col" style="gap:8px">'+d.items.map(function(it,i){
    var r=rx(it);
    return '<button class="card ex" data-a="open" data-v="'+i+'"><span class="thumb">'+figSVG(r.a)+'</span><span class="grow"><span class="nm">'+esc(r.n)+'</span><br><span class="sm mut">'+it.sets+' × '+esc(it.reps)+' · '+it.rest+'s'+(wTxt(r,it)?' · '+esc(wTxt(r,it)):'')+'</span></span></button>';
  }).join('')+'</div>'+
  '<div class="row wrap"><button class="btn sm" data-a="addmodal">+ Adicionar exercício</button><button class="btn sm" data-a="histopen" data-v="tr">Treinos anteriores</button>'+(S.sample?'<button class="btn sm" data-a="tab" data-v="claude">'+askAI()+'</button>':'')+'</div>'+
  (UI.err?'<p class="sm" style="color:var(--warn)">'+esc(UI.err)+'</p>':'')+
  '</div>';
}
function viewEmpty(){
  return '<div class="col"><h1>Sem treino ainda</h1><p class="mut">Seu perfil está salvo, mas não há plano. Gere um a partir do perfil ou peça '+(S.sample?'ao Claude':'à sua IA')+'.</p>'+fitCard('tr')+'<button class="btn pri lg" data-a="regen">Gerar plano pelo perfil</button><button class="btn lg" data-a="tab" data-v="claude">'+askAI()+'</button>'+(hGet('tr').length||S.cloud?'<button class="btn lg" data-a="histopen" data-v="tr">Treinos anteriores</button>':'')+'</div>';
}
function fmtD(t){try{return new Date(t).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}catch(e){return ''}}
function viewHist(){
  var s=S.sessions,wk=s.filter(function(x){return Date.now()-x.d<7*864e5}).length;
  var st=stats();
  return '<div class="col"><h1>Histórico</h1>'+(UI.err?'<p class="sm" role="alert" style="color:var(--warn)">'+esc(UI.err)+'</p>':'')+evoCard()+sumCard()+'<p class="mut sm">'+wk+' treino'+(wk===1?'':'s')+' nos últimos 7 dias · '+s.length+' registrados</p>'+
  (s.length?'<div class="kpis">'+kpi('Séries na semana',st.sets||'–',st.wk?st.wk+' treino'+(st.wk>1?'s':'')+' feito'+(st.wk>1?'s':''):'nenhum treino ainda')+kpi('Duração média',st.avgDur?st.avgDur+'<small>min</small>':'–','últimos treinos')+'</div>':'')+
  (s.length?s.map(function(x){return '<div class="card"><div class="row between"><b>'+esc(x.day)+' · '+esc(x.t||'')+'</b><span class="sm mut">'+fmtD(x.d)+'</span></div><p class="sm mut" style="margin-top:4px">'+x.sets+' séries · '+Math.round(x.vol||0).toLocaleString('pt-BR')+' kg de volume</p>'+
    '<details style="margin-top:6px"><summary class="sm">Detalhes</summary><div class="sm" style="margin-top:6px">'+(x.ex||[]).map(function(e){var ku=e.u||(EXBY[e.id]?tk({ex:e.id}):''),un=ku==='s'?' s':(ku==='min'?' min':'');return '<p><b>'+esc(e.n)+'</b>: '+e.s.map(function(q){return (q.w?q.w+'kg×':'')+q.r+un}).join(' · ')+'</p>'}).join('')+'</div></details></div>'}).join(''):'<div class="card"><p class="mut">Nenhum treino registrado ainda. Conclua um treino guiado e ele aparece aqui.</p></div>')+
  '</div>';
}
/* ---------- Dieta: calorias, agua, mascote ---------- */
var MEALS=[['cafe','Café da manhã'],['almoco','Almoço'],['lanche','Lanche'],['jantar','Jantar'],['ceia','Ceia e outros']];
var FOODS=[
['Arroz branco cozido','4 col. sopa (100 g)',130,2.5,28,.2],['Arroz integral cozido','4 col. sopa (100 g)',124,2.6,25.8,1],
['Feijão carioca cozido','1 concha (100 g)',76,4.8,13.6,.5],['Feijão preto cozido','1 concha (100 g)',77,4.5,14,.5],['Lentilha cozida','4 col. sopa (100 g)',93,6.3,16.3,.5],
['Batata-doce cozida','1 média (100 g)',77,.6,18,.1],['Batata inglesa cozida','1 média (100 g)',52,1.2,12,0],['Mandioca cozida','100 g',125,.6,30,.3],
['Macarrão cozido','1 pegador (100 g)',150,5,30,.9],['Pão francês','1 unidade (50 g)',150,4.7,29,1.6],['Pão integral de forma','2 fatias (50 g)',125,5,23,1.7],
['Tapioca','1 unidade (50 g de goma)',180,0,44,0],['Cuscuz de milho','1 fatia (100 g)',113,2.2,25,.7],['Aveia em flocos','3 col. sopa (30 g)',117,4.2,20,2.4],['Granola','3 col. sopa (30 g)',135,3,21,4],
['Ovo cozido','1 unidade',75,6.3,.6,5],['Ovo mexido','2 ovos',200,13,1.5,15],['Peito de frango grelhado','1 filé (120 g)',190,37,0,4.3],['Coxa de frango assada sem pele','1 unidade (100 g)',190,26,0,9],
['Patinho grelhado','1 bife (100 g)',219,36,0,7.3],['Carne moída refogada','4 col. sopa (100 g)',212,26,0,11],['Alcatra grelhada','1 bife (100 g)',241,31,0,12],
['Tilápia grelhada','1 filé (120 g)',150,31,0,3],['Atum em lata (natural)','1 lata drenada (120 g)',130,29,0,1],['Presunto','2 fatias (30 g)',45,5,.6,2.4],
['Queijo mussarela','2 fatias (40 g)',120,9,1,9],['Queijo minas frescal','1 fatia (50 g)',80,6,1.5,5.8],['Requeijão','1 col. sopa (30 g)',75,3,1.5,6],
['Leite integral','1 copo (200 ml)',122,6.4,9.4,6.6],['Leite desnatado','1 copo (200 ml)',70,6.8,10,.2],['Iogurte natural','1 pote (170 g)',100,6,8,5],
['Whey protein','1 scoop (30 g)',120,24,3,1.5],['Iogurte natural sem lactose','1 pote (170 g)',100,6,8,5],['Leite sem lactose','1 copo (200 ml)',110,6.4,9.4,5.4],
['Tofu firme grelhado','100 g',144,17,3,9],['Grão-de-bico cozido','4 col. sopa (100 g)',164,8.9,27.4,2.6],['Sardinha em lata (drenada)','1 lata (85 g)',177,21,0,10],['Pasta de amendoim','1 col. sopa (15 g)',94,3.8,3,8],
['Banana prata','1 unidade',90,1.2,23,.1],['Maçã','1 unidade média',72,.4,19,.2],['Laranja','1 unidade',62,1.2,15,.2],['Mamão','1 fatia (150 g)',65,1,16.5,.2],
['Abacate','4 col. sopa (100 g)',160,1.2,8,15],['Morango','10 unidades (100 g)',32,.9,7,.3],['Melancia','1 fatia (200 g)',60,1,15,.2],
['Café preto sem açúcar','1 xícara (50 ml)',2,.1,.4,0],['Café com leite','1 xícara (150 ml)',60,3,5,3],['Suco de laranja','1 copo (200 ml)',90,1.4,21,.4],['Refrigerante','1 lata (350 ml)',140,0,35,0],
['Salada de folhas e tomate','1 prato (100 g)',20,1,4,.2],['Brócolis cozido','4 col. sopa (100 g)',25,2.1,4,.5],['Cenoura cozida','4 col. sopa (100 g)',30,.9,7,.2],
['Azeite','1 col. sopa (13 ml)',117,0,0,13],['Manteiga','1 col. chá (5 g)',36,0,0,4],['Amendoim','1 punhado (30 g)',175,7.5,5,15],['Castanha-de-caju','1 punhado (30 g)',170,5,9,14],
['Chocolate meio amargo','2 quadrados (20 g)',108,1.5,10,7],['Barra de cereal','1 unidade (25 g)',95,1,18,2],['Pão de queijo','1 unidade (30 g)',95,2.4,8,6],
['Pizza','1 fatia',270,11,33,10],['Hambúrguer com pão','1 unidade',520,28,38,27],['Strogonoff de frango','1 prato (200 g)',320,24,10,20],['Açaí com granola','300 ml',400,5,60,15],['Cerveja','1 lata (350 ml)',145,1.3,12,0]
];
function r1(v){return Math.round((+v||0)*10)/10}
function nnum(v,mx){v=+v;return isFinite(v)?Math.max(0,Math.min(mx||5000,v)):0}
function dkey(off){var d=new Date();d.setDate(d.getDate()+(off||0));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function nutDay(key,create){var N=S.nut,d=N.days[key];if(!d&&create){d=N.days[key]={w:0,wl:[],it:[]}}return d||{w:0,wl:[],it:[]}}
function dayTot(d){var t={k:0,p:0,c:0,f:0};(d.it||[]).forEach(function(x){t.k+=+x.k||0;t.p+=+x.p||0;t.c+=+x.c||0;t.f+=+x.f||0});return t}
function saveNut(){var N=S.nut;N.updatedAt=Date.now();var ks=Object.keys(N.days).sort();while(ks.length>45){delete N.days[ks.shift()]}W('nut',N)}
function normMeal(m){
  if(!m||!m.name)return null;
  var it=(Array.isArray(m.items)?m.items:[]).slice(0,14).map(function(x){return x&&x.n?{n:String(x.n).slice(0,60),q:String(x.q||'').slice(0,40),k:Math.round(nnum(x.kcal!=null?x.kcal:x.k,3000)),p:r1(nnum(x.p,300)),c:r1(nnum(x.c,500)),f:r1(nnum(x.f,300))}:null}).filter(Boolean);
  return it.length?{name:String(m.name).slice(0,30),time:String(m.time||'').slice(0,10),items:it}:null;
}
function normDiet(r){
  if(!r||typeof r!=='object')return null;
  var vs=Array.isArray(r.variants)&&r.variants.length?r.variants:[{name:'Todos os dias',meals:r.meals}];
  vs=vs.slice(0,4).map(function(v){var ms=(Array.isArray(v&&v.meals)?v.meals:[]).slice(0,8).map(normMeal).filter(Boolean);return ms.length?{name:String((v&&v.name)||'Plano').slice(0,30),meals:ms}:null}).filter(Boolean);
  if(!vs.length)return null;
  var g=null;if(r.goals&&+r.goals.kcal>0)g={kcal:Math.round(nnum(r.goals.kcal,6000)),prot:Math.round(nnum(r.goals.prot,400)),carb:Math.round(nnum(r.goals.carb,800)),fat:Math.round(nnum(r.goals.fat,300)),water:Math.round(nnum(r.goals.water,8000))};
  return {title:String(r.title||'Minha dieta').slice(0,60),note:String(r.note||'').slice(0,300),variants:vs,goals:g,updatedAt:r.updatedAt||Date.now(),by:r.by||'app'};
}
function normNut(o){
  o=o&&typeof o==='object'?o:{};var days={};
  Object.keys(o.days||{}).forEach(function(k){var d=o.days[k];if(!/^\d{4}-\d\d-\d\d$/.test(k)||!d)return;days[k]={w:nnum(d.w,20000),wl:Array.isArray(d.wl)?d.wl.slice(-60).map(function(x){return nnum(x,3000)}):[],it:(Array.isArray(d.it)?d.it:[]).slice(0,80)}});
  var g=o.goals&&+o.goals.kcal>0?o.goals:null;
  return {days:days,goals:g,diet:normDiet(o.diet),updatedAt:o.updatedAt||0};
}
function calcGoals(){
  var p=S.profile||{},w=+p.peso||70,h=+p.alt||170,a=+p.idade||30;
  var bmr=10*w+6.25*h-5*a+(p.sexo==='F'?-161:5),tdee=bmr*(1.2+.075*(+p.dias||3));
  var kcal=Math.round(tdee*({hip:1.1,forca:1.05,emag:.8,saude:1}[p.obj]||1)/10)*10;
  var prot=Math.round(w*({emag:2,hip:1.8,forca:1.8}[p.obj]||1.5)),fat=Math.round(w*.9);
  return {kcal:kcal,prot:prot,fat:fat,carb:Math.max(50,Math.round((kcal-prot*4-fat*9)/4)),water:Math.round(w*35/50)*50};
}
function goals(){var g=calcGoals(),o=(S.nut&&S.nut.goals)||{};return {kcal:+o.kcal||g.kcal,prot:+o.prot||g.prot,carb:+o.carb||g.carb,fat:+o.fat||g.fat,water:+o.water||g.water}}
function mealKey(n){n=String(n||'').toLowerCase();return /caf/.test(n)?'cafe':/almo/.test(n)?'almoco':/jant/.test(n)?'jantar':/lanche|pré|pre-|pós|pos-/.test(n)?'lanche':'ceia'}
function mealKeys(n){n=String(n||'').toLowerCase();var k=[];if(/caf/.test(n))k.push('cafe');if(/almo/.test(n))k.push('almoco');if(/jant/.test(n))k.push('jantar');if(/lanche|pré|pre-|pós|pos-/.test(n))k.push('lanche');if(/ceia/.test(n))k.push('ceia');return k.length?k:['ceia']}
function defMeal(){var h=new Date().getHours();return h<10?'cafe':h<14?'almoco':h<18?'lanche':h<22?'jantar':'ceia'}
function addItem(key,meal,it){var d=nutDay(key,true);d.it.push({m:meal,n:it.n,q:it.q||'',k:Math.round(it.k||0),p:r1(it.p),c:r1(it.c),f:r1(it.f),ts:Date.now()});saveNut()}
function fmt(n){return Math.round(n).toLocaleString('pt-BR')}
function dayLabel(off){if(off===0)return 'Hoje';if(off===-1)return 'Ontem';try{return new Date(dkey(off)+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}catch(e){return dkey(off)}}
/* mascote: gato preto de olhos verdes */
function catSVG(mood,size){
  var eyes;
  if(mood==='happy')eyes='<path d="M36 58q10-12 20 0M64 58q10-12 20 0" fill="none" stroke="#37d67a" stroke-width="4" stroke-linecap="round"/>';
  else if(mood==='sleepy')eyes='<path d="M36 58h20M64 58h20" stroke="#37d67a" stroke-width="4" stroke-linecap="round"/>';
  else eyes='<g class="blink"><ellipse cx="46" cy="57" rx="10" ry="11" fill="#37d67a"/><ellipse cx="74" cy="57" rx="10" ry="11" fill="#37d67a"/><ellipse cx="46" cy="57" rx="2.6" ry="8.5" fill="#050505"/><ellipse cx="74" cy="57" rx="2.6" ry="8.5" fill="#050505"/><circle cx="49" cy="52" r="2.2" fill="#fff"/><circle cx="77" cy="52" r="2.2" fill="#fff"/></g>';
  var mouth=mood==='happy'?'<path d="M50 76q10 10 20 0" fill="none" stroke="#8f8f8a" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M60 72q-5 6-10 3M60 72q5 6 10 3" fill="none" stroke="#8f8f8a" stroke-width="2.2" stroke-linecap="round"/>';
  return '<svg class="cat" viewBox="0 0 120 100" width="'+size+'" height="'+(size*100/120)+'" role="img" aria-label="Gatinho preto de olhos verdes"><polygon points="24,44 28,6 54,26" fill="#141414" stroke="#454545" stroke-width="2.5" stroke-linejoin="round"/><polygon points="96,44 92,6 66,26" fill="#141414" stroke="#454545" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,34 34,16 46,27" fill="#2b1f22"/><polygon points="88,34 86,16 74,27" fill="#2b1f22"/><ellipse cx="60" cy="60" rx="40" ry="34" fill="#141414" stroke="#454545" stroke-width="2.5"/>'+eyes+'<path d="M55 67h10l-5 5z" fill="#b87080"/>'+mouth+'<path d="M32 70l-18-4M32 75l-18 3M88 70l18-4M88 75l18 3" stroke="#8f8f8a" stroke-width="1.5" stroke-linecap="round"/></svg>';
}
function catMood(){
  var G=goals(),d=nutDay(dkey(0)),t=dayTot(d),hr=new Date().getHours(),wl=Math.max(0,G.water-d.w),kl=Math.round(G.kcal-t.k);
  if(!S.profile)return {mood:'normal',msg:'Preencha seu perfil para eu calcular suas metas.'};
  var mood=(hr>=23||hr<5)?'sleepy':'normal',msg;
  if(wl<=0&&t.k>=G.kcal*.9&&t.k<=G.kcal*1.1){mood='happy';msg='Metas do dia batidas. Miau!'}
  else if(hr>=14&&d.w<G.water*.5){msg='Só '+fmt(d.w)+' ml de '+fmt(G.water)+' ml de água até agora. Que tal um copo?'}
  else if(kl<-G.kcal*.1){msg='Passou '+fmt(-kl)+' kcal da meta. Sem drama, equilibre a próxima refeição.'}
  else if(!d.it.length&&!d.w){msg=hr<11?'Bom dia! Registre o café da manhã e o primeiro copo de água.':'Ainda não registrou nada hoje.'}
  else{msg='Faltam '+fmt(Math.max(0,kl))+' kcal e '+fmt(wl)+' ml de água para hoje.';if(wl<=0)mood='happy'}
  return {mood:mood,msg:msg};
}
function pbar(v,g,cls){var f=g>0?Math.min(100,Math.round(v/g*100)):0;return '<div class="bar'+(v>g*1.1&&g>0?' over':'')+(cls?' '+cls:'')+'"><i style="width:'+f+'%"></i></div>'}
function catCard(){var m=catMood();return '<div class="row catrow"><div class="catbox">'+catSVG(m.mood,86)+'</div><div class="bub a grow">'+esc(m.msg)+'</div></div>'}
/* quantidade de água por toque, escolhida no perfil (padrão 250 ml) */
function copoMl(){var c=S.profile&&S.profile.copo;if(c==null||c==='')return 250;c=Math.round(+c);return c>=0&&c<=2000?c:250}
function waterBtns(){var c=copoMl(),o=c>0?[c]:[];(c>0?[c*2,500,1000]:[250,500,1000]).forEach(function(v){if(v<=2000&&o.indexOf(v)<0&&o.length<3)o.push(v)});return o.sort(function(a,b){return a-b})}
function waterCard(key){
  var G=goals(),d=nutDay(key);
  return '<div class="card col"><div class="row between"><span class="kl">Água</span><span class="sm mut">meta '+fmt(G.water)+' ml</span></div>'+
  '<div class="row" style="align-items:baseline;gap:6px"><span class="big">'+fmt(d.w)+'</span><span class="mut">ml</span></div>'+pbar(d.w,G.water,'wat')+
  '<div class="row wrap">'+waterBtns().map(function(v){return '<button class="btn" data-a="water" data-v="'+v+'">+'+v+'</button>'}).join('')+(d.wl&&d.wl.length?'<button class="btn" data-a="wundo">Desfazer</button>':'')+'</div>'+
  '<div class="row" style="gap:8px;align-items:center"><input id="w-ml"'+(UI.werr?' class="bad" aria-invalid="true"':'')+' type="number" inputmode="numeric" min="1" max="2000" step="1" placeholder="Outro valor (ml)" aria-label="Água em ml" style="flex:1"><button class="btn" data-a="wcustom">Adicionar</button></div>'+
  (UI.werr?'<span class="fmsg">'+esc(UI.werr)+'</span>':'')+'</div>';
}
function viewDieta(){
  var key=dkey(UI.nd),d=nutDay(key),G=goals(),t=dayTot(d);
  var h='<div class="col" style="gap:14px"><div class="row between"><h1>Dieta</h1><button class="btn sm" data-a="goals">Metas</button></div>'+catCard()+
  '<div class="row between"><button class="btn sm" data-a="ndprev" aria-label="Dia anterior">‹</button><b>'+esc(dayLabel(UI.nd))+'</b><button class="btn sm" data-a="ndnext"'+(UI.nd>=0?' disabled':'')+' aria-label="Próximo dia">›</button></div>'+
  '<div class="card col"><div class="row between"><span class="kl">Calorias</span><span class="sm mut">meta '+fmt(G.kcal)+' kcal</span></div>'+
  '<div class="row" style="align-items:baseline;gap:6px"><span class="big">'+fmt(t.k)+'</span><span class="mut">kcal</span></div>'+pbar(t.k,G.kcal)+
  '<div class="grid3">'+[['Proteína',t.p,G.prot,'pro'],['Carbo',t.c,G.carb,'car'],['Gordura',t.f,G.fat,'gor']].map(function(m){return '<div><div class="kl">'+m[0]+'</div><div class="sm"><b>'+fmt(m[1])+'</b> / '+m[2]+' g</div>'+pbar(m[1],m[2],m[3])+'</div>'}).join('')+'</div></div>'+
  dietCard()+fitCard('dt')+waterCard(key);
  MEALS.forEach(function(M){
    var its=[];(d.it||[]).forEach(function(x,i){if((x.m||'ceia')===M[0])its.push([x,i])});
    var sum=its.reduce(function(a,b){return a+(+b[0].k||0)},0);
    h+='<div class="card col"><div class="row between"><b>'+M[1]+'</b><span class="sm mut">'+(its.length?fmt(sum)+' kcal':'vazio')+'</span></div>'+
    its.map(function(p){var x=p[0];return '<div class="row frow"><span class="grow"><b>'+esc(x.n)+'</b><br><span class="sm mut">'+esc(x.q||'')+(x.q?' · ':'')+'P '+fmt(x.p)+' · C '+fmt(x.c)+' · G '+fmt(x.f)+'</span></span><span class="tag">'+fmt(x.k)+'</span><button class="btn sm" data-a="fdel" data-v="'+p[1]+'" aria-label="Remover '+esc(x.n)+'">×</button></div>'}).join('')+
    (its.length?'':dietHint(M[0]))+
    '<button class="btn" data-a="fadd" data-v="'+M[0]+'">+ Adicionar</button></div>';
  });
  return h+'</div>';
}
/* Dieta salva (pela IA ou pelo app): resumo no topo da aba e cardápio completo recolhido */
function dietVar(){var dt=S.nut.diet;return dt?dt.variants[Math.min(UI.dv||0,dt.variants.length-1)]:null}
/* Algumas IAs mandam opções de uma mesma refeição como variantes de uma refeição só (Opção 1, Opção 2...). */
function dietOpts(){var dt=S.nut.diet;return !!dt&&dt.variants.length>1&&dt.variants.every(function(v){return v.meals.length===1})}
function dietMealsFor(mk){var dt=S.nut.diet;if(!dt)return [];var out=[];
  if(dietOpts())dt.variants.forEach(function(v,vi){var m=v.meals[0];if(mealKeys(m.name).indexOf(mk)>-1)out.push({m:m,vi:vi,mi:0,label:v.name})});
  else{var vi=Math.min(UI.dv||0,dt.variants.length-1);dt.variants[vi].meals.forEach(function(m,mi){if(mealKeys(m.name).indexOf(mk)>-1)out.push({m:m,vi:vi,mi:mi,label:m.name})})}
  return out}
function dietHint(mk){var gs=dietMealsFor(mk);if(!gs.length)return '';
  if(dietOpts())return '<p class="sm mut dhint">Na sua dieta: '+gs.length+(gs.length>1?' opções (':' opção (')+gs.map(function(g){return esc(g.label)}).join(', ')+')</p>';
  var its=[];gs.forEach(function(g){g.m.items.forEach(function(x){its.push(esc(x.n))})});
  return '<p class="sm mut dhint">Na sua dieta: '+its.join(', ')+'</p>'}
function dietCard(){
  var dt=S.nut.diet;
  if(!dt)return '<div class="card col"><b>Monte sua dieta</b><p class="sm mut">O app monta um cardápio com as metas do seu perfil e alimentos do dia a dia, com opção para dia de treino e de descanso. Funciona sem internet e sem IA. Se a sua IA estiver conectada, peça a dieta a ela.</p><button class="btn pri" data-a="'+(qzDone('dt')?'gendiet':'qzopen')+'" data-v="dt">Montar minha dieta</button>'+(S.sample?'<button class="btn" data-a="askdiet">Pedir ao Claude</button>':'')+(hGet('dt').length||S.cloud?'<button class="btn" data-a="histopen" data-v="dt">Dietas anteriores</button>':'')+'</div>';
  var vi=Math.min(UI.dv||0,dt.variants.length-1),V=dt.variants[vi],vk=V.meals.reduce(function(a,m){return a+m.items.reduce(function(b,x){return b+x.k},0)},0);
  return '<div class="card col dcard"><div class="row between"><span class="kl">'+(dt.by==='claude'?(S.sample?'Dieta do Claude':'Dieta da sua IA'):'Sua dieta')+'</span><span class="sm mut">'+fmt(vk)+' kcal</span></div><b>'+esc(dt.title)+'</b>'+
  (dt.variants.length>1?'<div class="chips">'+dt.variants.map(function(v,i){return '<button class="chip'+(i===vi?' on':'')+'" data-a="dvar" data-v="'+i+'">'+esc(v.name)+'</button>'}).join('')+'</div>':'')+
  '<details class="dfull"'+(UI.dopen?' open':'')+'><summary data-a="dopen">Ver cardápio</summary>'+
  V.meals.map(function(m,mi){var ks=m.items.reduce(function(a,b){return a+b.k},0);return '<div class="col dmeal"><div class="row between"><b>'+(m.time?esc(m.time)+' · ':'')+esc(m.name)+'</b><span class="sm mut">'+fmt(ks)+' kcal</span></div>'+
    m.items.map(function(x){return '<div class="row between ditem"><span class="sm">'+esc(x.n)+(x.q?' <span class="mut">('+esc(x.q)+')</span>':'')+'</span><span class="xs mut">'+fmt(x.k)+'</span></div>'}).join('')+
    '<button class="btn sm" data-a="regmeal" data-v="'+mi+'">Registrar esta refeição</button></div>'}).join('')+
  (dt.note?'<p class="xs mut">'+esc(dt.note)+'</p>':'')+
  '<div class="row wrap"><button class="btn sm" data-a="gendiet">Remontar pelo app</button>'+(S.sample?'<button class="btn sm" data-a="askdiet">Pedir ajuste ao Claude</button>':'')+'</div></details><div class="row wrap"><button class="btn sm" data-a="histopen" data-v="dt">Dietas anteriores</button></div></div>';
}
/* ---------- Dieta automática: sem IA, a partir das metas do perfil e da lista de alimentos ---------- */
function food(n){for(var i=0;i<FOODS.length;i++)if(FOODS[i][0]===n)return FOODS[i];return null}
var PLUR={unidade:'unidades',fatia:'fatias','filé':'filés',concha:'conchas',pote:'potes',scoop:'scoops',copo:'copos','xícara':'xícaras',lata:'latas',ovo:'ovos',ovos:'ovos',prato:'pratos',bife:'bifes',punhado:'punhados'};
function qtyTxt(q,m){if(m===1)return q;
  var g=/\((\d+) (g|ml)\)/.exec(q),u=/^(\d+) (\S+)(.*?)( \(|$)/.exec(q),gr=g?' ('+Math.round(+g[1]*m)+' '+g[2]+')':'';
  if(u&&PLUR[u[2]]&&!/^col/.test(u[2])){var n=+u[1]*m,i=Math.floor(n),h=n-i>0,w=u[2];var fem=/^(fatia|concha|xícara|lata|unidade)$/.test(w);return (i===0?(fem?'meia ':'meio ')+w:i+' '+(i>1?PLUR[w]:w)+(h?(fem?' e meia':' e meio'):''))+u[3]+gr}
  if(g)return Math.round(+g[1]*m)+' '+g[2];var gg=/^(\d+) (g|ml)$/.exec(q);if(gg)return Math.round(+gg[1]*m)+' '+gg[2];return String(m).replace('.',',')+' × '+q}
function fItem(n,m){var f=food(n);return f?{n:f[0],q:qtyTxt(f[1],m),k:Math.round(f[2]*m),p:r1(f[3]*m),c:r1(f[4]*m),f:r1(f[5]*m)}:null}
/* marcas de cada alimento: C carne vermelha, A frango, P peixe, O ovo, L lactose, G glúten, $ mais caro */
var FFLAG={'Peito de frango grelhado':'A','Coxa de frango assada sem pele':'A','Patinho grelhado':'C$','Carne moída refogada':'C','Alcatra grelhada':'C$','Tilápia grelhada':'P$','Atum em lata (natural)':'P$','Sardinha em lata (drenada)':'P','Presunto':'C',
 'Ovo mexido':'O','Ovo cozido':'O','Iogurte natural':'L','Queijo minas frescal':'L','Queijo mussarela':'L','Requeijão':'L','Leite integral':'L','Leite desnatado':'L','Café com leite':'L','Manteiga':'L','Whey protein':'L$',
 'Pão francês':'G','Pão integral de forma':'G','Macarrão cozido':'G','Granola':'G','Aveia em flocos':'G','Barra de cereal':'G','Tofu firme grelhado':'$','Morango':'$','Castanha-de-caju':'$'};
var REST_L=[['veg','Vegetariano'],['lac','Sem lactose'],['glu','Sem glúten'],['carne','Sem carne vermelha'],['peixe','Sem peixe'],['ovo','Sem ovo']];
function foodOk(n,r){var f=FFLAG[n]||'';
  if(r.veg&&/[CAP]/.test(f))return false;if(r.lac&&/L/.test(f))return false;if(r.glu&&/G/.test(f))return false;
  if(r.carne&&/C/.test(f))return false;if(r.peixe&&/P/.test(f))return false;if(r.ovo&&/O/.test(f))return false;return true}
function dietOpts2(p){var r={};(p&&Array.isArray(p.rest)?p.rest:[]).forEach(function(k){r[k]=1});return {r:r,econ:!!(p&&p.econ)}}
function choose(list,o){var a=list.filter(function(n){return food(n)&&foodOk(n,o.r)});if(o.econ){var b=a.filter(function(n){return !/\$/.test(FFLAG[n]||'')});if(b.length)a=b}return a}
var MT={
 cafe:{name:'Café da manhã',pr:['Ovo mexido','Iogurte natural','Queijo minas frescal','Iogurte natural sem lactose','Tofu firme grelhado'],cb:['Pão francês','Tapioca','Aveia em flocos','Cuscuz de milho','Pão integral de forma'],fx:['Banana prata','Mamão','Morango','Maçã'],dr:'Café preto sem açúcar'},
 lanche:{name:'Lanche',pr:['Iogurte natural','Queijo minas frescal','Whey protein','Ovo cozido','Iogurte natural sem lactose','Pasta de amendoim'],cb:['Granola','Pão integral de forma','Banana prata','Tapioca','Maçã','Aveia em flocos'],fx:[]},
 almoco:{name:'Almoço',pr:['Peito de frango grelhado','Patinho grelhado','Tilápia grelhada','Carne moída refogada','Sardinha em lata (drenada)','Ovo mexido','Tofu firme grelhado','Coxa de frango assada sem pele'],cb:['Arroz branco cozido','Arroz integral cozido','Arroz branco cozido','Batata inglesa cozida'],fx:['Feijão carioca cozido','Salada de folhas e tomate','Azeite']},
 jantar:{name:'Jantar',pr:['Peito de frango grelhado','Tilápia grelhada','Carne moída refogada','Ovo mexido','Atum em lata (natural)','Tofu firme grelhado','Coxa de frango assada sem pele'],cb:['Batata-doce cozida','Arroz branco cozido','Mandioca cozida','Cuscuz de milho'],fx:['Brócolis cozido','Salada de folhas e tomate']},
 ceia:{name:'Ceia',pr:['Iogurte natural','Ovo cozido','Queijo minas frescal','Iogurte natural sem lactose','Pasta de amendoim'],cb:['Banana prata','Aveia em flocos','Maçã'],fx:[]}
};
/* quantas refeições por dia: tipo, horário e parte das calorias */
var DIET_N={
 3:[['cafe','07:30',.3],['almoco','12:30',.4],['jantar','19:30',.3]],
 4:[['cafe','07:30',.25],['almoco','12:30',.35],['lanche','16:00',.15],['jantar','20:00',.25]],
 5:[['cafe','07:00',.22],['lanche','10:00',.1],['almoco','12:30',.3],['lanche','16:00',.13],['jantar','19:30',.25]],
 6:[['cafe','07:00',.2],['lanche','10:00',.1],['almoco','12:30',.28],['lanche','16:00',.12],['jantar','19:30',.22],['ceia','22:00',.08]]
};
var STEP={'Ovo cozido':1};
var MAXM={'Cuscuz de milho':3,'Mandioca cozida':3,'Batata inglesa cozida':4,'Ovo mexido':1.5,'Iogurte natural':1.5,'Iogurte natural sem lactose':1.5,'Granola':2,'Whey protein':1.5,'Queijo minas frescal':2,'Pão francês':3,'Tapioca':2,'Aveia em flocos':2.5,'Pão integral de forma':2,'Banana prata':2,'Pasta de amendoim':2,'Maçã':2,'Ovo cozido':3,'Sardinha em lata (drenada)':1.5,'Atum em lata (natural)':1.5,'Tofu firme grelhado':2};
var MINM={'Pão francês':1,'Tapioca':1,'Banana prata':1,'Maçã':1,'Ovo cozido':1,'Sardinha em lata (drenada)':1,'Atum em lata (natural)':.5};
function dietMeal(T,v,kcal,prot,o,time,nm,used){used=used||{};
  var veg=o.r.veg||(o.r.carne&&o.r.peixe);
  var fxN=T.fx.slice();if(T.dr)fxN=[choose(T.fx,o)[v%Math.max(1,choose(T.fx,o).length)],T.dr];
  if(T===MT.almoco&&veg)fxN=['Feijão carioca cozido',v%2?'Grão-de-bico cozido':'Lentilha cozida','Salada de folhas e tomate','Azeite'];
  var fx=fxN.filter(function(n){return n&&food(n)&&foodOk(n,o.r)}).map(function(n){return fItem(n,1)}).filter(Boolean);
  var base=fx.reduce(function(a,b){return {k:a.k+b.k,p:a.p+b.p}},{k:0,p:0});
  var prs=choose(T.pr,o),cbs=choose(T.cb,o),isEgg=function(n){return /^Ovo/.test(n)};
  var fresh=prs.filter(function(n){return !used[n]&&!(used.ovo&&isEgg(n))});
  if(fresh.length)prs=fresh;else if(T===MT.almoco||T===MT.jantar){var leg=choose(['Grão-de-bico cozido','Lentilha cozida','Feijão preto cozido'],o).filter(function(n){return fxN.indexOf(n)<0});if(leg.length)prs=leg}
  if(!prs.length)prs=choose(['Grão-de-bico cozido','Lentilha cozida','Pasta de amendoim','Amendoim'],o);
  if(!cbs.length)cbs=choose(['Banana prata','Batata-doce cozida','Tapioca'],o);
  var pn=prs[v%prs.length],cn=cbs[v%cbs.length],P=food(pn),C=food(cn),best=null;
  if(!P||!C)return {name:nm||T.name,time:time,items:fx};
  used[pn]=1;if(isEgg(pn))used.ovo=1;
  for(var mp=MINM[pn]||.5;mp<=(MAXM[pn]||2.5)*(o.cf||1);mp+=(STEP[pn]||.5))for(var mc=MINM[cn]||.5;mc<=(MAXM[cn]||4)*(o.cf||1);mc+=(STEP[cn]||.5)){
    var k=base.k+P[2]*mp+C[2]*mc,pp=base.p+P[3]*mp+C[3]*mc,e=Math.abs(k-kcal)/kcal+Math.abs(pp-prot)/Math.max(prot,10)*.8;
    if(!best||e<best.e)best={e:e,mp:mp,mc:mc}}
  return {name:nm||T.name,time:time,items:[fItem(pn,best.mp),fItem(cn,best.mc)].concat(fx)};
}
function dietGen(){
  var p=S.profile||{},G=goals(),o=dietOpts2(p),N=DIET_N[p.ref]||DIET_N[4];o.cf=N.length===3?1.4:1;
  var mk=function(name,f,v){var nl=0,used={};return {name:name,meals:N.map(function(x,i){var T=MT[x[0]],nm=T.name;if(x[0]==='lanche'){nl++;var tot=N.filter(function(y){return y[0]==='lanche'}).length;if(tot>1)nm=nl===1?'Lanche da manhã':'Lanche da tarde'}return dietMeal(T,v+i,G.kcal*f*x[2],G.prot*x[2],o,x[1],nm,used)})}};
  var rs=REST_L.filter(function(r){return o.r[r[0]]}).map(function(r){return r[1].toLowerCase()});
  var extra=(rs.length?' Respeita: '+rs.join(', ')+'.':'')+(o.econ?' Prioriza alimentos mais baratos.':'');
  return normDiet({title:'Dieta do app',note:'Montada pelo app com as metas do seu perfil ('+fmt(G.kcal)+' kcal e '+fmt(G.prot)+' g de proteína por dia), em '+N.length+' refeições.'+extra+' É uma estimativa geral: ajuste as porções pela fome e pelo peso, e procure um nutricionista se tiver alguma condição de saúde.',
   variants:[mk('Dia de treino',1,0),mk('Dia de descanso',.9,1),mk('Outra opção',1,2)],by:'app',updatedAt:Date.now()});
}
function todayCard(){
  var G=goals(),d=nutDay(dkey(0)),t=dayTot(d),m=catMood(),left=Math.round(G.kcal-t.k);
  return '<section class="card col"><div class="row catrow"><div class="catbox">'+catSVG(m.mood,64)+'</div><div class="grow"><div class="kl">Hoje</div><div class="sm">'+esc(m.msg)+'</div></div></div>'+
  '<div class="grid2 tcols"><div class="col tcol"><div><div class="kl">Calorias</div><div class="sm"><b>'+fmt(t.k)+'</b> / '+fmt(G.kcal)+'</div>'+pbar(t.k,G.kcal)+'</div><button class="btn sm" data-a="fadd" data-v="'+defMeal()+'">Registrar refeição</button></div>'+
  '<div class="col tcol"><div><div class="kl">Água</div><div class="sm"><b>'+fmt(d.w)+'</b> / '+fmt(G.water)+' ml</div>'+pbar(d.w,G.water,'wat')+'</div>'+(copoMl()>0?'<button class="btn sm" data-a="water" data-v="'+copoMl()+'">+'+copoMl()+' ml de água</button>':'')+'</div></div></section>';
}
function foodListHTML(q){
  q=String(q||'').toLowerCase().trim();var out=[];
  if(!q)return '<p class="xs mut">Digite para buscar entre '+FOODS.length+' alimentos.</p>';
  var nq=q.normalize?q.normalize('NFD').replace(/[\u0300-\u036f]/g,''):q;
  FOODS.forEach(function(f,i){var n=f[0].toLowerCase();n=n.normalize?n.normalize('NFD').replace(/[\u0300-\u036f]/g,''):n;if(n.indexOf(nq)>-1)out.push(i)});
  if(!out.length)return '<p class="sm mut">Nenhum alimento com esse nome. Use o cadastro manual, logo abaixo.</p>';
  return (out.length>8?'<p class="xs mut">Mostrando 8 de '+out.length+'. Continue digitando para achar mais rápido.</p>':'')+out.slice(0,8).map(function(i){var f=FOODS[i],sel=UI.fsel===i;
    return '<div class="card fcard"><button class="ex" data-a="fsel" data-v="'+i+'"><span class="grow"><span class="nm">'+esc(f[0])+'</span><br><span class="sm mut">'+esc(f[1])+'</span></span><span class="tag">'+f[2]+' kcal</span></button>'+
    (sel?'<div class="chips" style="margin-top:8px">'+[.5,1,1.5,2,3].map(function(x){return '<button class="chip" data-a="fpick" data-v="'+i+'" data-x="'+x+'">'+String(x).replace('.',',')+'×</button>'}).join('')+'</div>':'')+'</div>'}).join('');
}
function estHTML(){
  var e=UI.est;if(!e)return '';
  if(e.busy)return '<div class="card"><p class="sm">Analisando…</p><button class="btn sm" data-a="stopask" style="margin-top:8px">Parar</button></div>';
  if(!e.items.length)return '<div class="card"><p class="sm">Não encontrei alimentos. Tente descrever com mais detalhe.</p></div>';
  var s=e.items.reduce(function(a,b){return a+b.k},0);
  return '<div class="card col"><b>Estimativa do Claude</b>'+e.items.map(function(x,i){return '<div class="row frow"><span class="grow"><b>'+esc(x.n)+'</b><br><span class="sm mut">'+esc(x.q)+' · P '+fmt(x.p)+' · C '+fmt(x.c)+' · G '+fmt(x.f)+'</span></span><span class="tag">'+fmt(x.k)+'</span><button class="btn sm" data-a="festx" data-v="'+i+'" aria-label="Descartar">×</button></div>'}).join('')+
  (e.note?'<p class="xs mut">'+esc(e.note)+'</p>':'')+'<button class="btn pri" data-a="festadd">Adicionar tudo ('+fmt(s)+' kcal)</button></div>';
}
function dietSugHTML(mk){
  var gs=dietMealsFor(mk);if(!gs.length)return '';
  var opt=dietOpts(),day=nutDay(dkey(UI.tab==='dieta'?UI.nd:0)),done={};(day.it||[]).forEach(function(x){if((x.m||'ceia')===mk)done[x.n]=1});
  var left=0,h='<div class="card col dsug"><b>Da sua dieta</b>'+(opt?'<p class="xs mut">Escolha uma das opções.</p>':'');
  gs.forEach(function(g){var gl=0;
    if(gs.length>1)h+='<span class="kl">'+esc(g.label)+'</span>';
    g.m.items.forEach(function(x,ii){var ok=done[x.n];if(!ok){left+=x.k;gl+=x.k}
      h+='<div class="row frow"><span class="grow"><b>'+esc(x.n)+'</b><br><span class="sm mut">'+esc(x.q||'')+(x.q?' · ':'')+fmt(x.k)+' kcal</span></span>'+
      (ok?'<span class="tag okt">Adicionado</span>':'<button class="btn sm" data-a="dsadd" data-v="'+g.vi+':'+g.mi+':'+ii+'" aria-label="Adicionar '+esc(x.n)+'">+</button>')+'</div>'});
    if(opt&&gl)h+='<button class="btn" data-a="dsgrp" data-v="'+g.vi+':'+g.mi+'">Adicionar esta opção ('+fmt(gl)+' kcal)</button>'});
  if(opt)return h+'</div>';
  return h+(left?'<button class="btn pri" data-a="dsall">Adicionar tudo ('+fmt(left)+' kcal)</button>':'<p class="sm mut">Tudo da dieta já foi adicionado nesta refeição.</p>')+'</div>';
}
function foodModal(m){
  var h='<div class="col"><div class="row between"><h2>Adicionar</h2><button class="btn sm" data-a="close">Fechar</button></div>'+
  '<div class="chips">'+MEALS.map(function(M){return '<button class="chip'+(m.meal===M[0]?' on':'')+'" data-a="fmeal" data-v="'+M[0]+'">'+M[1]+'</button>'}).join('')+'</div>';
  h+=dietSugHTML(m.meal)+'<label>'+(dietMealsFor(m.meal).length?'Outro alimento':'Buscar alimento')+'<input id="food-q" type="search" autocomplete="off" value="'+esc(UI.fq||'')+'" placeholder="arroz, frango, banana…"></label><div class="col" id="food-list" style="gap:8px">'+foodListHTML(UI.fq)+'</div>';
  if(S.sample)h+='<details class="card"'+(UI.est?' open':'')+'><summary>Foto ou descrição</summary><div class="col" style="margin-top:10px"><p class="sm mut">O Claude estima calorias e macros. Confira os valores antes de adicionar.</p>'+
    '<label class="btn lg phbtn">Foto do prato<input id="food-photo" type="file" accept="image/*" hidden></label>'+
    '<label>Ou descreva<textarea id="food-txt" placeholder="Ex.: 2 ovos mexidos, 1 pão francês com manteiga e café com leite">'+esc(UI.ftxt||'')+'</textarea></label><button class="btn" data-a="festtext">Estimar pela descrição</button>'+estHTML()+'</div></details>';
  h+='<details class="card"><summary>Cadastro manual</summary><div class="col" style="margin-top:10px"><label>Nome<input id="fm-n" placeholder="Ex.: Bolo de cenoura"></label><div class="grid2"><label>Calorias (kcal)<input id="fm-k" inputmode="decimal"></label><label>Proteína (g)<input id="fm-p" inputmode="decimal"></label><label>Carboidrato (g)<input id="fm-c" inputmode="decimal"></label><label>Gordura (g)<input id="fm-f" inputmode="decimal"></label></div><button class="btn pri" data-a="fmanual">Adicionar</button></div></details></div>';
  return h;
}
function goalsModal(){
  var G=goals(),c=calcGoals();
  return '<div class="col"><div class="row between"><h2>Metas diárias</h2><button class="btn sm" data-a="close">Fechar</button></div><p class="sm mut">Calculadas pelo seu perfil (gasto estimado e objetivo). Ajuste como preferir.</p>'+
  '<div class="grid2"><label>Calorias (kcal)<input id="g-k" inputmode="numeric" value="'+G.kcal+'"></label><label>Água (ml)<input id="g-w" inputmode="numeric" value="'+G.water+'"></label><label>Proteína (g)<input id="g-p" inputmode="numeric" value="'+G.prot+'"></label><label>Carboidrato (g)<input id="g-c" inputmode="numeric" value="'+G.carb+'"></label><label>Gordura (g)<input id="g-f" inputmode="numeric" value="'+G.fat+'"></label></div>'+
  '<button class="btn pri" data-a="gsave">Salvar metas</button><button class="btn" data-a="greset">Voltar ao cálculo ('+c.kcal+' kcal)</button><p class="xs mut">Estimativa geral para adultos, sem acompanhamento profissional. Para condições de saúde, procure um nutricionista.</p></div>';
}
function shrink(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var s=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej(new Error('img'))},'image/jpeg',.82)};im.onerror=function(){rej(new Error('img'))};im.src=u})}
function estimate(txt,file){
  if(!S.sample||(UI.est&&UI.est.busy))return;
  UI.est={busy:true,items:[],note:''};UI.err='';render();
  var base='Você é um nutricionista brasileiro. Estime calorias e macronutrientes do que a pessoa comeu, com porções típicas do Brasil. Responda SOMENTE um JSON: {"items":[{"n":"nome","q":"porção estimada","kcal":0,"p":0,"c":0,"f":0}],"note":"uma frase com a principal incerteza"}. p, c e f em gramas. Um item por alimento. Se não houver comida, devolva items vazio.';
  ctl=new AbortController();var opts={cache:false,signal:ctl.signal};
  var run=function(blob){if(blob)opts.images=[blob];return S.sample.json(base+(txt?'\n\nDescrição: '+txt:'\n\nA foto mostra a refeição.'),opts)};
  var go;
  if(file){go=Promise.resolve(S.sample.limits?S.sample.limits():null).then(function(l){if(!l||!l.images){var er=new Error('x');er.code='noimg';throw er}return shrink(file)}).then(run)}
  else go=run(null);
  go.then(function(res){
    var arr=(res&&Array.isArray(res.items)?res.items:[]).slice(0,12).map(function(x){return x&&x.n?{n:String(x.n).slice(0,60),q:String(x.q||'').slice(0,40),k:Math.round(nnum(x.kcal,3000)),p:r1(nnum(x.p,300)),c:r1(nnum(x.c,500)),f:r1(nnum(x.f,300))}:null}).filter(Boolean);
    UI.est={busy:false,items:arr,note:String((res&&res.note)||'').slice(0,160)};
  }).catch(function(e){
    UI.est=null;if(e&&e.code==='cancelled')return;
    UI.err=e&&e.code==='noimg'?'O envio de fotos não está liberado neste aparelho. Descreva a refeição em texto.':(ERRS[e&&e.code]||'Não consegui analisar agora. Tente de novo.');
  }).then(function(){ctl=null;render()});
}

var SUGS=['Monte um ABC de hipertrofia com foco em peito e costas','Troque os exercícios de barra por halteres','Inclua mais ombro e braço no dia A','Faça um treino de 40 minutos para hoje','Monte uma dieta para o meu objetivo, com dia de treino e dia de descanso','Quero uma dieta simples e barata, fácil de preparar'];
function viewClaude(){
  var c=UI.chat;
  return '<div class="col">'+(S.sample?'<div><h1>Falar com o Claude</h1><p class="mut sm" style="margin-top:6px">Peça como quiser. O Claude monta ou ajusta o treino (aba Treino) e a dieta (aba Dieta).</p></div>':
  '<div><h1>Conectar a sua IA</h1><p class="mut sm" style="margin-top:6px">Ligue o Meu Treino ao assistente de IA que você usa. Ele monta ou ajusta o treino (aba Treino) e a dieta (aba Dieta), e o resultado aparece aqui.</p></div>')+
  (S.sample?(
   (c.turns.length?'<div class="col" style="gap:8px">'+c.turns.map(function(t){return '<div class="bub '+(t.role==='user'?'u':'a')+'">'+esc(t.content)+'</div>'}).join('')+(c.busy?'<div class="bub a mut">Montando…</div>':'')+'</div>':
     '<div class="sugs">'+SUGS.map(function(s,i){return '<button class="chip" data-a="sug" data-v="'+i+'">'+esc(s)+'</button>'}).join('')+'</div>')+
   '<label>Seu pedido<textarea id="chat-in" placeholder="Ex.: quero um treino A/B/C/D de 4 dias, sem leg press">'+esc(c.text)+'</textarea></label>'+
   '<div class="row"><button class="btn pri grow" data-a="ask"'+(c.busy?' disabled':'')+'>Enviar</button>'+(c.busy?'<button class="btn" data-a="stopask">Parar</button>':'')+'</div>'
  ):mcpCard())+
  (UI.err?'<p class="sm" style="color:var(--warn)">'+esc(UI.err)+'</p>':'')+'</div>';
}
/* Fase 3: cada pessoa liga o próprio Claude ao app como conector (MCP). */
function mcpUrl(){var c=window.MT_CONFIG||{};return c.SUPABASE_URL?c.SUPABASE_URL.replace(/\/+$/,'')+'/functions/v1/mcp':''}
function askAI(){return S.sample?'Pedir ao Claude':'Pedir à sua IA'}
var AIS=[
 ['Claude','Funciona no plano grátis, no app e no site. É o que já testamos.',
  ['No Claude, abra <b>Configurações</b> e depois <b>Conectores</b>.','Toque em <b>Adicionar conector personalizado</b>, dê o nome Meu Treino e cole o endereço.','Entre com o seu e-mail do app e toque em <b>Permitir</b>.']],
 ['ChatGPT','Só pelo site, no computador. A opção depende do plano: no Pro o ChatGPT só lê os dados e não consegue salvar treino ou dieta.',
  ['Em chatgpt.com, abra <b>Plugins</b> no menu lateral.','Toque em <b>+</b> e escolha <b>Adicionar servidor MCP personalizado</b>.','Dê o nome Meu Treino, cole o endereço e escolha a autenticação <b>OAuth</b>.','Marque o aviso, crie e instale. Entre com o seu e-mail do app e toque em <b>Permitir</b>.','Numa conversa nova, digite <b>@</b> e escolha Meu Treino.']],
 ['Perplexity','Pelo site, no computador.',
  ['Em perplexity.ai, abra <b>Plugins</b> no menu lateral.','Toque em <b>Adicionar personalizado</b>, depois <b>Adicionar conector MCP</b> e escolha <b>Remoto</b>.','Dê o nome Meu Treino e cole o endereço. Em <b>Avançado</b>, deixe a autenticação em <b>OAuth</b>.','Marque o aviso, adicione e toque em <b>Conectar</b>. Entre com o seu e-mail do app e toque em <b>Permitir</b>.']],
 ['Le Chat (Mistral)','Pelo site.',
  ['Abra a página <b>Conectores</b> e toque em <b>Adicionar conector</b>.','Escolha <b>Conector MCP personalizado</b>, dê o nome MeuTreino (sem espaço) e cole o endereço.','Toque em <b>Conectar</b>, entre com o seu e-mail do app e toque em <b>Permitir</b>.']],
 ['Muse (Meta)','O Muse abre a tela <b>Armazenamento seguro de credenciais</b> (Adicionar conector personalizado), com dois campos: o endereço do servidor e o <b>ID do cliente</b>. No ID do cliente vai o código do Muse abaixo, e não o seu e-mail.',
  ['Numa conversa com o Muse, cole o texto pronto abaixo e envie. Ele abre a tela <b>Adicionar conector personalizado</b>.','No primeiro campo fica o endereço do servidor (termina em <b>supabase.co</b>). Se estiver vazio, cole o endereço (botão <b>Copiar endereço</b>, acima).','No campo <b>ID do cliente</b>, cole o código do Muse (botão <b>Copiar código do Muse</b>, aqui embaixo).','Toque em <b>Adicionar</b>. Na tela do Meu Treino, entre com o seu e-mail do app e toque em <b>Permitir</b>.'],'muse']
];
function museId(){var c=window.MT_CONFIG||{};return /^[0-9a-f-]{36}$/.test(c.MUSE_CLIENT_ID||'')?c.MUSE_CLIENT_ID:''}
function museMsg(){return 'Conecte o servidor MCP "Meu Treino".\nEndereço (URL): '+mcpUrl()+'\nAutenticação: OAuth\nID do cliente (client ID): '+museId()+'\nNão use o meu e-mail no ID do cliente. Depois abra a tela de login do Meu Treino para eu entrar com o meu e-mail.'}
function museBox(){if(!museId())return '';return '<p class="sm"><b>ID do cliente (código do Muse)</b></p><div class="mcpurl">'+esc(museId())+'</div><button class="btn" data-a="copymuseid">'+(UI.museIdCopied?'Código copiado':'Copiar código do Muse')+'</button>'+
  '<p class="xs mut">Texto pronto para mandar na conversa com o Muse:</p><div class="mcpurl" style="white-space:pre-wrap">'+esc(museMsg())+'</div><button class="btn" data-a="copymuse">'+(UI.museCopied?'Texto copiado':'Copiar texto para o Muse')+'</button>'}
/* Quais IAs a pessoa já autorizou: lido na hora do próprio login (Supabase Auth), só na memória da tela. Nada é gravado. */
var AI_RE={'Claude':/claude|anthropic/i,'ChatGPT':/chatgpt|openai/i,'Perplexity':/perplexity/i,'Le Chat (Mistral)':/mistral|le ?chat/i,'Muse (Meta)':/muse|meta/i};
function grantsLoad(force){
  if(S.sample||!S.cloud||UI.grBusy||(navigator.onLine===false))return;
  if(!force&&UI.grAt&&Date.now()-UI.grAt<60000)return;
  var sb=sbClient();if(!sb||!sb.auth||!sb.auth.oauth||!sb.auth.oauth.listGrants)return;
  UI.grBusy=1;
  sb.auth.oauth.listGrants().then(function(r){
    UI.grBusy=0;UI.grAt=Date.now();
    var d=r&&!r.error?r.data:null,arr=Array.isArray(d)?d:(d&&(d.grants||d.items||d.data))||null;
    if(!Array.isArray(arr)){if(UI.modal&&UI.modal.t==='aiadj'&&!UI.session)render();return}
    var L=arr.map(function(g){var c=(g&&g.client)||{};return {id:String(g.client_id||c.client_id||c.id||''),n:String(g.client_name||c.client_name||c.name||'')}});
    var ch=JSON.stringify(L)!==JSON.stringify(UI.grants);UI.grants=L;
    if(ch&&!UI.session&&!UI.rest){if(UI.modal&&UI.modal.t==='aiadj')render();else if(UI.tab==='claude'&&!UI.modal)render();else{var ac=$('#aicard');if(ac)ac.outerHTML=aiCard(1)}}
  }).catch(function(){UI.grBusy=0;UI.grAt=Date.now();if(UI.modal&&UI.modal.t==='aiadj'&&!UI.session)render()});
}
function aiConn(a){var g=UI.grants;if(!g||!g.length)return false;var re=AI_RE[a[0]],mid=a[3]==='muse'?museId():'';
  return g.some(function(x){return (mid&&x.id===mid)||(re&&re.test(x.n))})}
var OKC='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M6.5 12.5l3.5 3.5 7.5-8"/></svg>';
function mcpCard(){
  var u=mcpUrl();if(!u)return '<div class="card"><p class="sm mut">O app já monta o treino (pelo seu perfil) e a dieta (aba Dieta) sozinho, sem IA.</p></div>';
  setTimeout(grantsLoad,0);
  var con=AIS.filter(aiConn).map(function(a){return a[0]});
  return '<div class="card col"><b>Endereço do Meu Treino</b>'+
  '<p class="sm mut">Todo assistente que aceita conectores MCP usa este mesmo endereço. Você entra com o seu e-mail do app e escolhe se permite o acesso.</p>'+
  '<div class="mcpurl">'+esc(u)+'</div>'+
  '<button class="btn" data-a="copymcp">'+(UI.copied?'Endereço copiado':'Copiar endereço')+'</button></div>'+
  '<div class="card col"><b>Como conectar em cada assistente</b>'+
  (con.length?'<p class="sm aion">'+OKC+'<span>Conectado: '+esc(con.join(con.length>2?', ':' e ').replace(/, ([^,]*)$/,' e $1'))+'</span></p>':'')+
  AIS.map(function(a){var ok=aiConn(a);return '<details class="aiw'+(ok?' ok':'')+'"'+(a[3]==='muse'&&UI.museOpen?' open':'')+'><summary><span class="grow">'+a[0]+'</span>'+(ok?'<span class="aic">'+OKC+'Conectado</span>':'')+'</summary><p class="xs mut">'+a[1]+'</p><ol class="sm" style="margin:0;padding-left:20px;display:grid;gap:6px">'+a[2].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>'+(a[3]==='muse'?museBox():'')+'</details>'}).join('')+
  '<p class="xs mut">Gemini e Copilot ainda não aceitam esse tipo de conexão no Brasil. Os menus podem mudar de nome com o tempo.</p></div>'+
  '<div class="card col"><p class="xs mut">Depois de conectar, peça, por exemplo: “Monte um treino de 4 dias para mim no Meu Treino”. A IA lê o seu perfil e salva o treino. Para a dieta: “Monte uma dieta para o meu objetivo no Meu Treino”.</p>'+
  '<p class="xs mut">O app também monta o treino e a dieta sozinho, sem IA, pelas abas Treino e Dieta.</p></div>';
}
function whoHTML(){
  var P=S.meta.profiles;
  return '<div class="chips" aria-label="Perfis">'+P.map(function(x,i){return '<button class="chip'+(x.id===S.pid?' on':'')+'" data-a="who" data-v="'+x.id+'">'+esc(x.name||('Perfil '+(i+1)))+'</button>'}).join('')+'<button class="chip" data-a="newprof">+ Novo perfil</button></div>';
}
function modalHTML(){
  var m=UI.modal;if(!m)return '';
  if(m.t==='plus')return '<div class="modal" data-a="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Registrar">'+plusModal()+'</div></div>';
  if(m.t==='aiadj')return '<div class="modal" data-a="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Ajustar com a sua IA">'+aiAdjModal()+'</div></div>';
  if(m.t==='hist')return '<div class="modal" data-a="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="'+(m.k==='dt'?'Dietas anteriores':'Treinos anteriores')+'">'+histHTML(m)+'</div></div>';
  if(m.t==='saude')return '<div class="modal" data-a="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Saúde do app">'+saudeHTML(m)+'</div></div>';
  if(m.t==='qz')return '<div class="modal" data-a="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="'+QZ[m.k].t+'">'+qzHTML(m)+'</div></div>';
  var d=S.plan&&planDay(),h='';
  if(m.t==='ex'){
    var it=d.items[m.i],r=rx(it),w=nextW(r),L=S.last[r.id];
    h='<div class="col"><div class="row between"><h2>'+esc(r.n)+'</h2><button class="btn sm" data-a="close">Fechar</button></div>'+
    '<div class="figbox">'+figSVG(r.a)+'</div>'+
    '<p>'+esc(r.dica)+'</p>'+
    '<div class="card sm"><b>Carga sugerida:</b> '+(tk(it)?'sem carga (tempo)':(w==null?'peso do corpo':w+' kg'+(r.h?' em cada mão':'')))+
    (L&&L.w?'<br><span class="mut">Última vez: '+L.w+' kg'+(L.ok?' (completou todas as repetições, tente subir)':'')+'</span>':'')+
    '<br><span class="mut xs">Estimativa pelo seu peso, idade e nível. Ajuste pela sua sensação.</span></div>'+
    (L&&L.pw!=null?'<div class="card col">'+prLine(L)+exChart(L,90)+'</div>':'')+noteHTML(r.id)+
    '<div class="grid2" style="grid-template-columns:1fr 1fr 1fr"><label>Séries<input id="ed-sets" type="number" inputmode="numeric" min="1" max="10" value="'+it.sets+'"></label><label>Reps<input id="ed-reps" value="'+esc(it.reps)+'"></label><label>Descanso (s)<input id="ed-rest" type="number" inputmode="numeric" min="15" max="300" value="'+it.rest+'"></label></div>'+
    '<div class="row wrap"><button class="btn pri grow" data-a="saveedit" data-v="'+m.i+'">Salvar</button>'+(varsFor(it,d.items).length?'<button class="btn" data-a="varmodal" data-s="0" data-v="'+m.i+'">Variações</button>':'')+'<button class="btn" data-a="swapmodal" data-v="'+m.i+'">Trocar</button><button class="btn bad" data-a="del" data-v="'+m.i+'">Remover</button></div>'+
    '<a class="sm" href="https://www.youtube.com/results?search_query='+encodeURIComponent('como fazer '+r.n+' execução correta')+'" target="_blank" rel="noopener">Ver vídeo no YouTube</a></div>';
  }else if(m.t==='note'){h=noteModal(m);
  }else if(m.t==='plates'){h=platesModal(m);
  }else if(m.t==='time'){h=timeModal(m);
  }else if(m.t==='food'){h=foodModal(m);
  }else if(m.t==='goals'){h=goalsModal();
  }else if(m.t==='var'){
    var vit=m.s?UI.session.items[m.i]:d.items[m.i],vr=rx(vit),vl=varsFor(vit,m.s?UI.session.items:d.items);
    h='<div class="col"><div class="row between"><h2>Variações</h2><button class="btn sm" data-a="close">Fechar</button></div>'+
    '<p class="mut sm">Aparelho ocupado? Faça uma destas para trabalhar o mesmo músculo ('+esc(vr.n)+').'+(m.s?' "Usar hoje" vale só para este treino. "Tornar principal" troca no seu plano para sempre.':' "Tornar principal" troca o exercício no seu plano.')+'</p>'+
    vl.map(function(e){return '<div class="card col"><div class="row"><span class="thumb">'+figSVG(e.a)+'</span><span class="grow"><b>'+esc(e.n)+'</b><br><span class="tag">'+eqLabel(e)+'</span></span></div><p class="sm mut">'+esc(e.dica)+'</p><div class="row wrap">'+(m.s?'<button class="btn pri grow" data-a="varuse" data-v="'+m.i+'" data-id="'+e.id+'">Usar hoje</button>':'')+'<button class="btn'+(m.s?'':' pri')+' grow" data-a="varmain" data-s="'+(m.s?1:0)+'" data-v="'+m.i+'" data-id="'+e.id+'">Tornar principal</button></div></div>'}).join('')+'</div>';
  }else if(m.t==='swap'||m.t==='add'){
    h='<div class="col"><div class="row between"><h2>'+(m.t==='swap'?'Trocar exercício':'Adicionar exercício')+'</h2><button class="btn sm" data-a="close">Fechar</button></div>'+
    (m.t==='add'?'<div class="chips">'+Object.keys(GL).map(function(k){return '<button class="chip'+(k===(m.g||'peito')?' on':'')+'" data-a="addg" data-v="'+k+'">'+GL[k]+'</button>'}).join('')+'</div>':'<p class="mut sm">Opções para '+esc(GL[rx(d.items[m.i]).g]||'este grupo')+'</p>')+
    '<input id="ex-q" type="search" autocomplete="off" value="'+esc(m.q||'')+'" placeholder="'+(m.t==='add'?'Buscar em todos os exercícios':'Buscar pelo nome')+'">'+
    '<div id="ex-res" class="col">'+exResHTML(m,d)+'</div></div>';
  }
  return '<div class="modal" data-a="bg"><div class="sheet" role="dialog" aria-modal="true">'+h+'</div></div>';
}

/* ---------- Treino guiado ---------- */
function repLo(s){var n=String(s).match(/\d+/g);return n?+n[0]:10}
function repHi(s){var n=String(s).match(/\d+/g);return n?+n[n.length-1]:10}
function fmtT(sec){sec=Math.max(0,sec);return Math.floor(sec/60)+':'+('0'+(sec%60)).slice(-2)}
/* ---------- Progresso ponderado do treino ---------- */
/* cada exercicio vale (carga planejada x series x repeticoes); 70% proporcional a esse volume, 30% igual para todos */
function pvOf(s,i){
  s.pv=s.pv||{};if(s.pv[i])return s.pv[i];
  var it=s.items[i],r=rx(it),bw=(S.profile&&+S.profile.peso)||70,kd=tk(it),lo=kd==='s'?30:repLo(it.reps),hi=kd==='s'?45:repHi(it.reps),rm=kd==='s'?12:(lo+hi)/2,load;
  if(r.f){var w=nextW(r);load=w>0?w*(r.h?2:1):bw*.3}else load=bw*(r.t==='c'?.5:.2);
  return s.pv[i]={kd:kd,rm:rm,load:load,lo:lo,h:!!r.h,f:!!r.f,score:it.sets*rm*load*(r.t==='c'?1:.75)};
}
function shares(s){
  var n=s.items.length,sc=[],tot=0,i;
  for(i=0;i<n;i++){var v=pvOf(s,i).score;sc.push(v);tot+=v}
  return sc.map(function(v){return .7*(tot>0?v/tot:1/n)+.3/n});
}
function exProg(s,i){
  var it=s.items[i],lg=s.logs[i]||[],pv=pvOf(s,i),sum=0;
  lg.forEach(function(q){
    var qu;
    if(pv.kd)qu=Math.min(1,q.r/pv.lo);
    else{var lq=(pv.f&&q.w>0)?(q.w*(pv.h?2:1))/pv.load:1;qu=Math.min(1,lq*q.r/pv.rm)}
    sum+=qu;
  });
  return Math.min(1,sum/it.sets);
}
function pctNow(s){var sh=shares(s),t=0;s.items.forEach(function(it,i){t+=sh[i]*exProg(s,i)});return t*100}
function exMin(it,done){return Math.max(0,it.sets-done)*(setSec(it)+it.rest)/60}
function leftMin(s){var t=0;s.items.forEach(function(it,i){if(i>=s.e&&!s.cut[i])t+=exMin(it,(s.logs[i]||[]).length)});return t}
function nextIdx(s){for(var j=s.e+1;j<s.items.length;j++)if(!s.cut[j])return j;return -1}
function prevIdx(s){for(var j=s.e-1;j>=0;j--)if(!s.cut[j])return j;return -1}
function stopHint(s){
  var sh=shares(s),n=s.items.length,base=0,j,last=-1;
  for(j=0;j<s.e;j++)base+=sh[j]*exProg(s,j);
  for(j=0;j<n;j++)if(j>=s.e&&!s.cut[j])last=j;
  var cum=base;
  for(var i=s.e;i<n;i++){
    if(s.cut[i])continue;
    cum+=sh[i];
    if(cum>=.85){return i===last?null:{i:i,pct:Math.round(cum*100)}}
  }
  return null;
}
function planTime(s,X){
  var sh=shares(s),n=s.items.length,cand=[],i,j;
  for(i=s.e;i<n;i++){
    if(s.cut[i])continue;
    var lg=(s.logs[i]||[]).length,it=s.items[i];
    cand.push({i:i,n:rx(it).n,g:rx(it).g,val:sh[i]*(1-exProg(s,i)),t:Math.max(.5,exMin(it,lg)),forced:lg>0&&lg<it.sets});
  }
  var cov={};for(j=0;j<s.e;j++)if(exProg(s,j)>=.5)cov[rx(s.items[j]).g]=1;
  var keep={},used=0;
  var take=function(c){if(keep[c.i]||used+c.t>X+.01)return;keep[c.i]=1;used+=c.t;cov[c.g]=1};
  cand.filter(function(c){return c.forced}).forEach(take);
  var by=cand.slice().sort(function(a,b){return b.val/b.t-a.val/a.t});
  var gs={};cand.forEach(function(c){if(!cov[c.g])gs[c.g]=1});
  Object.keys(gs).forEach(function(g){if(cov[g])return;var b=by.filter(function(c){return c.g===g&&!keep[c.i]})[0];if(b)take(b)});
  by.forEach(take);
  var kept=cand.filter(function(c){return keep[c.i]}),cut=cand.filter(function(c){return !keep[c.i]});
  var pct=pctNow(s)+kept.reduce(function(a,c){return a+c.val*100},0);
  return {keep:kept,cut:cut,min:used,pct:Math.round(pct)};
}
function progBlock(s){
  var sh=shares(s),pct=Math.round(pctNow(s)),lm=Math.round(leftMin(s)),hint=stopHint(s);
  var seg=s.items.map(function(it,i){return '<i class="'+(i===s.e?'cur ':'')+(s.cut[i]?'cut':'')+'" style="flex:'+(sh[i]*100).toFixed(2)+'" title="'+esc(rx(it).n)+'"><b style="width:'+Math.round(exProg(s,i)*100)+'%"></b></i>'}).join('');
  return '<div class="col" style="gap:8px"><div class="row between"><b class="pct">Treino '+pct+'%</b><span class="sm mut">faltam ≈ '+lm+' min</span></div><div class="seg" role="img" aria-label="Progresso do treino. Quanto maior o trecho, mais o exercício vale.">'+seg+'</div>'+
  (hint?'<p class="xs mut">Se precisar parar: depois de <b>'+esc(rx(s.items[hint.i]).n)+'</b> você chega a ≈ '+hint.pct+'%.</p>':'')+
  '<button class="btn sm" data-a="time">Estou sem tempo</button></div>';
}
function timeModal(m){
  var s=UI.session,X=m.x||20,p=planTime(s,X),now=Math.round(pctNow(s));
  var h='<div class="col"><div class="row between"><h2>Estou sem tempo</h2><button class="btn sm" data-a="close">Fechar</button></div><p class="sm mut">Quanto tempo você tem? O app mantém os exercícios que mais valem no treino e pula os de menor peso, sem deixar um músculo de fora.</p>'+
  '<div class="chips">'+[10,15,20,30,45].map(function(x){return '<button class="chip'+(x===X?' on':'')+'" data-a="timeset" data-v="'+x+'">'+x+' min</button>'}).join('')+'</div>';
  var sh=shares(s);
  if(!p.cut.length)h+='<div class="card"><p>Dá tempo de fazer tudo (≈ '+Math.round(p.min)+' min). Você termina com 100%.</p></div>';
  else{
    h+='<div class="card col"><b>Faça (≈ '+Math.round(p.min)+' min)</b>'+p.keep.map(function(c){return '<div class="row between"><span>'+esc(c.n)+'</span><span class="tag ok">vale '+Math.round(sh[c.i]*100)+'%</span></div>'}).join('')+'</div>'+
    '<div class="card col"><b>Pule</b>'+p.cut.map(function(c){return '<div class="row between"><span>'+esc(c.n)+'</span><span class="tag">vale '+Math.round(sh[c.i]*100)+'%</span></div>'}).join('')+'</div>'+
    '<p class="sm">Hoje você está em <b>'+now+'%</b> e termina com ≈ <b>'+p.pct+'%</b> do treino.</p><button class="btn pri lg" data-a="timeapply">Seguir com esse plano</button>';
  }
  if(Object.keys(s.cut).length)h+='<button class="btn" data-a="timeclear">Desfazer cortes</button>';
  return h+'</div>';
}

function viewSession(){
  var s=UI.session;
  if(s.done){
    return '<div class="col"><h1>Treino concluído</h1><div class="card col"><div class="row between"><span class="mut">Séries feitas</span><b class="big" style="font-size:34px">'+s.rec.sets+'</b></div><div class="row between"><span class="mut">Volume total</span><b class="big" style="font-size:34px">'+Math.round(s.rec.vol).toLocaleString('pt-BR')+' kg</b></div><div class="row between"><span class="mut">Do treino planejado</span><b class="big" style="font-size:34px">'+(s.rec.pct==null?100:s.rec.pct)+'%</b></div><div class="row between"><span class="mut">Duração</span><b class="big" style="font-size:34px">'+Math.max(1,Math.round((s.rec.end-s.t0)/60000))+' min</b></div></div>'+(s.pr&&Object.keys(s.pr).length?'<div class="card col"><b class="prtag">Recordes de hoje</b>'+Object.keys(s.pr).map(function(k){var q=s.pr[k];return '<p class="sm">'+esc(q.n)+': <b>'+fmtKg(q.w)+' kg × '+q.r+'</b></p>'}).join('')+'</div>':'')+((s.rec.out&&s.rec.out.length)?'<p class="sm">Ficou de fora: '+esc(s.rec.out.join(', '))+'.</p>':'')+'<p class="mut sm">As cargas que você usou viram a base da sugestão do próximo treino.</p><button class="btn pri lg" data-a="endsession">Voltar ao plano</button></div>';
  }
  var it=s.items[s.e],r=rx(it),n=s.items.length,logs=s.logs[s.e]||[],no=logs.length+1,sh=shares(s);
  var w0=logs.length?logs[logs.length-1].w:nextW(r);
  var kd=tk(it),un=kd==='s'?' s':(kd==='min'?' min':'');
  var hasW=!kd&&(w0!=null||(S.last[r.id]&&S.last[r.id].w>0));
  var r0=kd==='s'?30:repLo(it.reps);
  return '<div class="col">'+
  '<div class="row between"><button class="btn sm" data-a="quit">Sair</button><span class="sm mut">Exercício '+(s.e+1)+' de '+n+'</span></div>'+
  progBlock(s)+
  '<div class="figbox">'+figSVG(r.a)+'</div>'+
  '<div><div class="row between" style="align-items:flex-start"><h2>'+esc(r.n)+'</h2><span class="tag">vale '+Math.round(sh[s.e]*100)+'%</span></div><p class="sm mut" style="margin-top:4px">'+esc(r.dica)+'</p></div>'+
  noteHTML(r.id)+
  (hasW?'<button class="btn sm" data-a="plates" data-bar="'+(r.bar?1:0)+'">'+(r.bar?'Anilhas e aquecimento':'Aquecimento')+'</button>':'')+
  '<div class="card col"><div class="row between"><span><span class="big">Série '+no+'</span> <span class="mut">de '+it.sets+'</span></span><span class="tag">meta '+esc(it.reps)+'</span></div>'+
  (logs.length?'<div class="row wrap">'+logs.map(function(q,i){return '<span class="tag ok">S'+(i+1)+' '+(q.w?q.w+'kg×':'')+q.r+un+'</span>'}).join('')+'</div>':'')+
  '<div class="steps">'+(hasW?'<label>Carga (kg'+(r.h?', cada mão':'')+')<div class="stepper"><button class="btn" data-a="step" data-t="sw" data-d="-2.5" aria-label="Diminuir carga">−</button><input id="sw" type="number" inputmode="decimal" step="0.5" value="'+(w0!=null?w0:0)+'"><button class="btn" data-a="step" data-t="sw" data-d="2.5" aria-label="Aumentar carga">+</button></div></label>':'<div class="mut sm" style="align-self:center">'+(kd?'Sem carga':'Peso do corpo')+'</div>')+
  '<label>'+(kd==='s'?'Segundos':(kd==='min'?'Minutos':'Repetições'))+'<div class="stepper"><button class="btn" data-a="step" data-t="sr" data-d="-1" aria-label="Menos">−</button><input id="sr" type="number" inputmode="numeric" value="'+r0+'"><button class="btn" data-a="step" data-t="sr" data-d="1" aria-label="Mais">+</button></div></label></div>'+
  '<button class="btn pri lg" data-a="setdone">Concluir série</button></div>'+
  ''+((!logs.length&&varsFor(it,s.items).length)?'<button class="btn lg" data-a="varmodal" data-s="1" data-v="'+s.e+'">Aparelho ocupado? Ver variações ('+varsFor(it,s.items).length+')</button>':'')+'<div class="row"><button class="btn grow" data-a="prevex"'+(prevIdx(s)<0?' disabled':'')+'>Anterior</button><button class="btn grow" data-a="skipex">Pular exercício</button></div>'+
  '</div>'+
  (UI.rest?'<div class="rest" role="alertdialog" aria-label="Descanso"><p class="mut">Descanso</p><div class="big" id="rt">'+fmtT(Math.ceil((UI.rest.end-Date.now())/1000))+'</div>'+(UI.rest.pr?'<p class="prnew">Novo recorde: '+esc(UI.rest.pr)+'</p>':'')+'<p class="sm mut">'+UI.rest.next+'</p><p class="sm">Treino em '+Math.round(pctNow(UI.session))+'%</p><div class="row"><button class="btn" data-a="restadd">+15 s</button><button class="btn pri" data-a="restskip">Pular descanso</button></div></div>':'');
}
var restT=null,wake=null;
function beep(){try{var C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.15;o.start();o.stop(c.currentTime+.25)}catch(e){}try{navigator.vibrate&&navigator.vibrate(200)}catch(e){}}
function startRest(sec,next,pr){
  clearInterval(restT);UI.rest={end:Date.now()+sec*1000,next:next,pr:pr||''};if(pr){try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}}render();
  restT=setInterval(function(){
    if(!UI.rest){clearInterval(restT);return}
    var left=Math.ceil((UI.rest.end-Date.now())/1000),el=$('#rt');if(el)el.textContent=fmtT(left);
    if(left<=0){endRest(true)}
  },250);
}
function endRest(b){clearInterval(restT);UI.rest=null;if(b)beep();render()}
function startSession(){
  var d=planDay();
  UI.session={d:S.plan.days.indexOf(d),name:d.name,title:d.title,items:JSON.parse(JSON.stringify(d.items)),base:d.items.map(function(x){return x.ex}),e:0,logs:{},cut:{},pv:{},done:false,t0:Date.now()};
  getWake();
  render();window.scrollTo(0,0);
}
/* treino em andamento fica salvo no aparelho: se o celular fechar o app, ele volta de onde parou */
var curOn=false;
function saveCur(){
  var s=UI.session;
  if(s&&!s.done){lsPut('cur',{pid:S.pid,s:s,r:UI.rest&&UI.rest.end>Date.now()?{end:UI.rest.end,next:UI.rest.next,pr:UI.rest.pr||''}:null,at:Date.now()});curOn=true}
  else if(curOn&&!UI.resumeAsk)dropCur();
}
function dropCur(){var o=lsAll();if(o.cur){delete o.cur;try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}curOn=false}
function getWake(){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){wake=l}).catch(function(){})}catch(e){}}
function resumeCur(c){
  if(c.pid!==S.pid){S.pid=c.pid;lsPut('pid',c.pid);loadLocal();if(S.C)subscribe()}
  UI.session=c.s;UI.resumeAsk=null;UI.tab='inicio';getWake();
  if(c.r&&c.r.end>Date.now()){startRest((c.r.end-Date.now())/1000,c.r.next,'');UI.rest.pr=c.r.pr||'';render()}
  else render();
  window.scrollTo(0,0);
}
function agoTxt(ms){var m=Math.round(ms/60000);if(m<60)return m+' min';var h=Math.floor(m/60);return h+(h===1?' hora':' horas')}
function resumeCard(){
  var c=UI.resumeAsk;if(!c)return '';
  var n=Object.keys(c.s.logs||{}).reduce(function(a,k){return a+((c.s.logs[k]||[]).length)},0);
  return '<div class="card col"><b>Treino em andamento: '+esc(c.s.title||c.s.name||'')+'</b><p class="sm mut">Você parou há '+agoTxt(Date.now()-c.at)+(n?', com '+n+(n===1?' série feita':' séries feitas'):'')+'. Quer continuar de onde parou?</p>'+
    '<div class="row"><button class="btn pri grow" data-a="curgo">Continuar</button><button class="btn grow" data-a="curend">'+(n?'Encerrar e salvar':'Descartar')+'</button></div></div>';
}
function releaseWake(){try{if(wake){wake.release();wake=null}}catch(e){}}
function finishEx(){
  var s=UI.session,it=s.items[s.e],r=rx(it),lg=s.logs[s.e]||[];
  if(lg.length){
    var ok=!tk(it)&&lg.length>=it.sets&&lg.every(function(q){return q.r>=repHi(it.reps)});
    var L0=S.last[r.id]=Object.assign({},S.last[r.id]||{},{w:lg[lg.length-1].w,ok:ok,d:Date.now()});
    if(!tk(it))logTop(L0,todayKey(),topSet(lg));
    W('last',S.last);
  }
}
/* ---------- Evolução e recordes por exercício (guardado junto da última carga) ---------- */
function topSet(lg){var b=null;(lg||[]).forEach(function(q){var w=+q.w||0,r=+q.r||0;if(w>0&&r>0&&(!b||w>b.w||(w===b.w&&r>b.r)))b={w:w,r:r}});return b}
function beats(t,L){return !!(t&&L&&L.pw!=null&&(t.w>L.pw||(t.w===L.pw&&t.r>(L.pr||0))))}
function logTop(L,day,t){
  if(!t)return;var h=Array.isArray(L.h)?L.h:(L.h=[]),i;
  for(i=0;i<h.length;i++){if(h[i][0]===day){if(t.w>h[i][1]||(t.w===h[i][1]&&t.r>h[i][2]))h[i]=[day,t.w,t.r];break}}
  if(i===h.length)h.push([day,t.w,t.r]);
  h.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0});if(h.length>40)h.splice(0,h.length-40);
  if(L.pw==null||t.w>L.pw||(t.w===L.pw&&t.r>(L.pr||0))){L.pw=t.w;L.pr=t.r;L.pd=day}
}
/* monta a evolução a partir do histórico que já existe, uma vez por perfil */
function ensureHist(){
  if(!S.last||S.last._hv)return false;
  var ss=(S.sessions||[]).slice().sort(function(a,b){return a.d-b.d});
  ss.forEach(function(x){var day=dkey8(x.d);(x.ex||[]).forEach(function(e){if(!e||!e.id||e.u)return;var t=topSet(e.s);if(!t)return;var L=S.last[e.id]=S.last[e.id]||{};logTop(L,day,t)})});
  S.last._hv=1;return true;
}
function dkey8(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function exName(id){var e=EXBY[id];if(e)return e.n;var f=null;(S.sessions||[]).some(function(x){return (x.ex||[]).some(function(y){if(y.id===id){f=y.n;return true}})});return f||String(id).replace(/^c:/,'')}
function histIds(){return Object.keys(S.last||{}).filter(function(k){var L=S.last[k];return k.charAt(0)!=='_'&&L&&Array.isArray(L.h)&&L.h.length}).sort(function(a,b){var x=S.last[a].h,y=S.last[b].h;return x[x.length-1][0]<y[y.length-1][0]?1:-1})}
function exChart(L,H){
  var a=(L&&L.h)||[];if(a.length<2)return '';H=H||120;
  var W_=320,ws=a.map(function(x){return x[1]}),mn=Math.min.apply(null,ws),mx=Math.max.apply(null,ws);if(mx-mn<2.5){mx+=1.25;mn-=1.25}
  var pts=a.map(function(x,i){return [10+i*(W_-20)/(a.length-1),H-14-(x[1]-mn)/(mx-mn)*(H-28)]});
  return '<svg class="exch" viewBox="0 0 '+W_+' '+H+'" width="100%" height="'+H+'" role="img" aria-label="Evolução da carga" preserveAspectRatio="none">'+
  '<polyline points="'+pts.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'+
  pts.map(function(q,i){var pr=a[i][1]===L.pw&&a[i][0]===L.pd;return '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(pr?5.5:3.5)+'" fill="'+(pr?'var(--hi)':'var(--ac)')+'"/>'}).join('')+'</svg>'+
  '<div class="row between xs mut"><span>'+fmtDK(a[0][0])+' · '+fmtKg(a[0][1])+' kg</span><span>'+fmtDK(a[a.length-1][0])+' · '+fmtKg(a[a.length-1][1])+' kg</span></div>';
}
function prLine(L){return L&&L.pw!=null?'<p class="sm"><b class="prtag">Recorde</b> '+fmtKg(L.pw)+' kg × '+L.pr+' <span class="mut xs">em '+fmtDK(L.pd)+'</span></p>':''}
function evoCard(){
  var ids=histIds();
  if(!ids.length)return '<div class="card col"><b>Evolução por exercício</b><p class="sm mut">Conclua séries com carga e o gráfico de cada exercício aparece aqui, com o seu recorde.</p></div>';
  var id=ids.indexOf(UI.hx)>=0?UI.hx:ids[0],L=S.last[id],a=L.h,d=a.length>1?a[a.length-1][1]-a[0][1]:0;
  return '<div class="card col"><b>Evolução por exercício</b>'+
  '<select id="hx-sel" aria-label="Exercício">'+ids.map(function(k){return '<option value="'+esc(k)+'"'+(k===id?' selected':'')+'>'+esc(exName(k))+'</option>'}).join('')+'</select>'+
  prLine(L)+(a.length>1?exChart(L)+'<p class="xs mut">'+a.length+' treinos registrados · '+(d>=0?'+':'−')+fmtKg(Math.abs(d))+' kg desde o primeiro</p>':'<p class="sm mut">Faça este exercício mais uma vez para ver o gráfico.</p>')+'</div>';
}
/* ---------- Notas por exercício ---------- */
function noteOf(id){var L=S.last[id];return L&&L.nt?String(L.nt):''}
function noteHTML(id){var n=noteOf(id);return '<div class="note row between"><span class="sm grow">'+(n?'<b>Sua nota:</b> '+esc(n):'<span class="mut">Sem nota. Anote banco, assento ou pegada.</span>')+'</span><button class="btn sm" data-a="note" data-id="'+esc(id)+'">'+(n?'Editar':'Anotar')+'</button></div>'}
function noteModal(m){var n=noteOf(m.id);return '<div class="col"><div class="row between"><h2>Nota</h2><button class="btn sm" data-a="close">Fechar</button></div><p class="sm mut">'+esc(exName(m.id))+'. A nota aparece toda vez que você fizer este exercício.</p><textarea id="note-in" maxlength="140" rows="3" placeholder="Ex.: banco no furo 4, pegada fechada">'+esc(n)+'</textarea><div class="row"><button class="btn pri grow" data-a="notesave" data-id="'+esc(m.id)+'">Salvar</button>'+(n?'<button class="btn bad" data-a="notedel" data-id="'+esc(m.id)+'">Apagar</button>':'')+'</div></div>'}
/* ---------- Anilhas e aquecimento ---------- */
var PLATES=[25,20,15,10,5,2.5,1.25];
function r25(v){return Math.round(v/2.5)*2.5}
function platesFor(total,bar){var side=(total-bar)/2,out=[];if(side<0)return null;PLATES.forEach(function(p){while(side>=p-1e-9){out.push(p);side=Math.round((side-p)*100)/100}});return {p:out,rest:side}}
function plateTxt(total,bar){var f=platesFor(total,bar);if(!f)return 'menos que a barra';if(!f.p.length)return 'só a barra';var c={};f.p.forEach(function(x){c[x]=(c[x]||0)+1});return Object.keys(c).sort(function(a,b){return b-a}).map(function(k){return (c[k]>1?c[k]+'× ':'')+(+k).toLocaleString('pt-BR',{maximumFractionDigits:2})}).join(' + ')+' kg'+(f.rest>0.01?' (faltam '+(f.rest*2).toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg)':'')}
function warmup(w,bar,isBar){var lo=isBar?bar:0,out=[];if(isBar)out.push({w:bar,r:10,t:'Só a barra'});[[.4,8],[.6,5],[.8,3]].forEach(function(q){var x=r25(w*q[0]);if(x>lo&&x<w&&(!out.length||x>out[out.length-1].w))out.push({w:x,r:q[1],t:Math.round(q[0]*100)+'%'})});return out}
function platesModal(m){
  var bar=+(lsAll().bar||20),w=m.w,isBar=!!m.bar,wu=warmup(w,bar,isBar);
  return '<div class="col"><div class="row between"><h2>'+(isBar?'Anilhas e aquecimento':'Aquecimento')+'</h2><button class="btn sm" data-a="close">Fechar</button></div>'+
  '<div class="row between"><span class="sm mut">Carga da série</span><div class="stepper"><button class="btn" data-a="plw" data-d="-2.5" aria-label="Diminuir">−</button><b class="big" style="min-width:88px;text-align:center">'+(+w).toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg</b><button class="btn" data-a="plw" data-d="2.5" aria-label="Aumentar">+</button></div></div>'+
  (isBar?'<div class="row wrap"><span class="sm mut">Barra</span>'+[20,15,10].map(function(b){return '<button class="chip'+(b===bar?' on':'')+'" data-a="plbar" data-v="'+b+'">'+b+' kg</button>'}).join('')+'</div>'+
   '<div class="card"><p class="sm mut">Em cada lado da barra</p><p class="big" style="font-size:24px">'+esc(plateTxt(w,bar))+'</p></div>':'')+
  (wu.length?'<div class="card col"><b>Séries de aquecimento</b>'+wu.map(function(q){return '<div class="row between sm"><span>'+esc(q.t)+'</span><span><b>'+fmtKg(q.w)+' kg × '+q.r+'</b>'+(isBar&&q.w>bar?' <span class="mut xs">'+esc(plateTxt(q.w,bar))+' por lado</span>':'')+'</span></div>'}).join('')+'<p class="xs mut">Descanse uns 60 s entre elas. Não contam como séries do treino.</p></div>':'<p class="sm mut">Carga leve: não precisa de aquecimento separado.</p>')+'</div>';
}
/* ---------- Resumo do mês em imagem (feita no celular) ---------- */
var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function monthStats(y,mo){
  var ss=(S.sessions||[]).filter(function(x){var d=new Date(x.d);return d.getFullYear()===y&&d.getMonth()===mo});
  var days={},vol=0,sets=0,dur=0;ss.forEach(function(x){days[dkey8(x.d)]=1;vol+=+x.vol||0;sets+=+x.sets||0;dur+=+x.dur||0});
  var pfx=y+'-'+('0'+(mo+1)).slice(-2),prs=[];
  histIds().forEach(function(k){var h=S.last[k].h,best=null,gain=null;h.forEach(function(q){if(best&&(q[1]>best[1]||(q[1]===best[1]&&q[2]>best[2]))&&q[0].indexOf(pfx)===0)gain=q;if(!best||q[1]>best[1]||(q[1]===best[1]&&q[2]>best[2]))best=q});if(gain)prs.push({n:exName(k),w:gain[1],r:gain[2]})});
  prs.sort(function(a,b){return b.w-a.w});
  return {n:ss.length,days:Object.keys(days).length,vol:vol,sets:sets,min:Math.round(dur/60000),prs:prs};
}
function sumCard(){
  var now=new Date(),off=UI.sm||0,d=new Date(now.getFullYear(),now.getMonth()-off,1),st=monthStats(d.getFullYear(),d.getMonth());
  return '<div class="card col"><div class="row between"><b>Resumo de '+MESES[d.getMonth()]+'</b><div class="row" style="gap:6px"><button class="chip sm'+(off===0?' on':'')+'" data-a="smon" data-v="0">Este mês</button><button class="chip sm'+(off===1?' on':'')+'" data-a="smon" data-v="1">Mês passado</button></div></div>'+
  (st.n?'<p class="sm">'+st.n+' treino'+(st.n>1?'s':'')+' · '+st.sets+' séries · '+Math.round(st.vol).toLocaleString('pt-BR')+' kg levantados'+(st.prs.length?' · '+st.prs.length+' recorde'+(st.prs.length>1?'s':''):'')+'</p><button class="btn" data-a="sumimg">Gerar imagem para compartilhar</button>'+(UI.sumUrl?'<img class="sumimg" src="'+UI.sumUrl+'" alt="Resumo do mês"><div class="row wrap"><button class="btn pri grow" data-a="sumshare">Compartilhar</button><a class="btn" href="'+UI.sumUrl+'" download="meu-treino-'+(d.getMonth()+1)+'-'+d.getFullYear()+'.png">Baixar</a></div><p class="xs mut">A imagem é feita aqui no celular e não vai para nenhum servidor.</p>':''):'<p class="sm mut">Nenhum treino registrado neste mês.</p>')+'</div>';
}
function sumDraw(){
  var now=new Date(),off=UI.sm||0,d=new Date(now.getFullYear(),now.getMonth()-off,1),st=monthStats(d.getFullYear(),d.getMonth());
  var c=document.createElement('canvas');c.width=1080;c.height=1350;var g=c.getContext&&c.getContext('2d');if(!g)return null;
  var cs=getComputedStyle(document.documentElement),cv=function(n,f){return (cs.getPropertyValue(n)||'').trim()||f};
  var bg='#141517',fg='#f2f1ec',mut='#a09f98',ac=cv('--ac','#e63a2e'),hi='#f2c230',card='#1d1e21',fd="'Barlow Condensed', 'Arial Narrow', sans-serif",fb="'Barlow', sans-serif";
  g.fillStyle=bg;g.fillRect(0,0,1080,1350);g.fillStyle=ac;g.fillRect(0,0,1080,14);
  g.fillStyle=mut;g.font='500 40px '+fb;g.fillText('Meu Treino',72,120);
  g.fillStyle=fg;var ts=96,tt='Resumo de '+MESES[d.getMonth()];do{g.font='700 '+ts+'px '+fd;ts-=4}while(ts>48&&g.measureText(tt).width>936);g.fillText(tt,72,230);
  g.fillStyle=mut;g.font='500 40px '+fb;g.fillText(String(d.getFullYear())+((S.profile&&S.profile.nome)?' · '+String(S.profile.nome).slice(0,24):''),72,290);
  var box=[['Treinos',String(st.n)],['Horas',(Math.round(st.min/6)/10).toLocaleString('pt-BR')],['Séries',String(st.sets)],['Kg levantados',Math.round(st.vol).toLocaleString('pt-BR')]];
  box.forEach(function(b,i){var x=72+(i%2)*480,y=360+Math.floor(i/2)*250;g.fillStyle=card;g.fillRect(x,y,456,220);g.fillStyle=mut;g.font='500 36px '+fb;g.fillText(b[0],x+32,y+64);g.fillStyle=fg;g.font='700 110px '+fd;g.fillText(b[1],x+32,y+180)});
  var y=920;g.fillStyle=hi;g.font='700 56px '+fd;g.fillText(st.prs.length?('Recordes do mês: '+st.prs.length):'Constância é o que conta',72,y);
  g.font='500 38px '+fb;g.fillStyle=fg;st.prs.slice(0,4).forEach(function(q,i){var t=q.n+': '+fmtKg(q.w)+' kg × '+q.r;while(t.length>8&&g.measureText(t).width>936)t=t.slice(0,-2)+'…';g.fillText(t,72,y+70+i*62)});
  if(!st.prs.length){g.fillStyle=mut;g.fillText(st.days+' dia'+(st.days===1?'':'s')+' de treino no mês.',72,y+70)}
  g.fillStyle=mut;g.font='500 30px '+fb;g.fillText('jorge-borba-dataeng.github.io/meu-treino',72,1290);
  try{return c.toDataURL('image/png')}catch(e){return null}
}
function sumShare(){
  var u=UI.sumUrl;if(!u)return;
  try{var bin=atob(u.split(',')[1]),arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    var f=new File([arr],'meu-treino-resumo.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Meu Treino'}).catch(function(){});return}
  }catch(e){}
  UI.err='Este celular não compartilha imagens direto. Use o botão Baixar.';render();
}
function finishSession(){
  var s=UI.session,ex=[],sets=0,vol=0;
  s.items.forEach(function(it,i){var lg=s.logs[i];if(lg&&lg.length){var ku=tk(it),er={n:rx(it).n,id:rx(it).id,g:rx(it).g,s:lg};if(ku)er.u=ku;ex.push(er);lg.forEach(function(q){sets++;vol+=(q.w||0)*q.r})}});
  var sh=shares(s),out=[];
  s.items.forEach(function(it,i){if(exProg(s,i)<.5)out.push(rx(it).n+' ('+Math.round(sh[i]*100)+'%)')});
  var rec={d:Date.now(),day:s.name,t:s.title,ex:ex,sets:sets,vol:vol,dur:Date.now()-s.t0,pct:Math.round(pctNow(s)),out:out};
  s.done=true;s.rec=Object.assign({end:Date.now()},rec);
  if(sets){
    S.sessions.unshift(rec);S.sessions=S.sessions.slice(0,30);lsPut('hist:'+S.pid,S.sessions);
    if(S.cloud){var oq=outGet();oq.ses.push({pid:S.pid,rec:rec});oq.ses=oq.ses.slice(-200);outPut(oq);flushSoon(300)}
  }
  releaseWake();render();window.scrollTo(0,0);
}
function nextAfter(){
  var s=UI.session;
  var ni=nextIdx(s);if(ni>=0){s.e=ni;return true}
  finishSession();return false;
}

/* ---------- Claude (sample) ---------- */
function nutCtx(){
  var G=goals(),ks=Object.keys(S.nut.days).sort().slice(-7),tk=0,tw=0,n=0;
  ks.forEach(function(k){var d=S.nut.days[k],t=dayTot(d);if(d.it.length){tk+=t.k;n++}tw+=d.w});
  var ses=S.sessions.slice(0,12).map(function(x){return {data:new Date(x.d).toISOString().slice(0,10),treino:x.t||x.day,min:x.dur?Math.round(x.dur/60000):null,series:x.sets}});
  return {metas_atuais:G,media_kcal_7d:n?Math.round(tk/n):null,dias_com_registro:n,agua_media_ml:ks.length?Math.round(tw/ks.length):null,treinos_por_semana:(S.profile||{}).dias,dias_do_plano:S.plan?S.plan.days.map(function(d){return d.name+': '+d.title}):[],treinos_recentes:ses,dieta_atual:S.nut.diet};
}
function rules(){
  var p=S.profile||{};
  var cat=EX.filter(function(e){return !e.x}).map(function(e){return e.id+'|'+e.n+'|'+e.g+'|'+e.t+'|'+e.r+'|'+(e.cardio?'min':(e.iso?'s':'reps'))}).join('\n');
  return 'Você é o assistente de treino e alimentação de um app de academia. Responda sempre em português do Brasil, de forma curta e direta.\n\n'+
  'Perfil do usuário: '+JSON.stringify({idade:p.idade,data_nascimento:p.nasc||null,peso_kg:p.peso,historico_peso_kg:S.wt.slice(-10).map(function(x){return x.d+': '+x.w}),altura_cm:p.alt,sexo:p.sexo,objetivo:p.obj,nivel:p.nivel,dias_por_semana:p.dias,minutos_por_treino:p.tempo,local:p.local,foco:p.foco||[],dores:p.lim||[],prefere:p.maq||'tanto faz',cardio:p.cardio||'auto',refeicoes_por_dia:p.ref||4,restricoes_alimentares:p.rest||[],orcamento:p.econ?'economico':'normal'})+'\n'+
  '(objetivo: hip=hipertrofia, forca, emag=emagrecer, saude; nivel: ini, int, avc; local: gym, home, body)\n\n'+
  'Plano atual: '+JSON.stringify(S.plan||null)+'\n\n'+
  'Catálogo (id|nome|grupo|tipo c=composto i=isolado|equipamento b=corpo h=halteres g=academia|medida: reps, s=segundos ("30–45 s"), min=minutos ("20–30 min")):\n'+cat+'\n\n'+
  'Padrões de animação válidos no campo "a": '+Object.keys(POSES).join(', ')+'\nGrupos válidos: '+Object.keys(GL).join(', ')+'\n\n'+
  'Também monte dietas. Dados de nutrição e de academia do usuário: '+JSON.stringify(nutCtx())+'\n'+
  'Formato da dieta: {"title":"texto","note":"observação curta","goals":{"kcal":0,"prot":0,"carb":0,"fat":0,"water":0},"variants":[{"name":"Dia de treino","meals":[{"name":"Café da manhã","time":"07:00","items":[{"n":"Ovos mexidos","q":"2 ovos","kcal":200,"p":13,"c":1.5,"f":15}]}]},{"name":"Dia de descanso","meals":[]}]}\n'+
  'Regras da dieta: alimentos comuns no Brasil, quantidades em medidas caseiras, 4 a 6 refeições por variante, calorias de cada variante perto da meta, proteína conforme o objetivo, mais carboidrato no dia de treino. Use os treinos recentes e o plano para escolher os dias de treino. Para doença, alergia, gravidez ou lesão, recomende um nutricionista ou médico.\n\n'+
  'Responda SOMENTE com um JSON: {"reply":"mensagem curta ao usuário","plan":null ou o plano COMPLETO,"diet":null ou a dieta COMPLETA}. Devolva null no que não mudar.\n'+
  'Formato do plano: {"title":"texto","days":[{"name":"A","title":"Peito e tríceps","items":[{"ex":"id do catálogo","sets":4,"reps":"8-12","rest":90,"w":40,"note":"dica opcional"}]}]}\n'+
  'Exercício fora do catálogo: {"n":"Nome","g":"grupo","a":"padrão","sets":3,"reps":"10-12","rest":60}. O campo "w" (kg) é opcional; omita para usar a estimativa do app.\n'+
  'Regras: prefira ids do catálogo; ao mudar algo, devolva o plano completo (inclusive dias não alterados); compostos primeiro; 4 a 8 exercícios por dia conforme o tempo; respeite o equipamento do perfil; se o pedido for só uma dúvida, use plan=null. Dê orientação geral, sem diagnóstico; se houver dor ou lesão, recomende um profissional.';
}
var ctl=null;
var ERRS={rate_limited:'Muitos pedidos seguidos ou limite de uso atingido. Tente de novo em instantes.',not_granted:'O uso do Claude não foi permitido para este app.',sampling_disabled:'O Claude não está disponível nesta conta.',invalid_json:'A resposta veio fora do formato. Tente reformular o pedido.',upstream_error:'Falha de conexão. Tente de novo.',session_expired:'Entre de novo na sua conta e tente outra vez.',refused:'O Claude não pôde atender esse pedido. Reformule.'};
function ask(msg){
  var c=UI.chat;msg=String(msg||'').trim();if(!msg||c.busy||!S.sample)return;
  var hist=c.turns.slice(-6).map(function(t){return (t.role==='user'?'Usuário: ':'Assistente: ')+t.content}).join('\n');
  c.turns.push({role:'user',content:msg});c.text='';c.busy=true;UI.err='';render();
  ctl=new AbortController();
  S.sample.json(rules()+(hist?'\n\nConversa recente:\n'+hist:'')+'\n\nPedido do usuário: '+msg,{signal:ctl.signal,cache:false}).then(function(res){
    var reply=(res&&res.reply)?String(res.reply):'Pronto.',applied=false,dapplied=false;
    if(res&&res.plan){
      var np=normPlan(Object.assign({},res.plan,{by:'claude',updatedAt:Date.now()}));
      if(np){S.plan=np;UI.day=0;W('plan',np);regPlan('claude');applied=true}
      else reply+='\n\n(O plano que veio estava incompleto, então não alterei nada.)';
    }
    if(res&&res.diet){
      var nd2=normDiet(Object.assign({},res.diet,{by:'claude',updatedAt:Date.now()}));
      if(nd2){S.nut.diet=nd2;UI.dv=0;if(nd2.goals)S.nut.goals=nd2.goals;saveNut();regDiet('claude');dapplied=true}
      else reply+='\n\n(A dieta que veio estava incompleta, então não alterei nada.)';
    }
    c.turns.push({role:'assistant',content:reply+(applied?'\n\n✓ Plano atualizado. Veja na aba Treino.':'')+(dapplied?'\n\n✓ Dieta atualizada. Veja na aba Dieta.':'')});
  }).catch(function(e){
    if(e&&e.code==='cancelled'){c.turns.pop();return}
    UI.err=ERRS[e&&e.code]||'Não consegui falar com o Claude agora.';c.turns.pop();c.text=msg;
  }).then(function(){c.busy=false;ctl=null;render()});
}

/* ---------- Render e eventos ---------- */
function render(){
  saveCur();
  var app=$('#app'),h;
  if(UI.session)h=viewSession();
  else if(sbClient()&&((CONECTAR&&!S.cloud)||(!S.profile&&(!S.cloud||UI.sync==='checking'||UI.sync==='uploading'||UI.sync==='choose'))))h=viewLogin();
  else if(!S.profile||UI.tab==='perfil')h=(S.profile?topBar(1):'')+viewProfile();
  else if(UI.tab==='inicio')h=topBar()+viewHome();
  else if(UI.tab==='dieta')h=topBar()+viewDieta();
  else if(UI.tab==='hist')h=topBar()+viewHist();
  else if(UI.tab==='claude')h=topBar(1)+viewClaude();
  else h=topBar()+(S.plan?viewPlan():viewEmpty());
  var keep=document.activeElement&&document.activeElement.id==='chat-in'?$('#chat-in').value:null;
  app.innerHTML=h+((UI.session||!S.profile)?'':nav())+modalHTML();
  if(keep!==null){var t=$('#chat-in');if(t){t.value=keep;UI.chat.text=keep}}
  try{mountMap()}catch(e){if(window.console)console.warn('mapa',e)}
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='food-photo'&&e.target.files&&e.target.files[0]){estimate('',e.target.files[0]);return}
  if(e.target&&e.target.id==='gym-ref'){if(e.target.value==='gps'){if(gpsHome())return;useGps();return}lsPut('ref',+e.target.value);UI.gym=0;UI.gymAll=false;render()}
  if(e.target&&e.target.id==='imp-file'&&e.target.files&&e.target.files[0]){importData(e.target.files[0]);e.target.value=''}
  if(e.target&&e.target.id==='hx-sel'){UI.hx=e.target.value;render()}
  if(e.target&&e.target.id==='rem-hora'){(UI.rem||(UI.rem=remCfg())).hora=+e.target.value;UI.remMsg=''}});
document.addEventListener('input',function(e){var id=e.target&&e.target.id;
  if(id==='chat-in')UI.chat.text=e.target.value;
  else if(id==='food-q'){UI.fq=e.target.value;UI.fsel=null;var fl=$('#food-list');if(fl)fl.innerHTML=foodListHTML(UI.fq)}
  else if(id==='food-txt')UI.ftxt=e.target.value;
  else if(id==='ex-q'&&UI.modal&&(UI.modal.t==='swap'||UI.modal.t==='add')){UI.modal.q=e.target.value;var er=$('#ex-res');if(er)er.innerHTML=exResHTML(UI.modal,planDay())}});
function num(id,d){var el=$('#'+id);var v=el?parseFloat(String(el.value).replace(',','.')):NaN;return isFinite(v)?v:d}
document.addEventListener('click',function(ev){
  var t=ev.target.closest('[data-a]');if(!t)return;
  var a=t.getAttribute('data-a'),v=t.getAttribute('data-v'),D=t.dataset;
  if(a==='bg'){if(ev.target!==t)return;UI.modal=null;render();return}
  if(a==='tab'){if(v==='perfil'||v==='claude'){UI.back=UI.back||[];if(UI.tab!==v)UI.back.unshift(UI.tab);UI.back=UI.back.slice(0,4)}else UI.back=[];UI.modal=null;UI.tab=v;UI.err='';UI.pf=null;UI.pfBad=null;UI.werr='';render();window.scrollTo(0,0)}
  else if(a==='back'){var bk=(UI.back||[]).shift();if(!bk||bk===UI.tab)bk='inicio';UI.tab=bk;UI.err='';UI.pf=null;UI.pfBad=null;render();window.scrollTo(0,0)}
  else if(a==='plus'){UI.modal={t:'plus'};render()}
  else if(a==='aiadj'){UI.err='';UI.modal={t:'aiadj'};render()}
  else if(a==='histopen'){var hk=v==='dt'?'dt':'tr';if(hk==='dt'&&!S.nut)return;UI.modal={t:'hist',k:hk};hLoad(hk);render()}
  else if(a==='histver'){if(!UI.modal||UI.modal.t!=='hist')return;UI.modal.open=UI.modal.open===v?null:v;render()}
  else if(a==='histuse'){if(!UI.modal||UI.modal.t!=='hist')return;UI.modal.ask=v;UI.modal.msg='';render()}
  else if(a==='histno'){if(!UI.modal||UI.modal.t!=='hist')return;UI.modal.ask=null;render()}
  else if(a==='histok'){var hm=UI.modal;if(!hm||hm.t!=='hist')return;var hok=hRestore(hm.k,v);hm.ask=null;hm.open=null;hm.msg=hok?(hm.k==='dt'?'Pronto, essa dieta voltou a ser a atual. A anterior ficou na lista.':'Pronto, esse treino voltou a ser o atual. O anterior ficou na lista.'):'Não consegui trocar. Tente de novo.';render()}
  else if(a==='theme'){if(window.MTTheme)MTTheme.set(v);document.querySelectorAll('[data-a="theme"]').forEach(function(b){var on=b.getAttribute('data-v')===v;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on))})}
  else if(a==='pfstep'){UI.pfStep=+v;var wz=$('.pfwiz');if(wz){wz.classList.toggle('s2',UI.pfStep===2)}window.scrollTo(0,0)}
  else if(a==='copyreq'){var rq=aiReq(),dq=function(){UI.reqCopied=true;render();setTimeout(function(){UI.reqCopied=false;if(UI.modal&&UI.modal.t==='aiadj')render()},2500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(rq).then(dq).catch(function(){UI.err='Não consegui copiar. Toque e segure o pedido para copiar.';render()});else{UI.err='Toque e segure o pedido para copiar.';render()}}
  else if(a==='wtplus'){var pw=Math.round(num('wt-plus',0)*10)/10;if(!(pw>=30&&pw<=250)){UI.modal.err='Peso fora do intervalo aceito (30 a 250 kg).';UI.modal.msg='';render();return}
    S.profile=Object.assign({},S.profile,{peso:pw});W('prof',S.profile);logWeight(pw);UI.modal.err='';UI.modal.msg='Peso salvo: '+fmtKg(pw)+' kg.';render()}
  else if(a==='day'){UI.day=+v;render()}
  else if(a==='open'){UI.modal={t:'ex',i:+v};render()}
  else if(a==='close'){UI.modal=null;render()}
  else if(a==='saude'){if(!UI.adm||typeof UI.adm!=='object')return;UI.modal={t:'saude'};render()}
  else if(a==='saudeup'){var sm=UI.modal;if(!sm||sm.t!=='saude'||sm.busy)return;sm.off=false;admCheck(true);render()}
  else if(a==='start')startSession();
  else if(a==='saveedit'){
    var it=planDay().items[+v];
    it.sets=clamp(Math.round(num('ed-sets',it.sets)),1,10);
    var rp=String($('#ed-reps').value||'').trim();if(rp)it.reps=rp.slice(0,14);
    it.rest=clamp(Math.round(num('ed-rest',it.rest)),15,300);
    savePlan();UI.modal=null;render();
  }
  else if(a==='del'){var d=planDay();if(d.items.length>1){d.items.splice(+v,1);savePlan()}UI.modal=null;render()}
  else if(a==='ndprev'){UI.nd=Math.max(-30,UI.nd-1);render()}
  else if(a==='ndnext'){UI.nd=Math.min(0,UI.nd+1);render()}
  else if(a==='wcustom'){var cv=Math.round(num('w-ml',NaN));if(!(cv>=1&&cv<=2000)){var wraw=$('#w-ml')?$('#w-ml').value:'';UI.werr='Digite de 1 a 2000 ml.';render();var wi=$('#w-ml');if(wi){wi.value=wraw;wi.focus()}return}UI.werr='';var cd=nutDay(dkey(UI.tab==='dieta'?UI.nd:0),true);cd.w+=cv;cd.wl.push(cv);saveNut();render()}
  else if(a==='water'){var wv=Math.round(+v);if(!(wv>0&&wv<=2000))return;var inP=UI.modal&&UI.modal.t==='plus',wd=nutDay(dkey(UI.tab==='dieta'&&!inP?UI.nd:0),true);wd.w+=wv;wd.wl.push(wv);saveNut();if(inP){UI.modal.err='';UI.modal.msg='Somei '+wv+' ml. Hoje: '+fmt(wd.w)+' ml de água.'}render()}
  else if(a==='wundo'){var wd2=nutDay(dkey(UI.nd),true),wlast=wd2.wl.pop();if(wlast)wd2.w=Math.max(0,wd2.w-wlast);saveNut();render()}
  else if(a==='fadd'){UI.modal={t:'food',meal:v};UI.fq='';UI.fsel=null;UI.est=null;UI.ftxt='';render()}
  else if(a==='fmeal'){UI.modal.meal=v;render()}
  else if(a==='dsadd'){var dp=String(v).split(':'),dV=S.nut.diet&&S.nut.diet.variants[+dp[0]],dm=dV&&dV.meals[+dp[1]],dx=dm&&dm.items[+dp[2]];if(dx&&UI.modal){addItem(dkey(UI.tab==='dieta'?UI.nd:0),UI.modal.meal,{n:dx.n,q:dx.q,k:dx.k,p:dx.p,c:dx.c,f:dx.f});render()}}
  else if(a==='dsall'){if(UI.modal){var sk=dkey(UI.tab==='dieta'?UI.nd:0),sm=UI.modal.meal,had={};(nutDay(sk).it||[]).forEach(function(x){if((x.m||'ceia')===sm)had[x.n]=1});dietMealsFor(sm).forEach(function(g){g.m.items.forEach(function(x){if(!had[x.n])addItem(sk,sm,{n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f})})});UI.modal=null;render()}}
  else if(a==='dopen'){UI.dopen=!UI.dopen}
  else if(a==='dsgrp'){if(UI.modal){var gp=String(v).split(':'),gv=S.nut.diet&&S.nut.diet.variants[+gp[0]],gm=gv&&gv.meals[+gp[1]];if(gm){var gk=dkey(UI.tab==='dieta'?UI.nd:0),gh={};(nutDay(gk).it||[]).forEach(function(x){if((x.m||'ceia')===UI.modal.meal)gh[x.n]=1});gm.items.forEach(function(x){if(!gh[x.n])addItem(gk,UI.modal.meal,{n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f})});UI.modal=null;render()}}}
  else if(a==='fsel'){UI.fsel=UI.fsel===+v?null:+v;var fl2=$('#food-list');if(fl2)fl2.innerHTML=foodListHTML(UI.fq)}
  else if(a==='fpick'){var ff=FOODS[+v],xx=+D.x||1;addItem(dkey(UI.tab==='dieta'?UI.nd:0),UI.modal.meal,{n:ff[0],q:(xx===1?'':String(xx).replace('.',',')+'× ')+ff[1],k:ff[2]*xx,p:ff[3]*xx,c:ff[4]*xx,f:ff[5]*xx});UI.modal=null;render()}
  else if(a==='festtext'){var ft=($('#food-txt')||{}).value||'';UI.ftxt=ft;if(ft.trim().length>2)estimate(ft.trim(),null)}
  else if(a==='festx'){UI.est.items.splice(+v,1);render()}
  else if(a==='festadd'){var ek=dkey(UI.tab==='dieta'?UI.nd:0);UI.est.items.forEach(function(x){addItem(ek,UI.modal.meal,x)});UI.est=null;UI.modal=null;render()}
  else if(a==='fmanual'){var mn=($('#fm-n').value||'').trim(),mk=num('fm-k',0);if(mn&&mk>0){addItem(dkey(UI.tab==='dieta'?UI.nd:0),UI.modal.meal,{n:mn.slice(0,60),q:'',k:mk,p:num('fm-p',0),c:num('fm-c',0),f:num('fm-f',0)});UI.modal=null;render()}}
  else if(a==='fdel'){nutDay(dkey(UI.nd)).it.splice(+v,1);saveNut();render()}
  else if(a==='goals'){UI.modal={t:'goals'};render()}
  else if(a==='gsave'){S.nut.goals={kcal:Math.round(num('g-k',0)),water:Math.round(num('g-w',0)),prot:Math.round(num('g-p',0)),carb:Math.round(num('g-c',0)),fat:Math.round(num('g-f',0))};saveNut();UI.modal=null;render()}
  else if(a==='greset'){S.nut.goals=null;saveNut();UI.modal=null;render()}
  else if(a==='dvar'){UI.dv=+v;render()}
  else if(a==='moreopen'){UI.moreOpen=!UI.moreOpen;return}
  else if(a==='gendiet'){var gd=dietGen();if(gd){S.nut.diet=gd;UI.dv=0;saveNut();regDiet('app')}render()}
  else if(a==='regmeal'){var dt2=S.nut.diet,V2=dt2&&dt2.variants[Math.min(UI.dv||0,dt2.variants.length-1)],mm=V2&&V2.meals[+v];if(mm){var rk=dkey(UI.nd),mk2=mealKey(mm.name);mm.items.forEach(function(x){addItem(rk,mk2,{n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f})});render()}}
  else if(a==='askdiet'){UI.tab='claude';UI.chat.text=S.nut.diet?'Ajuste a dieta: ':'Monte uma dieta para o meu objetivo, com um plano para dia de treino e outro para dia de descanso.';render();window.scrollTo(0,0)}
  else if(a==='time'){UI.modal={t:'time',x:20};render()}
  else if(a==='timeset'){UI.modal.x=+v;render()}
  else if(a==='timeapply'){var ts=UI.session,pl=planTime(ts,UI.modal.x||20);pl.cut.forEach(function(c){ts.cut[c.i]=true});UI.modal=null;if(ts.cut[ts.e]){var ni2=nextIdx(ts);if(ni2>=0)ts.e=ni2;else{finishEx();finishSession();return}}render()}
  else if(a==='timeclear'){UI.session.cut={};UI.modal=null;render()}
  else if(a==='varmodal'){UI.modal={t:'var',i:+v,s:D.s==='1'};render()}
  else if(a==='varuse'){var vs=UI.session,ve=EXBY[D.id];if(vs&&ve&&!(vs.logs[+v]||[]).length){vs.items[+v]=swapItem(vs.items[+v],ve);delete vs.pv[+v]}UI.modal=null;render()}
  else if(a==='varmain'){
    var me=EXBY[D.id];
    if(me){
      if(D.s==='1'&&UI.session){
        var ss=UI.session,pd=S.plan.days[ss.d],pi=pd&&pd.items[+v];
        ss.items[+v]=swapItem(ss.items[+v],me);delete ss.pv[+v];
        if(pi&&pi.ex===ss.base[+v]){pd.items[+v]=swapItem(pi,me);ss.base[+v]=me.id;savePlan()}
      }else{var md=planDay();md.items[+v]=swapItem(md.items[+v],me);savePlan()}
    }
    UI.modal=null;render();
  }
  else if(a==='swapmodal'){UI.modal={t:'swap',i:+v};render()}
  else if(a==='swapto'){var d2=planDay(),old=d2.items[+v],e=EXBY[D.id];d2.items[+v]=swapItem(old,e);savePlan();UI.modal=null;render()}
  else if(a==='addmodal'){UI.modal={t:'add',g:'peito'};render()}
  else if(a==='addg'){UI.modal={t:'add',g:v,q:UI.modal&&UI.modal.q||''};render()}
  else if(a==='addto'){var e3=EXBY[D.id],pr3=presc(e3,S.profile),d3=planDay();if(d3.items.length<14){d3.items.push({ex:e3.id,sets:pr3.sets,reps:pr3.reps,rest:pr3.rest});savePlan()}UI.modal=null;render()}
  else if(a==='qzopen'){if(!S.profile||!QZ[v])return;UI.modal={t:'qz',k:v,s:0,a:qzVals(v)};render()}
  else if(a==='qzt'){var qm=UI.modal;if(!qm||qm.t!=='qz')return;var qx=qzSteps(qm.k)[qm.s],qv=qm.a[qx.k];
    if(qx.m){if(v==='__none')qm.a[qx.k]=[];else{var qi=qv.indexOf(v);if(qi>-1)qv.splice(qi,1);else{if(qv.length>=qx.m)qv.shift();qv.push(v)}}}
    else qm.a[qx.k]=typeof qx.l[0][0]==='number'?+v:v;
    render()}
  else if(a==='qzb'){if(UI.modal&&UI.modal.s>0){UI.modal.s--;render()}}
  else if(a==='qzn'){var qn=UI.modal;if(!qn||qn.t!=='qz')return;if(qn.s<qzSteps(qn.k).length-1){qn.s++;render();return}
    qzSave(qn);UI.modal=null;render();window.scrollTo(0,0)}
  else if(a==='regen'){S.plan=gen(S.profile);UI.day=0;savePlan('app');render()}
  else if(a==='saveprofile'){
    var p0=S.profile||{},wasFirst=!S.profile;
    var raw={nome:$('#pf-nome').value||'',sexo:$('#pf-sexo').value,nasc:($('#pf-nasc').value||'').trim(),peso:$('#pf-peso').value,alt:$('#pf-alt').value,obj:$('#pf-obj').value,nivel:$('#pf-nivel').value,dias:$('#pf-dias').value,tempo:$('#pf-tempo').value,local:$('#pf-local').value,copo:$('#pf-copo').value,foco:(p0.foco||[]).slice(0,2),lim:p0.lim||[],maq:p0.maq||'',cardio:p0.cardio||'auto',ref:+(p0.ref||4),rest:p0.rest||[],econ:!!p0.econ};
    var p={nome:raw.nome.trim().slice(0,40),sexo:raw.sexo,nasc:raw.nasc,idade:Math.round((S.profile&&S.profile.idade)||0),peso:num('pf-peso',0),alt:Math.round(num('pf-alt',0)),obj:raw.obj,nivel:raw.nivel,dias:+raw.dias,tempo:+raw.tempo,local:raw.local,copo:String(raw.copo).trim()===''?NaN:Math.round(num('pf-copo',NaN)),
      foco:raw.foco.filter(function(x){return FOCO[x]}),lim:raw.lim.filter(function(x){return LIM[x]}),maq:{maq:1,livre:1}[raw.maq]?raw.maq:'',cardio:{sim:1,nao:1}[raw.cardio]?raw.cardio:'auto',ref:clamp(raw.ref||4,3,6),rest:raw.rest.filter(function(x){return REST_L.some(function(r){return r[0]===x})}),econ:raw.econ,ajt:p0.ajt||0,ajd:p0.ajd||0};
    var bad={};
    if(p.nasc){var ag=ageFrom(p.nasc);if(ag==null||ag<14||ag>90)bad.nasc='Idade entre 14 e 90 anos.';else p.idade=ag}
    else if(!p.idade)bad.nasc='Informe a data de nascimento.';
    if(!(p.peso>=30&&p.peso<=250))bad.peso='De 30 a 250 kg.';
    if(!(p.alt>=120&&p.alt<=230))bad.alt='De 120 a 230 cm.';
    if(!(p.copo>=0&&p.copo<=2000))bad.copo='De 0 a 2000 ml.';
    if(Object.keys(bad).length){UI.pf=raw;UI.pfBad=bad;UI.pfStep=(bad.nasc||bad.peso||bad.alt)?1:2;UI.err='Confira os campos marcados em vermelho. O resto continua preenchido.';render();var fb=$('.bad');if(fb&&fb.scrollIntoView)fb.scrollIntoView({block:'center'});return}
    UI.pf=null;UI.pfBad=null;UI.pfStep=1;
    UI.err='';S.profile=p;W('prof',p);logWeight(p.peso);
    var mp=S.meta.profiles.filter(function(x){return x.id===S.pid})[0];if(mp&&mp.name!==p.nome){mp.name=p.nome;putMeta()}
    if(D.gen==='1'||!S.plan){S.plan=gen(p);UI.day=0;savePlan('app');if(S.nut&&S.nut.diet&&S.nut.diet.by==='app'){var gd2=dietGen();if(gd2){S.nut.diet=gd2;UI.dv=0;saveNut();regDiet('app')}}}
    UI.tab=wasFirst?'treino':'inicio';render();window.scrollTo(0,0);
  }
  else if(a==='wtadd'){
    var nw=Math.round(num('wt-new',0)*10)/10;
    if(nw<30||nw>250){UI.err='Peso fora do intervalo aceito (30 a 250 kg).';render();return}
    UI.err='';S.profile=Object.assign({},S.profile,{peso:nw});W('prof',S.profile);logWeight(nw);render();
  }
  else if(a==='step'){var el=$('#'+D.t);if(el){var cur=parseFloat(el.value)||0;el.value=Math.max(0,Math.round((cur+parseFloat(D.d))*10)/10)}}
  else if(a==='setdone'){
    var s=UI.session,it2=s.items[s.e],lg=(s.logs[s.e]=s.logs[s.e]||[]);
    var w=$('#sw')?num('sw',0):0,r=Math.round(num('sr',0));
    if(r<=0){return}
    var Lb=S.last[rx(it2).id],prTxt='';
    if(!tk(it2)&&w>0&&beats({w:w,r:r},Lb)&&!(s.pr&&s.pr[s.e]&&(s.pr[s.e].w>w||(s.pr[s.e].w===w&&s.pr[s.e].r>=r)))){s.pr=s.pr||{};s.pr[s.e]={w:w,r:r,n:rx(it2).n};prTxt=fmtKg(w)+' kg × '+r}
    lg.push({w:w,r:r});
    if(lg.length>=it2.sets){
      finishEx();
      var ni=nextIdx(s);
      if(ni>=0){s.e=ni;startRest(it2.rest,'Próximo: '+rx(s.items[s.e]).n,prTxt)}else finishSession();
    }else startRest(it2.rest,'Próxima: série '+(lg.length+1)+' de '+it2.sets,prTxt);
  }
  else if(a==='restskip')endRest(false);
  else if(a==='remdia'){var rc2=UI.rem||(UI.rem=remCfg()),di=+v,ix=rc2.dias.indexOf(di);if(ix>=0)rc2.dias.splice(ix,1);else rc2.dias.push(di);UI.remMsg='';render()}
  else if(a==='remon'){remOn(false)}
  else if(a==='remoff'){remOff()}
  else if(a==='note'){UI.modal={t:'note',id:D.id,back:UI.modal};render();var ni2=$('#note-in');if(ni2)ni2.focus()}
  else if(a==='notesave'||a==='notedel'){var nid2=D.id,nt=a==='notedel'?'':String(($('#note-in')||{}).value||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,140);var L2=S.last[nid2]=Object.assign({},S.last[nid2]||{});if(nt)L2.nt=nt;else delete L2.nt;W('last',S.last);UI.modal=(UI.modal&&UI.modal.back)||null;render()}
  else if(a==='plates'){var pw=$('#sw')?num('sw',0):0;UI.modal={t:'plates',w:Math.max(0,pw),bar:D.bar==='1'};render()}
  else if(a==='plw'){if(UI.modal&&UI.modal.t==='plates'){UI.modal.w=Math.max(0,Math.round((UI.modal.w+parseFloat(D.d))*10)/10);render()}}
  else if(a==='plbar'){lsPut('bar',+v);render()}
  else if(a==='smon'){UI.sm=+v;UI.sumUrl=null;render()}
  else if(a==='sumimg'){var fnt=document.fonts&&document.fonts.load?Promise.all([document.fonts.load("700 96px 'Barlow Condensed'"),document.fonts.load("500 40px 'Barlow'")]).catch(function(){}):Promise.resolve();fnt.then(function(){UI.sumUrl=sumDraw();if(!UI.sumUrl)UI.err='Não consegui gerar a imagem neste celular.';render()})}
  else if(a==='sumshare'){sumShare()}
  else if(a==='restadd'){if(UI.rest)UI.rest.end+=15000}
  else if(a==='skipex'){finishEx();nextAfter();if(UI.session&&!UI.session.done)render()}
  else if(a==='prevex'){var pi2=prevIdx(UI.session);if(pi2>=0){UI.session.e=pi2;render()}}
  else if(a==='quit'){
    var s2=UI.session;
    if(Object.keys(s2.logs).length){finishEx();finishSession()}else{releaseWake();UI.session=null;render()}
  }
  else if(a==='mapside'){UI.mapSide=v==='b'?'b':'f';render()}
  else if(a==='curgo'){if(UI.resumeAsk)resumeCur(UI.resumeAsk)}
  else if(a==='curend'){var cq=UI.resumeAsk;UI.resumeAsk=null;if(cq&&Object.keys(cq.s.logs||{}).length){resumeCur(cq);finishEx();finishSession()}else{dropCur();render()}}
  else if(a==='endsession'){UI.session=null;UI.rest=null;render();window.scrollTo(0,0)}
  else if(a==='who'){switchTo(v)}
  else if(a==='newprof'){var nid='p'+Date.now().toString(36);S.meta.profiles.push({id:nid,name:''});putMeta();switchTo(nid)}
  else if(a==='delask'){UI.confirmDel=true;render()}
  else if(a==='delno'){UI.confirmDel=false;render()}
  else if(a==='delyes'){delProfile()}
  else if(a==='startday'){UI.day=+v;UI.modal=null;startSession()}
  else if(a==='gym'){UI.gym=+v;render()}
  else if(a==='gymall'){UI.gymAll=!UI.gymAll;render()}
  else if(a==='gps'){useGps()}
  else if(a==='export'){exportData()}
  else if(a==='impyes'){var raw=UI.imp;UI.imp=null;try{localStorage.setItem(LS,raw);location.reload()}catch(e){UI.err='Não consegui gravar o backup neste aparelho.';render()}}
  else if(a==='impno'){UI.imp=null;render()}
  else if(a==='copyname'){
    var gl=gymRows().rows,gn=gl[+v]&&gl[+v].x.n,msg=$('#cpmsg');
    try{navigator.clipboard.writeText(gn).then(function(){if(msg)msg.textContent='Nome copiado: '+gn+'. Cole na busca do Wellhub.'},function(){if(msg)msg.textContent='Procure por: '+gn})}catch(e){if(msg)msg.textContent='Procure por: '+gn}
  }
  else if(a==='sug'){ask(SUGS[+v])}
  else if(a==='ask'){var ta=$('#chat-in');ask(ta?ta.value:UI.chat.text)}
  else if(a==='stopask'){if(ctl)ctl.abort()}
  else if(a==='sendcode'){sendCode()}
  else if(a==='verify'){verifyCode()}
  else if(a==='copymcp'){var cu=mcpUrl(),done=function(){UI.copied=true;render();setTimeout(function(){UI.copied=false;render()},2500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(cu).then(done).catch(function(){UI.err='Não consegui copiar. Toque e segure o endereço para copiar.';render()});else{UI.err='Toque e segure o endereço para copiar.';render()}}
  else if(a==='copymuseid'){var mi=museId(),di=function(){UI.museIdCopied=true;UI.museOpen=true;render();setTimeout(function(){UI.museIdCopied=false;render()},2500)};UI.museOpen=true;
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(mi).then(di).catch(function(){UI.err='Não consegui copiar. Toque e segure o código para copiar.';render()});else{UI.err='Toque e segure o código para copiar.';render()}}
  else if(a==='copymuse'){var mm=museMsg(),dn=function(){UI.museCopied=true;UI.museOpen=true;render();setTimeout(function(){UI.museCopied=false;render()},2500)};UI.museOpen=true;
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(mm).then(dn).catch(function(){UI.err='Não consegui copiar. Toque e segure o texto para copiar.';render()});else{UI.err='Toque e segure o texto para copiar.';render()}}
  else if(a==='resend'){sendCode(true)}
  else if(a==='acctback'){UI.acct={step:'email',email:UI.acct?UI.acct.email:'',code:'',msg:''};render()}
  else if(a==='logout'){var sbo=sbClient(),rc=remCfg();if(rc.on&&rc.ep&&sbo){sbo.functions.invoke('lembrete',{body:{acao:'cancelar',endpoint:rc.ep}}).catch(function(){});rc.on=false;rc.ep='';lsPut('rem',rc);UI.rem=null}stopCloud();UI.acct={step:'email',email:'',code:'',msg:''};if(sbo)sbo.auth.signOut().catch(function(){});render()}
  else if(a==='synccloud'){if(S.cloud){outClear();attach(S.cloud)}}
  else if(a==='syncup'){if(S.cloud)upload(S.cloud)}
  else if(a==='syncretry'){retrySync()}
});

/* ---------- Perfis e conexão com o banco do app (o Claude também grava aqui) ---------- */
var unsubs=[];
function subscribe(){
  unsubs.forEach(function(u){try{u()}catch(e){}});unsubs=[];S.subPid=S.pid;
  if(!S.C)return;
  var pid=S.pid,C=S.C,ok=function(){return pid===S.pid},er=function(){};
  unsubs.push(C.doc('prof_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('prof_'+pid))return;if(sn.exists){S.profile=fixProf(sn.data());lsPut('prof:'+pid,sn.data())}if(!UI.session&&!UI.rest)render()},er));
  unsubs.push(C.doc('wt_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('wt_'+pid))return;if(sn.exists){S.wt=normWt(sn.data());lsPut('wt:'+pid,sn.data())}if(!UI.session&&!UI.rest&&!UI.modal&&(UI.tab==='inicio'||UI.tab==='perfil'))render()},er));
  unsubs.push(C.doc('plan_'+pid).onSnapshot(function(sn){
    if(!ok()||isDirty('plan_'+pid))return;
    if(sn.exists){var np=normPlan(sn.data());if(np){S.plan=np;lsPut('plan:'+pid,sn.data());UI.day=Math.min(UI.day,np.days.length-1);hPush('tr',np,np.by||'app')}}
    if(!UI.session&&!UI.rest&&!UI.modal)render();
  },er));
  unsubs.push(C.doc('nut_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('nut_'+pid))return;if(sn.exists){S.nut=normNut(sn.data());lsPut('nut:'+pid,sn.data());if(S.nut.diet)hPush('dt',S.nut.diet,S.nut.diet.by||'app')}if(!UI.session&&!UI.rest&&!UI.modal&&(UI.tab==='dieta'||UI.tab==='inicio'))render()},er));
  unsubs.push(C.doc('last_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('last_'+pid))return;if(sn.exists){S.last=sn.data()||{};lsPut('last:'+pid,S.last);if(ensureHist())W('last',S.last)}},er));
  unsubs.push(C.doc('hist_'+pid).collection('items').orderBy('d','desc').limit(30).onSnapshot(function(q){
    if(!ok())return;
    S.sesIds=q.docs.map(function(d){return d.id});
    var arr=q.docs.map(function(d){return d.data()}).filter(function(x){return x&&typeof x==='object'});
    /* treinos feitos sem internet ainda na fila entram junto, sem repetir */
    outGet().ses.forEach(function(x){if(x.pid===pid&&x.rec&&!arr.some(function(y){return y.d===x.rec.d}))arr.push(x.rec)});
    arr.sort(function(a,b){return (b.d||0)-(a.d||0)});arr=arr.slice(0,30);
    if(arr.length||!S.sessions.length){S.sessions=arr;lsPut('hist:'+pid,arr)}
    if(!UI.session&&UI.tab==='hist')render();
  },er));
}
function switchTo(id){
  if(id===S.pid)return;
  S.pid=id;lsPut('pid',id);UI.tab='inicio';UI.day=0;UI.confirmDel=false;UI.err='';UI.pf=null;UI.pfBad=null;
  loadLocal();subscribe();render();window.scrollTo(0,0);
}
function delProfile(){
  var id=S.pid,ids=S.sesIds.slice();
  if(S.C&&S.cloud){var cl=S.cloud;wq=wq.then(function(){return cl.apagarPerfil(id)}).catch(fail)}
  ['prof:','plan:','last:','hist:','nut:','wt:','hp:','hd:'].forEach(function(k){var o=lsAll();delete o[k+id];try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}});
  var oq=outGet();['prof','plan','last','nut','wt'].forEach(function(k){delete oq.docs[k+'_'+id]});oq.ses=oq.ses.filter(function(x){return x.pid!==id});outPut(oq);
  S.meta.profiles=S.meta.profiles.filter(function(x){return x.id!==id});
  if(!S.meta.profiles.length)S.meta.profiles=[{id:'p'+Date.now().toString(36),name:''}];
  putMeta();UI.confirmDel=false;switchTo(S.meta.profiles[0].id);
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&UI.tab==='claude')grantsLoad(true)});
/* ---------- Conta e sincronização (Supabase) ---------- */
var SB=null,unsubMeta=null;
function sbClient(){
  if(SB)return SB;
  var cf=window.MT_CONFIG;
  if(!window.supabase||!window.MTCloud||!cf||!cf.SUPABASE_URL||!cf.SUPABASE_ANON_KEY)return null;
  try{SB=window.supabase.createClient(cf.SUPABASE_URL,cf.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'meutreino.auth'}})}catch(e){SB=null}
  return SB;
}
function temLocal(){var o=lsAll();return (S.meta.profiles||[]).some(function(p){return o['prof:'+p.id]||o['plan:'+p.id]||(o['hist:'+p.id]||[]).length})}
function stopCloud(){
  unsubs.forEach(function(u){try{u()}catch(e){}});unsubs=[];
  if(unsubMeta){try{unsubMeta()}catch(e){}unsubMeta=null}
  if(S.cloud){try{S.cloud.close()}catch(e){}}
  S.cloud=null;S.C=null;S.uid=null;S.user=null;UI.sync='';UI.adm=undefined;
}
function startCloud(user){
  if(CONECTAR){var volta='oauth/consent.html?authorization_id='+encodeURIComponent(CONECTAR);CONECTAR=null;location.replace(volta);return}
  if(S.cloud&&S.cloud.uid===user.id)return;
  stopCloud();
  var c=window.MTCloud.create(sbClient(),user.id);
  S.cloud=c;S.uid=user.id;S.user={email:user.email||''};UI.sync='checking';render();
  c.temDados().then(function(tem){
    if(S.cloud!==c)return;
    if(tem){
      if(temLocal()&&lsAll().syncedUid!==user.id){UI.sync='choose';render()}
      else attach(c);
    }else upload(c);
  }).catch(function(){if(S.cloud!==c)return;UI.sync='off';render()});
}
function upload(c){
  UI.sync='uploading';render();
  uploadLocal(c).then(function(){if(S.cloud===c){outClear();attach(c)}}).catch(function(){
    if(S.cloud!==c)return;UI.sync='off';UI.err='Não consegui enviar seus dados para a nuvem. Eles continuam neste aparelho.';render();
  });
}
/* manda perfis, planos, pesos, cargas, dieta e histórico deste aparelho para a conta */
function uploadLocal(c){
  var o=lsAll(),m=JSON.parse(JSON.stringify(S.meta)),jobs=[];
  m.profiles.forEach(function(p){
    var lg=p.id==='p1',old={prof:'profile/main',plan:'plan/current',last:'state/last'};
    ['prof','plan','wt','last','nut'].forEach(function(k){
      var v=o[k+':'+p.id];if(v==null&&lg&&old[k])v=o[old[k]];
      if(v!=null)jobs.push(function(){return c.doc(k+'_'+p.id).set(v)});
    });
    var h=o['hist:'+p.id]||(lg?o['sessions']:null);
    if(Array.isArray(h)&&h.length)jobs.push(function(){return c.substituirSessoes(p.id,h)});
    var pl=normPlan(o['plan:'+p.id]||(lg?o['plan/current']:null));
    if(pl)jobs.push(function(){return c.registrarTreino(p.id,pl.by==='claude'?'claude':'app',pl).catch(function(){})});
    var nt=o['nut:'+p.id],dt0=nt&&nt.diet?normDiet(nt.diet):null;
    if(dt0&&c.registrarDieta)jobs.push(function(){return c.registrarDieta(p.id,dt0.by==='claude'?'claude':'app',dt0).catch(function(){})});
  });
  jobs.push(function(){return c.doc('meta').set(m)});
  return jobs.reduce(function(pr,f){return pr.then(f)},Promise.resolve());
}
function attach(c){
  if(S.cloud!==c)return;
  lsPut('syncedUid',c.uid);
  S.C=c;UI.sync='on';remResync();
  if(unsubMeta){try{unsubMeta()}catch(e){}}
  unsubMeta=c.doc('meta').onSnapshot(function(sn){
    if(S.cloud!==c||!sn.exists||isDirty('meta'))return;
    var m=sn.data();
    if(m&&Array.isArray(m.profiles)&&m.profiles.length){S.meta=m;lsPut('meta',m)}
    if(!S.meta.profiles.some(function(x){return x.id===S.pid})){S.pid=S.meta.profiles[0].id;lsPut('pid',S.pid);loadLocal()}
    if(S.subPid!==S.pid)subscribe();
    if(!UI.session&&!UI.rest)render();
  },function(){});
  subscribe();render();flushSoon(500);
}
function retrySync(){if(!S.uid||!online())return;var ru={id:S.uid,email:S.user?S.user.email:''};stopCloud();startCloud(ru)}
function connect(){
  var sb=sbClient();if(!sb)return;
  sb.auth.onAuthStateChange(function(ev,ses){
    setTimeout(function(){
      if(ev==='SIGNED_OUT'){stopCloud();render()}
      else if(ses&&ses.user)startCloud(ses.user);
    },0);
  });
}
function okEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
function otpErr(e){
  var m=String((e&&(e.code||''))+' '+(e&&e.message||''));
  if(/otp_disabled|signups? not allowed|user.?not.?found/i.test(m))return 'Não consegui criar o acesso agora. Tente de novo em alguns minutos.';
  if(/captcha/i.test(m))return 'A verificação de segurança falhou. Tente de novo.';
  if(/rate|too many|over_email_send/i.test(m))return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  return 'Não consegui mandar o código agora. Tente de novo em instantes.';
}
/* CAPTCHA do login (hCaptcha ou Cloudflare Turnstile). Só aparece se a site key estiver no config.js. */
var TS={id:null,load:null};
function capCfg(){var c=window.MT_CONFIG||{},k=c.CAPTCHA_SITE_KEY||c.TURNSTILE_SITE_KEY||'';return {k:k,p:c.CAPTCHA_PROVIDER==='turnstile'||(!c.CAPTCHA_SITE_KEY&&c.TURNSTILE_SITE_KEY)?'turnstile':'hcaptcha'}}
function capApi(p){return p==='turnstile'?window.turnstile:window.hcaptcha}
function capBox(){var b=document.getElementById('mt-captcha');if(!b){b=document.createElement('div');b.id='mt-captcha';b.className='capbox';b.setAttribute('aria-live','polite');document.body.appendChild(b)}return b}
function capLoad(p){if(capApi(p))return Promise.resolve();if(TS.load)return TS.load;
  TS.load=new Promise(function(ok,no){var s=document.createElement('script');
    s.src=p==='turnstile'?'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit':'https://js.hcaptcha.com/1/api.js?render=explicit&hl=pt-BR&recaptchacompat=off';
    s.async=true;s.onload=function(){ok()};s.onerror=function(){TS.load=null;no(new Error('captcha_load'))};document.head.appendChild(s)});return TS.load}
function getCaptcha(){var C=capCfg();if(!C.k)return Promise.resolve(null);
  return capLoad(C.p).then(function(){return new Promise(function(ok,no){var api=capApi(C.p),b=capBox(),done=false,t=setTimeout(function(){fin(null,new Error('captcha_timeout'))},120000);
    function fin(tok,err){if(done)return;done=true;clearTimeout(t);b.classList.remove('on');err?no(err):ok(tok)}
    var cb={callback:function(tok){fin(tok)},'error-callback':function(){fin(null,new Error('captcha_error'))},'expired-callback':function(){fin(null,new Error('captcha_expired'))}};
    var opt=C.p==='turnstile'?Object.assign({sitekey:C.k,language:'pt-br',execution:'execute',appearance:'interaction-only','before-interactive-callback':function(){b.classList.add('on')}},cb)
      :Object.assign({sitekey:C.k,size:'invisible','close-callback':function(){fin(null,new Error('captcha_closed'))},'chalexpired-callback':function(){fin(null,new Error('captcha_expired'))}},cb);
    try{if(TS.id!=null){api.remove(TS.id);TS.id=null}TS.id=api.render(b,opt);api.execute(TS.id)}catch(e){fin(null,e)}})})}
function sendCode(again){
  var A=UI.acct,el=$('#acct-email');A.email=(el?el.value:A.email).trim().toLowerCase();
  if(!okEmail(A.email)){A.msg='Confira o e-mail.';render();return}
  if(A.busy)return;A.busy=true;A.msg='';render();
  getCaptcha().catch(function(){A.busy=false;A.msg='Não consegui fazer a verificação de segurança. Confira a internet e tente de novo.';render();return false}).then(function(tok){
  if(tok===false)return;var op={shouldCreateUser:true};if(tok)op.captchaToken=tok;
  return sbClient().auth.signInWithOtp({email:A.email,options:op}).then(function(r){
    A.busy=false;
    if(r.error){A.msg=otpErr(r.error);render();return}
    A.step='code';A.code='';A.msg=again?'Mandei um código novo.':'';render();setTimeout(function(){var c=$('#acct-code');if(c)c.focus()},60);
  })}).catch(function(){A.busy=false;A.msg='Sem conexão agora. Tente de novo em instantes.';render()});
}
function verifyCode(){
  var A=UI.acct,el=$('#acct-code'),code=(el?el.value:A.code||'').replace(/\D/g,'');
  if(!/^\d{6,8}$/.test(code)){A.msg='Confira o código que chegou no seu e-mail.';render();return}
  if(A.busy)return;A.busy=true;A.msg='';render();
  sbClient().auth.verifyOtp({email:A.email,token:code,type:'email'}).then(function(r){
    A.busy=false;
    if(r.error){A.msg=/expired|invalid|otp/i.test(String(r.error.code||'')+r.error.message)?'Código errado ou vencido. Confira ou peça outro.':'Não consegui confirmar agora. Tente de novo.';render();return}
    UI.acct={step:'email',email:'',code:'',msg:''};
    if(r.data&&r.data.user)startCloud(r.data.user);
  }).catch(function(){A.busy=false;A.msg='Sem conexão agora. Tente de novo em instantes.';render()});
}
/* Entrada: só o e-mail e a verificação de segurança, depois o código. Os dados do perfil vêm depois, no primeiro acesso. */
function viewLogin(){
  var A=UI.acct||(UI.acct={step:'email',email:'',code:'',msg:''}),msg=A.msg?'<p class="sm" style="color:var(--warn)">'+esc(A.msg)+'</p>':'';
  var top='<div class="login-top"><span class="logomk" aria-hidden="true">MT</span><div><h1>Meu Treino</h1><p class="sm mut">Seu treino guiado, do seu jeito</p></div></div>',body;
  if(CONECTAR)top+='<p class="sm">Entre com o mesmo e-mail do app para conectar a sua IA. Depois você volta para a tela de permissão.</p>';
  if(S.cloud)body='<p class="mut">'+(UI.sync==='uploading'?'Preparando sua conta…':'Conferindo sua conta…')+'</p>';
  else if(A.step==='code')body='<div class="card col"><span class="mailic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg></span><b class="lt">Digite o código</b><p class="sm mut">Mandei um código de acesso para <b>'+esc(A.email)+'</b>. Se não aparecer em um minuto, olhe o spam.</p>'+
    '<input id="acct-code" class="codein" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="000000" aria-label="Código de acesso" value="'+esc(A.code||'')+'">'+msg+
    '<button class="btn pri lg" data-a="verify"'+(A.busy?' disabled':'')+'>'+(A.busy?'Conferindo…':'Entrar')+'</button>'+
    '<div class="row"><button class="btn sm grow" data-a="resend"'+(A.busy?' disabled':'')+'>Mandar de novo</button><button class="btn sm grow" data-a="acctback">Trocar e-mail</button></div></div>'+
    '<div class="card note"><span class="sm mut">O código vale por alguns minutos. Se vencer, é só pedir outro.</span></div>';
  else body='<div class="card col"><b class="lt">Entre com seu e-mail</b><p class="sm mut">Sem senha: você recebe um código de acesso no e-mail.</p>'+
    '<input id="acct-email" type="email" inputmode="email" autocomplete="email" placeholder="seu@email.com" value="'+esc(A.email||'')+'">'+msg+
    '<button class="btn pri lg" data-a="sendcode"'+(A.busy?' disabled':'')+'>'+(A.busy?'Verificando…':'Receber código')+'</button>'+
    (capCfg().k?'<p class="xs mut">Pode aparecer uma verificação rápida de segurança antes do envio.</p>':'')+'</div>'+
    (CONECTAR?'':'<div class="row catrow logincat"><div class="catbox">'+catSVG('happy',64)+'</div><div class="bub a grow"><b>Primeira vez aqui?</b> É o mesmo caminho: o código já cria a sua conta.</div></div>');
  return '<div class="col login">'+top+body+'</div>';
}
function acctCard(first){
  if(!sbClient())return '';
  var A=UI.acct||(UI.acct={step:'email',email:'',code:'',msg:''}),msg=A.msg?'<p class="sm" style="color:var(--warn)">'+esc(A.msg)+'</p>':'';
  if(S.cloud){
    if(UI.sync==='choose')return '<div class="card col"><b>Quais dados você quer manter?</b><p class="sm mut">Sua conta já tem treinos salvos na nuvem, e este aparelho também tem. Escolha um lado.</p>'+
      '<div class="col"><button class="btn pri" data-a="synccloud">Usar os da nuvem</button><button class="btn" data-a="syncup">Enviar os deste aparelho</button></div>'+
      '<p class="xs mut">Enviar troca os perfis da nuvem pelos deste aparelho. Usar os da nuvem troca os deste aparelho pelos da conta.</p></div>';
    var st={on:'Seus treinos estão salvos na nuvem e aparecem em qualquer aparelho em que você entrar.',uploading:'Enviando os dados deste aparelho para a sua conta…',checking:'Conferindo seus dados na nuvem…',off:online()?'Não consegui falar com a nuvem agora. O app segue salvando neste aparelho.':'Sem internet agora. O app segue salvando neste aparelho e envia quando a conexão voltar.'}[UI.sync]||'';
    var nq=outCount();if(nq&&UI.sync!=='uploading')st+=' '+(nq===1?'1 alteração esperando para ir para a nuvem.':nq+' alterações esperando para ir para a nuvem.');
    return '<div class="card col"><b>Sua conta</b><p class="sm">'+esc(S.user&&S.user.email||'')+'</p><p class="sm mut">'+st+'</p><div class="row">'+(UI.sync==='off'?'<button class="btn sm" data-a="syncretry">Tentar de novo</button>':'')+'<button class="btn sm" data-a="logout">Sair da conta</button></div></div>';
  }
  if(A.step==='code')return '<div class="card col"><b>Digite o código</b><p class="sm mut">Mandei um código para <b>'+esc(A.email)+'</b>. Ele vale por alguns minutos.</p>'+
    '<input id="acct-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="000000" value="'+esc(A.code||'')+'">'+msg+
    '<div class="row"><button class="btn pri grow" data-a="verify"'+(A.busy?' disabled':'')+'>'+(A.busy?'Conferindo…':'Entrar')+'</button><button class="btn grow" data-a="acctback">Outro e-mail</button></div></div>';
  return '<div class="card col"><b>'+(first?'Já tem conta? Entre para trazer seus treinos':'Salvar na nuvem')+'</b>'+
    (first?'':'<p class="sm mut">Entrando com o seu e-mail, seus treinos ficam guardados e aparecem em qualquer aparelho.</p>')+
    '<input id="acct-email" type="email" inputmode="email" autocomplete="email" placeholder="seu@email.com" value="'+esc(A.email||'')+'">'+msg+
    '<button class="btn'+(first?'':' pri')+'" data-a="sendcode"'+(A.busy?' disabled':'')+'>'+(A.busy?'Enviando…':'Receber código por e-mail')+'</button></div>';
}
document.addEventListener('input',function(e){var t=e.target;if(!t||!UI.acct)return;if(t.id==='acct-email')UI.acct.email=t.value;else if(t.id==='acct-code')UI.acct.code=t.value});
document.addEventListener('keydown',function(e){var t=e.target;if(e.key!=='Enter'||!t)return;if(t.id==='acct-email'){e.preventDefault();sendCode()}else if(t.id==='acct-code'){e.preventDefault();verifyCode()}});
(function(){
  var c=lsAll().cur;curOn=!!c;if(!c)return;
  var age=Date.now()-(+c.at||0);
  if(!c.s||c.s.done||!Array.isArray(c.s.items)||!(age>=0)||age>18*36e5||!(S.meta.profiles||[]).some(function(x){return x.id===c.pid})){dropCur();return}
  if(age<4*36e5)resumeCur(c);else UI.resumeAsk=c;
})();
render();
requestAnimationFrame(frame);
connect();
})();
