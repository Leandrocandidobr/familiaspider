// The bank is being robbed: robots at its door, each with a bag of money, and
// the alarm going. Down they go, one after another, and every bag flies back
// to the guard; but the last of them runs for it, and has to be caught.
import * as T from 'three'
import {expoe} from './lista.js'
import {fuga} from './ladrao.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,cos,abs,PI}=Math
const GUARDA={corpo:'senhor',nome:'Seu Benedito',cores:{pele:0x965833,cabelo:0x2a1c15,cima:0x2f5f94,seg:0xf2c21f,baixo:0x22252c}}
const TURMAS=[['sucata','sucata','sucata','sucata'],['sucata','salta','sucata','blindado'],['sucata','blindado','sucata','salta','sucata']]
// How far out of the wall its front comes, and where its door is from there.
const SAI=2.12,PORTA=2.95
// A stretch of wall that is flat behind the bank's front, pavement enough for
// it, and the ground before it.
export function cabeBanco(L,F){
  if(F.fundo<3.5||F.topo-L.RUA<6||F.w<7)return null
  for(const s of [0,3,-3,5.5,-5.5]){
    const u=F.u0+s;if(abs(u)>F.w/2-3.2||!L.lisa(F,u,2.7,3,1.7))continue
    const [x,z]=L.frente(F,u,PORTA),y=L.firme(x,z);if(y==null)continue
    // Nothing in the way of it: no post, no stall, no roof over the pavement.
    let livre=true;for(const du of [-2.8,-1.4,0,1.4,2.8])for(const d of [1,2.5])if(livre&&L.aberto(...L.frente(F,u+du,d))==null)livre=false;if(!livre)continue
    let n=0;const meio=L.frente(F,u,max(5.4,F.fundo+.8)),Y=L.firme(...meio);if(Y==null)continue;for(let k=0;k<10;k++){const w=k*PI/5;if(L.firme(meio[0]+3.2*sin(w),meio[1]+3.2*cos(w))!=null)n++}
    if(n>=6)return {...F,ub:u,porta:V(x,y,z),meio:V(meio[0],Y,meio[1])}
  }
  return null
}

