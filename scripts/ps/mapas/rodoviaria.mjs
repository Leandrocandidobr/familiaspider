// Rodoviária: the bus station of any town. The street of the taxis to the
// west, where the attack begins; the platforms to the north, the great hall in
// the middle, the arcade of shops to the south; the garage to the east. The
// bomb goes to platform 13 (A) or to the left luggage, some steps down (B).
import {obra} from '../obra.mjs'
import {moveis} from './moveis.mjs'
const {PI,sin,cos}=Math
export default function(){
  const AM=[{ate:1.4,mat:'azulejo#e0a53c'},{mat:'reboco#f3e8cc'}],GA=[{ate:1.4,mat:'azulejo#6fb6ac'},{mat:'reboco#e9ecdc'}],RU=[{ate:3,mat:'barrado#e6cfa8'},{mat:'reboco#e6cfa8'}],CO=[{ate:1.2,mat:'reboco#3f6f9f'},{mat:'reboco#e4e2d6'}],OF=[{mat:'tijolo'}],BG=[{ate:1.3,mat:'reboco#5f7f96'},{mat:'reboco#dfe0d4'}]
  const o=obra({nome:'rodoviaria',titulo:'Rodoviária',x:58,z:44,alto:6.6,chao:'asfalto',parede:RU,telhado:'laje'})
  o.dia={sol:[-.52,.66,-.54],solCor:[3.1,2.55,1.85],ceu:[.28,.47,.92],horizonte:[.82,.80,.76],chao:[.30,.28,.26],nevoa:'#ead2b0',neblina:[16,105]};o.fora='reboco#e8d9b8'
  // --- What is open -------------------------------------------------------------------
  o.area('Ponto de Táxi',2,17,11,29,{})
  o.area('Rua de Cima',5,8.5,11,17,{})
  o.area('Pátio dos Ônibus',5,1.5,57,8.5,{parede:'reboco#d9c7a0'})
  o.area('Plataformas',11,8.5,50,14,{piso:.2,teto:4.3,chao:'concreto',parede:AM,forro:'zinco'})
  o.area('Lava-jato',50,8.5,57,13,{parede:'azulejo#cfe0e4',chao:'concreto',diz:'Lava-Jato'})
  o.area('Portão da garagem',51.5,13,55.5,15,{teto:3.4,parede:OF,chao:'concreto',forro:'concreto',diz:null})
  o.area('Garagem',50,15,57,30,{parede:OF,chao:'concreto'})
  o.area('Entrada',11,21,19,25,{teto:3.4,parede:AM,chao:'granilite',forro:'concreto'})
  o.area('Saguão',19,16,41,29,{teto:5.4,parede:AM,chao:'granilite',forro:'concreto'})
  for(const x of [23,34])o.area('Portão '+x,x,14,x+3,16,{piso:.2,teto:2.9,parede:AM,chao:'granilite',forro:'concreto',diz:null})
  o.area('Administração',41,17,50,20,{teto:3,parede:CO,chao:'granilite',forro:'concreto'})
  o.area('Rua de Baixo',2,29,8,38,{})
  o.area('Galeria',8,32,36,36,{teto:3.2,parede:GA,chao:'ladrilho',forro:'concreto'})
  o.area('Fliperama',13,37,21.5,42.5,{teto:3,parede:'reboco#4a2f6f',chao:'granilite#6a5a8a',forro:'concreto#5a4a7a'})
  for(const x of [13.5,18.5])o.area('Porta '+x,x,36,x+2.5,37,{teto:2.5,parede:'reboco#4a2f6f',chao:'granilite#6a5a8a',forro:'concreto#5a4a7a',diz:null})
  o.area('Banheiro',24.5,29,28,32,{teto:2.8,parede:'azulejo',chao:'ladrilho'})
  o.area('Descida',37.5,29,40.5,31,{teto:2.9,parede:BG,chao:'granilite',forro:'concreto',diz:null})
  o.area('Guarda-Volumes',36,31,50,42.5,{piso:-1.2,teto:3,parede:BG,chao:'laje',forro:'concreto'})
  o.area('Fundos',52,30,55.5,38,{teto:3,parede:OF,chao:'concreto',forro:'concreto'})
  o.area('Porta dos fundos',50,34.5,52,38,{teto:2.8,parede:OF,chao:'concreto',forro:'concreto',diz:null})
  // --- How high the blocks are ------------------------------------------------------------
  o.quadra(0,0,58,1.5,{alto:5.2});o.quadra(0,0,5,17,{alto:7.2});o.quadra(0,17,2,44,{alto:6.4});o.quadra(57,0,58,44,{alto:5.4});o.quadra(11,8.5,50,14,{alto:4.75,telhado:'zinco'});o.quadra(11,14,50,30,{alto:6.8});o.quadra(8,30.5,36,44,{alto:4.6});o.quadra(36,30.5,50,44,{alto:4.4});o.quadra(50,30,58,44,{alto:4.6,telhado:'zinco'});o.quadra(0,38,8,44,{alto:7})
  // --- Steps ------------------------------------------------------------------------------------
  o.escada(36,32.4,38.4,35.6,-1.2,0,'o','concreto');o.escada(37.5,31,40.5,33.4,-1.2,0,'n','concreto');o.escada(47.6,34.5,50,38,-1.2,0,'l','concreto')
  o.rampa(9.6,8.5,11,14,0,.2,'l','concreto');for(const x of [23,34])o.rampa(x,16,x+3,17.2,0,.2,'n','granilite');o.rampa(50,8.5,51.2,13,0,.2,'o','concreto')
  o.bomba('A',40,9,48.5,13.5,.2);o.bomba('B',40.4,35,47,41,-1.2)
  o.marco('A',42,10.4,{teto:4.3,s:.45}).marco('B',44.6,37,{teto:3,s:.42})
  {const acende=o.luz;o.luz=(x,y,z,w,d,c,f,op)=>acende(x,y,z,w,d,c,f*3.4,op)}
  const {vidro,cadeira,computador,papel,mesa,redonda,armario,planta,bebedouro,coluna,ventilador,fila,filaZ,mala,maquina,carro}=moveis(o)

  // --- A bus. `a` runs along it from the back to the front, `b` across from its near side ----------
  const onibus=(x0,z0,{cor,faixa,nome,lema,destino,aberto=false,L=11,frente=1})=>{
    const X=a=>frente>0?x0+a:x0+L-a,B=(a0,y0,b0,a1,y1,b1,m,op={})=>o.caixa(X(a0),y0,z0+b0,X(a1),y1,z0+b1,m,op),M='metal'+cor,F='metal'+faixa,V='janela#6f8a96',S={col:false},W=2.5
    for(const a of [2.0,L-2.7])for(const b of [.02,W-.30]){o.tubo([X(a),.48,z0+b],[X(a),.48,z0+b+.28],.48,'neutro#1c1c1f',{n:14});o.tubo([X(a),.48,z0+b-.012],[X(a),.48,z0+b+.292],.22,'metal#c9ccce',{n:9})}
    B(L,.34,.06,L+.16,.62,W-.06,'metal#d9dcde',S);B(-.14,.34,.06,0,.62,W-.06,'metal#d9dcde',S)
    for(const b of [.32,W-.32]){o.livre(X(L+.02),.86,z0+b,.34,.22,.06,'neutro#fff4d0',{yaw:PI/2});o.livre(X(-.02),.92,z0+b,.24,.34,.06,'neutro#c9241c',{yaw:PI/2})}
    if(!aberto){
      B(0,.30,0,L,1.28,W,M,S);B(0,1.28,0,L,1.46,W,F,S);B(.05,1.46,.05,L-.05,2.32,W-.05,V,{...S,uv:'mundo'});for(let a=0;a<L-.2;a+=1.35)B(a,1.46,.02,a+.10,2.32,W-.02,M,S);B(L-.10,1.46,.02,L,2.32,.12,M,S);B(L-.10,1.46,W-.12,L,2.32,W-.02,M,S);B(0,2.32,0,L,2.92,W,M,S);B(1.4,2.92,.5,3.4,3.12,W-.5,'metal#c9ccce',S);B(6.4,2.92,.5,8.2,3.12,W-.5,'metal#c9ccce',S);B(0,0,0,L,2.92,W,'metal',{ver:false})
    }else{
      const portas=[[1.2,2.5],[8.0,9.3]],norte=[[4.6,5.9]],parede=(b0,b1,vaos)=>{let a=.1;for(const [p,q] of [...vaos,[L-.1,L]]){B(a,.30,b0,p,1.28,b1,M);B(a,1.28,b0,p,1.42,b1,F);for(let k=a;k<p-.05;k+=1.35)B(k,1.42,b0,k+.10,2.36,b1,M);B(p-.10,1.42,b0,p,2.36,b1,M);a=q}B(.1,2.36,b0,L-.1,2.92,b1,M)}
      parede(W-.10,W,portas);parede(0,.10,norte);B(0,.30,0,.10,1.42,W,M);B(L-.10,.30,0,L,1.42,W,M);B(0,2.36,0,.10,2.92,W,M);B(L-.10,2.36,0,L,2.92,W,M);B(L-.07,1.42,.05,L-.03,2.36,W-.05,'janela#bfd4dc');B(.03,1.42,.05,.07,2.36,W-.05,'janela#6f8a96')
      B(.1,.16,.1,L-.1,.44,W-.1,{todos:'metal#33363a',topo:'piso_onibus'});B(0,2.80,0,L,2.95,W,{todos:M,topo:M})
      for(const a of [.55,3.0,3.95,6.5,7.45])for(const b of [.14,.60]){const c='#2f5f9f';B(a,.44,b,a+.46,.92,b+.42,'neutro'+c,S);B(a-.02,.80,b,a+.08,1.42,b+.42,'neutro'+c,S)}
      for(const [a,c] of [[.5,.58],[2.95,1.52],[6.45,1.52]])B(a,.44,.12,a+c,1.36,1.04,'neutro',{ver:false})
      B(L-1.55,.44,.2,L-1.1,.94,.72,'neutro#1d1d20',S);B(L-1.6,.9,.2,L-1.5,1.6,.72,'neutro#1d1d20',S);B(L-1.6,.44,.14,L-.1,1.3,.95,'neutro',{ver:false});B(L-.62,.44,.12,L-.1,1.22,1.5,'neutro#33363a',S);o.tubo([X(L-.74),1.16,z0+.46],[X(L-.68),1.20,z0+.46],.22,'neutro#1d1d20',{n:12})
      for(const a of [2.6,5.5,8.4])o.luz(X(a),2.77,z0+1.7,1.3,.18,[1,.94,.80],11,{caixa:false});for(const a of [2.6,5.9,7.9])o.tubo([X(a),.44,z0+1.25],[X(a),2.80,z0+1.25],.022,'metal#f2c21f',{n:6});o.tubo([X(.3),2.62,z0+1.3],[X(L-.6),2.62,z0+1.3],.02,'metal#f2c21f',{n:5,tampa:false});o.placa(X(L-1.2),2.58,z0+W-.115,PI,1.5,.28,{t:'FALE COM O MOTORISTA SÓ O INDISPENSÁVEL',f:'#fff8dc',c:'#b8301f',liso:1})
    }
    for(const [b,y] of [[W+.012,0],[-.012,PI]])o.placa(X(aberto?(y?2.4:5.2):4.4),aberto?2.64:.80,z0+b,y,aberto?3.2:4.4,aberto?.40:.62,{t:nome,s:aberto?undefined:lema,f:cor,c:'#ffffff',liso:1})
    o.placa(X(L+.02),2.62,z0+W/2,frente>0?PI/2:-PI/2,1.9,.38,{t:destino,f:'#14181a',c:'#ffb52c',liso:1})
  }
  onibus(13,5.2,{cor:'#c9402f',faixa:'#f2c21f',nome:'VIAÇÃO DEMORA',lema:'chega quando chegar',destino:'CAIXA-PREGOS'})
  onibus(27.5,2.6,{cor:'#e8e6dc',faixa:'#2f6f9f',nome:'EXPRESSO ATRASADO',lema:'desde ontem com você',destino:'CASA DO CHAPÉU',frente:-1})
  onibus(38.5,5.6,{cor:'#2f8f6f',faixa:'#f4f1e8',nome:'TRANS-BURACO',destino:'LOGO ALI',aberto:true})

  // --- The street of the taxis -------------------------------------------------------------------
  carro(4.0,25.4,'z','#f2c21f',{taxi:true});carro(9.6,27.0,'z','#f2c21f',{taxi:true,frente:-1});carro(6.6,33.6,'z','#3f7fbf')
  o.placa(11.06,4.35,23,-PI/2,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(10.93,4.5,23,-PI/2,8.4,1.35,{t:'TERMINAL RODOVIÁRIO',s:'obra entregue com só 11 anos de atraso',f:'#1f4f86',c:'#ffffff'});o.placa(10.93,2.6,18.8,-PI/2,2.6,.8,{t:'ONDE É O TÁXI?',s:'é aqui mesmo',f:'#f2c21f',c:'#1d1d20'})
  o.caixa(10.9,3.4,20.6,11.9,3.75,25.4,'concreto',{col:false});for(const z of [21,25])o.caixa(10.75,0,z-.15,11.05,3.4,z+.15,'concreto#e0a53c')
  // the stand of newspapers and the stop
  {const x=3.2,z=19.2;o.caixa(2,0,18,4.6,2.5,20.4,'metal#2f6f4f');o.caixa(4.6,.9,18.2,4.75,2.1,20.2,'mercadoria',{uv:'mundo',col:false});o.toldo(4.6,18,4.6,20.4,'l',2.55,'#2f8f55',{fora:1,cai:.3});o.placa(4.62,2.85,z,PI/2,2.4,.6,{t:'BANCA DO SEU JOAQUIM',s:'notícia de ontem, hoje',f:'#2f6f4f',c:'#fff3dc'});void x}
  o.caixote(10.2,18.0,1.2,0,{mat:'papelao'}).caixote(2.8,28.0,1.3).tambor(9.9,15.6,0,'#b8522f').pneus(5.7,13.6,4).caixote(5.8,9.4,1.3).caixote(10.2,12.9,1.1,0,{mat:'papelao'}).pneus(10.4,20.2,2)
  const jan=(x,z,l,y=1.3,w=1.3,h=1.3,m='reboco#f4efe2')=>o.vao(x,z,l,w,h,y,'janela',{moldura:m}),por=(x,z,l,c='',w=1.05)=>o.vao(x,z,l,w,2.15,0,'porta'+c,{moldura:'reboco#f4efe2',peitoril:false}),aco=(x,z,l,w=2.6,h=2.5,c='')=>o.vao(x,z,l,w,h,0,'enrola'+c,{moldura:'concreto',peitoril:false})
  jan(2,23,'l');por(2,26.8,'l','#c98a4a');jan(2,31.6,'l');aco(2,35,'l',2.6,2.5,'#8fb0c0');jan(5,11,'l');por(5,15,'l','#6f9f6a');o.beiral(2,21,2,38,'l',3.6);o.beiral(5,8.5,5,17,'l',4);jan(11,10.8,'o',.0,.01,.01);o.placa(2.06,3.1,35,PI/2,3.2,.7,{t:'HOTEL ESPERA',s:'só até o ônibus chegar (alguns anos)',f:'#6a3f22',c:'#ffe0a0'});o.placa(5.06,3.0,12.9,PI/2,2.4,1.1,{t:'PLATAFORMAS\n↑',f:'#1f4f86',c:'#fff'});o.placa(5,2.2,37.94,PI,4.6,1.3,{t:'RUA SEM SAÍDA',s:'igual a tua mira',f:'#f2c21f',c:'#1d1d20'})
  o.poste(10.4,16.6,6.6,0,{braco:.4}).poste(2.5,30.2,6.6,0,{braco:1.4}).fio([10.4,6.4,16.6],[2.5,6.4,30.2],.8).fio([10.4,6.4,16.6],[6,6.6,8.6],.3);o.palmeira(3.0,37.0,5.8)

  // --- The yard of the buses, the platforms -------------------------------------------------------
  for(const x of [14.5,20.5,26.5,32.5,38.5,44.5]){o.caixa(x-.2,.2,8.7,x+.2,4.3,9.1,'concreto#f2c21f')}
  ;[[17.5,'11','sai às 8, hoje não'],[29.5,'12','embarque ontem'],[41.5,'13','a do azar']].forEach(([x,n,s])=>{o.placa(x,3.6,9.0,0,2.6,.7,{t:'PLATAFORMA '+n,s,f:'#1f4f86',c:'#ffffff'},{verso:true});for(const q of [-1.1,1.1])o.tubo([x+q,3.95,9.0],[x+q,4.3,9.0],.015,'metal',{n:4,tampa:false})})
  for(const x of [17.5,29.5,41,47])o.luz(x,4.22,11.6,2.0,.28,[1,.98,.9],3)
  fila(15.6,20,13.3,PI,'#e8892a',.2);fila(28.6,32.4,13.3,PI,'#2f6f9f',.2);maquina(22.0,13.55,'n','#c9241c','REFRI','quente · R$ 9',{y:.2});maquina(38.2,13.55,'n','#2f6f9f','SALGADINHO','mais ar que salgadinho',{y:.2})
  mala(20.6,12.6,.3,'#8a2f2a',.2);mala(21.1,12.9,-.2,'#2f5f4f',.2,.85);mala(28.0,12.2,.8,'#3f4f8f',.2);o.caixa(24.2,.2,9.3,25.6,1.1,10.3,{todos:'lona#7a5a3a'},{});mala(24.6,9.8,0,'#8a2f2a',1.1);mala(25.2,9.7,.3,'#5a5a5f',1.1,.8)
  o.caixote(12.0,13.3,1.1,.2,{mat:'papelao'}).caixote(33.2,9.9,1.2,.2).caixote(33.2,9.9,.9,1.4,{mat:'papelao'})
  // platform 13
  o.caixote(47.6,12.7,1.3,.2).caixote(47.6,11.4,1.1,.2,{mat:'papelao'}).caixote(47.5,12.6,1.0,1.5,{mat:'papelao'}).caixote(40.4,12.8,1.2,.2);o.caixa(43.2,.2,11.4,45.4,1.0,11.9,'lona#4f6f3f');mala(43.6,11.65,.1,'#d8892a',1.0,.8);mala(44.3,11.65,-.3,'#8a2f2a',1.0);mala(45.0,11.65,.2,'#2f5f9f',1.0,.9)
  o.placa(44.4,2.5,13.94,PI,1.2,1.2,{t:'A',f:'#f4efe2',c:'#d8322a',grande:1});o.placa(36.6,3.4,13.94,PI,.01,.01,{t:'',f:'#fff',c:'#000'});o.placa(47.4,2.55,13.94,PI,2.6,.8,{t:'EMBARQUE IMEDIATO',s:'imediato é modo de dizer',f:'#2f8f55',c:'#fff'});o.placa(17.8,2.6,13.94,PI,3.4,.8,{t:'NÃO ALIMENTE OS POMBOS',s:'eles têm carteira assinada',f:'#fff8dc',c:'#1d4f8f'});o.placa(30.4,2.7,13.94,PI,2.8,.8,{t:'ÔNIBUS LOTADO?',s:'cabe mais um',f:'#f2c21f',c:'#1d1d20'})
  // the back of the yard
  o.livre(12,2.0,1.54,5,2.4,.05,'cartaz');o.livre(45,2.0,1.54,4,2.4,.05,'cartaz');o.placa(23,3.2,1.56,0,6.4,1.4,{t:'COMA NO POSTO DO GORDO',s:'a 300 km daqui',f:'#d8322a',c:'#ffe9a8'});o.placa(35,3.4,1.56,0,5.6,1.2,{t:'VOLTE SEMPRE',s:'se conseguir ir embora',f:'#fff8dc',c:'#2f6f4f'});aco(51.4,1.5,'s',3,2.8,'#c0a070');jan(55.4,1.5,'s');o.pneus(26.0,2.2,5).pneus(25.2,2.3,3).tambor(12.2,2.3,0,'#3f6f8f').tambor(11.5,2.9,0,'#b8522f').caixote(7.2,2.4,1.4).caixote(38.6,2.4,1.3).caixote(37.2,2.3,1.1,0,{mat:'papelao'})
  o.poste(6.0,7.6,6.4,0,{braco:.1}).fio([6,6.2,7.6],[57,5.6,2],1.2)

  // --- The entrance and the hall ----------------------------------------------------------------------
  o.luz(15,3.32,23,2.2,.3,[1,.96,.86],8);o.placa(15,2.2,21.06,0,3.6,1.0,{t:'BEM-VINDO',s:'você já esteve em lugar pior',f:'#e0a53c',c:'#1d1d20'});maquina(12.6,24.5,'n','#e8892a','PELÚCIA','nunca ninguém ganhou',{w:1.05,d:.9});planta(18.5,21.4);planta(18.5,24.6)
  for(const x of [23.5,30,36.5])for(const z of [18.6,22.6,26.6])o.luz(x,5.32,z,2.2,.32,[1,.96,.86],14)
  for(const [x,z] of [[24,19.6],[36,19.6],[24,25.4],[36,25.4]])coluna(x,z,5.4,'granilite#e0c9a0',.28)
  // the kiosk in the middle: there is no seeing from door to door
  o.caixa(28,0,20,32,1.1,24.4,{todos:'azulejo#d8433a',topo:'granito'});o.caixa(28.5,1.1,20.5,31.5,2.6,23.9,'mercadoria',{uv:'mundo'});o.caixa(27.7,2.6,19.7,32.3,3.05,24.7,'metal#d8433a');for(const [x,z] of [[28.1,20.1],[31.9,20.1],[28.1,24.3],[31.9,24.3]])o.tubo([x,1.1,z],[x,2.6,z],.05,'metal',{n:6})
  o.placa(30,2.83,24.72,0,4.2,.42,{t:'PASTEL DE VENTO · 90% VENTO',f:'#d8433a',c:'#fff3dc',liso:1});o.placa(30,2.83,19.68,PI,4.2,.42,{t:'CALDO DE CANA DO TIÃO',f:'#d8433a',c:'#fff3dc',liso:1});o.placa(27.68,2.83,22.2,-PI/2,4.4,.42,{t:'COXINHA DE ONTEM',f:'#d8433a',c:'#fff3dc',liso:1});o.placa(32.32,2.83,22.2,PI/2,4.4,.42,{t:'CAFÉ REQUENTADO',f:'#d8433a',c:'#fff3dc',liso:1})
  for(const x of [28.8,29.6,30.4,31.2])o.bola(x,1.17,20.2,.13,.07,.09,'neutro#d9a045',{n:8,m:5});for(const x of [29,30,31])o.tubo([x,1.1,24.2],[x,1.36,24.2],.05,'neutro#d8322a',{n:7,r1:.03})
  filaZ(20.4,24.2,20.6,PI/2,'#e8892a');filaZ(18.6,21.2,26.0,-PI/2,'#2f6f9f');filaZ(23.0,25.6,34.0,PI/2,'#2f6f9f');filaZ(21.2,25.0,39.6,-PI/2,'#e8892a')
  mala(21.4,21.0,1.2,'#5a5a5f');mala(33.2,24.2,-1.4,'#8a2f2a');mala(38.8,22.6,-1.2,'#2f5f4f');mala(38.7,23.2,-1.6,'#3f4f8f',0,.8)
  // the board of what leaves, over the gates; the windows where nobody sells
  o.placa(30,4.3,16.08,0,7.6,1.9,{t:'CAIXA-PREGOS  ·  ATRASADO\nCASA DO CHAPÉU  ·  QUEBRADO\nLOGO ALI  ·  VAI A PÉ',s:'P A R T I D A S',f:'#14181a',c:'#ffb52c'});for(const q of [-3.4,3.4])o.tubo([30+q,5.2,16.1],[30+q,5.4,16.1],.03,'metal',{n:5})
  for(const [i,x] of [20.2,30.6,33.6].entries()){o.caixa(x-1.2,0,28.2,x+1.2,1.05,29,{todos:'madeira#b98a5a',topo:'granito'});o.caixa(x-1.2,1.05,28.75,x+1.2,2.5,29,'janela#9fb8c0',{col:false});o.placa(x,2.75,28.95,PI,2.3,.44,{t:['VIAÇÃO DEMORA','PASSAGENS','INFORMAÇÕES'][i],s:['volto já','só de ida','não sei'][i],f:['#c9402f','#1f4f86','#2f8f6f'][i],c:'#fff',liso:1});papel(x-.4,1.05,28.5,4,.2);if(i)computador(x+.5,1.05,28.75,PI)}
  o.placa(26.25,3.15,28.95,PI,2.6,.6,{t:'BANHEIRO R$ 2',s:'troco só em bala',f:'#1f4f86',c:'#fff'});o.placa(39,3.25,28.95,PI,2.6,.6,{t:'GUARDA-VOLUMES ↓',f:'#5f7f96',c:'#fff'});o.placa(24.5,3.3,16.06,0,2.4,.5,{t:'PLATAFORMAS',f:'#1f4f86',c:'#fff'});o.placa(35.5,3.3,16.06,0,2.4,.5,{t:'PLATAFORMA 13 ↑',f:'#c9241c',c:'#fff'})
  o.placa(19.06,3.3,18.2,PI/2,3.2,1.5,{t:'HORA CERTA',s:'mais ou menos 4 e pouco',f:'#fff8dc',c:'#1d1d20'});o.placa(40.94,3.4,26,-PI/2,3.4,1.2,{t:'SORRIA',s:'a câmera tá quebrada',f:'#f2c21f',c:'#1d1d20'});maquina(20.2,16.6,'s','#8f3f9f','FOTO 3×4','sai com olho fechado',{w:1.3,d:.9});bebedouro(40.7,28.4,-PI/2);planta(19.5,28.4);planta(40.5,16.5);maquina(38.6,16.5,'s','#2f8f55','CHICLETE','sem gosto');ventilador(30,5.4,18.2,.3)

  // --- The way to the garage --------------------------------------------------------------------------------
  for(const x of [43,47.5])o.luz(x,2.94,18.5,1.8,.3,[.95,1,.96],8);mesa(45.4,17.5,1.9,.8);computador(45.2,.75,17.45,0);papel(46,.75,17.5,14,.3);armario(48.2,19.3,49.6,19.95,1.9);o.placa(44.6,2.2,19.94,PI,2.8,.8,{t:'ADMINISTRAÇÃO',s:'bata antes de fugir',f:'#3f6f9f',c:'#fff'});o.placa(47.6,2.2,17.06,0,2.2,.8,{t:'SÓ FUNCIONÁRIOS',s:'todos os dois',f:'#fff8dc',c:'#b8301f'});planta(41.6,17.5)

  // --- The garage, the wash ------------------------------------------------------------------------------------
  o.caixa(50.4,0,22.0,53.0,1.0,22.6,{todos:'tijolo',topo:'concreto'});for(const [x,z,h] of [[56.4,17.2,5],[56.3,18.0,3],[50.7,29.3,4]])o.pneus(x,z,h);o.tambor(56.4,24.4,0,'#3f6f8f').tambor(56.3,25.2,0,'#b8522f').tambor(55.7,24.8,0,'#c9a03a');o.caixote(56.1,28.9,1.4).caixote(56.1,27.5,1.2,0,{mat:'papelao'});mesa(56.4,21.4,.9,2.6,{mat:'madeira#7a5a3c',h:.85});for(const [z,c] of [[20.6,'#c9241c'],[21.4,'#3f7fbf'],[22.1,'#f2c21f']])o.livre(56.4,.98,z,.4,.24,.3,'metal'+c,{yaw:.3})
  o.placa(56.94,3.0,21.4,-PI/2,4.2,1.2,{t:'OFICINA DO ZEZÉ',s:'se não tem conserto, a gente aperta',f:'#f28c1f',c:'#1d1d20'});o.placa(50.06,3.4,25.6,PI/2,4.4,1.1,{t:'NÃO BUZINE',s:'mecânico dormindo',f:'#fff8dc',c:'#b8301f'});aco(57,25.8,'o',2.6,2.6,'#9fb0a0');o.placa(53.5,3.95,15.06,0,2.2,.8,{t:'↑ A',f:'#f4efe2',c:'#d8322a'});o.placa(53.7,3.6,29.94,PI,2.2,.8,{t:'↓ B',f:'#f4efe2',c:'#1f6fc4'});jan(57,16.9,'o',2.2);jan(50,28.2,'l',2.2)
  o.caixa(54.6,0,3.2,55.0,2.6,3.6,'metal#c9402f');o.caixa(56.6,0,9.4,57,2.4,12,'metal#cfd6da',{col:false});for(const x of [56.2,50.5])o.tubo([x,.2,11],[x,2.6,11],.22,'neutro#2b8fd6',{n:12});o.caixa(56.0,0,10.8,56.4,2.6,11.2,'metal',{ver:false});o.placa(56.94,3.2,10.6,-PI/2,3.4,.9,{t:'LAVA-RÁPIDO',s:'só na segunda-feira santa',f:'#2b8fd6',c:'#fff'});o.caixote(56.2,7.6,1.4).caixote(51.0,2.4,1.3).caixote(56.2,2.4,1.5,0);o.luz(53.5,3.32,14,1.6,.28,[1,.95,.85],7)

  // --- The arcade of shops -------------------------------------------------------------------------------------------
  for(const x of [11,17,23,29,34])o.luz(x,3.12,34,2.0,.3,[1,.98,.9],8);aco(24.4,36,'n',2.6,2.4,'#d8c06a');aco(31.8,36,'n',2.8,2.4,'#8fb0c0');jan(28.2,36,'n',.9,1.8,1.4);por(10,36,'n','#7f9fc0');por(33.2,32,'s','#c98a4a');aco(18.6,32,'s',2.8,2.4,'#b8a0c0');jan(14.4,32,'s',.9,2.0,1.4);jan(30.2,32,'s',.9,1.6,1.4);o.vao(11,32,'s',1.6,2.2,0,'porta#8f3f3f',{moldura:'reboco#f4efe2',peitoril:false})
  o.placa(28.2,2.72,35.94,PI,3.4,.62,{t:'BARBEARIA TESOURA CEGA',s:'um lado grátis',f:'#c9241c',c:'#fff'});o.placa(24.4,2.82,35.94,PI,2.8,.5,{t:'ÓTICA NÃO VEJO',f:'#2f6f9f',c:'#fff'});o.placa(31.8,2.82,35.94,PI,2.8,.5,{t:'SAPATARIA PÉ DIREITO',f:'#6a3f22',c:'#ffe0a0'});o.placa(14.4,2.68,32.06,0,3.6,.62,{t:'LAN HOUSE 56K',s:'conecta amanhã',f:'#4a2f6f',c:'#8fffb0'});o.placa(18.6,2.82,32.06,0,2.8,.5,{t:'ALUGA-SE',f:'#fff8dc',c:'#b8301f'});o.placa(30.4,2.68,32.06,0,3.0,.62,{t:'FARMÁCIA DORFLIX',f:'#2f8f55',c:'#fff'})
  o.caixa(20.8,0,32.5,22.6,.9,33.2,{todos:'madeira#c79a68',topo:'mercadoria'},{uv:'mundo'});o.caixote(26.0,35.3,1.1,0,{mat:'papelao'}).caixote(8.8,32.7,1.2).caixote(35.2,32.7,1.0,0,{mat:'papelao'});planta(23.0,35.5);redonda(12.4,34.9,.45,'#f2c21f',[.4,3.4],'#d8322a');o.caixa(28.6,0,32.2,29.2,.85,33.4,'madeira#a8764a')
  // the arcade machines
  for(const x of [14.8,20.2])o.luz(x,2.92,39.8,.4,1.8,[.82,.62,1],9);o.luz(17.4,2.92,41.4,1.8,.3,[.55,.8,1],8);let telaN=0;const TELAS=[['PONHA\nFICHA','#10206a','#ffe04a'],['FIM DE\nJOGO','#5a0f1a','#ffffff'],['VOCÊ\nPERDEU','#1d1d20','#ff5a3c'],['1º LUGAR\nTIA CIDA','#0f4a3a','#8fffb0'],['ROUND 2\nVAI!','#8f2f0f','#ffe9a8'],['CONTINUA?\n9…8…7','#2a1050','#ff9ae0'],['APERTE\nQUALQUER','#0f3a5a','#7fe0ff'],['RECORDE\n00000012','#101010','#f2c21f']],fl=(x,z,yaw,c,t)=>{const s=sin(yaw),q=cos(yaw);o.livre(x,.45,z,.66,.9,.70,'neutro'+c,{yaw});o.livre(x-.12*s,1.35,z-.12*q,.66,.95,.46,'neutro'+c,{yaw});o.livre(x+.10*s,1.30,z+.10*q,.56,.46,.05,'neutro#1d1d20',{yaw});o.placa(x+.135*s,1.30,z+.135*q,yaw,.52,.42,{t:TELAS[telaN%8][0],f:TELAS[telaN%8][1],c:TELAS[telaN++%8][2],liso:1},{luz:1});o.livre(x+.24*s,.94,z+.24*q,.62,.06,.34,'neutro#1d1d20',{yaw,incl:.2});for(const a of [-.16,.10,.2])o.bola(x+.26*s+a*q,1.0,z+.26*q-a*s,.035,.035,.035,'neutro#f2c21f',{n:6,m:4});o.placa(x+.125*s,1.68,z+.125*q,yaw,.6,.22,{t,f:c,c:'#fff',liso:1});o.caixa(x-.34,0,z-.36,x+.34,1.8,z+.36,'metal',{ver:false})}
  ;[[17.2,'#c9241c','RINHA DE GALO DE BRIGA'],[16.4,'#2f6f9f','TÁXI MALUCÃO'],[18.0,'#2f8f55','FUTEBOL DE RUA']].forEach(([x,c],i)=>{fl(x,39.0,0,c,['PORRADARIA 2','TÁXI MALUCÃO','GOL DE CANELA'][i]);fl(x,38.2,PI,['#8f3f9f','#e8892a','#1d1d20'][i],['PASTEL FIGHTER','CORRE SEU ZÉ','POMBO INVADERS'][i])});fl(13.5,41.9,PI/2,'#e86aa8','DANÇA AÍ');fl(20.9,41.9,-PI/2,'#f28c1f','PESCA E PAGA');o.caixa(14.6,.7,41.0,17.2,.95,42.2,{todos:'madeira#5a3a2a',topo:'neutro#2f8f55'},{});o.caixa(14.9,0,41.2,16.9,.7,42.0,'madeira#5a3a2a')
  o.placa(17.2,2.55,42.44,PI,4.4,.7,{t:'FICHA R$ 1 · FIADO NEM MORTO',f:'#1d1d20',c:'#8fffb0'});o.placa(17.25,2.85,35.94,PI,2.2,.5,{t:'FLIPERAMA',f:'#4a2f6f',c:'#ffe04a'})
  // the washroom
  o.luz(26.2,2.74,30.5,1.6,.28,[.92,1,1],8);o.caixa(24.5,.72,29.5,25.0,.86,31.5,'granito');for(const z of [30,31])o.tubo([24.75,.86,z],[24.75,.90,z],.16,'neutro#f4f5f3',{n:10});o.livre(24.53,1.6,30.5,1.8,.9,.03,'janela#dfeef2',{yaw:PI/2});o.placa(27.94,2.1,30.5,-PI/2,1.6,.7,{t:'DÊ DESCARGA\nOU DESCULPA',f:'#fff8dc',c:'#1f4f86'})

  // --- The left luggage: the second place --------------------------------------------------------------------------------
  const y=-1.2;for(const [x,z] of [[42,33.5],[47,33.5],[39,38.6],[43.6,38.6],[47.6,40.4]])o.luz(x,2.92,z,2.0,.32,[1,.95,.84],12)
  const guarda=(x0,z0,x1,z1,h=2.0,c='#8fb8d0')=>o.caixa(x0,y,z0,x1,y+h,z1,{todos:'guarda'+c,topo:'metal'+c},{uv:'mundo'})
  guarda(36,36.6,36.6,42.4,2.3);guarda(39.6,41.8,46.4,42.4,2.3,'#e8b070');guarda(42.2,31,46.8,31.6,2.3);guarda(49.4,38.8,50,42.4,2.2,'#e8b070');guarda(41.4,34.0,45.4,34.6,1.9);guarda(39.2,37.0,39.8,40.4,1.9,'#e8b070')
  o.caixa(47.2,y,38.6,47.6,y+1.05,41.2,{todos:'madeira#b98a5a',topo:'granito'})
  for(const [x,z,a,c,s] of [[41.6,36.2,.4,'#8a2f2a',1.1],[42.2,36.0,-.3,'#2f5f4f',.9],[41.8,36.9,1.2,'#3f4f8f',1],[45.4,39.6,.2,'#d8892a',1],[45.9,40.0,-.5,'#5a5a5f',1.1],[38.0,41.2,.8,'#8a2f2a',1],[48.6,33.0,-.4,'#2f5f9f',1.1]])mala(x,z,a,c,y,s)
  o.caixa(44.6,y,36.6,46.0,y+1.0,37.8,'lona#7a5a3a');o.caixa(44.8,y+1.0,36.8,45.6,y+1.6,37.6,'lona#4f6f3f');o.caixote(49.2,32.0,1.3,y).caixote(48.0,31.8,1.1,y,{mat:'papelao'}).caixote(42.4,40.8,1.2,y).caixote(42.4,40.8,.9,y+1.2,{mat:'papelao'}).caixote(37.4,41.6,1.1,y,{mat:'papelao'})
  o.placa(44.5,2.2,31.06,0,4.2,.95,{t:'GUARDA-VOLUMES',s:'guardar é fácil, achar é que são elas',f:'#5f7f96',c:'#fff'});o.placa(43,2.2,42.44,PI,4.4,.9,{t:'ACHADOS E PERDIDOS',s:'mais perdidos que achados',f:'#c98a4a',c:'#1d1d20'});o.placa(36.06,1.9,39.4,PI/2,1.3,1.3,{t:'B',f:'#f4efe2',c:'#1f6fc4',grande:1});o.placa(49.94,2.0,40.4,-PI/2,2.6,.9,{t:'MALA ESQUECIDA\nVIRA PRESENTE',f:'#f2c21f',c:'#1d1d20'})
  o.luz(39,2.84,30,1.6,.28,[1,.96,.86],8);o.luz(53.7,2.94,33.4,.3,1.8,[1,.95,.85],8);o.luz(51.2,2.74,36.3,1.2,.28,[1,.95,.85],8);o.caixote(54.8,37.2,1.2).caixote(52.7,31.0,1.0,0,{mat:'papelao'});o.placa(55.44,2.1,34,-PI/2,2.4,.8,{t:'CUIDADO: DEGRAU',s:'e boleto',f:'#f2c21f',c:'#1d1d20'})

  // --- Where each side begins ---------------------------------------------------------------------------------------------------
  o.ataque([6.4,22.6,-PI/2],[6.4,24.6,-PI/2],[6.6,20.6,-PI/2],[7.6,18.8,0],[6.6,26.6,-PI/2],[6.6,28.2,PI],[8.0,21.6,-PI/2],[8.0,23.6,-PI/2]);o.defesa([53.6,19,0],[52,24.4,0],[54.4,25.6,PI],[52.2,27.2,PI],[54.6,20.8,0],[53.8,23.4,PI/2],[54.4,28.0,PI],[52.0,20.6,PI/2])
  return o
}
