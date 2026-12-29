// The first mission of Nação Profética: Apagão has put three antennas on the
// roofs of Manhattan, and the city is dark but for the flame at the
// headquarters. Each antenna broken brings the light back round it, in a ring
// that runs out over the streets; with the third gone he comes for the
// headquarters himself, and there he is met by two.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {V} from './ferramentas.js'
const {sin,cos,PI,min,max,random,hypot}=Math
const SITIOS=[[101.4,67.6,-141.2],[-54.6,46.73,-96.2],[-13.6,68.47,147.5]],VIDA=16
const GUARDAS=[['sucata','sucata','voador'],['sucata','blindado','sucata'],['sucata','voador','salta','sucata']]

// An antenna: three legs, a coil that hums, a dish, and lightning on top.
function forma(){
  const b=new Batch(),PRETO={color:0x23283f,kind:'iron',glow:.06},AZUL={color:0x2f4fd0,kind:'paint',glow:.18},LUZ={color:0x59d6ff,kind:'plain',glow:1.2},AMARELO={color:0xffcf2e,kind:'paint',glow:.25}
  b.rod([0,0,0],[0,.18,0],2.0,PRETO,20,1.85);for(let k=0;k<12;k++){const a=k*PI/6;b.box(1.9*sin(a),.12,1.9*cos(a),.5,.14,.16,k%2?AMARELO:PRETO,a)}
  for(let k=0;k<3;k++){const a=k*2.094;b.rod([1.5*sin(a),.1,1.5*cos(a)],[.30*sin(a),3.9,.30*cos(a)],.10,AZUL,8,.07);for(const y of [1.2,2.4]){const r=1.5-1.2*(y/3.9),c=a+2.094;b.rod([r*sin(a),y,r*cos(a)],[r*sin(c),y,r*cos(c)],.045,PRETO,6)}}
  b.rod([0,.18,0],[0,6.0,0],.11,PRETO,10,.07);for(let k=0;k<7;k++){const y=1.0+k*.34;for(let i=0;i<14;i++){const a=i/14*2*PI,c=(i+1)/14*2*PI,r=.42-.02*k;b.rod([r*sin(a),y+i*.34/14,r*cos(a)],[r*sin(c),y+(i+1)*.34/14,r*cos(c)],.055,k%2?LUZ:AZUL,5)}}
  b.push(0,4.3,0,.6);for(let i=0;i<14;i++){const a=i/14*2*PI,c=(i+1)/14*2*PI,R=1.0;b.tri([0,0,0],[R*cos(a),R*sin(a)*.9+.15,.42],[R*cos(c),R*sin(c)*.9+.15,.42],AZUL).tri([0,0,-.03],[R*cos(c),R*sin(c)*.9+.15,.40],[R*cos(a),R*sin(a)*.9+.15,.40],PRETO)}b.rod([0,0,0],[0,.10,.75],.035,PRETO,6).sphere(0,.10,.78,.11,.11,.11,LUZ,10,7).pop()
  b.sphere(0,6.2,0,.34,.34,.34,LUZ,14,9);for(let k=0;k<6;k++){const a=k*PI/3;b.rod([.28*sin(a),6.2,.28*cos(a)],[.78*sin(a),6.55+.18*(k%2),.78*cos(a)],.05,LUZ,5,.005)}
  // A bolt, painted on a box at its foot.
  b.box(0,.72,1.15,1.0,1.1,.5,PRETO);const r=[[.12,.42],[-.20,-.02],[.0,-.02],[-.12,-.42],[.22,.08],[.02,.08]].map(([x,y])=>[x,.74+y,1.41]);b.tri(r[0],r[1],r[2],AMARELO).tri(r[0],r[2],r[5],AMARELO).tri(r[5],r[2],r[3],AMARELO).tri(r[5],r[3],r[4],AMARELO)
  return b.geometry(true)
}
export function apagao(F,{radio,qg,parceiro,lideres,vence,vezes=0,forte=c=>c}){
  const {ctx,game,motor,fight,suit,som}=F,u=ctx.u,sky=game.sky
  const o={id:'apagao',alianca:'nacao',fase:'',pronto:false}
  const geo=forma(),mat=ctx.material({name:'Antena',side:T.DoubleSide,dynamic:true})
  // The first time they stand where they always did; after that, on other roofs.
  const outros=vezes?F.sitios({n:3,centro:qg,de:45,ate:210,longe:78,alto:[34,100],largura:9,serve:F.telhado(2.4)}):null
  let t=0,escuro=0,quer=0,turma=[],chefe=null,amigo=null,vindo=0,raio=0,disse=false,caiu=0
  const as=SITIOS.map(([x,y,z],i)=>{
    const g=new T.Mesh(geo,mat),p=V(x,y,z);g.castShadow=true;g.frustumCulled=false;g.userData.dynamic=true;g.name='Antena';g.visible=false;g.rotation.y=i*1.7;ctx.scene.add(g)
    const a={i,p,g,vida:VIDA,luz:F.facho([.25,1.1,1.9]),guardas:null,morta:false,treme:0,cai:0,anel:0}
    a.foe={giant:'antena',boss:true,kind:'antena',p:V(x,y+1.2,z),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size:1.7,big:true,mode:'gone',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,hits:0,pose:null,folga:1.0,colours:{top:new T.Color(0x2f4fd0),legs:new T.Color(0x23283f)},chefe:{struck:(f,h,forte)=>bateu(a,h,forte)}}
    return a
  })
  const faltam=()=>as.filter(a=>!a.morta).length
  // Where the lights are, for the paint of the city: a ring for each antenna
  // that is gone, and one that never went out, at the headquarters.
  const luzes=u.luzes.value;luzes[3].set(qg.x,qg.z,34,1)
  for(let i=0;i<3;i++)luzes[i].set(SITIOS[i][0],SITIOS[i][2],0,1)
  function acende(){quer=0;if(sky)sky.forca={night:0,day:1,rain:0}}
  function bateu(a,h,forte){
    if(a.morta||o.fase!=='antenas')return
    a.vida-=h;a.treme=1;const q=motor.position,p=V(a.foe.p.x,q.y+1.1,a.foe.p.z);p.add(V(q.x-p.x,0,q.z-p.z).normalize().multiplyScalar(1.1));fight.ganchos.flash(p,forte?1.1:.7);fight.ganchos.pop(p,['CLANG!','BZZT!','PÁ!','CRÁC!'][Math.floor(random()*4)]);som('clang');som(forte?'heavy':'hit',1);suit.shatter(p,forte?8:4,5,a.p.y);ctx.brawlFeel?.(forte)
    fight.inva?.relampago?.(V(a.p.x,a.p.y+6.2,a.p.z),V(a.p.x+(random()-.5)*4,a.p.y+.4+3*random(),a.p.z+(random()-.5)*4),.05,.22)
    if(a.vida<=0)quebra(a)
  }
  function quebra(a){
    a.morta=true;a.cai=.001;a.foe.mode='gone';a.luz.apaga();F.some(a.guardas??[]);const p=V(a.p.x,a.p.y+2.6,a.p.z);fight.devagar?.(.9);som('quebracristal');som('boom',1);som('luz');fight.ganchos.flash(p,2.4);fight.ganchos.pop(p,'QUEBROU!');suit.shatter(p,26,12,a.p.y);ctx.quebra?.nuvem?.(p.clone(),2.2,1,V(0,1,0),.6)
    for(let k=0;k<4;k++)suit.ring(p.clone(),4+3.4*k,.5+.14*k,[.6,1.6,2.4],k%2===0);ctx.brawlFeel?.(true);a.anel=6;const n=faltam(),bruna=lideres.fala('bruna')
    if(n===2)radio.fala(bruna,['Boa! Olha a luz voltando! Faltam 2!'],{entra:false})
    else if(n===1)radio.fala('therezinha',['Isso! Só falta uma antena!',['apagao','Grrr! Parem de acender a luz!']],{entra:false})
    else{o.fase='corre';vindo=0;disse=false;radio.fala('apagao',['MINHAS ANTENAS! Agora vou apagar o seu QG!',['therezinha','Ele está vindo pra cá! Volte pro QG, rápido!']],{entra:false});som('thunder')}
  }
  function comeca(){
    o.fase='aviso';const antes=()=>{quer=1;if(sky)sky.forca={night:1,day:0,rain:0};som('apaga');som('thunder');const q=motor.position;for(let i=0;i<4;i++)setTimeout(()=>{fight.inva?.relampago?.(V(q.x+(random()-.5)*90,q.y+70,q.z+(random()-.5)*90),V(q.x+(random()-.5)*60,q.y-10,q.z+(random()-.5)*60),.3,.3);som('thunder')},300+i*420)}
    return antes
  }
  // From the words of whoever leads, to the roofs.
  function antenas(){o.fase='antenas';for(let i=0;i<50&&outros&&!outros.pronto;i++)outros.passo(8);if(outros?.r.length===3)outros.r.forEach((s,i)=>{const a=as[i];a.p.copy(s.p);a.foe.p.set(s.p.x,s.p.y+1.2,s.p.z);luzes[i].set(s.p.x,s.p.z,0,1)});for(const a of as){const y=motor.below(a.p.x,a.p.y+5,a.p.z,12)?.y;if(y!=null&&Math.abs(y-a.p.y)<3)a.p.y=y;a.foe.p.y=a.p.y+1.2;a.g.position.copy(a.p);a.g.visible=true;a.foe.mode='stand';if(!fight.foes.includes(a.foe))fight.foes.push(a.foe);a.luz.em(a.p)}quer=1;if(sky)sky.forca={night:1,day:0,rain:0}}
  function passo(dt){
    t+=dt;if(o.fase==='aviso')outros?.passo()
    // Dark comes quickly, and light runs out along the streets.
    escuro+=(quer-escuro)*min(1,dt*(quer?2.6:1.1));u.apagao.value=escuro<.004?0:escuro
    for(const a of as){
      if(a.anel>0)a.anel=min(230,a.anel+dt*(26+a.anel*.55));luzes[a.i].z=a.anel
      const g=a.g;if(!g.visible)continue
      a.treme=max(0,a.treme-dt*5)
      if(a.cai){a.cai+=dt;const k=min(1,a.cai/1.1);g.rotation.z=1.35*k*k;g.position.y=a.p.y-.6*k;g.scale.setScalar(max(.01,1-max(0,a.cai-1.1)*1.6));if(a.cai>1.7)g.visible=false;continue}
      g.position.set(a.p.x+sin(t*70)*.05*a.treme,a.p.y,a.p.z+cos(t*61)*.05*a.treme);g.rotation.y+=dt*.12
    }
    if(o.fase==='antenas'){
      // A sheet of lightning at each, now and then.
      if((raio-=dt)<0){raio=.16+.3*random();const a=as[Math.floor(random()*3)];if(!a.morta&&F.longe(a.p)<130)fight.inva?.relampago?.(V(a.p.x,a.p.y+6.2,a.p.z),V(a.p.x+(random()-.5)*7,a.p.y+3+5*random(),a.p.z+(random()-.5)*7),.045,.16)}
      for(const a of as){
        if(a.morta)continue
        if(!fight.foes.includes(a.foe)){a.foe.mode='stand';fight.foes.push(a.foe)}
        const d=F.longe(a.p)
        if(!a.guardas&&d<27){a.guardas=F.guardas(a.p,GUARDAS[min(2,3-faltam())],5.2);fight.tell('Quebre a antena!',2.2)}
        if(a.guardas&&d>95){F.some(a.guardas);a.guardas=null}
      }
    }else if(o.fase==='corre'){
      const c=qg.lugares.centro,d=F.longe(c)
      lideres.fora(true)
      if(d<30&&!radio.aberto||d<20){
        o.fase='chefe';disse=false;const p=V(c.x,c.y,c.z);som('thunder');fight.inva?.relampago?.(V(p.x,p.y+60,p.z),p.clone(),.4,.5);fight.inva?.relampago?.(V(p.x+2,p.y+60,p.z+1),p.clone(),.2,.6);chefe=forte(fight.inva.vilao('apagao',p));caiu=0
        amigo=parceiro.chama()
      }
    }else if(o.fase==='chefe'){
      if(amigo?.pronto&&amigo.modo==='espera'){const q=qg.lugares.viceFora;amigo.p.set(q.x,q.y,q.z);amigo.yaw=q.yaw;amigo.modo='luta';lideres.vice(false);parceiro.diz(amigo,'Vamos juntos!',2.4)}
      amigo?.passo(dt)
      if(!disse&&chefe&&chefe.hp<chefe.cheio*.5){disse=true;parceiro.diz(amigo,'Tá quase! Não para!',2.2)}
      const fora=!fight.foes.includes(chefe)||chefe.mode==='gone'
      if(fora&&chefe.hp<=0){o.fase='vitoria';caiu=0;acende();for(const a of as)a.anel=max(a.anel,40);som('luz');if(amigo)amigo.modo='festa';F.fogos(V(qg.lugares.centro.x,qg.lugares.centro.y,qg.lugares.centro.z),20);som('cheer')}
      else if(fora){// Too far away for him: he waits there.
        chefe=null;amigo?.solta();amigo=null;o.fase='corre';lideres.vice(true)}
    }else if(o.fase==='vitoria'){
      caiu+=dt;amigo?.passo(dt);if(caiu>2.2&&!o.pronto&&(motor.action.mode==='ground'||caiu>7)){o.pronto=true;vence(o)}
    }else if(o.fase==='fim'){caiu+=dt;amigo?.passo(dt);if(amigo&&caiu>7&&amigo.modo==='festa'&&!lideres.falando){amigo.modo='sai';amigo.saindo=0}if(amigo?.fora||caiu>16){amigo?.solta();amigo=null;o.acabou=true}}
  }
  function larga(){quer=0;escuro=0;u.apagao.value=0;if(sky)sky.forca=null;for(const a of as){F.some(a.guardas??[]);a.foe.mode='gone';const i=fight.foes.indexOf(a.foe);if(i>=0)fight.foes.splice(i,1);a.luz.fora();ctx.scene.remove(a.g)}if(chefe&&fight.foes.includes(chefe)){chefe.mode='gone';chefe.age=1;fight.ganchos.bar?.(false)}amigo?.solta();amigo=null;geo.dispose();mat.dispose();lideres.vice(true)}
  void hypot
  return Object.defineProperties(o,Object.getOwnPropertyDescriptors({comeca,passo,larga,vai:antenas,get as(){return as},get chefe(){return chefe},get amigo(){return amigo},
    fim(){o.fase='fim';caiu=0;if(sky)sky.forca=null},
    alvo(){if(o.fase==='antenas'){let m=null,d=1e9;for(const a of as)if(!a.morta){const l=F.longe(a.p,false);if(l<d){d=l;m=a}}return m&&{x:m.p.x,z:m.p.z,y:m.p.y,alto:7.6}}if(o.fase==='corre'||o.fase==='chefe'){const c=chefe&&fight.foes.includes(chefe)?chefe.p:qg.lugares.centro;return {x:c.x,z:c.z,y:c.y}}return null},
    outros:()=>o.fase==='antenas'?as.filter(a=>!a.morta).map(a=>({x:a.p.x,y:a.p.y,z:a.p.z,alto:7.6})):[],
    faixa(){return o.fase==='antenas'?{texto:'Quebre as antenas',de:3,sim:3-faltam()}:o.fase==='corre'?{texto:'Volte pro QG!'}:o.fase==='chefe'?{texto:'Derrote o Apagão!'}:null}}))
}
