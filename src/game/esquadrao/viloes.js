// Whom the Dinotitã has to face, one to a chapter: Lorde Escória, grown out of
// himself; and Maremoto, the giant of the river of Manhattan
// (game/maremoto), who has come after the heroes to their own city. Both do
// the same things at the same moments (gigante.js, GOLPES_E), each his own way.
import * as T from 'three'
import {posa,PE_E,GOLPES_E,ESCALA} from './gigante.js'
import {escoria} from './escoria.js'
import {STREET} from '../../places/index.js'
import {puppets,rest} from '../brawl/puppets.js'

const UP=new T.Vector3(0,1,0),{sin,cos,min,max}=Math,suave=k=>k<=0?0:k>=1?1:k*k*(3-2*k),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function lordeEscoria(ctx,material){
  const M=escoria(material);ctx.scene.add(M.root)
  return {id:'escoria',nome:'Lorde Escória',grito:'AGORA VOCÊS VÃO VER MEU TAMANHO DE VERDADE!',bola:new T.Color(1,.42,.10),cospe:'fogo',root:M.root,j:M.j,
    posa({S,e,w,z,m}){
      const s=e.passo+1.1,E=M.j;posa(E,{...PE_E,pernaE:[-z*.5*m,0,0],pernaD:[z*.5*m,0,0],canelaE:[max(0,sin(s))*.6*m,0,0],canelaD:[max(0,-sin(s))*.6*m,0,0]},e.ato&&GOLPES_E[e.ato.nome],w)
      if(!e.ato)E.tronco.rotation.x+=.03*sin(S.t*2.2)
      const r=M.root;r.visible=true;r.scale.setScalar(ESCALA);let y=0;r.rotation.set(0,e.yaw,0);r.rotation.order='YXZ';if(e.ato?.nome==='morre'){const k=suave((w-.45)/.5);r.rotation.x=-k*1.45;y=-k*3}r.position.set(e.p.x,STREET+y,e.p.z)
    },
    // On foot, before all that: three metres and a half.
    pequeno({p,yaw,mag,passo,ato,u,t,escala=1}){
      const z=sin(passo),s=passo+1.1;posa(M.j,{...PE_E,pernaE:[-z*.55*mag,0,0],pernaD:[z*.55*mag,0,0],canelaE:[max(0,sin(s))*.6*mag,0,0],canelaD:[max(0,-sin(s))*.6*mag,0,0]},ato&&GOLPES_E[ato],u);if(!ato)M.j.tronco.rotation.x+=.03*sin(t*2.6)
      const r=M.root;r.visible=true;r.scale.setScalar(escala);r.rotation.set(0,yaw,0);r.position.copy(p)
    },
    some(){M.root.visible=false}}
}

