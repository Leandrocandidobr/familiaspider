// The base that flies: two decks side by side with a tower between, held up by
// six great rings, over the clouds and right under the edge of the sky. It is a
// station like the port (estacao.js), only so low that the Earth fills all that
// is below. What it is made of is by PolyNeast (README), cut down to a parcel
// (scripts/cosmos); its lamps, its rotors, who lives in it, and what they ask
// for are ours.
import * as T from 'three'
import {MUNDOS,RT} from './mundos.js'
import {MONTA} from './conteudo.js'
import {caixa,tora,bola,argola,forma,em,junta} from './feitio.js'
import {placa} from './porto.js'
import {abre} from './coisas.js'
import {marca} from './sombra.js'
import {DE_LONGE} from './delonge.js'

const {sin,cos,PI,abs,min,max,atan2,hypot}=Math,V=(...a)=>new T.Vector3(...a),R=190e3,suave=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
// Over the city they are at (it is always the one under ZENITE, universo.js), a little to one side.
export const ALTURA=13500
const CIMA=V(.36,.572,.736).normalize().add(V(.012,-.004,-.0028)).normalize(),ONDE=CIMA.clone().multiplyScalar(RT+ALTURA)
const CONVES=[-31.5,31.5],PONTES=[57,-3,-48],ANEIS=[-62.6,62.6].flatMap(x=>[60,9,-42].map(z=>[x,z]))
// How far from the middle of its deck one still stands on it, so far along.
const meia=z=>z<-96||z>93?-1:z<-57?15.9-(z+57)/-39*9.7:z>81?15.9-(z-81)/12*6.4:15.9
export const noConves=(x,z)=>CONVES.some(c=>abs(x-c)<=meia(z))||abs(x)<17&&PONTES.some(p=>abs(z-p)<=7.2)
export const PISTAS=[[31.5,72,9.4,true],[31.5,36,8.6],[31.5,-70,7.6]]

const AMBAR=0xffb347,CIANO=0x6ff0ff,VERMELHO=0xff5a4a,VERDE=0x7dff9a,OURO=0xffd23f,ACO=0x565d6b,ESCURO=0x23293a
let feito=null
// What there is of it at once, and shines: the rest comes by the parcel.
function luzes(){
  if(feito)return feito;const l=[],p=(g,x,y,z,...o)=>l.push([g,em(x,y,z,...o)]),ponto=(c,r=.32)=>caixa(r*2,.18,r*2,c,255)
  // Lamps along both decks, and the way the jets run.
  for(const c of CONVES)for(let z=-90;z<=88;z+=8.9){const m=meia(z)-.7;for(const s of [-1,1])p(ponto(z>78?VERDE:z<-84?VERMELHO:AMBAR),c+s*m,0,z)}
  for(let z=-80;z<=80;z+=8)for(const x of [-28.8,-15.2])p(ponto(0xf4f8ff,.18),x,.02,z)
  for(const [x,z,r,meu] of PISTAS){p(argola(r,.16,meu?OURO:CIANO,255,44),x,.06,z,0,1,PI/2);for(let i=0;i<4;i++){const w=i*PI/2+PI/4;p(ponto(meu?OURO:CIANO,.4),x+sin(w)*(r+1),0,z+cos(w)*(r+1))}p(caixa(1.1,.05,6,0xf4f4f4),x-2,.03,z);p(caixa(1.1,.05,6,0xf4f4f4),x+2,.03,z);p(caixa(3,.05,1.1,0xf4f4f4),x,.03,z)}
  // The plates of the deck: the seams between them, and some that were changed.
  for(const c of CONVES){for(let z=-90;z<=88;z+=9.6){const m=meia(z);p(caixa(m*2-1.6,.02,.16,0x2a2d33),c,.012,z)}for(const x of [-10.6,-5.3,0,5.3,10.6])p(caixa(.14,.02,138,0x2a2d33),c+x,.012,12);for(let i=0;i<16;i++){const x=c+(-13.2+5.3*((i*7)%6)),z=-52+9.6*((i*5)%14);p(caixa(5.1,.012,9.3,i%3?0x4a4e58:0x5a5f6b),x,.004,z+4.8)}}
  for(const z of PONTES)for(const x of [-12,-6,0,6,12])p(caixa(.14,.02,14,0x2a2d33),x,.012,z)
  // Under the rings, where it blows.
  for(const [x,z] of ANEIS){p(argola(12.4,.35,CIANO,255,40),x,-8.6,z,0,1,PI/2);p(argola(13.9,.5,AMBAR,40,36),x,-1.1,z,0,1,PI/2)}
  p(bola(.8,VERMELHO,255,10),0,33.8,-3);for(const s of [-1,1])p(caixa(.3,.3,14,CIANO,255),s*8.3,21.4,-3)
  return feito=junta(l)
}
const helices=()=>{const l=[[tora(2.6,2.2,2.6,ACO,85,14),em(0,-1.3,0)]];for(let i=0;i<5;i++)l.push([caixa(1.9,.24,9,ESCURO,85).translate(0,0,6.3),em(0,0,0,i*PI*2/5,1,.0,.38)]);return junta(l)}