export function banco(K,F,{vezes=0}={}){
  const {ctx,game,gente,coisas,balao,L,som,brilha,conta}=K,fight=game.fight,corre=fuga(K),o={tipo:'banco',at:V(F.x,L.RUA,F.z),fim:false},yaw=atan2(F.n.x,F.n.z)
  const frente=coisas.poe(coisas.fachada()),alarme=coisas.poe(coisas.alarme()),luz=coisas.poe(coisas.farol([1.7,.28,.22],1.5)),seta=coisas.poe(coisas.seta(0xff5a3c)),guarda=gente.novo({...GUARDA,p:F.porta,yaw,mov:'susto'})
  const [px,pz]=L.frente(F,F.ub,0),em=(u,d,y=0)=>V(px+F.u.x*u+F.n.x*d,F.porta.y+y,pz+F.u.z*u+F.n.z*d);frente.position.copy(em(0,0));frente.rotation.y=yaw;alarme.position.copy(em(0,SAI-.25,5.12));luz.position.copy(F.porta);seta.visible=false
  const fala=()=>V(guarda.p.x,guarda.p.y+gente.alto(guarda)+.12,guarda.p.z),kinds=TURMAS[min(TURMAS.length-1,vezes)],b=V(),q0=em(0,.86,2.0),solidos=[ctx.standing.add({x:q0.x,y:q0.y,z:q0.z,w:6.3,h:4.1,d:1.76,yaw})]
  // What was driving by keeps clear of it.
  solidos.push({away:K.vaga(F.meio.x,F.meio.z,6.5)})
  if(F.carro.f){const s=ctx.rede?.trava?.(F.carro.f,F.carro.s,12);if(s)solidos.push({away:s})}
  let fase='longe',t=0,dito=.5,toca=0,turma=[],fujao=null
  const sacos=kinds.map((k,i)=>({m:coisas.poe(coisas.saco()),dono:null,fase:'chao',t:0,i}))
  const vivo=f=>!!f&&fight.foes.includes(f)&&f.hp>0&&f.mode!=='gone'&&f.mode!=='tied'
  const largado=f=>f&&!fight.foes.includes(f)&&f.hp>0&&f.mode!=='gone'&&f.mode!=='tied'
  // One robot to each bag that is not back yet.
  function chama(){
    turma=kinds.map((kind,i)=>{
      if(sacos[i].fase==='salvo')return null
      const w=i/kinds.length*6.283+.6;let x=F.meio.x+3*sin(w),z=F.meio.z+3*cos(w),y=L.firme(x,z);if(y==null){x=F.meio.x+1.2*sin(w);z=F.meio.z+1.2*cos(w);y=L.firme(x,z)??F.meio.y}
      const p=V(x,y,z);game.suit.ring(p.clone().setY(y+.1),2,.4,[1.8,.7,.3]);const f=fight.recruit(p,null,false,kind);if(f){f.assalto=true;sacos[i].dono=f;sacos[i].fase='mao'}return f
    });fujao=null;som('risada')
  }
  function junta(s){s.fase='chao';s.dono=null;s.m.position.copy(em((s.i-(sacos.length-1)/2)*.65,PORTA+.35));s.m.rotation.set(0,yaw,0)}
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longe=K.longe(F.meio.x,F.meio.z),festa=fase==='festa'
    const pisca=!festa&&sin(tempo*9)>0;alarme.scale.setScalar(pisca?1.28:1);luz.material.uniforms.k.value=festa?0:pisca?1:.35;luz.visible=!festa
    if(!festa&&(toca-=dt)<0&&longe<90){toca=1.35;som('campainha',max(.12,1-longe/95))}
    if(fase==='longe'){
      if((dito-=dt)<0&&longe<65){dito=4.2;balao.diz(guarda,'Assalto! Levaram o dinheiro!',fala,{tempo:3,icon:'banco',longe:75})}
      if(longe<32){fase='briga';t=0;chama();K.diz('Assalto ao banco! Derrube os robôs!',3.6)}
      return
    }
    // Each bag: in the arm of whoever has it, or on its way back.
    let salvos=0;for(const s of sacos){
      const f=s.dono
      if(s.fase==='mao'){
        if(vivo(f)){const S=sin(f.yaw),C=cos(f.yaw);s.m.position.set(f.p.x-C*.46*f.size-S*.12,f.p.y+.62*f.size+.06*sin(tempo*9+s.i),f.p.z+S*.46*f.size-C*.12);s.m.rotation.set(.1*sin(tempo*7+s.i),f.yaw,0)}
        else if(!largado(f)){s.fase='voa';s.t=0;s.de=s.m.position.clone();som('sinos');game.suit.ring(s.de,1.6,.3,[1.8,1.5,.4])}
      }else if(s.fase==='voa'){
        s.t=min(1,s.t+dt/max(.7,s.de.distanceTo(guarda.p)/26));const k=s.t*s.t*(3-2*s.t),w=s.i-(sacos.length-1)/2;b.copy(em(w*.56+(w<0?-.62:.62),PORTA+.15));s.m.position.lerpVectors(s.de,b,k);s.m.position.y+=4*(.12*s.de.distanceTo(b)+1.6)*k*(1-k);s.m.rotation.y+=dt*8*(1-k)
        if(s.t>=1){s.fase='salvo';s.m.rotation.y=yaw;som('mao');brilha(b.clone());balao.diz(guarda,sacos.every(e=>e.fase==='salvo')?'Tá tudo aqui! Obrigado!':['Mais um saco!','Isso!','O dinheiro voltou!'][s.i%3],fala,{tempo:2.6,icon:'coracao',longe:75})}
      }
      if(s.fase==='salvo')salvos++
    }
    if(fase==='briga'){
      const vivos=turma.filter(vivo)
      // Left behind, they are there again when the hero is.
      if(turma.some(largado)||longe>95&&vivos.length&&!fujao){for(const f of vivos)if(!f.remote){f.mode='gone';f.age=1}for(const s of sacos)if(s.fase==='mao')junta(s);fase='longe';seta.visible=false;return}
      // The last one standing thinks better of it.
      if(vivos.length===1&&!fujao&&t>1.2){fujao=vivos[0];Object.assign(fujao,{regra:corre.foge,hp:min(fujao.hp,3.2),guard:0,wait:9});som('risada');K.diz('Um tá fugindo com o dinheiro! Pega ele!',3.4)}
      const so=vivo(fujao);seta.visible=so;if(so){seta.position.set(fujao.p.x,fujao.p.y+2.4+.14*sin(tempo*6),fujao.p.z);seta.rotation.y=tempo*3;seta.scale.setScalar(min(2.2,max(.9,q.distanceTo(fujao.p)/20)))}
      if((dito-=dt)<0&&longe<60){dito=6+3*random();balao.diz(guarda,so?'Ele foi por ali!':'Pega eles!',fala,{tempo:2.2,longe:70})}
      if(salvos===sacos.length){fase='festa';t=0;seta.visible=false;gente.faz(guarda,'festa');guarda.humor=1;conta(2);som('viva');K.venceu(o,'Banco salvo! O dinheiro voltou!')}
    }else if(t>9)o.pronto=true
  }
  function larga(){o.fim=true;for(const m of [frente,alarme,luz,seta,...sacos.map(s=>s.m)])coisas.tira(m);for(const f of turma)if(vivo(f)&&!f.remote){f.mode='gone';f.age=1}for(const f of turma)if(f)balao.cala(f);for(const s of solidos)s.away();balao.cala(guarda);guarda.some=true}
  sacos.forEach(junta);for(const s of sacos)s.m.scale.setScalar(1.05)
  return expoe(o,{passo,larga,n:F.n,u:F.u,roda:{x:F.meio.x,z:F.meio.z,s:1},get fase(){return fase},get turma(){return turma},get sacos(){return sacos},
    get at(){return fase==='briga'&&vivo(fujao)?V(fujao.p.x,L.RUA,fujao.p.z):V(F.meio.x,L.RUA,F.meio.z)},
    alvos(){return fase==='festa'?[]:fase==='briga'&&vivo(fujao)?[{x:fujao.p.x,y:fujao.p.y,z:fujao.p.z,icon:'banco',cor:'#ffd23c'}]:[{x:F.meio.x,y:F.meio.y,z:F.meio.z,icon:'banco',cor:'#ffd23c'}]},
    get faixa(){return fase==='festa'?null:fase==='longe'?{icon:'banco',texto:'Assalto ao banco!'}:{icon:'banco',texto:'Recupere o dinheiro',de:sacos.length,sim:sacos.filter(s=>s.fase==='salvo').length}}
  })
}
