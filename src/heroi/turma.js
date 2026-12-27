// A crowd of foes on the heroes' skeleton: robots, the armoured one, the
// Santas. Drawn from the fight's own records (brawl/): what each is doing
// there says how it moves here.
import * as T from 'three'
import {ID,N,nova,copia} from './ossos.js'
import {mul,euler,eixo,gira} from './quat.js'
import {amostra} from './clipes.js'
import {monta} from './malha.js'
import {material,sombraDe} from './material.js'
import {pacote} from './pacote.js'
import {mescla,espelha,ACIMA} from './anima.js'
import {POSES} from './poses.js'
import {DESENHOS} from './golpes.js'
import {peleDe} from '../game/brawl/mira.js'
const {sin,cos,min,max,abs,hypot,atan2,PI,exp}=Math,passo=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
// `jeito`: the clips each kind goes by.
const JEITOS={
  robo:{para:'Punch_Jab',anda:['Walk_Loop',.98],corre:['Jog_Fwd_Loop',5.9],arma:[['Melee_Hook',.02,.155],['Punch_Cross',.0,.13],['Melee_Knee',.02,.17]],bate:[['Melee_Hook',.155,.46,'Melee_Hook_Rec',.05,.5],['Punch_Cross',.15,.8],['Melee_Knee',.18,.82]],ginga:1},
  noel:{para:'Zombie_Idle_Loop',anda:['Zombie_Walk_Fwd_Loop',.9],corre:['Zombie_Run_Fwd_Loop',3.9],arma:[['Zombie_Scratch',.10,.42],['Zombie_Bite',.10,.50],['Zombie_Scratch',.10,.42]],bate:[['Zombie_Scratch',.45,1.3],['Zombie_Bite',.55,1.35],['Zombie_Scratch',.45,1.3]],ginga:0}
}
export function turma(ctx,corpo,most,jeito='robo',antes=null){
  const J=JEITOS[jeito],group=new T.Group();group.name='Turma • '+corpo;ctx.scene.add(group)
  let P=null,velha=null,livre=[],usados=new Map(),vivos=new Set(),dt=1/60,feitos=0
  pacote([corpo]).then(p=>{P=p}).catch(e=>console.warn('Turma',e))
  const A=nova(),B=nova(),Q=new Float32Array(4),S4=new Float32Array(4),v3=new Float32Array(3),q=new T.Quaternion(),up=new T.Vector3(0,1,0),olho=new T.Vector3()
  function novo(){
    const d=P.corpos.get(corpo),mat=material(ctx.u,d.mapas,d.dados.tons,P.sombra,d.dados),b=monta(d,mat),g=new T.Group();b.malha.castShadow=true;b.malha.customDepthMaterial=sombraDe(mat);b.malha.userData.dynamic=true;b.malha.name=corpo;g.add(b.malha);group.add(g);feitos++
    // The line round it, when it is near (brawl/mira.js).
    const beira=peleDe(),c=new T.SkinnedMesh(b.malha.geometry,beira);c.bind(b.malha.skeleton,b.malha.bindMatrix);c.frustumCulled=false;c.castShadow=c.receiveShadow=false;c.visible=false;c.userData.dynamic=true;c.name='Contorno';g.add(c)
    return {g,b,mat,beira:c,P:nova(),sai:nova(),of:new Float32Array(4*N),op:new Float32Array(3),idade:9,dura:.2}
  }
  function pega(f){
    let o=usados.get(f);if(o)return o
    if(!livre.length&&feitos>=most)return null
    o=livre.pop()??novo();Object.assign(o,{chave:'',fase:Math.random(),t:Math.random()*4,modo:'',golpe:0,caiu:false,rola:0,qual:0,vx:0,vz:0,clarao:0,hp:f.hp,primeiro:true,passo:0});usados.set(f,o);o.g.visible=true
    o.mat.uniforms.tomA.value.setHex(f.colours.top.getHex(),T.LinearSRGBColorSpace);const c=f.colours.top;o.mat.uniforms.tomA.value.setRGB(c.r**.4545*1.05,c.g**.4545*1.05,c.b**.4545*1.05);return o
  }
  const clipe=(o,n,t,out,laco=true)=>amostra(P.clipes.get(n),t,out,o.b.corpo.quadril,laco),dura=n=>P.clipes.get(n).dura
  const poe=(o,out,p)=>{const k=o.b.corpo.quadril/.95;out.q.set(p.q);for(let i=0;i<3;i++)out.p[i]=p.p[i]*k;return out}
  function chaveia(o,k,T){if(o.chave===k)return;o.chave=k;o.dura=T;o.trocou=true;o.idadeC=0}
  function pose(o,f,out){
    const m=f.mode,k=cos(f.yaw),s=sin(f.yaw);let vx=f.v.x*k-f.v.z*s,vz=f.v.x*s+f.v.z*k;o.vx+=(vx-o.vx)*min(1,dt*10);o.vz+=(vz-o.vz)*min(1,dt*10);vx=o.vx;vz=o.vz
    const v=hypot(vx,vz),e=o.b.corpo.quadril/.9167
    if(m!==o.modo){
      if(m==='punch'||m==='wind'&&o.modo!=='wind'){if(m==='wind')o.qual=Math.floor(Math.random()*3)}
      if(m==='reel'){o.golpe++;o.caiu=false}
      o.modo=m
    }
    if(f.age<(o.ageAntes??0)&&m==='reel'){o.golpe++;o.caiu=false;o.chave+='+'}o.ageAntes=f.age
    if(f.wall){chaveia(o,'parede',.2);poe(o,out,POSES.gruda);o.fase+=dt*(1+v*1.4);const w=sin(o.fase*6.28)*min(1,.2+v*.5);for(const [n,g] of [['upperarm_l',1],['upperarm_r',-1],['thigh_l',-1],['thigh_r',1]]){euler(Q,0,-w*g*.35,0,0);mul(out.q,4*ID[n],Q,0,out.q,4*ID[n])}
      if(m==='wind'||m==='punch'){poe(o,A,DESENHOS.martelo0);mescla(out,out,A,.5,ACIMA)}return}
    if(f.fly){chaveia(o,'voa',.2);poe(o,out,POSES.voaIdle);return}
    if(m==='held'||m==='bound'||m==='tied'){
      chaveia(o,f.carried?'colo':'preso',.16);poe(o,out,DESENHOS.amarrado);const w=m==='tied'?0:1;euler(Q,0,.10*w*sin(o.t*15),0,.13*w*sin(o.t*13));mul(out.q,0,Q,0,out.q,0);euler(Q,0,0,.35*w*sin(o.t*11),0);const h=4*ID.Head;mul(out.q,h,Q,0,out.q,h);if(m==='bound')out.p[1]+=.05*e*abs(sin(o.t*9));return
    }
    if(m==='thrown'){chaveia(o,'lancado',.10);clipe(o,'Hit_Knockback',.20+.05*sin(o.t*20),out,false);return}
    if(m==='reel'){
      if(f.air&&(f.v.y>1.5||f.spin||f.leve>0||o.caiu||f.age>.18)){
        // Off the ground: thrown about, and then down.
        o.caiu=true;chaveia(o,'ar'+o.golpe,.09);if(f.leve>0&&!f.spin){clipe(o,o.golpe&1?'LiftAir_Hit_L':'LiftAir_Hit_R',min(.48,f.age),out,false);out.p[1]-=.10*e}else clipe(o,'Hit_Knockback',min(.27,.06+f.age*.5),out,false);return
      }
      if(o.caiu||f.caido){
        // Flat on the back a while, and up again.
        const fim=(f.wait??.5)-f.age;chaveia(o,fim<.62&&f.hp>0?'levanta':'chao',fim<.62?.16:.10)
        if(fim<.62&&f.hp>0)clipe(o,'KipUp',.12+(.62-fim)*1.5,out,false);else clipe(o,'Hit_Knockback',min(.83,.28+o.idadeC*1.1),out,false);return
      }
      const n=['Hit_Chest','Hit_Head','Hit_Stomach','Hit_Shoulder_L','Hit_Shoulder_R'][(o.golpe*3)%5];chaveia(o,'doi'+o.golpe,.05);clipe(o,n,f.age*1.05,out,false);poe(o,A,DESENHOS.danado);mescla(out,out,A,.50*(1-passo(.12,.45,f.age)));return
    }
    if(m==='wind'){const [n,a,b]=J.arma[o.qual];chaveia(o,'arma',.14);const u=min(1,f.age/.60);clipe(o,n,a+(b-a)*(u*(2-u)),out,false);o.p1=n;const w=sin(o.t*46)*.012*passo(.3,.7,f.age);euler(Q,0,w,0,w);mul(out.q,0,Q,0,out.q,0);return}
    if(m==='punch'){const [n,a,b,n2,a2,b2]=J.bate[o.qual];chaveia(o,'bate',.04);const t=f.age;if(n2&&t>b-a){clipe(o,n2,min(b2,a2+(t-(b-a))*1.3),out,false)}else clipe(o,n,min(b,a+t*1.05),out,false);return}
    // On their feet: on guard, circling, closing in.
    o.caiu=false;chaveia(o,'pe',.24)
    if(J.ginga){clipe(o,J.para,0,out,false);const b=sin(o.t*6.4);out.p[1]+=(-.02+.013*b)*e;out.p[0]+=.012*e*sin(o.t*2.1);euler(Q,0,.03+.015*b,.05*sin(o.t*1.7),0);const c=4*ID.spine_02;mul(out.q,c,Q,0,out.q,c)}else clipe(o,J.para,o.t,out)
    if(v>.25){
      const a=passo(.2,.9,v),c=passo(2.6,4.4,v),La=J.anda[1]*dura(J.anda[0])*e,Lc=J.corre[1]*dura(J.corre[0])*e,tras=vz<-.25*v,lado=tras?-1:1;o.fase=(o.fase+lado*dt*min(2.6,v/(La*(1-c)+Lc*c)))%1;const F=(o.fase+1)%1
      clipe(o,J.anda[0],F*dura(J.anda[0]),A);if(c>0){clipe(o,J.corre[0],F*dura(J.corre[0]),B);mescla(A,A,B,c)}
      // The legs go the way they step; the chest stays on whom they face.
      let w=atan2(vx*lado,vz*lado);w=max(-1.1,min(1.1,w));eixo(Q,0,0,1,0,w);mul(A.q,0,Q,0,A.q,0);eixo(Q,0,0,1,0,-w*.85);const s1=4*ID.spine_01;mul(A.q,s1,Q,0,A.q,s1)
      if(J.ginga&&c<1){const g=B;clipe(o,J.para,0,g,false);mescla(A,A,g,.75*(1-c),ACIMA)}
      mescla(out,out,A,a)
    }
  }
  function junta(o){
    // The last pose fades out of the new one.
    const Pq=o.P.q,O=o.of
    if(o.trocou&&!o.primeiro){for(let i=0;i<N;i++){const k=4*i,a=o.sai.q,x=-Pq[k],y=-Pq[k+1],z=-Pq[k+2],w=Pq[k+3],a0=a[k],a1=a[k+1],a2=a[k+2],a3=a[k+3];let X=a3*x+a0*w+a1*z-a2*y,Y=a3*y-a0*z+a1*w+a2*x,Z=a3*z+a0*y-a1*x+a2*w,W=a3*w-a0*x-a1*y-a2*z;if(W<0){X=-X;Y=-Y;Z=-Z;W=-W}O[k]=X;O[k+1]=Y;O[k+2]=Z;O[k+3]=W}for(let k=0;k<3;k++)o.op[k]=o.sai.p[k]-o.P.p[k];o.idade=0}
    o.trocou=false;o.primeiro=false;o.idade+=dt;const u=o.idade/o.dura
    if(u<1){const s=1-u,g=s*s*s*(s*(6*s-15)+10);for(let i=0;i<N;i++){const k=4*i,x=O[k]*g,y=O[k+1]*g,z=O[k+2]*g,w=1+(O[k+3]-1)*g,l=1/Math.sqrt(x*x+y*y+z*z+w*w);S4[0]=x*l;S4[1]=y*l;S4[2]=z*l;S4[3]=w*l;mul(Pq,k,S4,0,Pq,k)}for(let k=0;k<3;k++)o.P.p[k]+=o.op[k]*g}
    copia(o.sai,o.P)
  }
  return {group,
    begin(d=1/60,camera=null){dt=min(.05,max(0,d));vivos.clear();if(camera)olho.copy(camera.position);velha?.begin()},
    set(r){
      const f=r.f;if(!P||!f){if(antes&&!P){velha??=antes();velha.begin();velha.set(r)}return}
      const o=pega(f);if(!o)return;vivos.add(f);o.t+=dt;o.idadeC=(o.idadeC??0)+dt
      o.beira.material.uniforms.nivel.value=f.marca??0;o.beira.visible=(f.marca??0)>.03
      const longe=olho.distanceToSquared(f.p);o.g.position.copy(f.p);o.g.scale.setScalar(max(.01,r.size*(corpo==='tanque'?.92:1)))
      // Upright and turned; a spin goes round the hips, not the heels.
      q.setFromAxisAngle(up,f.yaw);o.g.quaternion.copy(q);const H=o.b.corpo.quadril*r.size,rola=f.roll??0
      if(f.hp<o.hp-.01)o.clarao=1;o.hp=f.hp;o.clarao=max(0,o.clarao-dt*13);o.mat.uniforms.energia.value=o.clarao*.42
      // One that stands before the eye is seen through.
      pt.copy(f.p);pt.y+=1.1*r.size;const d=pt.distanceTo(olho);o.mat.uniforms.some.value=.86*(1-passo(1.5,3.1,d));
      o.passo++;if(longe>45*45&&o.passo%2)return void giraTodo(o,f,rola,H)
      pose(o,f,o.P);junta(o);o.b.veste(o.P);giraTodo(o,f,rola,H)
      o.mat.uniforms.fluxo.value.set(o.vx,f.v.y,o.vz)
    },
    end(){for(const [f,o] of usados)if(!vivos.has(f)){o.g.visible=false;usados.delete(f);livre.push(o)}velha?.end()},
    get pronto(){return !!P}}
  function giraTodo(o,f,rola,H){
    if(abs(rola)<.01||f.tumble.lengthSq()<.5)return
    const em=f.mode==='tied'||f.mode==='held'?.12:H;qr.setFromAxisAngle(f.tumble,rola);o.g.quaternion.premultiply(qr);pt.set(0,-em,0).applyQuaternion(qr);o.g.position.add(pt);o.g.position.y+=em
  }
}
const qr=new T.Quaternion(),pt=new T.Vector3()
