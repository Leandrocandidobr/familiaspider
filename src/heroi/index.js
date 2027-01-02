// A hero of the family: the body (scripts/herois), the paint, and what moves
// them (anima.js). `pacote`: their files, fetched (pacote.js); `u`: the city's
// uniforms. It answers all the game asks of whoever plays.
import * as T from 'three'
import {ID,N,OSSOS} from './ossos.js'
import {monta} from './malha.js'
import {material,sombraDe} from './material.js'
import {anima} from './anima.js'
import {CORES,corpoDe} from './trajes.js'
import './cadetes.js'
import {celular} from './celular.js'
import {aplicar} from './esquadrao.js'
import {mascara} from './mascara.js'
import {capa} from '../player/capa.js'

const ANTIGOS={pelvis:'hip',neck_01:'neck',Head:'head',thigh_l:'upperleg_l',thigh_r:'upperleg_r',calf_l:'lowerleg_l',calf_r:'lowerleg_r'}
const valor=v=>({value:v}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}

export function heroi(look,compartilha={}){
  const {pacote}=look,quem=look.traje,root=new T.Group();root.name=quem
  const u={sun:valor(new T.Vector3(.26,.225,-.94).normalize()),wind:valor(.65),night:valor(0),mist:valor(new T.Vector4()),lit:valor(1),time:valor(0),...compartilha}
  const feitos=new Map()
  let c=null,forma='corda',roupa={id:quem,corpo:'heroi'},quer='',dancando=0
  const feet=[new T.Vector3(),new T.Vector3()],eyes=new T.Vector3(),wrists=[new T.Vector3(),new T.Vector3()],quatro=Array.from({length:4},()=>new T.Vector3())
  feet.contact=0;feet.stroke=0;feet.act=null;feet.stunt=null

  // One body, made ready the first time it is worn.
  function corpo(id){
    if(feitos.has(id))return feitos.get(id)
    const d=pacote.corpos.get(id);if(!d)return null
    const mat=material(u,d.mapas,d.dados.tons,look.sombra??pacote.sombra,d.dados),b=monta(d,mat),p=anima({corpo:b.corpo,clipes:pacote.clipes,quem})
    b.malha.name=quem;b.malha.castShadow=true;b.malha.customDepthMaterial=sombraDe(mat);b.malha.userData.dynamic=true
    b.ossos.forEach((o,i)=>{o.name=ANTIGOS[OSSOS[i]]??OSSOS[i]})
    // Where the eyes are, off the head's own joint.
    const P=d.geometria.attributes.position,K=d.geometria.attributes.tipo,h=ID.Head,at=new T.Vector3();let n=0
    for(let i=0;i<P.count;i++)if(K.getX(i)===3){at.x+=0;at.y+=P.getY(i);at.z=Math.max(at.z,P.getZ(i));n++}
    if(n)at.y/=n;else at.set(0,b.corpo.J[3*h+1]+.1,.1);at.x-=b.corpo.J[3*h];at.y-=b.corpo.J[3*h+1];at.z-=b.corpo.J[3*h+2]
    const grupo=new T.Group();grupo.add(b.malha);grupo.visible=false;root.add(grupo)
    const feito={id,d,mat,b,p,olhos:at,grupo,mascara:mascara(b,mat,d.dados)};feitos.set(id,feito);return feito
  }
  // Which body, and in what colours.
  function veste(){
    const id=corpoDe(quem,forma,roupa),novo=corpo(id)
    if(!novo){quer=id;pacote.busca(id).then(ok=>{if(ok&&quer===id)veste()});return}
    quer=''
    if(c!==novo){if(c){c.grupo.visible=false;c.manto?.show(false)}c=novo;c.grupo.visible=true;fresco=true;if(!c.esquadrao)c.mascara?.poe(mask.on,true)}
    const t=CORES[forma]?.(quem)??CORES[roupa.tons]?.(quem)??c.d.dados.tons
    for(const k of 'abcd')c.mat.uniforms['tom'+k.toUpperCase()].value.setHex(t[k]??c.d.dados.tons[k],T.LinearSRGBColorSpace)
    c.mat.uniforms.troca.value=t===c.d.dados.tons?0:1
    c.mat.uniforms.gorro.value=roupa.gorro&&(forma==='corda'||forma==='veloz')?1:0
    player.tall=c.d.dados.alto??look.height??1
    const sol=forma==='voador';if(sol&&!c.manto){const inv=OSSOS.map((_,i)=>new T.Matrix4().makeTranslation(c.b.corpo.J[3*i],c.b.corpo.J[3*i+1],c.b.corpo.J[3*i+2]));c.manto=capa(root,c.b.ossos,inv)}
    c.manto?.show(sol)
    aplicar(c,forma,roupa,mask)
  }
  let fresco=true
  // Their mask: kept, put on and taken off by hand.
  const mask={get moving(){return !!c?.mascara?.moving},set at(v){c?.mascara?.at(v)},on:false,wear(on,rapido){mask.on=on;if(!look.alheio)look.lembra?.(on);for(const f of feitos.values())if(!f.esquadrao)f.mascara?.poe(on,rapido||f!==c)},get pose(){return ['forte','covid','voador'].includes(forma)?null:c?.mascara?.pose??null}}
  mask.on=!look.alheio&&!!look.mascarado
  const fone=celular({root})

  const player={blow:null,energy:look.energy,tall:look.height??1,root,feet,eyes,wrists,action:null,limits:null,quem,mask,pace:{peak:0},cadence:0,outfit:quem,travel:0,danceName:'festa',olhar:null,guarda:false,
    get rig(){return c?.b.ossos??[]},get bones(){return c?.b.ossos??[]},get suit(){return forma==='corda'?null:forma},get dancing(){return !!dancando},get corpo(){return c},
    toggleDance(){dancando=dancando?0:1},playDance(){dancando=1},flipDance:()=>0,pattern:()=>null,
    wear(o){if(typeof o==='object'&&o)return;player.outfit=o},gorro(on){roupa={...roupa,gorro:on};if(c)c.mat.uniforms.gorro.value=on?1:0},
    form(id){forma=id==='traje'?'corda':id;veste()},veste(r,poder='corda'){roupa=r;forma=poder;veste()},update,wallContacts:()=>{quatro[0].copy(wrists[0]);quatro[1].copy(wrists[1]);quatro[2].copy(feet[0]);quatro[3].copy(feet[1]);return quatro},
    play:{hold(){},start(){}},mostra(id){return corpo(id)},
    // What their mouth does: how open, how glad.
    fala(abre=0,sorri=0){if(c)c.mat.uniforms.fala.value.set(abre,sorri)},
    // Another's hero who stands right before the eye is seen through.
    ante(olho){if(!c||!olho)return;const x=root.position.x-olho.x,y=root.position.y+1.1*player.tall-olho.y,z=root.position.z-olho.z;c.mat.uniforms.some.value=.86*(1-passo(1.3,2.8,Math.hypot(x,y,z)))}}

  const e={v:new Float32Array(3),p:new Float32Array(3),corda:null,parede:null,olhar:null},cordaV=new Float32Array(3),paredeV=new Float32Array(3),olharV=new Float32Array(3),miraV=new Float32Array(3),linhas=[null,null],linhaV=[new Float32Array(3),new Float32Array(3)],barraV=new Float32Array(3),eixoV=new Float32Array(3)
  let yaw0=0,vira=0,ancora=null,idadeCorda=0,v0=0,fase0=0,pisca=2,relogio=0,sorte=.37
  const giro=(o,x,y,z)=>{const k=Math.cos(e.yaw),s=Math.sin(e.yaw);o[0]=x*k-z*s;o[1]=y;o[2]=x*s+z*k;return o}
  const m4=new T.Matrix4(),v3=new T.Vector3(),fluxo=new T.Vector3()
  const noMundo=(o,X,i,dx=0,dy=0,dz=0)=>{const R=c.b.corpo.R,k=4*i,x=R[k],y=R[k+1],z=R[k+2],w=R[k+3],a=2*(y*dz-z*dy),b=2*(z*dx-x*dz),d=2*(x*dy-y*dx);return o.set(X[3*i]+dx+w*a+y*d-z*b,X[3*i+1]+dy+w*b+z*a-x*d,X[3*i+2]+dz+w*d+x*b-y*a).applyMatrix4(root.matrixWorld)}
  const blow={kind:'',u:0,side:1,w:1,phase:0,mira:null,ar:false}

  function update(t,dt,speed,reset,action){
    player.action=action;if(!c)return
    const zera=reset||fresco;fresco=false;relogio+=dt
    const v=action?.velocity,mode=action?.mode??'ground',yaw=root.rotation.y
    e.yaw=yaw;e.p[0]=root.position.x;e.p[1]=root.position.y;e.p[2]=root.position.z
    if(v)giro(e.v,v.x,v.y,v.z);else{e.v[0]=0;e.v[1]=0;e.v[2]=speed}
    const veloz=Math.hypot(e.v[0],e.v[1],e.v[2]);e.vAntes=v0;v0=veloz
    if(dt>0){const w=Math.atan2(Math.sin(yaw-yaw0),Math.cos(yaw-yaw0))/dt;vira+=((Math.abs(w)>14?0:w)-vira)*Math.min(1,dt*9)}yaw0=yaw
    e.vira=vira;e.dt=dt;e.modo=mode;e.ac=action??{};e.idade=action?.age??0;e.idadeMove=action?.moveAge??0;e.impacto=action?.impact??0;e.toca=Number.isFinite(action?.touchdown)?action.touchdown:9
    e.rapido=mode==='ground'||mode==='land'||mode==='swim'?speed:Math.hypot(e.v[0],e.v[2]);e.mergulha=!!action?.dive&&(mode==='air'||mode==='jump')&&e.v[1]<-4;e.mao=action?.hand||1
    const A=action?.anchor;if(A){if(A!==ancora||!idadeCorda){ancora=A;idadeCorda=0}idadeCorda+=dt;giro(cordaV,A.x-e.p[0],A.y-e.p[1],A.z-e.p[2]);e.corda=cordaV}else{ancora=null;idadeCorda=0;e.corda=null}e.idadeCorda=idadeCorda
    const n=action?.wall??action?.runWall??action?.ascent??null;if(n){giro(paredeV,n.x,0,n.z);e.parede=paredeV}else e.parede=null
    // Lines in either hand, and the bar they hang from, as seen from the feet.
    const ls=action?.linhas;if(ls){for(let i=0;i<2;i++){const l=ls[i];linhas[i]=l?giro(linhaV[i],l.x-e.p[0],l.y-e.p[1],l.z-e.p[2]):null}e.linhas=linhas}else e.linhas=null
    const ba=action?.barra;if(ba){giro(barraV,ba.at.x-e.p[0],ba.at.y-e.p[1],ba.at.z-e.p[2]);giro(eixoV,ba.eixo.x,0,ba.eixo.z);if(eixoV[0]<0){eixoV[0]*=-1;eixoV[2]*=-1}e.barra=barraV;e.eixo=eixoV}else e.barra=null
    e.agua=action?.water!=null?action.water-e.p[1]:0
    e.poleiro=!!action?.windup||!!action?.beam;e.guarda=!!player.guarda
    const O=player.olhar;if(O){giro(olharV,O.x-e.p[0],O.y-e.p[1],O.z-e.p[2]);e.olhar=olharV}else e.olhar=null
    const S=action?.sample;e.piso=S?(x,z)=>{const k=Math.cos(yaw),s=Math.sin(yaw),g=S(e.p[0]+x*k+z*s,e.p[2]-x*s+z*k);return g?clamp(g.y-e.p[1],-.6,.6):0}:null
    // What the fight, the suit or the house asks for.
    const fun=zera||player.blow||dancando?null:mask.pose??fone.passo(dt,action,forma==='covid'||forma==='voador')
    const b=player.blow??fun;e.voando=b?.kind==='voo';e.turbo=e.voando?passo(30,40,veloz):0;e.banca=e.voando?b.phase??0:0;e.foguete=b?.kind==='dash';e.sol=forma==='voador';e.alto=e.voando&&e.p[1]>210
    if(b&&!e.voando&&!e.foguete&&b.kind!=='escala'){
      blow.kind=b.kind;blow.u=b.u;blow.side=b.side;blow.w=b.w??1;blow.phase=b.phase??0;blow.n=b.n;blow.id=b.id;blow.tipo=b.tipo;blow.ar=mode!=='ground'&&mode!=='land'
      const a=b.aim;if(a&&(a.x||a.y||a.z)){giro(miraV,a.x,a.y,a.z);const l=Math.hypot(...miraV)||1;miraV[0]/=l;miraV[1]/=l;miraV[2]/=l;blow.mira=miraV}else blow.mira=null
      e.golpe=blow
    }else e.golpe=dancando&&mode==='ground'?DANCA:null
    e.batendo=!!e.golpe
    const pose=c.p.passo(e,dt,zera);c.b.veste(pose);root.updateMatrixWorld(true)
    // Hands, feet and eyes, where the rest of the game looks for them.
    const X=c.b.corpo.X,esc=c.p.esc
    noMundo(wrists[0],X,ID.hand_l,.085*esc,-.012*esc,.01*esc);noMundo(wrists[1],X,ID.hand_r,-.085*esc,-.012*esc,.01*esc)
    const J=c.b.corpo.J;for(let i=0;i<2;i++){const f=i?ID.foot_r:ID.foot_l;noMundo(feet[i],X,f,0,-J[3*f+1]+.004,.05*esc)}
    noMundo(eyes,X,ID.Head,c.olhos.x,c.olhos.y,c.olhos.z)
    // A foot comes down: heard, and seen in the dust.
    feet.contact=0;const f=c.p.fase,k=c.p.chave
    if((k==='chao'||k.startsWith('corre'))&&speed+Math.abs(e.v[1])>.6){const dá=q=>fase0<=q?f>q||f<fase0-.5:f>q&&f<fase0;if(dá(.03))feet.contact=1;else if(dá(.54))feet.contact=-1}
    if(mode==='land'&&e.idade<=dt*1.01&&dt>0)feet.contact=1;fase0=f
    feet.act=c.p.giro??(k==='derrapa'?'skid':k==='rola'?'roll':mode==='air'||mode==='jump'||mode==='swing'?action?.move??null:null);feet.stroke=mode==='swim'&&feet.contact?feet.contact:0
    // The face: blinks, and now and then looks aside.
    const U=c.mat.uniforms;pisca-=dt;if(pisca<-.15){sorte=(sorte*7.13+.31)%1;pisca=1.6+3.4*sorte}U.piscar.value=pisca<0?Math.sin(Math.PI*Math.min(1,-pisca/.15)):0
    U.olhar.value+=((relogio%7>5.9?.16*(relogio%14>7?1:-1):0)-U.olhar.value)*Math.min(1,dt*12)
    fluxo.lerp(v3.set(e.v[0],e.v[1],e.v[2]),zera?1:1-Math.exp(-dt*10));U.fluxo.value.copy(fluxo)
    c.mascara?.passo(dt,veloz);fone.segura(c,player);c.manto?.step(dt,zera,v,player.tall,mode==='ground'||mode==='land'?e.p[1]:-1e9)
  }
  const DANCA={kind:'danca',u:0,side:1,w:1,phase:0,mira:null}
  roupa=look.roupa??roupa;veste()
  return player
}
