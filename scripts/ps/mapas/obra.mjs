// Obra Parada: a viaduct that joins nothing to nowhere, left as it was when the
// money ended. The attack begins in the yard of the works, to the south; the
// defence, by the canteen to the north. The bomb goes up on the viaduct, where
// the road would have come (A), or down in the pit under its broken end (B).
// Up there one sees from end to end: the place for whoever has a scope.
import {obra} from '../obra.mjs'
import {moveis} from './moveis.mjs'
const {PI,sin,cos}=Math
export default function(){
  const TA=[{ate:2.6,mat:'zinco#e79a9a'},{mat:'reboco#e9dfc8'}],ZI=[{ate:2.6,mat:'zinco#8fb4c9'},{mat:'reboco#e4e2d6'}],TJ=[{mat:'tijolo'}],CO=[{mat:'concreto#d8d2c2'}],BA=[{mat:'terra#dcb48c'}],AM=[{ate:1.3,mat:'reboco#e0a53c'},{mat:'reboco#f1ead8'}]
  const o=obra({nome:'obra',titulo:'Obra Parada',x:62,z:48,alto:6.8,chao:'terra#f2dcc0',parede:TA,telhado:'laje'}),Y=3.0
  o.dia={sol:[.56,.66,.50],solCor:[3.1,2.75,2.15],ceu:[.24,.48,.96],horizonte:[.84,.88,.90],chao:[.42,.30,.20],nevoa:'#e4d9c4',neblina:[18,110]};o.fora='reboco#e6d8ba'
  // --- What is open ------------------------------------------------------------------------
  o.area('Canteiro de Obras',22,37,43,45.5,{})
  o.area('Portão da Obra',43,39.5,48,43.5,{chao:'brita'})
  o.area('Rua Interditada',48,22,58.5,45.5,{chao:'asfalto',parede:ZI})
  o.area('Cabeceira do Viaduto',46,13.5,58.5,22,{piso:Y,chao:'asfalto',parede:CO})
  o.area('Vão das Manilhas',27,20,38.5,37,{})
  o.area('Viaduto',20,13.5,46,20,{parede:CO})
  o.area('Vão Norte',29,10,35.5,13.5,{parede:CO,chao:'brita'})
  o.area('Pátio do Refeitório',25,2.5,44,10,{chao:'brita',parede:AM})
  o.area('Escadaria',44,4,51,8,{parede:CO,chao:'concreto'})
  o.area('Passarela',51,4,56.5,13.5,{piso:Y,parede:CO,chao:'laje'})
  o.area('Corredor dos Canos',13.5,2.5,25,6.5,{teto:3,parede:TJ,chao:'concreto',forro:'zinco'})
  o.area('Buraco da Obra',3.5,8,20,22,{piso:-1.2,parede:BA})
  o.area('Atalho',20,7.5,25,10,{parede:TJ,chao:'terra#f2dcc0'})
  o.area('Descida',14.5,6.5,18,8,{parede:TJ,chao:'concreto',diz:null})
  o.area('Rua do Tapume',3.5,22,10,45.5,{})
  o.area('Passagem do Tapume',10,40.5,22,44.5,{})
  o.area('Almoxarifado',12.5,26,25,35.5,{teto:3.3,parede:TJ,chao:'concreto',forro:'zinco'})
  o.area('Porta do almoxarifado',10,29.5,12.5,32,{teto:2.5,parede:TJ,chao:'concreto',forro:'concreto',diz:null})
  o.area('Porta do vão',25,31.5,27,34,{teto:2.5,parede:TJ,chao:'concreto',forro:'concreto',diz:null})
  o.area('Porta de baixo',16.5,35.5,19,40.5,{teto:2.6,parede:TJ,chao:'concreto',forro:'concreto',diz:null})
  // --- How high the blocks are -----------------------------------------------------------------
  o.quadra(0,0,62,2.5,{alto:7.4});o.quadra(0,0,3.5,48,{alto:7});o.quadra(58.5,0,62,48,{alto:8.2});o.quadra(0,45.5,62,48,{alto:6.6});o.quadra(11,24.5,26.5,37,{alto:4.6,telhado:'zinco'});o.quadra(12,2.5,25,8,{alto:4.4,telhado:'zinco'});o.quadra(38.5,22,48,39.5,{alto:7.2});o.quadra(35.5,8,46,13.5,{alto:5.6});o.quadra(20,6.5,29,13.5,{alto:5.4});o.quadra(20,20,27,26,{alto:5.8});o.quadra(10,35.5,22,40.5,{alto:5.2});o.quadra(10,44.5,48,48,{alto:6.4});o.quadra(44,0,62,4,{alto:8})

  // --- Slopes and steps -------------------------------------------------------------------------
  o.rampa(49.5,22,57,36,0,Y,'n',{todos:'asfalto',lado:'terra#dcb48c'});o.rampa(48,22,49.5,33,0,Y,'n',{todos:'terra#ecc8a0'});o.rampa(57,22,58.5,33,0,Y,'n',{todos:'terra#ecc8a0'})
  o.escada(44,4,51,8,0,Y,'l','concreto')
  o.rampa(27,22,29,30.5,0,Y,'n','madeira#c79a68')            // the carpenters' way up
  o.caixa(27,Y-.14,20,29,Y,22,'madeira#c79a68');for(const [x,z] of [[27.1,20.1],[28.9,20.1],[27.1,21.9],[28.9,21.9]])o.caixa(x-.07,0,z-.07,x+.07,Y,z+.07,'madeira#a8764a')
  o.rampa(17,14.2,20,19.4,-1.2,0,'l','terra#ecc8a0');o.rampa(4,18.6,9.2,22,-1.2,0,'s','terra#ecc8a0');o.escada(14.8,8,17.7,10.8,-1.2,0,'n','concreto');o.rampa(17.9,8,20,10,-1.2,0,'l','terra#ecc8a0')
  o.escada(29,9,31.4,13.5,0,Y,'s','madeira#c79a68')              // and the watchman's, from the canteen
  o.bomba('A',40.6,14.3,49.6,19.5,Y);o.bomba('B',5,10.4,13,17.4,-1.2)
  o.marco('A',46.7,20.9,{y:Y,h:2.6}).marco('B',12.9,9.2,{y:-1.2,h:3.4})
  {const acende=o.luz;o.luz=(x,y,z,w,d,c,f,op)=>acende(x,y,z,w,d,c,f*3.2,op)}
  const {mesa,papel,cadeira,redonda,armario,computador,planta,carro,bebedouro,maquina}=moveis(o)

  // --- The viaduct ------------------------------------------------------------------------------------
  // the slab, that ends in the air over the pit
  o.caixa(17.4,Y-.55,13.5,46,Y,20,{todos:'concreto',topo:'asfalto'});for(const z of [14.4,16.75,19.1])o.caixa(17.6,Y-1.0,z-.28,46,Y-.55,z+.28,'concreto#c9c2b2',{col:false})
  for(let i=0;i<9;i++){const z=13.9+.72*i,l=.5+.55*((i*7)%4)/3;o.tubo([17.4,Y-.16,z],[17.4-l,Y-.10-.18*((i*5)%3),z+.08*sin(i*2)],.022,'metal#a8562f',{n:5});o.tubo([17.4,Y-.40,z+.2],[17.4-l*.8,Y-.52-.10*(i%3),z+.2],.022,'metal#a8562f',{n:5})}
  for(let i=0;i<6;i++)o.livre(17.35-.10*(i%2),Y-.28,14.1+1.12*i,.5,.42,.7,'concreto#b8b0a0',{yaw:.3*sin(i*3),incl:.25*sin(i*1.7),rola:.3*cos(i*2.2)})
  // what holds it up
  for(const x of [24.2,33.4,42.4]){for(const z of [15.0,18.5]){o.tubo([x,0,z],[x,Y-1.35,z],.52,'concreto',{n:12});o.caixa(x-.46,0,z-.46,x+.46,Y-1.0,z+.46,'concreto',{ver:false})}o.caixa(x-.6,Y-1.4,13.7,x+.6,Y-1.0,19.8,'concreto#c9c2b2',{col:false})}
  // the parapets: broken where there is a way through
  const mureta=(x0,x1,z)=>{o.caixa(x0,Y,z-.14,x1,Y+.82,z+.14,'concreto#dcd6c6');for(let x=x0+.3;x<x1-1.1;x+=2.4)o.caixa(x,Y+.52,z-.155,x+1.2,Y+.74,z+.155,'neutro#f2c21f',{col:false})}
  mureta(18.6,28.9,13.66);mureta(31.5,46,13.66);mureta(18.6,26.9,19.86);mureta(29.1,46,19.86);o.caixa(45.86,Y,20,46.14,Y+.82,22,'concreto#dcd6c6')
  // its end
  o.caixa(18.3,Y,14.2,18.7,Y+.9,16.0,'concreto#dcd6c6');o.placa(18.72,Y+1.6,17.9,PI/2,2.6,1.1,{t:'FIM',s:'da pista e da verba',f:'#f2c21f',c:'#1d1d20'},{verso:true});for(const z of [16.9,18.9])o.tubo([18.70,Y,z],[18.70,Y+2.1,z],.035,'metal#b9bec2',{n:6})
  const cone=(x,z,y=0)=>{o.tubo([x,y+.03,z],[x,y+.62,z],.17,'neutro#e8641c',{n:10,r1:.03});o.tubo([x,y+.28,z],[x,y+.42,z],.118,'neutro#f4f1e8',{n:10,r1:.085,tampa:false});o.livre(x,y+.02,z,.42,.04,.42,'neutro#e8641c')}
  cone(19.4,14.9,Y);cone(19.3,16.4,Y);cone(19.9,17.7,Y);cone(28.6,14.4,Y);cone(31.9,14.4,Y)
  // the lines on the road
  for(let x=21;x<45;x+=3.2)o.caixa(x,Y,16.62,x+1.7,Y+.006,16.78,'neutro#e9e2c8',{col:false});for(let z=24;z<35;z+=3){const h=Y*(36-z)/14;void h}
  // the roller that nobody came to take away
  {const x=31.2,z=17.9,y=Y,O='metal#e8901c';o.tubo([x-1.5,y+.62,z-.85],[x-1.5,y+.62,z+.85],.62,'metal#8d949c',{n:18});o.caixa(x-1.0,y+.45,z-.55,x+1.5,y+1.25,z+.55,O,{col:false});o.caixa(x-1.9,y+.95,z-.95,x-1.0,y+1.10,z+.95,O,{col:false});for(const q of [-.95,.80])o.caixa(x-1.75,y+.5,z+q,x-1.25,y+1.1,z+q+.15,O,{col:false})
    for(const q of [-.78,.50])o.tubo([x+1.0,y+.52,z+q],[x+1.0,y+.52,z+q+.28],.52,'neutro#1c1c1f',{n:14}),o.tubo([x+1.0,y+.52,z+q-.012],[x+1.0,y+.52,z+q+.292],.22,'metal#c9ccce',{n:9});for(const [a,b] of [[-.2,-.5],[1.4,-.5],[-.2,.5],[1.4,.5]])o.tubo([x+a,y+1.2,z+b],[x+a,y+2.25,z+b],.03,'metal#2a2c30',{n:5});o.caixa(x-.35,y+2.25,z-.7,x+1.55,y+2.32,z+.7,O,{col:false});o.caixa(x+.5,y+1.25,z-.3,x+1.0,y+1.75,z+.3,'neutro#1d1d20',{col:false})
    o.caixa(x-2.1,y,z-.95,x+1.6,y+1.25,z+.95,'metal',{ver:false});o.placa(x+.3,y+.86,z+.56,0,1.5,.34,{t:'SÓ RALA',f:'#e8901c',c:'#1d1d20',liso:1});o.placa(x+.3,y+.86,z-.56,PI,1.5,.34,{t:'SÓ RALA',f:'#e8901c',c:'#1d1d20',liso:1})}
  // blocks of the road works, to stand behind
  const bloco=(x,z,eixo='z',l=2.2,y=Y)=>{const w=eixo==='z'?.27:l/2,d=eixo==='z'?l/2:.27;o.caixa(x-w,y,z-d,x+w,y+.95,z+d,'concreto#e4decf');o.caixa(x-w-.01,y+.42,z-d-.01,x+w+.01,y+.66,z+d+.01,'neutro#d8433a',{col:false})}
  bloco(25.2,15.0);bloco(38.8,15.2);bloco(41.2,18.2);bloco(23.0,18.6)
  o.caixote(25.0,19.0,1.2,Y).caixote(35.0,14.6,1.2,Y,{mat:'papelao'}).pneus(43.6,14.6,3,Y)

  // --- The head of the road: the first place ---------------------------------------------------------------
  o.caixote(56.9,14.9,1.5,Y).caixote(56.9,16.4,1.3,Y).caixote(56.8,15.1,1.2,Y+1.5,{mat:'papelao'}).caixote(48.6,20.6,1.3,Y).caixote(47.4,14.7,1.2,Y,{mat:'papelao'})
  o.caixa(50.4,Y,16.4,53.9,Y+1.15,17.2,{todos:'tijolo',topo:'concreto'});o.caixa(53.1,Y,17.2,53.9,Y+1.15,18.9,{todos:'tijolo',topo:'concreto'})
  bloco(49.2,17.6,'z',2.0);bloco(55.8,21.4,'x',2.2)
  o.placa(58.44,Y+2.3,17.5,-PI/2,5.2,2.0,{t:'VIADUTO NINGUÉM PASSA',s:'ligando nada a lugar nenhum',f:'#1f6b3a',c:'#ffffff'});o.placa(46.06,Y+1.5,21.1,PI/2,.01,.01,{t:'',f:'#fff',c:'#000'})
  cone(50.0,21.6,Y);cone(51.6,21.7,Y);cone(53.2,21.6,Y);o.tambor(57.7,19.5,Y,'#b8522f').tambor(57.8,18.7,Y,'#3f6f8f')

  // --- The street that was shut ------------------------------------------------------------------------------
  o.placa(48.06,2.6,37.6,PI/2,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(53.2,1.5,44.0,PI,3.4,1.1,{t:'DESVIO ↑',s:'pela esquerda, pela direita, sei lá',f:'#f28c1f',c:'#1d1d20'},{verso:true});for(const x of [51.8,54.6])o.tubo([x,0,44],[x,1.9,44],.035,'metal#b9bec2',{n:6});o.caixa(51.7,0,43.9,54.7,.9,44.1,'metal',{ver:false})
  carro(50.0,40.8,'z','#8a9aa8');o.caixote(57.6,38.8,1.5).caixote(57.6,40.4,1.3).caixote(57.5,39.2,1.1,1.5,{mat:'papelao'});bloco(54.6,38.6,'x',2.6,0);bloco(50.8,36.8,'x',2.2,0);cone(52.7,38.4);cone(56.4,37.2);o.pneus(57.8,44.6,4).pneus(48.6,36.6,3)
  o.placa(58.44,3.2,41,-PI/2,5.0,1.7,{t:'OBRA PARADA DESDE 1998',s:'voltamos já',f:'#fff8dc',c:'#b8301f'});o.placa(58.44,3.6,28,-PI/2,.01,.01,{t:'',f:'#fff',c:'#000'})
  // on the slope: something to hide behind as one goes up
  o.caixa(50.6,.4,29.4,52.6,2.55,30.0,'concreto#e4decf');o.caixa(54.4,1.2,25.6,56.4,3.2,26.2,'concreto#e4decf')

  // --- The yard where the attack begins -------------------------------------------------------------------------
  // the engineer's office: a box of tin
  {const x0=36.4,z0=43.0,x1=42.6,z1=45.4,B='zinco#5f8fb4';o.caixa(x0,0,z0,x1,2.6,z1,B);o.vao(38.0,z0,'n',.95,2.05,0,'porta#e8e2d0',{moldura:'metal#e4e2d6',peitoril:false});o.vao(40.6,z0,'n',1.5,.95,1.05,'janela',{moldura:'metal#e4e2d6'});o.placa(39.4,2.32,z0-.10,PI,4.4,.40,{t:'ENGENHEIRO: FUI ALMOÇAR (1998)',f:'#f4f1e8',c:'#1f4f86',liso:1})}
  // the toilets
  for(const [i,x] of [23.2,24.4].entries()){const c=['#2b8fd6','#37a85a'][i];o.caixa(x-.55,0,44.2,x+.55,2.25,45.3,'metal'+c);o.caixa(x-.42,.10,44.16,x+.42,2.0,44.2,'metal#e8ecef',{col:false});o.placa(x,1.55,44.15,PI,.62,.34,{t:'OCUPADO',f:'#d8322a',c:'#fff',liso:1})}
  // sand, gravel, the mixer
  const monte=(x,z,r,h,c)=>{o.bola(x,.0,z,r,h,r,'terra'+c,{n:14,m:6});o.caixa(x-r*.62,0,z-r*.62,x+r*.62,h*.62,z+r*.62,'terra',{ver:false})}
  monte(26.2,38.9,1.5,1.25,'#ffe2b8');monte(40.4,38.4,1.3,1.0,'#d8d4cc')
  const betoneira=(x,z,y=0)=>{o.tubo([x-.62,y+.42,z],[x-.62,y+.42,z+.10],.30,'neutro#1c1c1f',{n:12});o.tubo([x+.62,y+.42,z],[x+.62,y+.42,z+.10],.30,'neutro#1c1c1f',{n:12});for(const q of [-.55,.55])o.tubo([x+q,y+.3,z],[x+q*.4,y+1.05,z],.04,'metal#f2a01c',{n:5});o.tubo([x-.1,y+1.0,z-.42],[x+.12,y+1.30,z+.05],.42,'metal#f2a01c',{n:14,r1:.52});o.tubo([x+.12,y+1.30,z+.05],[x+.34,y+1.62,z+.52],.52,'metal#f2a01c',{n:14,r1:.26,tampa:false});o.caixa(x-.5,y,z-.45,x+.6,y+1.3,z+.5,'metal',{ver:false})}
  betoneira(28.6,39.0);o.caixote(31.6,41.6,1.4).caixote(33.0,41.6,1.2,0,{mat:'papelao'}).caixote(22.9,40.0,1.3,0,{mat:'papelao'})
  // bricks, by the thousand
  for(const [x0,z0,x1,z1,h] of [[34.6,37.4,36.2,38.4,1.15],[29.6,43.9,31.4,44.9,1.3],[32.0,44.1,33.4,45.0,.8]])o.caixa(x0,0,z0,x1,h,z1,'tijolo')
  o.placa(32.4,3.4,45.44,PI,7.4,2.4,{t:'AQUI TEM OBRA\nDO SEU DINHEIRO',s:'valor: muito · prazo: já foi',f:'#f2c21f',c:'#1d1d20'});o.placa(22.06,2.4,38.6,PI/2,2.2,1.4,{t:'USE CAPACETE',s:'e paciência',f:'#2f6f9f',c:'#ffffff'});o.placa(42.94,2.6,38.2,-PI/2,1.9,1.3,{t:'A →',f:'#f4efe2',c:'#d8322a'});o.placa(22.06,2.7,43.0,PI/2,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(43.06,2.9,41.5,-PI/2,.01,.01,{t:'',f:'#fff',c:'#000'})
  o.placa(16.0,2.5,44.44,PI,2.6,1.0,{t:'← B',s:'cuidado com o degrau',f:'#f4efe2',c:'#1f6fc4'})

  // --- The gap of the pipes ---------------------------------------------------------------------------------------
  // a pipe of concrete, open at both ends; the big one is walked through
  const manilha=(x0,y,z0,x1,z1,r,cor='concreto#cfc8b8')=>{const L=Math.hypot(x1-x0,z1-z0),ex=(x1-x0)/L,ez=(z1-z0)/L,n=18,P=[],F=[],T=[],anel=(q,R)=>{const k=P.length;for(let i=0;i<n;i++){const t=2*PI*i/n;P.push([x0+ex*q-ez*cos(t)*R,y+sin(t)*R,z0+ez*q+ex*cos(t)*R])}return k},R1=r+.13
    const g=Math.max(1,Math.round(L/1.2)),liga=(a,b,u)=>{for(let i=0;i<n;i++){const j=(i+1)%n;F.push([a+i,b+i,b+j,a+j]);T.push([[0,i*.4],[u,i*.4],[u,i*.4+.4],[0,i*.4+.4]])}};let f0=anel(0,R1),d0=anel(0,r);const f1=f0,d1=d0;for(let e=1;e<=g;e++){const f=anel(L*e/g,R1),d=anel(L*e/g,r);liga(f0,f,L/g);liga(d0,d,L/g);f0=f;d0=d}liga(f1,d1,.2);liga(f0,d0,.2);o.faces(P,F,cor,{uv:T,duplo:true})}
  {const x=30.4,r=1.18;manilha(x,1.02,23.4,x,30.2,r);for(const s of [-1,1])o.caixa(x+s*(r-.10),0,23.4,x+s*(r+.13),2.2,30.2,'concreto',{ver:false});o.caixa(x-r,2.12,23.4,x+r,2.36,30.2,'concreto',{ver:false});o.caixa(x-r+.12,0,23.4,x+r-.12,.07,30.2,'terra#c98a5a',{col:false})}
  for(const [x,y,z] of [[33.4,.62,24.4],[34.72,.62,24.4],[34.06,1.76,24.4]])manilha(x,y,z,x,z+3.0,.50);o.caixa(32.8,0,24.4,35.35,1.24,27.4,'concreto',{ver:false});o.caixa(33.5,1.24,24.4,34.6,2.3,27.4,'concreto',{ver:false})
  o.caixote(27.8,35.9,1.3).caixote(37.6,34.4,1.4);bloco(32.6,33.6,'x',2.6,0);o.tambor(38.0,32.2,0,'#c9a03a').tambor(37.9,31.5,0,'#3f6f8f');cone(29.2,35.8);cone(34.6,31.6);cone(35.4,36.2)
  o.placa(38.44,2.7,24.6,-PI/2,3.4,1.3,{t:'HOMENS TRABALHANDO',s:'só que não',f:'#f28c1f',c:'#1d1d20'});o.placa(38.44,3.9,33.4,-PI/2,3.2,1.2,{t:'PERIGO',s:'de ficar pronto',f:'#f2c21f',c:'#1d1d20'})
  // bars of iron, on trestles
  for(let i=0;i<7;i++)o.tubo([37.45+.10*i,.72+.03*(i%2),20.7],[37.45+.10*i,.72+.03*(i%2),23.2],.035,'metal#a8562f',{n:5});for(const z of [21.1,22.8])o.caixa(37.35,0,z-.05,38.2,.68,z+.05,'madeira');o.caixa(37.3,0,20.7,38.2,.8,23.2,'metal',{ver:false})
  // the skip
  o.caixa(35.9,.18,26.6,38.2,1.45,30.2,{todos:'metal#f2b01c',topo:'brita'});for(const z of [27.2,29.6])o.caixa(35.86,.10,z-.1,38.24,1.5,z+.1,'metal#b8801c',{col:false});o.caixa(35.9,0,26.6,38.2,.18,30.2,'metal',{ver:false});o.placa(35.84,.85,28.4,-PI/2,1.9,.62,{t:'CAÇAMBA',s:'entulho de luxo',f:'#f2b01c',c:'#1d1d20',liso:1})

  // --- Under the viaduct -----------------------------------------------------------------------------------------------
  o.caixote(28.0,14.6,1.4).caixote(38.2,19.1,1.4).caixote(39.6,19.2,1.2,0,{mat:'papelao'});o.caixa(36.6,0,14.0,38.4,1.1,15.0,'tijolo');monte(44.4,15.4,1.3,1.0,'#ffe2b8');betoneira(44.6,18.4);o.pneus(21.2,14.3,4).pneus(26.4,19.3,3)
  // a container across the middle: there is no seeing from one side of the works to the other
  o.caixa(29.2,0,15.7,35.4,2.3,18.0,{todos:'zinco#d8622a',topo:'metal#d8622a'});for(const x of [29.2,35.4])for(const z of [15.7,18.0])o.caixa(x-.06,0,z-.06,x+.06,2.34,z+.06,'metal#a8481c',{col:false});o.placa(32.3,1.35,18.02,0,4.2,1.1,{t:'CONTÉM 1 VIADUTO',s:'monte você mesmo',f:'#d8622a',c:'#fff3dc',liso:1});o.placa(32.3,1.35,15.68,PI,4.2,1.1,{t:'ESTE LADO PRA CIMA',s:'o outro também',f:'#d8622a',c:'#fff3dc',liso:1})
  redonda(26.6,16.4,.45,'#f2c21f',[.4,3.4],'#d8322a');for(const [x,z] of [[37.4,17],[27.0,16.8],[22.4,16.9],[43.4,16.9]])o.luz(x,Y-.58,z,1.5,.28,[1,.94,.78],17,{caixa:false})
  o.placa(20.06,1.7,16.8,PI/2,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(45.94,1.6,17.2,-PI/2,2.4,1.0,{t:'ACIDENTES: 0',s:'ninguém trabalha',f:'#2f8f55',c:'#fff'})

  // --- The pit: the second place ------------------------------------------------------------------------------------------
  {const y=-1.2;manilha(5.0,y+.62,9.1,8.4,9.1,.50);manilha(5.4,y+.62,10.3,8.8,10.3,.50);o.caixa(5.0,y,8.5,8.8,y+1.24,10.9,'concreto',{ver:false})
    for(const [x,z] of [[11.6,11.6],[11.6,16.4],[15.4,12.6]]){o.caixa(x-.45,y,z-.45,x+.45,y+.7,z+.45,'concreto');for(const [a,b] of [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])o.tubo([x+a,y+.7,z+b],[x+a+.03*sin(x+a*9),y+2.3+.2*sin(z+b*7),z+b],.022,'metal#a8562f',{n:5});for(const h of [1.1,1.5,1.9])for(const [a,b,c,d] of [[-.3,-.3,.3,-.3],[.3,-.3,.3,.3],[.3,.3,-.3,.3],[-.3,.3,-.3,-.3]])o.tubo([x+a,y+h,z+b],[x+c,y+h,z+d],.012,'metal#a8562f',{n:4,tampa:false})}
    o.caixote(4.4,13.0,1.4,y).caixote(4.4,14.5,1.4,y).caixote(4.5,13.6,1.2,y+1.4,{mat:'papelao'}).caixote(18.9,21.2,1.3,y).caixote(17.5,21.3,1.2,y,{mat:'papelao'}).caixote(10.6,21.2,1.3,y);o.caixa(8.4,y,14.8,11.0,y+1.15,15.3,'tijolo')
    o.caixa(12.6,y+.004,18.6,16.2,y+.012,21.0,'agua',{col:false});o.placa(3.56,1.3,12.4,PI/2,4.4,1.5,{t:'FUTURO METRÔ',s:'futuro mesmo',f:'#1f4f86',c:'#ffffff'});o.placa(11.6,1.6,21.94,PI,3.2,1.2,{t:'TESOURO?',s:'só achamos cano',f:'#fff8dc',c:'#8a4a22'})
    o.tambor(19.3,12.0,y,'#b8522f').tambor(19.2,12.8,y,'#2f6f5f').pneus(10.2,8.8,3,y)}
  // the crane, that went on holding what it held
  {const x=13.6,z=23.4,y=4.6,H=15.4,w=.55,M='metal#f2b01c'
    for(const [a,b] of [[-w,-w],[w,-w],[w,w],[-w,w]])o.tubo([x+a,y+.5,z+b],[x+a,H,z+b],.06,M,{n:5});for(let h=0;h<8;h++){const q=y+.5+h*1.28,s=h%2?1:-1;for(const [a,b,c,d] of [[-w,-w,w,-w],[w,-w,w,w],[w,w,-w,w],[-w,w,-w,-w]])o.tubo([x+a,q+(s>0?0:1.2),z+b],[x+c,q+(s>0?1.2:0),z+d],.03,M,{n:4,tampa:false})}
    const J=[x+.0,H,z];for(const [a,b] of [[-.4,0],[.4,0],[0,.9]])o.tubo([J[0]-7+0,H+b,z+a],[J[0]+26,H+b,z+a-7],.06,M,{n:5});for(let i=0;i<22;i++){const u=-7+i*1.5,v=u+1.5,k=q=>z-7*(q+7)/33;o.tubo([x+u,H,k(u)-.4],[x+v,H+.9,k(v)],.028,M,{n:4,tampa:false});o.tubo([x+u,H,k(u)+.4],[x+v,H+.9,k(v)],.028,M,{n:4,tampa:false})}
    o.caixa(x-6.8,H-1.6,z-.2,x-5.0,H,z+1.4,'concreto',{col:false});o.livre(x+.9,H-.9,z-.2,1.3,1.6,1.3,'metal#e8e4da');o.livre(x+1.56,H-.7,z-.2,.02,.8,1.0,'janela#7f9aa8')
    // a toilet, hung there by somebody with a sense of humour
    const c=[x+20.6,H,z-7*27.6/33];o.tubo([c[0],8.4,c[2]],[c[0],H,c[2]],.02,'neutro#1a1a1c',{n:4,tampa:false});o.livre(c[0],7.0,c[2],1.1,2.2,1.1,'metal#2b8fd6',{yaw:.5});o.livre(c[0]+.56*sin(.5),6.95,c[2]+.56*cos(.5),.84,1.9,.03,'metal#e8ecef',{yaw:.5});for(const [a,b] of [[-.4,-.4],[.4,.4]])o.tubo([c[0]+a,8.1,c[2]+b],[c[0],8.7,c[2]],.015,'neutro#1a1a1c',{n:4,tampa:false})}

  // --- The street of the hoardings ---------------------------------------------------------------------------------------------
  o.caixote(8.9,26.2,1.4).caixote(8.9,27.6,1.2,0,{mat:'papelao'}).caixote(4.4,33.6,1.5).caixote(4.4,35.1,1.3).caixote(4.3,33.8,1.1,1.5,{mat:'papelao'});bloco(6.6,30.4,'x',2.2,0);bloco(7.6,38.2,'x',2.4,0);o.tambor(4.2,24.4,0,'#3f6f8f').tambor(4.3,25.2,0,'#c9a03a').pneus(9.3,44.6,4).pneus(4.2,40.0,3)
  monte(5.4,43.9,1.2,.95,'#d8d4cc');cone(8.2,22.6);cone(5.0,22.5);o.livre(9.97,1.8,36.6,.05,2.2,3.4,'cartaz');o.livre(3.53,1.8,28.4,.05,2.2,3.0,'cartaz');o.placa(3.56,2.8,37.0,PI/2,3.6,1.2,{t:'VENDE-SE TIJOLO',s:'pouco uso',f:'#d8522a',c:'#ffe9a8'});o.placa(9.94,2.8,24.6,-PI/2,1.9,1.2,{t:'B ↑',f:'#f4efe2',c:'#1f6fc4'})
  o.caixote(13.2,41.2,1.3).caixote(20.8,43.8,1.2,0,{mat:'papelao'})

  // --- The storehouse ---------------------------------------------------------------------------------------------------------------
  for(const [x,z] of [[15.6,28.4],[21.8,28.4],[15.6,33.2],[21.8,33.2]])o.luz(x,3.22,z,1.9,.30,[1,.95,.82],9)
  armario(12.5,33.8,16.2,35.4,2.3,'#8f9a90');o.caixa(19.8,0,34.7,25,2.2,35.5,'mercadoria',{uv:'mundo'});o.caixa(16.6,0,29.2,21.2,1.05,30.0,{todos:'madeira#b98a5a',topo:'madeira'});o.caixa(17.0,1.05,29.3,18.4,1.6,29.9,'papelao',{uv:'caixa'});papel(20.2,1.05,29.6,14,.3)
  o.caixote(13.3,27.0,1.4).caixote(13.3,28.4,1.1,0,{mat:'papelao'}).caixote(24.2,29.6,1.3).caixote(24.2,28.3,1.1,0,{mat:'papelao'}).caixote(23.9,26.8,1.3).caixote(22.5,26.7,1.1,0,{mat:'papelao'});for(const [x,z] of [[18.8,26.4],[18.8,32.4]])o.caixa(x-.2,0,z-.2,x+.2,3.3,z+.2,'concreto')
  o.placa(18.8,2.65,26.04,0,4.2,.7,{t:'ALMOXARIFADO',s:'tem tudo, menos o que precisa',f:'#1f4f86',c:'#fff'});o.placa(12.54,2.3,27.4,PI/2,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(24.94,2.75,32.7,-PI/2,.01,.01,{t:'',f:'#fff',c:'#000'})
  // bags of cement
  for(const [x,z,n] of [[14.2,31.0,5],[15.3,31.0,3]]){for(let i=0;i<n;i++)o.livre(x+.04*sin(i*3),.09+.17*i,z+.03*cos(i*2),1.0,.16,.62,'neutro#c9bfa8',{yaw:.06*sin(i*5)});o.caixa(x-.5,0,z-.31,x+.5,.17*n,z+.31,'papelao',{ver:false})}

  // --- The canteen, where the defence begins ------------------------------------------------------------------------------------------
  o.toldo(28,2.5,38,2.5,'s',3.0,'#f2a01c',{fora:2.2,cai:.35});for(const [x,z] of [[30.0,4.0],[33.2,4.2],[36.4,4.0]])redonda(x,z,.55,'#f4f5f3',[.5,2.1,3.7,5.2],'#2f6f9f');o.placa(33,3.5,2.56,0,5.4,1.0,{t:'REFEITÓRIO',s:'arroz, feijão e poeira',f:'#d8322a',c:'#ffe9a8'});bebedouro(39.4,3.0,0);maquina(41.2,3.0,'s','#2f6f9f','CAFEZINHO','de ontem');planta(43.4,3.2)
  o.caixote(27.6,9.2,1.3,0,{mat:'papelao'}).caixote(42.8,9.2,1.4).caixote(41.4,9.3,1.1,0,{mat:'papelao'});o.caixa(36.0,0,8.4,37.8,1.1,9.0,'tijolo');cone(34.6,9.4);cone(39.0,8.8);o.vao(41.0,10,'n',2.6,2.5,0,'enrola#c0a070',{moldura:'concreto',peitoril:false})
  o.placa(27.0,3.4,2.56,0,1.9,1.0,{t:'← B',f:'#f4efe2',c:'#1f6fc4'});o.placa(43.94,2.7,9.1,-PI/2,1.6,1.0,{t:'A →',f:'#f4efe2',c:'#d8322a'});o.placa(38.4,2.9,9.94,PI,3.4,1.1,{t:'SILÊNCIO',s:'vigia dormindo',f:'#fff8dc',c:'#2f6f4f'})
  // the stairs that were finished, the only thing that was
  o.caixa(44,0,8,51,.01,8.01,'concreto',{ver:false});for(let i=0;i<=5;i++){const x=44.5+1.25*i,h=Y*(x-44)/7;o.tubo([x,h,4.12],[x,h+.95,4.12],.025,'metal#f2c21f',{n:5})}o.tubo([44.5,1.15,4.12],[50.75,Y+.84,4.12],.03,'metal#f2c21f',{n:6})
  o.placa(56.44,Y+2.0,8.6,-PI/2,3.4,1.2,{t:'SAÍDA',s:'não há',f:'#2f8f55',c:'#fff'});bloco(53.8,10.6,'x',2.2);o.caixote(55.6,5.0,1.3,Y).caixote(51.9,12.6,1.2,Y,{mat:'papelao'})
  // the corridor of the pipes
  for(const x of [16.4,22.2])o.luz(x,2.92,4.5,1.8,.3,[1,.96,.86],9);for(const [z,y,r,c] of [[2.75,2.3,.10,'#2b8fd6'],[2.75,2.0,.07,'#d8322a'],[2.75,1.75,.12,'#c9ccd0']])o.tubo([13.6,y,z],[25,y,z],r,'metal'+c,{n:8,tampa:false});o.caixote(20.0,5.8,1.2,0,{mat:'papelao'});o.placa(19.2,2.2,6.44,PI,2.8,.9,{t:'NÃO MEXA',s:'nem a gente sabe pra que serve',f:'#f2c21f',c:'#1d1d20'})

  // --- Posts and palms ------------------------------------------------------------------------------------------------------------------------
  o.poste(47.4,38.9,7.2,0,{braco:.3}).poste(10.6,44.0,7,0,{braco:1.2}).fio([47.4,7,38.9],[34,6.4,45.6],.9).fio([10.6,6.8,44],[24,6.4,45.6],.9);o.palmeira(42.2,40.8,6.2).palmeira(9.2,41.4,5.8).palmeira(26.2,3.6,5.4)
  void cadeira;void computador;void mesa
  // --- Where each side begins ----------------------------------------------------------------------------------------------------------------------
  o.ataque([26,41.6,0],[28.6,42.2,0],[30.6,40.0,0],[34.4,42.6,0],[36.6,40.6,0],[24.6,42.6,0],[33.4,39.8,0],[38.8,41.6,0]);o.defesa([27.0,5.8,PI],[29.4,6.4,PI],[31.8,6.0,PI],[34.2,6.6,PI],[36.6,6.0,PI],[28.2,7.6,PI],[33.0,7.8,PI],[38.6,6.8,PI])
  return o
}