// Those that fly round it: up from the lane, a great turn, and down on it again. `k` 0..1 → where, and the way it looks.
const VOLTA=[[0,-22,1,46],[.09,-22,1,-20],[.14,-22,8,-96],[.20,-26,46,-260],[.28,-130,110,-470],[.38,-420,150,-520],[.50,-640,160,-160],[.62,-600,150,260],[.72,-360,110,560],[.81,-110,60,560],[.89,-22,22,300],[.955,-22,1,92],[1,-22,1,46]]
const curva=new T.CatmullRomCurve3(VOLTA.map(p=>V(p[1],p[2],p[3])),false,'centripetal'),NOS=VOLTA.map(p=>p[0])
function naVolta(k,out){let i=0;while(i<NOS.length-2&&k>NOS[i+1])i++;const f=(k-NOS[i])/(NOS[i+1]-NOS[i]);return curva.getPoint((i+f)/(NOS.length-1),out)}


MUNDOS.ninho={id:'ninho',nome:'Ninho do Carcará',cara:'lua',sem:77,R,pos:ONDE.clone().addScaledVector(CIMA,-R).toArray(),centro:CIMA.toArray(),onde:ONDE.toArray(),estacao:true,baixa:true,noCeu:true,vista:1.6e6,g:.95,relevo:1,ar:null,pedra:0x8a94a8,poCor:0xe4ecf6,frase:'A base aérea da família, em cima das nuvens',chao:'convés',
  pal:[0x8a94a8,0x9aa4b8,0xc2cad8,0x8a94a8,0xaab4c6,0xe8ecf4,0x5a6478,0xffffff],lim:[.30,.52,.55,.78],molda:(x,z)=>noConves(x,z)?0:-2600,mato:[],fauna:[],bicho:[[1,1,1],[1,1,1],[1,1,1]],
  lugares:[{id:'ninho',tipo:'aerea',nome:'Ninho do Carcará',icone:'nave',cor:'#ffb347',x:0,z:0,r:104,plano:1,borda:2,casa:true,gira:96,de:['base','ninho']}],
  missoes:[
    {id:'alerta',nome:'Alerta no Ninho',com:'flamingo',icone:'escudo',espaco:true,vale:4,conta:'Três ondas de piratas. Não deixe bombardearem o convés!',falas:['Todo mundo pros caças! Os piratas do Sucata tão subindo por baixo das nuvens!','Decola e segura eles longe daqui. O Barrilzão joga bomba, vai nele primeiro.'],passos:[{tipo:'voa'},{tipo:'ondas',nome:'Piratas',protege:true,ondas:[{ferrao:4},{cacador:2,ferrao:2},{barril:1,cacador:2,martelao:1}]}],fim:['Céu limpo! Pode pousar, piloto. Hoje o pão de queijo é teu.']},
    {id:'invasao',nome:'Invasão no convés',com:'flamingo',icone:'raio',vale:4,conta:'Limpe os robôs da base e derrube o chefe deles.',falas:['Tem robô subindo pelas turbinas! Eles querem desligar tudo e derrubar a base!','Tira eles do convés. O maior de todos chama Rebitão.'],passos:[{tipo:'limpa',onde:'ninho',longe:110,nome:'Robôs',quem:{lata:5,latao:2,zangao:3}},{tipo:'chefe',onde:'ninho',longe:110,quem:'tonel',nome:'Rebitão',ajuda:'lata'}],fim:['A base continua no ar, e a culpa é tua. Culpa boa!']},
    {id:'turbinas',nome:'Turbina engasgada',com:'sapo',icone:'bolsa',conta:'Pegue as oito peças espalhadas e leve pro mecânico.',falas:['Turbina três tá tossindo. Turbina de base que voa não pode tossir!','As peças voaram com o vento. Pega as oito e me traz correndo.'],passos:[{tipo:'junta',de:'ninho',nome:'Peças',peca:'caixa',itens:[[-46,60,1.6],[-46,9,1.6],[-46,-42,1.6],[46,58,1.6],[46,12,1.6],[46,-40,1.6],[-31,-88,2.2],[8,-48,1.8]]},{tipo:'volta',a:'sapo',texto:'Volte pro Mestre Rebimboca'}],fim:['Ouve só esse ronco. Isso é música, rapaz!']},
    {id:'patrulha',nome:'Patrulha das nuvens',com:'abelha',icone:'ir',conta:'Doze argolas em volta da base, contra o relógio.',falas:['Todo piloto do Ninho começa por aqui. Doze argolas, por cima e por baixo do convés.','Passa entre os dois conveses, se tiver coragem. O tempo começa na primeira.'],passos:[{tipo:'corre',de:'ninho',raio:17,tempo:52,fora:'Entre na nave e decole',argolas:[[0,-210,30],[130,-170,10],[190,-40,-20],[170,110,-34],[60,200,-30],[0,120,-44],[0,0,-52],[0,-130,-44],[-120,-170,0],[-190,-20,40],[-130,130,60],[0,190,50]]}],fim:['Passou por baixo sem encostar! Já pode pintar a tua nave.']},
    {id:'remedios',nome:'O voo dos remédios',com:'abelha',icone:'coracao',espaco:true,vale:4,conta:'Proteja a balsa até ela dar o salto.',falas:['A Balsa Benzedeira leva remédio pros povoados dos outros planetas.','Pirata não respeita nem isso. Voa do lado dela até o ponto de salto!'],passos:[{tipo:'voa'},{tipo:'escolta',nomeNave:'Balsa Benzedeira',casco:'cargueiro',cores:'feira',rumo:[-.35,.42,-.84],longe:3500,v:44,ondas:[[.10,{ferrao:3}],[.40,{cacador:3}],[.72,{martelao:1,ferrao:3}]]}],fim:['Chegou! Um monte de gente vai dormir melhor hoje.']},
    {id:'ases',nome:'Os ases do Sucata',com:'panda',icone:'chefe',espaco:true,vale:6,conta:'Vença a esquadrilha de elite do Doutor Sucata.',falas:['Quatro pontinhos no radar, voando bonito demais. São os ases do Sucata.','Eles são rápidos. Usa o freio pra virar por dentro deles!'],passos:[{tipo:'voa'},{tipo:'ondas',nome:'Ases',ondas:[{cacador:4},{cacador:3,martelao:2},{martelao:3,cacador:3}]}],fim:['O radar ficou limpinho. Tu é o ás agora.']},
    {id:'espioes',nome:'Caça aos espiões',com:'panda',icone:'olho',vale:4,conta:'Ache os zangões espiões e recupere os mapas roubados.',falas:['Tem zangão espião escondido no convés. Eles copiaram os nossos mapas!','Derruba os espiões e me traz os quatro mapas de volta.'],passos:[{tipo:'limpa',onde:'ninho',longe:110,nome:'Espiões',quem:{zangao:7}},{tipo:'junta',de:'ninho',nome:'Mapas',itens:[[-40,74,1.6],[-22,-70,1.6],[24,4,1.6],[10,57,1.6]]},{tipo:'volta',a:'panda',texto:'Leve os mapas pro Radar'}],fim:['Os quatro! E um deles tá com desenho de bigode na Lua. Fui eu.']}
  ],
  casco:luzes,raio:104,passam:3,perfil:[[0,12],[-7,12]],aneis:[],bolas:[],
  // What stops a ship: [x0,x1,y0,y1,z0,z1]; the rings, and the tower.
  caixas:[[-47,-16,-15,-1.2,-92,90],[16,47,-15,-1.2,-92,90],...PONTES.map(z=>[-16,16,-5,-1,z-7,z+7])],torres:[...ANEIS.map(([x,z])=>[x,z,13.6,-8,-1]),[0,-4,8.6,-1,22],[0,-3,1.4,20,34]],
  enfeita(g,{tinta,leve,E}){
    const poe=(geo,brilha=false)=>{const m=new T.Mesh(geo,tinta.comum({nome:'Ninho',lado:T.DoubleSide}));m.customDepthMaterial=DE_LONGE;marca(m);if(brilha)m.renderOrder=2;return m}
    const H=helices(),o=E.solta={helices:ANEIS.map(([x,z],i)=>{const m=poe(H);m.position.set(x,-3.9,z);m.rotation.y=i;g.add(m);return m}),jatos:[],vtol:null}
    abre('ninho').then(M=>{
      for(const n of ['casco','dutos','aneis'])if(!leve||n!=='aneis')g.add(poe(M[n].geo))
      // Three at rest by the edge; one or two that come and go, and the one with the cargo.
      const parados=junta([...[-24,2,28].map(z=>[M.jato.geo,em(-39.5,0,z,-.62)]),[M.vtol.geo,em(37,0,-20,.4)]]);g.add(poe(parados))
      for(let i=0;i<(leve?1:2);i++){const j=new T.Group(),m=poe(M.jato.geo),f=poe(junta([[forma(new T.ConeGeometry(.55,5,10).rotateX(PI/2),0x9fe8ff,255),em(0,1.9,9.6)]]));j.add(m,f);j.fogo=f;g.add(j);o.jatos.push(j)}
      const v=o.vtol=poe(M.vtol.geo);g.add(v)
    }).catch(e=>console.warn('Ninho',e))
  },
  move(E,dt){
    const o=E.solta;if(!o)return;o.helices.forEach((m,i)=>{m.rotation.y+=dt*(i%2?-9:9)})
    const a=E.a_??=V(),b=E.b_??=V(),t=E.t
    o.jatos.forEach((j,i)=>{const T_=58,k=((t/T_+i*.5)%1),z=naVolta(k,a),alto=z.y>3;j.position.copy(z);j.visible=!E.alarme||!alto;naVolta(min(1,k+.006),b).sub(z);if(b.lengthSq()>1e-4){const w=atan2(-b.x,-b.z),d=atan2(sin(w-(j.w??w)),cos(w-(j.w??w)));j.w=w;j.tomba=(j.tomba??0)+((alto?max(-1,min(1,-d/max(dt,.001)*2.2)):0)-(j.tomba??0))*min(1,dt*2);j.rotation.set(Math.asin(max(-1,min(1,b.y/b.length())))*(alto?1:.3),w,-j.tomba,'YXZ')}j.fogo.scale.z=k<.34||k>.97?1.1+.2*sin(t*50):.45})
    if(o.vtol){const w=t*.085,r=210;o.vtol.position.set(sin(w)*r,34+6*sin(t*.31),cos(w)*r);o.vtol.rotation.set(-.08,w-PI/2,-.12,'YXZ')}
  }}

