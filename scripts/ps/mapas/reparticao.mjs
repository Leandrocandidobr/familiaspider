// Repartição: a government office like any other. The street and the waiting
// room to the south, the desks in the middle, the director at the back; the
// dead files to the west (A) and the coffee room to the east (B).
import {obra} from '../obra.mjs'
import {moveis} from './moveis.mjs'
const {PI,sin,cos}=Math
export default function(){
  const VE=[{ate:1.3,mat:'reboco#7fb093'},{mat:'reboco#f1ecda'}],OC=[{ate:1.3,mat:'reboco#cf9f52'},{mat:'reboco#f0e4c4'}],AZ=[{ate:1.5,mat:'azulejo#a9cfe0'},{mat:'reboco#eef0ea'}],BC=[{ate:1.3,mat:'reboco#6f94b8'},{mat:'reboco#eceee6'}],BR=[{mat:'reboco#e9e4d4'}]
  const o=obra({nome:'reparticao',titulo:'Repartição',x:44,z:42,alto:5.2,chao:'granilite',parede:VE,telhado:'zinco'})
  o.dia={sol:[-.40,.74,.54],solCor:[3.1,2.7,2.1],ceu:[.30,.50,.92],horizonte:[.84,.86,.88],chao:[.30,.30,.28],nevoa:'#dfe6e2',neblina:[22,130]};o.fora='reboco#d6cfb8'
  // --- What is open ---------------------------------------------------------------
  o.area('Calçada',10,35.5,34,41,{teto:null,chao:'calcada',parede:BR})
  o.area('Porta da frente',18,34.5,26,35.5,{teto:2.9,parede:BR,forro:'concreto',chao:'laje',diz:null})
  o.area('Sala de Espera',12,24.5,32,34.5,{teto:3.5})
  o.area('Guichês',13.5,22.5,30.5,24.5,{teto:2.8})
  o.area('Baias',13.5,10,30.5,22.5,{teto:3.3})
  for(const x of [16,25.5])o.area('Porta '+x,x,9,x+2.5,10,{teto:2.5,diz:null})
  o.area('Hall dos Fundos',13.5,6,30.5,9,{teto:3.0,chao:'laje'})
  o.area('Diretoria',15,1,29,5,{teto:3.3,parede:[{ate:1.1,mat:'madeira#b07a4c'},{mat:'reboco#e8dcc0'}],chao:'madeira#c08a5a'})
  o.area('Porta da diretoria',20.5,5,23.5,6,{teto:2.5,parede:'madeira#b07a4c',chao:'madeira#c08a5a',diz:null})
  o.area('Arquivo Morto',1,1.5,12,14,{teto:3.8,parede:OC,chao:'concreto'})
  o.area('Porta do arquivo',12,6.5,13.5,8.5,{teto:2.5,parede:OC,chao:'laje',diz:null})
  o.area('Porta de baixo do arquivo',4.5,14,7,15,{teto:2.5,parede:OC,chao:'concreto',diz:null})
  o.area('Corredor Oeste',4.5,15,7.5,30.5,{teto:2.9,parede:OC})
  o.area('Protocolo',7.5,27.5,12,30.5,{teto:2.9,parede:OC})
  o.area('Banheiro',8.5,16,12.5,21.5,{teto:2.8,parede:'azulejo',chao:'ladrilho'})
  o.area('Porta do banheiro',7.5,17,8.5,18.5,{teto:2.3,parede:'azulejo',chao:'ladrilho',diz:null});o.area('Porta do banheiro 2',12.5,19,13.5,20.5,{teto:2.3,parede:'azulejo',chao:'ladrilho',diz:null})
  o.area('Copa do Cafezinho',32,1.5,43,13,{teto:3.4,parede:AZ,chao:'ladrilho#e6e0d2'})
  o.area('Porta da copa',30.5,6.5,32,8.5,{teto:2.5,parede:BC,chao:'laje',diz:null});o.area('Porta de baixo da copa',37,13,39.5,14,{teto:2.5,parede:BC,chao:'ladrilho',diz:null})
  o.area('Corredor Leste',36.5,14,39.5,30.5,{teto:2.9,parede:BC})
  o.area('Recursos Desumanos',32,27.5,36.5,30.5,{teto:2.9,parede:BC})
  o.area('Sala de Reunião',31.5,14.5,35.5,22.5,{teto:3.0,parede:[{ate:1.1,mat:'madeira#a8764a'},{mat:'reboco#dfe6e4'}],chao:'madeira#a87a50'})
  o.area('Porta da reunião',30.5,17,31.5,18.5,{teto:2.3,parede:BC,chao:'madeira#a87a50',diz:null});o.area('Porta da reunião 2',35.5,19.5,36.5,21,{teto:2.3,parede:BC,chao:'madeira#a87a50',diz:null})
  o.quadra(0,0,44,1,{alto:5.8});o.quadra(0,41,44,42,{alto:7});o.quadra(0,34.5,10,42,{alto:7.4});o.quadra(34,34.5,44,42,{alto:6.6})
  o.bomba('A',3,3.2,9.4,10.2,0);o.bomba('B',34.2,3.2,41.4,9.4,0)
  o.marco('A',6.4,6.8,{teto:3.8,s:.4}).marco('B',37.6,7.2,{teto:3.4,s:.38})

  // Lamps are told by how they look; a room is lit by three times that.
  {const acende=o.luz;o.luz=(x,y,z,w,d,c,f,op)=>acende(x,y,z,w,d,c,f*3.4,op)}

  // --- The things of an office -----------------------------------------------------------
  const {vidro,cadeira:ch,computador:pc,papel,mesa,armario,planta,bebedouro:agua,coluna,ventilador,claridade:janela,fila,redonda}=moveis(o)

  // --- The street: the way in ------------------------------------------------------------------
  for(const x of [18.6,20.9,23.1,25.4])o.caixa(x-.05,0,35.45,x+.05,2.9,35.55,'metal#5a6a70',{col:false});o.caixa(18,2.35,35.44,26,2.45,35.56,'metal#5a6a70',{col:false});o.livre(19.1,1.2,34.9,.05,2.25,.95,'janela#bfd8e0',{yaw:.25});o.livre(24.9,1.2,34.9,.05,2.25,.95,'janela#bfd8e0',{yaw:-.25})
  o.placa(22,3.85,35.56,0,9.4,1.15,{t:'DEPARTAMENTO DE ENCAMINHAMENTOS',s:'encaminhando você para outro lugar desde 1974',f:'#1f4f86',c:'#ffffff'})
  for(const x of [12.6,15.6,28.4,31.4])o.vao(x,35.5,'s',1.6,1.5,1.1,'janela',{moldura:'reboco#f4efe2'});o.placa(12.4,3.2,35.56,0,3.4,.7,{t:'XEROX',s:'só não tem papel',f:'#f2c21f',c:'#1d1d20'});o.placa(31.6,3.2,35.56,0,3.6,.7,{t:'VOLTE AMANHÃ',s:'ou depois',f:'#fff8dc',c:'#b8301f'})
  // a van that never left, a cart of hot dogs, planters
  {const x=14.2,z=39.6;o.caixa(x-2.2,.42,z-.9,x+2.2,1.15,z+.9,'metal#e9ecee');o.caixa(x-2.2,1.15,z-.88,x+1.25,2.05,z+.88,'metal#e9ecee');o.faces([[x+1.25,1.15,z-.88],[x+2.05,1.15,z-.88],[x+1.25,2.05,z-.88],[x+1.25,1.15,z+.88],[x+2.05,1.15,z+.88],[x+1.25,2.05,z+.88]],[[1,0,2],[3,4,5],[1,2,5,4]],'janela#8fa6b0');for(const a of [-1.6,-.6,.4])o.caixa(x+a,1.3,z-.90,x+a+.8,1.85,z+.90,'janela#7f9aa8',{col:false,uv:'caixa'});for(const [a,b] of [[-1.4,-1],[1.4,-1],[-1.4,1],[1.4,1]])o.tubo([x+a,.36,z+b*.93],[x+a,.36,z+b*.66],.36,'neutro#1c1c1f',{n:12});o.placa(x-.6,.80,z-.905,PI,2.4,.42,{t:'CARRO OFICIAL',s:'uso exclusivo do churrasco',f:'#e9ecee',c:'#1d4f8f',liso:1});o.caixa(x-2.2,0,z-.9,x+2.0,.5,z+.9,'metal',{ver:false});o.caixa(x-2.2,1.1,z-.88,x+1.6,2.05,z+.88,'metal',{ver:false})}
  {const x=30.4,z=38.6;o.caixa(x-1.0,.5,z-.5,x+1.0,1.1,z+.5,{todos:'metal#d8322a',topo:'metal#d9dcde'});for(const q of [-.7,.7])for(const b of [-.5,.5])o.tubo([x+q,.24,z+b],[x+q,.24,z+b*.86],.24,'neutro#1c1c1f',{n:10});for(const q of [-.9,.9])o.tubo([x+q,1.1,z],[x+q,2.3,z],.025,'metal',{n:5});o.toldo(x-1.2,z-.05,x+1.2,z-.05,'s',2.45,'#f2c21f',{fora:.9,cai:.2}).toldo(x-1.2,z+.05,x+1.2,z+.05,'n',2.45,'#f2c21f',{fora:.9,cai:.2});o.placa(x,.80,z-.505,PI,1.8,.46,{t:'DOGÃO DO ESTAGIÁRIO',f:'#d8322a',c:'#fff3dc',liso:1});o.caixa(x-1.0,0,z-.5,x+1.0,.6,z+.5,'metal',{ver:false})}
  for(const x of [18.5,25.5]){o.caixa(x-1.1,0,37.6,x+1.1,.55,38.4,{todos:'concreto',topo:'terra'});for(let i=0;i<5;i++)o.bola(x-.8+i*.4,.72,38,.24,.26,.26,'grama#5f8f45',{n:7,m:5})}
  o.caixote(33,40,1.3).caixote(33,36.8,1.1,0,{mat:'papelao'}).caixote(10.8,36.6,1.3)
  o.livre(22,2.2,40.97,5,2.4,.05,'cartaz');o.placa(15,3.9,40.95,PI,5.2,1.1,{t:'PROIBIDO ESTACIONAR',s:'menos o chefe',f:'#fff8dc',c:'#b8301f'});o.placa(29.6,2.6,40.95,PI,4.2,1.1,{t:'OBRA PARADA',s:'prazo: em breve',f:'#f28c1f',c:'#1d1d20'})
  o.palmeira(12,38.2,5.6).poste(32.6,35.9,6.4,0,{braco:.2})

  // --- The waiting room ---------------------------------------------------------------------------
  for(const [x,z] of [[15.5,27.2],[22,27.2],[28.5,27.2],[15.5,31.8],[22,31.8],[28.5,31.8]])o.luz(x,3.42,z,2.2,.30,[.92,1,.96],8.5)
  // rows of seats
  fila(14.6,19.6,27.3,PI,'#e8892a');fila(14.6,19.6,29.1,PI,'#2f6f9f');fila(24.4,29.4,27.3,PI,'#2f6f9f');fila(24.4,29.4,29.1,PI,'#e8892a')
  coluna(17,32,3.5);coluna(27,32,3.5);planta(12.5,34);planta(31.5,34);agua(12.35,31.6,PI/2)
  // the machine that gives numbers
  o.caixa(21.7,0,28.6,22.3,1.25,29.1,'metal#c9402f');o.livre(22,1.35,28.85,.62,.26,.5,'metal#c9402f',{incl:.35});o.placa(22,.95,28.59,PI,.52,.42,{t:'SENHA',f:'#fff',c:'#c9402f',liso:1})
  o.placa(22,2.95,24.56,0,5.2,.82,{t:'SENHA 0002',s:'a sua é a 9847',f:'#14181a',c:'#ff4a2c'});o.placa(12.06,2.3,33.2,PI/2,2.0,1.2,{t:'SILÊNCIO\nSERVIDOR DESCANSANDO',f:'#fff8dc',c:'#1d4f8f'});o.placa(31.94,2.3,32.6,-PI/2,2.4,1.1,{t:'RETIRE SUA SENHA\nPRA RETIRAR SUA SENHA',f:'#f2c21f',c:'#1d1d20'})
  o.placa(12.06,2.55,29,PI/2,1.9,.62,{t:'← PROTOCOLO',f:'#cf9f52',c:'#1d1d20'});o.placa(31.94,2.55,29,-PI/2,2.1,.62,{t:'RH →',s:'recursos desumanos',f:'#6f94b8',c:'#ffffff'})
  janela(15,34.5,'n',3.6,1.6,1.1);janela(29,34.5,'n',3.6,1.6,1.1);ventilador(18.8,3.5,30.4,.4);ventilador(25.2,3.5,30.4,1.1)

  // --- The counters ------------------------------------------------------------------------------------
  for(let i=0;i<5;i++){const x=15.7+i*2.55;o.caixa(x,0,23.3,x+2.35,1.08,23.9,{todos:'madeira#b98a5a',topo:'granito'});o.caixa(x-.1,0,23.25,x,2.8,23.95,'metal#8f979a');o.livre(x+1.17,1.62,23.32,2.35,.9,.02,'janela#cfe4ea');vidro(x,1.08,23.28,x+2.35,2.14,23.36);o.placa(x+1.17,2.42,23.24+.72,0,2.2,.46,{t:['GUICHÊ 1','GUICHÊ 2','GUICHÊ 3','GUICHÊ 4','GUICHÊ 5'][i],s:['fechado','almoço','foi buscar um café','sistema caiu','aqui não é aqui'][i],f:'#1f4f86',c:'#ffffff',liso:1});papel(x+.5,1.08,23.6,3+i%3,.3*i)}
  o.caixa(28.35,0,23.25,28.45,2.8,23.95,'metal#8f979a');o.luz(18,2.74,23,2.2,.28,[.92,1,.96],8);o.luz(26,2.74,23,2.2,.28,[.92,1,.96],8)

  // --- The desks ------------------------------------------------------------------------------------------
  const D='divisoria#c9d0bd',H=1.38
  for(const [x,c] of [[18,'#2f5f9f'],[26,'#8a2f2a']]){
    o.caixa(x-.05,0,12,x+.05,H,20,D);for(const z of [12,14.67,17.33,20])o.caixa(x-2.4,0,z-.05,x+2.4,H,z+.05,D)
    ;[13.33,16,18.67].forEach((z,i)=>{for(const s of [-1,1]){mesa(x+s*.48,z,.72,2.2,{mat:'madeira#d0b088'});pc(x+s*.42,.75,z-.2,s*PI/2);papel(x+s*.5,.75,z+.7,2+((i+(s>0?1:0))%4)*3,.4*i);ch(x+s*1.45,z+.05,-s*PI/2,c)}})
    for(const z of [12.4,16,19.6])for(const s of [-1.2,1.2])o.luz(x+s,3.24,z,.30,2.0,[.94,1,.95],8.5)}
  o.luz(22,3.24,12,.30,2.0,[.94,1,.95],8);o.luz(22,3.24,19.4,.30,2.0,[.94,1,.95],8)
  // the copying machine, in the way
  o.caixa(21.35,0,15.4,22.65,.95,16.4,'neutro#d5d8d2');o.caixa(21.35,.95,15.5,22.35,1.12,16.3,'neutro#4a4f52');o.livre(22.9,.62,15.9,.4,.04,.5,'neutro#d5d8d2');papel(22.9,.64,15.9,3);o.placa(22,.55,16.41,0,1.1,.5,{t:'QUEBRADA',s:'desde sempre',f:'#fff8dc',c:'#b8301f'})
  coluna(14.6,16,3.3);coluna(29.4,16,3.3);armario(13.5,10,14.1,14,1.9);armario(29.9,12,30.5,15,1.9);o.caixote(14.2,21.6,1.0,0,{mat:'papelao'}).caixote(29.8,21.7,1.1,0,{mat:'papelao'}).caixote(29.85,21.75,.8,1.1,{mat:'papelao'})
  o.placa(22,2.75,22.44,PI,3.6,.7,{t:'META DO MÊS: 1 CARIMBO',f:'#fff',c:'#2f8f55'});o.placa(13.56,2.55,17.4,PI/2,2.2,.9,{t:'0 DIAS\nSEM CONFUSÃO',f:'#2f8f55',c:'#fff'});o.placa(30.44,2.55,20.4,-PI/2,2.4,.8,{t:'SEM XEROX DO XEROX\nNÃO ATENDEMOS',f:'#f2c21f',c:'#1d1d20'})
  o.placa(13.56,2.55,19.75,PI/2,1.3,.42,{t:'BANHEIRO',f:'#1f4f86',c:'#fff'});o.placa(30.44,2.55,17.75,-PI/2,1.5,.42,{t:'REUNIÃO',f:'#1f4f86',c:'#fff'});ventilador(22,3.3,17.6,.2)

  // --- The hall behind, the lift that never comes --------------------------------------------------------------
  o.luz(17,2.94,7.5,2.2,.28,[1,.97,.88],8);o.luz(27,2.94,7.5,2.2,.28,[1,.97,.88],8);o.luz(22,2.94,7.5,2.2,.28,[1,.97,.88],8)
  o.caixa(18.9,0,8.9,20.7,2.3,9.02,'metal#b9bec2',{col:false});o.caixa(19.78,0,8.86,19.82,2.3,8.9,'metal#55585c',{col:false});o.placa(19.8,1.5,8.85,PI,1.5,.62,{t:'EM MANUTENÇÃO',s:'desde 1994',f:'#f28c1f',c:'#1d1d20'});o.placa(24.2,2.2,8.96,PI,2.4,.9,{t:'ORGANOGRAMA',s:'chefe → chefe → chefe → você',f:'#fff',c:'#1f4f86'})
  o.caixa(21.4,0,6.6,22.6,.48,7.2,'madeira#a8764a');planta(14,6.5);planta(30,6.5);agua(13.75,8.7,PI/2)
  o.placa(13.44,2.15,7.5,-PI/2,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(14.6,2.4,6.06,0,1.1,1.1,{t:'A',f:'#f4efe2',c:'#d8322a',grande:1});o.placa(29.4,2.4,6.06,0,1.1,1.1,{t:'B',f:'#f4efe2',c:'#1f6fc4',grande:1})

  // --- The director's --------------------------------------------------------------------------------------------
  o.luz(18.5,3.24,3,.6,.6,[1,.88,.68],24);o.luz(25.5,3.24,3,.6,.6,[1,.88,.68],24);janela(18,1,'s',3.4,1.5,1.1,[3.4,3.6,3.9]);janela(26,1,'s',3.4,1.5,1.1,[3.4,3.6,3.9])
  mesa(16.6,2.7,1.0,2.4,{mat:'madeira#6a3f22',h:.78});pc(16.45,.78,2.2,PI/2);papel(16.6,.78,3.4,14,.1);ch(15.6,2.7,PI/2,'#1d1d20');o.placa(22,2.35,1.07,0,2.8,1.1,{t:'O CHEFE FOI ALI',s:'já volta (não volta)',f:'#6a3f22',c:'#ffe0a0'})
  o.caixa(26.9,0,4.2,28.9,.42,4.9,'neutro#6a2f24');o.caixa(26.9,.42,4.72,28.9,.88,4.95,'neutro#6a2f24',{col:false});planta(28.6,1.5);planta(15.4,4.6);o.livre(20,.012,3.0,3.6,.02,2.4,'neutro#8a2f2a');o.livre(20,.02,3.0,3.2,.02,2.0,'neutro#b98a4a');o.livre(20,.028,3.0,2.9,.02,1.7,'neutro#8a2f2a');armario(15,1,16.6,1.5,2.0,'#8a6a4a');o.placa(28.94,2.3,3,-PI/2,1.5,1.1,{t:'FUNCIONÁRIO\nDO MÊS',s:'(ninguém)',f:'#fff8dc',c:'#6a3f22'})

  // --- The dead files: the first place for the bomb -----------------------------------------------------------------
  for(const [x,z] of [[4,4.4],[9,4.4],[4,9.8],[9,9.8]])o.luz(x,3.72,z,1.8,.34,[1,.90,.70],15)
  const caixas=(x0,z0,x1,z1,h)=>{o.caixa(x0,0,z0,x1,h,z1,{todos:'arquivo#c9b890',topo:'papelao'},{uv:'mundo'})}
  armario(1,2,1.6,13,2.5,'#b0a888');caixas(4,11.1,8.8,11.8,2.2);caixas(10.4,1.5,11.1,5.4,2.3);armario(3.0,4.2,3.6,7.8,1.28,'#8f9a90');caixas(11.4,9.6,12,13.2,2.2)
  mesa(6.4,6.6,1.9,.85,{mat:'madeira#8a5a34'});pc(6.1,.75,6.5,0);papel(7.0,.75,6.6,18,.1);papel(6.75,.75,6.75,10,.6);ch(6.3,7.6,PI,'#6a6d70')
  o.caixote(8.8,2.2,1.2,0,{mat:'papelao'}).caixote(7.5,2.2,1.1,0,{mat:'papelao'}).caixote(8.3,2.2,1.0,1.2,{mat:'papelao'}).caixote(2.4,12.9,1.3,0,{mat:'papelao'}).caixote(8.9,8.9,1.15,0,{mat:'papelao'}).caixote(8.0,9.0,.8,0,{mat:'papelao'}).caixote(10.2,13.1,1.1,0,{mat:'papelao'})
  for(const [x,z,n,g] of [[5.2,3.2,24,.3],[5.6,3.35,16,1.1],[9.7,7.2,20,.7],[2.1,9.1,28,.2],[2.4,9.5,18,.9],[7.4,12.6,22,.4]])papel(x,0,z,n,g)
  o.placa(6.2,2.75,13.94,PI,3.4,.82,{t:'ARQUIVO MORTO',s:'favor não acordar',f:'#2a2420',c:'#f0e4c4'});o.placa(6.5,2.8,1.56,0,3.6,.8,{t:'PROCESSOS DE 1987',s:'urgentes',f:'#cf9f52',c:'#1d1d20'});o.placa(11.94,2.9,7.5,-PI/2,1.0,.7,{t:'A',f:'#f4efe2',c:'#d8322a',grande:1})

  // --- West side: a long passage, the protocol, the toilets --------------------------------------------------------------
  for(const z of [17,21.5,26,29.4])o.luz(6,2.84,z,.28,1.8,[.95,1,.94],7);o.luz(9.8,2.84,29,1.8,.28,[.95,1,.94],7);armario(4.5,20.6,5.1,23.4,1.9);o.caixote(6.9,25.2,1.1,0,{mat:'papelao'});o.caixa(6.9,0,19.2,7.5,.92,20.6,'metal#c9402f');planta(4.9,30.1)
  mesa(9.6,28.0,2.4,.7,{mat:'madeira#c79a68'});papel(9,.75,28,26,.2);papel(9.7,.75,28,20,.5);papel(10.3,.75,28,30,.1);o.placa(9.8,2.2,27.56,0,2.6,.7,{t:'PROTOCOLO',s:'protocole o seu protocolo',f:'#cf9f52',c:'#1d1d20'});o.placa(4.56,2.15,18.2,PI/2,2.6,.9,{t:'NÃO CORRA\n(NÃO ADIANTA)',f:'#fff8dc',c:'#b8301f'});o.placa(7.44,2.3,24,-PI/2,1.4,1.0,{t:'↑ A',f:'#f4efe2',c:'#d8322a'})
  o.luz(10.5,2.74,18.7,.28,1.8,[.9,1,1],8);for(const z of [17.0,18.4])o.caixa(10.9,.2,z-.05,12.5,2.1,z+.05,'divisoria#a9c4c8');for(const z of [16.5,17.7]){o.caixa(11.9,0,z-.22,12.4,.42,z+.22,'neutro#f4f5f3');o.caixa(12.2,.42,z-.22,12.42,.85,z+.22,'neutro#f4f5f3',{col:false})}
  o.caixa(8.5,.72,19.4,9.0,.86,21.3,'granito');for(const z of [19.9,20.8])o.tubo([8.75,.86,z],[8.75,.90,z],.16,'neutro#f4f5f3',{n:10});o.livre(8.53,1.6,20.35,1.8,.9,.03,'janela#dfeef2',{yaw:PI/2});o.placa(12.44,2.2,20.95,-PI/2,.8,.5,{t:'SEM PAPEL',f:'#f28c1f',c:'#1d1d20'})

  // --- The coffee room: the second --------------------------------------------------------------------------------------------
  for(const [x,z] of [[34.8,4.4],[40.2,4.4],[34.8,9.8],[40.2,9.8]])o.luz(x,3.34,z,1.9,.32,[1,.98,.90],12.5)
  o.caixa(33,0,1.5,39,.92,2.15,{todos:'madeira#dfe4e0',topo:'granito'});o.caixa(33,1.6,1.5,38,2.3,1.9,'madeira#dfe4e0');o.caixa(39.3,0,1.5,40.1,1.9,2.25,'neutro#f0f1ee');o.caixa(39.32,1.2,2.25,40.08,1.23,2.27,'metal',{col:false});o.placa(39.7,1.55,2.28,0,.66,.42,{t:'NÃO É SEU',f:'#f2c21f',c:'#1d1d20'})
  for(const [x,c] of [[34,'#b9bec2'],[34.4,'#d8322a'],[34.8,'#1d1d20']]){o.tubo([x,.92,1.8],[x,1.24,1.8],.08,'metal'+c,{n:9});o.tubo([x,1.24,1.8],[x,1.30,1.8],.06,'neutro#1d1d20',{n:8})}for(let i=0;i<7;i++)o.tubo([35.4+i*.12,.92,1.8+.05*(i%2)],[35.4+i*.12,1.0,1.8+.05*(i%2)],.035,'neutro#f7f7f4',{n:7,r1:.045})
  redonda(36,6.0);redonda(39.3,7.4)
  mesa(34.0,10.7,2.6,.8,{mat:'neutro#e8dcc0'});o.caixa(40,0,9.9,43,1.25,10.1,'divisoria#a9c4c8');o.caixote(42.3,12.3,1.2,0,{mat:'papelao'}).caixote(42.35,11.1,1.1,0,{mat:'papelao'}).caixote(42.35,11.9,1.0,1.2,{mat:'papelao'}).caixote(32.8,12.4,1.2).caixote(42.3,4.9,1.3).caixote(41.9,3.7,1.0,0,{mat:'papelao'});agua(42.7,8.9,-PI/2)
  o.placa(36.5,2.75,2.0,0,4.2,.7,{t:'1 CAFÉ POR SERVIDOR',s:'o resto é do chefe',f:'#5a3420',c:'#ffe0a0'});o.placa(42.94,2.4,6.6,-PI/2,2.6,1.0,{t:'QUEM SUJOU,\nLAVOU?',f:'#fff8dc',c:'#1f4f86'});o.placa(38.2,2.75,12.94,PI,2.6,.7,{t:'BOLO DO ANIVERSARIANTE',s:'(já acabou)',f:'#e86aa8',c:'#fff'});o.placa(32.06,2.9,7.5,PI/2,1.0,.7,{t:'B',f:'#f4efe2',c:'#1f6fc4',grande:1})

  // --- East side: the other passage, people, and the meeting without an end -----------------------------------------------------
  for(const z of [16,20.5,25,29.4])o.luz(38,2.84,z,.28,1.8,[.95,1,.98],7);o.luz(34.2,2.84,29,1.8,.28,[.95,1,.98],7);armario(38.9,22.4,39.5,25.4,1.9,'#8fa2b0');o.caixote(37.1,24,1.1,0,{mat:'papelao'});o.caixa(36.5,0,16.2,37.1,.92,17.8,'metal#2f6f9f');planta(39.1,30.1)
  mesa(34.4,28.0,2.2,.7);pc(34,.75,27.95,0);papel(35,.75,28,16,.3);o.placa(34.2,2.2,27.56,0,2.8,.7,{t:'RECURSOS DESUMANOS',s:'sorria, você está sendo avaliado',f:'#6f94b8',c:'#fff'});o.placa(39.44,2.15,20,-PI/2,2.6,.9,{t:'ATALHO PRO CAFÉ',s:'corra que acaba',f:'#5a3420',c:'#ffe0a0'});o.placa(36.56,2.3,24.6,PI/2,1.4,1.0,{t:'↑ B',f:'#f4efe2',c:'#1f6fc4'})
  o.luz(33.5,2.94,16.6,.30,1.8,[1,.94,.82],12);o.luz(33.5,2.94,20.4,.30,1.8,[1,.94,.82],12);mesa(33.4,18.6,1.1,4.4,{mat:'madeira#7a4a2c',h:.76});for(const z of [17,18.4,19.8]){ch(32.4,z,PI/2,'#1d1d20');ch(34.5,z,-PI/2,'#1d1d20')}for(const z of [17.1,18.3,19.7])papel(33.3,.76,z,2,.3);o.placa(33.5,2.1,14.56,0,2.6,1.1,{t:'REUNIÃO PRA MARCAR\nA PRÓXIMA REUNIÃO',f:'#fff',c:'#8a2f2a'});planta(35.1,22.1);planta(31.9,14.9)

  // --- Where each side begins --------------------------------------------------------------------------------------------------------
  o.ataque([20,36.6,0],[24,36.6,0],[22,38.4,0],[22,36.9,0],[27.6,37.2,0],[16.9,36.7,0],[20.6,39.8,0],[24,39.6,0]);o.defesa([19.2,2.2,PI],[21.2,3.6,PI],[23.2,2.2,PI],[25.2,3.6,PI],[24.6,2.0,PI],[18.6,3.9,PI],[27.2,2.4,PI],[21,2.0,PI])
  return o
}
