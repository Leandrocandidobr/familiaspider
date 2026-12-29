// Poeira 2: a town of red dirt in the inside of Goiás, at four in the
// afternoon. Three ways up from the south: the long street, the middle with
// its wooden gate, and the pamonha warehouse; the attack comes from the
// south, the defence from the little church.
import {obra} from '../obra.mjs'
const {PI,sin,cos}=Math
export default function(){
  const o=obra({nome:'poeira',titulo:'Poeira 2',x:60,z:52,alto:6.5,chao:'terra',parede:[{ate:3,mat:'barrado'},{mat:'reboco'}]})
  o.dia={sol:[-.62,.70,.36],solCor:[3.1,2.6,1.9],ceu:[.26,.46,.92],horizonte:[.80,.80,.78],chao:[.42,.26,.16],nevoa:'#e9c79c',neblina:[14,95]}
  o.fora='reboco#f0dcc0'
  const AZ=[{ate:3,mat:'barrado'},{mat:'reboco'}],OC=[{mat:'reboco#e9b872'}],RO=[{mat:'reboco#e08f6a'}],VE=[{mat:'reboco#b9cf9a'}],TJ=[{mat:'tijolo'}],BR=[{mat:'reboco#fbf6ea'}]
  // --- What is open -----------------------------------------------------------
  o.area('Largo da Rodada',20,42,40,50.5,{parede:AZ})
  o.area('Rua de baixo',40,43.5,57,49.5,{parede:OC})
  o.area('Rua Comprida',49.5,15,57,43.5,{parede:TJ})
  o.area('Praça do Coreto',38,3,57,15,{parede:OC,chao:'laje'})
  o.area('Meio',26,16,34,32,{piso:-1.2,parede:RO})
  o.area('Ladeira',26,32,34,42,{parede:RO})
  o.area('Largo da Igrejinha',22,3,36,16,{parede:BR,chao:'brita'})
  o.area('Passagem',36,5,38,9.5,{piso:1.2,teto:4.0,parede:'reboco#e9b872',forro:'madeira',chao:'laje'})
  o.area('Arco',17,6,22,9.5,{teto:3.4,parede:'tijolo',forro:'madeira',chao:'laje'})
  o.area('Buraco',17,12.5,22,14.5,{piso:.8,teto:2.9,parede:'tijolo',forro:'concreto',chao:'concreto',diz:null})
  o.area('Pátio da Pipa',3,3,17,18,{parede:TJ})
  o.area('Corredor',6,18,8.5,24,{teto:2.9,parede:'cobogo',forro:'concreto',chao:'laje'})
  o.area('Pamonharia',3,24,15,40,{teto:3.8,parede:[{ate:1.4,mat:'azulejo'},{mat:'reboco#e6d9a8'}],forro:'zinco',chao:'laje'})
  o.area('Beco',3,42,20,48,{parede:VE})
  o.area('Porta do beco',7.5,40,10.5,42,{teto:2.7,parede:'reboco#b9cf9a',forro:'concreto',chao:'laje',diz:null})
  o.area('Boteco',17,31,25,39,{teto:3.3,parede:[{ate:1.4,mat:'ladrilho'},{mat:'reboco#8fc7b8'}],forro:'madeira',chao:'granilite#e8c9b0'})
  o.area('Porta do boteco',25,35.5,26,38,{teto:2.6,parede:'reboco',forro:'madeira',chao:'granilite',diz:null})
  o.area('Fundos do boteco',15,33,17,35,{teto:2.5,parede:'reboco#8fc7b8',forro:'madeira',chao:'laje',diz:null})
  o.area('Beco da Escadinha',34,20,42,24,{piso:0,parede:VE})
  o.area('Escadinha',38,15,42,20,{piso:1.2,parede:VE,chao:'laje'})
  // --- How high the blocks are ----------------------------------------------------
  o.quadra(0,0,60,3,{alto:7.5});o.quadra(0,0,3,52,{alto:7});o.quadra(57,0,60,52,{alto:6});o.quadra(0,50.5,60,52,{alto:7})
  o.quadra(17,15,26,31,{alto:5.2});o.quadra(34,24,49.5,43.5,{alto:7.4});o.quadra(42,15,49.5,24,{alto:4.6});o.quadra(36,3,38,15,{alto:4.8});o.quadra(17,3,22,15,{alto:4.6});o.quadra(3,18,17,24,{alto:4.4,telhado:'zinco'});o.quadra(3,24,15,42,{alto:5.4,telhado:'zinco'});o.quadra(15,39,26,42,{alto:4.6})

  // --- Slopes and steps -----------------------------------------------------------------
  o.rampa(26,26,34,32,-1.2,0,'s','brita')               // from the middle up to the south
  o.rampa(26,16,34,19,-1.2,0,'n','brita')               // and up to the church
  o.escada(34,20.5,36.5,23.5,-1.2,0,'l','concreto')
  o.escada(38.2,20,41.8,22.4,0,1.2,'n','concreto')
  // the bandstand's floor in the square: the first place for the bomb
  o.caixa(38,0,5.5,47.5,1.2,15,{todos:'laje',lado:'tijolo#e8b89a'},{})
  o.rampa(47.5,10,51,13.5,0,1.2,'o',{todos:'laje',lado:'tijolo#e8b89a'})
  o.rampa(32.4,5.4,36,9.1,0,1.2,'l',{todos:'laje',lado:'tijolo'})
  o.escada(38,3.2,41,5.5,0,1.2,'s','concreto')
  o.caixa(47.3,1.2,5.5,47.5,2.0,9.8,'reboco#f4e8cf');o.caixa(47.3,1.2,13.7,47.5,2.0,15,'reboco#f4e8cf')
  o.bomba('A',40.5,7.5,46.5,13.5,1.2)
  o.bomba('B',4.5,9.5,12.5,16.5,0)
  o.marco('A',46.9,9.4,{y:1.2,h:3.0}).marco('B',8.95,13.57,{h:3.2})

  // --- The bandstand itself: eight posts and a roof, on the raised floor ------------
  {const cx=44,cz=8.6,y=1.2,R=1.9;for(let i=0;i<6;i++){const a=i*PI/3+PI/6,x=cx+R*cos(a),z=cz+R*sin(a);o.tubo([x,y,z],[x,y+2.7,z],.075,'neutro#f4efe2',{n:7});o.caixa(x-.09,y,z-.09,x+.09,y+2.7,z+.09,'metal',{ver:false})}
    o.tubo([cx,y+2.7,cz],[cx,y+2.95,cz],R+.45,'neutro#d8433a',{n:6,r1:R+.4});o.tubo([cx,y+2.95,cz],[cx,y+4.1,cz],R+.5,'telha',{n:6,r1:.12});o.bola(cx,y+4.25,cz,.17,.2,.17,'metal#e0b44a');o.caixa(cx-R,y+2.7,cz-R,cx+R,y+3.1,cz+R,'telha',{ver:false})}

  // --- The little church, over the defence -------------------------------------------------
  {const x=29,z=3,W=8.4;o.caixa(x-W/2,0,z,x+W/2,6.2,z+.5,'reboco#fffaf0');o.caixa(x-W/2-.12,0,z+.5,x-W/2+.5,6.2,z+.66,'reboco#6f9fd0',{col:false});o.caixa(x+W/2-.5,0,z+.5,x+W/2+.12,6.2,z+.66,'reboco#6f9fd0',{col:false});o.caixa(x-W/2-.12,6.2,z,x+W/2+.12,6.5,z+.72,'reboco#6f9fd0',{col:false})
    o.faces([[x-W/2,6.5,z+.6],[x+W/2,6.5,z+.6],[x+1.2,9.2,z+.6],[x-1.2,9.2,z+.6],[x-W/2,6.5,z],[x+W/2,6.5,z],[x+1.2,9.2,z],[x-1.2,9.2,z]],[[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7]],'reboco#fffaf0');o.caixa(x-1.2,9.2,z,x+1.2,11.4,z+.6,'reboco#fffaf0',{col:false});o.faces([[x-1.4,11.4,z+.7],[x+1.4,11.4,z+.7],[x,12.9,z+.35],[x-1.4,11.4,z-.05],[x+1.4,11.4,z-.05]],[[0,1,2],[4,3,2],[1,4,2],[3,0,2]],'telha')
    o.vao(x,z+.5,'s',2.1,3.3,0,'porta#7fb0e0',{moldura:'reboco#6f9fd0',peitoril:false});for(const q of [-1,1])o.vao(x+q*2.75,z+.5,'s',.9,1.5,3.3,'janela#a9cbe8',{moldura:'reboco#6f9fd0'});o.vao(x,z+.6,'s',.9,1.1,9.8,'neutro#33302c',{moldura:'reboco#6f9fd0'});o.bola(x,10.35,z+.7,.24,.3,.12,'metal#c9963a')
    o.tubo([x,12.8,z+.35],[x,13.9,z+.35],.05,'metal',{n:5});o.livre(x,13.5,z+.35,.55,.08,.08,'metal');o.caixa(x-2.2,0,z+.5,x+2.2,.18,z+1.7,'laje')}

  // --- The wooden gate across the middle, one leaf ajar -------------------------------------
  o.caixa(26,-1.2,21.9,30.1,1.9,22.2,'portao');o.caixa(30.5,-1.2,19.9,34,1.9,20.2,'portao');o.caixa(30.1,-1.2,21.75,30.45,2.3,22.35,'madeira#8a6a4a');o.caixa(30.15,-1.2,19.75,30.5,2.3,20.35,'madeira#8a6a4a')
  o.caixote(27.2,17.9,1.2,-.75);o.caixote(33.2,28.4,1.3,-.75)

  // --- Crates ----------------------------------------------------------------------------------
  o.caixote(41.0,14.2,1.3,1.2).caixote(42.35,14.2,1.3,1.2).caixote(41.6,14.2,1.1,2.5,{mat:'papelao'})
  o.caixote(39,8.2,1.3,1.2).caixote(46.6,14.3,1.1,1.2)
  o.caixote(55.9,4.3,1.5).caixote(55.9,5.95,1.5).caixote(55.9,4.9,1.3,1.5).caixote(52.2,9.0,1.4)
  o.caixote(51.0,25.6,1.6).caixote(51.0,25.6,1.3,1.6).caixote(55.8,31.2,1.5).caixote(54.1,31.4,1.2,0,{mat:'papelao'}).caixote(50.6,37.6,1.4).caixote(55.9,17.6,1.4)
  o.caixote(4.0,16.9,1.5).caixote(5.6,16.9,1.5).caixote(4.0,15.3,1.5).caixote(4.6,16.6,1.3,1.5).caixote(15.8,4.4,1.5).caixote(15.8,16.6,1.4).caixote(14.3,16.8,1.1,0,{mat:'papelao'})
  o.caixote(23.2,14.9,1.4).caixote(35,14.9,1.3).caixote(21.2,43.4,1.5).caixote(39,49.4,1.6).caixote(39,47.9,1.3).caixote(24.4,49.6,1.3)
  o.caixote(18.8,47.1,1.3).caixote(4.2,43.2,1.5).caixote(4.3,43.2,1.2,1.5,{mat:'papelao'})
  o.caixote(41.2,23.1,1.1,0,{mat:'papelao'})

  // --- The water truck, in the yard ------------------------------------------------------------------
  {const x=9.2,z=6.4;const az='metal#3f7fbf';o.caixa(x-3.6,.55,z-1.05,x+2.0,.95,z+1.05,'metal#44474c');o.tubo([x-3.5,1.95,z],[x+1.5,1.95,z],1.02,'metal#e8ecef',{n:14});o.caixa(x-3.5,.95,z-.92,x+1.5,2.85,z+.92,'metal',{ver:false});for(const q of [-3.4,-1,1.35])o.tubo([x+q,1.95,z],[x+q+.12,1.95,z],1.06,az,{n:14})
    o.tubo([x-1,2.9,z],[x-1,3.15,z],.32,'metal#44474c',{n:10});o.caixa(x+2.0,.55,z-1.1,x+3.7,2.55,z+1.1,az);o.caixa(x+2.35,1.65,z-1.12,x+3.35,2.3,z+1.12,'janela#7f9aa8',{col:false,uv:'caixa'});o.caixa(x+3.7,1.6,z-.95,x+3.74,2.35,z+.95,'janela#7f9aa8',{col:false,uv:'caixa'});o.caixa(x+3.7,.5,z-1.1,x+3.95,.85,z+1.1,'metal#d9dcde')
    for(const [a,b] of [[-2.7,1],[-1.7,1],[2.8,1],[-2.7,-1],[-1.7,-1],[2.8,-1]]){o.tubo([x+a,.48,z+b*1.12],[x+a,.48,z+b*.78],.48,'neutro#1c1c1f',{n:12});o.tubo([x+a,.48,z+b*1.13],[x+a,.48,z+b*1.0],.22,'metal#c9ccce',{n:8})}
    o.placa(x-1.1,1.95,z+1.03,0,3.6,.72,{t:'ÁGUA POTÁVEL',s:'(mais ou menos)',f:'#e8ecef',c:'#1d4f8f',liso:1});o.placa(x-1.1,1.95,z-1.03,PI,3.6,.72,{t:'BEBA COM MODERAÇÃO',f:'#e8ecef',c:'#1d4f8f',liso:1})}
  o.tambor(14.6,9.6,0,'#2f6f5f').tambor(15.3,10.0,0,'#b8522f').tambor(12.9,3.6,0,'#3f6f8f').pneus(16.2,11.6,4).pneus(3.8,8.9,3)
  // sheds and a wall of bricks to stand behind
  o.caixa(9.4,0,13.4,12.4,1.15,13.75,'tijolo');o.caixa(12.05,0,13.75,12.4,1.15,15.2,'tijolo')

  // --- The pamonha warehouse ----------------------------------------------------------------------------
  {const L=[['5.8',27.4],['12',27.4],['5.8',33],['12',33],['8.8',37.8]];for(const [x,z] of L)o.luz(+x,3.72,z,1.9,.28,[1,.95,.84],8)
    o.caixa(3,0,29.4,8.6,1.05,30.2,{todos:'azulejo',topo:'granito'});o.placa(5.8,2.55,24.08,0,4.2,1.0,{t:'PAMONHARIA DA DONA IRENE',s:'doce · sal · à moda',f:'#f2c21f',c:'#3a2410'});o.caixa(10.6,0,24,15,2.3,24.7,'mercadoria',{uv:'mundo'})
    o.caixote(13.9,29.2,1.4).caixote(13.9,30.7,1.4).caixote(13.9,29.8,1.2,1.4,{mat:'papelao'}).caixote(4.0,37.8,1.6).caixote(4.1,36.3,1.3).caixote(11.2,34.9,1.2,0,{mat:'papelao'})
    for(const [x,z] of [[9,31.4],[9,26.6]])o.caixa(x-.22,0,z-.22,x+.22,3.8,z+.22,'concreto')
    // sacks of corn
    for(const [x,z,y] of [[4.2,31.5,0],[4.2,32.4,0],[5.0,31.9,0],[4.4,31.9,.34]])o.bola(x,y+.2,z,.46,.22,.32,'neutro#c9a56a',{n:8,m:5});o.caixa(3.7,0,31.1,5.5,.6,32.8,'papelao',{ver:false})
    // pots of corn on the fire
    for(const x of [3.9,5.2])o.tubo([x,1.05,29.8],[x,1.6,29.8],.34,'metal#b9bec2',{n:12})}
  o.vao(8.95,42,'s',.01,.01,0,'porta',{moldura:null})

  // --- Zé's bar ---------------------------------------------------------------------------------------------
  {o.luz(20,3.22,33.6,.5,.5,[1,.82,.52],16);o.luz(22.6,3.22,37,.5,.5,[1,.82,.52],16);o.luz(18.6,3.22,37.4,.5,.5,[1,.82,.52],14)
    o.caixa(19,0,31.9,24.4,1.1,32.5,{todos:'madeira#a8764a',topo:'granito'});o.caixa(17,1.2,31,25,2.7,31.28,'mercadoria',{col:false});o.placa(21.6,2.98,31.06,0,4.6,.46,{t:'FIADO SÓ AMANHÃ',f:'#1d4f3a',c:'#ffe9a8'})
    o.caixa(23.9,0,33.2,24.9,1.9,34.1,{todos:'metal#d8433a'},{});o.placa(23.88,1.3,33.65,-PI/2,.8,.9,{t:'GELADA',f:'#d8433a',c:'#fff'})
    // the pool table, good to hide behind
    o.caixa(18.4,.55,34.2,20.6,.86,35.5,{todos:'madeira#7a4a2c',topo:'neutro#2f8f55'});for(const [a,b] of [[18.6,34.4],[20.4,34.4],[18.6,35.3],[20.4,35.3]])o.caixa(a-.08,0,b-.08,a+.08,.55,b+.08,'madeira#7a4a2c');for(const [a,b,c] of [[19.1,34.7,'#f4f1e8'],[19.8,35,'#d8322a'],[20,34.6,'#f2c21f'],[19.4,35.1,'#1f6fc4']])o.bola(a,.91,b,.05,.05,.05,'neutro'+c,{n:6,m:4})
    for(const [x,z] of [[23,36.3],[19.6,37.6]]){o.tubo([x,.70,z],[x,.75,z],.48,'neutro#e8b93a',{n:12});o.tubo([x,0,z],[x,.7,z],.05,'metal',{n:6});o.caixa(x-.35,0,z-.35,x+.35,.75,z+.35,'metal',{ver:false});for(const a of [.6,2.7,4.8]){const X=x+.72*cos(a),Z=z+.72*sin(a);o.livre(X,.42,Z,.4,.05,.4,'neutro#d8433a',{yaw:-a});o.livre(X+.2*cos(a),.68,Z+.2*sin(a),.05,.5,.4,'neutro#d8433a',{yaw:-a});for(const [p,q] of [[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]])o.tubo([X+p,0,Z+q],[X+p,.4,Z+q],.018,'metal',{n:4,tampa:false})}}}
  o.placa(26.06,2.98,36.75,PI/2,3.2,.72,{t:'BOTECO DO ZÉ',s:'desde ontem',f:'#d8322a',c:'#fff3dc'});o.toldo(26,35,26,38.5,'l',3.45,'#d8322a',{fora:1.2,cai:.4})

  // --- What is on the walls -----------------------------------------------------------------------------------
  const J='janela',jan=(x,z,l,y=1.2,w=1.2,h=1.3,m='reboco#f4efe2')=>o.vao(x,z,l,w,h,y,J,{moldura:m}),por=(x,z,l,c='',m='reboco#f4efe2',w=1.05)=>o.vao(x,z,l,w,2.15,0,'porta'+c,{moldura:m,peitoril:false}),aco=(x,z,l,w=2.4,h=2.4,c='')=>o.vao(x,z,l,w,h,0,'enrola'+c,{moldura:'concreto',peitoril:false})
  // the square where the attack begins
  jan(23.6,50.5,'n');por(26.4,50.5,'n','#6f9f6a');jan(29,50.5,'n');jan(33,50.5,'n');por(36,50.5,'n','#c96a4a');o.beiral(20,50.5,40,50.5,'n',3.6);aco(23,42,'s',2.6,2.5,'#d8c06a');o.beiral(20,42,25.6,42,'s',3.4)
  o.placa(23,2.95,42.1,0,3.2,.62,{t:'BORRACHARIA 24H',s:'fecha às 18h',f:'#f2c21f',c:'#1d1d20'});o.pneus(20.7,45.2,4).pneus(20.8,46.1,2).pneus(24.9,42.6,3)
  // a cart, a well and the phone booth
  {const x=31.5,z=46.2;o.caixa(x-1.5,.55,z-.8,x+1.5,.7,z+.8,'madeira');for(const q of [-.78,.72])o.caixa(x-1.5,.7,z+q,x+1.5,1.15,z+q+.06,'madeira');o.caixa(x-1.5,.7,z-.8,x-1.44,1.15,z+.8,'madeira');for(const q of [-.95,.95]){o.tubo([x+.1,.55,z+q],[x+.1,.55,z+q*1.08],.55,'madeira#6a4a30',{n:14});o.tubo([x+.1,.55,z+q*1.09],[x+.1,.55,z+q*1.12],.12,'metal#55585c',{n:8})}o.livre(x+2.3,.62,z-.4,1.7,.08,.08,'madeira',{rola:-.08});o.livre(x+2.3,.62,z+.4,1.7,.08,.08,'madeira',{rola:-.08});for(const [a,b,c] of [[-.9,.1,0],[-.2,-.3,0],[.5,.2,0],[-.4,.1,.3]])o.bola(x+a,.95+c,z+b,.4,.24,.3,'neutro#d9b878',{n:8,m:5});o.caixa(x-1.5,0,z-.8,x+1.5,1.4,z+.8,'madeira',{ver:false})}
  {const x=38.9,z=43.0;o.tubo([x,0,z],[x,2.0,z],.05,'metal#c9ccce',{n:7});o.bola(x,1.85,z+.18,.42,.52,.42,'neutro#f28c1f',{n:12,m:7});o.caixa(x-.18,1.15,z+.02,x+.18,1.7,z+.16,'neutro#2b5fa8',{col:false});o.caixa(x-.2,0,z-.2,x+.2,2,z+.3,'metal',{ver:false})}
  // the lower street and the long one
  jan(43.5,43.5,'s');por(46,43.5,'s','#7f9fc0');jan(48,43.5,'s',1.2,1);o.beiral(40,43.5,49.5,43.5,'s',3.5);aco(44,49.5,'n',2.8,2.6);jan(48,49.5,'n');por(50.6,49.5,'n');jan(53.2,49.5,'n');o.beiral(41,49.5,57,49.5,'n',3.5);o.placa(44,3.0,49.42,PI,3.4,.62,{t:'SALÃO DA CIDA',s:'corta-se até fiado',f:'#e86aa8',c:'#fff'})
  for(const z of [18.5,23,28,34.5,40])jan(57,z,'o',1.3,1.2,1.3,'reboco#e8d8b8');por(57,37.2,'o','#a86a4a');por(57,20.9,'o');aco(49.5,29.4,'l',3,2.6,'#8fb0c0');jan(49.5,22,'l',1.4);jan(49.5,34.6,'l',1.4);por(49.5,40.4,'l','#6f8f5a');o.beiral(57,15,57,43.5,'o',4.1);o.beiral(49.5,20,49.5,27.4,'l',3.8);o.beiral(49.5,31.6,49.5,43,'l',3.8)
  o.placa(49.6,3.0,29.4,PI/2,3.4,.7,{t:'MERCEARIA BOM PREÇO',s:'nem tão bom',f:'#1f6b3a',c:'#fff3dc'});o.toldo(49.5,27.7,49.5,31.1,'l',3.6,'#2f8f55',{fora:1.1,cai:.35})
  // a wall half fallen across the long street, with a way by it
  o.caixa(52.6,0,34.6,57,1.25,34.95,'tijolo');o.caixa(54.6,1.25,34.6,57,2.2,34.95,'tijolo');o.pneus(51.9,34.6,3)
  o.placa(56.93,3.4,31,-PI/2,3.6,1.6,{t:'VENDE-SE ESTE LOTE',s:'tratar com o dono (se achar)',f:'#fff8dc',c:'#b8301f'})
  // the square of the bandstand
  jan(41.8,3,'s',1.5);por(50,3,'s','#c98a4a');jan(52.6,3,'s',1.4);aco(55.2,3,'s',2.2,2.4);jan(44.6,3,'s',1.8);o.beiral(38,3,57,3,'s',4.2);jan(57,7.6,'o',1.4);jan(57,11.4,'o',1.4);o.beiral(57,3,57,15,'o',4.2);jan(51.6,15,'n',1.4);void 0
  o.placa(47.2,3.6,3.12,0,3.0,.7,{t:'CÂMARA MUNICIPAL',s:'volta depois do almoço',f:'#fffaf0',c:'#234a7a'})
  // the middle
  jan(26,24.6,'l',.2,1.2,1.3,'reboco#f4d8c8');por(34,17.7,'o','',undefined);jan(26,29.6,'l',.6);jan(34,30.4,'o',.8);jan(34,36,'o',1.3);por(34,39,'o','#7fb0a0');jan(26,40.6,'l',1.3,1);o.beiral(26,22,26,31,'l',3.2);o.beiral(34,25,34,41.8,'o',3.9);o.beiral(26,31.2,26,34.8,'l',3.9)
  // the church's square
  jan(22,4.6,'l',1.3);jan(22,11,'l',1.3);por(36,12.4,'o','#8fb06a');jan(36,14,'o',1.3,1);o.beiral(22,3,22,5.8,'l',3.5);o.beiral(22,9.7,22,16,'l',3.5);o.beiral(36,9.7,36,16,'o',3.5);o.beiral(36,3,36,4.8,'o',3.5)
  // the yard of the truck
  aco(3,10.8,'l',2.8,2.6,'#c0a070');jan(3,5.4,'l',1.6);jan(9,3,'s',1.7,1.6);jan(13.2,3,'s',1.7);aco(17,16,'o',2.4,2.5);o.beiral(3,3,17,3,'s',4.0);o.beiral(3,4,3,18,'l',4.0);o.placa(3.1,3.05,10.8,PI/2,3.0,.66,{t:'DEPÓSITO',s:'proibido depositar',f:'#e8e2d0',c:'#8a2a1f'})
  o.livre(11.6,2.7,17.97,3.4,1.5,.06,'cartaz')
  // the alley
  jan(14,42,'s');jan(16.8,42,'s');por(5,42,'s','#c98a4a');aco(6,48,'n',2.6,2.5,'#9fb0a0');jan(10,48,'n');por(13,48,'n','#7f9fc0');jan(16,48,'n');o.beiral(3,42,20,42,'s',3.5);o.beiral(3,48,20,48,'n',3.5)
  o.placa(12.1,2.85,42.08,0,2.8,.6,{t:'PAMONHA →',f:'#f2c21f',c:'#3a2410'});o.livre(18.9,1.7,41.97,2.0,2.2,.06,'cartaz')
  // the steps' alley
  jan(36.4,20,'s',1.4,1);por(40.2,24,'n');jan(37,24,'n',1.4);jan(38,17.6,'l',2.5,1,1);o.beiral(34,24,42,24,'n',3.4);o.beiral(42,15,42,24,'o',4.2)
  o.placa(34.08,2.4,22,PI/2,1.2,1.2,{t:'A',f:'#f4efe2',c:'#d8322a',grande:1});o.placa(52.2,2.0,14.93,PI,1.2,1.2,{t:'A',f:'#f4efe2',c:'#d8322a',grande:1})
  o.placa(21.93,2.3,10.6,-PI/2,1.2,1.2,{t:'B',f:'#f4efe2',c:'#1f6fc4',grande:1});o.placa(7.25,2.4,41.96,PI,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(9.6,2.3,23.95,PI,1.2,1.2,{t:'B',f:'#f4efe2',c:'#1f6fc4',grande:1})

  // --- Posts, wires, washing, palms --------------------------------------------------------------------------
  o.poste(39.4,43.9,7,0,{braco:.3}).poste(56.4,42.6,7,0,{braco:1.2}).poste(35.3,3.8,7,0,{braco:.2}).poste(20.6,42.6,7,0,{braco:.4}).poste(50.1,15.7,7,0,{braco:.9})
  o.fio([39.4,6.8,43.9],[56.4,6.8,42.6],.9).fio([39.4,6.8,43.9],[20.6,6.8,42.6],1).fio([56.4,6.8,42.6],[50.1,6.8,15.7],1.1).fio([50.1,6.8,15.7],[35.3,6.8,3.8],.8).fio([39.6,6.6,43.9],[56.6,6.6,42.6],1.2)
  // little flags of a feast from side to side
  for(const [a,b,n] of [[[20,5.4,45],[40,5.6,46.6],22],[[26,3.7,33.5],[34,4.2,33.5],10],[[26,3.6,37.5],[34,4.2,38],10],[[22,4.6,8],[36,4.6,10],16],[[49.5,4.4,37],[57,4.4,38.4],9]]){const C=['#e23b3b','#f2c21f','#2b8fd6','#37a85a','#f4f1e8'];o.fio(a,b,.5,.01,'#e8e2d0');for(let i=1;i<n;i++){const t=i/n,p=a.map((v,j)=>v+(b[j]-v)*t);p[1]-=2*t*(1-t);const dx=(b[0]-a[0])/n*.36,dz=(b[2]-a[2])/n*.36;o.faces([[p[0]-dx,p[1],p[2]-dz],[p[0]+dx,p[1],p[2]+dz],[p[0]+dx,p[1]-.34,p[2]+dz],[p[0],p[1]-.2,p[2]],[p[0]-dx,p[1]-.34,p[2]-dz]],[[0,3,1],[0,4,3],[3,2,1]],'lona'+C[i%5],{duplo:true})}}
  // washing across the alley
  o.fio([3.1,3.1,45.4],[11.5,3.3,44.6],.35,.01,'#e8e2d0');[['#f4f1e8',.9],['#2b8fd6',.7],['#e23b3b',.8],['#f2c21f',.6],['#f4f1e8',.8]].forEach(([c,w],i)=>{const t=.16+i*.17,x=3.1+8.4*t,z=45.4-.8*t,y=3.1+.2*t-.35*4*t*(1-t);o.livre(x,y-.42,z,w,.82,.02,'lona'+c,{yaw:.09})})
  o.palmeira(53.6,6.2,6.4).palmeira(34.4,48.6,6.8).palmeira(24.6,5.6,5.8).palmeira(15.7,13.9,6.2)
  // a dry bed of flowers and a bench by the church
  o.caixa(33.2,0,4.0,35.2,.45,5.0,{todos:'tijolo',topo:'terra'});o.caixa(23,.42,9.8,23.5,.5,11.6,'madeira');for(const z of [10,11.3])o.caixa(23.05,0,z,23.45,.42,z+.15,'concreto')

  // --- Where each side begins ------------------------------------------------------------------------------------
  o.ataque([23,44.6,0],[26,47.6,0],[28.4,45,0],[34.6,45,0],[36.8,47.4,0],[28,48.8,0],[33,49,0],[37,44.6,0]);o.defesa([25,7,PI],[27.4,9.4,PI],[30.2,7.2,PI],[34.6,11.6,PI],[26.4,12.4,PI],[31.4,12.4,PI],[33.4,13.8,PI],[24.6,10.4,PI])
  void sin
  return o
}