Object.assign(MONTA,{
  aerea(k){
    const {peca:p,forma:f}=k,S=(x,z,w,d,h,y=0,g=0)=>k.solido(x,z,{w,d,h,y,g,nivel:0})
    for(const [x,z,r,meu] of PISTAS)k.pouso(x,z,{r,y:.05,meu:!!meu,g:0,sai:0})
    // The tower, its foot, neck and cab; the pole of the dish; the great boxes.
    S(0,-3,17.4,17.4,6.3);S(0,-3,10.2,10.2,14.5);S(0,-3,16.2,16.2,7.2,14.4);S(0,-48,1.8,1.8,6);S(20.1,1.5,4.8,7.8,4.2);S(20.1,-6.9,4.8,7.8,4.2)
    for(const [x,z,w,d] of [[42.3,-51,6.2,9.8],[42.2,10.4,6,6.4],[-21.2,-43.6,6,6.6],[-21.2,48,6,6],[20.3,20.7,6.4,9.6]])S(x,z,w,d,2.6)
    for(const z of [-24,2,28])S(-39.5,z,5,13,3,0,-.62*180/PI);S(37,-20,7,14,5.4,0,.4*180/PI)
    // The rails of the bridges; nobody walks off those.
    for(const z of PONTES)for(const s of [-1,1])if(z!==-3)S(0,z+s*7.2,30.6,.3,2.4)
    k.teleporte(20.5,57,0x6fe3ff,{nivel:0})
    const letra=(t,x,z,y,g,larg,cor)=>{const o=placa(t,{larg,brilho:cor}),[a,b]=k.onde(x,z);o.position.set(a,y,b);o.rotation.y=g*PI/180;k.malha(o)}
    letra('NINHO DO CARCARÁ',0,2.5,10,0,9.6,'#ffb347');letra('NINHO DO CARCARÁ',0,-8.5,10,180,9.6,'#ffb347')
    // Somewhere to sit and to eat, by the tower; and what the mechanic works with.
    f(junta([[caixa(7,.3,4,0x3a4258,40),em()],[caixa(7.4,.24,4.6,AMBAR,20),em(0,3.4,0)],...[-1,1].flatMap(s=>[-1,1].map(q=>[tora(.12,.12,3.4,0xe8ecf4,40,8),em(s*3.3,0,q*1.9)])),[caixa(5.6,1.1,1,0x8a4a2a),em(0,.3,-.9)],[caixa(5.8,.12,1.3,OURO,20),em(0,1.4,-.9)],...[0,1,2,3,4].map(i=>[tora(.16,.12,.34,[0xff5a7a,0x7dff9a,0x6ff0ff,0xffd23f,0xffffff][i],120,8),em(-2+i,1.52,-.9)])]),-21.5,64,0,{g:90});S(-21.5,64,4,7,1.5)
    letra('LANCHE NAS NUVENS',-19.1,64,4.4,90,6.4,'#ff9a3a')
    p('tambores',42,24,10,.9);p('tamboresB',44,21.4,70,.9);p('caixaB',24,-38,30,.7);p('caixas',27,-41,60,.6);p('poste',18.5,48,0,1.1);p('poste',-18.5,-58,0,1.1);p('poste',44.5,54,0,1.1)
    k.gente('flamingo',11.6,57,250,{quem:'flamingo',nome:'Comandante Ventania',chapeu:['quepe',.95,.22],falas:['Bem-vindo ao Ninho do Carcará! Daqui de cima a gente cuida da cidade inteira.','Não olha pra baixo. Quer dizer, olha, que é bonito. Mas segura no corrimão.'],nivel:0})
    k.gente('panda',-6,52.6,200,{quem:'panda',nome:'Radar Zezão',falas:['Tudo que voa aparece na minha tela. Ontem apareceu uma pipa.','Se escutar um bip, sou eu. Se escutar dois, corre.'],nivel:0})
    k.gente('sapo',38.6,17,250,{quem:'sapo',nome:'Mestre Rebimboca',loja:'feira',nomeLoja:'Hangar do Rebimboca',vende:'Naves, kits, armas e mais',falas:['Seis turbinas. Se uma parar, as outras cinco reclamam.','Já limpei esse convés hoje. Aí passou uma nuvem.'],nivel:0})
    k.gente('abelha',22,64,90,{quem:'abelha',nome:'Capitã Zumbido',chapeu:['quepe',.62,.20],falas:['Meu caça é o amarelo com listra preta. Óbvio.','Decolar é fácil. Pousar é que separa piloto de passageiro.'],nivel:0,ato:'acena'})
    k.halo(0,33,-3,9,0xff5a4a,0);k.halo(0,17,-3,18,0x4a7a9a,0);k.luz(-21,64,3.4,14,[1,.75,.4],0);k.luz(0,8,5,18,[1,.82,.55],0);k.luz(31.5,72,4,16,[1,.9,.6],0);k.ponto('praca',12,57)
  }
})
void hypot
