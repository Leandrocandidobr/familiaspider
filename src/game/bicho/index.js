// A little friend that goes along with a hero, and takes a bite out of
// whoever bothers them. On the ground it trots beside; when the hero takes
// to the air, the walls or the water it jumps onto their back and holds on;
// the cockatiel lives on the shoulder and flies out from there. It never
// gets hurt and is never in the way: nothing of the city knows it is there.
import * as T from 'three'
import {monta} from './modelos.js'
import {SONS} from './sons.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,min,max,abs,PI,hypot,atan2,exp}=Math
// How big each is, how near an enemy has to be, how long it rests, what it cries, and how it goes for them.
const JEITO={
  cachorro:{k:1.18,passo:9.5,olha:9,folga:2.3,grito:'AU AU!',lado:1.05},
  gato:{k:1.14,passo:9,olha:8,folga:2.2,grito:'MIAU!',lado:1.0},
  tartaruga:{k:1.22,passo:7,olha:9,folga:2.6,grito:'BIBI!',lado:1.15},
  coelho:{k:1.22,passo:7.5,olha:10,folga:2.5,grito:'BOING!',lado:1.05},
  calopsita:{k:1.35,passo:0,olha:12,folga:2.1,grito:'PIU!',lado:0}
}
export const FORCA=.45

