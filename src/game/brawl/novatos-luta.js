// How the four who came last fight (their bodies are in novatos.js). As with
// the others, three tricks taken in turn, each shown a moment before it comes:
//   Capitão Rojão: rockets that come down on marks; crackers that run after
//     you along the ground; a handful of little ones, thrown fanwise.
//   Dona Enchente: a wave to be jumped; water up through the street; bubbles.
//   Tatu-Tanque: rolls, from wall to wall, until it is dizzy; digs in and
//     comes up under you; and has a gun.
//   Zé Carrapicho: thorns all round; a rope, and then his forehead; and
//     bushes that come rolling across.
import * as T from 'three'
import {foguete,bala,moita,jorro,onda,bola} from './novatos.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,abs,min,max,floor,random,hypot,atan2,PI}=Math,TAU=2*PI
const clamp=(x,a,b)=>max(a,min(b,x)),liso=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},escolhe=l=>l[floor(random()*l.length)]
export const FESTA=[0xffd23f,0x35c0e8,0xff5fae,0x5fd36a,0xff8a2a,0xc58bff]

export function luta(ctx,K){
  const {motor,suit,sparks,play,flash,pop,feel,middle,herois,slide,chao,olha,passeia,atira,pluf,marca,explode,anel,fecha,repele,cruza,nuvem,risco,fx,rnd,up,G}=K
  const a=V(),b=V(),c=V(),d=V(),e=V(),frente=(f,k,out)=>out.set(sin(f.yaw)*k,0,cos(f.yaw)*k)
  // --- What is loose in the street ------------------------------------------------------
  const soltos=[],MAIS={foguete:10,bala:5,moita:6,jorro:7,onda:3,bola:1},FEITIO={foguete,bala,moita,jorro,onda,bola}
  let malhas=null
  const traz=()=>malhas??=(()=>{const mat=ctx.material({name:'Coisas dos vilões novos',side:T.DoubleSide,dynamic:true}),l={};for(const k in MAIS){const m=l[k]=new T.InstancedMesh(FEITIO[k](),mat,MAIS[k]);m.name='Vilões • '+k;m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=true;m.userData.dynamic=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(m)}return l})()
  const poe=(tipo,o)=>{traz();soltos.push({tipo,t:0,...o});if(soltos.length>26)soltos.shift();return o}
  const cor3=(h,k=1.7)=>{const q=new T.Color(h);return [q.r*k+.15,q.g*k+.15,q.b*k+.15]}
  // A firework that goes off at the height of a knee.
  function estoura(p,raio,forca,palavra){
    const cor=escolhe(FESTA);c.copy(p).y+=.8;fx?.raia(c,cor,1.15+.35*raio,.36);fx?.solta(c,null,cor,12,1.35);fx?.solta(c,null,escolhe(FESTA),7,1);play('estouro');explode(p,raio,forca,palavra)
  }
  // Somewhere under whoever it is for, or about to be: the first of a row the surest.
  function mira(hunted,q,n,espalha=1.9,adianta=.42){
    const v=hunted.motor.velocity,k=n?espalha:.2,x=q.x+(v?.x??0)*adianta+rnd(-k,k),z=q.z+(v?.z??0)*adianta+rnd(-k,k),u=chao(x,q.y+1.5,z,30);return u?V(x,u.y,z):null
  }
  function passo(dt){
    for(let i=soltos.length-1;i>=0;i--){
      const o=soltos[i];o.t+=dt;let fim=o.t>o.T
      if(o.tipo==='buscape'){
        // After whoever is nearest, never quite straight.
        let h=null,m=1e9;for(const x of herois()){const l=x.motor.position.distanceToSquared(o.p);if(l<m){m=l;h=x}}
        if(h){const p=h.motor.position,w=atan2(p.x-o.p.x,p.z-o.p.z),g=atan2(sin(w-o.w),cos(w-o.w));o.w+=clamp(g,-3.1*dt,3.1*dt)+sin(o.t*11+o.k)*3.4*dt;const v=7.6*min(1,o.t*4),x=o.p.x+sin(o.w)*v*dt,z=o.p.z+cos(o.w)*v*dt,u=chao(x,o.p.y+.9,z,2.6);if(u)o.p.set(x,u.y+.10,z);else o.w+=PI*.6
          if(hypot(p.x-o.p.x,p.z-o.p.z)<.85&&p.y-o.p.y<.75&&p.y-o.p.y>-1.6&&o.t>.35){soltos.splice(i,1);estoura(o.p.clone(),1.5,6,'PÁ!');continue}}
        if((o.r=(o.r??0)-dt)<=0){o.r=.05;fx?.solta(o.p,null,o.cor,1,.55);if((o.m=(o.m??0)+1)%3===0){suit.ring(o.p.clone(),.55,.18,cor3(o.cor));if(o.m%6===0)play('chispa')}}
        if(fim){soltos.splice(i,1);estoura(o.p.clone(),1.5,5,'TRÁ!');continue}
      }else if(o.tipo==='onda'){
        const v=o.v*min(1,o.t*5),x=o.p.x+o.dir.x*v*dt,z=o.p.z+o.dir.z*v*dt,u=chao(x,o.p.y+1.1,z,2.4);
        if(!u||motor.geo.occluded(a.copy(o.p).setY(o.p.y+.9),b.set(x+o.dir.x*.5,o.p.y+.9,z+o.dir.z*.5)))fim=true;else o.p.set(x,u.y,z)
        if((o.r=(o.r??0)-dt)<=0){o.r=.07;suit.ring(o.p.clone().addScaledVector(o.dir,-.6).setY(o.p.y+.07),1.7,.34,[.5,1.2,2]);b.copy(o.p).addScaledVector(up,1.4);fx?.solta(b,o.dir,0xf2fcff,2,.8)}
        // It is jumped, or it carries you along.
        if(o.t>.10&&!fim)for(const h of herois()){if(o.foi.has(h))continue;const p=h.motor.position;d.subVectors(p,o.p);const vai=d.x*o.dir.x+d.z*o.dir.z,lado=abs(d.x*o.dir.z-d.z*o.dir.x);if(vai>-.7&&vai<.95&&lado<1.95&&d.y<1.05&&d.y>-1.2){o.foi.add(h);h.harm(8,o.dir.clone());play('agua');pop(c.copy(p).setY(p.y+1.6),'TCHUÁ!');suit.ring(p.clone().setY(p.y+.2),2,.3,[.6,1.4,2.2])}}
        if(fim){soltos.splice(i,1);b.copy(o.p).y+=.5;suit.ring(o.p.clone().setY(o.p.y+.08),3,.4,[.6,1.4,2.2]);fx?.solta(b,o.dir,0xf2fcff,8,1);play('agua');continue}
      }else if(o.tipo==='moita'){
        const x=o.p.x+o.dir.x*o.v*dt,z=o.p.z+o.dir.z*o.v*dt,u=chao(x,o.p.y+1.4,z,4);if(!u)fim=true;else o.p.set(x,o.p.y+(u.y-o.p.y)*min(1,12*dt),z)
        if((o.r=(o.r??0)-dt)<=0){o.r=.22;nuvem(o.p,.35)}
        if(!o.foi&&o.t>.3)for(const h of herois()){const p=h.motor.position,alto=o.p.y+.55*o.k+abs(sin(o.t*5+o.fase))*.8;if(hypot(p.x-o.p.x,p.z-o.p.z)<.90*o.k&&p.y+1.1>alto-.6*o.k&&p.y<alto+.45*o.k){o.foi=true;h.harm(6,o.dir.clone());play('espeta');pop(c.copy(p).setY(p.y+1.5),'AI, AI!');fim=true}}
        if(fim){soltos.splice(i,1);suit.shatter(o.p.clone().setY(o.p.y+.5),5,3,o.p.y);nuvem(o.p,.6);continue}
      }else if(fim)soltos.splice(i,1)
    }
  }
  const mt=new T.Matrix4(),qt=new T.Quaternion(),q2=new T.Quaternion(),st=V(),lado=V(1,0,0),rolo=V(0,0,1)
  function desenha(donos){
    if(!malhas)return;const n={};for(const k in MAIS)n[k]=0
    const poeM=(k,p,q,sx,sy=sx,sz=sx)=>{if(n[k]<MAIS[k])malhas[k].setMatrixAt(n[k]++,mt.compose(p,q,st.set(sx,sy,sz)))}
    for(const o of soltos){
      if(o.tipo==='foguete'){
        // Up off his back; out of sight; and down, nose first.
        const u=o.t/o.T;if(u<.30){const k=u/.30;a.copy(o.de);a.y+=15*k*k+.2;qt.setFromAxisAngle(lado,PI);poeM('foguete',a,qt.multiply(q2.setFromAxisAngle(up,o.t*9)),.42)}
        else if(u>.45){const k=(u-.45)/.55;a.copy(o.p);a.y+=17*(1-k);poeM('foguete',a,qt.setFromAxisAngle(up,o.t*10),.95)}
      }else if(o.tipo==='buscape'){qt.setFromAxisAngle(up,o.w).multiply(q2.setFromAxisAngle(lado,-PI/2+.10*sin(o.t*30)));a.copy(o.p);a.y+=.10+.07*abs(sin(o.t*19));poeM('foguete',a,qt,.36)}
      else if(o.tipo==='bala'){const u=min(1,o.t/o.T);a.lerpVectors(o.de,o.p,u);a.y+=o.alto*4*u*(1-u);poeM('bala',a,qt.setFromAxisAngle(lado,o.t*5),u>=1?.01:1)}
      else if(o.tipo==='jorro'){const k=liso(o.t/.16)*liso((o.T-o.t)/.28);a.copy(o.p);poeM('jorro',a,qt.setFromAxisAngle(up,o.t*3+o.k),.95+.10*sin(o.t*20),max(.01,k*(1+.06*sin(o.t*26))),.95+.10*cos(o.t*20))}
      else if(o.tipo==='onda'){const k=liso(o.t/.22)*liso((o.T-o.t)/.25);poeM('onda',o.p,qt.setFromAxisAngle(up,atan2(o.dir.x,o.dir.z)),1,max(.02,k*(1+.05*sin(o.t*14))),1)}
      else if(o.tipo==='moita'){a.copy(o.p);a.y+=.52*o.k+abs(sin(o.t*5+o.fase))*.8;qt.setFromAxisAngle(up,atan2(o.dir.x,o.dir.z)).multiply(q2.setFromAxisAngle(lado,o.t*o.v/(.5*o.k)));poeM('moita',a,qt,o.k*liso(o.t/.25))}
    }
    // Shut up in itself, in place of the body.
    for(const f of donos)if((f.bola??0)>.02&&f.mode!=='gone'){a.copy(f.p);a.y+=.62*f.size*f.bola+(f.pula??0);poeM('bola',a,qt.setFromAxisAngle(up,f.yaw).multiply(q2.setFromAxisAngle(lado,f.gira??0)),f.size*f.bola)}
    for(const k in MAIS){malhas[k].count=n[k];malhas[k].visible=n[k]>0;if(n[k])malhas[k].instanceMatrix.needsUpdate=true}
  }
  // --- The rules -----------------------------------------------------------------------------
  const vez=(f,l,som)=>{f.vez=(f.vez??-1)+1;f.ato=l[f.vez%l.length];f.age=0;f.n=f.m=-1;f.para=f.alvo=null;f.bateu=false;f.mode='wind';play(som(f.ato))}
  const brabo=f=>f.hp<f.cheio*.5
  const regras={
    rojao(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      // The ends of that moustache never go out.
      if((f.chispa=(f.chispa??0)-dt)<=0){f.chispa=.17;middle(f,a);a.y+=.66*f.size;a.x+=cos(f.yaw)*.17*f.size*(f.flip>0?1:-1)*(random()<.5?1:-1);fx?.solta(a,null,0xffb030,1,.30)}
      if(!f.ato){
        olha(f,q,dt,8);passeia(f,dt,q,5,8.5,4.6,1.5);f.mode='stand';f.wait-=dt
        if(!f.air&&random()<dt*.7){f.v.y=6;f.air=true}
        if(f.wait<=0&&far<30)vez(f,['rojoes','buscape','traques'],x=>x==='buscape'?'chispa':'alert')
      }else if(f.ato==='rojoes'){
        olha(f,q,dt,5);const M=brabo(f)?6:5,n=floor((f.age-.45)/.34);f.mode=f.age<.45+.34*M?'wind':'stand'
        if(n>=0&&n<M&&n!==f.n){f.n=n;const p=mira(hunted,q,n);middle(f,a);a.y+=.55*f.size;a.addScaledVector(frente(f,-.35*f.size,c),1);fx?.solta(a,up,0xffb030,4,.8);play('rojao');if(p){poe('foguete',{p,de:a.clone(),T:1.2});marca(p,1.2,2,[2.3,1.3,.4],p=>estoura(p,2.1,7,['PÁ!','PÔU!','TRÁ-TRÁ!'][n%3]))}}
        if(f.age>3.4)fecha(f,1.3)
      }else if(f.ato==='buscape'){
        olha(f,q,dt,9);f.mode=f.age<.55?'wind':'punch'
        if(cruza(f,.58,dt)){const M=brabo(f)?3:2;for(let i=0;i<M;i++){const w=f.yaw+(i-(M-1)/2)*1.0;soltos.push({tipo:'buscape',t:0,T:3.6+.35*i,p:V(f.p.x+sin(w)*.9*f.size,f.p.y+.1,f.p.z+cos(w)*.9*f.size),w,k:random()*6,cor:FESTA[i*2%6]})}traz();play('buscape');K.tell('Pula o busca-pé!',1.6)}
        if(f.age>1.7)fecha(f,1.9)
      }else if(f.ato==='traques'){
        olha(f,q,dt,10);f.mode=f.age<.5?'wind':'punch';const n=floor((f.age-.5)/.30)
        if(n>=0&&n<3&&n!==f.n){f.n=n;const M=n%2?4:5;for(let i=0;i<M;i++)atira(f,q,14.5,FESTA[(i+n)%6],(i-(M-1)/2)*.17,.25);play('estouro');middle(f,a);a.addScaledVector(frente(f,.7*f.size,c),1);flash(a,.6);fx?.solta(a,c.normalize(),escolhe(FESTA),4,.9)}
        if(f.age>2)fecha(f,1.2)
      }else repele(f,dt,[2.4,1.3,.4],'PÁ-PÁ-PÁ!')
      slide(f,dt)
    },
    enchente(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      // It rains wherever she stands.
      if((f.rastro=(f.rastro??0)-dt)<=0&&!f.air){f.rastro=.13;const w=random()*TAU,r=.4+2*random();b.set(f.p.x+sin(w)*r,f.p.y+.06,f.p.z+cos(w)*r);suit.ring(b.clone(),.30+.3*random(),.32,[.5,1.1,1.8])}
      if(!f.ato){
        olha(f,q,dt,8);passeia(f,dt,q,5,8.5,4.4,2.2);f.mode='stand';f.wait-=dt
        if(f.wait<=0&&far<30)vez(f,['onda','jorro','bolhas'],x=>x==='onda'?'agua':'risada')
      }else if(f.ato==='onda'){
        const duas=brabo(f);f.para??=V(q.x-f.p.x,0,q.z-f.p.z).normalize()
        if(f.age<.80||duas&&f.age>1.15&&f.age<1.6){f.mode='wind';if(f.age<.55||f.age>1.15){olha(f,q,dt,12);f.para.set(q.x-f.p.x,0,q.z-f.p.z).normalize()}
          const n=floor(f.age/.08);if(n!==f.m){f.m=n;b.copy(f.p).addScaledVector(f.para,1.6+1.5*(n%9));const u=chao(b.x,f.p.y+1.4,b.z,3);if(u)for(const s of [-1.3,1.3])suit.ring(V(b.x+f.para.z*s,u.y+.07,b.z-f.para.x*s),.7,.4,[.5,1.3,2.3])}}
        else f.mode='punch'
        for(const T0 of duas?[.82,1.62]:[.82])if(cruza(f,T0,dt)){b.copy(f.p).addScaledVector(f.para,1.5);poe('onda',{p:b.clone(),dir:f.para.clone(),v:12,T:1.45,foi:new Set()});play('agua');play('ondona');K.tell('Pula a onda!',1.4)}
        if(f.age>(duas?3:2.4))fecha(f,1.2)
      }else if(f.ato==='jorro'){
        f.mode='wind';olha(f,q,dt,6);const M=brabo(f)?6:4,n=floor((f.age-.35)/.36)
        if(n>=0&&n<M&&n!==f.n){f.n=n;const p=mira(hunted,q,n,1.8,.36);if(p){play('bolhas');marca(p,.95,1.7,[.4,1.3,2.5],p=>{poe('jorro',{p:p.clone(),T:.95,k:random()*6});b.copy(p).y+=2.6;fx?.solta(b,null,0xf2fcff,8,1.1);play('agua');explode(p,1.8,7.5,n%2?'TCHUÁ!':'SPLASH!')})}}
        if(f.age>.35+.36*M+1.1)fecha(f,1.3)
      }else if(f.ato==='bolhas'){
        olha(f,q,dt,10);f.mode=f.age<.5?'wind':'punch';const n=floor((f.age-.5)/.15);if(n>=0&&n<7&&n!==f.n){f.n=n;atira(f,q,8.6+.5*(n%3),0x9fe8ff,(n-3)*.13*(n%2?-1:1),.3);sparks.at(-1).r=1.7+.5*(n%3);play('bolhas')}
        if(f.age>2.3)fecha(f,1.2)
      }else repele(f,dt,[.5,1.4,2.4],'TCHUÁ!')
      slide(f,dt)
    },
    tatu(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      if(!f.ato){
        f.bola=0;f.some=1;f.pula=0;olha(f,q,dt,6);passeia(f,dt,q,3.4,6.2,3.4,.8);f.mode='stand';f.wait-=dt
        if(f.wait<=0&&far<32)vez(f,['bola','canhao','cava'],x=>x==='cava'?'cava':x==='bola'?'bufa':'ferro')
      }else if(f.ato==='bola'){
        if(f.age<.85){
          f.mode='wind';olha(f,q,dt,10);f.bola=liso((f.age-.10)/.35);f.some=max(.02,1-f.bola*1.4);f.gira=(f.gira??0)+dt*(4+26*f.age);f.pula=.10*abs(sin(f.age*22));f.para=(f.para??V()).set(q.x-f.p.x,0,q.z-f.p.z).normalize();f.quica=0
          if(floor(f.age*8)!==floor((f.age-dt)*8)){nuvem(a.copy(f.p).addScaledVector(f.para,-.6),.6);suit.shatter(a.clone(),3,2.4,f.p.y)}
        }else if(f.remote||f.age<4.6&&f.quica<3){
          f.quica??=0;f.gira??=0;f.para??=V(q.x-f.p.x,0,q.z-f.p.z).normalize();f.mode='punch';f.bola=1;f.some=.02;f.pula=0;const v=14.5*min(1,(f.age-.85)*5);f.v.x=f.para.x*v;f.v.z=f.para.z*v;f.yaw=atan2(f.para.x,f.para.z);f.gira+=v*dt/(.62*f.size)
          if((f.rastro=(f.rastro??0)-dt)<=0){f.rastro=.10;nuvem(f.p,.5);suit.ring(f.p.clone().setY(f.p.y+.07),1.1,.28,[1.3,1.1,.6]);play('baque')}
          a.copy(f.p).addScaledVector(f.v,.14);if(!f.air&&!chao(a.x,f.p.y+.8,a.z,2.6)){f.para.set(q.x-f.p.x,0,q.z-f.p.z).normalize();f.quica+=.5}
          for(const h of herois())if(h.motor.position.distanceTo(f.p)<1.15*f.size+.35&&f.age-(f.pegou??-9)>.9){f.pegou=f.age;h.harm(9,f.para.clone());play('heavy');middle(f,a);flash(a,.8);fx?.raia(a,0xa3b063,1.5)}
          const met=slide(f,dt)
          if(met.slammed>6){f.quica++;b.copy(f.p).addScaledVector(f.para,.8*f.size);b.y+=.7;flash(b,.9);pop(b,escolhe(['TOIN!','PLEC!','BÓIN!']));play('estilinga');play('quake',.4);suit.racha?.(b.clone(),1.1,f.para.clone().negate(),6);suit.shatter(b,6,4,f.p.y);f.para.set(q.x-f.p.x,0,q.z-f.p.z).normalize();f.v.set(0,0,0)}
          return
        }else{f.bola=0;f.some=1;f.pegou=-9;f.mode='reel';f.tonto=2;f.wait=2;f.age=0;f.ato=null;f.para=null;f.v.set(0,0,0);middle(f,a);pop(a,'TÔ TONTO!');play('tonto');return}
      }else if(f.ato==='canhao'){
        olha(f,q,dt,8);f.mode=f.age<.5?'wind':'punch';const M=brabo(f)?4:3,n=floor((f.age-.55)/.44)
        if(n>=0&&n<M&&n!==f.n){f.n=n;const p=mira(hunted,q,n,1.6,.5);middle(f,a);a.y+=.62*f.size;a.addScaledVector(frente(f,.55*f.size,c),1);flash(a,.8);nuvem(a,.7);play('canhao');if(p){poe('bala',{de:a.clone(),p,T:1.0,alto:1.6+.12*a.distanceTo(p)});marca(p,1.0,1.9,[2,1,.5],p=>{suit.racha?.(p,1.5,up,6);suit.shatter(p,9,5,p.y);nuvem(p,1.1);play('boom',.4);explode(p,2,7.5,['BUM!','CABUM!','POU!'][n%3])})}}
        if(f.age>.55+.44*M+.7)fecha(f,1.2)
      }else if(f.ato==='cava'){
        // Down it goes; a hump runs along the street; and up it comes under somebody's feet.
        if(f.age<.5){f.mode='wind';f.some=max(.02,1-liso(f.age/.45));f.gira=(f.gira??0)+dt*20;if(floor(f.age*14)!==floor((f.age-dt)*14)){suit.shatter(f.p.clone(),4,3.4,f.p.y);nuvem(f.p,.7)}}
        else if(f.age<2.3){
          f.mode='wind';f.some=.02;d.subVectors(q,f.p).setY(0);const l=d.length()||1,v=min(8.2,l*6);f.v.x=d.x/l*v;f.v.z=d.z/l*v
          a.copy(f.p).addScaledVector(f.v,.2);if(!chao(a.x,f.p.y+.8,a.z,2.4))f.v.x=f.v.z=0
          if((f.rastro=(f.rastro??0)-dt)<=0){f.rastro=.075;nuvem(f.p,.45);suit.shatter(f.p.clone(),2,1.8,f.p.y);suit.ring(f.p.clone().setY(f.p.y+.06),.95,.30,[1.2,.8,.45]);if(random()<.35)play('cava')}
        }else{
          f.some=f.age<2.9?.02:1;f.mode=f.age<2.9?'wind':'punch'
          if(cruza(f,2.3,dt)){f.alvo=f.p.clone();marca(f.p.clone(),.60,1.9,[2,1.1,.5],()=>{})}
          if(cruza(f,2.9,dt)){f.v.set(0,8.5,0);f.air=true;play('quake',.8);suit.racha?.(f.p.clone(),2,up,8);suit.shatter(f.p.clone(),14,6,f.p.y);nuvem(f.p,1.6);explode(f.p.clone(),2.1,8.5,'CRAU!');anel(f.p,5.5,.6,[1.7,1.1,.5],4)}
        }
        if(f.age>4)fecha(f,1.1)
      }else repele(f,dt,[1.6,1.5,.7],'SAI!')
      slide(f,dt)
    },
    carrapicho(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      if(!f.ato){
        olha(f,q,dt,8);passeia(f,dt,q,4.4,7.6,4.2,1.3);f.mode='stand';f.wait-=dt
        if(f.wait<=0&&far<30)vez(f,['espinhos','laco','moitas'],x=>x==='laco'?'estilinga':x==='moitas'?'assobio':'risada')
      }else if(f.ato==='espinhos'){
        const M=brabo(f)?3:2;f.mode=f.age<.65?'wind':'punch';olha(f,q,dt,3)
        if(f.age<.65&&floor(f.age*9)!==floor((f.age-dt)*9)){middle(f,a);suit.ring(a.clone().setY(f.p.y+.9),2.4*(1-f.age),.2,[1,1.8,.6])}
        const n=floor((f.age-.68)/.46);if(n>=0&&n<M&&n!==f.n){f.n=n;middle(f,a);for(let j=0;j<10;j++){const w=f.yaw+(j+.5*(n%2))/10*TAU;b.set(sin(w),0,cos(w));sparks.push({p:a.clone().addScaledVector(b,.7*f.size).setY(f.p.y+.95),v:b.clone().multiplyScalar(10.5),age:0,cor:0xfaf0cf,said:!!f.junto})}play('espeta');play('swish',.6);fx?.raia(a,0x86c662,1.7)}
        if(f.age>2.5)fecha(f,1.2)
      }else if(f.ato==='laco'){
        olha(f,q,dt,f.age<.85?10:14);middle(f,a);a.y+=.75*f.size;const mao=a.clone()
        if(f.age<.85){
          // Round his head; it is best to be somewhere else.
          f.mode='wind';const r=.95,w=f.age*17,pts=[];for(let i=0;i<=9;i++)pts.push(V(mao.x+cos(w+i*.7)*r,mao.y+.35+.05*sin(i),mao.z+sin(w+i*.7)*r));risco(pts,.022,.03,0xd9b06a);if(floor(f.age*5)!==floor((f.age-dt)*5))play('swish',.6)
        }else{
          f.mode=f.age<1.5?'wind':'punch'
          if(cruza(f,.88,dt)){f.pego=far<15.5&&!motor.geo.occluded(mao,b.copy(q).setY(q.y+1))?hunted:null;play('rope');if(f.pego){pop(c.copy(q).setY(q.y+1.8),'TE PEGUEI!');play('wrap')}}
          if(f.pego&&f.age<1.5){const p=f.pego.motor.position;b.copy(p).y+=1;c.lerpVectors(mao,b,.5).y-=.25*max(0,1.2-(f.age-.88)*3);risco([mao,c.clone(),b.clone()],.024,.03,0xd9b06a);risco([V(p.x-.4,p.y+1,p.z),V(p.x,p.y+1.05,p.z+.4),V(p.x+.4,p.y+1,p.z),V(p.x,p.y+.95,p.z-.4),V(p.x-.4,p.y+1,p.z)],.022,.03,0xd9b06a)}
          else if(!f.pego&&f.age<1.2){b.copy(mao).addScaledVector(frente(f,1,c),6*min(1,(f.age-.88)*6)).y-=.8;risco([mao,b.clone()],.022,.03,0xd9b06a)}
          for(const T0 of [.96,1.24])if(f.pego&&cruza(f,T0,dt)){const h=f.pego;d.subVectors(f.p,h.motor.position);const l=d.length();if(l>2&&h.puxa){d.normalize();const k=min(15,5+l*.85);h.puxa(d.x*k,3.4+max(0,d.y*6),d.z*k);play('ima')}}
          if(cruza(f,1.52,dt)){play('swish',.4);middle(f,a);fx?.arco(a,f.yaw,1.5*f.size,{cor:0x86c662,lado:1});for(const h of herois())if(h.motor.position.distanceTo(f.p)<2.7){h.harm(8.5,d.subVectors(h.motor.position,f.p).setY(0).normalize().clone());a.addScaledVector(frente(f,1,c),1);play('heavy');play('espeta');flash(a,.9);pop(a,'CABEÇADA!')}f.pego=null}
        }
        if(f.age>2.6)fecha(f,1.2)
      }else if(f.ato==='moitas'){
        f.mode=f.age<.6?'wind':'stand';olha(f,q,dt,6)
        if(cruza(f,.6,dt)){
          // Out of the desert, from one side to the other.
          const w=f.yaw+PI/2*(f.vez%2?1:-1),sx=sin(w),sz=cos(w),fx_=sin(f.yaw),fz=cos(f.yaw),M=brabo(f)?6:4;K.tell('Lá vem moita!',1.5)
          for(let i=0;i<M;i++){const r=10+1.7*((i*2)%M),k=(i-(M-1)/2)*2.0,x=q.x-sx*r+fx_*k,z=q.z-sz*r+fz*k,u=chao(x,q.y+2.5,z,7)??chao(q.x+fx_*k,q.y+2,q.z+fz*k,6);if(u)poe('moita',{p:V(x,u.y,z),dir:V(sx,0,sz),v:8.2+.9*random(),T:3.3,fase:random()*3,k:.85+.4*random()})}
        }
        if(f.age>2.7)fecha(f,1.1)
      }else repele(f,dt,[.9,1.8,.5],'ESPETOU!')
      slide(f,dt)
    }
  }
  // --- How they stand ----------------------------------------------------------------------------
  const {hypot:H}=Math,anda=(f,dt,s,ease,k,abre,passada=1.7)=>{const p=H(f.v.x,f.v.z);f.phase+=dt*p/passada;const w=f.phase*TAU;ease(s.legL,k*sin(w),abre,.25+k*max(0,cos(w)));ease(s.legR,-k*sin(w),abre,.25+k*max(0,-cos(w)));return [p,w]}
  let t=0
  const posa={
    rojao(f,dt,s,ease,lean){
      const w=t*7
      if(f.mode==='wind'){if(f.ato==='rojoes'){const j=.12*sin(t*22);ease(s.armL,2.7,.75+j,.5);ease(s.armR,2.7,.75-j,.5);ease(s.legL,.5,.30,.9);ease(s.legR,.2,.30,.7);lean(.52,-.42,0,0,0,-.10)}else{ease(s.armL,.9,.85,1.7);ease(s.armR,-1.0,.5,1.2);ease(s.legL,.45,.18,.5);ease(s.legR,-.4,.18,.4);lean(-.20,.05,-.55)}return}
      if(f.mode==='punch'){const j=floor(f.age*6.6)%2;ease(s.armL,j?1.62:.7,.16,j?.05:1.2);ease(s.armR,j?.7:1.62,.16,j?1.2:.05);ease(s.legL,.55,.2,.6);ease(s.legR,-.45,.2,.4);lean(.24,0,j?.32:-.32);return}
      // Never still: there is always music where he is.
      const [p,c]=anda(f,dt,s,ease,.55,.12);if(p<.5){ease(s.legL,.30*max(0,sin(w)),.14,.7*max(0,sin(w)));ease(s.legR,.30*max(0,-sin(w)),.14,.7*max(0,-sin(w)))}
      ease(s.armL,.45+.25*sin(w),.70,1.5);ease(s.armR,.45-.25*sin(w),.70,1.5);lean(.06,.05*sin(w),.16*sin(w*.5),.09*sin(w),0,.035*abs(sin(w)));void c
    },
    enchente(f,dt,s,ease,lean){
      const w=t*2.4
      if(f.mode==='wind'){if(f.ato==='jorro'){ease(s.armL,.5,1.15+.1*sin(t*9),.4);ease(s.armR,.5,1.15-.1*sin(t*9),.4);lean(-.16,-.22,.1*sin(w*2))}else{ease(s.armL,-.95,.55,.4);ease(s.armR,-.95,.55,.4);lean(.20,-.10,0,0,0,-.05)}ease(s.legL,.30,.12,.45);ease(s.legR,-.20,.12,.30);return}
      if(f.mode==='punch'){if(f.ato==='onda'){ease(s.armL,2.1,.30,.15);ease(s.armR,2.1,.30,.15);lean(.34,-.18)}else{const j=floor(f.age*6.6)%2;ease(s.armL,j?1.6:1.1,.25,j?.1:.9);ease(s.armR,j?1.1:1.6,.25,j?.9:.1);lean(.12,0,j?.24:-.24)}ease(s.legL,.50,.14,.6);ease(s.legR,-.42,.14,.4);return}
      const [p,c]=anda(f,dt,s,ease,.42,.06,1.5);ease(s.armL,.12-.28*sin(c)*min(1,p/3),.42+.08*sin(w),.45);ease(s.armR,.12+.28*sin(c)*min(1,p/3),.42-.08*sin(w),.45);lean(.06,.03,.10*sin(w),.07*sin(w*.7),0,.02*sin(w*2))
    },
    tatu(f,dt,s,ease,lean){
      const w=t*3
      if(f.ato==='bola'||f.ato==='cava'&&f.age<2.9){ease(s.armL,1.9,.1,2.1);ease(s.armR,1.9,.1,2.1);ease(s.legL,1.9,.1,2.3);ease(s.legR,1.9,.1,2.3);lean(1.2,-.9,0,0,0,-.42);return}
      if(f.mode==='wind'){ease(s.armL,.7,.55,1.4);ease(s.armR,.7,.55,1.4);ease(s.legL,.5,.32,.9);ease(s.legR,-.1,.32,.6);lean(.40,-.30,0,0,0,-.13);return}
      if(f.mode==='punch'){if(f.ato==='cava'){ease(s.armL,2.8,.5,.3);ease(s.armR,2.8,.5,.3);ease(s.legL,.4,.3,.9);ease(s.legR,.2,.3,.8);lean(-.25,.2);return}const k=max(0,1-((f.age-.55)%.44)*5);ease(s.armL,.8,.5,1.5);ease(s.armR,1.5,.35,1.2);ease(s.legL,.6,.32,.9);ease(s.legR,-.5,.32,.5);lean(.30-.34*k,-.22+.2*k,0,0,0,-.10);return}
      const [,c]=anda(f,dt,s,ease,.46,.20,1.6);ease(s.armL,.4-.35*sin(c),.38,1.0);ease(s.armR,.4+.35*sin(c),.38,1.0);lean(.28,-.22,.14*sin(c),.10*sin(c),0,-.07+.02*sin(w*2))
    },
    carrapicho(f,dt,s,ease,lean){
      const w=t*2.2
      if(f.mode==='wind'){if(f.ato==='laco'){if(f.age<.85){ease(s.armR,2.95,.25+.15*sin(t*17),.2);ease(s.armL,.5,.6,1.6);lean(-.08,0,.15*sin(t*17))}else{ease(s.armR,1.5-.5*sin(f.age*9),.1,.6);ease(s.armL,1.5-.5*sin(f.age*9),.1,.6);lean(-.38,.1)}ease(s.legL,.55,.25,.6);ease(s.legR,-.35,.25,.4)}else if(f.ato==='moitas'){ease(s.armR,2.5,.1,2.2);ease(s.armL,.2,.6,1.4);ease(s.legL,.1,.2,.2);ease(s.legR,-.05,.2,.2);lean(-.10,-.15)}else{const z=.05*sin(t*50);ease(s.armL,.9,.35,2.0);ease(s.armR,.9,.35,2.0);ease(s.legL,.45,.28,.9);ease(s.legR,.15,.28,.8);lean(.42,-.2,0,z,z,-.16)}return}
      if(f.mode==='punch'){if(f.ato==='laco'){ease(s.armL,-.6,.6,.6);ease(s.armR,-.6,.6,.6);ease(s.legL,.8,.2,.9);ease(s.legR,-.6,.2,.3);lean(.80,-.10)}else{ease(s.armL,1.1,1.35,.1);ease(s.armR,1.1,1.35,.1);ease(s.legL,.3,.45,.4);ease(s.legR,.0,.45,.3);lean(-.20,-.1)}return}
      const [,c]=anda(f,dt,s,ease,.52,.16);ease(s.armL,.35-.3*sin(c),.62,1.3);ease(s.armR,.35+.3*sin(c),.62,1.3);lean(.05,.03,.14*sin(c),.07*sin(c),0,.02*sin(w*2))
    }
  }
  return {regras,posa,soltos,estoura,prepara:traz,step(dt){t+=dt;passo(dt)},draw:desenha,reset(){soltos.length=0;if(malhas)for(const k in malhas)malhas[k].visible=false}}
}
