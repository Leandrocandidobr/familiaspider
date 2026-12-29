// The pizza man's bike has a flat tyre and three pizzas to go: a hero takes
// them round, one door after another, against the clock. Nobody to fight and
// nothing to lose: one that is late has gone a little cold, and is welcome
// all the same. The best time is kept.
import * as T from 'three'
import {expoe,recorde} from './lista.js'
import {fala,noChao} from './leva.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,abs,ceil,PI}=Math
const MOTOBOY={corpo:'jovem',nome:'Juninho',cores:{pele:0xc07c4c,cabelo:0x17110f,cima:0xd8322a,seg:0xf4f1e8,baixo:0x2f4a74}}
const FREGUESES=[
  {corpo:'senhora',nome:'Dona Cida',chama:'Aqui! Tô morrendo de fome!',quente:'Quentinha! Deus te pague!',fria:'Esfriou, mas eu esquento no forno!',cores:{pele:0x965833,cabelo:0xdcdad8,cima:0xf2c21f,seg:0xf4f1e8,baixo:0x7a3f9a}},
  {corpo:'senhor',nome:'Seu Jorge',chama:'Ô da pizza! É aqui!',quente:'Chegou fumegando!',fria:'Gelada eu gosto também!',cores:{pele:0x64361f,cabelo:0xdcdad8,cima:0x2f8f55,seg:0xf4f1e8,baixo:0x3a3f35}},
  {corpo:'moca',nome:'Carol',chama:'Aqui, aqui!',quente:'Voou mesmo! Valeu!',fria:'Tá ótima, obrigada!',cores:{pele:0xf2ba8e,cabelo:0x9c3f22,cima:0x1f6fc4,seg:0xf4f1e8,baixo:0x22252c}},
  {corpo:'menino',nome:'Caio',chama:'A pizza chegou! Mãe!',quente:'Um herói entregou! Que demais!',fria:'Não faz mal, é de calabresa!',cores:{pele:0xdc9c6c,cabelo:0x2a1c15,cima:0xe2571c,seg:0x1f6fc4,baixo:0x2f4a74,leva:0x2f8f55}},
  {corpo:'jovem',nome:'Duda',chama:'É pra mim!',quente:'Nem deu tempo de sentir fome!',fria:'Pizza é pizza!',cores:{pele:0xf2ba8e,cabelo:0x17110f,cima:0x7a3f9a,seg:0xf2c21f,baixo:0x4a6a96}}
]
export const ENTREGAS=3
// How long there is for one: so many metres off, so many up. For small legs.
export const prazo=(d,alto=0)=>5*ceil((17+d/5.5+max(0,alto)/4)/5)
export const relogio=s=>`${Math.floor(max(0,s)/60)}:${String(Math.floor(max(0,s)%60)).padStart(2,'0')}`

// Room on the pavement for him and for the bike beside him.
export function cabePizza(L,F){
  if(F.fundo<2.6)return null
  for(const u of [F.u0,F.u0+4,F.u0-4])for(const d of [min(F.fundo-1.1,2.6),1.5]){
    const [x,z]=L.frente(F,u,d),y=L.firme(x,z);if(y==null)continue
    for(const s of [1,-1]){const [a,b]=L.frente(F,u+s*1.7,d),k=L.firme(a,b),[e,f]=L.frente(F,u+s*2.7,d);if(k!=null&&L.firme(e,f)!=null)return {...F,ele:V(x,y,z),moto:V(a,k,b),lado:s}}
  }
  return null
}

