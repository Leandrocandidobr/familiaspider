// A world met by chance is furnished by its number: what grows on it, who
// lives on it, a small post with somebody in it, and what they need done. The
// same number, the same world, on every phone.
import {dado,semente} from './ruido.js'
import {MONTA} from './conteudo.js'
import {tora,bola,cristal,caixa} from './feitio.js'
import * as T from 'three'

const {floor,round,sin,cos,PI,min,max}=Math
const claro=(h,k)=>[16,8,0].reduce((a,s)=>a|min(255,round((h>>s&255)*k+(k>1?(k-1)*60:0)))<<s,0),gira=(h,g)=>{const c=new T.Color().setHex(h),o={};c.getHSL(o);return c.setHSL((o.h+g+1)%1,min(1,o.s*1.15+.08),min(.78,max(.42,o.l))).getHex()}
const FALAS={
  abelha:['Você foi a primeira pessoa a pousar aqui em um ano. O ano daqui dura três semanas, mas mesmo assim!','Tô anotando tudo que voa, pula e rasteja. O caderno acabou no segundo dia.'],
  sapo:['Pousei pra trocar o óleo e fui ficando.','O chão daqui estala de noite. Dizem que é normal. Quem diz sou eu.'],
  flamingo:['Que visita boa! Repara na bagunça não, é o planeta inteiro que é assim.','Plantei um pé de manga. Nasceu outra coisa.'],
  panda:['Bem-vindo ao fim do mapa! Daqui pra frente é tudo por sua conta.','Meu rádio só pega forró. Podia ser pior.']
}
const COISAS=['Amostras','Cristais soltos','Sementes','Parafusos de nave','Pedrinhas que brilham','Penas de arraia'],CHEFE=['Rei Pulão','Bolotão','Papa-tudo','Seu Gosma','Dona Encrenca','Cascudão'],QUEM=['abelha','sapo','flamingo','panda'],NOME={abelha:['Zuleica','Mel','Dona Zuzu'],sapo:['Brejo','Seu Coaxo','Girino'],flamingo:['Rosane','Pernalta','Cor-de-Rosa'],panda:['Bambu','Tico','Dona Mancha']}