// `dono()`: {p,yaw,noAr,actor,some}: where its hero is, whether off the
// ground, and whether out of sight. `luta`: the fight, or none for somebody
// else's, whose bites are told by their own phone. `chao(x,y,z,drop)`: what is
// underfoot; `livre(x,y,z)`: whether there is room.
export function bicho(ctx,{id,dono,luta=null,chao,livre=()=>true,toca=()=>{},acaso=Math.random}){
  const J=JEITO[id],ave=id==='calopsita'
  const material=ctx.material({side:T.FrontSide,dynamic:true,name:'Bichinho'}),M=monta(id,material),{grupo,p:P}=M;grupo.visible=false;ctx.scene.add(grupo)
  const p=V(),v=V(),de=V(),a=V(),b=V(),c=V(),cima=V(),frente=V(),lado=V(),ancora=V(),qA=new T.Quaternion(),q=new T.Quaternion(),mat=new T.Matrix4(),X=V(1,0,0),Y=V(0,1,0)
  let modo='some',t=0,idade=0,yaw=0,andou=0,ritmo=0,parado=0,chaoS=0,arS=0,espera=2,alvo=null,bateu=false,preso=0,alto=0,ossos=null,de_=null,roda=0,pisca=0,solto=0,pertoS=0
  const pula=m=>{modo=m;idade=0;de.copy(p)}
  // --- Where it holds on to its hero --------------------------------------------------------
  function acha(actor){if(de_===actor&&ossos?.bacia)return ossos;const rig=actor.rig??[],n=x=>rig.find(o=>o.name===x);de_=actor;return ossos={bacia:n('pelvis'),pesco:n('neck_01')??n('spine_03'),ombro:n('upperarm_l')??n('clavicle_l')}}
  function prende(o){
    const actor=o.actor,alto_=actor.tall??1,B=acha(actor);frente.set(sin(o.yaw),0,cos(o.yaw))
    if(B.bacia&&B.pesco){B.bacia.getWorldPosition(a);B.pesco.getWorldPosition(b);cima.subVectors(b,a);if(cima.lengthSq()<1e-4)cima.set(0,1,0);cima.normalize();if(b.distanceToSquared(o.p)>36)b.copy(o.p).addScaledVector(Y,1.45*alto_)}
    else{b.copy(o.p).addScaledVector(Y,1.45*alto_);a.copy(o.p).addScaledVector(Y,.95*alto_);cima.set(0,1,0)}
    frente.addScaledVector(cima,-frente.dot(cima));if(frente.lengthSq()<1e-3)frente.set(0,-1,0).addScaledVector(cima,cima.y);frente.normalize();lado.crossVectors(cima,frente)
    if(ave){
      // On the shoulder, upright whatever the hero is up to; low in the wind when they are off.
      if(B.ombro){B.ombro.getWorldPosition(c);if(c.distanceToSquared(b)<4)ancora.copy(c).lerp(b,.22);else ancora.copy(b).addScaledVector(lado,.17*alto_)}else ancora.copy(b).addScaledVector(lado,.17*alto_)
      ancora.addScaledVector(cima,.105*alto_).addScaledVector(lado,.025*alto_)
    }else ancora.lerpVectors(a,b,.62).addScaledVector(frente,-.27*alto_)
    mat.makeBasis(lado,cima,frente);qA.setFromRotationMatrix(mat)
  }
  // The spot beside its hero where it likes to be, and the ground there.
  function canto(o,out,s=1){const w=o.yaw+PI/2*s;return out.set(o.p.x+sin(w)*J.lado-sin(o.yaw)*.55,o.p.y,o.p.z+cos(w)*J.lado-cos(o.yaw)*.55)}
  const piso=(x,y,z,drop)=>chao(x,y,z,drop)
  const vira=(w,dt,k=11)=>{yaw+=atan2(sin(w-yaw),cos(w-yaw))*(1-exp(-k*dt))}

  // --- Going for one of them ----------------------------------------------------------------
  function procura(o){
    let bom=null,menor=1e9;const r=J.olha
    for(const f of luta.foes){
      if(!luta.alive(f)||f.mode==='held'||f.mode==='gone'||(f.some??1)<.5||f.copia)continue
      const d=f.p.distanceTo(o.p);if(d>r+(f.giant?6:0)||!ave&&(abs(f.p.y-p.y)>3||f.fly&&f.p.y-p.y>2.2))continue
      const q=d+(f.caido?3:0)+(f.boss?1:0);if(q<menor){menor=q;bom=f}
    }
    return bom
  }
  const meio=(f,out)=>out.copy(f.p).addScaledVector(Y,(f.fly?0:.85)*(f.size??1))
  function morde(f){
    a.subVectors(f.p,p).setY(0);if(a.lengthSq()<1e-4)a.set(sin(yaw),0,cos(yaw));a.normalize()
    if(f.remote)luta.rede?.golpe?.(f,'jab',a.clone(),FORCA,false);else luta.deFora(f,'golpe',{kind:'jab',dir:a.clone(),k:FORCA,p:p.clone(),air:false})
    toca(SONS[id]());if(acaso()<.55)luta.mundo?.pop?.(b.copy(p).addScaledVector(Y,.55),J.grito,'#ffe27a')
  }

  // --- Each moment ------------------------------------------------------------------------------
  function passo(dt){
    const o=dono();if(!o||!o.actor){grupo.visible=false;modo='some';return}
    if(o.some){grupo.visible=false;modo='some';return}
    dt=min(.05,max(0,dt));if(!dt){return}
    t+=dt;idade+=dt;espera-=dt;prende(o)
    const longe=p.distanceTo(o.p);chaoS=o.noAr?0:chaoS+dt;arS=o.noAr?arS+dt:0
    // Just come, or its hero is suddenly somewhere else.
    if(modo==='some'||longe>45){p.copy(ancora);q.copy(qA);yaw=o.yaw;v.set(0,0,0);modo='colo';idade=0;grupo.visible=true;alvo=null}
    if(modo==='colo'){
      p.copy(ancora);if(ave)q.setFromAxisAngle(Y,o.yaw);else q.copy(qA);yaw=o.yaw;v.set(0,0,0)
      if(!ave&&chaoS>.35&&!(o.corre>15)&&idade>.3){canto(o,a);const g=piso(a.x,o.p.y+1.2,a.z,3);if(g!=null&&livre(a.x,g+.03,a.z))pula('desce')}
      if(ave&&luta&&espera<0&&(alvo=procura(o))){espera=J.folga+acaso()*1.2;bateu=false;pula('ataca')}
    }else if(modo==='desce'){
      const u=min(1,idade/.42);canto(o,a);a.y=piso(a.x,o.p.y+1.2,a.z,3)??o.p.y
      c.copy(p);p.lerpVectors(de,a,u);p.y+=sin(u*PI)*.55;v.subVectors(p,c).divideScalar(dt);vira(o.yaw,dt);q.slerp(qB(yaw),1-exp(-12*dt))
      if(u>=1){modo='anda';idade=0;parado=0;v.set(0,0,0);alto=p.y}
      else if(arS>.1)pula('sobe')
    }else if(modo==='sobe'){
      const u=min(1,idade/(ave?.42:.30));p.lerpVectors(de,ancora,u*u*(3-2*u));p.y+=sin(u*PI)*(ave?.25:.4);vira(o.yaw,dt);q.slerp(ave?qB(o.yaw):qA,u)
      if(u>=1){modo='colo';idade=0}
    }else if(modo==='ataca'){
      if(!alvo||!luta?.alive(alvo)||alvo.p.distanceTo(o.p)>J.olha+9){alvo=null;volta(o)}
      else{
        meio(alvo,a);const d0=max(.24,min(.62,de.distanceTo(a)/15)),u=min(1,idade/d0);c.subVectors(a,de).setY(0);const l=c.length()||1;a.addScaledVector(c,-(.38*(alvo.size??1)+(alvo.folga??0))/l)
        b.copy(p);p.lerpVectors(de,a,u);p.y+=sin(u*PI)*(ave?.35:id==='coelho'?1.1:id==='tartaruga'?.25:.5);v.subVectors(p,b).divideScalar(dt);yaw=atan2(c.x,c.z)
        q.copy(qB(yaw));if(id==='tartaruga')q.multiply(qX.setFromAxisAngle(Y,u*PI*4));else if(id==='coelho')q.multiply(qX.setFromAxisAngle(X,u*PI*2))
        if(u>=1&&!bateu){bateu=true;morde(alvo);alvo=null;volta(o)}
      }
    }else if(modo==='anda')anda(o,dt,longe)
    desenha(o,dt)
  }
  const qX=new T.Quaternion(),qY=new T.Quaternion(),qB=w=>qY.setFromAxisAngle(Y,w)
  // Back from a bite: to the shoulder, or onto whatever ground is by its hero.
  function volta(o){if(ave||o.noAr)pula('sobe');else pula('desce')}
  function anda(o,dt,longe){
    if(arS>.28||longe>13||abs(o.p.y-p.y)>3.2||o.corre>16||preso>.8){preso=0;return pula('sobe')}
    if(luta&&espera<0){espera=.25;if(alvo=procura(o)){espera=J.folga+acaso()*1.4;bateu=false;return pula('ataca')}}
    // Whichever side it is on already is the side it keeps.
    const s=(p.x-o.p.x)*cos(o.yaw)-(p.z-o.p.z)*sin(o.yaw)>-.2?1:-1;canto(o,a,s);const dx=a.x-p.x,dz=a.z-p.z,d=hypot(dx,dz)
    // Close enough, it lets its hero turn about without fussing.
    const quer=d<(parado>.2?1.5:.35)?0:min(max(J.passo,(o.corre??0)+1.2)*(d>5?1.7:1),d*3.4+(o.corre??0)*.55);ritmo+=(quer-ritmo)*(1-exp(-9*dt))
    if(ritmo<.12&&!quer)ritmo=0
    parado=ritmo<.25?parado+dt:0
    if(ritmo){
      const w=atan2(dx,dz);if(d>.12)vira(w,dt,d<.8?6:12);const x=p.x+dx/(d||1)*min(d,ritmo*dt),z=p.z+dz/(d||1)*min(d,ritmo*dt),g=piso(x,p.y+1.1,z,3.2)
      if(g==null||g-alto>1.05||!livre(x,g+.03,z))preso+=dt;else{preso=max(0,preso-dt*2);andou+=hypot(x-p.x,z-p.z);p.x=x;p.z=z;alto=g}
    }else{preso=0;if(parado>.8)vira(o.yaw+(parado>3?s*-.5:0),dt,3);const g=piso(p.x,p.y+1.1,p.z,3.2);if(g!=null)alto=g}
    // Up a step at once, down one as things fall.
    p.y+=(alto-p.y)*(1-exp(-(alto>p.y?22:13)*dt));q.slerp(qB(yaw),1-exp(-18*dt))
  }

  // --- How it stands, trots, sits, holds on --------------------------------------------------------
  const gira=(m,x,y=0,z=0,k=1)=>{if(!m)return;const r=m.rotation;r.x+=(x-r.x)*k;r.y+=(y-r.y)*k;r.z+=(z-r.z)*k}
  function desenha(o,dt){
    const alto_=o.actor.tall??1,no=modo==='colo',ar=modo==='sobe'||modo==='desce'||modo==='ataca',vel=modo==='anda'?ritmo:0,k=1-exp(-16*dt),corpo=P.corpo,em=corpo.userData.em,senta=modo==='anda'&&parado>2.6&&id!=='tartaruga'
    grupo.position.copy(p);grupo.quaternion.copy(q);grupo.scale.setScalar(J.k*(no&&!ave?.86:1)*(no||ave?min(1.25,alto_):1))
    const f=andou*(id==='tartaruga'?1:id==='gato'?8.2:7.4),anda_=min(1,vel/2.2),largo=.25+.75*min(1,vel/6)
    pisca+=dt;let sobe=0,tomba=0
    if(ave){
      const voa=ar,vento=no&&o.noAr;const w=voa?sin(t*44)*1.05+1.25:vento?.38+.12*sin(t*30):.05+.04*max(0,sin(t*1.7));P.asaE.rotation.z=-w;P.asaD.rotation.z=w
      gira(corpo,voa?.75:vento?.55:.06*sin(t*1.3),0,0,k);const olha=no&&!o.noAr?(sin(t*.7)+sin(t*1.9)*.5)*.55:0;gira(P.cabeca,voa?-.55:vento?-.35:.12*sin(t*2.3),olha,no&&sin(t*.45)>.7?.35:0,k)
      corpo.position.set(em[0],em[1],em[2]);if(no)grupo.position.addScaledVector(cima,-.012);return
    }
    if(id==='tartaruga'){
      roda+=(vel*dt+(modo==='ataca'?14*dt:0))/.066/J.k;P.rodaF.rotation.x=P.rodaT.rotation.x=roda;sobe=vel?.006*sin(andou*30):.004*sin(t*2)
      gira(corpo,no?-.10:-.02*vel*.2,0,no?0:-.0,k);gira(P.cabeca,no?.1:ar?-.25:.06*sin(t*1.6),modo==='anda'&&!vel?.5*sin(t*.8):0,0,k);P.cabeca.position.z=P.cabeca.userData.em[2]+(ar?.02:0)
    }else if(id==='coelho'){
      const h=vel?abs(sin(f*.42)):0,ch=vel?cos(f*.42)*Math.sign(sin(f*.42)):0;sobe=h*.17*largo;tomba=vel?.22+ch*-.16:0
      for(const n of ['pataTE','pataTD'])gira(P[n],no?-1.25:ar?.9:vel?.9*ch:senta?-1.35:0,0,no?(n==='pataTE'?-.55:.55):0,k)
      for(const [n,s] of [['bracoE',-1],['bracoD',1]])gira(P[n],no?-1.5:ar?-2.4:vel?-.9-.5*ch:sin(t*1.8+s)*.08,0,no?s*-.35:s*.22,k)
      for(const [n,s] of [['orelhaE',-1],['orelhaD',1]])gira(P[n],(o.noAr&&no?-.95:ar?-.7:-.35*h-.10*sin(t*1.1+s)),0,s*-.12+(modo==='anda'&&!vel&&sin(t*.6+s)>.93?s*-.4:0),k)
      gira(P.cabeca,no?.05:tomba*-.8,modo==='anda'&&!vel?.45*sin(t*.75):0,0,k)
    }else{
      const g=(a,b)=>sin(f+a)*b*anda_*(.45+.55*largo),pernas=[['pataFE',0,-1,1],['pataFD',PI,1,1],['pataTE',PI,-1,-1],['pataTD',0,1,-1]]
      for(const [n,w,s,ft] of pernas)gira(P[n],no?(ft>0?-1.35:-.9):ar?(ft>0?-1.15:1.05):senta?(ft>0?.44:-1.30):g(w,.95),0,no?s*(ft>0?-.30:.45):0,vel?1:k)
      sobe=vel?abs(sin(f))*.018*largo:.003*sin(t*2.4);tomba=no?0:senta?-.52:ar?-.12:0;if(senta)sobe-=.082
      const feliz=id==='cachorro'?(vel?sin(t*17)*.55:sin(t*(senta?11:13))*.65):sin(t*1.9)*.45;gira(P.rabo,no?.5:senta?1.15:vel?-.25:id==='gato'?.12:0,id==='gato'&&vel?sin(t*4)*.3:0,feliz,id==='cachorro'?1:k)
      gira(P.cabeca,no?-.18:senta?.42:vel?.05+.05*sin(f*2):.06*sin(t*1.6),modo==='anda'&&!vel?.42*sin(t*.62):0,modo==='anda'&&!vel&&id==='cachorro'&&sin(t*.31)>.55?.30:0,k)
      if(P.orelhaE){const e=vel?.28*abs(sin(f)):o.noAr&&no?.9:0;gira(P.orelhaE,0,0,-.10-e,k);gira(P.orelhaD,0,0,.10+e,k)}
    }
    corpo.rotation.x+=((no?0:tomba)-corpo.rotation.x)*(id==='tartaruga'?0:k);corpo.position.set(em[0],(no?.06:em[1])+sobe,em[2])
  }
  return {id,grupo,passo,get modo(){return modo},get p(){return p},get alvo(){return alvo},some(){modo='some';grupo.visible=false},fora(){M.solta();material.dispose()}}
}
