// Aboard the Capivara (capivara.js), the family's great ship: walked about in
// while it flies, one at the wheel and the rest at the guns. What is within is
// a scene of its own, on a spot of its own, that stays still; what is without
// turns round it. So one is drawn first and the other over it, each by its own
// light, and the feet never know that the floor is going somewhere.
//
// Whatever seat nobody sits in is seen to: a gun shoots by itself, not as
// well, and with nobody at the wheel it goes round the fight.
//
// For the rest it is a ship like the small one, only much bigger: it is flown
// from its wheel, set down on any world, left by its door and come back to
// (`estacionada`: it stands somewhere, with nobody in it).
import * as T from 'three'
import {vilas} from './vila.js'
import {MONTA} from './conteudo.js'
import {AQUI,LUGARES,PONTOS,CANHOES} from './capivara.js'
import {forma,tora,caixa,argola,bola,em,junta} from './feitio.js'
import {guardado,guarda} from './guardado.js'
import {colegas} from './colegas.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,exp,random,PI,floor,asin}=Math,clamp=(x,a,b)=>max(a,min(b,x)),volta=a=>atan2(sin(a),cos(a)),Y=V(0,1,0),X=V(1,0,0)
// Where it is tied up, on the sheet of the port, and where one steps out of it there.
export const DOCA={em:V(0,5,-146),yaw:-PI/2,fora:[0,-122],perto:1100}
// From the middle of the floor within to the middle of the hull without.
const DESLOCA=V(0,-1.2,-4),CASA=V(...AQUI),LADOS=['esquerda','cima','direita']
export const PINTURA=[0xb87a45,0xfff3dc,0xffb52e]
const LAR={id:'capivara',nome:'Capivara',pedra:0xb9c2d4,lugares:[{id:'capivara',tipo:'capivara',nome:'Capivara',x:0,z:0,r:30,de:['base','arvores']}]}