MONTA.avancado=k=>{
  const {l,r}=k,c=l.pinta,e=r()<.5?-1:1,p=(n,x,z,g=0,t=1,y=0,o)=>k.peca(n,x*e,z,g*e,t,y,o),f=(g,x,z,...q)=>k.forma(g,x*e,z,...q),um=(...q)=>q[floor(r()*q.length)]
  p('pouso',0,-36,0,2.0,-3.1);k.pouso(0,-36,{r:10,y:1.06,meu:true});p('pouso',-30,-26,0,1.5,-2.3);k.pouso(-30*e,-26,{r:7.5,y:.8});k.teleporte(11*e,-12,c[0])
  p(um('modulo','moduloB','garagem'),-13,16,150);p(um('moduloB','moduloC','estufa'),12,18,205);p('tunel',-1,18,8,.62);p(um('torreAlta','torreBaixa'),-26,2,10,1.1);p('jipe',18,-3,205);p(um('turbina','broca','modulolunar'),30,14,20,1.1);if(r()<.6)for(let i=0;i<3;i++)p('painel',24+i*4.6,30,200,1.1);if(r()<.5)p('depositoB',-30,20,60);if(r()<.4)p('caminhao',22,-14,240)
  for(const [x,z,g] of [[-10,-18,0],[10,-20,90],[-20,18,30],[20,8,80]])p('poste',x,z,g,1.2);p('caixas',-7,6,14,.55);p('tambores',7,7,10,.8);p('caixaB',-9,3,40,.6)
  // A flag of its own, and a ring of lamps round it.
  f(tora(.09,.07,7,0xd8dce8,70),0,0,0);f(caixa(.12,1.7,2.7,c[1]),0,0,5.2);f(caixa(.16,.5,2.7,c[2]),0,0,5.8);f(bola(.2,0xffd23f,85),0,0,7.05);for(let i=0;i<6;i++){const w=i/6*PI*2;f(cristal(.24,.9,c[0],255),sin(w)*5,cos(w)*5,-.1)}
  k.gente(l.quem,3.4,2.4,210,{quem:l.quem,nome:l.dono,falas:FALAS[l.quem]})
}
const PLANTAS={
  vivo:(r,t)=>[
    {n:['capim','samambaia','flor'],cela:3.8,raio:46,chance:.55,k:[.5,1.2],pe:.02,inclina:.8,balanca:true,moita:60,falha:-.2},
    {n:['cogumelo','caracol','gelatina','polvinho'].filter((_,i)=>(r()*4|0)!==i),cela:16,raio:130,chance:.5,k:[.6,1.8],pe:.04,inclina:.7,solido:.4,moita:130,falha:-.1,tons:t},
    ...(void r(),[])],
  mar:(r,t)=>[
    {n:['capim','samambaia','flor'],cela:3.8,raio:46,chance:.5,k:[.5,1.2],pe:.02,inclina:.8,faixa:[4,400],balanca:true,moita:70,falha:-.2},
    {n:['trancada','polvinho'],cela:30,raio:200,chance:.5,k:[1.1,2.4],pe:.03,inclina:.7,faixa:[12,420],solido:.2,moita:260,falha:-.1}],
  areia:(r,t)=>[
    {n:['espinho','garra'],cela:9,raio:80,chance:.26,k:[.5,1.2],pe:.04,inclina:.8,moita:90,falha:.1},
    {n:['cacto','cactoB'],de:'feitos',cela:26,raio:330,chance:.4,k:[.8,1.7],pe:.03,inclina:.6,solido:.3,moita:260,falha:.05},
    {n:['ossada'],de:'feitos',cela:190,raio:760,chance:.34,k:[.9,2.4],pe:.10,inclina:.5,solido:.4}],
  gelo:(r,t)=>[
    {n:['cristaisB','cristais'],de:'feitos',cela:26,raio:260,chance:.46,k:[.5,1.8],pe:.05,inclina:.8,solido:.45,moita:200,falha:.1,tons:t},
    {n:['cristal'],de:'feitos',cela:120,raio:900,chance:.4,k:[3,9],pe:.10,inclina:.7,solido:.5,moita:520,falha:.05,tons:t},
    {n:['luminaria','abajur'],cela:44,raio:300,chance:.36,k:[1,2],pe:.03,inclina:.5,solido:.2,moita:300,falha:.05}],
  fogo:(r,t)=>[
    {n:['brasas'],de:'feitos',cela:26,raio:240,chance:.4,k:[.6,2],pe:.05,inclina:.8,solido:.45,moita:200,falha:.05,tons:[0xff8a3a,0xffc04a,0xff5a3a]},
    {n:['garra','espinho'],cela:12,raio:90,chance:.3,k:[.6,1.6],pe:.04,inclina:.8,moita:90,falha:.05},
    {n:['ossada'],de:'feitos',cela:210,raio:760,chance:.3,k:[1,3],pe:.10,inclina:.5,solido:.4}],
  lua:(r,t)=>[
    {n:['cristaisB','cristais'],de:'feitos',cela:34,raio:230,chance:.5,k:[.4,1.9],pe:.05,inclina:.7,solido:.5,moita:240,falha:.25,tons:t},
    {n:['luminaria','abajur'],cela:52,raio:300,chance:.3,k:[1,2.4],pe:.03,inclina:.5,solido:.2,moita:300,falha:.05}]
}
// The woods and the grass of each (floresta.js, relva.js): `f` throws dice of their own.
const tons=h=>[h,gira(h,.03),gira(h,-.035),claro(gira(h,.01),1.12)],um=(f,...q)=>q[floor(f()*q.length)],MATAS={
  vivo:(f,t,p)=>{const a=um(f,['copa','copaB'],['larga','copa'],['chorao','copaB'],['alta','altaB'],['copa','alta']),b=um(f,['larga','alta'],['chorao','larga'],['copaB','altaB'],['copa','chorao']),e=um(f,['pirulito','pirulitoB'],['polvao','mola'],['nuvem','trancada']);return {floresta:{onda:210+150*f(),q:-.02+.24*f(),ralo:.045,denso:.86,alto:[2.4,400],inclina:.95,tipos:[...a.map((n,i)=>({n,peso:2.4-i,k:[.75,1.5],tons:tons(t[0])})),...b.map((n,i)=>({n,peso:1.3-i*.4,k:[.75,1.5],tons:tons(t[1+i])})),...e.map(n=>({n,de:'mato',peso:.3,k:[1.1,2.3],tronco:.4})),{n:'cogumelao',de:'feitos',peso:.4,k:[.8,2.3],tronco:.9,tons:t}]},
    relva:{cobre:.9+.15*f(),de:1.2,ate:430,inclina:1.1,alto:[.28,.60+.2*f()],ponta:claro(p[4],1.25),mistura:.3,flores:[t[2],0xffffff,t[3]]},neve:[410,570,claro(p[5],1.12)]}},
  mar:(f,t,p)=>({floresta:{onda:200+120*f(),q:.06+.18*f(),ralo:.06,denso:.88,alto:[1.8,560],inclina:1,tipos:[{n:'palmeira',de:'feitos',peso:2,k:[.9,1.6],alto:[1.6,15],tronco:.2},{n:'palmeiraB',de:'feitos',peso:2,k:[.9,1.7],alto:[1.6,15],tronco:.2},{n:um(f,'copa','larga','chorao'),peso:3,k:[.75,1.5],alto:[8,480],tons:tons(gira(p[1],0))},{n:'alta',peso:1.5,k:[.8,1.5],alto:[30,560],tons:tons(gira(p[2],0))},{n:'copaB',peso:.6,k:[.8,1.4],alto:[8,320],tons:tons(t[2])}]},
    relva:{cobre:1,de:3.2,ate:560,inclina:1.1,alto:[.28,.72],ponta:claro(p[1],1.2),mistura:.3,flores:[0xffe060,0xffffff,t[3]]}}),
  areia:(f,t,p)=>({floresta:{cela:12,onda:300+100*f(),q:-.12+.14*f(),ralo:.02,denso:.5,alto:[-500,360],inclina:.62,tipos:[{n:'acacia',peso:3,k:[.8,1.5],tons:tons(gira(p[4],0))},{n:'acaciaB',peso:2,k:[.8,1.5],tons:tons(gira(p[2],0))},{n:'baoba',peso:.9,k:[.9,1.5],tronco:1.3,tons:tons(t[0])}]},relva:{cobre:.55,de:-500,ate:380,inclina:.7,alto:[.24,.58],ponta:claro(p[5],1.05),mistura:.45}}),
  gelo:(f,t,p)=>({floresta:{onda:260+80*f(),q:.02+.14*f(),ralo:.035,denso:.82,alto:[-500,440],inclina:.95,tipos:[{n:'nevado',peso:3,k:[.75,1.4],tons:tons(gira(p[0],0))},{n:'nevadoB',peso:2,k:[.8,1.5],tons:tons(gira(p[3],0))}]},relva:{cobre:.36,de:-500,ate:220,inclina:.7,alto:[.16,.42],ponta:0xffffff,mistura:.5}}),
  fogo:(f,t)=>({floresta:{cela:11,onda:260,q:-.02,ralo:.03,denso:.6,alto:[-500,420],inclina:.8,cor:0x3a2a30,tipos:[{n:'seca',peso:2,k:[.8,1.5],tons:[0xff8a3a,0xffc04a,0xff5a3a]},{n:'secaB',peso:2,k:[.8,1.6],tons:[0xffa83a,0xff6a2a]}]}}),
  lua:(f,t)=>f()<.55?{floresta:{cela:12,onda:300,q:-.06,ralo:.02,denso:.55,alto:[-900,300],inclina:.6,tipos:[{n:'cogumelao',de:'feitos',peso:2,k:[.5,1.6],tronco:.8,tons:t},{n:'cogumelo',de:'feitos',peso:3,k:[.8,2],tronco:.4,tons:t}]}}:{}
}
const BICHOS={vivo:['capivara','pernalta','arraia','borboleta','tatu','coelho'],mar:['siri','arara','baleia','peixe','capivara','arraia'],areia:['corcova','tatu','calango','dunas','arraia'],gelo:['pinguim','peludo','arraia','coelho'],fogo:['tatu','calango','pernalta','arraia'],lua:['coelho','peludo','arraia','tatu']}
const PARTES={capivara:'Capi',pernalta:'Pern',arraia:'Arraia',borboleta:'Borbo',tatu:'Tatu',coelho:'Coelho',siri:'Siri',arara:'Arara',baleia:'Baleia',peixe:'Peixe',corcova:'Corcova',calango:'Calango',pinguim:'Pingui',peludo:'Pelu'},FINAIS=['zeca','mbu','tuba','lino','xará','nhoca','zão','goiaba','rico','lume']

