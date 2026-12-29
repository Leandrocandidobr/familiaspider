// Camelódromo: a street market under coloured tarpaulins. The attack comes
// from the wide pavement to the south, the defence from the street behind, to
// the north. The bomb goes to the stand of the telephones (A), in the open
// under a balcony, or into the pastel shop (B).
import {obra} from '../obra.mjs'
import {moveis} from './moveis.mjs'
const {PI,sin,cos,round,max}=Math
export default function(){
  const RO=[{ate:3.2,mat:'barrado#e8b89a'},{mat:'reboco#e8b89a'}],AZ=[{mat:'reboco#9fc4d6'}],PA=[{ate:1.6,mat:'azulejo#f2d9a0'},{mat:'reboco#f4ecd2'}],LO=[{ate:1.1,mat:'reboco#d8433a'},{mat:'reboco#f7efe0'}],IM=[{ate:1.2,mat:'reboco#6f4f9f'},{mat:'reboco#ece6f0'}],SO=[{mat:'reboco#e6d2b0'}]
  const o=obra({nome:'camelodromo',titulo:'Camelódromo',x:46,z:42,alto:6.4,chao:'asfalto',parede:RO,telhado:'telha'})
  o.dia={sol:[.46,.80,.38],solCor:[3.2,2.75,2.1],ceu:[.27,.48,.95],horizonte:[.82,.82,.80],chao:[.30,.28,.25],nevoa:'#e6d6c0',neblina:[18,110]};o.fora='reboco#ead9bc'
  // --- What is open --------------------------------------------------------------------
  o.area('Calçadão',7,34,37,40.5,{chao:'calcada',parede:AZ})
  o.area('Camelódromo',12,8,34,34,{parede:RO})
  o.area('Rua dos Fundos',14,1.5,32,6.5,{parede:'tijolo',chao:'asfalto'})
  for(const x of [15,28])o.area('Arco '+x,x,6.5,x+3,8,{teto:3.1,parede:'tijolo',forro:'concreto',diz:null})
  o.area('Pastelaria',1.5,10,11,20,{teto:3.4,parede:PA,chao:'ladrilho#e8dcc0',forro:'madeira#e6d2b0'})
  for(const z of [11,16.5])o.area('Porta '+z,11,z,12,z+2.5,{teto:2.6,parede:PA,chao:'ladrilho#e8dcc0',forro:'concreto',diz:null})
  o.area('Cozinha',4,2.5,10,9,{teto:3,parede:'azulejo',chao:'ladrilho',forro:'concreto'})
  o.area('Porta da cozinha',5.5,9,8,10,{teto:2.5,parede:'azulejo',chao:'ladrilho',forro:'concreto',diz:null});o.area('Beco da cozinha',10,3,14,5.5,{teto:2.7,parede:'tijolo',chao:'concreto',forro:'concreto',diz:null})
  o.area('Loja de 1,99',2,23.5,11,33,{teto:3.3,parede:LO,chao:'granilite'})
  o.area('Porta da loja',7.5,33,10.5,34,{teto:2.7,parede:LO,chao:'granilite',forro:'concreto',diz:null});o.area('Porta da loja 2',11,26,12,28.5,{teto:2.6,parede:LO,chao:'granilite',forro:'concreto',diz:null})
  o.area('Estoque',3.5,20,6.5,23.5,{teto:2.8,parede:'reboco#c9bfae',chao:'concreto',forro:'concreto'})
  o.area('Galeria do Importado',35,19,44,33,{teto:3.2,parede:IM,chao:'ladrilho#dcd6e4'})
  o.area('Porta da galeria',35.5,33,38.5,34,{teto:2.7,parede:IM,chao:'ladrilho#dcd6e4',forro:'concreto',diz:null});o.area('Porta da galeria 2',34,24,35,26.5,{teto:2.6,parede:IM,chao:'ladrilho#dcd6e4',forro:'concreto',diz:null})
  o.area('Escada da galeria',41,17,44,24,{teto:5.2,parede:IM,chao:'ladrilho#dcd6e4',diz:null})
  o.area('Sobreloja',37,3,44,17,{piso:2.2,teto:5.2,parede:SO,chao:'madeira',forro:'madeira#d8c09a'})
  o.area('Sacada',34,10,37,17,{piso:2.2,teto:5.2,parede:SO,chao:'madeira',forro:'telha'})
  o.area('Escada dos fundos',32,3,37,5.5,{teto:5.2,parede:'tijolo',chao:'concreto',forro:'concreto',diz:null})
  // --- How high the blocks are -----------------------------------------------------------------
  o.quadra(0,0,46,1.5,{alto:6.8});o.quadra(0,40.5,46,42,{alto:7.2});o.quadra(0,1.5,14,9.5,{alto:4.6});o.quadra(0,9.5,12,22,{alto:5.0});o.quadra(0,22,12,34,{alto:5.4});o.quadra(12,6.5,34,8,{alto:4.6});o.quadra(34,0,46,18,{alto:6.2});o.quadra(34,18,46,34,{alto:5.6});o.quadra(0,34,7,42,{alto:7.4});o.quadra(37,34,46,42,{alto:7})
  // --- Steps -----------------------------------------------------------------------------------------
  o.escada(41,17,44,22.4,0,2.2,'n','concreto#cfc6da');o.escada(32,3,37,5.5,0,2.2,'l','concreto')
  o.bomba('A',25,9,33,15.2,0);o.bomba('B',3,12,10,19,0)
  o.marco('A',29.1,12.1,{y:2.6,h:.75}).marco('B',8.2,15.6,{teto:3.4,s:.38})
  const acende=o.luz;o.luz=(x,y,z,w,d,c,f,op)=>acende(x,y,z,w,d,c,f*3.4,op)
  const {cadeira,papel,mesa,redonda,planta,coluna,ventilador,maquina,carro,mala}=moveis(o)

  // --- Stalls. Of the high ones nobody sees the other side; the low ones only hide who crouches ------------
  const hex=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2)
  // a tarpaulin: the sun comes through it in its colour
  const lona=(x0,z0,x1,z1,y,cor,{cai=.18,luz=.55,borda=true}={})=>{const n=4,P=[],F=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=i/n,b=j/n;P.push([x0+(x1-x0)*a,y-cai*16*a*(1-a)*b*(1-b)+(borda?0:.04*sin(i*2+j)),z0+(z1-z0)*b])}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;F.push([k,k+n+1,k+n+2,k+1])}o.faces(P,F,'lona'+cor)
    const c=hex(cor).map(v=>max(.05,v));acende((x0+x1)/2,y-cai-.03,(z0+z1)/2,x1-x0,z1-z0,c,luz*3.1,{caixa:false,mostra:1.5})
    if(borda)for(const [a,b,c2,d] of [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]])o.faces([[a,y,b],[c2,y,d],[c2,y-.24,d],[a,y-.24,b]],[[0,1,2,3]],'lona'+cor,{duplo:true})}
  const postes=(x0,z0,x1,z1,h,y0=0)=>{for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]])o.tubo([x,y0,z],[x,h,z],.035,'metal#b9bec2',{n:6})}
  const alta=(x0,z0,x1,z1,mat,cor,letreiros=[],h=2.25)=>{o.caixa(x0+.12,0,z0+.12,x1-.12,h,z1-.12,{todos:mat,topo:'lona'+cor},{uv:'mundo'});for(const [a,b,c,d] of [[x0,z0+.12,x0+.12,z1-.12],[x1-.12,z0+.12,x1,z1-.12],[x0+.12,z0,x1-.12,z0+.12],[x0+.12,z1-.12,x1-.12,z1]])o.caixa(a,0,b,c,.42,d,'madeira#a8764a',{col:false});postes(x0,z0,x1,z1,2.62);lona(x0-.32,z0-.32,x1+.32,z1+.32,2.72,cor);letras(x0,z0,x1,z1,letreiros,cor)}
  const letras=(x0,z0,x1,z1,L,cor)=>{for(const [l,t,s,f=cor,c='#ffffff'] of L){const e=l==='l'||l==='o',w=(e?z1-z0:x1-x0)*.78,q=l==='l'?[x1+.34,(z0+z1)/2,PI/2]:l==='o'?[x0-.34,(z0+z1)/2,-PI/2]:l==='s'?[(x0+x1)/2,z1+.34,0]:[(x0+x1)/2,z0-.34,PI];o.placa(q[0],2.44,q[1],q[2],w,.46,{t,s,f,c,liso:1})}}
  const baixa=(x0,z0,x1,z1,mat,cor,letreiros=[],h=1.02)=>{o.caixa(x0,0,z0,x1,h-.12,z1,{todos:'madeira#b98a5a',topo:'madeira'});o.caixa(x0+.04,h-.12,z0+.04,x1-.04,h,z1-.04,{todos:'neutro#f4efe2',topo:mat},{col:false,uv:'mundo'});o.caixa(x0,h-.12,z0,x1,h,z1,'madeira',{ver:false});postes(x0,z0,x1,z1,2.62);lona(x0-.3,z0-.3,x1+.3,z1+.3,2.72,cor);letras(x0,z0,x1,z1,letreiros,cor)}
  // the row that parts the pavement from the market
  alta(12.2,32.4,15.4,34.0,'roupa','#2b8fd6',[['s','MEIA 3 POR 10','só pé esquerdo'],['n','CUECA RESISTENTE']]);alta(18.6,32.4,24.8,34.0,'mercadoria','#d8433a',[['s','LEVE 3, PAGUE 4','promoção de verdade'],['n','TUDO ORIGINAL','da China']]);alta(28.4,32.4,33.8,34.0,'mercadoria','#2f8f55',[['s','RELÓGIO SUÍÇO','de Anápolis'],['n','ÓCULOS QUE VÊ','até o futuro']])
  // first street of stalls
  alta(14.6,27.2,19.4,30.0,'roupa','#f2a81f',[['s','VESTIDO DE FESTA','e de velório'],['n','CAMISA DO TIME','qualquer time']]);baixa(22.2,27.4,26.6,29.8,'mercadoria','#8f3f9f',[['s','PILHA','dura até a esquina'],['n','CONSERTO DE TUDO','menos casamento']]);alta(30.0,27.0,33.8,30.0,'mercadoria','#2b8fd6',[['s','GUARDA-CHUVA','só quando chove'],['o','CONTROLE REMOTO','acha o seu']])
  // second
  baixa(12.2,21.6,15.6,24.2,'fruta','#2f8f55',[['l','FRUTA DA ÉPOCA','da época passada'],['s','BANANA']]);alta(18.4,21.2,23.6,24.6,'mercadoria','#d8433a',[['s','BRINQUEDO QUE APITA','desculpa, pai'],['n','DVD DO FILME','que nem lançou'],['l','CARREGADOR UNIVERSAL']]);alta(26.8,21.6,31.6,24.4,'roupa','#e86aa8',[['s','BONÉ E CHAPÉU'],['n','TÊNIS QUE CORRE SOZINHO'],['o','CINTO']])
  // third
  alta(14.6,15.4,19.8,18.4,'roupa','#2b8fd6',[['s','UNIFORME ESCOLAR','tamanho único'],['n','FANTASIA DE CHEFE'],['l','PIJAMA DE SAIR']]);baixa(22.4,15.8,24.6,18.6,'mercadoria','#f2a81f',[['s','ERVA PRA TUDO']]);alta(27.0,16.6,31.4,18.8,'mercadoria','#8f3f9f',[['s','SOM PRA CARRO','treme o vidro do vizinho'],['n','CAIXINHA DE SOM']])
  // fourth
  alta(14.2,9.6,19.0,12.6,'mercadoria','#2f8f55',[['s','PANELA QUE NÃO GRUDA','nem esquenta'],['l','RALO, FUNIL','e coador'],['n','TEMOS TROCO','não temos']]);baixa(21.2,9.2,23.4,12.4,'fruta','#d8433a',[['s','TOMATE'],['l','LARANJA','espreme na hora'],['o','PEQUI','cuidado com o caroço']])

  // --- The stand of the telephones: the first place -----------------------------------------------------
  {const x0=27.6,z0=11.0,x1=30.6,z1=13.2;o.caixa(x0,0,z0,x1,1.05,z1,{todos:'metal#2f3f8f',topo:'metal#e6e9ec'});o.caixa(x0+.9,1.05,z0+.8,x1-.9,2.3,z1-.8,'mercadoria',{uv:'mundo'});postes(x0,z0,x1,z1,2.62);lona(x0-.4,z0-.4,x1+.4,z1+.4,2.74,'#f2c21f');letras(x0-.05,z0-.05,x1+.05,z1+.05,[['s','BANCA DO CELULAR','capinha, película e fofoca','#2f3f8f'],['n','DESBLOQUEIA','até coração','#2f3f8f'],['l','PELÍCULA 3D','#2f3f8f'],['o','CHIP SEM SINAL',undefined,'#2f3f8f']],'#2f3f8f');for(let i=0;i<9;i++)o.livre(x0+.25+i*.31,1.075,z1-.32,.09,.02,.18,'neutro'+['#1d1d20','#e86aa8','#2b8fd6'][i%3],{yaw:.1*(i%4)});for(let i=0;i<9;i++)o.livre(x0+.25+i*.31,1.075,z0+.32,.09,.02,.18,'neutro'+['#f4f1e8','#1d1d20','#2f8f55'][i%3],{yaw:-.1*(i%4)})}
  o.caixote(32.9,16.0,1.1).caixote(31.7,16.0,1.1,0,{mat:'papelao'}).caixote(33.0,14.9,1.1,0,{mat:'papelao'}).caixote(33.0,14.9,1.0,1.1,{mat:'papelao'}).caixote(25.2,8.7,1.3).caixote(32.8,9.0,1.4).caixote(26.0,15.0,1.1,0,{mat:'papelao'});o.placa(33.94,1.45,12.4,-PI/2,1.3,1.3,{t:'A',f:'#f4efe2',c:'#d8322a',grande:1});o.placa(23.2,3.3,8.06,0,4.6,1.2,{t:'OLHA O RAPA!',s:'(corre)',f:'#fff8dc',c:'#d8322a'})
  // the balcony over it: a rail, and a way down for who is not afraid
  for(const [a,b] of [[10,13.4],[14.6,17]]){o.caixa(34,2.2,a,34.12,3.1,b,{todos:'madeira#8a5a34'});}
  for(const z of [10.1,13.4,14.6,16.9])o.caixa(34,2.2,z-.07,34.14,5.2,z+.07,'madeira#6a4428');o.placa(33.98,1.9,15.6,-PI/2,.01,.01,{t:'',f:'#fff',c:'#000'})

  // --- The wide pavement: where the attack begins ---------------------------------------------------------
  o.placa(22,4.4,34.62,0,.01,.01,{t:'',f:'#fff',c:'#000'});for(const x of [15.55,18.45,24.95,28.25])o.tubo([x,0,34.2],[x,4.6,34.2],.07,'metal#d8322a',{n:8});o.livre(22,4.35,34.2,13.4,1.1,.08,'metal#f2c21f');o.placa(22,4.35,34.26,0,13.0,1.0,{t:'CAMELÓDROMO MUNICIPAL',s:'aqui o genérico é original',f:'#f2c21f',c:'#b8301f'});o.placa(22,4.35,34.14,PI,13.0,1.0,{t:'VOLTE SEMPRE',s:'sem nota, sem troca, sem garantia',f:'#f2c21f',c:'#b8301f'})
  const jan=(x,z,l,y=1.3,w=1.3,h=1.3,m='reboco#f4efe2')=>o.vao(x,z,l,w,h,y,'janela',{moldura:m}),por=(x,z,l,c='',w=1.05)=>o.vao(x,z,l,w,2.15,0,'porta'+c,{moldura:'reboco#f4efe2',peitoril:false}),aco=(x,z,l,w=2.6,h=2.5,c='')=>o.vao(x,z,l,w,h,0,'enrola'+c,{moldura:'concreto',peitoril:false})
  for(const [x,c] of [[10,'#8fb0c0'],[17,'#d8c06a'],[27,'#b8a0c0'],[34,'#9fc0a0']])aco(x,40.5,'n',3,2.7,c);por(13.4,40.5,'n','#c98a4a');por(30.4,40.5,'n','#6f9f6a');jan(22,40.5,'n',1.4,2.2,1.4);for(const x of [10,13.6,18,22,27,30.6,34])jan(x,40.5,'n',4.4,1.1,1.5);o.beiral(7,40.5,37,40.5,'n',3.9);aco(7,37.2,'l',3,2.6,'#c0a070');por(37,37.6,'o','#7f9fc0');jan(37,35.3,'o');
  o.placa(17,3.25,40.44,PI,3.8,.72,{t:'RUA 44 E MEIO',s:'a moda que ficou pela metade',f:'#1f4f86',c:'#fff'});o.placa(27,3.25,40.44,PI,3.8,.72,{t:'EMPRÉSTIMO JÁ',s:'pague pra sempre',f:'#2f8f55',c:'#fff'});o.placa(10,3.25,40.44,PI,3.6,.72,{t:'COMPRO OURO',s:'e dente',f:'#f2c21f',c:'#1d1d20'});o.placa(34,3.25,40.44,PI,3.4,.72,{t:'CHAVEIRO TRANCADO',f:'#d8322a',c:'#fff'});o.placa(7.06,3.2,37.2,PI/2,3.6,.8,{t:'ESTACIONAMENTO',s:'cabe um, com jeitinho',f:'#1d1d20',c:'#f2c21f'})
  o.placa(9,2.98,34.06,0,2.8,.5,{t:'LOJA DE 1,99',s:undefined,f:'#d8433a',c:'#fff'});o.placa(37.06,2.98,34.06,0,2.8,.5,{t:'IMPORTADO DE GOIANIRA',f:'#6f4f9f',c:'#fff'})
  carro(10.2,37.6,'x','#c9ccce');{const x=33.2,z=37.4;o.caixa(x-1.0,.5,z-.5,x+1.0,1.1,z+.5,{todos:'metal#2f8f55',topo:'metal#d9dcde'});for(const q of [-.7,.7])for(const b of [-.5,.5])o.tubo([x+q,.24,z+b],[x+q,.24,z+b*.86],.24,'neutro#1c1c1f',{n:10});postes(x-1,z-.5,x+1,z+.5,2.3,1.1);lona(x-1.3,z-.8,x+1.3,z+.8,2.4,'#2f8f55');o.caixa(x-1,0,z-.5,x+1,.6,z+.5,'metal',{ver:false});for(const b of [-1,1])o.placa(x,.80,z+b*.505,b>0?0:PI,1.8,.46,{t:'MILHO VERDE',s:'e amarelo',f:'#2f8f55',c:'#ffe9a8',liso:1});for(let i=0;i<7;i++)o.bola(x-.7+i*.22,1.16,z+.1*(i%3-1),.15,.05,.05,'neutro#f2c21f',{n:7,m:4})}
  o.caixa(20.4,0,37.2,23.6,.5,38.2,{todos:'concreto',topo:'terra'});o.palmeira(22,37.7,6.2);for(let i=0;i<6;i++)o.bola(20.8+i*.48,.64,37.7,.26,.26,.3,'grama#5f8f45',{n:7,m:5});o.caixote(14.8,39.6,1.3).caixote(16.0,39.7,1.1,0,{mat:'papelao'}).caixote(28.9,39.7,1.2,0,{mat:'papelao'}).caixote(13.0,35.0,1.1);o.poste(25.6,39.9,6.8,0,{braco:.1}).poste(12.4,31.7,6.4,0,{braco:1.2}).fio([25.6,6.5,39.9],[12.4,6.1,31.7],.8)

  // --- Over the streets of the market: more cloth, flags, wires ---------------------------------------------
  for(const [a,b,c,d,y,k] of [[19.6,26.9,22.0,30.2,3.35,'#f28c1f'],[15.8,18.8,18.2,24.0,3.45,'#2b8fd6'],[24.0,18.9,26.6,25.0,3.4,'#2f8f55'],[20.0,12.8,22.2,18.4,3.4,'#e86aa8'],[31.8,19.2,34,23.6,3.3,'#f2a81f'],[12,12.9,14.4,15.2,3.3,'#d8433a']])lona(a,b,c,d,y,k,{cai:.4,luz:.5,borda:false})
  o.fio([12,4.2,20],[34,4.4,19],.6).fio([12,4.4,26],[34,4.0,26],.7).fio([12.4,6.1,31.7],[34,4.8,22],1)
  for(const [a,b,n] of [[[12,4.0,30.8],[34,4.2,31.2],24],[[12,3.9,13.2],[34,4.6,8.6],24],[[15,4.4,1.6],[31,4.4,6.4],16]]){const C=['#e23b3b','#f2c21f','#2b8fd6','#37a85a','#f4f1e8'];o.fio(a,b,.5,.01,'#e8e2d0');for(let i=1;i<n;i++){const t=i/n,p=a.map((v,j)=>v+(b[j]-v)*t);p[1]-=2*t*(1-t);const dx=(b[0]-a[0])/n*.36,dz=(b[2]-a[2])/n*.36;o.faces([[p[0]-dx,p[1],p[2]-dz],[p[0]+dx,p[1],p[2]+dz],[p[0]+dx,p[1]-.34,p[2]+dz],[p[0],p[1]-.2,p[2]],[p[0]-dx,p[1]-.34,p[2]-dz]],[[0,3,1],[0,4,3],[3,2,1]],'lona'+C[i%5],{duplo:true})}}
  o.caixote(12.8,20.4,1.1,0,{mat:'papelao'}).caixote(33.3,20.6,1.2).caixote(24.4,26.4,1.0,0,{mat:'papelao'}).caixote(20.9,20.2,1.0,0,{mat:'papelao'}).caixote(33.4,31.6,1.0,0,{mat:'papelao'}).caixote(12.8,9.0,1.3);o.tambor(20.2,14.0,0,'#3f6f8f').tambor(24.6,20.2,0,'#b8522f')
  // the walls of the houses round it
  jan(12,14.8,'l',3.2,1.0,1);jan(12,22.4,'l',1.5,1.2);jan(12,30.6,'l',1.5,1.2);jan(12,24.8,'l',3.4,1,1);o.beiral(12,8,12,34,'l',4.4);jan(34,21.4,'o',1.4);jan(34,28.8,'o',1.4);jan(34,31.6,'o',1.4,1);o.beiral(34,18.4,34,34,'o',4.6);jan(20,8,'s',1.4,1.4);jan(26.2,8,'s',1.4,1.0);o.placa(34.0-.06,3.25,25.2,-PI/2,3.0,.6,{t:'GALERIA DO IMPORTADO',s:'importado de Goianira',f:'#6f4f9f',c:'#fff'});o.placa(12.06,3.15,12.2,PI/2,3.2,.7,{t:'PASTELARIA DO CHEFE',s:'óleo de 1998',f:'#d8433a',c:'#ffe9a8'});o.placa(12.06,3.15,17.7,PI/2,2.2,.6,{t:'B',f:'#f4efe2',c:'#1f6fc4'});o.placa(12.06,3.05,27.2,PI/2,2.8,.6,{t:'LOJA DE 1,99',s:'nada custa 1,99',f:'#d8433a',c:'#fff'})

  // --- The pastel shop: the second place ----------------------------------------------------------------------
  for(const [x,z] of [[4,12.2],[8.6,12.2],[4,17.6],[8.6,17.6]])o.luz(x,3.32,z,1.8,.32,[1,.93,.78],12)
  o.caixa(1.5,0,13.0,2.3,2.0,17.0,'mercadoria',{uv:'mundo'});o.caixa(3.6,0,12.2,4.3,1.08,17.6,{todos:'azulejo#d8433a',topo:'granito'});o.caixa(4.3,0,12.2,5.6,1.08,12.9,{todos:'azulejo#d8433a',topo:'granito'});o.caixa(3.65,1.08,13.4,4.25,1.55,15.2,'janela#cfe4ea',{col:false});for(let i=0;i<7;i++)o.bola(3.95,1.14,13.6+i*.24,.15,.05,.10,'neutro#d9a045',{n:7,m:4});for(const z of [16,16.4,16.8])o.tubo([3.95,1.08,z],[3.95,1.34,z],.05,'neutro'+['#d8322a','#f2c21f','#8f5a2a'][round((z-16)/.4)],{n:7,r1:.03})
  redonda(8.2,13.6,.5,'#f2c21f',[.6,2.6,4.7],'#d8433a');redonda(8.4,17.6,.5,'#f2c21f',[.2,2.3,4.4],'#d8433a');maquina(10.5,14.9,'o','#c9241c','REFRI','sem gás · R$ 8');o.caixote(2.2,19.3,1.2).caixote(2.3,18.2,1.0,0,{mat:'papelao'}).caixote(6.2,10.8,1.1,0,{mat:'papelao'});planta(10.6,19.6)
  o.placa(2.36,2.5,15,PI/2,3.8,1.3,{t:'CARNE · QUEIJO · VENTO\nESPECIAL: CARNE, QUEIJO E VENTO',s:'pastel grande: 1 mordida',f:'#1d3a2a',c:'#ffe9a8'});o.placa(1.56,2.75,18.6,PI/2,1.2,1.2,{t:'B',f:'#f4efe2',c:'#1f6fc4',grande:1});o.placa(8.6,2.75,19.94,PI,2.8,.8,{t:'NÃO TEMOS WI-FI',s:'conversem, ou briguem',f:'#fff8dc',c:'#1d4f8f'});o.placa(9.6,2.75,10.06,0,2.2,.8,{t:'FIADO?',s:'só pra maior de 90 com os pais',f:'#f2c21f',c:'#1d1d20'});ventilador(6.6,3.4,15,.5)
  // its kitchen
  o.luz(7,2.92,5.6,1.8,.3,[.95,1,1],9);o.caixa(4,0,2.5,8.6,.9,3.2,{todos:'metal#c9ccce',topo:'metal#d9dcde'});for(const x of [4.8,5.8]){o.tubo([x,.9,2.85],[x,1.2,2.85],.24,'metal#8f979a',{n:12})}o.caixa(4,0,4.2,4.7,1.9,6.2,'metal#dfe3e6');o.placa(4.72,1.5,5.2,PI/2,1.3,.5,{t:'NÃO ABRA',s:'sério',f:'#dfe3e6',c:'#c9241c',liso:1});o.caixa(6.2,0,5.4,7.8,.9,6.6,{todos:'metal#b9bec2',topo:'madeira#d9b98a'});o.caixote(9.4,8.4,1.1,0,{mat:'papelao'});o.placa(7.4,2.2,2.56,0,2.6,.8,{t:'LAVE AS MÃOS',s:'antes de atirar',f:'#2b8fd6',c:'#fff'});o.luz(12,2.64,4.25,1.4,.28,[1,.95,.85],8)

  // --- The shop where nothing costs 1,99 ----------------------------------------------------------------------------
  for(const [x,z] of [[4.4,25.8],[8.8,25.8],[4.4,30.4],[8.8,30.4]])o.luz(x,3.22,z,2.0,.3,[.96,1,.98],11)
  o.caixa(4.4,0,25.4,5.3,1.75,31.0,'mercadoria',{uv:'mundo'});o.caixa(7.4,0,24.8,8.3,1.75,27.6,'mercadoria',{uv:'mundo'});o.caixa(7.4,0,29.0,8.3,1.75,31.4,'mercadoria',{uv:'mundo'});o.caixa(2,0,24.6,2.5,2.1,32.4,'mercadoria',{uv:'mundo'});o.caixa(10.5,0,29.6,11,2.1,32.6,'mercadoria',{uv:'mundo'});o.caixa(10.0,0,23.7,10.9,1.0,25.4,{todos:'metal#d8433a',topo:'granito'})
  o.placa(6.5,2.75,23.56,0,3.6,.9,{t:'TUDO A 1,99',s:'* menos tudo',f:'#d8433a',c:'#ffe04a'});o.placa(2.06,2.8,28.4,PI/2,3.6,.8,{t:'QUEBROU, PAGOU',s:'pagou, quebrou',f:'#fff8dc',c:'#d8322a'});o.placa(4.8,2.2,32.94,PI,3.2,.9,{t:'PROIBIDO EXPERIMENTAR',s:'o guarda-chuva',f:'#2f6f9f',c:'#fff'});o.placa(5,2.35,23.44,PI,.01,.01,{t:'',f:'#fff',c:'#000'})
  o.luz(5,2.74,21.8,.28,1.6,[1,.92,.8],8);o.caixote(3.95,21.9,.9,0,{mat:'papelao'}).caixote(3.95,21.9,.8,.9,{mat:'papelao'}).caixote(6.1,20.7,.8,0,{mat:'papelao'})

  // --- The gallery of what comes from abroad, and the floor above it ----------------------------------------------------
  for(const [x,z] of [[37.4,21.4],[37.4,26],[37.4,30.6],[42,27],[42,31]])o.luz(x,3.12,z,1.9,.3,[1,.95,1],11)
  o.caixa(38.8,0,20.4,39.4,2.6,23.6,'mercadoria',{uv:'mundo'});o.caixa(38.8,0,25.2,39.4,2.6,28.0,'mercadoria',{uv:'mundo'});o.caixa(39.0,0,29.6,41.6,1.05,30.4,{todos:'metal#6f4f9f',topo:'mercadoria'},{uv:'mundo'});o.caixa(43.5,0,25.4,44,2.3,32.4,'mercadoria',{uv:'mundo'});o.caixa(35,0,28.4,35.5,2.2,31.6,'mercadoria',{uv:'mundo'});o.caixa(35,0,19,36.2,1.05,19.7,{todos:'metal#6f4f9f',topo:'granito'});o.caixote(43.2,24.9,.9,0,{mat:'papelao'}).caixote(36.0,21.2,1.0,0,{mat:'papelao'})
  o.placa(39.46,2.2,26.6,PI/2,2.2,.6,{t:'PERFUME FRANCÊS',s:'de Aparecida',f:'#6f4f9f',c:'#fff'});o.placa(38.74,2.2,22,-PI/2,2.6,.6,{t:'ELETRÔNICO COM CHOQUE',f:'#6f4f9f',c:'#ffe04a'});o.placa(42.5,2.45,32.94,PI,2.4,.7,{t:'SEM GARANTIA',s:'garantido',f:'#fff8dc',c:'#6f4f9f'});o.placa(40.94,2.2,21,-PI/2,1.6,.9,{t:'SOBRELOJA\n↑',f:'#6f4f9f',c:'#fff'});o.placa(38.4,2.7,19.06,0,3.2,.62,{t:'FALE BAIXO: FISCAL',f:'#f2c21f',c:'#1d1d20'})
  {const y=2.2;for(const [x,z] of [[40.5,6],[40.5,10.4],[40.5,14.6]])o.luz(x,5.12,z,2.0,.32,[1,.92,.76],15);mesa(42.6,12.8,1.0,2.2,{y});papel(42.6,y+.75,12.4,20,.2);papel(42.5,y+.75,13.2,12,.5);cadeira(41.6,12.8,PI/2,'#6a3f22',y);o.caixote(39.2,8.6,1.2,y,{mat:'papelao'}).caixote(39.2,7.4,1.1,y,{mat:'papelao'}).caixote(39.3,8.4,.9,y+1.2,{mat:'papelao'}).caixote(43.2,16.2,1.1,y).caixote(37.8,16.3,1.1,y,{mat:'papelao'}).caixote(43.3,3.8,1.2,y).caixote(35.0,16.4,.9,y,{mat:'papelao'});for(const z of [6.6,7.6,9.0])o.caixa(43.1,y,z,44,y+1.7,z+.7,'mercadoria',{uv:'mundo'});coluna(40.4,12.6,5.2,'madeira#8a5a34',.16,y);o.vao(44,10.8,'o',.01,.01,3.2,'janela');mala(38.0,11.8,.4,'#8a2f2a',y);planta(37.5,9.0,y)
    o.placa(40.5,4.1,3.06,0,3.6,1,{t:'ESCRITÓRIO DO DONO',s:'nunca está',f:'#6a3f22',c:'#ffe0a0'});o.placa(43.94,4.2,14.8,-PI/2,2.4,.8,{t:'ESTOQUE DE NATAL',s:'de 2009',f:'#d8322a',c:'#fff'})}

  // --- The street behind: where the defence begins ----------------------------------------------------------------------------
  for(const [x,c] of [[17,'#c0a070'],[24,'#8fb0c0'],[29.4,'#d8c06a']])aco(x,1.5,'s',3,2.7,c);por(20.6,1.5,'s','#6f8f5a');jan(26.8,1.5,'s');o.beiral(14,1.5,32,1.5,'s',3.7);jan(22,6.5,'n',1.4,2.4,1.2);jan(25.4,6.5,'n',1.4,1.2,1.2);o.placa(17,3.2,1.56,0,3.6,.72,{t:'CARGA E DESCARGA',s:'só descarga',f:'#1d1d20',c:'#f2c21f'});o.placa(24,3.2,1.56,0,3.8,.72,{t:'FÁBRICA DE ORIGINAL',f:'#fff8dc',c:'#1f4f86'});o.placa(16.5,3.65,6.44,PI,2.6,.7,{t:'↓ B',f:'#f4efe2',c:'#1f6fc4'});o.placa(29.5,3.65,6.44,PI,2.6,.7,{t:'↓ A',f:'#f4efe2',c:'#d8322a'})
  o.caixa(20.4,.6,2.1,24.4,.8,4.0,'madeira');o.caixa(20.4,.8,2.1,23.0,2.9,4.0,'metal#e9ecee');o.caixa(23.1,.5,2.15,24.5,2.2,3.95,'metal#3f7fbf');o.caixa(24.5,1.3,2.3,24.54,2.05,3.8,'janela#7f9aa8',{col:false,uv:'caixa'});for(const a of [21.2,23.8])for(const b of [2.12,3.72])o.tubo([a,.42,b],[a,.42,b+.26],.42,'neutro#1c1c1f',{n:12});o.caixa(20.4,0,2.1,24.5,.6,4.0,'metal',{ver:false});o.placa(21.7,1.9,4.02,0,2.4,1.2,{t:'MUDANÇAS',s:'quebra tudo com carinho',f:'#e9ecee',c:'#d8322a',liso:1});o.caixote(31.2,2.3,1.2).caixote(14.8,2.2,1.1,0,{mat:'papelao'}).caixote(19.0,5.9,1.1,0,{mat:'papelao'}).pneus(26.6,6.0,3)
  void cos

  // --- Where each side begins ----------------------------------------------------------------------------------------------------
  o.ataque([17,36.2,0],[26.6,36.2,0],[19,35.6,0],[24.6,35.8,0],[29.8,36.6,0],[14.4,36.4,0],[25.4,38.6,0],[18.4,38.8,0]);o.defesa([16.4,4.6,PI],[29.4,4.6,PI],[18.4,4.9,PI],[27.2,3.4,PI],[25.6,5.2,PI],[30.4,3.4,PI],[15.4,3.8,PI],[22.4,5.2,PI])
  return o
}
