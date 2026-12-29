// Fetch and carry: a cat that went up on a roof and will not come down, a
// kite or a balloon that got away, and a child who has lost their mother in
// the crowd. Somebody waits on the pavement; what they want is somewhere up
// there, or they themselves are taken to where they belong.
import * as T from 'three'
import {expoe} from './lista.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,cos,abs,PI}=Math,um=l=>l[Math.floor(random()*l.length)]
const DONOS=[
  {nome:'Aninha',menina:true,bicho:'Paçoca',tipo:'gato',pele:'pacoca',cores:{pele:0xc07c4c,cabelo:0x17110f,cima:0xe86fa0,seg:0xf4f1e8,baixo:0x4a6a96,leva:0xe86fa0}},
  {nome:'Lara',menina:true,bicho:'Mochi',tipo:'gato',pele:'mochi',cores:{pele:0xf2ba8e,cabelo:0x6d4527,cima:0x7a3f9a,seg:0xf2c21f,baixo:0x22252c,leva:0x7a3f9a}},
  {nome:'Davi',bicho:'Pipoca',tipo:'cachorro',pele:'pipoca',cores:{pele:0x64361f,cabelo:0x17110f,cima:0x2f8f55,seg:0xf4f1e8,baixo:0x2f4a74,leva:0xf2c21f}}
]
const BIEL={nome:'Biel',cores:{pele:0xdc9c6c,cabelo:0x17110f,cima:0xf2c21f,seg:0x2f8f55,baixo:0x1f6fc4,leva:0xd8322a}}
// A child on the pavement below, and the edge of the roof above them.
export function cabeAlto(L,F){
  if(F.fundo<2.6)return null
  for(const u of [F.u0,F.u0+4,F.u0-4,0]){
    if(abs(u)>F.w/2-1.2)continue
    const [x,z]=L.frente(F,u,min(F.fundo-1.1,2.6)),y=L.firme(x,z);if(y==null)continue
    const cima=L.beira(F,u);if(cima)return {...F,dono:V(x,y,z),cima}
  }
  return null
}
// Here a child, and somewhere down the road a mother: another front, found
// from this one.
export function cabePar(L,F){
  const lugar=G=>{for(const livre of [L.aberto,L.firme])for(const u of [G.u0,G.u0+3,G.u0-3]){const [x,z]=L.frente(G,u,min(G.fundo-1.2,2.4)),y=livre(x,z);if(y!=null)return V(x,y,z)}return null}
  const eu=lugar(F);if(!eu)return null
  const q=L.procura({de:75,ate:165,alto:[3,200],largura:5,centro:V(F.x,0,F.z),tentativas:50,serve:G=>{const p=lugar(G);return p&&{...G,p}}})
  let G=null;for(let i=0;i<10&&!G&&!q.fim;i++)G=q.passo(6);return G&&{...F,eu,mae:G}
}

export const fala=(gente,g)=>()=>V(g.p.x,g.p.y+gente.alto(g)+.12,g.p.z)
// Come down to them; the awning over their heads will do too.
export const noChao=(m,y)=>m.position.y<y+(m.voo?.on?2.4:4.6)&&(m.action.mode==='ground'||m.action.mode==='land'||m.voo?.on)