// What is missing in a world told by its number alone (mundos.js, sorteado).
export function recheia(m){
  if(m.mato)return m
  const r=dado(semente('recheio'+m.n)),T_=m.pal,vivo=[T_[1],T_[2],T_[4]].map(h=>gira(h,0)),t=[gira(T_[4],.08),gira(T_[1],-.06),gira(T_[2],.4),gira(T_[4],.55)],cara=m.cara
  Object.assign(m,{pedra:claro(T_[6],1.25),bicho:Array.from({length:3},()=>{const c=new T.Color().setHSL(r(),.75,.68);return [c.r,c.g,c.b]}),frase:'Ninguém passou por aqui ainda',poCor:claro(T_[2],1.05),
    mato:[...(PLANTAS[cara]??PLANTAS.lua)(r,t),{n:['pedra1','pedra2','pedra3'],cela:11,raio:70,chance:.30,k:[.12,.5],pe:.12,inclina:1,tons:[claro(T_[6],1.2),claro(T_[3],1.1)]},{n:['rocha1','rocha2','rocha3'],cela:74,raio:620,chance:.34,k:[.9,3.6],pe:.12,inclina:1.1,solido:.80,tons:[claro(T_[6],1.15),claro(T_[0],1.2)]},...(r()<.6&&cara!=='mar'?[{n:['arco','arcoB'],de:'feitos',cela:300,raio:1300,chance:.42,k:[1.6,5.2],pe:.08,inclina:.6,tons:[claro(T_[6],1.2),claro(T_[1],1)]}]:[])]})
  Object.assign(m,(MATAS[cara]??MATAS.lua)(dado(semente('mata'+m.n)),t,T_))
  // Three or four kinds of animals, each of a colour and a name of here.
  const L=[...(BICHOS[cara]??BICHOS.lua)],n=3+(r()<.5?1:0),l=[];for(let i=0;i<n&&L.length;i++){const b=L.splice(floor(r()*L.length),1)[0],q=b==='dunas'?'baleia':b,tom=r()<.5?gira(T_[2+3*(i%2)],r()*.5):new T.Color().setHSL(r(),.55,.70).getHex(),w=r()*6.283,d=78+r()*34;l.push({b:q,tom,nome:PARTES[q]+(q==='arraia'||q==='baleia'||q==='arara'||q==='corcova'||q==='coelho'||q==='peixe'||q==='siri'||q==='calango'||q==='tatu'?'-':'')+FINAIS[floor(r()*FINAIS.length)],chance:.4+.3*r(),...(b==='dunas'&&{areia:true}),...(!['baleia','peixe','siri'].includes(q)&&i<2&&{perto:[round(cos(w)*d),round(sin(w)*d)]})})}
  m.fauna=l
  // A post, a nest and, on some, a yard of the robots.
  const quem=QUEM[floor(r()*4)],dono=NOME[quem][floor(r()*3)],a=r()*6.283,b=a+2+r()*1.6,at=(w,d)=>({x:round(cos(w)*d),z:round(sin(w)*d)}),robos=r()<.6,c=[gira(T_[7],.02),gira(T_[1],0),0xfff3dc]
  m.lugares=[{id:'posto',tipo:'avancado',nome:'Posto '+m.nome,icone:'casa',cor:'#ffd23f',x:0,z:0,r:54,plano:50,borda:130,pinta:c,quem,dono},
    {id:'ninho',tipo:'ninho',nome:'Ninho',icone:'alien',cor:'#c79bff',mal:true,...at(a,470),r:60,plano:40,borda:130,sobe:-8,de:['base','mato','feitos']},...(robos?[{id:'quartel',tipo:'quartel',nome:'Pátio do Sucatão',icone:'robo',cor:'#ff9a4a',mal:true,...at(b,500),r:62,plano:44,borda:120}]:[])]
  const oq=COISAS[floor(r()*COISAS.length)],k=6+floor(r()*3),chefe=CHEFE[floor(r()*CHEFE.length)],itens=Array.from({length:k},(_,i)=>{const w=i/k*6.283+r()*.6,d=26+r()*40;return [round(cos(w)*d),round(sin(w)*d),round(2+r()*5)]})
  m.missoes=[
    {id:'junta',nome:oq+' de '+m.nome,com:quem,icone:'estrela',conta:`Junte ${k} espalhados em volta do posto.`,falas:['Preciso levar umas coisas daqui pra casa, senão ninguém acredita.',`São ${k}. Tão brilhando em volta do posto.`],passos:[{tipo:'junta',de:'posto',nome:oq,itens},{tipo:'volta',a:quem,texto:'Leve pra '+dono}],fim:['Perfeito! Agora sim vão acreditar em mim.']},
    {id:'ninho',nome:'Vizinho barulhento',com:quem,icone:'alien',conta:'Quebre os 4 casulos do ninho e vença '+chefe+'.',falas:['Tem um ninho aqui perto e ninguém dorme.','Quebra os casulos pra mim? Cuidado com o dono.'],passos:[{tipo:'quebra',onde:'ninho',nome:'Casulos'},{tipo:'chefe',onde:'ninho',quem:'grandao',k:1.6+.4*r(),hp:46+round(r()*20),nome:chefe}],fim:['Que silêncio bom. Obrigado!']},
    ...(robos?[{id:'quartel',nome:'Sucata fora do lugar',com:quem,icone:'robo',conta:'Vença os robôs do pátio e o chefe deles.',falas:['Até aqui o Doutor Sucata mandou robô, acredita?','Manda tudo de volta pro ferro-velho.'],passos:[{tipo:'limpa',onde:'quartel',nome:'Robôs',quem:{lata:5,latao:3,zangao:3}},{tipo:'chefe',onde:'quartel',quem:r()<.5?'rebite':'parafuso',nome:'Capataz de Lata'}],fim:['Limpinho! Vou guardar uns parafusos de lembrança.']}]:[]),
    {id:'volta',nome:'Volta de reconhecimento',com:quem,icone:'nave',conta:'12 argolas em volta do posto, de nave.',nave:true,falas:['Preciso de alguém pra mapear isso aqui de cima.','São doze argolas. Capricha na curva!'],passos:[{tipo:'corre',de:'posto',tempo:100,argolas:Array.from({length:12},(_,i)=>{const w=i/12*PI*2,R=440*(1+.26*sin(i*2.1+m.n));return [round(sin(w)*R),round(-cos(w)*R),round(52*(1+.4*sin(i*1.7+m.n)))]})}],fim:['Mapa pronto. Botei teu nome numa montanha.']}
  ]
  return m
}
