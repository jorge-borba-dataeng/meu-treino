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
  if(!list.length)return '<p class="nota">'+(q?'Nada com esse nome. Tente outra palavra.':'Sem alternativas no catálogo para este grupo. Peça à sua IA um exercício diferente.')+'</p>';
  return list.map(function(e,i){return rw(th(e),esc(e.n),q.length>1&&m.t==='add'?esc(GL[e.g]||''):eqLabel(e),{a:act,v:m.t==='swap'?m.i:null,id:e.id,c:i===list.length-1?'last':'',r:'<span class="cir'+(m.t==='add'?' rs':'')+'" aria-hidden="true">'+I(m.t==='add'?'plus':'arrows-left-right',18)+'</span>'})}).join('')+(more?'<p class="nota">Mostrando 60. Escreva mais do nome para achar outros.</p>':'');
}
function eqLabel(e){return e.r==='b'?'Sem equipamento':(e.r==='h'?'Halteres':'Máquina ou barra')}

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
/* o desenho e a animação ficam em js/fig.js */
if(window.MTFig)MTFig.init(POSES,PROPS);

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
if(!S.gyms&&window.fetch){fetch('data/gyms.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(g){if(g&&Array.isArray(g.items)&&!S.gyms){S.gyms=g;if(livre())render()}}).catch(function(){})}
var wq=Promise.resolve();
var SAVE_ERR='Não consegui salvar na nuvem do app agora. Os dados continuam neste aparelho e eu tento de novo sozinho.';
function online(){return navigator.onLine!==false}
function fail(e){if(!online())return;UI.err=SAVE_ERR;if(livre())render()}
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
    if(UI.err===SAVE_ERR){UI.err='';if(livre())render()}
    if(outCount())flushSoon();
    else if(livre()&&UI.tab==='perfil')render();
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
function hSum(k,d){if(k==='dt')return fmt(dietKcal(d))+' kcal'+(d.variants.length>1?', '+d.variants.length+' opções':'');
  var n=d.days.reduce(function(a,x){return a+x.items.length},0);return d.days.length+(d.days.length===1?' treino':' treinos')+' ('+d.days.map(function(x){return x.name}).join(', ')+'), '+n+' exercícios'}
function hBody(k,d){if(k==='dt')return d.variants.map(function(v){return '<p style="margin-top:6px"><b class="rt">'+esc(v.name)+'</b></p>'+v.meals.map(function(m){return '<p>'+(m.time?esc(m.time)+' ':'')+esc(m.name)+': <span class="mut">'+esc(m.items.map(function(x){return x.n}).join(', '))+'</span></p>'}).join('')}).join('');
  return d.days.map(function(x){return '<p style="margin-top:6px"><b class="rt">'+esc(x.name)+'</b> '+esc(x.title)+': <span class="mut">'+esc(x.items.map(function(it){return rx(it).n}).join(', '))+'</span></p>'}).join('')}
function histHTML(m){
  var k=m.k,tr=k!=='dt',H=hList(k),h=sht(tr?'Treinos anteriores':'Dietas anteriores','O app guarda '+(tr?'o treino atual e os 5 anteriores':'a dieta atual e as 5 anteriores')+'. Trocou sem querer? É só voltar.');
  if(m.msg)h+=okP(m.msg);
  if(H.cur)h+=ent('<div class="bt"><b>'+esc(H.cur.title)+'</b><b class="sm gt">Atual</b></div><p class="mut xs" style="margin-top:3px">'+esc(hSum(k,H.cur))+(H.ce?'. '+esc(hOrig(H.ce.o))+', '+esc(hWhen(H.ce.t)):'')+'</p>','gw');
  if(m.busy&&!H.l.length)h+='<p class="nota">Buscando as versões anteriores…</p>';
  else if(!H.l.length)h+='<p class="nota">Ainda não há '+(tr?'treino anterior':'dieta anterior')+'. Quando você trocar, '+(tr?'o que está agora aparece':'a que está agora aparece')+' aqui.</p>';
  H.l.forEach(function(e){var op=m.open===e.h,ask=m.ask===e.h;
    h+=ent('<button class="rwb" style="width:100%" data-a="histver" data-v="'+e.h+'" aria-expanded="'+op+'"><span class="grow"><b>'+esc(e.d.title)+'</b><span class="mut xs" style="display:block;margin-top:3px">'+esc(hSum(k,e.d))+'. '+esc(hOrig(e.o))+', '+esc(hWhen(e.t))+'</span></span><span class="mut">'+I(op?'caret-up':'caret-down',16)+'</span></button>'+
      (op?'<div class="sm" style="margin:8px 0 12px;line-height:1.5">'+hBody(k,e.d)+'</div>':'')+
      (ask?'<div class="gd" style="border-radius:22px;padding:14px;margin-top:10px"><p class="sm" style="font-weight:500">'+(tr?'Trocar o treino atual por este? O atual continua nesta lista.':'Trocar a dieta atual por esta? A atual continua nesta lista. O que você já registrou de refeições e água não muda.')+'</p><div class="two" style="margin-top:11px">'+btn('Trocar','histok',{v:e.h,c:'pri s'})+btn('Cancelar','histno',{c:'s'})+'</div></div>'
        :'<div style="margin-top:10px">'+btn(tr?'Usar este treino':'Usar esta dieta','histuse',{v:e.h,c:'s'})+'</div>'))});
  if(m.off)h+='<p class="nota">Sem conexão com a nuvem agora: mostrando o que ficou salvo neste aparelho.</p>';
  return h;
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
  if(L&&L.w!=null&&L.w>0)return (L.f==='p'?false:(L.ok||L.f==='l'))?L.w+passo(r,L.w):L.w;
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
  var cur=(UI.tab==='perfil'||UI.tab==='claude'||UI.tab==='gyms'||UI.tab==='lib')?(UI.back&&UI.back[0])||'':UI.tab;
  function b(k,l,i){var on=cur===k;return '<button class="nb'+(on?' on':'')+'" data-a="tab" data-v="'+k+'"'+(on?' aria-current="page"':'')+'>'+I(i+(on?'.f':'.r'),24)+l+'</button>'}
  return '<nav class="nav" aria-label="Seções">'+b('inicio','Hoje','house')+b('treino','Treino','barbell')+
    '<button class="pl" data-a="plus" aria-label="Registrar treino, refeição, água ou peso">'+I('plus',26)+'</button>'+
    b('dieta','Dieta','fork-knife')+b('hist','Progresso','chart-bar')+'</nav>';
}
/* barra do topo: marca e avatar (leva ao perfil); no perfil e na tela da IA, botão de voltar */
function topBar(l){return '<div class="bk">'+cir('arrow-left','back','Voltar')+'<span>'+(l||'Voltar')+'</span></div>'}
function aiNames(){return S.sample?[]:AIS.filter(aiConn).map(function(a){return a[0]})}
function joinE(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L[L.length-1]}
function aiCard(noload){
  if(!noload)setTimeout(grantsLoad,0);
  var con=aiNames();
  return '<button class="rw" id="aicard" data-a="tab" data-v="claude">'+pc('plugs-connected.f')+'<span class="grow"><span class="t">'+(S.sample?'Falar com o Claude':'IA conectada')+'</span><span class="s">'+(con.length?'<span class="gt">'+esc(joinE(con))+'</span>':S.sample?'Peça ajustes de treino e dieta':'Nenhuma ainda. Toque para conectar a sua IA.')+'</span></span>'+I('caret-right',17)+'</button>';
}
var AI_URL={'Claude':'https://claude.ai/new','ChatGPT':'https://chatgpt.com/','Perplexity':'https://www.perplexity.ai/','Le Chat (Mistral)':'https://chat.mistral.ai/chat'};
function aiReq(){
  var d=S.plan&&planDay(),it=d&&d.items[0];
  if(!it)return 'No Meu Treino, monte um treino novo para mim pelo meu perfil.';
  var r=rx(it);return 'No Meu Treino, troque o exercício "'+r.n+'" do Treino '+d.name+' por outro que trabalhe o mesmo músculo.';
}
function aiAdjModal(){
  setTimeout(grantsLoad,0);
  var con=aiNames(),wait=S.cloud&&!UI.grAt&&online()&&!S.sample,lk=con.filter(function(n){return AI_URL[n]})[0],h=sht('Ajustar com a sua IA');
  if(con.length){
    h+='<div class="row">'+pc('plugs-connected.f')+'<div><b>Conectado: '+esc(joinE(con))+'</b><p class="gt sm w6">Pronto para usar</p></div></div><p class="mut sm" style="margin:14px 4px 16px">Peça na conversa com a sua IA, do jeito que quiser. O treino novo aparece aqui sozinho.</p>'+
    '<p class="mut sm" style="margin:0 4px 7px">Exemplo de pedido</p><div class="mono txt">'+esc(aiReq())+'</div>'+
    '<div class="two" style="margin-top:14px">'+btn(UI.reqCopied?'Pedido copiado':'Copiar pedido','copyreq',{c:'pri',i:UI.reqCopied?'check':'copy'})+(lk?lnk('Abrir o '+esc(lk.replace(/ \(.*\)$/,'')),AI_URL[lk]):'')+'</div>';
  }else if(wait)h+='<p class="mut sm" style="margin:0 4px">Conferindo se você já conectou alguma IA…</p>';
  else h+='<p class="mut sm" style="margin:0 4px 16px">Para pedir ajustes conversando, ligue o Meu Treino à IA que você usa (Claude, ChatGPT e outras). Leva poucos minutos.</p>'+btn('Conectar a sua IA','tab',{v:'claude',c:'pri'});
  return h+'<p class="nota" style="margin:16px 4px 0">Sem IA também dá: toque num exercício para ver as variações e trocar, ou adicione outro.</p>'+errP();
}
function plusModal(){
  var ni=S.plan?nextDayIdx():-1,nd=ni>=0?S.plan.days[ni]:null,cm=copoMl(),dm=defMeal(),mn=(MEALS.filter(function(x){return x[0]===dm})[0]||['',''])[1],m=UI.modal;
  return sht('Registrar')+ent([
    nd?rw(pc('barbell.f'),'Começar treino','Treino '+esc(nd.name)+', '+esc(nd.title),{a:'startday',v:ni}):'',
    rw(pc('fork-knife.f'),'Refeição',esc(mn),{a:'fadd',v:dm,c:cm>0?'':'last'}),
    cm>0?rw(pc('drop.f','bl'),fmt(cm)+' ml de água','Hoje: '+fmt(nutDay(dkey(0)).w)+' ml',{a:'water',v:cm,c:'last',r:'<span class="cir" aria-hidden="true">'+I('plus',19)+'</span>'}):''].join(''),'gs','padding:3px 15px;margin-top:0')+
    '<div class="row" style="margin-top:16px;align-items:flex-end"><div class="grow">'+fld('Peso de hoje','<input id="wt-plus" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="'+esc(S.profile&&S.profile.peso||'')+'">',{u:'kg'})+'</div>'+btn('Salvar','wtplus',{c:'pri auto',x:'style="min-height:52px;padding:6px 24px"'})+'</div>'+
    okP(m.msg)+(m.err?'<p class="warnp" role="alert" style="margin:14px 4px 0">'+esc(m.err)+'</p>':'');
}
function sel(id,opts,val,lab){return '<select id="'+id+'"'+(lab?' aria-label="'+esc(lab)+'"':'')+'>'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(val)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select>'}
function opts(name,list,val){val=Array.isArray(val)?val:[];return '<div class="opts">'+list.map(function(o){return '<label class="opt"><input type="checkbox" name="'+name+'" value="'+o[0]+'"'+(val.indexOf(o[0])>-1?' checked':'')+'><span>'+o[1]+'</span></label>'}).join('')+'</div>'}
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
  var ok=qzDone(k),n=qzSteps(k).length,ic=k==='tr'?'sliders-horizontal':'sliders-horizontal';
  if(ok)return crd('<button class="rwb" style="width:100%" data-a="qzopen" data-v="'+k+'">'+pc(ic)+'<span class="grow"><b style="font-size:16.5px">'+QZ[k].t+'</b><span class="rt sm w6" style="display:block">Mudar respostas</span></span>'+I('caret-right',17)+'</button><div class="chps" style="margin-top:14px">'+qzSum(k).map(function(x){return '<span class="chp">'+esc(x)+'</span>'}).join('')+'</div>','gw');
  return crd('<div class="row" style="gap:13px;align-items:flex-start">'+pc(ic)+'<div class="grow"><b style="font-size:16.5px">'+QZ[k].t+'</b><p class="mut sm" style="margin-top:3px">'+(k==='tr'?'Responda '+n+' perguntas rápidas e o app monta um treino com o seu foco, sem os exercícios que doem.':'Responda '+n+' perguntas rápidas e o app monta um cardápio com as suas refeições e restrições.')+'</p></div></div><div style="margin-top:14px">'+btn('Responder agora, 1 min','qzopen',{v:k,c:'pri'})+'</div>','gw');
}
function qzHTML(m){
  var st=qzSteps(m.k),x=st[m.s],v=m.a[x.k],multi=!!x.m,last=m.s===st.length-1;
  var on=function(val){return multi?v.indexOf(val)>-1:String(v)===String(val)};
  var aiOwned=m.k==='tr'?(S.plan&&S.plan.by==='claude'):(S.nut&&S.nut.diet&&S.nut.diet.by==='claude');
  var op=function(val,l,y,mu){return '<button class="op'+(y?' on':'')+'" aria-pressed="'+y+'" data-a="qzt" data-v="'+esc(String(val))+'"><span class="grow'+(mu&&!y?' mut':'')+'">'+esc(l)+'</span>'+(y?I('check-circle.f',23):'')+'</button>'};
  return sht(QZ[m.k].t)+pbars(m.s,st.length)+'<p class="mut sm">Pergunta '+(m.s+1)+' de '+st.length+'</p><p style="font:800 25px/1.14 var(--fw);letter-spacing:-.5px;margin-top:5px">'+x.q+'</p><p class="mut sm" style="margin:9px 0 12px">'+x.h+'</p>'+
  '<div class="col" style="gap:9px" role="group" aria-label="'+esc(x.q)+'">'+x.l.map(function(o){return op(o[0],o[1],on(o[0]))}).join('')+(x.none?op('__none',x.none,!v.length,1):'')+'</div>'+
  (multi&&x.m<x.l.length?'<p class="nota">'+(v.length>=x.m?'Você já escolheu '+x.m+'. Toque numa escolhida para trocar.':'Até '+x.m+'.')+'</p>':'')+
  (last&&aiOwned?'<p class="nota">'+(m.k==='tr'?'O treino atual, montado pela sua IA, será trocado pelo montado pelo app.':'A dieta atual, montada pela sua IA, será trocada pela montada pelo app.')+'</p>':'')+
  '<div class="row" style="gap:8px;margin-top:18px">'+(m.s?btn('Voltar','qzb'):'')+btn(last?QZ[m.k].done:'Próxima','qzn',{c:'pri',x:'style="flex-grow:2"'})+'</div>';
}
function qzSave(m){
  var a=m.a,p=Object.assign({},S.profile);
  if(m.k==='tr'){p.foco=a.foco.filter(function(x){return FOCO[x]}).slice(0,2);p.lim=a.lim.filter(function(x){return LIM[x]});p.maq={maq:1,livre:1}[a.maq]?a.maq:'';p.cardio={sim:1,nao:1}[a.cardio]?a.cardio:'auto';p.ajt=1}
  else{p.ref=clamp(+a.ref||4,3,6);p.rest=a.rest.filter(function(x){return REST_L.some(function(r){return r[0]===x})});p.econ=!!+a.econ;p.ajd=1}
  S.profile=p;W('prof',p);
  if(m.k==='tr'){S.plan=gen(p);UI.day=0;savePlan('app')}
  else{var gd=dietGen();if(gd){S.nut.diet=gd;UI.dv=0;saveNut();regDiet('app')}}
}
function viewProfile(){
  if(!S.profile)return perfilForm(true);
  var s=UI.sub;
  if(s==='dados')return topBar('Perfil')+perfilForm(false);
  if(s==='lembrete')return topBar('Perfil')+remCard();
  if(s==='conta')return topBar('Perfil')+contaView();
  if(s==='saude'&&UI.adm&&typeof UI.adm==='object')return topBar('Perfil')+saudeHTML(UI.sd||(UI.sd={}));
  var p=S.profile,l=S.wt[S.wt.length-1],rc=UI.rem||remCfg(),ob=qzLab(OBJ,p.obj).replace(/ \(.*/,''),t=window.MTTheme?MTTheme.get():'auto';admCheck();
  return topBar('Voltar')+crd('<div class="bt"><div class="grow"><h1 style="font-size:34px;overflow-wrap:anywhere">'+esc(p.nome||'Seu perfil')+'</h1><p class="mut" style="margin-top:5px">'+fmtKg(p.peso)+' kg, '+(p.alt/100).toFixed(2).replace('.',',')+' m, '+qzLab(NIV,p.nivel).toLowerCase()+'<br>'+esc(ob)+', '+p.dias+' dias por semana</p></div><span class="av" style="width:76px;height:76px;font-size:32px" aria-hidden="true">'+(String(p.nome||'').trim()?esc(String(p.nome).trim().charAt(0).toUpperCase()):I('user.f',34))+'</span></div>','gw')+errP()+
  '<p class="grp">Seu corpo e seu treino</p>'+lst([rw(pc('user.f'),'Seus dados e seu treino','Objetivo, nível, dias, tempo, local e copo de água',{a:'sub',v:'dados'}),rw(pc('ruler.f'),'Peso',l?'Último: '+fmtKg(l.w)+' kg em '+fmtDK(l.d):'Registre para acompanhar',{a:'ptab',v:'corpo'})])+
  '<p class="grp">App</p>'+lst([rw(pc('bell.f'),'Lembrete de treino',rc.on?rc.dias.slice().sort().map(function(d){return DSEM[d]}).join(', ')+' às '+rc.hora+':00':'Desligado',{a:'sub',v:'lembrete'}),aiCard(),
    '<div style="padding:14px 0 16px"><div class="row" style="margin-bottom:12px;gap:13px">'+pc('moon.f')+'<b>Aparência</b></div>'+seg([['light','Claro'],['dark','Escuro'],['auto','Automático']],t,'theme','Tema do app')+'<p class="mut xs" style="margin:8px 4px 0">No automático, o app segue o tema do celular. A escolha fica só neste aparelho.</p></div>'])+
  '<p class="grp">Conta e dados</p>'+lst([sbClient()?rw(pc('cloud-check.f'),'Sua conta',contaSub(),{a:'sub',v:'conta'}):'',rw(pc('download-simple'),'Backup','Exportar ou importar seus dados',{a:'sub',v:'conta'}),UI.adm&&typeof UI.adm==='object'?rw(pc('heartbeat'),'Saúde do app','Só você vê este item',{a:'saude'}):'']);
}
/* ---------- Lembrete de treino (web push gratuito do próprio navegador) ----------
   O servidor guarda só o endereço de push deste aparelho e as horas em UTC. Nada de fuso ou localização. */
var DSEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function remOk(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function remCfg(){var r=lsAll().rem;r=r&&typeof r==='object'?r:{};return {on:!!r.on,dias:Array.isArray(r.dias)?r.dias.filter(function(d){return d>=0&&d<=6}):[1,3,5],hora:r.hora>=5&&r.hora<=23?+r.hora:18,ep:r.ep||'',off:r.off}}
function remSlots(c){var off=new Date().getTimezoneOffset(),o={};c.dias.forEach(function(d){var m=(d*24+c.hora)*60+off;m=((m%10080)+10080)%10080;o[Math.floor(m/60)]=1});return Object.keys(o).map(Number)}
function b64uBytes(s){var b=atob(String(s).replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((String(s).length+3)%4)),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function remCard(){
  var c=UI.rem||(UI.rem=remCfg()),h='<div class="pgh"><h1>Lembrete de treino</h1><p>Um aviso no celular nos dias e na hora que você escolher. Se você já treinou nas últimas horas, ele não toca.</p></div>',av=function(t){return h+crd('<div class="row" style="align-items:flex-start;gap:13px">'+pc('bell.f')+'<p class="grow">'+t+'</p></div>','gl','margin-top:20px')};
  if(!remOk())return av('Este navegador não recebe avisos. No iPhone, adicione o app à tela de início e abra por lá.');
  if(!S.uid)return av('Entre no app com seu e-mail para ligar o lembrete.');
  if(Notification.permission==='denied')return av('As notificações do app estão bloqueadas neste celular. Libere nas configurações do navegador e volte aqui.');
  return h+crd('<div class="dg" role="group" aria-label="Dias">'+DSEM.map(function(n,i){var on=c.dias.indexOf(i)>=0;return '<button class="'+(on?'on':'')+'" data-a="remdia" data-v="'+i+'" aria-pressed="'+on+'">'+n+'</button>'}).join('')+'</div>'+
  '<div class="bt" style="margin:28px 0 26px">'+cir('minus','remh','Uma hora mais cedo',{v:-1,is:22,x:'style="width:54px;height:54px"',off:c.hora<=5})+'<span style="font:800 56px/1 var(--fn);letter-spacing:-3px" aria-live="polite">'+c.hora+':00</span>'+cir('plus','remh','Uma hora mais tarde',{v:1,is:22,x:'style="width:54px;height:54px"',off:c.hora>=23})+'</div>'+
  btn(c.on?'Salvar horários':'Ligar lembrete','remon',{c:'pri lg'})+(c.on?'<div style="margin-top:10px">'+btn('Desligar','remoff')+'</div>':''),'gw','margin-top:20px')+(UI.remMsg?'<p class="sm w6" role="status" style="margin:14px 6px 0">'+esc(UI.remMsg)+'</p>':'')+(c.on?okP('Ligado neste celular'):'');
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
function admCheck(force){if(!S.uid||!navigator.onLine||(!force&&UI.adm!==undefined))return;var sb=sbClient();if(!sb)return;var uid=S.uid,m=UI.sd||(UI.sd={});if(!force)UI.adm=null;else m.busy=true;
  sb.rpc('painel_saude').then(function(r){if(S.uid!==uid)return;UI.adm=!r.error&&r.data&&typeof r.data==='object'?r.data:false;m.busy=false;if(UI.tab==='perfil'&&!UI.modal&&!UI.session&&UI.sub!=='dados')render()},
    function(){if(S.uid!==uid)return;m.busy=false;if(force){m.off=true;render()}else UI.adm=false})}
function mb(b){return (b/1048576).toLocaleString('pt-BR',{maximumFractionDigits:b<10485760?1:0})+' MB'}
function saudeHTML(m){
  var d=UI.adm,pct=d.limite_bytes?d.banco_bytes/d.limite_bytes*100:0,hoje=String(d.hoje||''),fs=Array.isArray(d.funcoes)?d.funcoes:[],dias=[];
  try{var b=new Date(hoje+'T12:00:00Z');for(var i=6;i>=0;i--){var x=new Date(b.getTime()-i*864e5);dias.push(x.toISOString().slice(0,10))}}catch(e){}
  var errHoje=0,okHoje=0;fs.forEach(function(f){if(f.dia===hoje){errHoje+=+f.erro||0;okHoje+=+f.ok||0}});
  var alerta=pct>=80?'O banco passou de 80% do limite grátis.':errHoje&&errHoje>=okHoje?'Hoje as funções falharam mais do que acertaram.':errHoje?'Houve '+errHoje+' falha'+(errHoje>1?'s':'')+' hoje nas funções.':'';
  var em='';try{em=new Date(d.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}catch(e){}
  var k=function(l,v,s){return kpi(l,v,'','<span class="mut">'+s+'</span>')};
  return '<div class="pgh"><h1>Saúde do app</h1><p class="sm">Calculado agora'+(em?', às '+em:'')+'. Só números somados, nada de nome, e-mail ou localização.</p></div>'+
  crd('<div class="row" style="gap:13px"><span class="pic'+(alerta?'':' gn')+'">'+I(alerta?'warning-circle.f':'check',24)+'</span><div><b>'+(alerta?'Atenção':'Tudo certo')+'</b><p class="mut sm">'+(alerta||'Banco folgado e nenhuma falha hoje.')+'</p></div></div>','gl','margin-top:16px;padding:14px 16px')+
  '<div class="kp">'+k('Contas',fmt(d.contas),d.novas_7d?'+'+d.novas_7d+' em 7 dias':'nenhuma nova em 7 dias')+k('Ativos hoje',fmt(d.ativos_1d),fmt(d.ativos_7d)+' em 7 dias, '+fmt(d.ativos_30d)+' em 30')+'</div><p class="nota" style="margin-top:8px">Ativo é quem entrou no app ou salvou algo no período.</p>'+
  crd('<div class="bt"><b>Banco de dados</b><span class="mut sm">'+mb(d.banco_bytes)+' de '+mb(d.limite_bytes)+' grátis</span></div><div style="margin-top:10px" role="img" aria-label="'+pct.toFixed(1).replace('.',',')+'% usado">'+barra(Math.max(.01,pct/100),pct>=80?'':'grn',10)+'</div><div style="margin-top:12px">'+Object.keys(d.tabelas||{}).map(function(t){return '<div class="bt sm" style="min-height:30px"><span class="mut">'+esc(t)+'</span><b>'+fmt(+d.tabelas[t]||0)+'</b></div>'}).join('')+'</div>')+
  '<div class="sec"><h3>Funções do servidor</h3><span class="mut sm">últimos 7 dias</span></div>'+SFN.map(function(n){
    var por={},mx=1;fs.forEach(function(f){if(f.funcao===n[0])por[f.dia]=f});dias.forEach(function(q){var f=por[q];if(f)mx=Math.max(mx,(+f.ok||0)+(+f.erro||0))});
    var t=por[hoje]||{ok:0,erro:0},tot=dias.reduce(function(a,q){var f=por[q];return a+(f?(+f.ok||0)+(+f.erro||0):0)},0);
    return crd('<div class="bt"><b>'+n[1]+'</b><span class="'+(+t.erro?'rt w6':'mut')+' sm">Hoje: '+fmt(t.ok)+' ok'+(+t.erro?', '+fmt(t.erro)+' falha'+(t.erro>1?'s':''):'')+'</span></div><div class="sdb" aria-hidden="true">'+dias.map(function(q){var f=por[q]||{},ok=+f.ok||0,er=+f.erro||0;return '<span>'+(er?'<i class="e" style="height:'+(er/mx*100).toFixed(0)+'%"></i>':'')+'<i class="'+(ok?'o':'')+'" style="height:'+(ok/mx*100).toFixed(0)+'%"></i></span>'}).join('')+'</div><div class="sdl">'+dias.map(function(q){return '<span>'+q.slice(8,10)+'</span>'}).join('')+'</div>'+(tot?'':'<p class="mut xs" style="margin-top:6px">Sem chamadas nos últimos 7 dias.</p>'),'gl','padding:15px 16px 12px')}).join('')+
  '<p class="nota">Verde é sucesso, vermelho é falha. O contador guarda só 7 dias e se apaga sozinho. Tráfego e velocidade das funções ficam no painel do próprio Supabase, que também é grátis.</p>'+
  '<div class="two" style="margin-top:16px">'+btn(m.busy?'Atualizando…':'Atualizar','saudeup',{i:'arrows-clockwise',off:m.busy})+lnk('Abrir o Supabase','https://supabase.com/dashboard/project/ofdavkuuufmqrrnarnjq/reports')+'</div>'+(m.off?'<p class="nota" role="status">Não consegui atualizar agora. Os números acima são da última leitura.</p>':'');
}
/* ---------- Backup: exportar e importar os dados deste aparelho ---------- */
function backupCard(){
  return crd('<h3>Backup dos seus dados</h3><p class="mut sm" style="margin:6px 0 14px">Tudo fica salvo neste aparelho. Exporte um arquivo para guardar ou levar para outro celular, e importe para restaurar. As fotos do corpo não vão no arquivo.</p>'+
  (UI.imp?'<div class="gd" style="border-radius:24px;padding:16px"><b>Importar este backup?</b><p class="mut sm" style="margin-top:4px">Troca todos os planos e o histórico deste aparelho pelos do arquivo. Isso não pode ser desfeito.</p><div class="two" style="margin-top:13px">'+btn('Importar agora','impyes',{c:'pri s'})+btn('Cancelar','impno',{c:'s'})+'</div></div>':
  '<div class="two">'+btn('Exportar','export',{i:'download-simple',is:19})+'<label class="btn" tabindex="0">'+I('upload-simple',19)+'<span>Importar</span><input id="imp-file" type="file" accept="application/json,.json" hidden></label></div>'));
}
function exportData(){
  try{var dat=JSON.parse(localStorage.getItem(LS)||'{}');delete dat.gps;delete dat.ref;/* a localização fica só no aparelho, nunca no backup */var blob=new Blob([JSON.stringify({app:'meu-treino',v:2,at:new Date().toISOString(),data:dat,corpo:window.MTCorpo?MTCorpo.exportar(lsAll().syncedUid):{}},null,1)],{type:'application/json'});
    var u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download='meu-treino-backup-'+todayKey()+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
  catch(e){UI.err='Não consegui gerar o arquivo de backup.';render()}
}
function importData(file){
  if(file.size>5e6){UI.err='Arquivo grande demais para ser um backup do app.';render();return}
  file.text().then(function(t){var j=JSON.parse(t),d=j&&j.app==='meu-treino'&&j.data?j.data:j;
    if(!d||typeof d!=='object'||!d.meta||!Array.isArray(d.meta.profiles))throw new Error('fmt');
    UI.imp=JSON.stringify(d);UI.impc=j&&j.app==='meu-treino'?j.corpo||null:null;UI.err='';render()}).catch(function(){UI.err='Esse arquivo não é um backup do Meu Treino.';render()});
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
function bodySVG(side,heat,label,tap){
  var h='',B=(S.profile&&S.profile.sexo==='F')?BODY_F:BODY;B[side].forEach(function(p){
    var g=p[0],at='class="'+(g==='h'?'hd':g?heatCls(heat[g]):'h0')+'"'+(tap&&g&&g!=='h'?' data-a="libg" data-v="'+g+'"':''),d=p[1],a=d.slice(1).split(','),one;
    if(d[0]==='E')one='<ellipse cx="'+a[0]+'" cy="'+a[1]+'" rx="'+a[2]+'" ry="'+a[3]+'" '+at+'/>';
    else if(d[0]==='R')one='<rect x="'+a[0]+'" y="'+a[1]+'" width="'+a[2]+'" height="'+a[3]+'" rx="2.6" '+at+'/>';
    else one='<path d="'+d+'" '+at+'/>';
    h+=one;if(p[2])h+='<g transform="matrix(-1 0 0 1 120 0)">'+one+'</g>';
  });
  return '<svg viewBox="16 2 88 222" class="corpo'+(tap?' tap':'')+'"'+(label?' role="img" aria-label="'+esc(label)+'"':' aria-hidden="true"')+'>'+h+'</svg>';
}
function nomesG(a){a=a.map(function(g,i){return i?GL[g].toLowerCase():GL[g]});return a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a[0]||''}
function kpi(l,v,u,s){return '<div class="gl"><p class="mut sm">'+l+'</p><p class="v">'+v+(u&&v!=='–'?'<em>'+u+'</em>':'')+'</p>'+(s?'<p class="xs" style="margin-top:3px">'+s+'</p>':'')+'</div>'}
function imcInfo(p){
  if(!p||!p.peso||!p.alt)return null;
  var v=p.peso/Math.pow(p.alt/100,2),c='';
  if(p.idade>=18)c=v<18.5?'abaixo do peso':v<25?'faixa normal':v<30?'sobrepeso':'obesidade';
  return {v:v.toFixed(1),c:c};
}
var DIAS=['S','T','Q','Q','S','S','D'];
function viewHome(){
  var p=S.profile||{},pl=S.plan,hr=new Date().getHours(),gr=hr<5?'Boa noite':hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
  var ni=nextDayIdx(),nd=ni>=0?pl.days[ni]:null,meta=p.dias||3,st=stats(),dt=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  var h='<div class="hdr"><div class="grow"><p style="margin:0;font-weight:500">'+esc(dt.charAt(0).toUpperCase()+dt.slice(1).replace('-feira',''))+'</p><h2 style="margin-top:2px;font-size:24px">'+gr+(p.nome?', '+esc(p.nome):'')+'</h2></div>'+avatar()+'</div>'+avisoRede()+errP()+resumeCard();
  if(nd){
    var r0=nd.items.length?rx(nd.items[0]):null,ns=nd.items.reduce(function(a,b){return a+b.sets},0);
    h+='<section class="gw hoje1"><div class="bt"><b class="rt sm">'+(S.sessions.length?'Próximo treino':'Seu primeiro treino')+'</b><span class="chp">≈ '+estMin(nd)+' min</span></div>'+(r0&&r0.a?'<div class="fg">'+fig(r0.a,r0.g,320,178)+'</div>':'<div style="height:14px"></div>')+
    '<div style="padding:10px 2px 0"><h2>'+esc(nd.title||'Treino '+nd.name)+'</h2><p class="mut" style="margin-top:7px;font-weight:500">Treino '+esc(nd.name)+', '+nd.items.length+(nd.items.length===1?' exercício, ':' exercícios, ')+ns+' séries</p>'+
    '<div class="row wrap" style="gap:8px;margin-top:16px">'+btn('Começar agora','startday',{v:ni,c:'pri lg',i:'play.f',x:'style="flex:1 1 140px;width:auto"'})+
    pl.days.map(function(d,i){return i===ni?'':'<button class="cir dia" data-a="startday" data-v="'+i+'" aria-label="Começar o treino '+esc(d.name)+'">'+esc(String(d.name).slice(0,2))+'</button>'}).join('')+'</div></div></section>';
  }else h+=crd('<h3>Você ainda não tem um plano de treino</h3><p class="mut sm" style="margin:6px 0 14px">Responda algumas perguntas e o app monta um, ou peça à sua IA.</p><div class="two">'+btn('Montar treino','tab',{v:'treino',c:'pri'})+btn(askAI(),'tab',{v:'claude'})+'</div>','gw','margin-top:16px');
  h+=todayCard();
  h+=crd('<div class="bt" style="margin-bottom:13px"><h3>Esta semana</h3><span class="mut sm">'+st.wk+' de '+meta+' treinos</span></div>'+weekRow());
  var ft=pl?faltaSem():[],hh={};if(pl){var ms=mapaSemana();hh=heatOf(ms.vol)}
  return h+lst([pl?rw('<span class="row" style="gap:4px;flex:none"><span style="width:27px">'+bodySVG('f',hh,'')+'</span><span style="width:27px">'+bodySVG('b',hh,'')+'</span></span>',ft.length?'Ainda falta nesta semana':'Todos os músculos do plano feitos',ft.length?nomesG(ft):'Veja o mapa da semana',{a:'ptab',v:'musculos'}):'',
    rw(pc('map-pin.f'),'Academias perto de você',gymResumo(),{a:'tab',v:'gyms'})]);
}
function dist(a,b){var R=6371,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lng-a.lng)*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x))}
function fmtKm(d){return d<1?Math.round(d*1000/10)*10+' m':(Math.round(d*10)/10).toLocaleString('pt-BR')+' km'}
var WST={sim:['Aceita Wellhub','gt'],nao:['Não aceita Wellhub','rt'],q:['Wellhub: confirmar no app','mut']};
var REFS=[['Centro (Florianópolis)',-27.5954,-48.5480],['Trindade',-27.5950,-48.5210],['Itacorubi',-27.5850,-48.5050],['Córrego Grande',-27.5980,-48.4990],['Lagoa da Conceição',-27.6050,-48.4650],['Campeche',-27.6700,-48.4830],['Estreito',-27.5870,-48.5800],['Capoeiras',-27.5960,-48.5900],['Ingleses',-27.4400,-48.4040],['Canasvieiras',-27.4300,-48.4640],['São José – Kobrasol',-27.5990,-48.6150],['São José – Campinas',-27.5960,-48.6100],['São José – Barreiros',-27.5840,-48.6050],['Palhoça – Centro',-27.6534,-48.6735],['Palhoça – Pagani',-27.6410,-48.6800],['Palhoça – Pedra Branca',-27.6240,-48.6770],['São José – Forquilhas',-27.5830,-48.6700]];
var DEFREF=16;
function curRef(){var i=DEFREF;try{var v=lsAll().ref;if(v!=null&&v!=='gps')i=+v}catch(e){}return REFS[i]?i:DEFREF}
function gpsHome(){var o=lsAll();return o.ref==='gps'&&o.gps&&isFinite(+o.gps.lat)&&isFinite(+o.gps.lng)?o.gps:null}
function useGps(){var m=$('#gpsmsg');if(!navigator.geolocation){if(m)m.textContent='Este aparelho não informa a localização. Escolha o bairro na lista.';return}
  if(m)m.textContent='Pegando sua localização…';
  navigator.geolocation.getCurrentPosition(function(pos){lsPut('gps',{lat:+pos.coords.latitude.toFixed(4),lng:+pos.coords.longitude.toFixed(4),t:Date.now()});lsPut('ref','gps');UI.gym=0;UI.gymAll=false;UI.gymN=0;render()},
  function(){var mm=$('#gpsmsg');if(mm)mm.textContent='Não consegui a localização (permissão negada ou sem sinal). Escolha o bairro na lista.'},{enableHighAccuracy:false,timeout:15000,maximumAge:600000})}
/* ---------- Academias da região: lista e contatos que vêm prontos com o app ----------
   data/academias.json (Overture Maps) abre sem internet e não depende de localização.
   Fica separado do OpenStreetMap: os dois só se encontram aqui, na tela do aparelho. */
var ACAD=null,WHP='https://wellhub.com/pt-br/search/partners/';
function acadTel(t){t=String(t||'');return /^\d{10,11}$/.test(t)?t:''}
function acadLe(d){
  var ok=function(v,re){return typeof v==='string'&&re.test(v)?v:undefined};
  var ct=function(a){var o={};
    if(acadTel(a.tel)){o.tel=acadTel(a.tel);if(a.telc)o.telc=1}
    o.ig=ok(a.ig,/^[A-Za-z0-9._]{2,30}$/);o.fb=ok(a.fb,/^[A-Za-z0-9.]{3,60}$/);o.web=ok(a.web,/^https:\/\/[^\s"'<>]+$/);
    if(typeof a.antes==='string')o.antes=a.antes;if(typeof a.n==='string')o.n=a.n;return o};
  var its=(Array.isArray(d.itens)?d.itens:[]).filter(function(a){return a&&typeof a.n==='string'&&isFinite(+a.lat)&&isFinite(+a.lng)}).map(function(a){
    var o=ct(a);o.lat=+a.lat;o.lng=+a.lng;o.addr=String(a.addr||'');o.base=1;o.wellhub='?';if(a.agua)o.agua=1;
    if(ok(a.wh,/^[\w-]+$/)){o.wellhub='sim';o.wh=WHP+a.wh;if(a.whn)o.note='Página de parceira no Wellhub; confirme no app'}
    return o});
  var c={};for(var k in d.contatos||{})c[k]=ct(d.contatos[k]);
  return {itens:its,contatos:c};
}
if(window.fetch)fetch('data/academias.json').then(function(r){return r.ok?r.json():null}).then(function(d){if(d){ACAD=acadLe(d);if(livre())render()}}).catch(function(){});
/* a mesma academia em duas fontes: nome parecido e perto; bairro ou palavra comum só vale quase na mesma porta */
var GCOM=' academia academy fitness fit gym studio estudio ct centro center treinamento training crossfit cross box club clube de do da dos das e the cf 24h 24 horas musculacao funcional esporte sports saude espaco sc unidade ',
  GBAI=' florianopolis floripa sao jose palhoca biguacu ilha norte sul continente trindade ingleses campeche campinas kobrasol barreiros forquilhas forquilhinhas serraria areias estreito coqueiros capoeiras itacorubi corrego grande lagoa conceicao jurere canasvieiras pagani pedra branca aririu bela vista jardim atlantico ponte imaruim passa vinte beira mar ';
function gymTok(x){if(x._t)return x._t;var f=[],b=[];exNorm(x.n+(x.antes?' '+x.antes:'')).replace(/[^a-z0-9]+/g,' ').trim().split(' ').forEach(function(w){if(!w||GCOM.indexOf(' '+w+' ')>-1)return;(GBAI.indexOf(' '+w+' ')>-1?b:f).push(w)});return x._t={f:f,b:b}}
function gymIgual(a,b,d){
  if(d>0.25)return false;var A=gymTok(a),B=gymTok(b),com=function(p,q){return p.some(function(w){return q.indexOf(w)>-1})};
  if(com(A.f,B.f))return true;
  return d<0.06&&(!A.f.length||!B.f.length)&&(com(A.b,B.b)||(!A.f.length&&!B.f.length));
}
/* ---------- Academias: mapa real (OpenStreetMap) ---------- */
var OSMK='meutreino.osm2',OSM_TTL=3*864e5;
function osmCell(h){return (Math.round(h.lat*100)/100).toFixed(2)+','+(Math.round(h.lng*100)/100).toFixed(2)}
function osmSaved(){try{return JSON.parse(localStorage.getItem(OSMK))||null}catch(e){return null}}
function softRender(){if(!UI.session&&!UI.modal&&!UI.rest&&(UI.tab==='gyms'||UI.tab==='inicio')&&S.profile)render()}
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
  var tel=osmLimpa(t.phone||t['contact:phone']||t['contact:mobile'],60).split(/[;,\/]/)[0].replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'').replace(/^0(?=\d{10,11}$)/,'');if(acadTel(tel))a.tel=tel;
  var ig=/^(?:https?:\/\/(?:www\.)?instagram\.com\/|@)?([A-Za-z0-9._]{2,30})\/?(?:\?.*)?$/.exec(osmLimpa(t['contact:instagram'],120));if(ig)a.ig=ig[1];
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
var GMEM={k:null};
function gymRows(){
  var home=gymHome(),osm=UI.osm&&UI.osm.cell===osmCell(home)?UI.osm.items:[],mk=home.lat+','+home.lng+'|'+Math.floor(Date.now()/6e4);
  if(GMEM.k===mk&&GMEM.g===S.gyms&&GMEM.a===ACAD&&GMEM.o===osm)return GMEM.v;
  var cur=(S.gyms&&Array.isArray(S.gyms.items)?S.gyms.items:[]).filter(function(x){return x&&x.n&&isFinite(+x.lat)&&isFinite(+x.lng)}).map(function(x){var y={};for(var k in x)y[k]=x[k];y.lat=+x.lat;y.lng=+x.lng;
    var c=ACAD&&ACAD.contatos[x.n];if(c)for(var q in c)if(c[q]!=null&&(q==='n'||!y[q]))y[q]=c[q];return y});
  if(ACAD)ACAD.itens.forEach(function(a){var y={};for(var k in a)if(k!=='_t')y[k]=a[k];cur.push(y)});
  var all=cur.slice();
  osm.forEach(function(o){var o2={n:String(o.n),lat:+o.lat,lng:+o.lng,addr:o.addr,oh:o.oh,web:o.web,tel:acadTel(o.tel)||undefined,ig:/^[A-Za-z0-9._]{2,30}$/.test(o.ig||'')?o.ig:undefined,osm:1};
    if(GIMG.test(o.img||'')&&GFOTO.test(o.foto||'')){o2.img=o.img;o2.foto=o.foto;if(o.logo)o2.logo=1}
    var twin=null,td=9;cur.forEach(function(c){if(Math.abs(c.lat-o2.lat)>0.003||Math.abs(c.lng-o2.lng)>0.003)return;var d=dist(c,o2);if(d<td&&gymIgual(c,o2,d)){twin=c;td=d}});
    if(twin){['oh','web','tel','ig'].forEach(function(k){if(!twin[k]&&o2[k])twin[k]=o2[k]});if(!twin.img&&o2.img){twin.img=o2.img;twin.foto=o2.foto;twin.logo=o2.logo}return}
    all.push(o2)});
  var rows=all.map(function(x){return {x:x,d:dist(home,x)}}).sort(function(a,b){return a.d-b.d});
  rows.forEach(function(r,i){r.n=i+1;r.st=r.x.wellhub==='sim'?'sim':(r.x.wellhub==='nao'?'nao':'q');r.oh=ohParse(r.x.oh);r.now=ohNow(r.oh)});
  GMEM={k:mk,g:S.gyms,a:ACAD,o:osm,v:{rows:rows,home:home,perto:rows.filter(function(r){return r.d<=15}).length,total:all.length}};
  return GMEM.v;
}
/* quantas aparecem: 5, depois de 30 em 30; o mapa mostra pelo menos as 30 mais perto */
var GPASSO=30;
function gymLim(){return UI.gymAll?Math.max(GPASSO,UI.gymN||GPASSO):GVIS}
function gymTelTxt(t){return '('+t.slice(0,2)+') '+t.slice(2,-4)+'-'+t.slice(-4)}
function gymLink(ic,l,h,lab,tel){return '<a class="btn s gct" href="'+esc(h)+'"'+(tel?'':' target="_blank" rel="noopener noreferrer nofollow"')+' aria-label="'+esc(lab)+'">'+I(ic,20)+'<span>'+l+'</span></a>'}
function gymContato(x){
  var b=[],nm=x.n;
  if(acadTel(x.tel))b.push(gymLink('phone.f','Ligar','tel:+55'+x.tel,(x.telc?'Ligar para a central da rede ':'Ligar para ')+nm+', '+gymTelTxt(x.tel),1));
  if(x.ig)b.push(gymLink('instagram-logo.f','Instagram','https://www.instagram.com/'+x.ig+'/','Instagram de '+nm));
  if(x.fb)b.push(gymLink('facebook-logo.f','Facebook','https://www.facebook.com/'+x.fb,'Facebook de '+nm));
  if(x.web&&/^https:\/\/[^\s"'<>]+$/.test(x.web))b.push(gymLink('globe.f','Site',x.web,'Site de '+nm));
  return b.map(function(z,i){return i%2?'':'<div class="two" style="margin-top:'+(i?8:14)+'px">'+z+(b[i+1]||'')+'</div>'}).join('')+(acadTel(x.tel)?'<p class="mut xs" style="margin-top:7px">'+(x.telc?'Central da rede: ':'Telefone: ')+gymTelTxt(x.tel)+'</p>':b.length?'':'<p class="mut xs" style="margin-top:12px">Sem telefone nem rede social cadastrados. Veja no Google Maps.</p>');
}
/* a lista é refeita sozinha durante a busca, para o teclado não fechar */
function gymLista(){
  var gr=gymRows(),rows=gr.rows,q=exNorm(UI.gymQ||'').trim(),si=Math.min(UI.gym||0,rows.length-1),vis,resto=0,pe='';
  var row=function(r){var i=r.n-1;return rw(gymPic(r.x,'sm',r.n),esc(r.x.n),fmtKm(r.d)+(r.now?(r.now.open?', <span class="gt">aberta</span>':', fechada'):', horário não informado')+(q&&r.x.addr?'<br>'+esc(r.x.addr):'')+(r.st!=='q'?'<br>'+WST[r.st][0]:''),{a:'gym',v:i,c:i===si?'sel':'',x:i===si?'aria-current="true"':''})};
  if(q){
    var ws=q.split(/\s+/),ach=rows.filter(function(r){var t=exNorm(r.x.n+' '+(r.x.antes||'')+' '+(r.x.addr||''));return ws.every(function(w){return t.indexOf(w)>-1})});
    if(!ach.length)return '<p class="nota">Nenhuma academia com esse nome, rua ou cidade.</p>';
    vis=ach.slice(0,GPASSO);
    return lst(vis.map(row))+(ach.length>vis.length?'<p class="nota">'+ach.length+' encontradas. Mostrando as '+vis.length+' mais perto.</p>':'');
  }
  var lim=Math.min(gymLim(),gr.perto||rows.length);vis=rows.filter(function(r,i){return i<lim||i===si});resto=Math.max(0,(gr.perto||0)-lim);
  if(resto>0)pe+=btn(UI.gymAll?'Ver mais '+Math.min(GPASSO,resto):'Ver mais academias','gymall');
  if(UI.gymAll&&rows.length>GVIS)pe+=btn('Mostrar menos','gymmenos');
  return lst(vis.map(row))+(pe?'<div class="two" style="margin-top:12px">'+pe+'</div>':'');
}
function viewGyms(){
  var home=gymHome();loadOsm(home);
  var gr=gymRows(),rows=gr.rows,ri=curRef(),os=UI.osm||{},gps=gpsHome();
  var h=topBar('Hoje')+'<div class="pgh"><h1>Academias perto</h1></div><div class="row" style="margin-top:14px;gap:8px"><label class="in grow" style="border-radius:26px">'+sel('gym-ref',[['gps','Minha localização']].concat(REFS.map(function(r,i){return [i,r[0]]})),gps?'gps':ri,'Estou em')+I('caret-down',16)+'</label>'+cir('crosshair','gps',gps?'Atualizar minha localização':'Usar minha localização',{c:'rb',is:24,x:'style="width:52px;height:52px"'})+'</div>'+
    '<p class="mut xs" id="gpsmsg" style="margin:9px 6px 0">'+(gps?'Usando a localização do celular. Ela fica só neste aparelho e não é gravada em lugar nenhum.':'A mira usa a localização do celular. Ela fica só neste aparelho e não é gravada em lugar nenhum.')+'</p>'+
    '<div id="gymmap-slot" class="gmapslot" role="region" aria-label="Mapa das academias"></div>'+
    '<div class="mut xs row wrap" style="gap:4px 12px;margin:10px 4px 0"><span><i class="pto" style="background:#2fc977"></i>aceita Wellhub</span><span><i class="pto" style="background:#d8cdcf"></i>a confirmar</span><span><i class="pto" style="background:#e63a2e"></i>não aceita</span><span><i class="pto" style="background:#3f97f5"></i>você</span></div>';
  var info=os.st==='loading'?'Procurando academias no mapa…':os.st==='err'?'Não consegui buscar as academias do mapa agora. Mostrando as salvas no app.':os.st==='off'?'Entre no app para buscar as academias do mapa.':'';
  if(info)h+='<p class="nota">'+info+'</p>';
  if(!rows.length)return h+crd('<h3>Nenhuma academia encontrada por perto</h3><p class="mut sm" style="margin-top:6px">Escolha outro bairro ou use a mira. '+(S.sample?'Se preferir, peça ao Claude':'Se preferir, peça à sua IA')+': "busque academias perto de [seu bairro] e diga quais aceitam Wellhub".</p>');
  var si=Math.min(UI.gym||0,rows.length-1),G_=rows[si],x=G_.x,q=encodeURIComponent(x.n+(x.addr?' '+x.addr:'')),whp=x.wh&&/^https:\/\/wellhub\.com\//.test(x.wh),wh=whp?x.wh:'https://wellhub.com/pt-br/search/';
  h+='<div id="gymcard">'+crd('<div class="row" style="align-items:flex-start;gap:14px">'+gymPic(x,'big')+'<div class="grow"><h2 style="font-size:21px">'+esc(x.n)+'</h2><p class="mut sm" style="margin-top:4px">'+(x.addr?esc(x.addr)+', a ':'A ')+fmtKm(G_.d)+' em linha reta'+(x.antes?'. Antes aparecia como '+esc(x.antes):'')+(x.note?'. '+esc(x.note):'')+'</p></div></div>'+
    '<p style="margin-top:13px">'+(G_.oh?'<b class="'+(G_.now.open?'gt':'')+'">'+esc(G_.now.t)+'</b> <span class="mut sm">'+esc(ohWeek(G_.oh))+'</span>':x.oh?'<span class="mut sm">Horário: '+esc(x.oh)+'</span>':'<span class="mut sm">Horário não informado no mapa. Confira no Google Maps'+(whp?' ou na página do Wellhub':'')+'.</span>')+'</p><p class="w6 '+WST[G_.st][1]+'" style="margin-top:4px">'+WST[G_.st][0]+'</p>'+
    (x.agua?'<p class="mut sm" style="margin-top:4px">Pelo nome, é de natação. Confirme se tem musculação.</p>':'')+
    '<p class="mut xs" style="margin-top:4px">'+(x.img&&GFOTO.test(x.foto||'')?'<a href="'+esc(x.foto)+'" target="_blank" rel="noopener nofollow">'+(x.logo?'Logotipo da rede':'Foto')+': Wikimedia Commons (autor e licença)</a>':'Sem foto livre desta academia no mapa.')+'</p>'+
    gymContato(x)+
    '<div class="two" style="margin-top:14px">'+lnk('Como chegar','https://www.google.com/maps/dir/?api=1&amp;destination='+x.lat+','+x.lng+'&amp;travelmode=driving',{c:'pri',rel:'noopener'})+lnk('Abrir Wellhub',esc(wh),{a:'copyname',v:si,rel:'noopener'})+'</div><div class="two" style="margin-top:9px">'+lnk('Ver no Maps','https://www.google.com/maps/search/?api=1&amp;query='+q,{rel:'noopener'})+'</div>'+
    '<p class="mut xs" id="cpmsg" style="margin-top:10px">'+(whp?'O Wellhub abre na página desta academia.':'O Wellhub não abre uma academia específica por link: o botão abre a busca e copia o nome para você colar.')+'</p>','gw')+'</div>';
  h+='<label class="in" style="margin-top:14px;border-radius:26px">'+I('magnifying-glass',18)+'<input id="gym-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Nome, rua ou cidade" aria-label="Buscar academia" value="'+esc(UI.gymQ||'')+'"></label>';
  h+='<div id="gymlist" style="margin-top:12px">'+gymLista()+'</div>';
  return h+'<p class="nota">'+(ACAD?(ACAD.itens.length+(S.gyms&&S.gyms.items?S.gyms.items.length:0))+' academias da Grande Florianópolis e seus contatos vêm guardados no app e abrem sem internet. Fonte: Overture Maps, dados de 16/12/2026 (<a href="data/academias-licenca.txt" target="_blank" rel="noopener">licença</a>). Telefone e endereço podem ter mudado.<br>':'')+'Mapa e horários: OpenStreetMap, mapa aberto feito por voluntários. A busca no mapa manda só a região arredondada (cerca de 1 km), e nada fica gravado. Pode faltar academia ou horário; o Google Maps tem mais detalhes. "Aceita Wellhub" só aparece quando há confirmação.</p>';
}
/* o mapa (Leaflet) vive fora da tela redesenhada e é encaixado no lugar a cada render */
var GMAP={el:null,map:null,lay:null,key:'',home:''};
function mountMap(){
  var slot=document.getElementById('gymmap-slot');if(!slot)return;
  if(!window.L){slot.innerHTML='<p class="xs mut" style="padding:12px">O mapa não carregou. A lista abaixo continua valendo.</p>';return}
  var gr=gymRows(),home=gr.home,si=Math.min(UI.gym||0,Math.max(0,gr.rows.length-1)),lim=Math.min(Math.max(GPASSO,gymLim()),gr.perto),rows=gr.rows.filter(function(r,i){return i<lim||i===si}),esc_=gr.rows[si];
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
    rows.forEach(function(r){
      var i=r.n-1,ic=L.divIcon({className:'',html:'<span class="gpin '+r.st+(i===si?' on':'')+'">'+r.n+'</span>',iconSize:[30,30],iconAnchor:[15,15]});
      L.marker([r.x.lat,r.x.lng],{icon:ic,title:r.x.n,keyboard:true,zIndexOffset:i===si?1000:0}).addTo(GMAP.lay).on('click',function(){UI.gym=i;render()});
    });
    if(hk!==GMAP.home||!GMAP.key){
      var pts=[[home.lat,home.lng]].concat(rows.slice(0,8).map(function(r){return [r.x.lat,r.x.lng]}));
      GMAP.map.fitBounds(L.latLngBounds(pts),{padding:[28,28],maxZoom:15});GMAP.home=hk;
    }else if(esc_&&GMAP.key.split('|')[1]!==String(si))GMAP.map.panTo([esc_.x.lat,esc_.x.lng]);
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
function wTxt(r,it){if(tk(it))return '';var w=nextW(r);return w==null?'peso do corpo':num1(w)+'\u00a0kg'+(r.h?' cada':'')}
function viewPlan(){
  var pl=S.plan,d=planDay(),di=pl.days.indexOf(d),n=d.items.length,ns=d.items.reduce(function(a,b){return a+b.sets},0),con=aiNames();
  return hdr('Treino',planSub(pl))+
  '<div class="days" role="tablist" aria-label="Dias do treino">'+pl.days.map(function(x,i){return '<button role="tab" aria-selected="'+(i===di)+'" class="'+(i===di?'on':'')+'" data-a="day" data-v="'+i+'"><b>'+esc(String(x.name).slice(0,3))+'</b>'+esc(x.title||'Treino')+'</button>'}).join('')+'</div>'+
  '<div class="bt" style="padding:16px 6px 0"><span class="mut sm">'+n+(n===1?' exercício, ':' exercícios, ')+ns+' séries</span>'+(n>1?'<button class="lk" data-a="ordem" aria-pressed="'+!!UI.ord+'">'+(UI.ord?'Pronto':'Mudar ordem')+'</button>':'')+'</div>'+
  '<div class="gl crd lst" id="plista" style="margin-top:10px">'+d.items.map(function(it,i){
    var r=rx(it),w=wTxt(r,it);
    return '<div class="rw" data-i="'+i+'"><button class="rwb" data-a="open" data-v="'+i+'">'+th(r)+'<span class="grow"><span class="t">'+esc(r.n)+'</span><span class="s">'+it.sets+' × '+esc(it.reps)+(w?', '+esc(w):'')+', '+it.rest+'\u00a0s</span></span></button>'+
      (UI.ord?'<span class="row" style="gap:4px">'+cir('arrow-up','mover','Subir '+r.n,{v:i,x:'data-d="-1"',off:i===0})+cir('arrow-down','mover','Descer '+r.n,{v:i,x:'data-d="1"',off:i===n-1})+'</span>'
        :n>1?'<span class="hdl" data-h="'+i+'" title="Segure e arraste para mudar a ordem">'+I('dots-six-vertical',22)+'</span>':'')+'</div>';
  }).join('')+'</div>'+
  '<div style="margin-top:14px">'+btn('Começar treino guiado','start',{c:'pri lg',i:'play.f'})+'</div>'+
  '<div class="two" style="margin-top:10px">'+btn('Exercício','addmodal',{i:'plus',x:'aria-label="Adicionar exercício"'})+btn('Anteriores','histopen',{v:'tr',i:'clock-counter-clockwise',x:'aria-label="Treinos anteriores"'})+'</div>'+
  fitCard('tr')+
  lst([S.sample?rw(pc('chat-circle-dots.f'),askAI(),'',{a:'tab',v:'claude'}):rw(pc('plugs-connected.f'),'Ajustar com a sua IA',con.length?'<span class="gt">Conectado: '+esc(joinE(con))+'</span>':'Troque exercícios conversando',{a:'aiadj'}),
    rw(pc('books.f'),'Todos os exercícios',EX.length+' movimentos, por músculo',{a:'tab',v:'lib'})])+errP();
}
function viewEmpty(){
  var ok=qzDone('tr');
  return hdr('Treino')+'<div class="stg">'+fig(EXBY['remada-curvada'].a,'costas',300,232,{l:1})+'</div><h2 style="margin:22px 4px 0;font-size:26px">Sem treino ainda</h2><p class="mut" style="margin:7px 4px 0">Seu perfil está salvo. Responda '+qzSteps('tr').length+' perguntas rápidas e o app monta um treino com o seu foco, sem os exercícios que doem.</p>'+
  '<div style="margin-top:20px">'+btn(ok?'Mudar respostas e montar':'Responder agora, 1 min','qzopen',{v:'tr',c:'pri lg'})+'</div><div class="stack" style="margin-top:10px">'+btn('Gerar plano pelo perfil','regen')+btn(askAI(),'tab',{v:'claude'})+'</div>'+
  (hGet('tr').length||S.cloud?'<div style="margin-top:6px">'+btn('Treinos anteriores','histopen',{v:'tr',c:'ghost'})+'</div>':'')+errP();
}
function fmtD(t){try{return new Date(t).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}catch(e){return ''}}
function viewHist(){
  var t=UI.pt||'geral';
  return hdr('Progresso')+'<div style="margin-top:14px">'+seg([['geral','Geral'],['musculos','Músculos'],['cargas','Cargas'],['corpo','Corpo']],t,'ptab','Partes do progresso')+'</div>'+errP()+
    (t==='musculos'?mapaView():t==='cargas'?cargasView():t==='corpo'?corpoView():geralView());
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
  var g='ct'+(GID++),u=function(k){return 'url(#'+g+k+')'},eyes,wh='#c8c2c2',st='fill="'+u('f')+'" stroke="'+u('s')+'" stroke-width="2.2" stroke-linejoin="round"';
  if(mood==='happy')eyes='<path d="M36 58q10-12 20 0M64 58q10-12 20 0" fill="none" stroke="#4be08b" stroke-width="4.6" stroke-linecap="round"/>';
  else if(mood==='sleepy')eyes='<path d="M36 58h20M64 58h20" stroke="#4be08b" stroke-width="4.6" stroke-linecap="round"/>';
  else eyes='<g class="blink"><ellipse cx="46" cy="57" rx="10.8" ry="11.8" fill="'+u('e')+'"/><ellipse cx="74" cy="57" rx="10.8" ry="11.8" fill="'+u('e')+'"/><ellipse cx="46" cy="57" rx="3" ry="8.8" fill="#040605"/><ellipse cx="74" cy="57" rx="3" ry="8.8" fill="#040605"/><circle cx="49.8" cy="51.6" r="2.7" fill="#fff"/><circle cx="77.8" cy="51.6" r="2.7" fill="#fff"/></g>';
  var mouth=mood==='happy'?'<path d="M50 75q10 10 20 0" fill="none" stroke="'+wh+'" stroke-width="2.6" stroke-linecap="round"/>':'<path d="M60 72q-5 6-10 3M60 72q5 6 10 3" fill="none" stroke="'+wh+'" stroke-width="2.4" stroke-linecap="round"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" class="cat" viewBox="0 0 120 112" width="'+size+'" height="'+Math.round(size*112/120)+'" role="img" aria-label="Gatinho preto de olhos verdes"><defs>'+
    '<linearGradient id="'+g+'f" gradientUnits="userSpaceOnUse" x1="36" y1="10" x2="84" y2="98"><stop offset="0" stop-color="#3a363c"/><stop offset=".45" stop-color="#17151a"/><stop offset="1" stop-color="#08070a"/></linearGradient>'+
    '<linearGradient id="'+g+'s" gradientUnits="userSpaceOnUse" x1="24" y1="6" x2="90" y2="96"><stop offset="0" stop-color="#8d858c"/><stop offset=".5" stop-color="#4a444a"/><stop offset="1" stop-color="#2a2629"/></linearGradient>'+
    '<linearGradient id="'+g+'e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8dffbf"/><stop offset="1" stop-color="#1fb765"/></linearGradient>'+
    '<linearGradient id="'+g+'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a5c"/><stop offset="1" stop-color="#b3152b"/></linearGradient></defs>'+
    '<polygon points="24,44 28,6 54,26" '+st+'/><polygon points="96,44 92,6 66,26" '+st+'/><polygon points="32,34 34,16 46,27" fill="#6b2f35"/><polygon points="88,34 86,16 74,27" fill="#6b2f35"/><ellipse cx="60" cy="60" rx="40" ry="34" '+st+'/>'+eyes+'<path d="M55 67h10l-5 5z" fill="#e88fa0"/>'+mouth+
    '<path d="M32 69l-20-4M32 75l-20 3M88 69l20-4M88 75l20 3" stroke="'+wh+'" stroke-width="1.6" stroke-linecap="round"/><g fill="'+u('b')+'"><path d="M58 98L41 90q-3-1-3 2v13q0 3 3 2L58 100Z"/><path d="M62 98L79 90q3-1 3 2v13q0 3-3 2L62 100Z"/><rect x="54.5" y="93.5" width="11" height="11" rx="4.5"/></g></svg>';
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
function catCard(){var m=catMood();return '<div class="gs row" style="margin-top:18px;border-radius:24px;padding:8px 16px 8px 8px;gap:12px">'+catSVG(m.mood,72)+'<p class="grow w6" style="font-size:14.5px">'+esc(m.msg)+'</p></div>'}
/* quantidade de água por toque, escolhida no perfil (padrão 250 ml) */
function copoMl(){var c=S.profile&&S.profile.copo;if(c==null||c==='')return 250;c=Math.round(+c);return c>=0&&c<=2000?c:250}
function waterBtns(){var c=copoMl(),o=c>0?[c]:[];(c>0?[c*2,500,1000]:[250,500,1000]).forEach(function(v){if(v<=2000&&o.indexOf(v)<0&&o.length<3)o.push(v)});return o.sort(function(a,b){return a-b})}
function waterCard(key){
  var G=goals(),d=nutDay(key),f=G.water>0?Math.min(1,d.w/G.water):0,pct=G.water>0?Math.round(d.w/G.water*100):0;
  return crd('<div class="bt"><h3>Água</h3><span class="mut sm">meta '+fmt(G.water)+' ml</span></div><div class="agua'+(f<.4?' seca':'')+'">'+(d.w>0?'<i style="width:calc((100% - 8px)*'+f.toFixed(3)+')"></i>':'')+
  (f>=.4?'<p class="cheio"><span class="n" style="font-size:27px">'+fmt(d.w)+'</span> <b>ml</b></p>'+(f<.82?'<p class="r mut sm w6">'+pct+'%</p>':'<p class="r cheio sm w6">'+pct+'%</p>'):'<p class="r"><span class="n" style="font-size:27px">'+fmt(d.w)+'</span> <b>ml</b> <span class="mut sm w6">'+pct+'%</span></p>')+'</div>'+
  '<div class="row" style="gap:6px;margin-top:12px">'+waterBtns().map(function(v){return btn('+'+v,'water',{v:v,c:'s',x:'style="padding:5px 4px" aria-label="Somar '+v+' ml"'})}).join('')+(d.wl&&d.wl.length?btn('Desfazer','wundo',{c:'s',x:'style="padding:5px 6px;flex-grow:1.35"'}):'')+'</div>'+
  '<div class="row" style="gap:8px;margin-top:8px;align-items:flex-start"><div class="grow">'+fld('','<input id="w-ml" type="number" inputmode="numeric" min="1" max="2000" step="1" placeholder="Outro valor" aria-label="Outro valor de água em ml"'+(UI.werr?' aria-invalid="true"':'')+'>',{u:'ml',bad:UI.werr})+'</div>'+btn('Adicionar','wcustom',{c:'auto',x:'style="min-height:52px"'})+'</div>');
}
function viewDieta(){
  var key=dkey(UI.nd),d=nutDay(key),G=goals(),t=dayTot(d),on=nutDay(dkey(UI.nd-1));
  var h='<div class="hdr"><h1 class="grow">Dieta</h1>'+btn('Metas','goals',{c:'s auto'})+avatar()+'</div>'+
  '<div class="gd bt" style="min-height:52px;border-radius:27px;padding:0 4px;margin-top:14px;font-weight:600">'+cir('caret-left','ndprev','Dia anterior',{is:16})+'<span>'+esc(dayLabel(UI.nd))+'</span>'+cir('caret-right','ndnext','Próximo dia',{is:16,off:UI.nd>=0})+'</div>'+errP()+
  crd('<div class="row" style="gap:18px">'+anel(t.k/G.kcal,150,'red','<span class="mut xs">'+(UI.nd===0?'Você comeu':'Total do dia')+'</span><span class="n" style="font-size:31px;line-height:1.12;letter-spacing:-1.2px">'+fmt(t.k)+'</span><span class="mut xs">de '+fmt(G.kcal)+' kcal</span>',16).replace('class="rng" style="','class="rng" style="margin:0;')+'<div class="grow">'+[['Proteína',t.p,G.prot],['Carbo',t.c,G.carb],['Gordura',t.f,G.fat]].map(function(m,i){return '<div style="margin-top:'+(i?13:0)+'px"><div class="bt" style="margin-bottom:6px;gap:4px"><span class="mut sm">'+m[0]+'</span><span class="nw"><b class="n" style="font-size:16px">'+fmt(m[1])+'</b> <span class="mut xs">/ '+m[2]+' g</span></span></div>'+barra(m[2]>0?m[1]/m[2]:0)+'</div>'}).join('')+'</div></div>'+(UI.nd===0?catCard():''),'gw')+waterCard(key);
  MEALS.forEach(function(M){
    var its=[];(d.it||[]).forEach(function(x,i){if((x.m||'ceia')===M[0])its.push([x,i])});
    var sum=its.reduce(function(a,b){return a+(+b[0].k||0)},0),ant=(on.it||[]).filter(function(x){return (x.m||'ceia')===M[0]});
    h+=crd('<div class="bt" style="padding-bottom:3px"><h3>'+M[1]+'</h3><span class="mut sm">'+(its.length?fmt(sum)+' kcal':'vazio')+'</span></div>'+
    its.map(function(p){var x=p[0];return '<div class="fd"><div class="grow"><span class="t">'+esc(x.n)+'</span><span class="s">'+esc(x.q||'')+(x.q?', ':'')+'P '+fmt(x.p)+' C '+fmt(x.c)+' G '+fmt(x.f)+'</span></div><span class="k">'+fmt(x.k)+'</span><button class="x" data-a="fdel" data-v="'+p[1]+'" aria-label="Remover '+esc(x.n)+'">'+I('x',17)+'</button></div>'}).join('')+
    (its.length?'':dietHint(M[0]))+
    '<div class="row" style="gap:8px;margin-top:12px">'+btn('Adicionar','fadd',{v:M[0],c:'s',i:'plus',is:16})+(!its.length&&ant.length?btn(UI.nd===0?'Repetir ontem':'Repetir o dia anterior','repmeal',{v:M[0],c:'s',i:'arrow-counter-clockwise',is:16}):'')+'</div>','gl','border-radius:28px;padding:14px 18px 16px');
  });
  return h+dietCard()+fitCard('dt');
}
/* Algumas IAs mandam opções de uma mesma refeição como variantes de uma refeição só (Opção 1, Opção 2...). */
function dietOpts(){var dt=S.nut.diet;return !!dt&&dt.variants.length>1&&dt.variants.every(function(v){return v.meals.length===1})}
function dietMealsFor(mk){var dt=S.nut.diet;if(!dt)return [];var out=[];
  if(dietOpts())dt.variants.forEach(function(v,vi){var m=v.meals[0];if(mealKeys(m.name).indexOf(mk)>-1)out.push({m:m,vi:vi,mi:0,label:v.name})});
  else{var vi=Math.min(UI.dv||0,dt.variants.length-1);dt.variants[vi].meals.forEach(function(m,mi){if(mealKeys(m.name).indexOf(mk)>-1)out.push({m:m,vi:vi,mi:mi,label:m.name})})}
  return out}
function dietHint(mk){var gs=dietMealsFor(mk);if(!gs.length)return '';
  if(dietOpts())return '<p class="mut sm" style="margin-top:5px">Na sua dieta: '+gs.length+(gs.length>1?' opções (':' opção (')+gs.map(function(g){return esc(g.label)}).join(', ')+')</p>';
  var its=[];gs.forEach(function(g){g.m.items.forEach(function(x){its.push(esc(x.n))})});
  return '<p class="mut sm" style="margin-top:5px">Na sua dieta: '+its.join(', ')+'</p>'}
function dietCard(){
  var dt=S.nut.diet,ant=hGet('dt').length||S.cloud;
  if(!dt)return '<div class="sec"><h3>Sua dieta</h3></div>'+crd('<h3>Monte sua dieta</h3><p class="mut sm" style="margin:6px 0 14px">O app monta um cardápio com as metas do seu perfil e alimentos do dia a dia, com opção para dia de treino e de descanso. Funciona sem internet e sem IA. Se a sua IA estiver conectada, peça a dieta a ela.</p><div class="stack">'+btn('Montar minha dieta',qzDone('dt')?'gendiet':'qzopen',{v:'dt',c:'pri'})+(S.sample?btn('Pedir ao Claude','askdiet'):'')+(ant?btn('Dietas anteriores','histopen',{v:'dt',c:'ghost'}):'')+'</div>','gw','margin-top:10px');
  var vi=Math.min(UI.dv||0,dt.variants.length-1),V=dt.variants[vi];
  return '<div class="sec"><h3>Sua dieta</h3><button class="lk" data-a="histopen" data-v="dt">Dietas anteriores</button></div>'+crd('<div class="bt"><b>'+esc(dt.title)+'</b><span class="mut sm nw">'+fmt(varKcal(V))+' kcal</span></div><p class="mut sm" style="margin-top:2px">'+(dt.by==='claude'?(S.sample?'Montada pelo Claude':'Montada pela sua IA'):'Montada pelo app')+'</p><div style="margin:14px 0 0">'+varSeg(dt,vi)+'</div><div style="margin-top:12px">'+btn('Ver cardápio','dopen')+'</div>','gw','margin-top:10px');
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
  var G=goals(),d=nutDay(dkey(0)),t=dayTot(d),m=catMood(),c=copoMl();
  var bl=function(v){return '<span class="n" style="font-size:25px;line-height:1.1">'+fmt(v)+'</span>'};
  return crd('<div class="row" style="gap:13px">'+catSVG(m.mood,84)+'<div class="grow"><div class="bt"><h3>Hoje</h3><button class="lk" data-a="tab" data-v="dieta">Ver dieta</button></div><p class="mut sm" style="margin-top:3px">'+esc(m.msg)+'</p></div></div>'+
  '<div class="two" style="margin-top:16px"><div>'+anel(t.k/G.kcal,132,'red','<span class="mut xs">Calorias</span>'+bl(t.k)+'<span class="mut xs">de '+fmt(G.kcal)+' kcal</span>')+'<div style="margin-top:14px">'+btn('Refeição','fadd',{v:defMeal(),c:'s',i:'plus',is:16,x:'aria-label="Registrar refeição"'})+'</div></div>'+
  '<div>'+anel(d.w/G.water,132,'blu','<span class="mut xs">Água</span>'+bl(d.w)+'<span class="mut xs">de '+fmt(G.water)+' ml</span>')+'<div style="margin-top:14px">'+(c>0?btn(fmt(c)+' ml','water',{v:c,c:'s',i:'drop.f',is:17,x:'aria-label="Somar '+c+' ml de água"'}):btn('Água','tab',{v:'dieta',c:'s',i:'drop.f',is:17}))+'</div></div></div>');
}
function foodListHTML(q){
  q=String(q||'').toLowerCase().trim();var out=[];
  if(!q)return '<p class="nota" style="margin-top:8px">Digite para buscar entre '+FOODS.length+' alimentos.</p>';
  var nq=exNorm(q);
  FOODS.forEach(function(f,i){if(exNorm(f[0]).indexOf(nq)>-1)out.push(i)});
  if(!out.length)return '<p class="nota" style="margin-top:8px">Nenhum alimento com esse nome. Use o cadastro manual, logo abaixo.</p>';
  return (out.length>8?'<p class="nota" style="margin-top:8px">Mostrando 8 de '+out.length+'. Continue digitando para achar mais rápido.</p>':'')+ent(out.slice(0,8).map(function(i){var f=FOODS[i],sl=UI.fsel===i;
    return '<div class="fd'+(sl?' sb':'')+'"><button class="rwb" data-a="fsel" data-v="'+i+'" aria-expanded="'+sl+'"><span class="grow"><span class="t">'+esc(f[0])+'</span><span class="s">'+esc(f[1])+'</span></span><span class="k">'+f[2]+'</span></button></div>'+
    (sl?'<div class="row" style="gap:6px;padding-bottom:12px">'+[.5,1,1.5,2,3].map(function(x){return '<button class="gs grow ctr w6" style="border-radius:22px;min-height:44px;font-size:14px" data-a="fpick" data-v="'+i+'" data-x="'+x+'">'+String(x).replace('.',',')+'×</button>'}).join('')+'</div>':'')}).join(''),'gs','padding:3px 16px');
}
function estHTML(){
  var e=UI.est;if(!e)return '';
  if(e.busy)return '<div class="row"><p class="sm grow">Analisando…</p>'+btn('Parar','stopask',{c:'s auto'})+'</div>';
  if(!e.items.length)return '<p class="sm">Não encontrei alimentos. Tente descrever com mais detalhe.</p>';
  var s=e.items.reduce(function(a,b){return a+b.k},0);
  return '<div><b>Estimativa do Claude</b>'+e.items.map(function(x,i){return '<div class="fd"><div class="grow"><span class="t">'+esc(x.n)+'</span><span class="s">'+esc(x.q)+', P '+fmt(x.p)+' C '+fmt(x.c)+' G '+fmt(x.f)+'</span></div><span class="k">'+fmt(x.k)+'</span><button class="x" data-a="festx" data-v="'+i+'" aria-label="Descartar">'+I('x',17)+'</button></div>'}).join('')+
  (e.note?'<p class="xs mut">'+esc(e.note)+'</p>':'')+'<div style="margin-top:10px">'+btn('Adicionar tudo, '+fmt(s)+' kcal','festadd',{c:'pri'})+'</div></div>';
}
function dietSugHTML(mk){
  var gs=dietMealsFor(mk);if(!gs.length)return '';
  var opt=dietOpts(),day=nutDay(dkey(UI.tab==='dieta'?UI.nd:0)),done={};(day.it||[]).forEach(function(x){if((x.m||'ceia')===mk)done[x.n]=1});
  var left=0,h='<h3 style="margin-bottom:2px">Da sua dieta</h3>'+(opt?'<p class="xs mut">Escolha uma das opções.</p>':'');
  gs.forEach(function(g,gi){var gl=0;
    if(gs.length>1)h+='<p class="w6 rt sm" style="margin-top:'+(gi?14:8)+'px">'+esc(g.label)+'</p>';
    g.m.items.forEach(function(x,ii){var ok=done[x.n];if(!ok){left+=x.k;gl+=x.k}
      h+='<div class="fd"><div class="grow"><span class="t">'+esc(x.n)+'</span><span class="s">'+esc(x.q||'')+'</span></div><span class="k">'+fmt(x.k)+'</span>'+
      (ok?'<span class="sm nw gt w6">Adicionado</span>':cir('plus','dsadd','Adicionar '+x.n,{v:g.vi+':'+g.mi+':'+ii,is:17}))+'</div>'});
    if(opt&&gl)h+='<div style="margin-top:10px">'+btn('Adicionar esta opção, '+fmt(gl)+' kcal','dsgrp',{v:g.vi+':'+g.mi,c:'s'+(gi?'':' pri')})+'</div>'});
  if(!opt)h+=left?'<div style="margin-top:12px">'+btn('Adicionar tudo, '+fmt(left)+' kcal','dsall',{c:'pri'})+'</div>':'<p class="mut sm" style="margin-top:8px">Tudo da dieta já foi adicionado nesta refeição.</p>';
  return ent(h,'gw');
}
function foodModal(m){
  var h=sht('Adicionar',UI.tab==='dieta'&&UI.nd!==0?'Em '+esc(dayLabel(UI.nd)):'')+pick2(MEALS.map(function(M){return [M[0],{cafe:'Café',ceia:'Ceia'}[M[0]]||M[1]]}),function(k){return k===m.meal},'fmeal','Refeição')+dietSugHTML(m.meal)+
  '<h3 style="margin:22px 4px 10px">'+(dietMealsFor(m.meal).length?'Outro alimento':'Buscar alimento')+'</h3>'+buscaEx('food-q',UI.fq,'arroz, frango, banana…')+'<div id="food-list">'+foodListHTML(UI.fq)+'</div>';
  if(S.sample)h+='<h3 style="margin:22px 4px 10px">Foto ou descrição</h3><p class="sm mut" style="margin:0 4px 10px">O Claude estima calorias e macros. Confira os valores antes de adicionar.</p><div class="stack"><label class="btn">'+I('camera',19)+'<span>Foto do prato</span><input id="food-photo" type="file" accept="image/*" hidden></label><textarea id="food-txt" class="ta" aria-label="Descrição da refeição" placeholder="Ex.: 2 ovos mexidos, 1 pão francês com manteiga e café com leite">'+esc(UI.ftxt||'')+'</textarea>'+btn('Estimar pela descrição','festtext')+estHTML()+errP()+'</div>';
  return h+'<h3 style="margin:22px 4px 10px">Cadastro manual</h3>'+fld('Nome','<input id="fm-n" placeholder="Ex.: Bolo de cenoura" maxlength="60">')+'<div class="two" style="margin-top:10px">'+fld('Calorias','<input id="fm-k" inputmode="decimal">',{u:'kcal'})+fld('Proteína','<input id="fm-p" inputmode="decimal">',{u:'g'})+'</div><div class="two" style="margin-top:10px">'+fld('Carboidrato','<input id="fm-c" inputmode="decimal">',{u:'g'})+fld('Gordura','<input id="fm-f" inputmode="decimal">',{u:'g'})+'</div>'+(m.err?'<p class="warnp" role="alert" style="margin:10px 4px 0">'+esc(m.err)+'</p>':'')+'<div style="margin-top:14px">'+btn('Adicionar','fmanual')+'</div>';
}
function goalsModal(){
  var G=goals(),c=calcGoals(),f=function(l,id,v,u){return fld(l,'<input id="'+id+'" inputmode="numeric" value="'+v+'">',{u:u})};
  return sht('Metas diárias','Calculadas pelo seu perfil (gasto estimado e objetivo). Ajuste como preferir.')+'<div class="two">'+f('Calorias','g-k',G.kcal,'kcal')+f('Água','g-w',G.water,'ml')+'</div><div class="two" style="margin-top:12px">'+f('Proteína','g-p',G.prot,'g')+f('Carbo','g-c',G.carb,'g')+f('Gordura','g-f',G.fat,'g')+'</div>'+
  '<div style="margin-top:18px">'+btn('Salvar metas','gsave',{c:'pri lg'})+'</div><div style="margin-top:4px">'+btn('Voltar ao cálculo, '+fmt(c.kcal)+' kcal','greset',{c:'ghost'})+'</div><p class="nota" style="margin:10px 4px 0">Estimativa geral para adultos, sem acompanhamento profissional. Para condições de saúde, procure um nutricionista.</p>';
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
  return topBar('Voltar')+'<div class="pgh"><h1>'+(S.sample?'Falar com o Claude':'Conectar a sua IA')+'</h1><p>'+(S.sample?'Peça como quiser. O Claude monta ou ajusta o treino (aba Treino) e a dieta (aba Dieta).':'Ela monta ou ajusta o treino e a dieta, e o resultado aparece aqui. Todo assistente que aceita conectores MCP usa o mesmo endereço.')+'</p></div>'+
  (S.sample?'<div class="col" style="margin-top:16px">'+(c.turns.length?c.turns.map(function(t){return '<div class="bub '+(t.role==='user'?'u':'a')+'">'+esc(t.content)+'</div>'}).join('')+(c.busy?'<div class="bub a mut">Montando…</div>':''):
     pick2(SUGS.map(function(s,i){return [i,esc(s)]}),function(){return false},'sug','Sugestões'))+
   '<label class="fld"><span class="lab">Seu pedido</span><textarea id="chat-in" class="ta" placeholder="Ex.: quero um treino A/B/C/D de 4 dias, sem leg press">'+esc(c.text)+'</textarea></label><div class="row">'+btn('Enviar','ask',{c:'pri',off:c.busy})+(c.busy?btn('Parar','stopask'):'')+'</div></div>':mcpCard())+errP();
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
function museBox(){if(!museId())return '';return '<p class="sm w6" style="margin:14px 0 6px">ID do cliente (código do Muse)</p><div class="mono">'+esc(museId())+'</div><div style="margin-top:9px">'+btn(UI.museIdCopied?'Código copiado':'Copiar código do Muse','copymuseid',{c:'s',i:UI.museIdCopied?'check':'copy'})+'</div>'+
  '<p class="xs mut" style="margin:14px 0 6px">Texto pronto para mandar na conversa com o Muse:</p><div class="mono txt">'+esc(museMsg())+'</div><div style="margin-top:9px">'+btn(UI.museCopied?'Texto copiado':'Copiar texto para o Muse','copymuse',{c:'s',i:UI.museCopied?'check':'copy'})+'</div>'}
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
    if(ch&&!UI.session&&!UI.rest){if(UI.modal&&UI.modal.t==='aiadj')render();else if((UI.tab==='claude'||UI.tab==='treino')&&!UI.modal)render();else{var ac=$('#aicard');if(ac)ac.outerHTML=aiCard(1)}}
  }).catch(function(){UI.grBusy=0;UI.grAt=Date.now();if(UI.modal&&UI.modal.t==='aiadj'&&!UI.session)render()});
}
function aiConn(a){var g=UI.grants;if(!g||!g.length)return false;var re=AI_RE[a[0]],mid=a[3]==='muse'?museId():'';
  return g.some(function(x){return (mid&&x.id===mid)||(re&&re.test(x.n))})}
function mcpCard(){
  var u=mcpUrl();if(!u)return crd('<p class="mut sm">O app já monta o treino (pelo seu perfil) e a dieta (aba Dieta) sozinho, sem IA.</p>');
  setTimeout(grantsLoad,0);
  return crd('<div class="mono">'+esc(u)+'</div><div style="margin-top:10px">'+btn(UI.copied?'Endereço copiado':'Copiar endereço','copymcp',{c:'pri',i:UI.copied?'check':'copy',is:19})+'</div><p class="mut xs" style="margin-top:10px">Você entra com o seu e-mail do app e escolhe se permite o acesso.</p>','gw','margin-top:18px')+
  '<div class="sec"><h3>Como conectar</h3></div>'+crd(AIS.map(function(a){var ok=aiConn(a);return '<details class="aiw"'+((a[3]==='muse'&&UI.museOpen)||(UI.aiop===a[0])?' open':'')+'><summary data-a="aiop" data-v="'+esc(a[0])+'"><span class="grow">'+a[0]+'</span>'+(ok?'<span class="row sm gt w6" style="gap:6px">'+I('check-circle.f',19)+'Conectado</span>':'')+I('caret-down',16)+'</summary><div><p class="mut sm">'+a[1]+'</p><ol class="ol">'+a[2].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>'+(a[3]==='muse'?museBox():'')+'</div></details>'}).join(''),'gl','padding:4px 18px;margin-top:10px')+
  '<p class="nota">Gemini e Copilot ainda não aceitam esse tipo de conexão no Brasil. Os menus podem mudar de nome com o tempo.</p>'+
  crd('<p class="mut sm">Depois de conectar, peça, por exemplo:</p><p class="w6" style="margin-top:4px">Monte um treino de 4 dias para mim no Meu Treino.</p><p class="w6" style="margin-top:4px">Monte uma dieta para o meu objetivo no Meu Treino.</p><p class="mut xs" style="margin-top:8px">A IA lê o seu perfil e salva o resultado aqui. O app também monta o treino e a dieta sozinho, sem IA, pelas abas Treino e Dieta.</p>');
}
function modalHTML(){
  var m=UI.modal;if(!m)return '';
  var t=m.t,d=S.plan&&planDay();
  if(t==='plus')return janela('Registrar',plusModal());
  if(t==='aiadj')return janela('Ajustar com a sua IA',aiAdjModal());
  if(t==='hist')return janela(m.k==='dt'?'Dietas anteriores':'Treinos anteriores',histHTML(m));
  if(t==='qz')return janela(QZ[m.k].t,qzHTML(m));
  if(t==='note')return janela('Nota',noteModal(m));
  if(t==='plates')return janela('Anilhas e aquecimento',platesModal(m));
  if(t==='food')return janela('Adicionar alimento',foodModal(m));
  if(t==='goals')return janela('Metas diárias',goalsModal());
  if(t==='card')return janela('Cardápio',cardapioHTML(m));
  if(t==='ses')return janela('Treino feito',sesHTML(m),{fig:1});
  if(t==='sum')return janela('Resumo do mês',sumHTML());
  if(t==='exv'&&EXBY[m.id])return janela(EXBY[m.id].n,exvHTML(m),{fig:1});
  if(t==='peso')return janela('Peso',pesoHTML(m));
  if(t==='med'&&window.MTCorpo)return janela('Medidas',medHTML(m));
  if(t==='foto')return janela('Foto',fotoHTML(m));
  if(t==='fcmp')return janela('Comparar fotos',fcmpHTML(m));
  if(UI.session){
    if(t==='time')return janela('Estou sem tempo',timeModal(m),{fig:1});
    if(t==='quit')return janela('Encerrar o treino',quitHTML());
    if(t==='var'&&m.s&&UI.session.items[m.i])return janela('Variações',varsHTML(m,d),{fig:1});
  }
  if(d&&!m.s&&(t==='add'||((t==='ex'||t==='var'||t==='swap')&&d.items[m.i]))){
    if(t==='ex')return janela('Exercício',exPage(m,d),{full:1});
    if(t==='var')return janela('Variações',varsHTML(m,d),{fig:1});
    return janela(t==='swap'?'Trocar exercício':'Adicionar exercício',swapHTML(m,d),{fig:1});
  }
  UI.modal=null;return '';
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
  var sh=shares(s),pct=Math.round(pctNow(s)),lm=Math.round(leftMin(s));
  return '<div style="padding:12px 4px 0"><div class="pr" role="img" aria-label="Progresso do treino. Quanto maior o trecho, mais o exercício vale.">'+s.items.map(function(it,i){return '<i class="'+(i===s.e?'cur ':'')+(s.cut[i]?'cut':'')+'" style="flex:'+(sh[i]*100).toFixed(2)+' 1 0" title="'+esc(rx(it).n)+'"><b style="width:'+Math.round(exProg(s,i)*100)+'%"></b></i>'}).join('')+'</div><div class="bt sm" style="margin-top:8px"><b>Treino '+pct+'%</b><span class="mut">faltam ≈ '+lm+' min</span></div></div>';
}
function timeModal(m){
  var s=UI.session,X=m.x||20,p=planTime(s,X),now=Math.round(pctNow(s)),sh=shares(s),h=sht('Estou sem tempo','O app mantém os exercícios que mais valem, sem deixar um músculo de fora.')+seg([10,15,20,30,45].map(function(x){return [x,x+' min']}),X,'timeset','Quanto tempo você tem');
  var li=function(a,on){return a.map(function(c){return '<div class="tb"><span'+(on?'':' style="opacity:.55"')+'>'+th(rx(s.items[c.i]),'m')+'</span><b class="grow'+(on?'':' mut')+'">'+esc(c.n)+'</b><span class="n'+(on?'':' mut')+'" style="font-size:16px">'+Math.round(sh[c.i]*100)+'%</span></div>'}).join('')};
  if(!p.cut.length)h+=ent('<p><b>Dá tempo de fazer tudo</b>, ≈ '+Math.round(p.min)+' min. Você termina com 100%.</p>','gw','margin-top:14px');
  else h+=ent('<div class="bt"><h3>Faça, ≈ '+Math.round(p.min)+' min</h3><span class="mut sm">vale</span></div>'+(li(p.keep,1)||'<p class="mut sm" style="padding:8px 0">Nenhum exercício cabe nesse tempo.</p>'),'gw','padding:14px 16px 4px;margin-top:14px')+ent('<h3>Pule</h3>'+li(p.cut),'gs','padding:14px 16px 4px')+
    '<div class="row" style="margin:18px 6px;gap:20px"><div><p class="mut sm">Você está em</p><p class="big2">'+now+'%</p></div><span class="mut">'+I('arrow-right',24)+'</span><div><p class="mut sm">Termina com</p><p class="big2 rt">'+p.pct+'%</p></div></div>'+btn('Seguir com esse plano','timeapply',{c:'pri lg'});
  if(Object.keys(s.cut).length)h+='<div style="margin-top:4px">'+btn('Desfazer cortes','timeclear',{c:'ghost'})+'</div>';
  return h;
}

function viewSession(){
  var s=UI.session;
  if(s.done)return doneView(s);
  var it=s.items[s.e],r=rx(it),n=s.items.length,logs=s.logs[s.e]||[],sh=shares(s),kd=tk(it),hint=stopHint(s),nt=noteOf(r.id),w0=wAgora(s,s.e,r);
  var hasW=!kd&&(w0!=null||(S.last[r.id]&&S.last[r.id].w>0)),nv=!logs.length?varsFor(it,s.items).length:0;
  return '<div class="row" style="padding:0 0 2px">'+cir('x','quit','Sair do treino')+'<div class="grow"><b class="nw exn">Exercício '+(s.e+1)+' de '+n+'</b><p class="mut xs">Treino '+esc(s.name)+'</p></div>'+btn('Estou sem tempo','time',{c:'s auto',i:'timer'})+'</div>'+progBlock(s)+
  '<div class="stg">'+fig(r.a,r.g,320,210,{l:1})+'<span class="chp">vale '+Math.round(sh[s.e]*100)+'% do treino</span></div>'+
  '<h2 style="margin:16px 4px 0;font-size:25px">'+esc(r.n)+'</h2><p class="mut sm" style="margin:6px 4px 0">'+esc(r.dica)+'</p>'+(nt?'<p class="sm" style="margin:7px 4px 0"><b>Sua nota:</b> '+esc(nt)+'</p>':'')+
  '<div class="row" style="gap:8px;margin-top:13px">'+btn('Nota','note',{id:r.id,c:'s',i:'note-pencil'})+(hasW?btn(r.bar?'Anilhas':'Aquecer','plates',{x:'data-bar="'+(r.bar?1:0)+'" aria-label="'+(r.bar?'Anilhas e aquecimento':'Aquecimento')+'"',c:'s',i:r.bar?'barbell':'thermometer-hot'}):'')+(nv?btn('Variações','varmodal',{v:s.e,x:'data-s="1" style="flex-grow:1.2"',c:'s',i:'shuffle'}):'')+'</div>'+
  setsTable(s,it,r)+'<div class="two" style="margin-top:12px">'+btn('Anterior','prevex',{i:'caret-left',is:16,off:prevIdx(s)<0})+btn('Pular exercício','skipex')+'</div>'+
  (hint?'<p class="nota">Se precisar parar: depois de '+esc(rx(s.items[hint.i]).n)+' você chega a ≈ '+hint.pct+'%.</p>':'')+
  (UI.rest?restView(s):'');
}
var restT=null,wake=null;
function beep(){try{var C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.15;o.start();o.stop(c.currentTime+.25)}catch(e){}try{navigator.vibrate&&navigator.vibrate(200)}catch(e){}}
function startRest(sec,next,pr,k,tot){
  clearInterval(restT);UI.rest={end:Date.now()+sec*1000,tot:tot||sec*1000,next:next,pr:pr||'',k:k||null};if(pr){try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}}render();
  restT=setInterval(function(){
    if(!UI.rest){clearInterval(restT);return}
    var left=Math.ceil((UI.rest.end-Date.now())/1000),el=$('#rt'),on=$('#onda');if(el){var tx=fmtT(left);if(el.textContent!==tx){el.textContent=tx;if(on)on.style.transform='translateY('+ondaY()+'%)'}}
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
  if(s&&!s.done){lsPut('cur',{pid:S.pid,s:s,r:UI.rest&&UI.rest.end>Date.now()?{end:UI.rest.end,tot:UI.rest.tot,next:UI.rest.next,pr:UI.rest.pr||'',k:UI.rest.k||null}:null,at:Date.now()});curOn=true}
  else if(curOn&&!UI.resumeAsk)dropCur();
}
function dropCur(){var o=lsAll();if(o.cur){delete o.cur;try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}curOn=false}
function getWake(){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){wake=l}).catch(function(){})}catch(e){}}
function resumeCur(c){
  if(c.pid!==S.pid){S.pid=c.pid;lsPut('pid',c.pid);loadLocal();if(S.C)subscribe()}
  UI.session=c.s;UI.resumeAsk=null;UI.edit=null;UI.tab='inicio';getWake();
  if(c.r&&c.r.end>Date.now()){startRest((c.r.end-Date.now())/1000,c.r.next,'',c.r.k,c.r.tot);UI.rest.pr=c.r.pr||'';render()}
  else render();
  window.scrollTo(0,0);
}
function agoTxt(ms){var m=Math.round(ms/60000);if(m<60)return m+' min';var h=Math.floor(m/60);return h+(h===1?' hora':' horas')}
function resumeCard(){
  var c=UI.resumeAsk;if(!c)return '';
  var n=Object.keys(c.s.logs||{}).reduce(function(a,k){return a+((c.s.logs[k]||[]).length)},0);
  return crd('<p style="font:800 20px/1.15 var(--fw)">Treino '+esc(c.s.name||'')+' em andamento</p><p style="margin-top:5px;font-weight:500">Você parou há '+agoTxt(Date.now()-c.at)+(n?', com '+n+(n===1?' série feita':' séries feitas'):'')+'. Quer continuar de onde parou?</p><div class="two" style="margin-top:14px">'+btn('Continuar','curgo',{c:'pri'})+btn(n?'Encerrar e salvar':'Descartar','curend')+'</div>','gw','margin-top:16px');
}
function releaseWake(){try{if(wake){wake.release();wake=null}}catch(e){}}
function finishEx(i){
  var s=UI.session;if(i==null)i=s.e;
  var it=s.items[i],r=rx(it),lg=s.logs[i]||[],b,nt,L0;s.l0=s.l0||{};
  if(!s.l0[r.id]){if(!lg.length)return;b=JSON.parse(JSON.stringify(S.last[r.id]||{}));delete b.nt;s.l0[r.id]=b}
  nt=noteOf(r.id);L0=JSON.parse(JSON.stringify(s.l0[r.id]));if(nt)L0.nt=nt;
  s.items.forEach(function(x,j){var l=s.logs[j];if(l&&l.length&&rx(x).id===r.id&&!tk(x))logTop(L0,todayKey(),topSet(l))});
  if(lg.length){
    L0.w=lg[lg.length-1].w;L0.ok=!tk(it)&&lg.length>=it.sets&&lg.every(function(q){return q.r>=repHi(it.reps)});L0.d=Date.now();
    if(lg[lg.length-1].f)L0.f=lg[lg.length-1].f;else delete L0.f;
  }
  if(Object.keys(L0).length)S.last[r.id]=L0;else delete S.last[r.id];
  W('last',S.last);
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
  var a=(L&&L.h)||[];if(a.length<2)return '';var pr=a.length-1;a.forEach(function(x,i){if(x[1]===L.pw&&x[0]===L.pd)pr=i});
  return graf(a.map(function(x){return x[1]}),{h:H,pr:pr,l:'Evolução da carga',f:function(v){return fmtKg(v)+' kg'}})+'<div class="bt mut xs" style="margin-top:6px"><span>'+fmtDK(a[0][0])+'</span><span>'+fmtDK(a[a.length-1][0])+'</span></div>';
}
/* ---------- Notas por exercício ---------- */
function noteOf(id){var L=S.last[id];return L&&L.nt?String(L.nt):''}
function noteModal(m){var n=noteOf(m.id);return sht('Nota',esc(exName(m.id))+'. Aparece toda vez que você fizer este exercício.')+'<textarea id="note-in" class="ta" maxlength="140" rows="3" placeholder="Ex.: banco no furo 4, pegada fechada" aria-label="Sua nota">'+esc(n)+'</textarea><p class="mut xs" id="note-n" style="text-align:right;margin:7px 6px 14px">'+n.length+' de 140</p><div class="row" style="gap:8px">'+btn('Salvar','notesave',{id:m.id,c:'pri',x:'style="flex-grow:2"'})+(n?btn('Apagar','notedel',{id:m.id,c:'bad'}):'')+'</div>'}
/* ---------- Anilhas e aquecimento ---------- */
var PLATES=[25,20,15,10,5,2.5,1.25];
function r25(v){return Math.round(v/2.5)*2.5}
function platesFor(total,bar){var side=(total-bar)/2,out=[];if(side<0)return null;PLATES.forEach(function(p){while(side>=p-1e-9){out.push(p);side=Math.round((side-p)*100)/100}});return {p:out,rest:side}}
function plateTxt(total,bar){var f=platesFor(total,bar);if(!f)return 'menos que a barra';if(!f.p.length)return 'só a barra';var c={};f.p.forEach(function(x){c[x]=(c[x]||0)+1});return Object.keys(c).sort(function(a,b){return b-a}).map(function(k){return (c[k]>1?c[k]+'× ':'')+(+k).toLocaleString('pt-BR',{maximumFractionDigits:2})}).join(' + ')+' kg'+(f.rest>0.01?' (faltam '+(f.rest*2).toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg)':'')}
function warmup(w,bar,isBar){var lo=isBar?bar:0,out=[];if(isBar)out.push({w:bar,r:10,t:'Só a barra'});[[.4,8],[.6,5],[.8,3]].forEach(function(q){var x=r25(w*q[0]);if(x>lo&&x<w&&(!out.length||x>out[out.length-1].w))out.push({w:x,r:q[1],t:Math.round(q[0]*100)+'%'})});return out}
function platesModal(m){
  var bar=+(lsAll().bar||20),w=m.w,isBar=!!m.bar,wu=warmup(w,bar,isBar),f=isBar?platesFor(w,bar):null;
  return sht(isBar?'Anilhas e aquecimento':'Aquecimento',m.n?esc(m.n):'')+'<div class="stp">'+cir('minus','plw','Diminuir carga',{x:'data-d="-2.5"'})+'<span class="v">'+num1(w)+' kg</span>'+cir('plus','plw','Aumentar carga',{x:'data-d="2.5"'})+'</div>'+
  (isBar?(f?barraSVG(f):'')+'<div class="bt" style="margin:8px 4px 0"><b>Em cada lado: '+esc(plateTxt(w,bar))+'</b><span class="mut sm nw">barra de '+bar+' kg</span></div><div style="margin-top:12px">'+seg([[20,'Barra 20 kg'],[15,'15 kg'],[10,'10 kg']],bar,'plbar','Peso da barra')+'</div>':'')+
  (wu.length?ent('<h3>Séries de aquecimento</h3>'+wu.map(function(q){return '<div class="tb"><div class="grow"><b>'+fmtKg(q.w)+' kg × '+q.r+'</b><p class="mut xs">'+(isBar&&q.w>bar?esc(plateTxt(q.w,bar))+' por lado':'aquece o movimento')+'</p></div><span class="chp">'+esc(q.t)+'</span></div>'}).join(''),'gs','margin-top:14px;padding:15px 16px 4px')+'<p class="nota" style="margin:12px 4px 0">Descanse uns 60 s entre elas. Não contam como séries do treino.</p>':'<p class="nota">Carga leve: não precisa de aquecimento separado.</p>');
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
  return crd('<div class="bt"><h3>Resumo de '+MESES[d.getMonth()]+'</h3><button class="lk" data-a="smon" data-v="'+(off?0:1)+'">'+(off?'Este mês':'Mês passado')+'</button></div>'+
  (st.n?'<p style="margin-top:7px">'+st.n+(st.n>1?' treinos, ':' treino, ')+st.sets+' séries, '+fmt(st.vol)+' kg levantados'+(st.prs.length?', '+st.prs.length+(st.prs.length>1?' recordes':' recorde'):'')+'.</p><div style="margin-top:14px">'+btn('Gerar imagem para compartilhar','sumimg',{c:'pri',i:'share-network',is:19})+'</div>':'<p class="mut sm" style="margin-top:7px">Nenhum treino registrado neste mês.</p>'),'gw');
}
function sumDraw(gato){
  var now=new Date(),off=UI.sm||0,d=new Date(now.getFullYear(),now.getMonth()-off,1),st=monthStats(d.getFullYear(),d.getMonth()),mo=MESES[d.getMonth()];
  var c=document.createElement('canvas');c.width=1080;c.height=1350;var g=c.getContext&&c.getContext('2d');if(!g)return null;
  var fw="'MT Wide','MT Text',sans-serif",ft="'MT Text',sans-serif",fn="'MT Num','MT Wide',sans-serif",q=g.createLinearGradient(0,0,1080,1350);q.addColorStop(0,'#ff7352');q.addColorStop(.45,'#dc3229');q.addColorStop(1,'#6d0c22');g.fillStyle=q;g.fillRect(0,0,1080,1350);
  if(window.MTFig){g.save();g.translate(560,250);MTFig.paint(g,'squat','quadriceps',500,540,{t:1,skin:'r'});g.restore()}
  if(gato){try{g.drawImage(gato,752,1034,290,271)}catch(e){}}
  g.fillStyle='#fff';g.font='600 42px '+ft;g.fillText(((S.profile&&S.profile.nome)?String(S.profile.nome).slice(0,24)+', ':'')+d.getFullYear(),84,120);
  var s=126,t=mo.charAt(0).toUpperCase()+mo.slice(1);do{g.font='800 '+s+'px '+fw;s-=4}while(s>60&&g.measureText(t).width>900);g.fillText(t,80,246);
  g.font='800 400px '+fn;g.fillText(String(st.n),66,650);var w=g.measureText(String(st.n)).width;g.font='700 72px '+fw;g.fillText(st.n===1?'treino':'treinos',Math.min(84+w+18,560),646);
  g.font='600 54px '+ft;[fmt(st.vol)+' kg levantados',st.sets+' séries, '+(Math.round(st.min/6)/10).toLocaleString('pt-BR')+' horas',st.prs.length?st.prs.length+(st.prs.length>1?' recordes':' recorde')+' no mês':st.days+(st.days===1?' dia':' dias')+' de treino'].forEach(function(x,i){g.fillText(x,84,806+i*76)});
  g.font='500 36px '+ft;g.fillStyle='rgba(255,255,255,.92)';st.prs.slice(0,4).forEach(function(p,i){var x=p.n+': '+fmtKg(p.w)+' kg × '+p.r;while(x.length>8&&g.measureText(x).width>650)x=x.slice(0,-2)+'…';g.fillText(x,84,1036+i*50)});
  g.fillStyle='#fff';g.font='700 44px '+fw;g.fillText('Meu Treino',84,1276);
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
  s.done=true;s.rec=Object.assign({end:Date.now()},rec);s.cmp=sets?cmpUlt(rec):null;UI.edit=null;UI.rest=null;clearInterval(restT);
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

/* ---------- Peças do visual ---------- */
function I(n,s){var d=window.MTI&&MTI[n];s=s||20;return d?'<svg class="ic" width="'+s+'" height="'+s+'" viewBox="0 0 256 256" aria-hidden="true"><path d="'+d+'"/></svg>':''}
/* figura animada do exercício (js/fig.js): a = pose, g = músculo que fica aceso */
function fig(a,g,W,H,o){o=o||{};if(!window.MTFig||!MTFig.has(a))return o.min?'':'<div class="figph">Sem animação para este exercício</div>';return MTFig.html(a,g,W,H,o.s,o.l)}
function th(r,c){var z=c==='b'?[90,66]:c==='m'?[56,42]:[72,54];return '<span class="th'+(c?' '+c:'')+'">'+fig(r.a,r.g,z[0],z[1],{min:1})+'</span>'}
function att(a,o){return ' data-a="'+a+'"'+(o.v!=null?' data-v="'+esc(o.v)+'"':'')+(o.id!=null?' data-id="'+esc(o.id)+'"':'')+(o.x?' '+o.x:'')+(o.off?' disabled':'')}
/* botão: l texto, a ação, o {v,id,x atributos, c classes, i ícone, is tamanho, off} */
function btn(l,a,o){o=o||{};return '<button class="btn'+(o.c?' '+o.c:'')+'"'+att(a,o)+'>'+(o.i?I(o.i,o.is||18):'')+(l?'<span>'+l+'</span>':'')+'</button>'}
function lnk(l,h,o){o=o||{};return '<a class="btn'+(o.c?' '+o.c:'')+'" href="'+h+'" target="_blank" rel="'+(o.rel||'noopener noreferrer')+'"'+(o.a?att(o.a,o):'')+'>'+(o.i?I(o.i,o.is||18):'')+'<span>'+l+'</span></a>'}
function cir(i,a,lab,o){o=o||{};return '<button class="cir'+(o.c?' '+o.c:'')+'"'+att(a,o)+' aria-label="'+esc(lab)+'">'+I(i,o.is||19)+'</button>'}
function pc(i,k){return '<span class="pic'+(k?' '+k:'')+'" aria-hidden="true">'+I(i,23)+'</span>'}
function ltr(t,k){return '<span class="pic'+(k?' '+k:'')+'" aria-hidden="true">'+esc(String(t).slice(0,2))+'</span>'}
/* linha de lista: vira botão quando tem ação */
function rw(lead,t,s,o){o=o||{};var tag=o.a?'button':'div',r=o.r==null?(o.a?I('caret-right',17):''):o.r;
  return '<'+tag+' class="rw'+(o.c?' '+o.c:'')+'"'+(o.a?att(o.a,o):'')+'>'+(lead||'')+'<span class="grow"><span class="t">'+t+'</span>'+(s?'<span class="s">'+s+'</span>':'')+'</span>'+r+'</'+tag+'>'}
function crd(h,k,st){return '<div class="'+(k||'gl')+' crd"'+(st?' style="'+st+'"':'')+'>'+h+'</div>'}
function lst(a,k,st){return '<div class="'+(k||'gl')+' crd lst"'+(st?' style="'+st+'"':'')+'>'+a.filter(Boolean).join('')+'</div>'}
function ent(h,k,st){return '<div class="'+(k||'gs')+' ent"'+(st?' style="'+st+'"':'')+'>'+h+'</div>'}
/* seletor: l = [[valor, texto, classe]] */
function seg(l,cur,a,lab,x){return '<div class="seg" role="group" aria-label="'+esc(lab)+'">'+l.map(function(o){var on=String(o[0])===String(cur);return '<button class="'+(on?'on':'')+(o[2]?' '+o[2]:'')+'"'+att(a,{v:o[0],x:x})+' aria-pressed="'+on+'">'+o[1]+'</button>'}).join('')+'</div>'}
function pick2(l,on,a,lab,c){return '<div class="pick'+(c?' '+c:'')+'" role="group" aria-label="'+esc(lab)+'">'+l.map(function(o){var y=on(o[0]);return '<button class="'+(y?'on':'')+'"'+att(a,{v:o[0]})+' aria-pressed="'+y+'">'+o[1]+'</button>'}).join('')+'</div>'}
function fld(l,inp,o){o=o||{};return '<label class="fld">'+(l?'<span class="lab" style="margin-top:0">'+l+'</span>':'')+'<span class="in'+(o.bad?' bad':'')+'">'+inp+(o.sel?I('caret-down',16):'')+(o.u?'<em>'+o.u+'</em>':'')+'</span>'+(o.bad?'<span class="fmsg">'+esc(o.bad)+'</span>':'')+'</label>'}
function sht(t,sub){return '<div class="sht"><div class="grow"><h2>'+t+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+cir('x','close','Fechar')+'</div>'}
function errP(){return UI.err?'<p class="warnp" role="alert" style="margin:12px 6px 0">'+esc(UI.err)+'</p>':''}
function okP(t){return t?'<p class="row sm gt w6" role="status" style="gap:7px;margin:14px 4px 0">'+I('check-circle.f',19)+'<span>'+esc(t)+'</span></p>':''}
function barra(f,c,h){return '<div class="bar'+(c?' '+c:'')+(f>0?'':' zero')+'"'+(h?' style="height:'+h+'px"':'')+'><i style="width:'+Math.max(0,Math.min(100,f*100)).toFixed(1)+'%"></i></div>'}
var GID=0;
/* anel de progresso com degradê */
function anel(f,sz,c,inner,w){
  w=w||Math.round(sz*.095);f=Math.max(0,Math.min(1,f||0));var r=sz/2-w/2-1,C=2*Math.PI*r,id='an'+(GID++),k=c==='blu'?['#8fd0ff','#3f97f5','#1f5fd0']:['#ff6b4f','#e63a2e','#a8122b'],e=f*2*Math.PI-Math.PI/2,x=sz/2+Math.cos(e)*r,y=sz/2+Math.sin(e)*r;
  return '<div class="rng" style="width:'+sz+'px;height:'+sz+'px"><svg width="'+sz+'" height="'+sz+'" viewBox="0 0 '+sz+' '+sz+'" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+k[2]+'"/><stop offset=".5" stop-color="'+k[1]+'"/><stop offset="1" stop-color="'+k[0]+'"/></linearGradient></defs>'+
    '<circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" style="stroke:var(--ring)" stroke-width="'+w+'"/>'+
    (f>0?'<circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="url(#'+id+')" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(C*f).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 '+sz/2+' '+sz/2+')"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(w/2-2.5)+'" fill="#fff" fill-opacity=".9"/>':'')+
    '</svg><div>'+inner+'</div></div>';
}
/* gráfico de linha com área em degradê; pts = números, o {f formato, pr índice em destaque, h altura, l rótulo} */
function graf(pts,o){
  var n=pts.length-1;if(n<1)return '';
  var W_=322,H=o.h||150,pr=o.pr==null?n:o.pr,mn=Math.min.apply(null,pts),mx=Math.max.apply(null,pts),id='gf'+(GID++),i;if(mx-mn<1){mx+=.5;mn-=.5}
  var up=pts[n]>=pts[0],P=pts.map(function(v,k){return [8+k*(W_-24)/n,H-30-(v-mn)/(mx-mn)*(H-62)]}),d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);
  for(i=1;i<=n;i++){var a=P[i-1],b=P[i],c=(b[0]-a[0])*.42;d+='C'+[a[0]+c,a[1],b[0]-c,b[1],b[0],b[1]].map(function(v){return v.toFixed(1)}).join(' ')}
  var q=P[pr],an=q[0]>W_-70?'end':q[0]<70?'start':'middle';
  return '<svg class="graf" viewBox="0 0 '+W_+' '+H+'" role="img" aria-label="'+esc(o.l)+'"><defs><linearGradient id="'+id+'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a3c" stop-opacity=".45"/><stop offset="1" stop-color="#ff5a3c" stop-opacity="0"/></linearGradient><linearGradient id="'+id+'b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+W_+'" y2="0"><stop offset="0" stop-color="#b3283a"/><stop offset="1" stop-color="#ff7a58"/></linearGradient></defs>'+
    '<path d="'+d+'L'+P[n][0].toFixed(1)+' '+H+'L'+P[0][0].toFixed(1)+' '+H+'Z" fill="url(#'+id+'a)"/><path d="'+d+'" fill="none" stroke="url(#'+id+'b)" stroke-width="4" stroke-linecap="round"/>'+
    '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="13" fill="#ff5a3c" fill-opacity=".25"/><circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="7.5" fill="#fff"/><circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="4.5" fill="#e63a2e"/>'+
    (pr===0?'':'<text x="2" y="'+(P[0][1]+(up?22:-13)).toFixed(1)+'">'+o.f(pts[0])+'</text>')+
    '<text class="p" x="'+(an==='end'?Math.min(W_-2,q[0]+9):an==='start'?Math.max(2,q[0]-7):q[0]).toFixed(1)+'" y="'+(up||q[1]>40?q[1]-18:q[1]+27).toFixed(1)+'" text-anchor="'+an+'">'+o.f(pts[pr])+'</text></svg>';
}
function janela(lab,h,o){o=o||{};return '<div class="modal'+(o.full?' full':'')+'"'+(o.full?'':' data-a="bg"')+'><div class="'+(o.full?'pag':'sheet'+(o.fig?'':' vb'))+'" role="dialog" aria-modal="true" aria-label="'+esc(lab)+'">'+h+'</div></div>'}
function avatar(s){
  var ini=String((S.profile||{}).nome||'').trim().charAt(0).toUpperCase();
  return '<button class="av"'+(s?' style="width:'+s+'px;height:'+s+'px"':'')+' data-a="tab" data-v="perfil" aria-label="Seu perfil e configurações">'+(ini?esc(ini):I('user.f',21))+'</button>';
}
function hdr(t,sub){return '<div class="hdr"><div class="grow"><h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+avatar()+'</div>'}
/* gatinho preto do app, com brilho no pelo e gravata vermelha */
function num1(v){return (+v).toLocaleString('pt-BR',{maximumFractionDigits:2})}
/* ---------- Treino: janelas de histórico, IA, registro e perguntas ---------- */
function pbars(i,n){var h='';for(var k=0;k<n;k++)h+='<i'+(k<=i?' class="on"':'')+'></i>';return '<div class="pbs" aria-hidden="true">'+h+'</div>'}
/* ---------- Aba Treino ---------- */
function planSub(pl){return esc(pl.title)+(pl.by==='claude'?(S.sample?', montado pelo Claude':', montado pela IA'):'')}
/* ---------- Exercício do plano (tela cheia) ---------- */
function noteRow(id){var n=noteOf(id);return rw(pc('note-pencil.f'),'Sua nota',n?esc(n):'Anote banco, assento ou pegada',{a:'note',id:id,r:'<b class="sm rt">'+(n?'Editar':'Anotar')+'</b>'})}
function videoLnk(r,c){return lnk('Ver vídeo','https://www.youtube.com/results?search_query='+encodeURIComponent('como fazer '+r.n+' execução correta'),{c:c||'s auto',i:'youtube-logo.f',is:20,rel:'noopener'})}
function pqn(id,v,d,o){o=o||{};return '<span class="q3">'+cir('minus','step','Diminuir '+o.l,{x:'data-t="'+id+'" data-d="-'+d+'"'})+'<input id="'+id+'" value="'+esc(v)+'" aria-label="'+esc(o.l)+'"'+(o.t?' maxlength="14"':' type="number" inputmode="numeric" min="'+o.mn+'" max="'+o.mx+'"')+'>'+cir('plus','step','Aumentar '+o.l,{x:'data-t="'+id+'" data-d="'+d+'"'})+'</span>'}
function exPage(m,d){
  var it=d.items[m.i],r=rx(it),w=nextW(r),L=S.last[r.id],kd=tk(it),nv=varsFor(it,d.items).length;
  return '<div class="bk" style="height:auto">'+cir('arrow-left','close','Voltar')+'<b class="grow">Treino '+esc(d.name)+'</b>'+videoLnk(r)+'</div>'+
  '<div class="stg">'+fig(r.a,r.g,320,216,{l:1})+'</div><h1 style="margin:18px 4px 0;font-size:28px">'+esc(r.n)+'</h1><p class="mut" style="margin:8px 4px 0">'+esc(r.dica)+'</p>'+
  '<div class="two" style="align-items:stretch">'+crd('<p class="mut sm">Carga sugerida</p>'+(kd||w==null?'<p style="font:800 21px/1.15 var(--fw);margin-top:6px">'+(kd?'Sem carga':'Peso do corpo')+'</p><p class="mut xs" style="margin-top:6px">'+(kd==='min'?'conte os minutos':kd?'conte os segundos':'use o próprio corpo')+'</p>':'<p class="big2" style="margin-top:4px">'+fmtKg(w)+'<span style="font-size:21px"> kg</span></p><p class="mut xs" style="margin-top:6px">'+(r.h?'em cada mão, ':'')+'estimada pelo seu peso, idade e nível</p>'),'gw')+
  (L&&L.w?crd('<p class="mut sm">Última vez</p><p class="big2" style="margin-top:4px">'+fmtKg(L.w)+'<span style="font-size:21px"> kg</span></p><p class="xs '+(L.ok?'gt w6':'mut')+'" style="margin-top:6px">'+(L.ok?'Completou todas as repetições, tente subir':'Ajuste pela sua sensação')+'</p>'):'')+'</div>'+
  (L&&L.pw!=null?crd('<div class="bt"><h3>Recorde: '+fmtKg(L.pw)+' kg × '+L.pr+'</h3><span class="mut sm">em '+fmtDK(L.pd)+'</span></div>'+exChart(L,132)):'')+
  lst([noteRow(r.id)])+
  crd([['Séries','ed-sets',it.sets,{mn:1,mx:10}],['Repetições','ed-reps',it.reps,{t:1}],['Descanso (s)','ed-rest',it.rest,{mn:15,mx:300}]].map(function(x){x[3].l=x[0].toLowerCase();return '<div class="step3"><b>'+(x[1]==='ed-reps'&&kd?(kd==='min'?'Minutos':'Segundos'):x[0])+'</b>'+pqn(x[1],x[2],x[1]==='ed-rest'?15:1,x[3])+'</div>'}).join(''),'gl','padding:4px 18px')+
  '<div style="margin-top:14px">'+btn('Salvar','saveedit',{v:m.i,c:'pri lg'})+'</div><div class="two" style="margin-top:10px">'+(nv?btn('Variações','varmodal',{v:m.i,x:'data-s="0"',i:'shuffle'}):'')+btn('Trocar','swapmodal',{v:m.i,i:'arrows-left-right'})+'</div>'+
  (d.items.length>1?'<div style="margin-top:4px">'+btn('Remover do treino','del',{v:m.i,c:'ghost'})+'</div>':'');
}
function varsHTML(m,d){
  var vit=m.s?UI.session.items[m.i]:d.items[m.i],vr=rx(vit),vl=varsFor(vit,m.s?UI.session.items:d.items);
  return sht('Variações',(m.s?'Aparelho ocupado? ':'')+'Estas trabalham o mesmo músculo que '+esc(vr.n)+'.')+
  vl.map(function(e,i){return ent('<div class="row" style="gap:13px">'+th(e,'b')+'<div class="grow"><b style="font-size:16px">'+esc(e.n)+'</b><p class="mut sm">'+eqLabel(e)+'</p></div></div><p class="mut sm" style="margin-top:10px">'+esc(e.dica)+'</p><div class="two" style="margin-top:12px">'+(m.s?btn('Usar hoje','varuse',{v:m.i,id:e.id,c:(i?'':'pri ')+'s'}):'')+btn('Tornar principal','varmain',{v:m.i,id:e.id,x:'data-s="'+(m.s?1:0)+'"',c:(m.s||i?'':'pri ')+'s'})+'</div>',i?'gs':'gw')}).join('')+
  '<p class="nota" style="margin:12px 4px 0">'+(m.s?'“Usar hoje” vale só para este treino. “Tornar principal” troca no seu plano para sempre.':'“Tornar principal” troca o exercício no seu plano.')+'</p>';
}
function buscaEx(id,v,ph){return '<div class="srch">'+I('magnifying-glass')+'<input id="'+id+'" type="search" autocomplete="off" value="'+esc(v||'')+'" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'"></div>'}
function swapHTML(m,d){
  if(m.t==='swap'){var r=rx(d.items[m.i]);return sht('Trocar exercício','Opções de '+esc(GL[r.g]||'este grupo')+' no lugar de '+esc(r.n))+buscaEx('ex-q',m.q,'Buscar pelo nome')+'<div id="ex-res" style="margin-top:6px">'+exResHTML(m,d)+'</div>'}
  return sht('Adicionar exercício','No Treino '+esc(d.name))+buscaEx('ex-q',m.q,'Buscar em todos os exercícios')+'<div style="margin-top:13px">'+pick2(Object.keys(GL).map(function(k){return [k,GL[k]]}),function(k){return k===(m.g||'peito')},'addg','Músculo')+'</div><div id="ex-res" style="margin-top:6px">'+exResHTML(m,d)+'</div>';
}
/* ---------- Todos os exercícios: explorar tocando num músculo ---------- */
function libList(){
  var L=UI.lib||(UI.lib={g:'',q:'',e:'',n:30}),q=exNorm(L.q).trim(),ws=q?q.split(/\s+/):[],dia={};
  if(S.plan)S.plan.days.forEach(function(d){d.items.forEach(function(it){if(it.ex&&!dia[it.ex])dia[it.ex]=d.name})});
  var l=EX.filter(function(e){if(L.g&&e.g!==L.g)return false;if(L.e&&e.r!==L.e)return false;if(ws.length){var nn=exNorm(e.n);return ws.every(function(w){return nn.indexOf(w)>-1})}return true});
  var rk=function(e){return dia[e.id]?0:e.x?2:1};l=l.map(function(e,i){return [rk(e)*1e4+i,e]}).sort(function(a,b){return a[0]-b[0]}).map(function(x){return x[1]});
  return {l:l,dia:dia};
}
function libHTML(){
  var L=UI.lib,R=libList(),n=R.l.length,v=R.l.slice(0,L.n);
  if(!n)return '<p class="nota">Nenhum exercício assim. Tente outra palavra ou outro músculo.</p>';
  return '<p class="mut sm" style="margin:16px 6px 0">'+n+(n===1?' exercício':' exercícios')+'</p>'+lst(v.map(function(e){return rw(th(e,'b'),esc(e.n),R.dia[e.id]?'<span class="gt">No seu Treino '+esc(R.dia[e.id])+'</span>':(L.g?'':esc(GL[e.g]||'')+', ')+(L.g?eqLabel(e):eqLabel(e).toLowerCase()),{a:'exv',id:e.id})}),'gl','margin-top:8px')+
    (n>v.length?'<div style="margin-top:12px">'+btn('Ver mais '+Math.min(30,n-v.length),'libmais')+'</div>':'');
}
function viewLib(){
  var L=UI.lib||(UI.lib={g:'',q:'',e:'',n:30}),h={};if(L.g)h[L.g]=1;
  return topBar('Treino')+'<h1 style="margin:8px 4px 14px;font-size:27px">Todos os exercícios</h1>'+buscaEx('lib-q',L.q,'Buscar entre '+EX.length)+
  crd('<div class="bt"><h3 style="font-size:20px">'+(L.g?esc(GL[L.g]):'Todos os músculos')+'</h3><span class="mut sm">'+(L.g?'':'toque num músculo')+'</span></div><div class="cps"><span>'+bodySVG('f',h,'Corpo de frente',1)+'</span><span>'+bodySVG('b',h,'Corpo de costas',1)+'</span></div><div style="margin-top:14px">'+pick2([['','Todos']].concat(Object.keys(GL).map(function(k){return [k,GL[k]]})),function(k){return k===L.g},'libg','Músculo','lin')+'</div>','gw','overflow:hidden')+
  '<div style="margin-top:14px">'+seg([['','Tudo'],['g','Máquina'],['h','Halteres'],['b','Sem nada']],L.e,'libe','Equipamento')+'</div><div id="lib-res">'+libHTML()+'</div>';
}
function exvHTML(m){
  var e=EXBY[m.id],r=rx({ex:e.id}),w=nextW(r),L=S.last[e.id],kd=tk({ex:e.id}),pl=S.plan,on=[];
  if(pl)pl.days.forEach(function(d){if(d.items.some(function(it){return it.ex===e.id}))on.push(d.name)});
  return sht(esc(e.n),esc(GL[e.g]||'')+', '+eqLabel(e).toLowerCase())+'<div class="stg" style="margin-top:0">'+fig(e.a,e.g,300,196,{l:1})+'</div><p class="mut" style="margin:14px 4px 0">'+esc(e.dica)+'</p>'+
  '<p class="sm" style="margin:10px 4px 0">'+(kd?'Sem carga ('+(kd==='min'?'minutos':'segundos')+')':w==null?'Peso do corpo':'Carga sugerida: <b>'+fmtKg(w)+' kg'+(r.h?' em cada mão':'')+'</b>')+(L&&L.pw!=null?'. Recorde: <b>'+fmtKg(L.pw)+' kg × '+L.pr+'</b>':'')+'</p>'+okP(m.msg)+
  (pl?'<p class="mut sm" style="margin:18px 4px 8px">'+(on.length?'Já está no Treino '+esc(joinE(on))+'. ':'')+'Adicionar em qual treino?</p><div class="pick">'+pl.days.map(function(d,i){return '<button data-a="addday" data-v="'+i+'" data-id="'+e.id+'"'+(d.items.length>=14?' disabled':'')+'>Treino '+esc(d.name)+'</button>'}).join('')+'</div>':'')+
  '<div style="margin-top:14px">'+videoLnk(r,' ')+'</div>';
}
/* ---------- Carga da próxima vez ---------- */
/* quanto subir ou descer de cada vez: halter leve anda de 1 em 1 kg */
function passo(r,w){return (r.h&&w<10)?1:2.5}
/* carga sugerida para a próxima série deste treino */
function wAgora(s,i,r){
  var lg=s.logs[i]||[],q=lg[lg.length-1];if(!q)return nextW(r);
  if(!(q.w>0)||!q.f||q.f==='m')return q.w;
  return q.f==='l'?q.w+passo(r,q.w):Math.max(1,q.w-passo(r,q.w));
}
/* séries da última vez que a pessoa fez este exercício */
function lastSets(id){var o=null;(S.sessions||[]).some(function(x){return ((x&&x.ex)||[]).some(function(e){if(e&&e.id===id&&Array.isArray(e.s)&&e.s.length){o=e.s;return true}return false})});return o}
/* fecha o exercício i: grava última carga e recordes. Parte sempre do que havia antes do treino (s.l0),
   então corrigir uma série depois não deixa recorde errado para trás. */
/* recorde do exercício i neste treino, comparado com antes do treino */
function prCalc(s,i){
  var it=s.items[i],r=rx(it),b=(s.l0&&s.l0[r.id])||S.last[r.id],t=tk(it)?null:topSet(s.logs[i]);
  if(beats(t,b)){s.pr=s.pr||{};s.pr[i]={w:t.w,r:t.r,n:r.n,a:r.a,g:r.g}}else if(s.pr)delete s.pr[i];
}
/* ---------- Treino guiado: telas ---------- */
function stp(id,v,d,lab,o){o=o||{};return '<div class="stp'+(o.g?' g':'')+'">'+cir('minus','step','Diminuir '+lab,{x:'data-t="'+id+'" data-d="-'+d+'"',is:o.g?24:19})+'<input id="'+id+'" type="number" inputmode="'+(o.dec?'decimal':'numeric')+'" step="'+(o.dec?'0.5':'1')+'" min="0" value="'+esc(v)+'" aria-label="'+esc(lab)+'">'+cir('plus','step','Aumentar '+lab,{x:'data-t="'+id+'" data-d="'+d+'"',is:o.g?24:19})+'</div>'}
function setTxt(q,un){return q?(q.w>0?num1(q.w)+' × ':'')+q.r+un:'–'}
function setsTable(s,it,r){
  var i=s.e,logs=s.logs[i]||[],kd=tk(it),un=kd==='s'?' s':kd==='min'?' min':'',ant=lastSets(r.id)||[],w0=wAgora(s,i,r),ed=UI.edit&&UI.edit.e===i&&logs[UI.edit.i]?UI.edit.i:-1;
  var hasW=!kd&&(w0!=null||(S.last[r.id]&&S.last[r.id].w>0)||logs.some(function(q){return q.w>0})),lr=kd==='s'?'Segundos':kd==='min'?'Minutos':'Reps',r0=kd==='s'?30:repLo(it.reps),n=Math.max(it.sets,logs.length+(ed<0?1:0)),k,h='';
  var bloco=function(j,w,rp,edit){
    return '<div style="padding:12px 0 '+(j===n-1?'4':'13')+'px'+(j===n-1?'':';border-bottom:1px solid var(--line)')+'"><div class="bt" style="margin-bottom:9px"><span class="row" style="gap:12px"><b class="n" style="font-size:17px;width:28px">'+(j+1)+'</b><span class="mut">'+(ant[j]?'última vez '+setTxt(ant[j],un):edit?'corrigir a série':'')+'</span></span><span class="mut sm">meta '+esc(it.reps)+'</span></div>'+
      '<div class="two kr">'+(hasW?'<div><span class="mut xs" style="display:block;margin:0 0 5px 10px">'+(r.h?'kg em cada mão':'kg')+'</span>'+stp('sw',w!=null?w:0,2.5,'carga',{dec:1})+'</div>':'')+'<div><span class="mut xs" style="display:block;margin:0 0 5px 10px">'+lr.toLowerCase()+(hasW?'':', '+(kd?'sem carga':'peso do corpo'))+'</span>'+stp('sr',rp,1,lr.toLowerCase(),{g:!hasW})+'</div></div>'+
      (edit?'<div class="row" style="gap:8px;margin-top:12px">'+btn('Salvar série '+(j+1),'setsave',{v:j,c:'pri s',x:'style="flex-grow:2"'})+btn('Apagar','setdel',{v:j,c:'s bad'})+cir('x','setcancel','Cancelar a correção')+'</div>':'')+'</div>'};
  h+='<div class="sr h"><span class="a">Série</span><span class="b">Última vez</span>'+(hasW?'<span class="c">'+(r.h?'kg cada':'kg')+'</span>':'')+'<span class="d">'+lr+'</span><span class="e"></span></div>';
  for(k=0;k<n;k++){
    var q=logs[k],lc=k===n-1?' last':'';
    if(k===ed)h+=bloco(k,q.w,q.r,1);
    else if(q)h+='<button class="sr setb'+lc+'" data-a="setedit" data-v="'+k+'" aria-label="Série '+(k+1)+' feita: '+esc(setTxt(q,un))+'. Tocar para corrigir"><span class="a">'+(k+1)+'</span><span class="b">'+esc(setTxt(ant[k],un))+'</span>'+(hasW?'<span class="c n">'+num1(q.w||0)+'</span>':'')+'<span class="d n">'+q.r+'</span><span class="e"><span class="ck gn">'+I('check',16)+'</span></span></button>';
    else if(k===logs.length&&ed<0)h+=bloco(k,w0,r0);
    else h+='<div class="sr'+lc+'"><span class="a mut">'+(k+1)+'</span><span class="b">'+esc(setTxt(ant[k],un))+'</span>'+(hasW?'<span class="c mut">'+(w0!=null?num1(w0):'')+'</span>':'')+'<span class="d mut">'+r0+'</span><span class="e"><span class="ck gd"></span></span></div>';
  }
  return crd(h+(ed<0?'<div style="margin-top:12px">'+btn('Concluir série '+(logs.length+1),'setdone',{c:'pri lg'})+'</div>':''),'gw','padding:14px 16px 16px')+(logs.length&&ed<0?'<p class="nota" style="margin-top:8px">Errou alguma? Toque na série feita para corrigir.</p>':'');
}
function doneView(s){
  var R=s.rec,c=s.cmp,min=Math.max(1,Math.round((R.end-s.t0)/60000)),pr=Object.keys(s.pr||{}),dt='';
  try{dt=new Date(R.d).toLocaleDateString('pt-BR',{day:'numeric',month:'long'})}catch(e){}
  var bx=function(l,v,u){return '<div><p class="mut sm">'+l+'</p><p style="margin-top:3px;white-space:nowrap"><span class="big2">'+v+'</span>'+(u?' <b>'+u+'</b>':'')+'</p></div>'};
  var dl=function(v,u,l,boa){return '<p><span class="n '+(boa?'gt':'')+'" style="font-size:23px">'+(v>0?'+':v<0?'−':'')+fmt(Math.abs(v))+' '+u+'</span><br><span class="mut sm">'+l+'</span></p>'};
  return '<div style="position:relative;padding:22px 4px 0;min-height:172px"><h1 style="font-size:clamp(30px,9.2vw,38px);letter-spacing:-1.5px;line-height:1.02">Treino<br>concluído</h1><p class="w6" style="margin-top:12px">Treino '+esc(R.day)+(dt?', '+dt:'')+'</p><span style="position:absolute;right:0;bottom:-20px">'+catSVG('happy',Math.min(150,Math.round((window.innerWidth||390)*.52-62)))+'</span></div>'+
  crd('<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 10px">'+bx('Volume total',fmt(R.vol),'kg')+bx('Duração',min,'min')+bx('Séries feitas',R.sets)+bx('Do treino planejado',(R.pct==null?100:R.pct)+'%')+'</div>')+
  (c?crd('<b>Comparado ao último Treino '+esc(R.day)+'</b><p class="mut xs" style="margin-top:2px">feito em '+fmtDK(dkey8(c.d))+'</p><div class="row" style="margin-top:10px;gap:28px;align-items:flex-start">'+dl(Math.round(c.vol),'kg','de volume',c.vol>=0)+(c.dur!=null?dl(c.dur,'min','de duração',c.dur<=0):'')+'</div>'):'')+
  (pr.length?crd('<div class="row" style="gap:8px;margin-bottom:2px"><span class="rt">'+I('trophy.f',21)+'</span><h3>Recordes de hoje</h3></div>'+pr.map(function(k){var q=s.pr[k];return '<div class="tb">'+(q.a?th(q):'')+'<b class="grow">'+esc(q.n)+'</b><b class="n nw">'+fmtKg(q.w)+' kg × '+q.r+'</b></div>'}).join(''),'gw'):'')+
  ((R.out&&R.out.length)?'<p class="nota" style="font-size:14px"><b style="color:var(--fg)">Ficou de fora:</b> '+esc(R.out.join(', '))+'.</p>':'')+'<p class="nota" style="font-size:14px">As cargas que você usou viram a base da sugestão do próximo treino.</p><div style="margin-top:18px">'+btn('Voltar ao plano','endsession',{c:'pri lg'})+'</div>';
}
function restView(s){
  var R=UI.rest,left=Math.max(0,Math.ceil((R.end-Date.now())/1000)),k=R.k,q=k&&s.logs[k.e]&&s.logs[k.e][k.i],kr=q&&rx(s.items[k.e]),r=rx(s.items[s.e]),msg='';
  if(q&&q.f&&q.w>0){var mesmo=k.e===s.e,nw=mesmo?wAgora(s,s.e,r):nextW(kr);msg=(mesmo?'Próxima série com ':'No próximo treino: ')+num1(nw)+' kg'+(kr.h?' em cada mão':'')+'.'}
  var ond='<path d="M0 12C60 -2 120 -2 180 12S300 26 360 12S480 -2 540 12S660 26 720 12V30H0Z" fill="FILL"/>',sv=function(c,f){return '<svg class="'+c+'" viewBox="0 0 720 30" preserveAspectRatio="none" aria-hidden="true">'+ond.replace('FILL',f)+'</svg>'};
  return '<div class="rest" role="alertdialog" aria-label="Descanso"><div class="onda" id="onda" style="transform:translateY('+ondaY()+'%)" aria-hidden="true">'+sv('o2','#ef6a50')+sv('o1','#f25a40')+'</div><div class="restc">'+
  '<div class="bt" style="padding:0 6px"><b>Descanso</b><span class="mut sm" style="font-weight:500">Treino '+Math.round(pctNow(s))+'%</span></div>'+
  '<p class="rt0" id="rt" role="timer" style="padding:0 4px">'+fmtT(left)+'</p>'+
  (R.pr?'<p class="row" style="font:700 17px/1.2 var(--fw);gap:8px;padding:0 6px"><span class="rt">'+I('trophy.f',20)+'</span><span>Novo recorde: '+esc(R.pr)+'</span></p>':'')+
  '<div style="flex:1 1 24px;min-height:16px"></div>'+
  (q&&q.w>0?'<div class="gb crd" style="margin:0 0 12px"><p class="w6" style="margin-bottom:11px">Como foi a série?</p><div class="row" style="gap:8px">'+[['l','Leve'],['m','Na medida'],['p','Pesada']].map(function(o){return '<button class="ef'+(q.f===o[0]?' on':'')+'" aria-pressed="'+(q.f===o[0])+'" data-a="efs" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>'+(msg?'<p class="sm" style="margin-top:10px" role="status">'+msg+'</p>':'')+'</div>':'')+
  '<div class="gb crd" style="margin:0;border-radius:36px"><p class="sm w6">'+esc(R.next)+'</p>'+(/^Próxima/.test(R.next)?'<p style="font:800 21px/1.2 var(--fw);margin-top:2px;letter-spacing:-.4px">'+esc(r.n)+'</p>':'')+
  '<div style="margin:6px 0 14px;display:flex;justify-content:center">'+fig(r.a,r.g,290,150,{s:document.documentElement&&temaClaro()?'l':'r',l:1})+'</div>'+
  '<div class="row" style="gap:8px"><button class="alt2" data-a="restsub" aria-label="Tirar 15 segundos">−15 s</button>'+btn('Pular descanso','restskip',{c:'lg clr'})+'<button class="alt2" data-a="restadd" aria-label="Somar 15 segundos">+15 s</button></div></div></div></div>';
}
function temaClaro(){var v=document.documentElement.getAttribute('data-theme');if(v)return v==='light';try{return matchMedia('(prefers-color-scheme: light)').matches}catch(e){return false}}
/* altura da onda: cheia no começo do descanso, vazia no fim */
function ondaY(){var R=UI.rest;if(!R)return 100;var t=Math.max(1,R.tot||90000),f=Math.max(0,Math.min(1,(R.end-Date.now())/t));return (92-f*56).toFixed(1)}
function quitHTML(){
  var s=UI.session,n=Object.keys(s.logs).reduce(function(a,k){return a+(s.logs[k]||[]).length},0);
  return sht('Encerrar o treino?','Você fez '+n+(n===1?' série':' séries')+' e está em '+Math.round(pctNow(s))+'% do treino. O que já foi feito fica salvo.')+'<div class="stack">'+btn('Encerrar e salvar','quitok',{c:'pri lg'})+btn('Continuar treinando','close')+'</div>';
}
/* desenho das anilhas de um lado da barra */
function barraSVG(f){
  var C={25:['#ff8f7a','#c81e1e',138,30],20:['#8fc4ff','#123f9e',138,30],15:['#ffe58a','#c08a06',120,26],10:['#8ef0b4','#14743f',104,24],5:['#ffffff','#a49ca0',80,18],2.5:['#ff9a86','#a3202a',62,14],1.25:['#d9d2d4','#7d757a',48,11]},x=129,d='',s='',vis=f.p.slice(0,8);
  vis.forEach(function(p,i){var c=C[p],id='pl'+(GID++);if(!c)return;d+='<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient>';
    s+='<rect x="'+x+'" y="'+(75-c[2]/2)+'" width="'+c[3]+'" height="'+c[2]+'" rx="'+Math.min(10,c[3]/2.6)+'" fill="url(#'+id+')"/>'+(c[3]>=18?'<text x="'+(x+c[3]/2)+'" y="80" text-anchor="middle" style="font:800 14px var(--fn)" fill="'+(p===5||p===15||p===10?'#1b1214':'#fff')+'">'+p+'</text>':'');x+=c[3]+2});
  return '<svg viewBox="0 0 338 150" width="100%" style="display:block;margin-top:10px" aria-hidden="true"><defs><linearGradient id="brm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3eff0"/><stop offset=".45" stop-color="#a49ca0"/><stop offset="1" stop-color="#5a5357"/></linearGradient>'+d+'</defs><rect x="0" y="70" width="120" height="10" fill="url(#brm)"/><rect x="124" y="65" width="'+Math.min(206,Math.max(150,x-100))+'" height="20" rx="6" fill="url(#brm)"/><rect x="116" y="56" width="11" height="38" rx="4" fill="url(#brm)"/>'+s+(vis.length?'<rect x="'+x+'" y="54" width="16" height="42" rx="6" fill="url(#brm)"/>':'')+'</svg>';
}
/* diferença para o último treino com a mesma letra */
function cmpUlt(rec){
  var o=(S.sessions||[]).filter(function(x){return x&&x.day===rec.day&&x.d<rec.d&&x.vol!=null})[0];if(!o)return null;
  return {d:o.d,vol:(rec.vol||0)-(+o.vol||0),dur:o.dur>0?Math.round(rec.dur/60000)-Math.round(o.dur/60000):null};
}
/* ---------- Hoje ---------- */
function weekRow(){
  var w0=wkStart(Date.now()),D={},hj=(new Date().getDay()+6)%7;S.sessions.forEach(function(x){if(x&&x.d>=w0)D[(new Date(x.d).getDay()+6)%7]=D[(new Date(x.d).getDay()+6)%7]||x.day||'✓'});
  return '<div class="wk">'+DIAS.map(function(l,i){var dt=new Date(w0);dt.setDate(dt.getDate()+i);return '<div><span class="wl">'+l+'</span><span class="wd'+(D[i]?' on':'')+(i===hj?' td':'')+'"'+(D[i]?' aria-label="Treino '+esc(D[i])+' feito"':'')+'>'+(D[i]?esc(String(D[i]).slice(0,2)):dt.getDate())+'</span></div>'}).join('')+'</div>';
}
function faltaSem(){
  var pp=mapaPlano(),sw=mapaSemana();return MAPA_G.filter(function(g){return pp[g]>0&&!(sw.vol[g]>0)});
}
function avisoRede(){
  if(!S.cloud&&!S.uid)return '';
  var q=outCount(),nq=q?(q===1?' 1 alteração esperando.':' '+q+' alterações esperando.'):'';
  if(!online())return crd('<div class="row" style="align-items:flex-start;gap:13px">'+pc('cloud-check.f')+'<div class="grow"><b>Sem internet agora</b><p class="mut sm" style="margin-top:3px">O app segue salvando neste aparelho e envia quando a conexão voltar.'+nq+'</p></div></div>','gl','padding:16px');
  if(UI.sync==='off')return crd('<div class="row" style="align-items:flex-start;gap:13px">'+pc('warning-circle.f')+'<div class="grow"><b>Não consegui falar com a nuvem</b><p class="mut sm" style="margin-top:3px">O app segue salvando neste aparelho.'+nq+'</p></div></div><div style="margin-top:12px">'+btn('Tentar de novo','syncretry',{c:'s'})+'</div>','gl','padding:16px');
  if(UI.sync==='choose')return acctCard(false);
  return '';
}
function gymResumo(){
  try{var r=gymRows().rows[0];if(!r)return 'Mapa, horários e Wellhub';return 'A mais perto está a '+fmtKm(r.d)+(r.now?(r.now.open?', aberta agora':', fechada agora'):'')}catch(e){return 'Mapa, horários e Wellhub'}
}
/* ---------- Mapa dos músculos ---------- */
function heatCls(t){return t>0?'h'+Math.max(1,Math.min(10,Math.round(t*10))):'h0'}
function mapaView(){
  var pp=mapaPlano(),sw=mapaSemana(),hp=heatOf(pp),hs=heatOf(sw.vol),side=UI.mapSide||'f',noPlano=MAPA_G.filter(function(g){return pp[g]>0});
  if(!noPlano.length)return crd('<p class="mut">Monte um treino para ver quais músculos ele trabalha.</p><div style="margin-top:12px">'+btn('Ir para o Treino','tab',{v:'treino',c:'pri'})+'</div>');
  var ord=noPlano.slice().sort(function(a,b){return pp[b]-pp[a]}),fora=MAPA_G.filter(function(g){return !(pp[g]>0)}),mais=ord.slice(0,2),menos=fora.length?[]:ord.slice(-2).reverse(),faltou=sw.n?faltaSem():[];
  var lab=side==='f'?'de frente':'de costas',nf=function(v){return v>=.5?String(Math.round(v)):'0'};
  return crd(seg([['f','Frente'],['b','Costas']],side,'mapside','Lado do corpo')+'<div class="corpos"><figure>'+bodySVG(side,hp,'Plano da semana, '+lab)+'<b style="display:block;margin-top:10px">Seu plano</b><span class="mut sm">o treino montado</span></figure><figure>'+bodySVG(side,hs,'Feito nesta semana, '+lab)+'<b style="display:block;margin-top:10px">Esta semana</b><span class="mut sm">'+(sw.n?'carga e repetições feitas':'nenhum treino ainda')+'</span></figure></div><div class="leg"><span class="mut sm">pouco</span><i></i><span class="mut sm">muito</span></div>','gw')+
  lst([faltou.length?rw('','Ainda falta nesta semana',nomesG(faltou)):'',rw('','Mais trabalhado no plano',nomesG(mais)),fora.length?rw('','Fora do plano',nomesG(fora)):rw('','Menos trabalhado no plano',nomesG(menos))])+
  crd('<h3 style="margin-bottom:6px">Séries por músculo</h3><div class="mt mut sm" style="min-height:26px"><b style="font-weight:500">Músculo</b><span>Plano</span><span>Semana</span></div>'+MAPA_G.slice().sort(function(a,b){return (pp[b]||0)-(pp[a]||0)}).map(function(g){return '<div class="mt"><b>'+GL[g]+'</b><span class="n">'+nf(pp[g])+'</span><span class="n'+(sw.ser[g]>=.5?'':' rt')+'">'+nf(sw.ser[g])+'</span></div>'}).join(''),'gl','padding-bottom:6px')+
  '<p class="nota">Séries por semana. Exercícios compostos contam em parte para os músculos de apoio, como o tríceps no supino.</p>';
}
/* ---------- Progresso ---------- */
function calCard(){
  var now=new Date(),off=UI.cm||0,m0=new Date(now.getFullYear(),now.getMonth()-off,1),y=m0.getFullYear(),mo=m0.getMonth(),n=new Date(y,mo+1,0).getDate(),lead=(m0.getDay()+6)%7,D={},ss=S.sessions,hj=dkey8(Date.now()),i,h='';
  ss.forEach(function(x){if(!x||!x.d)return;var k=dkey8(x.d);(D[k]=D[k]||[]).push(x)});
  var ult=ss.length?ss[ss.length-1].d:Date.now(),antes=m0.getTime()>ult,l0=ss[0],dd=l0?Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(new Date(l0.d).getFullYear(),new Date(l0.d).getMonth(),new Date(l0.d).getDate()))/864e5):null;
  for(i=0;i<lead;i++)h+='<span></span>';
  for(i=1;i<=n;i++){var k=y+'-'+('0'+(mo+1)).slice(-2)+'-'+('0'+i).slice(-2),x=D[k],c=k===hj?' hj':'';
    h+=x?'<button data-a="ses" data-v="'+x[0].d+'" aria-label="Dia '+i+', Treino '+esc(x[0].day||'')+'. Ver o que fez"><b class="'+c.trim()+'">'+esc(String(x[0].day||'✓').slice(0,2))+'</b></button>':'<span>'+(c?'<span class="hj">'+i+'</span>':i)+'</span>'}
  var nm=MESES[mo];
  return crd('<div class="bt" style="margin-bottom:10px"><h3>'+nm.charAt(0).toUpperCase()+nm.slice(1)+(y!==now.getFullYear()?' de '+y:'')+'</h3><span class="row" style="gap:6px">'+cir('caret-left','calm','Mês anterior',{v:1,is:16,off:!antes})+cir('caret-right','calm','Próximo mês',{v:-1,is:16,off:off<=0})+'</span></div><div class="cal">'+DIAS.map(function(d){return '<span class="h">'+d+'</span>'}).join('')+h+'</div>'+
    '<p class="mut sm" style="margin-top:8px">'+(dd==null?'Conclua um treino guiado e o dia aparece marcado aqui.':(dd===0?'Você treinou hoje.':dd===1?'1 dia desde o último treino.':dd+' dias desde o último treino.')+' Toque num dia para ver o que fez.')+(ss.length>=30?' O calendário mostra os 30 últimos treinos.':'')+'</p>');
}
function geralView(){
  var s=S.sessions,st=stats(),meta=(S.profile&&S.profile.dias)||3,dv=st.pvol>0?Math.round((st.vol-st.pvol)/st.pvol*100):null,mx=Math.max(1,meta,Math.max.apply(null,st.weeks.map(function(w){return w.n}))),w0=wkStart(Date.now());
  var h=crd('<div class="bt"><div><p class="mut sm">Sequência</p><p style="white-space:nowrap"><span class="n" style="font-size:58px;line-height:1;letter-spacing:-2px">'+st.streak+'</span> <b style="font-size:17px">'+(st.streak===1?'semana':'semanas')+'</b></p><p class="mut sm">'+(st.streak===1?'com treino':'seguidas com treino')+'</p></div><div style="flex:none">'+anel(st.wk/meta,112,'red','<span class="n" style="font-size:24px;line-height:1.1">'+st.wk+'<span class="mut" style="font:600 14px var(--ft)">/'+meta+'</span></span><span class="mut" style="font-size:11.5px">na semana</span>',13)+'</div></div>','gw')+
  '<div class="kp">'+kpi('Volume da semana',st.vol?fmt(st.vol):'–','kg',dv==null?'<span class="mut">carga × repetições</span>':'<span class="'+(dv>=0?'gt w6':'mut')+'">'+(dv>=0?'+':'−')+Math.abs(dv)+'% sobre a anterior</span>')+kpi('Maior carga',st.pr?num1(st.pr.w):'–','kg','<span class="mut">'+(st.pr?esc(st.pr.n):'registre uma série com carga')+'</span>')+kpi('Séries na semana',st.sets||'–')+kpi('Duração média',st.avgDur||'–','min')+'</div>'+
  calCard()+
  crd('<h3>Treinos por semana</h3><div class="wkb" style="margin-top:10px">'+st.weeks.map(function(w,i){var d=new Date(w0-(3-i)*7*864e5+36e5*12);return '<div><b class="n">'+w.n+'</b><i class="'+(w.cur?'rs':'gs')+'" style="height:'+Math.max(6,Math.round(w.n/mx*66))+'px"></i><span class="mut xs">'+(w.cur?'esta':('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2))+'</span></div>'}).join('')+'</div>')+sumCard();
  if(!s.length)return h+'<div class="sec"><h3>Treinos feitos</h3></div>'+crd('<p class="mut">Conclua um treino guiado e ele aparece aqui.</p>','gl','margin-top:10px');
  var vis=UI.hall?s:s.slice(0,6);
  return h+'<div class="sec"><h3>Treinos feitos</h3><span class="mut sm">'+s.length+(s.length===1?' registrado':' registrados')+'</span></div>'+lst(vis.map(function(x){return rw(ltr(x.day||'✓'),esc(x.t||x.day),esc(fmtD(x.d).replace('.',''))+', '+x.sets+' séries, '+fmt(x.vol||0)+' kg',{a:'ses',v:x.d})}),'gl','margin-top:10px')+(s.length>6?'<div style="margin-top:12px">'+btn(UI.hall?'Mostrar menos':'Ver os '+s.length+' treinos','hall')+'</div>':'');
}
function sesHTML(m){
  var x=S.sessions.filter(function(q){return String(q.d)===String(m.d)})[0];if(!x)return sht('Treino')+'<p class="mut">Não achei esse treino neste aparelho.</p>';
  var dia=dkey8(x.d),ir=S.sessions.filter(function(q){return dkey8(q.d)===dia}),dt='';try{dt=new Date(x.d).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}catch(e){}
  var bx=function(v,l){return '<p><span class="n" style="font-size:23px">'+v+'</span><br><span class="mut sm">'+l+'</span></p>'};
  return sht(esc(x.t||'Treino '+x.day),'Treino '+esc(x.day)+(dt?', '+esc(dt):''))+(ir.length>1?'<div style="margin-bottom:12px">'+pick2(ir.map(function(q){return [q.d,'Treino '+esc(q.day)]}),function(v){return String(v)===String(x.d)},'ses','Treinos do dia')+'</div>':'')+
  ent('<div class="bt" style="align-items:flex-start">'+bx(x.sets,'séries')+bx(fmt(x.vol||0)+' kg','volume')+(x.dur>0?bx(Math.max(1,Math.round(x.dur/60000))+' min','duração'):'')+'</div>','gw','margin-top:0;padding:14px 18px')+
  ent((x.ex||[]).map(function(e){var b=EXBY[e.id],ku=e.u||(b?tk({ex:e.id}):''),un=ku==='s'?' s':ku==='min'?' min':'';return '<div class="tb">'+(b?th(b):'')+'<div class="grow"><b>'+esc(e.n)+'</b><p class="mut sm" style="margin-top:1px">'+(e.s||[]).map(function(q){return esc(setTxt(q,un))}).join(', ')+'</p></div></div>'}).join('')||'<p class="mut sm">Sem séries registradas.</p>','gs','padding:4px 15px')+
  (x.pct!=null&&x.pct<100?'<p class="nota">'+x.pct+'% do treino planejado'+(x.out&&x.out.length?'. Ficou de fora: '+esc(x.out.join(', ')):'')+'.</p>':'');
}
function sumHTML(){
  var off=UI.sm||0,now=new Date(),d=new Date(now.getFullYear(),now.getMonth()-off,1);
  return sht('Resumo do mês')+(UI.sumUrl?'<img class="sumimg" src="'+UI.sumUrl+'" alt="Resumo de '+MESES[d.getMonth()]+'">':'<p class="mut">'+(UI.sumErr?'Nenhum treino registrado neste mês.':'Preparando a imagem…')+'</p>')+'<div style="margin-top:18px">'+seg([[0,'Este mês'],[1,'Mês passado']],off,'smon','Mês')+'</div>'+
  (UI.sumUrl?'<div class="two" style="margin-top:14px">'+btn('Compartilhar','sumshare',{c:'pri',i:'share-network',is:19})+'<a class="btn" href="'+UI.sumUrl+'" download="meu-treino-'+(d.getMonth()+1)+'-'+d.getFullYear()+'.png">'+I('download-simple',19)+'<span>Baixar</span></a></div>':'')+errP()+'<p class="nota" style="margin:12px 4px 0">A imagem é feita aqui no celular e não vai para nenhum servidor.</p>';
}
/* imagem do mês, desenhada no próprio celular */
function sumGo(){
  var d=new Date(),off=UI.sm||0;d=new Date(d.getFullYear(),d.getMonth()-off,1);
  UI.sumUrl=null;UI.sumErr=!monthStats(d.getFullYear(),d.getMonth()).n;UI.modal={t:'sum'};render();if(UI.sumErr)return;
  var fs=document.fonts&&document.fonts.load?Promise.all(["800 96px 'MT Wide'","700 72px 'MT Wide'","800 96px 'MT Num'","600 40px 'MT Text'","500 40px 'MT Text'"].map(function(f){return document.fonts.load(f)})).catch(function(){}):Promise.resolve();
  var gato=new Promise(function(ok){try{var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(catSVG('happy',580));setTimeout(function(){ok(null)},1500)}catch(e){ok(null)}});
  return Promise.all([gato,fs]).then(function(r){if((UI.sm||0)!==off)return;UI.sumUrl=sumDraw(r[0]);if(!UI.sumUrl)UI.err='Não consegui gerar a imagem neste celular.';if(UI.modal&&UI.modal.t==='sum')render()});
}
function cargasView(){
  var ids=histIds();
  if(!ids.length)return crd('<h3>Evolução por exercício</h3><p class="mut sm" style="margin-top:6px">Conclua séries com carga e o gráfico de cada exercício aparece aqui, com o seu recorde.</p>');
  var id=ids.indexOf(UI.hx)>=0?UI.hx:ids[0],L=S.last[id],a=L.h,d=a.length>1?a[a.length-1][1]-a[0][1]:0,b=EXBY[id],rec=ids.filter(function(k){return S.last[k].pw!=null}),vis=UI.recall?rec:rec.slice(0,8);
  return '<label class="in" style="margin-top:12px;border-radius:26px">'+sel('hx-sel',ids.map(function(k){return [k,exName(k)]}),id,'Exercício')+I('caret-down',16)+'</label>'+
  crd('<div class="row" style="align-items:flex-end"><div class="grow"><p class="mut sm">Recorde</p><p style="font:800 42px/1.05 var(--fn);letter-spacing:-1.6px;white-space:nowrap">'+fmtKg(L.pw)+' kg</p><p class="mut sm">'+L.pr+(L.pr===1?' repetição':' repetições')+', em '+fmtDK(L.pd)+'</p></div>'+(b?fig(b.a,b.g,132,92,{min:1}):'')+'</div>'+
  (a.length>1?exChart(L,186)+'<p style="margin-top:12px"><b class="'+(d>=0?'gt':'')+'">'+fmtDelta(d)+'</b> desde o primeiro, em '+a.length+' treinos registrados</p>':'<p class="mut sm" style="margin-top:12px">Faça este exercício mais uma vez para ver o gráfico.</p>'),'gw')+
  '<div class="sec"><h3>Recordes por exercício</h3></div>'+lst(vis.map(function(k){var q=S.last[k],e=EXBY[k];return rw(e?th(e):'',esc(exName(k)),'em '+fmtDK(q.pd),{a:'hx',id:k,r:'<b class="n nw">'+fmtKg(q.pw)+' kg × '+q.pr+'</b>'})}),'gl','margin-top:10px')+(rec.length>8?'<div style="margin-top:12px">'+btn(UI.recall?'Mostrar menos':'Ver os '+rec.length+' exercícios','recall')+'</div>':'');
}
/* ---------- Corpo: peso, medidas e fotos ---------- */
var MEDS=[['braco','Braço'],['peito','Peito'],['cintura','Cintura'],['quadril','Quadril'],['coxa','Coxa'],['pant','Panturrilha']];
/* dono das medidas e fotos neste celular: conta + perfil */
function cid(p){var u=lsAll().syncedUid;return (u?u+':':'')+(p||S.pid)}
function haQuanto(k){var d=Math.max(0,Math.round((new Date(todayKey()+'T12:00:00')-new Date(k+'T12:00:00'))/864e5));return d<1?'hoje':d<14?'em '+d+(d===1?' dia':' dias'):d<60?'em '+Math.round(d/7)+' semanas':'em '+Math.round(d/30.4)+' meses'}
function corpoView(){
  var p=S.profile||{},W_=S.wt,n=W_.length,l=W_[n-1],imc=imcInfo(p),a=W_.slice(-30),mn=n?Math.min.apply(null,W_.map(function(x){return x.w})):0,mx=n?Math.max.apply(null,W_.map(function(x){return x.w})):0,ult=W_.slice().reverse().slice(0,7);
  var h=crd('<div class="row" style="align-items:flex-end"><div class="grow"><p class="mut sm">Peso</p><p style="font:800 42px/1.05 var(--fn);letter-spacing:-1.6px;white-space:nowrap">'+fmtKg(l?l.w:p.peso||0)+' kg</p><p class="mut sm">'+(imc?'IMC '+String(imc.v).replace('.',',')+(imc.c?', '+imc.c:''):'')+(n>1?(imc?', ':'')+fmtDelta(l.w-W_[0].w)+' desde '+fmtDK(W_[0].d):'')+'</p></div>'+btn('Registrar','peso',{c:'pri s auto',i:'plus',is:16})+'</div>'+
  (a.length>1?graf(a.map(function(x){return x.w}),{h:146,l:'Evolução do peso',f:function(v){return fmtKg(v)+' kg'}})+'<div class="bt mut xs" style="margin-top:7px"><span>Mínimo '+fmtKg(mn)+' kg</span><span>Máximo '+fmtKg(mx)+' kg</span></div>':'<p class="mut sm" style="margin-top:12px">Cada vez que o peso mudar, o app guarda a data e o gráfico aparece aqui.</p>'),'gw');
  if(n>1)h+=crd(ult.slice(0,6).map(function(x,i){var pv=ult[i+1];return '<div class="ln"><span class="mut">'+fmtDK(x.d)+'</span><b>'+fmtKg(x.w)+' kg</b><span class="mut" style="min-width:64px;text-align:right">'+(pv?fmtDelta(x.w-pv.w):'')+'</span></div>'}).join(''),'gl','padding:5px 18px');
  if(!window.MTCorpo)return h;
  var M=MTCorpo.medidas(cid()),tem=MEDS.filter(function(k){return M[k[0]]&&M[k[0]].length});
  h+=crd('<div class="bt"><h3>Medidas</h3><button class="lk" data-a="med">'+(tem.length?'Registrar':'Começar')+'</button></div>'+(tem.length?tem.map(function(k){var v=M[k[0]],q=v[v.length-1],f=v[0],df=Math.round((q[1]-f[1])*10)/10;return '<div class="ln"><span>'+k[1]+'</span><span><b class="n">'+num1(q[1])+' cm</b>'+(v.length>1?' <span class="mut sm" style="margin-left:8px">'+(df>0?'+':df<0?'−':'')+num1(Math.abs(df))+' '+haQuanto(f[0])+'</span>':'')+'</span></div>'}).join(''):'<p class="mut sm" style="margin-top:6px">Anote braço, peito, cintura e outras medidas para ver a mudança que a balança não mostra.</p>'),'gl',tem.length?'padding-bottom:8px':'');
  var F=UI.ft&&UI.ft.pid===cid()?UI.ft.l:null;if(!F)setTimeout(ftLoad,0);
  var vis=F?(UI.ftall?F:F.slice(-3)):[];
  h+=crd('<div class="bt" style="margin-bottom:'+(vis.length?12:6)+'px"><h3>Fotos</h3>'+(F&&F.length>3?'<button class="lk" data-a="ftall">'+(UI.ftall?'Mostrar menos':'Ver as '+F.length)+'</button>':'')+'</div>'+
    (vis.length?'<div class="fts">'+vis.map(function(f){return '<button data-a="foto" data-id="'+esc(f.id)+'" aria-label="Foto de '+fmtDK(f.d)+'"><img class="ft" src="'+f.url+'" alt=""><span class="mut xs" style="display:block;margin-top:6px;text-align:center">'+fmtDK(f.d)+'</span></button>'}).join('')+'</div>':'<p class="mut sm">Tire uma foto por mês, no mesmo lugar e com a mesma luz, e compare lado a lado.</p>')+
    '<div class="two" style="margin-top:12px">'+(F&&F.length>1?btn('Comparar','fcmp',{i:'images.f',is:19}):'')+'<label class="btn" tabindex="0">'+I('camera',19)+'<span>'+(UI.ftbusy?'Salvando…':'Nova foto')+'</span><input id="ft-file" type="file" accept="image/*" hidden></label></div>');
  return h+(UI.ftmsg?'<p class="warnp" role="alert" style="margin:12px 6px 0">'+esc(UI.ftmsg)+'</p>':'')+'<p class="nota">Medidas e fotos ficam só neste celular. Não vão para a nuvem nem para a sua IA. Se o app for desinstalado ou os dados dele forem limpos, elas se perdem. O backup leva as medidas, mas não as fotos.</p>';
}
function ftLoad(){var pid=cid();if(!window.MTCorpo||UI.ftld)return;UI.ftld=1;MTCorpo.fotos(pid).then(function(l){UI.ftld=0;UI.ft={pid:pid,l:l};if(!UI.session&&!UI.rest&&UI.tab==='hist'&&UI.pt==='corpo')render()}).catch(function(){UI.ftld=0;UI.ft={pid:pid,l:[]};UI.ftmsg='Este navegador não deixou abrir as fotos guardadas.';if(UI.tab==='hist'&&UI.pt==='corpo'&&!UI.modal)render()})}
function pesoHTML(m){return sht('Peso de hoje')+fld('','<input id="wt-new" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="'+esc(S.profile&&S.profile.peso||'')+'" aria-label="Peso em kg">',{u:'kg',bad:m.err})+'<div style="margin-top:14px">'+btn('Salvar','wtadd',{c:'pri lg'})+'</div><p class="nota" style="margin:12px 4px 0">O peso muda o IMC, as metas da dieta e a carga sugerida de quem está começando.</p>'}
function medHTML(m){
  var M=MTCorpo.medidas(cid());
  return sht('Medidas de hoje','Em centímetros. Preencha só as que mediu.')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 10px">'+MEDS.map(function(k){var v=M[k[0]],q=v&&v[v.length-1];return fld(k[1],'<input id="md-'+k[0]+'" type="number" inputmode="decimal" min="10" max="250" step="0.1" value="'+(q&&q[0]===todayKey()?q[1]:'')+'" placeholder="'+(q?num1(q[1]):'')+'">',{u:'cm'})}).join('')+'</div>'+'<p class="warnp" id="med-err" role="alert" style="margin:12px 4px 0"></p><div style="margin-top:16px">'+btn('Salvar','medsave',{c:'pri lg'})+'</div>'+
  (Object.keys(M).length?'<div style="margin-top:4px">'+btn(m.ask?'Toque de novo para apagar todas':'Apagar as medidas','meddel',{c:'ghost'})+'</div>':'')+'<p class="nota" style="margin:10px 4px 0">Ficam só neste celular.</p>';
}
function fotoHTML(m){
  var f=((UI.ft&&UI.ft.l)||[]).filter(function(x){return x.id===m.id})[0];if(!f)return sht('Foto')+'<p class="mut">Não achei essa foto.</p>';
  return sht('Foto de '+fmtDK(f.d))+'<img class="ftg" src="'+f.url+'" alt="Foto do corpo em '+fmtDK(f.d)+'"><div style="margin-top:12px">'+(m.ask?'<p class="sm w6" style="margin:0 4px 10px">Apagar esta foto? Não dá para desfazer.</p><div class="two">'+btn('Apagar','fotodel',{id:f.id,c:'pri'})+btn('Manter','fotono')+'</div>':btn('Apagar foto','fotoask',{c:'ghost',i:'trash'}))+'</div>';
}
function fcmpHTML(m){
  var F=(UI.ft&&UI.ft.l)||[],get=function(id){return F.filter(function(x){return x.id===id})[0]},a=get(m.a)||F[0],b=get(m.b)||F[F.length-1];if(!a||!b)return sht('Comparar');
  var col=function(f,k,l){return '<div><img class="ft" src="'+f.url+'" alt="Foto de '+fmtDK(f.d)+'"><span class="in" style="margin-top:8px;min-height:46px">'+sel('fc-'+k,F.map(function(x){return [x.id,fmtDK(x.d)+'/'+x.d.slice(2,4)]}),f.id,l)+I('caret-down',15)+'</span></div>'};
  return sht('Comparar',haQuanto(a.d)===haQuanto(b.d)&&a.d===b.d?'':Math.abs(Math.round((new Date(b.d)-new Date(a.d))/864e5))+' dias entre as duas')+'<div class="two">'+col(a,'a','Primeira foto')+col(b,'b','Segunda foto')+'</div>';
}
/* ---------- Dieta ---------- */
function varKcal(V){return V.meals.reduce(function(a,m){return a+m.items.reduce(function(b,x){return b+x.k},0)},0)}
function varSeg(dt,vi){return dt.variants.length<2?'':dt.variants.length<=3?seg(dt.variants.map(function(v,i){return [i,esc(v.name)]}),vi,'dvar','Opções da dieta'):pick2(dt.variants.map(function(v,i){return [i,esc(v.name)]}),function(i){return i===vi},'dvar','Opções da dieta')}
function cardapioHTML(m){
  var dt=S.nut.diet;if(!dt)return sht('Cardápio')+'<p class="mut">Nenhuma dieta salva.</p>';
  var vi=Math.min(UI.dv||0,dt.variants.length-1),V=dt.variants[vi],prox=mealKey(''),dm=defMeal();
  return sht('Cardápio',esc(dt.title)+', '+fmt(varKcal(V))+' kcal')+varSeg(dt,vi)+okP(m.msg)+V.meals.map(function(x,mi){var ks=x.items.reduce(function(a,b){return a+b.k},0),ag=UI.nd===0&&mealKey(x.name)===dm;
    return ent('<div class="bt" style="margin-bottom:4px"><h3>'+esc(x.name)+'</h3><span class="mut sm nw">'+(x.time?esc(x.time)+', ':'')+fmt(ks)+' kcal</span></div>'+x.items.map(function(y){return '<div class="bt" style="padding:5px 0"><span>'+esc(y.n)+(y.q?' <span class="mut sm">'+esc(y.q)+'</span>':'')+'</span><span class="mut sm">'+fmt(y.k)+'</span></div>'}).join('')+'<div style="margin-top:9px">'+btn('Registrar esta refeição','regmeal',{v:mi,c:'s'+(ag?' pri':'')})+'</div>',ag?'gw':'gs',mi?'':'margin-top:14px')}).join('')+
  (dt.note?'<p class="nota" style="margin:14px 4px 0">'+esc(dt.note)+'</p>':'')+'<div class="stack" style="margin-top:12px">'+btn('Remontar pelo app','gendiet')+(S.sample?btn('Pedir ajuste ao Claude','askdiet'):'')+'</div>';
}
/* ---------- Perfil e telas de dentro ---------- */
var OBJ=[['hip','Ganhar massa (hipertrofia)'],['forca','Ganhar força'],['emag','Emagrecer'],['saude','Saúde e condicionamento']],NIV=[['ini','Iniciante'],['int','Intermediário'],['avc','Avançado']];
function contaSub(){var q=outCount();return !S.cloud?'Entre para salvar na nuvem':UI.sync==='choose'?'<span class="rt">Escolha quais dados manter</span>':UI.sync==='off'?(online()?'Sem falar com a nuvem agora':'Sem internet agora'):UI.sync==='on'?(q?q+(q===1?' alteração':' alterações')+' esperando para enviar':'Treinos salvos na nuvem'):'Conferindo seus dados…'}
function pbad(f){return UI.pfBad&&UI.pfBad[f]||''}
/* seletor de botões que guarda o valor num campo escondido */
function segf(id,l,v,lab,op){return '<input type="hidden" id="'+id+'" value="'+esc(v)+'">'+(op?'<div class="col" style="gap:8px" role="group" aria-label="'+esc(lab)+'" data-for="'+id+'">'+l.map(function(o){var on=String(o[0])===String(v);return '<button type="button" class="op'+(on?' on':'')+'" style="min-height:50px;font-size:15.5px" data-a="pfset" data-t="'+id+'" data-v="'+o[0]+'" aria-pressed="'+on+'"><span class="grow">'+o[1]+'</span>'+I('check-circle.f',22).replace('class="ic"','class="ic"'+(on?'':' hidden'))+'</button>'}).join('')+'</div>':
  '<div data-for="'+id+'">'+seg(l,v,'pfset',lab,'data-t="'+id+'"')+'</div>')}
function pfRaw(){
  var g=function(i,d){var e=$('#'+i);return e?e.value:d},p0=S.profile||{};
  return {nome:g('pf-nome',''),sexo:g('pf-sexo','M'),nasc:String(g('pf-nasc','')).trim(),peso:g('pf-peso',''),alt:g('pf-alt',''),obj:g('pf-obj','hip'),nivel:g('pf-nivel','ini'),dias:g('pf-dias','3'),tempo:g('pf-tempo','60'),local:g('pf-local','gym'),copo:g('pf-copo','250'),foco:(p0.foco||[]).slice(0,2),lim:p0.lim||[],maq:p0.maq||'',cardio:p0.cardio||'auto',ref:+(p0.ref||4),rest:p0.rest||[],econ:!!p0.econ};
}
var DIAS_T={2:'treinos A e B',3:'treinos A, B e C',4:'treinos A, B, C e D',5:'treinos A, B, C, D e E',6:'treinos de A a F'};
function perfilForm(first){
  var p=S.profile||{sexo:'M',peso:75,alt:175,obj:'hip',nivel:'ini',dias:3,tempo:60,local:'gym'};
  if(UI.pf)p=Object.assign({},p,UI.pf);
  var imc=+p.peso>0&&+p.alt>0?(p.peso/Math.pow(p.alt/100,2)).toFixed(1).replace('.',','):'',wiz=first&&S.cloud,id=ageFrom(p.nasc),h='<div class="'+(wiz?'pfwiz'+(UI.pfStep===2?' s2':''):'')+'">';
  if(wiz)h+='<div class="pfs1" style="padding-top:10px">'+pbars(0,2)+'<p class="mut sm" style="margin:-4px 4px 0">Passo 1 de 2</p><h1 style="margin:4px 4px 0">Seus dados</h1><p class="mut" style="margin:8px 4px 0">Só neste primeiro acesso. Com eles o app monta seu treino, a carga inicial e a sua dieta.</p></div>'+
    '<div class="pfs2" style="padding-top:10px">'+pbars(1,2)+'<p class="mut sm" style="margin:-4px 4px 0">Passo 2 de 2</p><h1 style="margin:4px 4px 0">Seu treino</h1><p class="mut" style="margin:8px 4px 0">Conte como você quer treinar. Dá para mudar tudo depois no perfil.</p></div>';
  else h+='<div class="pgh"><h1>'+(first?'Vamos montar seu treino':'Seus dados')+'</h1><p>Seus dados definem exercícios, séries, repetições e a carga inicial sugerida.</p></div>'+(first?acctCard(true):'');
  h+='<div class="gl crd pfs1" style="margin-top:18px">'+fld('Nome (opcional)','<input id="pf-nome" value="'+esc(p.nome||'')+'" autocomplete="off" maxlength="40">')+'<span class="lab">Sexo</span>'+segf('pf-sexo',[['M','Masculino'],['F','Feminino'],['O','Outro']],p.sexo,'Sexo')+
    '<div style="margin-top:16px">'+fld('Data de nascimento','<input id="pf-nasc" type="date" min="1930-01-01" max="'+todayKey()+'" value="'+esc(p.nasc||'')+'">',{bad:pbad('nasc')})+'</div>'+(p.idade||id!=null?'<p class="mut sm" style="margin:7px 6px 0">'+(id!=null?id+' anos, a idade se atualiza sozinha':p.idade+' anos. Informe a data para o app calcular sozinho')+'</p>':'')+
    '<div class="two" style="margin-top:14px">'+fld('Peso','<input id="pf-peso" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="'+esc(p.peso)+'">',{u:'kg',bad:pbad('peso')})+fld('Altura','<input id="pf-alt" type="number" inputmode="numeric" min="120" max="230" value="'+esc(p.alt)+'">',{u:'cm',bad:pbad('alt')})+'</div>'+(imc?'<p class="mut sm" style="margin:9px 6px 0">IMC atual: <b style="color:var(--fg)">'+imc+'</b></p>':'')+'</div>'+
  (wiz?'':'<h2 style="margin:26px 4px 0">Seu treino</h2>')+
  '<div class="gl crd pfs2"'+(wiz?' style="margin-top:18px"':'')+'><span class="lab">Objetivo</span>'+segf('pf-obj',OBJ,p.obj,'Objetivo',1)+'<span class="lab">Nível</span>'+segf('pf-nivel',NIV,p.nivel,'Nível')+'<span class="lab">Dias por semana</span>'+segf('pf-dias',[2,3,4,5,6].map(function(n){return [n,n]}),p.dias,'Dias por semana')+'<p class="mut xs" id="pf-diast" style="margin:6px 6px 0">'+p.dias+' dias: '+(DIAS_T[p.dias]||'')+'</p>'+
    '<span class="lab">Tempo por treino</span>'+segf('pf-tempo',[[45,'45 min'],[60,'60 min'],[90,'90 min']],p.tempo,'Tempo por treino')+'<span class="lab">Onde treina</span>'+segf('pf-local',[['gym','Academia'],['home','Halteres e banco','g15'],['body','Só o corpo']],p.local,'Onde treina')+
    '<div style="margin-top:18px">'+fld('Água por toque','<input id="pf-copo" type="number" inputmode="numeric" min="0" max="2000" step="10" value="'+esc(UI.pf&&'copo' in UI.pf?UI.pf.copo:copoMl())+'">',{u:'ml',bad:pbad('copo')})+'</div><p class="mut xs" style="margin:7px 6px 0">Use o tamanho do seu copo ou garrafa, de 0 a 2000 ml. Com 0, o botão rápido some da tela Hoje.</p></div>'+
  '<p class="nota'+(wiz?' pfs2':'')+'">As cargas são estimativas gerais para a primeira semana. Comece leve, ajuste pela sua sensação e procure um profissional se tiver dor ou lesão.</p>'+errP();
  h+=wiz?'<div class="pfs1" style="margin-top:18px">'+btn('Continuar','pfstep',{v:2,c:'pri lg'})+'<div style="margin-top:4px">'+btn('Entrar com outro e-mail','logout',{c:'ghost'})+'</div></div><div class="pfs2" style="margin-top:18px">'+btn('Montar meu treino','saveprofile',{c:'pri lg',x:'data-gen="1"'})+'<div style="margin-top:4px">'+btn('Voltar','pfstep',{v:1,c:'ghost'})+'</div></div>':
    first?'<div style="margin-top:18px">'+btn('Montar meu treino','saveprofile',{c:'pri lg',x:'data-gen="1"'})+'</div>':
    '<div class="stack" style="margin-top:18px">'+btn('Salvar e remontar o plano','saveprofile',{c:'pri lg',x:'data-gen="1"'})+btn('Salvar só o perfil','saveprofile',{x:'data-gen="0"'})+'</div>';
  return h+'</div>';
}
function contaView(){return '<div class="pgh"><h1>Conta e backup</h1></div>'+acctCard(false)+backupCard()+errP()}
function emailInp(A){return '<div class="in" style="min-height:58px;border-radius:29px;padding:0 20px"><input id="acct-email" type="email" inputmode="email" autocomplete="email" placeholder="seu@email.com" aria-label="Seu e-mail" value="'+esc(A.email||'')+'"></div>'}
function codeInp(A){return '<input id="acct-code" class="codein" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="000000" aria-label="Código de acesso" value="'+esc(A.code||'')+'">'}

/* ---------- Render e eventos ---------- */
/* a tela está livre para ser redesenhada sozinha (dado novo da nuvem)? não, se a pessoa está no meio de algo */
function livre(){var a=document.activeElement;return !UI.session&&!UI.rest&&!UI.modal&&!UI.arrasta&&!(UI.tab==='perfil'&&UI.sub==='dados')&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))}
function render(){
  saveCur();
  var app=$('#app'),h,amb='red',nv=!UI.session&&!!S.profile,was=UI._mt||'',old=$('.sheet')||$('.pag'),top=old?old.scrollTop:0;
  if(UI.session){h=viewSession();if(UI.session.done)amb='grn'}
  else if(sbClient()&&((CONECTAR&&!S.cloud)||(!S.profile&&(!S.cloud||UI.sync==='checking'||UI.sync==='uploading'||UI.sync==='choose')))){h=viewLogin();if(!CONECTAR)amb='hot';if(S.cloud&&UI.sync==='choose')h+=acctCard(false)}
  else if(!S.profile||UI.tab==='perfil')h=viewProfile();
  else if(UI.tab==='inicio')h=viewHome();
  else if(UI.tab==='dieta')h=viewDieta();
  else if(UI.tab==='hist')h=viewHist();
  else if(UI.tab==='claude')h=viewClaude();
  else if(UI.tab==='gyms')h=viewGyms();
  else if(UI.tab==='lib')h=viewLib();
  else h=S.plan?viewPlan():viewEmpty();
  var keep=document.activeElement&&document.activeElement.id==='chat-in'?$('#chat-in').value:null,mh=modalHTML(),mt=UI.modal?UI.modal.t+(UI.modal.id||'')+(UI.modal.s||''):'';
  app.className=(nv?'cnav':'')+(mt&&mt===was?' semanim':'');document.body.setAttribute('data-amb',amb);
  app.innerHTML=h+(nv?nav():'')+mh;UI._mt=mt;
  if(mt&&mt===was&&top){var nw=$('.sheet')||$('.pag');if(nw)nw.scrollTop=top}
  if(keep!==null){var t=$('#chat-in');if(t){t.value=keep;UI.chat.text=keep}}
  try{mountMap()}catch(e){if(window.console)console.warn('mapa',e)}
}
/* fecha a janela; as que abriram por cima de outra voltam para ela */
function fecha(){UI.modal=(UI.modal&&UI.modal.back)||null}
function libRe(){var e=$('#lib-res');if(e)e.innerHTML=libHTML()}
/* ---------- Mudar a ordem arrastando ---------- */
function moveIt(i,j){var l=planDay().items;if(i===j||i<0||j<0||i>=l.length||j>=l.length)return;l.splice(j,0,l.splice(i,1)[0]);savePlan();render()}
(function(){
  var g=null;
  document.addEventListener('pointerdown',function(e){
    var h=e.target.closest&&e.target.closest('.hdl');if(!h||g||e.button>0)return;
    var box=$('#plista'),row=h.closest('.rw');if(!box||!row)return;e.preventDefault();
    var rs=Array.prototype.slice.call(box.querySelectorAll('.rw'));
    g={id:e.pointerId,h:h,box:box,row:row,rs:rs,i:rs.indexOf(row),j:rs.indexOf(row),y:e.clientY,sc:window.scrollY,m:rs.map(function(r){return [r.offsetTop,r.offsetHeight]})};
    UI.arrasta=true;box.classList.add('arrastando');row.classList.add('arr');try{h.setPointerCapture(e.pointerId)}catch(x){}try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}
  });
  function mv(e){
    if(!g||e.pointerId!==g.id)return;e.preventDefault();
    if(e.clientY<90)window.scrollBy(0,-8);else if(e.clientY>window.innerHeight-120)window.scrollBy(0,8);
    var dy=e.clientY-g.y+(window.scrollY-g.sc),hh=g.m[g.i][1],c=g.m[g.i][0]+dy+hh/2,j=g.i;
    g.m.forEach(function(q,k){if(k>g.i&&c>q[0]+q[1]/2)j=k;if(k<g.i&&c<q[0]+q[1]/2&&j>=g.i)j=k});
    g.j=j;g.row.style.transform='translateY('+dy+'px)';
    g.rs.forEach(function(r,k){if(k===g.i)return;r.style.transform=k>g.i&&k<=j?'translateY('+(-hh)+'px)':k<g.i&&k>=j?'translateY('+hh+'px)':''});
  }
  function up(e){
    if(!g||e.pointerId!==g.id)return;var q=g;g=null;UI.arrasta=false;q.box.classList.remove('arrastando');q.row.classList.remove('arr');q.rs.forEach(function(r){r.style.transform=''});
    if(e.type==='pointerup'&&q.i!==q.j)moveIt(q.i,q.j);
  }
  document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
})();
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&UI.modal){fecha();render()}
  else if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('label.btn')){e.preventDefault();e.target.click()}
});
window.addEventListener('offline',function(){if(livre()&&UI.tab==='inicio')render()});
document.addEventListener('change',function(e){var t=e.target,id=t&&t.id;if(!id)return;
  if(id==='food-photo'&&t.files&&t.files[0]){estimate('',t.files[0]);return}
  if(id==='gym-ref'){if(t.value==='gps'){if(gpsHome())return;useGps();return}lsPut('ref',+t.value);UI.gym=0;UI.gymAll=false;UI.gymN=0;render()}
  else if(id==='imp-file'&&t.files&&t.files[0]){importData(t.files[0]);t.value=''}
  else if(id==='hx-sel'){UI.hx=t.value;render()}
  else if(id==='fc-a'||id==='fc-b'){if(UI.modal&&UI.modal.t==='fcmp'){UI.modal[id==='fc-a'?'a':'b']=t.value;render()}}
  else if(id==='ft-file'&&t.files&&t.files[0]&&!UI.ftbusy){var pid=cid();UI.ftbusy=1;UI.ftmsg='';MTCorpo.novaFoto(pid,todayKey(),t.files[0]).then(function(){UI.ftbusy=0;UI.ft=null;ftLoad()}).catch(function(){UI.ftbusy=0;UI.ftmsg='Não consegui guardar essa foto. Tente outra, ou libere espaço no celular.';if(livre())render()})}});
document.addEventListener('input',function(e){var id=e.target&&e.target.id;if(!id)return;
  if(id==='chat-in')UI.chat.text=e.target.value;
  else if(id==='food-q'){UI.fq=e.target.value;UI.fsel=null;var fl=$('#food-list');if(fl)fl.innerHTML=foodListHTML(UI.fq)}
  else if(id==='food-txt')UI.ftxt=e.target.value;
  else if(id==='lib-q'){UI.lib.q=e.target.value;UI.lib.n=30;libRe()}
  else if(id==='gym-q'){UI.gymQ=e.target.value;var gl=$('#gymlist');if(gl)gl.innerHTML=gymLista()}
  else if(id==='note-in'){var nn=$('#note-n');if(nn)nn.textContent=e.target.value.length+' de 140'}
  else if(id.indexOf('pf-')===0)UI.pf=pfRaw();
  else if(id==='ex-q'&&UI.modal&&(UI.modal.t==='swap'||UI.modal.t==='add')){UI.modal.q=e.target.value;var er=$('#ex-res');if(er)er.innerHTML=exResHTML(UI.modal,planDay())}});
function num(id,d){var el=$('#'+id);var v=el?parseFloat(String(el.value).replace(',','.')):NaN;return isFinite(v)?v:d}
document.addEventListener('click',function(ev){
  var t=ev.target.closest('[data-a]');if(!t)return;
  var a=t.getAttribute('data-a'),v=t.getAttribute('data-v'),D=t.dataset;
  if(a==='bg'){if(ev.target!==t)return;fecha();render();return}
  if(a==='tab'){UI.ord=false;UI.hall=false;UI.cm=0;UI.ftall=false;if(v==='perfil')UI.sub='';if(v==='perfil'||v==='claude'||v==='gyms'||v==='lib'){UI.back=UI.back||[];if(UI.tab!==v)UI.back.unshift(UI.tab);UI.back=UI.back.slice(0,4)}else UI.back=[];UI.modal=null;UI.tab=v;UI.err='';UI.pf=null;UI.pfBad=null;UI.werr='';render();window.scrollTo(0,0)}
  else if(a==='back'){if(UI.tab==='perfil'&&UI.sub){UI.sub='';UI.err='';UI.pf=null;UI.pfBad=null;UI.remMsg='';render();window.scrollTo(0,0);return}var bk=(UI.back||[]).shift();if(!bk||bk===UI.tab)bk='inicio';UI.tab=bk;UI.err='';UI.pf=null;UI.pfBad=null;render();window.scrollTo(0,0)}
  else if(a==='plus'){UI.modal={t:'plus'};render()}
  else if(a==='aiadj'){UI.err='';UI.modal={t:'aiadj'};render()}
  else if(a==='histopen'){var hk=v==='dt'?'dt':'tr';if(hk==='dt'&&!S.nut)return;UI.modal={t:'hist',k:hk};hLoad(hk);render()}
  else if(a==='histver'){if(!UI.modal||UI.modal.t!=='hist')return;UI.modal.open=UI.modal.open===v?null:v;render()}
  else if(a==='histuse'){if(!UI.modal||UI.modal.t!=='hist')return;UI.modal.ask=v;UI.modal.msg='';render()}
  else if(a==='histno'){if(!UI.modal||UI.modal.t!=='hist')return;UI.modal.ask=null;render()}
  else if(a==='histok'){var hm=UI.modal;if(!hm||hm.t!=='hist')return;var hok=hRestore(hm.k,v);hm.ask=null;hm.open=null;hm.msg=hok?(hm.k==='dt'?'Pronto, essa dieta voltou a ser a atual. A anterior ficou na lista.':'Pronto, esse treino voltou a ser o atual. O anterior ficou na lista.'):'Não consegui trocar. Tente de novo.';render()}
  else if(a==='theme'){if(window.MTTheme)MTTheme.set(v);document.querySelectorAll('[data-a="theme"]').forEach(function(b){var on=b.getAttribute('data-v')===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
  else if(a==='pfstep'){UI.pfStep=+v;var wz=$('.pfwiz');if(wz){wz.classList.toggle('s2',UI.pfStep===2)}window.scrollTo(0,0)}
  else if(a==='copyreq'){var rq=aiReq(),dq=function(){UI.reqCopied=true;render();setTimeout(function(){UI.reqCopied=false;if(UI.modal&&UI.modal.t==='aiadj')render()},2500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(rq).then(dq).catch(function(){UI.err='Não consegui copiar. Toque e segure o pedido para copiar.';render()});else{UI.err='Toque e segure o pedido para copiar.';render()}}
  else if(a==='wtplus'){var pw=Math.round(num('wt-plus',0)*10)/10;if(!(pw>=30&&pw<=250)){UI.modal.err='Peso fora do intervalo aceito (30 a 250 kg).';UI.modal.msg='';render();return}
    S.profile=Object.assign({},S.profile,{peso:pw});W('prof',S.profile);logWeight(pw);UI.modal.err='';UI.modal.msg='Peso salvo: '+fmtKg(pw)+' kg.';render()}
  else if(a==='day'){UI.day=+v;UI.ord=false;render()}
  else if(a==='ptab'){UI.pt=v;if(UI.tab!=='hist'){UI.back=[];UI.tab='hist';UI.err=''}UI.modal=null;render();window.scrollTo(0,0)}
  else if(a==='sub'){UI.sub=v;UI.err='';UI.pf=null;UI.pfBad=null;render();window.scrollTo(0,0)}
  else if(a==='ordem'){UI.ord=!UI.ord;render()}
  else if(a==='mover'){moveIt(+v,+v+(+D.d))}
  else if(a==='libg'){if(!UI.lib)return;UI.lib.g=UI.lib.g===v?'':v;UI.lib.n=30;var lx=$('.pick.lin'),lp=lx?lx.scrollLeft:0;render();lx=$('.pick.lin');if(lx)lx.scrollLeft=lp}
  else if(a==='libe'){UI.lib.e=v;UI.lib.n=30;render()}
  else if(a==='libmais'){UI.lib.n+=30;libRe()}
  else if(a==='exv'){UI.modal={t:'exv',id:D.id};render()}
  else if(a==='addday'){var ad=S.plan&&S.plan.days[+v],ae=EXBY[D.id];if(ad&&ae&&ad.items.length<14){var ap=presc(ae,S.profile);ad.items.push({ex:ae.id,sets:ap.sets,reps:ap.reps,rest:ap.rest});savePlan();if(UI.modal)UI.modal.msg='Adicionado no Treino '+ad.name+'.'}render()}
  else if(a==='calm'){UI.cm=Math.max(0,(UI.cm||0)+(+v));render()}
  else if(a==='ses'){UI.modal={t:'ses',d:v};render()}
  else if(a==='hall'){UI.hall=!UI.hall;render()}
  else if(a==='recall'){UI.recall=!UI.recall;render()}
  else if(a==='hx'){UI.hx=D.id;render();window.scrollTo(0,0)}
  else if(a==='repmeal'){var rk0=dkey(UI.nd),ro=(nutDay(dkey(UI.nd-1)).it||[]).filter(function(x){return (x.m||'ceia')===v});ro.forEach(function(x){addItem(rk0,v,{n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f})});render()}
  else if(a==='peso'){UI.modal={t:'peso'};render()}
  else if(a==='med'){UI.modal={t:'med'};render()}
  else if(a==='medsave'){var mv={},mb=false;MEDS.forEach(function(k){var e=$('#md-'+k[0]),tx=e?String(e.value).trim():'';if(!tx)return;var n=Math.round(num('md-'+k[0],0)*10)/10;if(!(n>=10&&n<=250))mb=true;else mv[k[0]]=n});
    var ma=mb?'Confira as medidas: de 10 a 250 cm.':!Object.keys(mv).length?'Preencha pelo menos uma medida.':!MTCorpo.medir(cid(),todayKey(),mv)?'Não consegui guardar. O celular pode estar sem espaço.':'';
    if(ma){var mw=$('#med-err');if(mw)mw.textContent=ma;return}UI.modal=null;render()}
  else if(a==='meddel'){if(!UI.modal)return;if(!UI.modal.ask){UI.modal.ask=1;render();return}MTCorpo.apagarMedidas(cid());UI.modal=null;render()}
  else if(a==='ftall'){UI.ftall=!UI.ftall;render()}
  else if(a==='foto'){UI.modal={t:'foto',id:D.id};render()}
  else if(a==='fotoask'){UI.modal.ask=1;render()}
  else if(a==='fotono'){UI.modal.ask=0;render()}
  else if(a==='fotodel'){MTCorpo.apagarFoto(D.id).then(function(){UI.ft=null;ftLoad()}).catch(function(){UI.ftmsg='Não consegui apagar a foto. Tente de novo.';if(livre())render()});UI.modal=null;render()}
  else if(a==='fcmp'){var fl0=(UI.ft&&UI.ft.l)||[];if(fl0.length>1){UI.modal={t:'fcmp',a:fl0[0].id,b:fl0[fl0.length-1].id};render()}}
  else if(a==='open'){UI.modal={t:'ex',i:+v};render()}
  else if(a==='close'){fecha();render()}
  else if(a==='saude'){if(!UI.adm||typeof UI.adm!=='object')return;UI.sub='saude';UI.sd=UI.sd||{};render();window.scrollTo(0,0)}
  else if(a==='saudeup'){var sm=UI.sd||(UI.sd={});if(sm.busy)return;sm.off=!navigator.onLine;if(!sm.off)admCheck(true);render()}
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
  else if(a==='dopen'){UI.modal={t:'card'};render()}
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
  else if(a==='aiop'){UI.aiop=UI.aiop===v?null:v;if(/^Muse/.test(v))UI.museOpen=false;return}
  else if(a==='gendiet'){var gd=dietGen();if(gd){S.nut.diet=gd;UI.dv=0;saveNut();regDiet('app')}UI.modal={t:'card',msg:gd?'Cardápio novo montado pelo app.':''};render()}
  else if(a==='regmeal'){var dt2=S.nut.diet,V2=dt2&&dt2.variants[Math.min(UI.dv||0,dt2.variants.length-1)],mm=V2&&V2.meals[+v];if(mm){var rk=dkey(UI.nd),mk2=mealKey(mm.name);mm.items.forEach(function(x){addItem(rk,mk2,{n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f})});if(UI.modal&&UI.modal.t==='card')UI.modal.msg=mm.name+' registrada em '+dayLabel(UI.nd).toLowerCase()+'.';render()}}
  else if(a==='askdiet'){UI.modal=null;UI.tab='claude';UI.chat.text=S.nut.diet?'Ajuste a dieta: ':'Monte uma dieta para o meu objetivo, com um plano para dia de treino e outro para dia de descanso.';render();window.scrollTo(0,0)}
  else if(a==='time'){UI.modal={t:'time',x:20};render()}
  else if(a==='timeset'){UI.modal.x=+v;render()}
  else if(a==='timeapply'){var ts=UI.session,pl=planTime(ts,UI.modal.x||20);pl.cut.forEach(function(c){ts.cut[c.i]=true});UI.modal=null;if(ts.cut[ts.e]){var ni2=nextIdx(ts);if(ni2>=0)ts.e=ni2;else{finishEx();finishSession();return}}render()}
  else if(a==='timeclear'){UI.session.cut={};UI.modal=null;render()}
  else if(a==='varmodal'){UI.modal={t:'var',i:+v,s:D.s==='1',back:UI.modal&&UI.modal.t==='ex'?UI.modal:null};render()}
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
    fecha();render();
  }
  else if(a==='swapmodal'){UI.modal={t:'swap',i:+v,back:UI.modal&&UI.modal.t==='ex'?UI.modal:null};render()}
  else if(a==='swapto'){var d2=planDay(),old=d2.items[+v],e=EXBY[D.id];d2.items[+v]=swapItem(old,e);savePlan();fecha();render()}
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
    qzSave(qn);UI.modal=qn.k==='dt'?{t:'card',msg:'Pronto, este é o seu cardápio.'}:null;render();window.scrollTo(0,0)}
  else if(a==='regen'){S.plan=gen(S.profile);UI.day=0;savePlan('app');render()}
  else if(a==='saveprofile'){
    var p0=S.profile||{},wasFirst=!S.profile;
    var raw=pfRaw();
    var p={nome:raw.nome.trim().slice(0,40),sexo:raw.sexo,nasc:raw.nasc,idade:Math.round((S.profile&&S.profile.idade)||0),peso:num('pf-peso',0),alt:Math.round(num('pf-alt',0)),obj:raw.obj,nivel:raw.nivel,dias:+raw.dias,tempo:+raw.tempo,local:raw.local,copo:String(raw.copo).trim()===''?NaN:Math.round(num('pf-copo',NaN)),
      foco:raw.foco.filter(function(x){return FOCO[x]}),lim:raw.lim.filter(function(x){return LIM[x]}),maq:{maq:1,livre:1}[raw.maq]?raw.maq:'',cardio:{sim:1,nao:1}[raw.cardio]?raw.cardio:'auto',ref:clamp(raw.ref||4,3,6),rest:raw.rest.filter(function(x){return REST_L.some(function(r){return r[0]===x})}),econ:raw.econ,ajt:p0.ajt||0,ajd:p0.ajd||0};
    var bad={};
    if(p.nasc){var ag=ageFrom(p.nasc);if(ag==null||ag<14||ag>90)bad.nasc='Idade entre 14 e 90 anos.';else p.idade=ag}
    else if(!p.idade)bad.nasc='Informe a data de nascimento.';
    if(!(p.peso>=30&&p.peso<=250))bad.peso='De 30 a 250 kg.';
    if(!(p.alt>=120&&p.alt<=230))bad.alt='De 120 a 230 cm.';
    if(!(p.copo>=0&&p.copo<=2000))bad.copo='De 0 a 2000 ml.';
    if(Object.keys(bad).length){UI.pf=raw;UI.pfBad=bad;UI.pfStep=(bad.nasc||bad.peso||bad.alt)?1:2;UI.err='Confira os campos marcados em vermelho. O resto continua preenchido.';render();var fb=$('.in.bad');if(fb&&fb.scrollIntoView)fb.scrollIntoView({block:'center'});return}
    UI.pf=null;UI.pfBad=null;UI.pfStep=1;
    UI.err='';S.profile=p;W('prof',p);logWeight(p.peso);
    var mp=S.meta.profiles.filter(function(x){return x.id===S.pid})[0];if(mp&&mp.name!==p.nome){mp.name=p.nome;putMeta()}
    if(D.gen==='1'||!S.plan){S.plan=gen(p);UI.day=0;savePlan('app');if(S.nut&&S.nut.diet&&S.nut.diet.by==='app'){var gd2=dietGen();if(gd2){S.nut.diet=gd2;UI.dv=0;saveNut();regDiet('app')}}}
    if(wasFirst||D.gen==='1'){UI.tab='treino';UI.back=[];UI.sub=''}else{UI.tab='perfil';UI.sub=''}render();window.scrollTo(0,0);
  }
  else if(a==='pfset'){
    var pe=$('#'+D.t),pg=t.closest('[data-for]');if(!pe||!pg)return;pe.value=v;
    pg.querySelectorAll('[data-a="pfset"]').forEach(function(b){var on=b===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));var ic=b.querySelector('.ic');if(ic&&b.classList.contains('op')){if(on)ic.removeAttribute('hidden');else ic.setAttribute('hidden','')}});
    var pdt=$('#pf-diast');if(pdt&&D.t==='pf-dias')pdt.textContent=v+' dias: '+(DIAS_T[v]||'');UI.pf=pfRaw();
  }
  else if(a==='wtadd'){
    var nw=Math.round(num('wt-new',0)*10)/10;
    if(nw<30||nw>250){if(UI.modal)UI.modal.err='Peso fora do intervalo aceito (30 a 250 kg).';render();var we=$('#wt-new');if(we)we.value=nw||'';return}
    UI.err='';S.profile=Object.assign({},S.profile,{peso:nw});W('prof',S.profile);logWeight(nw);UI.modal=null;render();
  }
  else if(a==='step'){var el=$('#'+D.t);if(el&&D.t==='ed-reps'){var ds=+D.d;el.value=String(el.value).replace(/\d+/g,function(n){return Math.max(1,+n+ds)}).slice(0,14)}
    else if(el){var cur=parseFloat(String(el.value).replace(',','.'))||0;el.value=Math.max(0,Math.round((cur+parseFloat(D.d))*10)/10)}}
  else if(a==='setdone'){
    var s=UI.session,it2=s.items[s.e],lg=(s.logs[s.e]=s.logs[s.e]||[]);
    var w=$('#sw')?num('sw',0):0,r=Math.round(num('sr',0));
    if(r<=0){return}
    var Lb=S.last[rx(it2).id],prTxt='';
    if(!tk(it2)&&w>0&&beats({w:w,r:r},Lb)&&!(s.pr&&s.pr[s.e]&&(s.pr[s.e].w>w||(s.pr[s.e].w===w&&s.pr[s.e].r>=r)))){var rp=rx(it2);s.pr=s.pr||{};s.pr[s.e]={w:w,r:r,n:rp.n,a:rp.a,g:rp.g};prTxt=fmtKg(w)+' kg × '+r}
    lg.push({w:w,r:r});UI.edit=null;var ks={e:s.e,i:lg.length-1};
    if(lg.length>=it2.sets){
      finishEx();
      var ni=nextIdx(s);
      if(ni>=0){s.e=ni;startRest(it2.rest,'Próximo: '+rx(s.items[s.e]).n,prTxt,ks);window.scrollTo(0,0)}else finishSession();
    }else startRest(it2.rest,'Próxima: série '+(lg.length+1)+' de '+it2.sets,prTxt,ks);
  }
  else if(a==='setedit'){UI.edit={e:UI.session.e,i:+v};render()}
  else if(a==='setcancel'){UI.edit=null;render()}
  else if(a==='setsave'||a==='setdel'){
    var es=UI.session,el2=es.logs[es.e]||[],eq=el2[+v];if(!eq)return;
    if(a==='setdel')el2.splice(+v,1);
    else{var er2=Math.round(num('sr',0));if(er2<=0)return;eq.r=er2;if($('#sw'))eq.w=Math.max(0,num('sw',0))}
    UI.edit=null;if(!el2.length)delete es.logs[es.e];
    if(es.l0&&es.l0[rx(es.items[es.e]).id])finishEx(es.e);
    prCalc(es,es.e);render();
  }
  else if(a==='efs'){
    var fs2=UI.session,fk=UI.rest&&UI.rest.k,fq=fk&&fs2.logs[fk.e]&&fs2.logs[fk.e][fk.i];if(!fq)return;
    if(fq.f===v)delete fq.f;else fq.f=v;
    if(fk.e!==fs2.e||(fs2.l0&&fs2.l0[rx(fs2.items[fk.e]).id]))finishEx(fk.e);render();
  }
  else if(a==='restsub'){if(UI.rest){UI.rest.end-=15000;if(UI.rest.end<=Date.now())endRest(false);else{var rt1=$('#rt');if(rt1)rt1.textContent=fmtT(Math.ceil((UI.rest.end-Date.now())/1000));saveCur()}}}
  else if(a==='restskip')endRest(false);
  else if(a==='remdia'){var rc2=UI.rem||(UI.rem=remCfg()),di=+v,ix=rc2.dias.indexOf(di);if(ix>=0)rc2.dias.splice(ix,1);else rc2.dias.push(di);UI.remMsg='';render()}
  else if(a==='remh'){var rc3=UI.rem||(UI.rem=remCfg());rc3.hora=clamp(rc3.hora+(+v),5,23);UI.remMsg='';render()}
  else if(a==='remon'){remOn(false)}
  else if(a==='remoff'){remOff()}
  else if(a==='note'){UI.modal={t:'note',id:D.id,back:UI.modal};render();var ni2=$('#note-in');if(ni2)ni2.focus()}
  else if(a==='notesave'||a==='notedel'){var nid2=D.id,nt=a==='notedel'?'':String(($('#note-in')||{}).value||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,140);var L2=S.last[nid2]=Object.assign({},S.last[nid2]||{});if(nt)L2.nt=nt;else delete L2.nt;W('last',S.last);UI.modal=(UI.modal&&UI.modal.back)||null;render()}
  else if(a==='plates'){var pw=$('#sw')?num('sw',0):0;UI.modal={t:'plates',w:Math.max(0,pw),bar:D.bar==='1',n:UI.session?rx(UI.session.items[UI.session.e]).n:''};render()}
  else if(a==='plw'){if(UI.modal&&UI.modal.t==='plates'){UI.modal.w=Math.max(0,Math.round((UI.modal.w+parseFloat(D.d))*10)/10);render()}}
  else if(a==='plbar'){lsPut('bar',+v);render()}
  else if(a==='smon'){UI.sm=+v;UI.sumUrl=null;UI.err='';if(UI.modal&&UI.modal.t==='sum')sumGo();else render()}
  else if(a==='sumimg'){UI.err='';sumGo()}
  else if(a==='sumshare'){sumShare()}
  else if(a==='restadd'){if(UI.rest){UI.rest.end+=15000;var rt2=$('#rt');if(rt2)rt2.textContent=fmtT(Math.ceil((UI.rest.end-Date.now())/1000));saveCur()}}
  else if(a==='skipex'){UI.edit=null;finishEx();nextAfter();window.scrollTo(0,0);if(UI.session&&!UI.session.done)render()}
  else if(a==='prevex'){var pi2=prevIdx(UI.session);if(pi2>=0){finishEx();UI.edit=null;UI.session.e=pi2;render();window.scrollTo(0,0)}}
  else if(a==='quit'){
    var s2=UI.session;
    if(Object.keys(s2.logs).some(function(k){return (s2.logs[k]||[]).length})){UI.modal={t:'quit'};render()}else{releaseWake();UI.session=null;UI.edit=null;render();window.scrollTo(0,0)}
  }
  else if(a==='quitok'){UI.modal=null;finishEx();finishSession()}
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
  else if(a==='gym'){var gt=t.closest('#gymlist');UI.gym=+v;render();var gc=gt&&$('#gymcard');if(gc&&gc.scrollIntoView)gc.scrollIntoView({block:'center'})}
  else if(a==='gymall'){if(UI.gymAll)UI.gymN=(UI.gymN||GPASSO)+GPASSO;else{UI.gymAll=true;UI.gymN=GPASSO}render()}
  else if(a==='gymmenos'){UI.gymAll=false;UI.gymN=0;render()}
  else if(a==='gps'){useGps()}
  else if(a==='export'){exportData()}
  else if(a==='impyes'){var raw=UI.imp;UI.imp=null;try{localStorage.setItem(LS,raw);var ctImp=lsAll().syncedUid;if(UI.impc&&window.MTCorpo)MTCorpo.importar(UI.impc,ctImp);location.reload()}catch(e){UI.err='Não consegui gravar o backup neste aparelho.';render()}}
  else if(a==='impno'){UI.imp=null;UI.impc=null;render()}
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
  unsubs.push(C.doc('prof_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('prof_'+pid))return;if(sn.exists){S.profile=fixProf(sn.data());lsPut('prof:'+pid,sn.data())}if(livre())render()},er));
  unsubs.push(C.doc('wt_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('wt_'+pid))return;if(sn.exists){S.wt=normWt(sn.data());lsPut('wt:'+pid,sn.data())}if(livre()&&(UI.tab==='hist'||UI.tab==='perfil'))render()},er));
  unsubs.push(C.doc('plan_'+pid).onSnapshot(function(sn){
    if(!ok()||isDirty('plan_'+pid))return;
    if(sn.exists){var np=normPlan(sn.data());if(np){S.plan=np;lsPut('plan:'+pid,sn.data());UI.day=Math.min(UI.day,np.days.length-1);hPush('tr',np,np.by||'app')}}
    if(livre())render();
  },er));
  unsubs.push(C.doc('nut_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('nut_'+pid))return;if(sn.exists){S.nut=normNut(sn.data());lsPut('nut:'+pid,sn.data());if(S.nut.diet)hPush('dt',S.nut.diet,S.nut.diet.by||'app')}if(livre()&&(UI.tab==='dieta'||UI.tab==='inicio'))render()},er));
  unsubs.push(C.doc('last_'+pid).onSnapshot(function(sn){if(!ok()||isDirty('last_'+pid))return;if(sn.exists){S.last=sn.data()||{};lsPut('last:'+pid,S.last);if(ensureHist())W('last',S.last)}},er));
  unsubs.push(C.doc('hist_'+pid).collection('items').orderBy('d','desc').limit(30).onSnapshot(function(q){
    if(!ok())return;
    S.sesIds=q.docs.map(function(d){return d.id});
    var arr=q.docs.map(function(d){return d.data()}).filter(function(x){return x&&typeof x==='object'});
    /* treinos feitos sem internet ainda na fila entram junto, sem repetir */
    outGet().ses.forEach(function(x){if(x.pid===pid&&x.rec&&!arr.some(function(y){return y.d===x.rec.d}))arr.push(x.rec)});
    arr.sort(function(a,b){return (b.d||0)-(a.d||0)});arr=arr.slice(0,30);
    if(arr.length||!S.sessions.length){S.sessions=arr;lsPut('hist:'+pid,arr)}
    if(livre()&&(UI.tab==='hist'||UI.tab==='inicio'))render();
  },er));
}
function switchTo(id){
  if(id===S.pid)return;
  S.pid=id;lsPut('pid',id);UI.tab='inicio';UI.day=0;UI.confirmDel=false;UI.err='';UI.pf=null;UI.pfBad=null;
  UI.edit=null;UI.sub='';UI.lib=null;loadLocal();subscribe();render();window.scrollTo(0,0);
}
function delProfile(){
  var id=S.pid,ids=S.sesIds.slice();
  if(S.C&&S.cloud){var cl=S.cloud;wq=wq.then(function(){return cl.apagarPerfil(id)}).catch(fail)}
  ['prof:','plan:','last:','hist:','nut:','wt:','hp:','hd:'].forEach(function(k){var o=lsAll();delete o[k+id];try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}});
  var oq=outGet();['prof','plan','last','nut','wt'].forEach(function(k){delete oq.docs[k+'_'+id]});oq.ses=oq.ses.filter(function(x){return x.pid!==id});outPut(oq);
  S.meta.profiles=S.meta.profiles.filter(function(x){return x.id!==id});
  if(!S.meta.profiles.length)S.meta.profiles=[{id:'p'+Date.now().toString(36),name:''}];
  if(window.MTCorpo)MTCorpo.apagarPerfil(cid(id));UI.ft=null;putMeta();UI.confirmDel=false;switchTo(S.meta.profiles[0].id);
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
  var antes=lsAll().syncedUid;lsPut('syncedUid',c.uid);if(!antes&&window.MTCorpo){UI.ft=null;MTCorpo.adotar(c.uid)}
  S.C=c;UI.sync='on';remResync();
  if(unsubMeta){try{unsubMeta()}catch(e){}}
  unsubMeta=c.doc('meta').onSnapshot(function(sn){
    if(S.cloud!==c||!sn.exists||isDirty('meta'))return;
    var m=sn.data();
    if(m&&Array.isArray(m.profiles)&&m.profiles.length){S.meta=m;lsPut('meta',m)}
    if(!S.meta.profiles.some(function(x){return x.id===S.pid})){S.pid=S.meta.profiles[0].id;lsPut('pid',S.pid);loadLocal()}
    if(S.subPid!==S.pid)subscribe();
    if(livre())render();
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
  var A=UI.acct||(UI.acct={step:'email',email:'',code:'',msg:''}),msg=A.msg?'<p class="warnp" role="alert" style="margin:10px 4px 0">'+esc(A.msg)+'</p>':'';
  if(!S.cloud&&A.step==='code')return '<div class="bk">'+cir('arrow-left','acctback','Trocar e-mail')+'<span>Trocar e-mail</span></div><h1 style="margin:22px 4px 0;font-size:34px">Digite o código</h1><p class="mut" style="margin:10px 4px 22px">Mandei um código de acesso para <b style="color:var(--fg);overflow-wrap:anywhere">'+esc(A.email)+'</b>. Se não aparecer em um minuto, olhe o spam.</p>'+crd(codeInp(A)+msg+'<div style="margin-top:18px">'+btn(A.busy?'Conferindo…':'Entrar','verify',{c:'pri lg',off:A.busy})+'</div><div style="margin:4px 0 -8px">'+btn('Mandar de novo','resend',{c:'ghost',off:A.busy})+'</div>','gw')+'<p class="nota">O código vale por alguns minutos. Se vencer, é só pedir outro.</p>';
  return '<div class="capa">'+fig('squat','quadriceps',280,280,{l:1})+'<p>Meu<br>Treino</p></div>'+
  (CONECTAR?'<p style="margin:0 4px 4px">Entre com o mesmo e-mail do app para conectar a sua IA. Depois você volta para a tela de permissão.</p>':'')+
  (S.cloud?crd('<p class="w6">'+(UI.sync==='uploading'?'Preparando sua conta…':'Conferindo sua conta…')+'</p>'):
  crd('<h2>Entre com seu e-mail</h2><p class="mut" style="margin:6px 0 15px">Sem senha: você recebe um código de acesso no e-mail.</p>'+emailInp(A)+msg+'<div style="margin-top:12px">'+btn(A.busy?'Verificando…':'Receber código','sendcode',{c:'pri lg',off:A.busy})+'</div>'+(capCfg().k?'<p class="mut xs" style="margin:11px 4px 0">Pode aparecer uma verificação rápida de segurança antes do envio.</p>':''),'gl','border-radius:36px')+
  (CONECTAR?'':crd('<div class="row" style="gap:13px">'+catSVG('happy',86)+'<p class="grow"><b>Primeira vez aqui?</b><br><span class="mut sm">É o mesmo caminho: o código já cria a sua conta.</span></p></div>','gl','padding:14px 16px')));
}
function acctCard(first){
  if(!sbClient())return '';
  var A=UI.acct||(UI.acct={step:'email',email:'',code:'',msg:''}),msg=A.msg?'<p class="warnp" role="alert" style="margin:10px 4px 0">'+esc(A.msg)+'</p>':'';
  if(S.cloud){
    if(UI.sync==='choose')return crd('<b>Quais dados você quer manter?</b><p class="mut sm" style="margin-top:4px">Sua conta já tem treinos salvos na nuvem, e este aparelho também tem. Escolha um lado.</p><div class="two" style="margin-top:13px">'+btn('Usar os da nuvem','synccloud',{c:'pri'})+btn('Enviar os deste aparelho','syncup')+'</div><p class="mut xs" style="margin-top:10px">Enviar troca os perfis da nuvem pelos deste aparelho. Usar os da nuvem troca os deste aparelho pelos da conta.</p>','gw','margin-top:16px');
    var st={on:'Seus treinos estão salvos na nuvem e aparecem em qualquer aparelho em que você entrar.',uploading:'Enviando os dados deste aparelho para a sua conta…',checking:'Conferindo seus dados na nuvem…',off:online()?'Não consegui falar com a nuvem agora. O app segue salvando neste aparelho.':'Sem internet agora. O app segue salvando neste aparelho e envia quando a conexão voltar.'}[UI.sync]||'';
    var nq=outCount();if(nq&&UI.sync!=='uploading')st+=' '+(nq===1?'1 alteração esperando para ir para a nuvem.':nq+' alterações esperando para ir para a nuvem.');
    return crd('<div class="row" style="align-items:flex-start;gap:13px">'+pc('cloud-check.f')+'<div class="grow"><b style="overflow-wrap:anywhere">'+esc(S.user&&S.user.email||'Sua conta')+'</b><p class="mut sm" style="margin-top:2px">'+st+'</p></div></div><div class="two" style="margin-top:14px">'+(UI.sync==='off'?btn('Tentar de novo','syncretry'):'')+btn('Sair da conta','logout')+'</div>','gl','margin-top:16px');
  }
  if(A.step==='code')return crd('<h3>Digite o código</h3><p class="mut sm" style="margin:5px 0 12px">Mandei um código para <b style="color:var(--fg)">'+esc(A.email)+'</b>. Ele vale por alguns minutos.</p>'+codeInp(A)+msg+'<div class="two" style="margin-top:12px">'+btn(A.busy?'Conferindo…':'Entrar','verify',{c:'pri',off:A.busy})+btn('Outro e-mail','acctback')+'</div>','gl','margin-top:16px');
  return crd('<h3>'+(first?'Já tem conta? Entre para trazer seus treinos':'Salvar na nuvem')+'</h3>'+(first?'':'<p class="mut sm" style="margin-top:5px">Entrando com o seu e-mail, seus treinos ficam guardados e aparecem em qualquer aparelho.</p>')+'<div style="margin-top:12px">'+emailInp(A)+'</div>'+msg+'<div style="margin-top:12px">'+btn(A.busy?'Enviando…':'Receber código por e-mail','sendcode',{c:first?'':'pri',off:A.busy})+'</div>','gl','margin-top:16px');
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
connect();
})();