const K=.172                                            // from the two hundred metres of the river to a street's
export async function maremoto(ctx){
  const {corpo,pecas}=await import('../maremoto/corpo.js'),C=corpo(ctx,await pecas(ctx.low))
  C.root.scale.setScalar(K);for(const c of Object.values(C.cristais))c.m.material.uniforms.ativo.value=.2;C.brilho.visible=false
  const braco=(i,x,y,z,F,D,rate)=>{const m=C.bracos[i];m.to.set(x,y,z);m.Fto.set(...F).normalize();m.Dto.set(...D).normalize();m.rate=rate}
  let t=0
  return {id:'maremoto',nome:'Maremoto',grito:'ACHOU QUE EU TINHA IDO EMBORA?',bola:new T.Color(.18,.72,1),cospe:'ondona',root:C.root,
    posa({e,w,z,m,dt}){
      t+=dt;const q=C.quer,n=e.ato?.nome,u=w,entra=(x,y)=>suave((u-x)/(y-x)),r=C.root;let y=0,cai=0
      Object.assign(q,{qx:0,qy:-10+1.3*sin(t*1.1),qz:0,qp:.03,qr:z*.03*m,tp:.17+.022*sin(t*1.1),ty:-z*.10*m,tr:.02*sin(t*.7),hy:0,hp:0,hr:0,boca:.06,rate:7})
      for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*58,84+5*sin(t*1.1),28+26*z*s*m,[-s*.15,-.86,.45],[s*.9,.1,.35],6)}
      for(const l of C.pernas){const f=l.s*z;l.to.set(l.s*21,m*max(0,cos(e.passo)*l.s)*18,f*26*m);l.at.copy(l.to)}
      if(n==='cutelo'){const k=entra(.12,.44),b=entra(.56,.66);q.rate=12;q.tp=.05-.30*k+.95*b;q.ty=-.35*k+.5*b;q.qy=-10-16*b;q.boca=.4;braco(1,-34+20*b,84+120*k-170*b,-6*k+96*b,[0,.6-1.2*b,.6],[0,.5,-.6],13)}
      else if(n==='varre'){const k=entra(.10,.46),b=entra(.54,.70);q.rate=12;q.ty=-.85*k+1.75*b;q.tp=.2;braco(1,-96*k+170*b,84,20+44*b,[.5*k,-.2,.7],[0,.9,.2],13)}
      else if(n==='cospe'){const k=entra(.06,.42),b=entra(.44,.54);q.rate=11;q.tp=.05-.30*k+.62*b;q.hp=-.4*k+.5*b;q.boca=.15+.6*b;for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*(70+20*b),80,-20*k,[s*.3,-.5,-.6],[s*.8,.1,.5],10)}}
      else if(n==='pisa'){const k=entra(.06,.40),b=entra(.50,.60);q.rate=12;q.qy=-10+10*k-34*b;q.tp=.05+.5*b;for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*40,90+110*k-170*b,70*b+10,[-s*.2,.4-1.2*b,.7],[s*.2,.4,-.8],13)}}
      else if(n==='ruge'){const k=entra(.05,.28)*(1-entra(.82,1));q.qy=-14+8*k;q.tp=.10-.24*k;q.hp=-.3*k;q.boca=.05+.62*k;for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*(60+24*k),82+62*k,30,[s*.45,.3+.4*k,.7],[0,.5,-.6],8)}}
      else if(n==='dor'||n==='tonto'){const f=sin(t*(n==='dor'?24:5));q.rate=12;q.tp=-.12+.06*f;q.tr=.14*f;q.hr=.18*f;q.hp=-.2;q.boca=.5;for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*70,110+10*f*s,10,[s*.4,.4,.4],[0,.3,-.8],9)}}
      else if(n==='morre'){const f=sin(t*17);q.tp=-.2;q.tr=.1*f;q.hp=-.45;q.boca=.65;for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*66,165+12*f*s,20,[s*.3,.8,.5],[0,.4,-.8],8)}cai=entra(.45,.98);y=-cai*3}
      r.visible=true;r.rotation.order='YXZ';r.rotation.set(-cai*1.4,e.yaw,0);r.position.set(e.p.x,STREET+y-.4,e.p.z);r.scale.setScalar(K);C.posa(min(dt,.05))
      const k=n==='cospe'?2.2:1;for(const [i,o] of C.olhos.entries()){o.visible=true;o.scale.setScalar(9*k+1.5*sin(t*30+i));o.material.uniforms.k.value=.55}for(const c of Object.values(C.cristais))c.m.material.uniforms.dor.value=max(0,c.m.material.uniforms.dor.value-dt*3,n==='dor'?.8:0)
    },
    some(){C.some()}}
}