// --- Something of theirs, up there ------------------------------------------------------
export function busca(K,F,{oque='gato'}={}){
  const {ctx,game,gente,coisas,balao,garupa,L,som,brilha,conta}=K,o={tipo:oque,at:V(F.x,L.RUA,F.z),fim:false}
  const dono=oque==='gato'?um(DONOS):BIEL,voa=oque==='pipa'&&random()<.5,yaw=atan2(F.n.x,F.n.z)
  const coisa=coisas.poe(oque==='gato'?coisas.bicho(dono.tipo,dono.pele):voa?coisas.balao(um([0xe8332a,0xf2c21f,0x2f7fd8,0x9a4fd0])):coisas.pipa())
  const nome=oque==='gato'?dono.bicho:voa?'balão':'pipa'
  // Where it is: on the edge of the roof, or a balloon adrift over the street.
  const casa=voa?V(F.dono.x+F.n.x*3.2,L.RUA+min(17,max(9,F.topo-L.RUA-1)),F.dono.z+F.n.z*3.2):F.cima.clone();if(oque==='pipa'&&!voa)casa.y+=.95
  coisa.position.copy(casa);coisa.rotation.y=yaw;const base=oque==='gato'?1.35:voa?1.25:1.15;coisa.scale.setScalar(base)
  const g=gente.novo({corpo:dono.menina?'menina':'menino',nome:dono.nome,cores:dono.cores,p:F.dono,yaw:yaw+PI,mov:'aponta',olha:false})
  const seta=coisas.poe(coisas.seta(0xffd23c)),farol=coisas.poe(coisas.farol([1.5,1.0,.28],.9)),volta=coisas.poe(coisas.farol([.35,1.35,.55],1.1));volta.visible=false;volta.position.copy(F.dono)
  let fase='longe',t=0,dito=1,mia=1.5,com=null
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longe=hypot(q.x-F.dono.x,q.z-F.dono.z);coisa.userData.passo?.(tempo,fase==='festa'?1:0)
    if(fase!=='leva'&&fase!=='festa'){
      coisa.position.copy(casa);if(voa){coisa.position.x+=1.6*sin(tempo*.42);coisa.position.z+=1.6*cos(tempo*.37);coisa.position.y+=.55*sin(tempo*.9)}else if(oque==='pipa')coisa.position.y+=.10*sin(tempo*1.7)
      seta.position.set(coisa.position.x,coisa.position.y+(oque==='gato'?.95:voa?1.75:1.35)+.14*sin(tempo*5),coisa.position.z);seta.rotation.y=tempo*2.4;seta.scale.setScalar(min(2.2,max(.9,q.distanceTo(coisa.position)/20)));farol.position.set(coisa.position.x,casa.y-.3,coisa.position.z)
      if(oque==='gato'&&(mia-=dt)<0){mia=2.6+2.4*random();const d=q.distanceTo(coisa.position);if(d<70){som(dono.tipo==='gato'?'miado':'latido');balao.diz(coisa,dono.tipo==='gato'?'Miau!':'Au au!',()=>coisa.position.clone().setY(coisa.position.y+.85),{tempo:1.3,longe:70})}}
      if((dito-=dt)<0&&longe<44){dito=5.5;balao.diz(g,oque==='gato'?`O ${nome} não sabe descer!`:voa?'Meu balão fugiu!':'Minha pipa ficou presa!',fala(gente,g),{tempo:3.6,icon:oque==='gato'?'gato':voa?'balao':'pipa'})}
      if(fase==='longe'&&longe<42){fase='sobe';K.diz(oque==='gato'?`Busque o ${nome} lá em cima!`:voa?'Alcance o balão no ar!':'Pegue a pipa lá em cima!',3.6)}
      for(const h of garupa.herois()){
        const m=h.motor;if(garupa.de(h))continue
        if(hypot(m.position.x-coisa.position.x,m.position.z-coisa.position.z)<(voa?4.2:3.3)&&abs(m.position.y+.9-coisa.position.y-(voa?.5:0))<(voa?3.8:3.2)){
          com=h;garupa.pega(h,{coisa,tipo:oque==='gato'?'bicho':'alto'});fase='leva';farol.visible=seta.visible=false;volta.visible=true;som('oba');if(oque==='gato')som(dono.tipo==='gato'?'miado':'latido');K.anel(m.position.clone(),[1.8,1.4,.5]);K.diz(oque==='gato'?`Leve o ${nome} pra ${dono.tipo==='gato'||dono.nome!=='Davi'?'a dona':'o dono'}!`:`Agora devolva pro ${dono.nome}!`,3.2);gente.faz(g,'acena');g.humor=1;g.olha=true;break
        }
      }
    }else if(fase==='leva'){
      const m=com.motor;g.rumo=atan2(m.position.x-g.p.x,m.position.z-g.p.z)
      if(!garupa.de(com)){fase='sobe';g.humor=null;farol.visible=seta.visible=true;volta.visible=false;return}
      if(hypot(m.position.x-g.p.x,m.position.z-g.p.z)<3.8&&noChao(m,g.p.y)){
        garupa.solta(com);fase='festa';t=0;volta.visible=false;const a=g.yaw,l=oque==='gato'?.75:.42;coisa.position.set(g.p.x+sin(a)*l+cos(a)*(oque==='gato'?0:.25),g.p.y+(oque==='gato'?0:1.25),g.p.z+cos(a)*l-sin(a)*(oque==='gato'?0:.25));coisa.rotation.set(0,oque==='gato'?a+PI:a,0);coisa.scale.setScalar(base*(oque==='gato'?1:.8));gente.faz(g,'festa')
        brilha(g.p.clone());conta(1);som(oque==='gato'?dono.tipo==='gato'?'miado':'latido':'oba');balao.diz(g,oque==='gato'?`${nome}! Obrigada!`.replace('Obrigada',dono.nome==='Davi'?'Obrigado':'Obrigada'):'Valeu, herói!',fala(gente,g),{tempo:4,icon:'coracao'});K.venceu(o,oque==='gato'?`O ${nome} voltou pra casa!`:voa?'O balão voltou!':'A pipa voltou!')
      }
    }else{if(oque!=='gato')coisa.position.y=g.p.y+1.25+(voa?.25:0)+.06*sin(tempo*2);if(t>8)o.pronto=true}
  }
  function larga(){o.fim=true;if(com&&garupa.de(com)?.coisa===coisa)garupa.solta(com);for(const m of [coisa,seta,farol,volta])coisas.tira(m);balao.cala(g);balao.cala(coisa);g.some=true}
  void ctx
  return expoe(o,{passo,larga,n:F.n,u:F.u,roda:{x:F.dono.x,z:F.dono.z,s:1},coisa,get fase(){return fase},
    alvos(){return fase==='festa'?[]:fase==='leva'?[{x:g.p.x,y:g.p.y,z:g.p.z,icon:'coracao',cor:'#7fe08a'}]:[{x:coisa.position.x,y:coisa.position.y,z:coisa.position.z,icon:oque==='gato'?'gato':voa?'balao':'pipa',cor:oque==='gato'?'#ffa34d':'#7fd0ff'}]},
    get faixa(){return fase==='festa'?null:fase==='leva'?{icon:'coracao',texto:`Leve pro lugar da luz verde`}:{icon:oque==='gato'?'gato':voa?'balao':'pipa',texto:oque==='gato'?`Cadê o ${nome}?`:voa?'Pegue o balão':'Pegue a pipa'}}
  })
}