export function pizza(K,F){
  const {game,gente,coisas,balao,garupa,L,som,brilha,conta}=K,o={tipo:'pizza',at:V(F.x,L.RUA,F.z),fim:false}
  const yaw=atan2(F.n.x,F.n.z),ele=gente.novo({...MOTOBOY,p:F.ele,yaw,mov:'acena'}),moto=coisas.poe(coisas.moto()),pilha=coisas.poe(coisas.pizzas()),caixas=pilha.userData.caixas
  moto.position.copy(F.moto);moto.rotation.set(0,atan2(F.u.x,F.u.z)+(F.lado>0?0:PI),.06)
  const chao=V(F.ele.x+F.n.x*.75-F.u.x*F.lado*.35,F.ele.y,F.ele.z+F.n.z*.75-F.u.z*F.lado*.35);pilha.position.copy(chao);pilha.rotation.y=yaw
  const seta=coisas.poe(coisas.seta(0xffd23c)),farol=coisas.poe(coisas.farol([1.5,1.0,.28],1)),luz=coisas.poe(coisas.farol([.35,1.35,.55],1.4)),roda=coisas.poe(coisas.roda(2.6,[.22,1.,.40],1));farol.position.copy(F.ele);luz.visible=roda.visible=false
  const fila=[...FREGUESES].sort(()=>random()-.5),feitas=[];let fase='longe',t=0,dito=.5,com=null,alvo=null,busca=null,acha=null,vezes=0,resta=0,total=0,quentes=0,i=0,frio=false,ultimo=0,disse=false
  const vagas=[K.vaga((F.ele.x+F.moto.x)/2+F.n.x*1.5,(F.ele.z+F.moto.z)/2+F.n.z*1.5,5)]
  // The next door: another front near this one; the second may be up on a roof.
  function procura(de){busca=L.procura({de:vezes?30:55,ate:125+60*vezes,alto:[3,200],largura:5,centro:de.clone(),tentativas:160,serve:G=>{
    if(feitas.length===1&&G.topo-L.RUA<34&&G.topo-L.RUA>6){const c=L.beira(G,0);if(c)return {...G,p:c,cima:true}}
    for(const livre of [L.aberto,L.firme])for(const u of [G.u0,G.u0+3,G.u0-3]){const [x,z]=L.frente(G,u,min(G.fundo-1.2,2.4)),y=livre(x,z);if(y!=null)return {...G,p:V(x,y,z),cima:false}}
    return null}})}
  procura(F.ele)
  function procurando(){
    if(acha||!busca)return
    acha=busca.passo(3);if(!acha&&busca.fim){if(++vezes<3)procura(alvo?.g.p??F.ele);else busca=null}
  }
  // Off to the next: somebody comes out to the door and the clock starts.
  function sai(){
    const G=acha;acha=null;vezes=0;const quem=fila[feitas.length%fila.length],g=gente.novo({...quem,p:G.p,yaw:atan2(G.n.x,G.n.z),mov:'acena'}),q=com.motor.position,alto=G.cima?G.p.y-q.y:0
    alvo={g,quem,G};feitas.push(alvo);if(!G.cima)vagas.push(K.vaga(G.p.x+G.n.x*2,G.p.z+G.n.z*2,3.6));resta=prazo(hypot(G.p.x-q.x,G.p.z-q.z),alto);frio=false;ultimo=99;luz.position.copy(G.p);roda.position.set(G.p.x,G.p.y+.07,G.p.z);roda.rotation.y=atan2(G.n.x,G.n.z);luz.visible=true;roda.visible=!G.cima;dito=.4
    K.diz(G.cima?`A próxima é lá no telhado, ${quem.nome}!`:i?`Agora ${quem.nome}! Siga a luz verde!`:'Siga a luz verde! O tempo tá correndo!',3.2);som('tique')
    if(feitas.length<ENTREGAS)procura(G.p);else busca=null
  }
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longe=hypot(q.x-F.ele.x,q.z-F.ele.z);procurando()
    if(fase==='longe'){
      seta.position.set(pilha.position.x,pilha.position.y+1.15+.14*sin(tempo*5),pilha.position.z);seta.rotation.y=tempo*2.4;seta.scale.setScalar(min(1.8,max(.9,longe/22)))
      if((dito-=dt)<0&&longe<55){dito=5;balao.diz(ele,disse?'As pizzas vão esfriar!':'Furou o pneu! Me ajuda com as pizzas?',fala(gente,ele),{tempo:3.6,icon:'pizza',longe:70});disse=!disse}
      if(!acha)return
      for(const h of garupa.herois()){
        const m=h.motor;if(garupa.de(h)||hypot(m.position.x-ele.p.x,m.position.z-ele.p.z)>3.1&&hypot(m.position.x-pilha.position.x,m.position.z-pilha.position.z)>2.6||abs(m.position.y-ele.p.y)>2.4)continue
        com=h;garupa.pega(h,{coisa:pilha,tipo:'mao'});fase='leva';t=0;total=0;farol.visible=seta.visible=false;som('oba');K.anel(m.position.clone(),[1.8,1.4,.5]);gente.faz(ele,'festa');balao.diz(ele,'Valeu! São três entregas!',fala(gente,ele),{tempo:3.4,icon:'pizza'});sai();break
      }
    }else if(fase==='leva'){
      const m=com.motor,p=alvo.g.p,d=hypot(m.position.x-p.x,m.position.z-p.z);total+=dt;resta-=dt
      if(!garupa.de(com)){garupa.pega(com,{coisa:pilha,tipo:'mao'});return}
      const s=ceil(resta);if(s<ultimo&&s<=10&&s>0){som('tique',s<=3?1.5:1)}ultimo=s
      if(resta<=0&&!frio){frio=true;som('desce');K.diz('Esfriou um pouquinho! Entrega assim mesmo!',3)}
      alvo.g.rumo=atan2(m.position.x-p.x,m.position.z-p.z);if((dito-=dt)<0&&d<75){dito=4.4;balao.diz(alvo.g,alvo.quem.chama,fala(gente,alvo.g),{tempo:2.8,icon:'pizza',longe:80})}
      if(d<3.8&&(alvo.G.cima?abs(m.position.y-p.y)<3.4:noChao(m,p.y))){
        // One box goes from the pile to their hands.
        const caixa=caixas[ENTREGAS-1-i];caixa.visible=false;const dada=alvo.dada=coisas.poe(caixa.clone(true)),w=atan2(m.position.x-p.x,m.position.z-p.z);dada.visible=true;dada.position.set(p.x+sin(w)*.42,p.y+gente.quadril(alvo.g)+.12,p.z+Math.cos(w)*.42);dada.rotation.set(0,w,0)
        i++;if(!frio)quentes++;gente.faz(alvo.g,'festa');brilha(p.clone());som('oba');conta(1);balao.diz(alvo.g,frio?alvo.quem.fria:alvo.quem.quente,fala(gente,alvo.g),{tempo:4,icon:'coracao',longe:80});luz.visible=roda.visible=false
        if(i>=ENTREGAS||!acha&&!busca)return acaba()
        fase='entre';t=0
      }
    }else if(fase==='entre'){total+=dt;if(t>1.1&&acha){fase='leva';sai()}else if(!acha&&!busca)acaba()}
    else{if(!o.contou&&t>3.4){o.contou=true;const s=Math.round(total);K.diz(o.novo?`Tempo: ${relogio(s)}. É o seu recorde!`:`Tempo: ${relogio(s)}. Seu recorde é ${relogio(o.melhor)}.`,4.4);if(o.novo)som('cheer')}if(t>11)o.pronto=true}
  }
  function acaba(){
    fase='festa';t=0;garupa.solta(com);pilha.visible=false;o.at.set(alvo.g.p.x,L.RUA,alvo.g.p.z);const s=Math.round(total),antes=i>=ENTREGAS?recorde('pizza'):0;if(i>=ENTREGAS){o.novo=!antes||s<antes;o.melhor=o.novo?s:antes;if(o.novo)recorde('pizza',s)}else o.contou=true
    K.venceu(o,quentes===i?'Todas entregues quentinhas!':`Todas entregues! ${quentes} de ${i} quentinhas!`)
  }
  function larga(){o.fim=true;for(const f of vagas)f();if(com&&garupa.de(com)?.coisa===pilha)garupa.solta(com);for(const m of [moto,pilha,seta,farol,luz,roda,...feitas.map(a=>a.dada)])coisas.tira(m);for(const g of [ele,...feitas.map(a=>a.g)]){balao.cala(g);g.some=true}}
  return expoe(o,{passo,larga,n:F.n,u:F.u,roda:{x:F.ele.x,z:F.ele.z,s:1},get fase(){return fase},get alvo(){return alvo},get quentes(){return quentes},get resta(){return resta},
    get at(){return fase==='longe'?V(F.ele.x,L.RUA,F.ele.z):V(alvo.g.p.x,L.RUA,alvo.g.p.z)},
    alvos(){return fase==='festa'?[]:fase==='longe'?[{x:F.ele.x,y:F.ele.y,z:F.ele.z,icon:'pizza',cor:'#ffb31c'}]:fase==='entre'?[]:[{x:alvo.g.p.x,y:alvo.g.p.y,z:alvo.g.p.z,icon:'pizza',cor:'#7fe08a'}]},
    get faixa(){return fase==='festa'?null:fase==='longe'?{icon:'pizza',texto:'Ajude o entregador de pizza'}:{icon:'pizza',texto:frio?'Entregue a pizza':`Entrega ${min(i+1,ENTREGAS)} de ${ENTREGAS}`,relogio:fase==='entre'?null:frio?relogio(-resta):relogio(ceil(resta)),pressa:!frio&&resta<=10,frio,de:ENTREGAS,sim:i}}
  })
}