export function bordo({tinta,u,leve,low,nave,painel,som,sente=()=>{},ui,estac,sombra,eu}){
  const cenaB=new T.Scene(),cenaT=new T.Scene(),camB=new T.PerspectiveCamera(60,1,.08,120),camT=new T.PerspectiveCamera(60,1,.05,60),a=V(),b=V(),c=V(),d=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),e1=new T.Euler(0,0,0,'YXZ'),vista={pos:V(),q:new T.Quaternion(),fov:60}
  let on=false,estacionada=false,assento=null,fora=false,casa=null,casco=null,salvo=null,sobra=0,acendeu=0,olharX=0,olharY=0,solto=0,t=0,dePe=[],aviso=0,rede=null,falta=0,tremeu=V(),sentou=0,praCasa=false
  const miras={esquerda:{yaw:0,pitch:0,t:0,n:0},cima:{yaw:0,pitch:.1,t:0,n:0},direita:{yaw:0,pitch:0,t:0,n:0}}
  // The barrels before a gunner's eyes.
  const torreta=new T.Group();{const m=new T.Mesh(junta([...[-1,1].flatMap(s=>[[forma(new T.CylinderGeometry(.075,.10,2.6,12).rotateX(PI/2),0x8791a6,60),em(s*.70,-.62,-2.2)],[forma(new T.CylinderGeometry(.13,.13,.34,12).rotateX(PI/2),0x232b40,60),em(s*.70,-.62,-3.4)],[forma(new T.CylinderGeometry(.13,.15,.62,14).rotateX(PI/2),0xff9a3a,30),em(s*.70,-.62,-1.25)],[argola(.17,.02,0x6ff0ff,255,20),em(s*.70,-.62,-1.65)]]),[caixa(1.7,.22,.5,0x33405e,30),em(0,-.98,-1.15)],[caixa(.42,.05,.26,0x6ff0ff,255),em(0,-.76,-1.15,0,1,.5)]]),tinta.comum({nome:'Torreta'}));m.frustumCulled=false;torreta.add(m);cenaT.add(torreta)}

  // --- The hull, when nobody is flying it: tied up at the port -------------------------------------------
  function atraca(){
    if(on||estacionada)return;casco??=eu.frota?.faz('capivara',PINTURA);const E=estac.acha('porto');if(!casco||!E?.g||casco.g.parent===E.g)return
    casco.g.position.copy(DOCA.em);casco.g.rotation.set(0,DOCA.yaw,0);casco.fogo.visible=false;casco.casco.layers.enable(0);casco.g.visible=true;E.g.add(casco.g)
  }
  const naDoca=()=>!!casco&&casco.g.parent===estac.acha('porto')?.g
  // --- In, and out ---------------------------------------------------------------------------------------------
  function mudaCena(dentro){const pe=eu.pe;if(!dePe.length)dePe=eu.doSessao();for(const o of dePe)(dentro?cenaB:eu.cena).add(o);pe.ctx.scene=dentro?cenaB:eu.cena}
  function prepara(){
    if(casa)return;casa=vilas({cena:cenaB,tinta,u,terra:{altura:()=>0},S:eu.pe.S,low,leve,monta:MONTA,som});casa.poe(LAR,{acha:(v,out)=>out.set(AQUI[0],0,AQUI[2]),R:1e9},()=>Y)
  }
  async function pronta(){prepara();for(let i=0;i<300&&!casa.lista[0].feito;i++){casa.passo(0,CASA,null);await new Promise(r=>setTimeout(r,20))}}
  // `voando`: it is under way already, and stays so (tripulacao.js).
  async function entra({voando=false}={}){
    if(on)return;atraca();await pronta();const pe=eu.pe
    // Come back to where it was left standing: it is theirs already, and stays where it is.
    if(estacionada){estacionada=false;voando=true;on=true}
    else{salvo=voando?null:eu.guardaPequena();on=true;casco.g.removeFromParent();eu.cena.add(casco.g);eu.trocaCasco(casco)}
    painel.el.dataset.bordo='';assento=null;fora=false;mudaCena(true)
    if(!voando){nave.p.copy(DOCA.em);nave.q.setFromEuler(e1.set(0,DOCA.yaw,0));nave.v.set(0,0,0);nave.rapido=0;nave.vira=nave.sobe=nave.rola=0;eu.fase='chao'}
    pe.limpa();pe.jogo.motor.pesa(.9);pe.jogo.motor.g=21;pe.ctx.nivel.agua=-1e6;pe.ctx.gesto=null;eu.veste.noMar=false;eu.veste.ligado=true;eu.veste.armado=false;
    // (Side by side, those who come together, with the whole of it before them.)
    const vez=rede?.on?max(0,[...rede.sala.gente.keys()].indexOf(rede.sala.eu)):0;poePe(1.5-1.3*vez,11+.9*(vez%2),0);if(!(guardado.bordo)){guardado.bordo=1;guarda()}
    painel.letreiro('Capivara',rede?.on&&!rede.dono?'Bem-vindo a bordo!':'A nave grande da família',3)
  }
  // On their feet, at a spot within, looking some way.
  function poePe(x,z,yaw,y=0){const g=eu.pe.jogo;g.reset({position:[AQUI[0]+x,y+.05,AQUI[2]+z],heading:yaw+PI,view:{yaw,pitch:.16,zoom:5}});g.actor.root.visible=true;sobra=0;painel.modo('pe');painel.jato(1)}
  // Off it: whatever was of the game goes back to where it was. Where they are now is for whoever asks.
  function desliga(){
    if(estacionada&&!on){estacionada=false;casco.g.removeFromParent();eu.devolvePequena(salvo);salvo=null;atraca();return}
    if(!on)return;on=false;assento=null;delete painel.el.dataset.bordo;rede?.larga();turma_?.limpa();mudaCena(false);casa?.limpa();casa=null;eu.pe.jogo.actor.root.visible=false;casco.g.removeFromParent();eu.devolvePequena(salvo);salvo=null;painel.modo('nave');atraca()
  }
  // By the door on whatever world it stands on: it waits there like any ship, and is entered again by its side.
  function saiAqui(){
    if(rede?.on&&rede.gente>1){painel.diz('Com a tripulação a bordo, a saída é no porto!',2.8);som('alerta');return}
    if(!eu.pairando)return desceDela(()=>eu.desce())
    const funda=eu.funda,vai=id=>()=>{eu.parado=false;desceDela(()=>eu.naAgua(id))};eu.parado=true
    painel.menu('Descer na água','A Capivara espera aqui em cima.',[{texto:'Pular na água',sub:'Tchibum!',icone:'mergulho',vai:vai(null)},{texto:'De lancha',sub:'O Lambari já tá na água',icone:'mergulho',vai:vai('lambari')},...(funda?[{texto:'De submarino',sub:'O Boto, com torpedo',icone:'mergulho',vai:vai('boto')},{texto:'De robô submarino',sub:'O Pirarucu, que vira robô mergulhador',icone:'robo',vai:vai('pirarucu')}]:[]),{texto:'Ficar a bordo',claro:true,icone:'voltar'}],()=>{eu.parado=false})
  }
  function desceDela(vai){
    eu.escuro(()=>{
      on=false;estacionada=true;assento=null;delete painel.el.dataset.bordo;rede?.larga();turma_?.limpa();mudaCena(false);casa?.limpa();casa=null;eu.pe.jogo.actor.root.visible=false;casco.fogo.visible=false
      eu.pesaAqui();som('sai');vai()
    })
  }
  // By the door, on to the gangway of the port.
  function sai(){
    eu.escuro(async()=>{const tinha=!!salvo&&!rede?.visita;desliga();if(!tinha)await eu.aoPorto();som('sai');eu.desce({x:DOCA.fora[0],z:DOCA.fora[1],yaw:0,y:0})})
  }

  // --- Who sits where --------------------------------------------------------------------------------------------
  const ocupado=id=>rede?.on?rede.quem(id):null
  function senta(id){
    if(assento===id)return;if(ocupado(id)){painel.diz(ocupado(id)+' já tá aí!',1.8);som('alerta');return}
    if(id==='piloto')praCasa=false;assento=id;sentou=t;rede?.senta?.(id);eu.pe.limpa();eu.pe.jogo.actor.root.visible=false;olharX=olharY=0;som('entra');painel.modo(id==='piloto'?'nave':'canhao')
    if(id==='piloto'){if(eu.fase==='chao'&&!guardado.pilotou){guardado.pilotou=1;guarda();painel.diz('Solte as amarras e segure o Turbo!',3)}}else{miras[id].yaw=0;miras[id].pitch=id==='cima'?.12:0;painel.letreiro(LUGARES[id].curto,'Mire e segure Atirar',2)}
  }
  function levanta(calado=false){
    if(!assento)return;const L=LUGARES[assento],[x,y,z]=L.em,yaw=assento==='esquerda'?-PI/2:assento==='direita'?PI/2:0;assento=null;fora=false;rede?.senta?.(null);poePe(x+(assento==='piloto'?0:0),z+(L===LUGARES.piloto?1.5:L===LUGARES.cima?-1.3:0),yaw,y);if(!calado)som('sai')
  }
  // What there is to talk about at the table.
  function mesa(){
    const g=eu.gue,l=eu.missoes();if(g.atual){eu.parado=true;painel.menu(g.atual.m.nome,'A gente já tá numa missão.',[...(rede?.visita?[]:[{texto:'Largar a missão',icone:'fechar',vai:()=>g.larga()}]),{texto:'Continuar',claro:true,icone:'voltar'}],()=>{eu.parado=false});return}
    eu.parado=true;const f=guardado.feitas.capivara??{};painel.menu('Mesa de missões',rede?.on&&!rede.dono?'Quem escolhe é o capitão, mas dá pra pedir!':'O que a gente faz agora?',[...l.map(m=>({texto:m.nome,sub:m.conta+(f[m.id]?' (já fez, pode repetir)':m.recorde&&guardado.cerco?' Recorde: onda '+guardado.cerco:''),icone:m.icone,vai(){if(rede?.on&&!rede.dono)rede.pede(m.id);else comeca(m)}})),...(eu.fase==='voo'?[{texto:'Voltar pro porto',sub:'O piloto automático leva a gente',icone:'casa',vai:()=>rede?.visita?rede.avisa('casa'):casa_()}]:[]),{texto:'Agora não',claro:true,icone:'voltar'}],()=>{eu.parado=false})
  }
  function comeca(m){eu.gue.comeca(m,{nome:'Imediato Bolota',mundo:'capivara'});som('missao')}
  // Home by itself, with nobody at the wheel.
  function casa_(){if(eu.fase!=='voo')return;praCasa=true;if(assento==='piloto')levanta(true);painel.diz('Piloto automático: rumo ao porto!',2.6);som('bip')}
  function buzina(){som('apitao');sente(true);eu.abala(.25);rede?.on&&rede.avisa?.('buzina')}
  function come(){som('nhac');guardado.paes=(guardado.paes??0)+1;guarda();painel.diz(['Nhac! Quentinho.','Mais um? Mais um.','Pão de queijo número '+guardado.paes+'!','O Chef Rosado piscou pra você.'][guardado.paes%4],1.8)}
  function radio(chegando=false){
    const l=eu.radio?.()??[];eu.parado=true;painel.menu(chegando?'A bordo!':'Rádio',rede?.on?'A bordo: '+rede.lista().join(', '):'Cabem quatro na tripulação: um pilota e os outros vão nos canhões.',[...l,...(chegando?[]:[{texto:'Buzinar',sub:'A buzina da Capivara',icone:'som',vai:buzina}]),{texto:chegando?'Só eu, por enquanto':'Fechar',claro:true,icone:chegando?'ir':'voltar'}],()=>{eu.parado=false})
  }

  // --- On their feet, within ----------------------------------------------------------------------------------------
  function andaPe(dt){
    const pe=eu.pe,g=pe.jogo,b60=1/60;sobra=min(sobra+dt,.12);let n=floor(sobra/b60+1e-6);sobra-=n*b60;const q=n;pe.ctx.gesto=null
    for(;n>0;n--){const i=ui.read?.()??{x:0,y:0},l=ui.look?.(b60)??{dx:0,dy:0};l.span=n;if(!eu.parado)g.step({...i,grip:false},l)}
    // (When the ship is hit, so are their knees.)
    if(q){for(const f of pe.tiques)f?.(g.t,q*b60,pe.camera,g.motor.position);g.render(q*b60,!!ui.hide);eu.veste.passo(q*b60,g.actor,0)}
    const p=g.motor.position,x=p.x-AQUI[0],z=p.z-AQUI[2];if(p.y<-2||p.y>9||abs(x)>12||z<-30||z>26)poePe(0,-3,0)
    painel.modo('pe');void painel.troca;void painel.chama
    if(document.querySelector('.fala')||painel.aberto)return painel.podem([])
    const l=[],pertoDe=o=>hypot(x-o.em[0],z-o.em[2])<o.r;for(const [id,L] of Object.entries(LUGARES))if(!l.length&&pertoDe(L)){const o=ocupado(id);l.push(o?{texto:o+' tá no '+L.curto.toLowerCase(),icone:L.icone,vai(){som('alerta')}}:{texto:L.nome,icone:L.icone,vai:()=>senta(id)})}
    if(!l.length&&pertoDe(PONTOS.mesa))l.push({texto:'Ver as missões',icone:'mapa',vai:mesa});if(!l.length&&pertoDe(PONTOS.radio))l.push({texto:'Usar o rádio',icone:'radio',vai:()=>radio()});if(!l.length&&pertoDe(PONTOS.buzina))l.push({texto:'Buzinar',icone:'som',vai:buzina})
    if(!l.length&&pertoDe(PONTOS.porta))l.push(eu.fase==='chao'&&eu.dono?.id==='porto'?{texto:'Sair da Capivara',icone:'crianca',vai:sai}:{texto:'Porta trancada: tá voando!',icone:'cadeado',vai(){som('alerta')}})
    const v=casa.lista[0];if(!l.length&&v?.tele&&hypot(p.x-v.tele.x,p.z-v.tele.z)<2.2)l.push({texto:'Teleporte',icone:'portal',vai:eu.teleporta});if(!l.length)for(const o of v?.gente??[])if(hypot(p.x-o.x,p.z-o.z)<2.2){l.push({texto:'Falar com '+o.nome,icone:'radio',vai:()=>{som('radio');eu.fala(o.nome,o.falas)}});break}
    if(!l.length&&pertoDe(PONTOS.comida))l.push({texto:'Comer pão de queijo',icone:'pizza',vai:come});painel.podem(l)
  }

  // --- The rest of the crew ------------------------------------------------------------------------------------------------
  // At the wheel they are seen sitting; up at a gun they are not seen at all.
  const BANCO={x:0,y:.88,z:-21.80,yaw:PI};let turma_=null
  function companhia(dt){
    if(!rede?.on){turma_?.limpa();return}
    turma_??=colegas({cena:cenaB,tinta,u,uh:eu.pe.uh,renderer:eu.pe.ctx.renderer,leve,outro:eu.outro,base:AQUI});const ids=[...rede.sala.gente.keys()].sort(),l=[]
    for(const id of ids)if(id!==rede.sala.eu){const f=rede.turma.get(id),piloto=rede.assentoDe(id)==='piloto';l.push({id,sobre:rede.sala.gente.get(id).sobre,vez:ids.indexOf(id),p:f?.p??[0,0,0,0,0],banco:piloto?BANCO:null,la:piloto||!!f?.p&&!rede.assentoDe(id)})}
    turma_.passo(dt,l,eu.pe.camera)
  }
  // Where this one stands, for the others.
  function pessoa(){const m=eu.pe.jogo.motor,p=m.position,l=[p.x-AQUI[0],p.y,p.z-AQUI[2],m.yaw,m.runSpeed??0].map(x=>Math.round(x*100)/100);if(m.action.mode!=='ground')l.push(m.action.mode);return l}

  // --- The guns ---------------------------------------------------------------------------------------------------------
  // Where one of them is, and which way it points, out there.
  const ondeCanhao=(id,out)=>out.set(...CANHOES[id].em).applyQuaternion(nave.q).add(nave.p)
  const paraOnde=(id,m,out)=>out.setFromEuler(e1.set(m.pitch,CANHOES[id].yaw+m.yaw,0)).premultiply(nave.q)
  const prende=(id,m)=>{const C=CANHOES[id];if(C.lado<9)m.yaw=clamp(m.yaw,-C.lado,C.lado);else m.yaw=volta(m.yaw);m.pitch=clamp(m.pitch,-C.desce,C.sobe)}
  // What is about it is told in its own two angles.
  function angulos(id,p,out){c.copy(p).sub(ondeCanhao(id,b)).normalize().applyQuaternion(q1.copy(nave.q).invert());out.yaw=volta(atan2(-c.x,-c.z)-CANHOES[id].yaw);out.pitch=asin(clamp(c.y,-1,1));return out}
  const cabe=(id,o)=>abs(o.yaw)<CANHOES[id].lado+.02&&o.pitch<CANHOES[id].sobe&&o.pitch>-CANHOES[id].desce
  let ladoT=1
  function dispara(id,{dano=3.4,cor=0x7fe8ff,alvo=null,meu=false}={}){
    ladoT*=-1;const m=miras[id];ondeCanhao(id,b);paraOnde(id,m,q2);const de=a.set(ladoT*1.1,-.7,-4).applyQuaternion(q2).add(b).clone(),f=d.set(0,0,-1).applyQuaternion(q2).clone();eu.gue.atira(de,f,{dano,cor,v:680,larg:.5,longo:12,alvo,tipo:cor===0xffe08a?1:0,de:LADOS.indexOf(id)});if(meu||!eu.calmo)som('laser');return [de,f]
  }
  function meuCanhao(dt){
    const m=miras[assento],i=eu.parado?{x:0,y:0}:ui.read?.()??{},l=ui.look?.(dt)??{dx:0,dy:0},g=eu.gue,perto=g.mira?.55:1;m.t-=dt
    m.yaw-=(i.x||0)*dt*1.5*perto;m.pitch+=(i.y||0)*dt*1.15*perto;m.yaw+=(l.dx||0)*1.0;m.pitch-=(l.dy||0)*1.0
    // The hand is helped a little, once it is nearly there.
    if(g.mira&&!eu.parado){const o=angulos(assento,g.mira.p,{}),dy=volta(o.yaw-m.yaw),dp=o.pitch-m.pitch,k=1-exp(-dt*2.2);if(hypot(dy,dp)<.24){m.yaw+=dy*k;m.pitch+=dp*k}}prende(assento,m)
    rede?.on&&rede.fogo(!!i.hit&&!eu.parado);if(i.hit&&m.t<=0&&!g.caiu&&!eu.parado){m.t=.12;dispara(assento,{meu:true});eu.abala(.05)}
    painel.podem(painel.aberto?[]:[{texto:'Levantar',curto:'Levantar',papel:'sai',icone:'crianca',vai:()=>levanta()}])
  }
  function robo(id,dt){
    const m=miras[id],g=eu.gue;m.t-=dt;let f=null,l=560;for(const o of g.alvos){const L=o.p.distanceTo(nave.p);if(L<l&&cabe(id,angulos(id,o.p,m.o??={}))){l=L;f=o}}
    if(!f){m.yaw*=exp(-dt);return}const o=angulos(id,d.copy(f.p).addScaledVector(f.v??Y,(f.v?1:0)*l/680).clone(),m.o),k=1-exp(-dt*3.2);m.yaw+=volta(o.yaw-m.yaw)*k;m.pitch+=(o.pitch-m.pitch)*k;prende(id,m)
    if(m.t<=0&&abs(volta(o.yaw-m.yaw))+abs(o.pitch-m.pitch)<.10&&!eu.calmo){m.t=(m.n=(m.n+1)%3)?.24:sorte(1.5,2.7);const e=.045;m.yaw+=(random()-.5)*e;m.pitch+=(random()-.5)*e;dispara(id,{dano:1.5,cor:0xffe08a,alvo:null})}
  }
  const sorte=(x,y)=>x+(y-x)*random()
  // Nobody at the wheel: round the fight, side on to it, or beside whom they look after.
  function sozinha(dt){
    const g=eu.gue,i={x:0,y:0};if(eu.fase!=='voo'){if(eu.fase==='chao')praCasa=false;return i}const onde=g.atual?.p?.onde??(praCasa&&!g.brigando?'porto':null),B=g.chefao
    // On the way to somewhere: straight there. Nothing to do: it waits.
    if(onde&&(eu.modo==='espaco'||eu.dono?.id!==onde)&&eu.rumoDe(onde,d)){d.normalize().applyQuaternion(q1.copy(nave.q).invert());i.x=clamp(atan2(d.x,-d.z)*1.6,-1,1);i.y=clamp(asin(clamp(d.y,-1,1))*1.6,-1,1);i.turbo=i.grip=abs(i.x)+abs(i.y)<.9;return i}
    if(praCasa&&onde==='porto'&&!g.atual){if(nave.p.distanceTo(DOCA.em)<DOCA.perto*.9){praCasa=false;eu.atraca();return i}d.subVectors(DOCA.em,nave.p).normalize().applyQuaternion(q1.copy(nave.q).invert());i.x=clamp(atan2(d.x,-d.z)*1.6,-1,1);i.y=clamp(asin(clamp(d.y,-1,1))*1.6,-1,1);return i}
    if(!g.brigando){i.freio=true;return i}
    // Before whatever of the great one can be hit now; and far from it when it goes.
    if(B&&B.morre!=null)a.subVectors(nave.p,B.p).setLength(1400).add(B.p);
    else if(B){const P=B.partes.find(o=>o.hp>0&&!o.presa&&o.tipo!=='canhao')??B;c.subVectors(P.p,B.p);if(c.lengthSq()<1)c.set(0,0,1);a.copy(c).setLength(210).add(P.p);a.y-=44}
    else if(g.amigo)a.copy(g.amigo.p).addScaledVector(g.amigo.rumo??Y,60).add(b.set(0,34,0));else if(eu.modo!=='espaco'){const w=atan2(nave.p.x,nave.p.z)+.5,F=eu.dono?.id==='forte',r=F?350:430;a.set(sin(w)*r,F?-4:90,cos(w)*r)}else{let m=1e9,f=null;for(const o of g.maus){const L=o.p.distanceTo(nave.p);if(L<m){m=L;f=o}}if(!f){i.freio=true;return i}a.copy(f.p)}
    d.subVectors(a,nave.p);const L=d.length();d.normalize().applyQuaternion(q1.copy(nave.q).invert());i.x=clamp(atan2(d.x,-d.z)*1.6,-1,1);i.y=clamp(asin(clamp(d.y,-1,1))*1.6,-1,1);i.freio=!B&&!!g.amigo&&L<70;i.turbo=L>600||!!B&&B.morre!=null;return i
  }

  // --- Every frame ------------------------------------------------------------------------------------------------------
  function passo(dt){
    t+=dt;if(casa){casa.passo(dt,CASA,assento?null:eu.pe.jogo.motor.position);if((acendeu-=dt)<0){acendeu=.25;casa.acende(assento?a.set(AQUI[0],2,AQUI[2]-20):eu.pe.jogo.motor.position)}}
    const g=eu.gue;companhia(dt);rede?.passo(dt)
    // (With others aboard nothing stops for one of them to read a menu.)
    const d_=eu.parado&&!rede?.on?0:dt
    if(!rede?.visita){
      const p=rede?.on?rede.piloto():null;if(d_)eu.anda(d_,assento==='piloto'?null:p??sozinha(d_))
      if(d_)for(const id of LADOS)if(assento!==id){const m=rede?.on?rede.mira(id):null;if(m){miras[id].yaw=m[0];miras[id].pitch=m[1]}else robo(id,d_)}
    }else{const i=assento==='piloto'?eu.parado?{}:ui.read?.()??{}:null;rede.segue(dt,i&&eu.fase==='voo'?i:null);eu.acompanha(dt);if(i){rede.stick(i);painel.podem(painel.aberto?[]:acoes())}}
    if(!assento)andaPe(dt);else if(assento==='piloto'){painel.modo('nave');if(rede?.visita){const l=ui.look?.(dt)??{dx:0,dy:0};olha(l,dt);for(let n=painel.vista;n>0;n--)fora=!fora}}else{painel.modo('canhao');meuCanhao(dt)}
    // Whoever is in the sights of the seat they sit in.
    if(assento&&assento!=='piloto'){paraOnde(assento,miras[assento],q2);g.olha(ondeCanhao(assento,V()),V(0,0,-1).applyQuaternion(q2))}else g.olha(null)
    painel.escudo(g.brigando||g.escudo<100?g.escudo/100:null);painel.naMira(!!g.mira&&!!assento);painel.briga(g.brigando)
  }
  function olha(l,dt){if(l.dx||l.dy){solto=.9;olharX=clamp(olharX+l.dx,-2.6,2.6);olharY=clamp(olharY-l.dy,-.9,1)}else if((solto-=dt)<0){const k=exp(-dt*3.2);olharX*=k;olharY*=k}}
  // What whoever is at the wheel can do.
  function acoes(){
    const l=[],longe=!naDoca()&&eu.dono?.id!=='porto'
    if(eu.fase==='chao'){l.push({texto:longe?'Decolar':'Soltar as amarras',icone:'voar',vai:()=>rede?.visita?rede.avisa('solta'):eu.solta()});if(longe&&!rede?.visita)l.push({texto:'Sair da nave',icone:'crianca',vai:saiAqui})}
    // Over a world, it is set down like the small one.
    else if(eu.fase==='voo'&&!rede?.visita&&eu.podePousar?.())l.push({texto:'Pousar',icone:'mergulho',vai:()=>eu.pousa()})
    else if(eu.fase==='voo'&&eu.dono?.id==='porto'&&eu.modo==='perto'&&!eu.gue.brigando&&nave.p.distanceTo(DOCA.em)<DOCA.perto)l.push({texto:'Atracar no porto',icone:'mergulho',vai:()=>rede?.visita?rede.avisa('atraca'):eu.atraca()})
    l.push({texto:'Levantar',curto:'Levantar',papel:'sai',icone:'crianca',vai:()=>levanta()});return l
  }

  // --- What is seen ---------------------------------------------------------------------------------------------------------
  // From where, and which way, told from the middle of the ship.
  function camera(asp,tremor){
    const em_=asp<1;camB.aspect=camT.aspect=asp;tremeu.set(sin(t*47),sin(t*61+2),0).multiplyScalar(.02*min(1.4,tremor))
    if(!assento){const k=eu.pe.camera;k.updateMatrixWorld(true);camB.position.copy(k.position).addScaledVector(tremeu,1.4);camB.quaternion.copy(k.quaternion);camB.fov=k.fov;vista.pos.copy(camB.position).sub(CASA).add(DESLOCA);vista.q.copy(camB.quaternion);vista.fov=k.fov}
    else if(assento==='piloto'){camB.position.set(0,2.12,-21.35).add(CASA).add(tremeu);camB.quaternion.setFromEuler(e1.set(olharY-.03,olharX,0));camB.fov=(em_?78:60)+8*nave.turbo;vista.pos.copy(camB.position).sub(CASA).add(DESLOCA);vista.q.copy(camB.quaternion);vista.fov=camB.fov}
    else{const m=miras[assento],C=CANHOES[assento];vista.pos.set(...C.em).add(a.set(0,0,0));vista.q.setFromEuler(e1.set(m.pitch,C.yaw+m.yaw,0));vista.fov=em_?64:46;camT.fov=vista.fov;camT.position.copy(tremeu).multiplyScalar(2);camT.quaternion.identity();torreta.position.z=.14*max(0,m.t/.12)}
    return vista
  }
  // The inside of it, over what is outside: by the lamps there are in it.
  function desenha(renderer){
    const antes=[u.sol,u.luzSol,u.luzCeu,u.luzChao].map(x=>x.value.clone()),curva=u.curva.value,nevoa=u.nevoa.value.clone(),ar=u.ar.value.x,cena=assento&&assento!=='piloto'?cenaT:cenaB,cam=cena===cenaT?camT:camB
    u.sol.value.set(.26,.90,.34).normalize();u.luzSol.value.set(.98,.95,.90);u.luzCeu.value.set(.50,.53,.66);u.luzChao.value.set(.36,.34,.42);u.curva.value=0;u.nevoa.value.set(0,0,0,0);u.ar.value.x=0;u.olho.value.copy(cam.position);const g=eu.pe.jogo.motor.position
    // (The lamps blink when it goes badly.)
    if(eu.gue.escudo<30&&eu.gue.brigando){const k=.55+.45*sin(t*9);u.luzSol.value.multiply(a.set(1.15,.35+.4*k,.32+.4*k));u.luzCeu.value.multiply(a.set(1.2,.5+.3*k,.5+.3*k))}
    if(cena===cenaB){if(leve)u.pe.value.set(g.x,g.y,g.z,.5);if(sombra&&!assento){sombra.raio=13;eu.marca(eu.pe.jogo.actor.root);sombra.pinta(cenaB,g)}else u.sombraS.value=0}
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);renderer.clearDepth();renderer.render(cena,cam);u.sombraS.value=0
    ;[u.sol,u.luzSol,u.luzCeu,u.luzChao].forEach((x,i)=>x.value.copy(antes[i]));u.curva.value=curva;u.nevoa.value.copy(nevoa);u.ar.value.x=ar
  }
  return {radio,praCasa:casa_,pessoa,entra,desliga,sai,saiAqui,get estacionada(){return estacionada},senta,levanta,passo,camera,desenha,atraca,acoes,olha,pronta,poePe,comeca,naDoca,miras,LADOS,cenaB,
    get on(){return on},get aPe(){return on&&!assento},get assento(){return assento},get fora(){return fora&&assento==='piloto'},set fora(v){fora=v},get olhar(){return [olharX,olharY]},get casa(){return casa},get casco(){return casco},
    set rede(r){rede=r},get rede(){return rede},ondeCanhao,paraOnde,dispara,
    // For the marks: what there is to do within, when on their feet.
    marcas(poe){if(assento||painel.aberto)return;const p=eu.pe.camera.position,g=eu.pe.jogo.motor.position;for(const [id,L] of [...Object.entries(LUGARES),['mesa',{...PONTOS.mesa,icone:'mapa',curto:'Missões'}],['radio',{...PONTOS.radio,icone:'radio',curto:'Rádio'}],['porta',{...PONTOS.porta,icone:'crianca',curto:'Saída'}]]){const [x,y,z]=L.em,D=hypot(g.x-AQUI[0]-x,g.z-AQUI[2]-z);if(D<L.r)continue;const quem=ocupado(id);if(quem&&id==='piloto')continue;poe('b'+id,quem?quem+': '+L.curto:D<9?L.curto:'',L.icone,quem?'#7dffb0':id==='piloto'?'#ffd23f':LADOS.includes(id)?'#ff8a6a':'#8fe3ff',a.set(AQUI[0]+x,y+(id==='piloto'?2.5:2.2),AQUI[2]+z).sub(p),null)}if(rede?.on)turma_?.onde((id,q)=>poe('t'+id,rede.sala.gente.get(id)?.nome??'','amigo','#7dffb0',a.copy(q).setY(q.y+2.15).sub(p),null,{frente:true,sobre:true}))},
    trocaVista(){fora=!fora;painel.diz(fora?'Vista de fora':'Vista da ponte',1.4)},
    guincho(){assento=assento??null;nave.p.copy(DOCA.em);nave.q.setFromEuler(e1.set(0,DOCA.yaw,0));nave.v.set(0,0,0);nave.rapido=0;eu.fase='chao'}}
}
void bola;void X;void tora