// --- A child who has lost their mother ------------------------------------------------------
export function crianca(K,F){
  const {game,gente,coisas,balao,garupa,L,som,brilha,conta}=K,o={tipo:'crianca',at:V(F.x,L.RUA,F.z),fim:false},menina=random()<.5,nome=menina?'Sofia':'Pedrinho',mae=random()<.72,quem=mae?'mãe':'avó'
  const g=gente.novo({corpo:menina?'menina':'menino',nome,p:F.eu,yaw:atan2(F.n.x,F.n.z),mov:'chora',olha:false,cores:menina?{pele:0xc07c4c,cabelo:0x2a1c15,cima:0xe86fa0,seg:0xf4f1e8,baixo:0x7a3f9a,leva:0xf2c21f}:{pele:0xf2ba8e,cabelo:0x6d4527,cima:0x2f8f55,seg:0xf4f1e8,baixo:0x2f4a74,leva:0x1f6fc4}})
  const M=F.mae,ela=gente.novo({corpo:mae?'moca':'senhora',nome:quem,p:M.p,yaw:atan2(M.n.x,M.n.z),mov:'acena',cores:mae?{pele:0xdc9c6c,cabelo:0x3b2519,cima:0xf2c21f,seg:0xf4f1e8,baixo:0x2f4a74}:{pele:0xc07c4c,cabelo:0xdcdad8,cima:0xf2c21f,seg:0xf4f1e8,baixo:0x3a3f35}})
  const seta=coisas.poe(coisas.seta(0xffd23c)),farol=coisas.poe(coisas.farol([1.5,1.0,.28],1)),luz=coisas.poe(coisas.farol([.35,1.35,.55],1.4)),roda=coisas.poe(coisas.roda(2.6,[.22,1.,.40],1));farol.position.copy(F.eu);luz.position.copy(M.p);roda.position.set(M.p.x,M.p.y+.07,M.p.z);roda.rotation.y=atan2(M.n.x,M.n.z);luz.visible=roda.visible=false
  let fase='longe',t=0,dito=.5,chora=0,com=null,alto=0
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longe=hypot(q.x-g.p.x,q.z-g.p.z)
    if(fase==='longe'){
      seta.position.set(g.p.x,g.p.y+gente.alto(g)+.45+.14*sin(tempo*5),g.p.z);seta.rotation.y=tempo*2.4;seta.scale.setScalar(min(1.8,max(.9,longe/22)))
      if((chora-=dt)<0&&longe<46){chora=3.4;som('choro',0,max(.12,1-longe/46))}
      if((dito-=dt)<0&&longe<50){dito=5;balao.diz(g,`Buááá! Cadê minha ${quem}?`,fala(gente,g),{tempo:3.4,icon:'crianca'})}
      for(const h of garupa.herois()){const m=h.motor;if(garupa.de(h)||hypot(m.position.x-g.p.x,m.position.z-g.p.z)>3||abs(m.position.y-g.p.y)>2.4)continue
        com=h;garupa.pega(h,{pessoa:g});fase='leva';t=0;farol.visible=seta.visible=false;luz.visible=roda.visible=true;som('oba');K.anel(m.position.clone(),[.6,1.6,.7]);K.diz(`Leve ${menina?'a Sofia':'o Pedrinho'} até a ${quem}! Siga a luz verde!`,4);balao.diz(g,'Oba, cavalinho!',fala(gente,g),{tempo:2.6,icon:'coracao'});break}
    }else if(fase==='leva'){
      const m=com.motor,d=hypot(m.position.x-ela.p.x,m.position.z-ela.p.z);if(!garupa.de(com)){fase='longe';farol.visible=seta.visible=true;farol.position.copy(g.p);luz.visible=roda.visible=false;gente.faz(g,'chora');return}
      ela.rumo=atan2(m.position.x-ela.p.x,m.position.z-ela.p.z)
      if((alto-=dt)<0&&m.position.y>g.p.y-99&&m.position.y>-10&&m.velocity.length()>9){alto=6+4*random();som('oba');balao.diz(g,um(['Uhuuu!','Mais alto!','Eu tô voando!','De novo!']),fala(gente,g),{tempo:1.8})}
      if(d<60&&(dito-=dt)<0){dito=4.5;balao.diz(ela,`${nome}! Aqui!`,fala(gente,ela),{tempo:2.6,icon:'socorro',longe:70})}
      if(d<3.8&&noChao(m,ela.p.y)){
        garupa.solta(com);fase='festa';t=0;luz.visible=false;const a=atan2(m.position.x-ela.p.x,m.position.z-ela.p.z);g.p.set(ela.p.x+sin(a)*.62,ela.p.y,ela.p.z+cos(a)*.62);g.yaw=a+PI;g.olha=false;ela.yaw=a;ela.rumo=null;ela.olha=false;gente.faz(g,'abraca');gente.faz(ela,'abraca')
        brilha(ela.p.clone());conta(1);som('oba');balao.diz(ela,'Obrigada! Que susto!',fala(gente,ela),{tempo:4,icon:'coracao'});K.venceu(o,`${nome} achou a ${quem}!`)
      }
    }else{roda.material.uniforms.k.value=max(0,1-t*.6);if(t>4&&ela.mov==='abraca'){gente.faz(g,'festa');gente.faz(ela,'festa');g.olha=ela.olha=true;g.rumo=atan2(q.x-g.p.x,q.z-g.p.z);ela.rumo=atan2(q.x-ela.p.x,q.z-ela.p.z)}if(t>9)o.pronto=true}
  }
  function larga(){o.fim=true;if(com&&garupa.de(com)?.pessoa===g)garupa.solta(com);for(const m of [seta,farol,luz,roda])coisas.tira(m);balao.cala(g);balao.cala(ela);g.some=ela.some=true}
  return expoe(o,{passo,larga,n:F.n,u:F.u,roda:{x:F.eu.x,z:F.eu.z,s:1},mae:M,get fase(){return fase},
    get at(){return fase==='longe'?V(g.p.x,L.RUA,g.p.z):V(ela.p.x,L.RUA,ela.p.z)},
    alvos(){return fase==='festa'?[]:fase==='leva'?[{x:ela.p.x,z:ela.p.z,icon:'coracao',cor:'#7fe08a'}]:[{x:g.p.x,z:g.p.z,icon:'crianca',cor:'#ffcf4a'}]},
    get faixa(){return fase==='festa'?null:fase==='leva'?{icon:'coracao',texto:`Leve até a ${quem}`}:{icon:'crianca',texto:'Tem uma criança perdida'}}
  })
}