// Any villain of the streets (brawl/invasores.js): in this city, whoever loses
// grows. The same figure, eighteen times the size.
const TAMANHO=17.6
const BOLAS={apagao:[[.35,.85,1],'zap'],vespa:[[1,.72,.12],'bufa'],fantasma:[[.66,.35,1],'psi'],magnetao:[[1,.22,.18],'ferro'],nevasca:[[.6,.9,1],'neve'],rei:[[1,.5,.16],'ferro'],rojao:[[1,.62,.16],'rojao'],enchente:[[.25,.72,1],'ondona'],tatu:[[.66,.72,.35],'cava'],carrapicho:[[.5,.9,.3],'espeta']}
export const DA_RUA=Object.keys(BOLAS),ELAS=new Set(['vespa','nevasca','enchente'])
export function boneco(ctx,id,nome){
  const casa=puppets(ctx,id,1),pose=rest(),q=new T.Quaternion(),q2=new T.Quaternion(),p=V(),X=V(1,0,0),colours=Object.fromEntries(['skin','hair','top','legs','shoes'].map(k=>[k,new T.Color(1,1,1)])),[cor,som]=BOLAS[id]
  const vai=(o,x,f,l,k)=>{o[0]+=(x-o[0])*k;o[1]+=(f-o[1])*k;o[2]+=(l-o[2])*k}
  const desenha=(tam,yaw,cai=0)=>{q.setFromAxisAngle(UP,yaw).multiply(q2.setFromAxisAngle(X,-cai*1.45));casa.begin();casa.set({p,turn:q,size:tam,pose,colours});casa.end()}
  return {id,nome,grito:'AGORA EU SOU GIGANTE! QUERO VER!',bola:new T.Color(...cor),cospe:som,root:casa.group,
    posa({e,w:u,z,m,dt,tam=TAMANHO}){
      const n=e.ato?.nome,k=1-Math.exp(-13*dt),entra=(a,b)=>suave((u-a)/(b-a)),t=(this.t=(this.t??0)+dt);let lean=.10,twist=0,nod=0,roll=0,cai=0,y=0
      let L=[.25-.3*z*m,.35,.8],R=[.25+.3*z*m,.35,.8],pl=[.06+.55*z*m,.12,.18+.5*m*max(0,cos(e.passo))],pr=[.06-.55*z*m,.12,.18+.5*m*max(0,-cos(e.passo))]
      if(n==='cutelo'){const a=entra(.1,.45),b=entra(.56,.64);R=[.3+2.6*a-2.1*b,.3,.9-.7*b];twist=-.5*a+.9*b;lean=-.15*a+.65*b}
      else if(n==='varre'){const a=entra(.1,.45),b=entra(.54,.68);R=[1.4,.3+1.3*a-2.0*b,.2];twist=-.9*a+1.8*b}
      else if(n==='cospe'){const a=entra(.05,.42),b=entra(.44,.53);lean=-.35*a+.75*b;nod=-.3*a+.2*b;L=[-.5*a+1.5*b,.7,.3];R=[...L]}
      else if(n==='pisa'){const a=entra(.05,.4),b=entra(.5,.6);pr=[1.3*a-1.2*b,.2,1.3*a-1.1*b];L=[.4,1.1,.4];R=[.4,1.1,.4];lean=-.1*a+.4*b}
      else if(n==='ruge'){const a=entra(.05,.28)*(1-entra(.82,1));L=[.5+.9*a,1.1*a+.3,1.2];R=[...L];lean=-.28*a;nod=-.4*a}
      else if(n==='dor'||n==='tonto'){const f=sin(t*(n==='dor'?22:5));lean=-.3+.06*f;roll=.12*f;L=[.2,1.1,.5];R=[.2,1.1,.5];nod=-.3}
      else if(n==='morre'){const f=sin(t*17);L=[2.5,.5+.2*f,.2];R=[2.5,.5-.2*f,.2];lean=-.25;nod=-.4;cai=entra(.45,.98);y=-cai*2}
      vai(pose.armL,...L,k);vai(pose.armR,...R,k);vai(pose.legL,...pl,k);vai(pose.legR,...pr,k);pose.lean+=(lean-pose.lean)*k;pose.twist+=(twist-pose.twist)*k;pose.nod+=(nod-pose.nod)*k;pose.roll+=(roll-pose.roll)*k;pose.lift=-.02+.012*sin(t*1.6)
      p.set(e.p.x,STREET+y,e.p.z);desenha(tam,e.yaw,cai)
    },
    some(){casa.begin();casa.end()}}
}
