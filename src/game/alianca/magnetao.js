// The second mission of Nação Profética: Magnetão has stood three horseshoe
// magnets, as tall as a house, in the streets of Manhattan, and the cars fly
// to them. Each blow shakes one loose, and it comes down on its wheels; when
// the third is broken he goes for the headquarters itself, with cars going
// round his head that he brings down on whoever is there.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {V} from './ferramentas.js'
const {sin,cos,PI,min,max,random,hypot,floor,ceil,abs}=Math,VIDA=15,GUARDAS=[['ima','sucata','sucata'],['ima','blindado','sucata'],['ima','sucata','voador','ima']]
// Where on it the cars hang: across, up, out; and how each is turned.
const VAGAS=[[-1.9,2.0,1.5,.5,.3,1.1],[2.0,3.1,1.1,-.6,1.4,.4],[.2,1.5,-1.9,.3,2.6,-.7],[-2.1,4.3,-.5,1.2,.6,.3],[1.4,5.0,-1.2,-.4,2.1,1.3],[-.3,3.0,2.1,1.5,.1,-.4],[2.2,1.4,-1.0,.2,1.9,.8]]
// The middle of a street, with room round it and nothing over it.
export function naRua(L,G){
  for(const d of [5.4,4.6,6.4]){
    const x=G.carro.p.x+G.n.x*d,z=G.carro.p.z+G.n.z*d,y=L.aberto(x,z);if(y==null)continue
    let ok=true;for(let k=0;k<8&&ok;k++){const w=k*PI/4;ok=L.firme(x+2.5*sin(w),z+2.5*cos(w))!=null}if(ok)return {...G,p:V(x,y,z)}
  }
  return null
}
// The horseshoe: its bend in a striped block, its two bare ends up in the air.
function forma(){
  const b=new Batch(),R={color:0xd8322a,kind:'paint',glow:.12},A={color:0xc4ccd6,kind:'iron',glow:.10},P={color:0x23262f,kind:'iron',glow:.04},Y={color:0xffcf2e,kind:'paint',glow:.22},C={color:0xe0893a,kind:'iron',glow:.18},g=.62,W=1.55
  b.box(0,.30,0,4.4,.60,2.6,P);for(let i=0;i<9;i++)for(const z of [-1.31,1.31])b.beam([-2.05+i*.5,.04,z],[-1.80+i*.5,.56,z],.22,.03,Y)
  const pts=[];for(let i=0;i<=12;i++){const w=PI+PI*i/12;pts.push([W*cos(w),2.45+W*sin(w),0])}pts.unshift([-W,4.9,0]);pts.push([W,4.9,0])
  for(let i=1;i<pts.length;i++){b.rod(pts[i-1],pts[i],g,R,16);if(i<pts.length-1)b.sphere(...pts[i],g,g,g,R,14,10)}
  for(const s of [-1,1]){b.rod([s*W,4.9,0],[s*W,6.5,0],g*1.02,A,18).rod([s*W,4.84,0],[s*W,4.98,0],g*1.12,P,18);for(let k=0;k<3;k++)b.rod([s*W,3.05+.42*k,0],[s*W,3.27+.42*k,0],g*1.16,C,16)}
  // A bolt on the front of the block.
  const r=[[.16,.46],[-.26,-.02],[.0,-.02],[-.16,-.46],[.30,.08],[.02,.08]].map(([x,y])=>[x*1.2,1.55+y*1.2,.70]);b.tri(r[0],r[1],r[2],Y).tri(r[0],r[2],r[5],Y).tri(r[5],r[2],r[3],Y).tri(r[5],r[3],r[4],Y)
  return b.geometry(true)
}
const suave=k=>k*k*(3-2*k)

export function magnetao(F,{radio,qg,parceiro,lideres,vence,forte}){
  const {ctx,game,motor,fight,suit,som}=F,o={id:'magnetao',alianca:'nacao',fase:'',pronto:false},frota=F.frota()
  const geo=forma(),mat=ctx.material({name:'Ímã gigante',side:T.DoubleSide,dynamic:true}),busca=F.sitios({n:3,centro:qg,de:40,ate:200,longe:64,serve:naRua})
  let t=0,pode=false,raio=0,caiu=0,ronda=0,giro=0;const as=[],carros=[],eul=new T.Euler(),q1=new T.Quaternion(),a=V(),b=V()
  const duelo=F.duelo({vilao:'magnetao',forte,qg,parceiro,lideres,ajeita(c){c.joga=joga}})
  const faltam=()=>as.filter(m=>!m.morta).length,presos=m=>carros.filter(c=>c.m===m&&(c.fase==='voa'||c.fase==='preso'))
  function comeca(){
    o.fase='aviso';return ()=>{som('ima');som('quake',.6);const q=motor.position;for(let i=0;i<5;i++)setTimeout(()=>{suit.ring(V(q.x+(random()-.5)*20,q.y+3+6*random(),q.z+(random()-.5)*20),3.4,.5,[2,.7,.5],true);som(i%2?'ferro':'scrap')},i*220)}
  }
  function monta(){
    o.fase='imas';busca.r.forEach((s,i)=>{
      const g=new T.Mesh(geo,mat),p=s.p.clone();g.castShadow=true;g.frustumCulled=false;g.userData.dynamic=true;g.name='Ímã gigante';g.position.copy(p);g.rotation.y=Math.atan2(s.n.x,s.n.z);ctx.scene.add(g)
      const m={i,p,g,yaw:g.rotation.y,vida:VIDA,luz:F.facho([1.9,.55,.35]),guardas:null,morta:false,treme:0,cai:0,puxou:false}
      m.solido=ctx.standing?.add({x:p.x,y:p.y+1.6,z:p.z,w:3.6,h:3.2,d:1.5,yaw:m.yaw,tag:'prop',grip:false})
      m.foe={giant:'ima',boss:true,kind:'antena',p:V(p.x,p.y+1.2,p.z),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size:1.8,big:true,mode:'stand',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,hits:0,pose:null,folga:1.5,colours:{top:new T.Color(0xd8322a),legs:new T.Color(0x23262f)},chefe:{struck:(f,h,duro)=>bateu(m,h,duro)}}
      fight.foes.push(m.foe);m.luz.em(V(p.x,p.y+7,p.z));as.push(m)
    })
  }
  // A car on its way to it, or on it.
  function atrai(m,id,espera=0){
    const usadas=new Set(carros.filter(c=>c.m===m&&c.vaga!=null&&c.fase!=='chao'&&c.fase!=='solta').map(c=>c.vaga)),vaga=VAGAS.findIndex((v,i)=>!usadas.has(i));if(vaga<0)return
    const c=frota.pega(id);if(!c)return;Object.assign(c,{m,vaga,fase:'voa',t:-espera,T:1.0+c.p.distanceTo(m.p)/42,de:c.p.clone(),q0:c.q.clone()});carros.push(c)
  }
  function lugar(c,out,quat){const [x,y,z,rx,ry,rz]=VAGAS[c.vaga],s=sin(c.m.yaw),k=cos(c.m.yaw);out.set(c.m.p.x+x*k+z*s,c.m.p.y+y,c.m.p.z-x*s+z*k);quat.setFromEuler(eul.set(rx,ry+c.m.yaw,rz));return out}
  // Shaken loose: down in the street a little way off, on its wheels.
  function solta(c){
    const L=ctx.chamados?.L,m=c.m;let p=null,w0=random()*6.28;for(let k=0;k<26&&!p;k++){const w=w0+k*.7,r=6.5+(k%7)*1.2,x=m.p.x+r*sin(w),z=m.p.z+r*cos(w),y=L?.firme(x,z);if(y!=null&&!carros.some(e=>e!==c&&(e.fase==='chao'||e.fase==='solta')&&hypot(e.ate.x-x,e.ate.z-z)<3.4)&&L.firme(x+1.4,z)!=null&&L.firme(x-1.4,z)!=null)p=V(x,y,z)}
    p??=V(m.p.x+8*sin(w0),m.p.y,m.p.z+8*cos(w0));Object.assign(c,{fase:'solta',t:0,T:.95,de:c.p.clone(),q0:c.q.clone(),ate:p,rumo:random()*6.28})
  }
  function passaCarros(dt){
    for(const c of carros){
      c.t+=dt
      if(c.fase==='voa'){
        if(c.t<0)continue;if(!c.foi){c.foi=true;som('swish',.4)}
        const k=min(1,c.t/c.T),e=k*k,p=lugar(c,a,q1);c.p.lerpVectors(c.de,p,e);c.p.y+=4.5*sin(k*PI);c.q.copy(c.q0).slerp(q1,e);if(k>=1){c.fase='preso';c.m.treme=.7;if(F.longe(c.m.p)<70){som('dent',.6);suit.shatter(c.p.clone(),4,3,c.m.p.y)}}
      }else if(c.fase==='preso'){lugar(c,c.p,c.q);const k=.03+.10*c.m.treme;c.p.x+=sin(t*41+c.vaga)*k;c.p.y+=sin(t*37+c.vaga*2)*k}
      else if(c.fase==='solta'){
        const k=min(1,c.t/c.T);c.p.lerpVectors(c.de,c.ate,k);c.p.y=c.de.y+(c.ate.y-c.de.y)*k*k+3.2*sin(k*PI)*(1-k*.4);q1.setFromEuler(eul.set(0,c.rumo,0));c.q.copy(c.q0).slerp(q1,suave(k))
        if(k>=1){c.fase='chao';c.t=0;c.p.copy(c.ate);c.q.copy(q1);frota.firma(c);if(F.longe(c.p)<80){som('dent',.7);som('bibi',0,c.id);suit.shatter(c.p.clone(),5,3,c.p.y);suit.ring(c.p.clone().setY(c.p.y+.1),2.6,.35,[1.8,1.4,.5])}}
      }else if(c.fase==='chao'){
        // A bounce on its springs; and off again when nobody is looking.
        const k=max(0,1-c.t*1.8);c.p.y=c.ate.y+.22*abs(sin(c.t*11))*k;if(F.longe(c.p,false)>130){frota.devolve(c);c.fase='foi'}
      }else if(c.fase==='sobe'||c.fase==='ronda')rodeia(c)
      else if(c.fase==='cai'){
        const k=min(1,c.t/c.T);c.p.lerpVectors(c.de,c.ate,k*k);c.q.copy(c.q0).slerp(q1.setFromEuler(eul.set(.2,c.rumo,.1)),k);if(k>=1&&!c.bateu){c.bateu=true;c.t=0;c.T=1.1}else if(c.bateu&&c.t>1.0){ctx.quebra?.nuvem?.(c.p.clone(),1.2,.9,V(0,1,0),.5);suit.ring(c.p.clone().setY(c.p.y+.6),2,.3,[1.6,1.6,1.4],false);c.fase='foi';c.matrix.makeScale(0,0,0);continue}
        if(c.bateu)c.p.y=c.ate.y+.3*abs(sin(c.t*9))*max(0,1-c.t*1.6)
      }
      if(c.fase!=='foi'&&!(c.fase==='voa'&&c.t<0))frota.poe(c)
    }
    for(let i=carros.length-1;i>=0;i--)if(carros[i].fase==='foi'&&!carros[i].ronda)carros.splice(i,1)
  }
  function bateu(m,h,duro){
    if(m.morta||o.fase!=='imas')return
    m.vida-=h;m.treme=1;const q=motor.position,p=V(m.foe.p.x,q.y+1.1,m.foe.p.z);p.add(V(q.x-p.x,0,q.z-p.z).normalize().multiplyScalar(1.3));fight.ganchos.flash(p,duro?1.1:.7);fight.ganchos.pop(p,['CLANG!','TOIN!','BLÉM!','PÁ!'][floor(random()*4)]);som('clang');som(duro?'heavy':'hit',1);suit.shatter(p,duro?8:4,5,m.p.y);ctx.brawlFeel?.(duro)
    // So many for what is left of it: the rest come off.
    const cabe=ceil(max(0,m.vida)/VIDA*VAGAS.length)-1,l=presos(m).sort((x,y)=>y.vaga-x.vaga);while(l.length>max(0,cabe))solta(l.shift())
    if(m.vida<=0)quebra(m)
  }
  function quebra(m){
    m.morta=true;m.cai=.001;m.foe.mode='gone';m.solido?.away();m.luz.apaga();F.some(m.guardas??[]);for(const c of presos(m))solta(c)
    const p=V(m.p.x,m.p.y+2.8,m.p.z);fight.devagar?.(.9);som('scrap');som('boom',1);som('estrondo');fight.ganchos.flash(p,2.4);fight.ganchos.pop(p,'QUEBROU!');suit.shatter(p,26,12,m.p.y);ctx.quebra?.nuvem?.(p.clone(),2.4,1,V(0,1,0),.6);for(let k=0;k<4;k++)suit.ring(p.clone(),4+3.2*k,.5+.14*k,[2.2,1.0,.5],k%2===0);ctx.brawlFeel?.(true)
    const n=faltam(),bruna=lideres.fala('bruna')
    if(n===2)radio.fala(bruna,['Boa! Os carros voltaram pro chão! Faltam 2!'],{entra:false})
    else if(n===1)radio.fala('therezinha',['Isso! Só falta um ímã!',['magnetao','Meu ímã, não! Eu comprei parcelado!']],{entra:false})
    else{o.fase='corre';radio.fala('magnetao',['Ah, é? Então agora eu vou puxar o seu QG INTEIRO!',['therezinha','Ele está vindo pra cá! Volte pro QG, rápido!']],{entra:false});som('quake')}
  }
  // --- Round his head -------------------------------------------------------------
  function chamaCarros(n){
    const c0=qg.lugares.centro,ja=new Set(carros.map(c=>c.id)),l=frota.perto({x:c0.x,z:c0.z,y:-19.2},120,24).filter(i=>!ja.has(i));let k=0
    for(const id of l){if(k>=n)break;const c=frota.pega(id);if(!c)continue;Object.assign(c,{fase:'sobe',ronda:true,t:-.18*k,T:1.6,de:c.p.clone(),q0:c.q.clone(),n:ronda++,rumo:random()*6.28});carros.push(c);k++}
    if(k){som('ima');fight.ganchos.pop(V(c0.x,c0.y+3,c0.z),'VENHAM!')}
  }
  const emRonda=()=>carros.filter(c=>c.fase==='ronda')
  function rodeia(c){
    const m=duelo.chefe?.p??qg.lugares.centro,w=t*1.25+c.n*2.4,r=5.0+.5*sin(c.n*1.7);a.set(m.x+r*sin(w),m.y+4.3+.55*sin(t*1.9+c.n),m.z+r*cos(w));q1.setFromEuler(eul.set(.25*sin(t*1.3+c.n),w+PI/2,.3*cos(t*1.1+c.n)))
    if(c.fase==='sobe'){if(c.t<0)return;const k=min(1,c.t/c.T);c.p.lerpVectors(c.de,a,suave(k));c.p.y+=7*sin(k*PI);c.q.copy(c.q0).slerp(q1,k);if(k>=1)c.fase='ronda'}else{c.p.copy(a);c.q.copy(q1)}
  }
  // One of those comes down on the mark he has made.
  function joga(p,T0){const l=emRonda();if(!l.length)return false;const c=l.sort((x,y)=>x.p.distanceToSquared(p)-y.p.distanceToSquared(p)).at(-1);Object.assign(c,{fase:'cai',t:0,T:T0,de:c.p.clone(),q0:c.q.clone(),ate:p.clone()});return true}

  function passo(dt){
    t+=dt
    if(o.fase==='aviso'){busca.passo();if(pode&&busca.pronto){if(busca.r.length)monta();else o.acabou=true}return}
    for(const m of as){
      const g=m.g;if(!g.visible)continue;m.treme=max(0,m.treme-dt*4)
      if(m.cai){m.cai+=dt;const k=min(1,m.cai/1.1);g.rotation.z=1.45*k*k;g.position.y=m.p.y-.5*k;g.scale.setScalar(max(.01,1-max(0,m.cai-1.2)*1.6));if(m.cai>1.85)g.visible=false;continue}
      g.position.set(m.p.x+sin(t*70)*.06*m.treme,m.p.y,m.p.z+cos(t*61)*.06*m.treme);g.rotation.z=.03*m.treme*sin(t*50)
    }
    passaCarros(dt)
    if(o.fase==='imas'){
      if((raio-=dt)<0){raio=.12+.22*random();const m=as[floor(random()*as.length)];if(!m.morta&&F.longe(m.p)<130){const s=sin(m.yaw),k=cos(m.yaw);fight.inva?.relampago?.(V(m.p.x-1.55*k,m.p.y+6.4,m.p.z+1.55*s),V(m.p.x+1.55*k,m.p.y+6.4,m.p.z-1.55*s),.06,.16,0xff9a6a)}}
      const olha=(giro-=dt)<0;if(olha)giro=.22
      for(const m of as){
        if(m.morta)continue
        if(!fight.foes.includes(m.foe)){m.foe.mode='stand';fight.foes.push(m.foe)}
        const d=F.longe(m.p)
        if(!m.puxou&&d<70){m.puxou=true;som('ima');frota.perto(m.p,48,5).forEach((id,i)=>atrai(m,id,.28*i))}
        // Whoever drives by is had as well.
        else if(olha&&m.puxou&&d<120&&presos(m).length<ceil(m.vida/VIDA*VAGAS.length))for(const id of frota.perto(m.p,13,1)){atrai(m,id);break}
        if(!m.guardas&&d<30){m.guardas=F.guardas(m.p,GUARDAS[min(2,as.length-faltam())],6.4);fight.tell('Quebre o ímã gigante!',2.2)}
        if(m.guardas&&d>100){F.some(m.guardas);m.guardas=null}
      }
    }else if(o.fase==='corre'){
      const c=qg.lugares.centro,d=F.longe(c);lideres.fora(true)
      if(d<30&&!radio.aberto||d<20){o.fase='chefe';som('quake');duelo.comeca();chamaCarros(6)}
    }else if(o.fase==='chefe'){
      const r=duelo.passo(dt),c=duelo.chefe
      if(r==='luta'&&c&&!emRonda().length&&!carros.some(e=>e.fase==='sobe')&&(o.volta=(o.volta??3)-dt)<0){o.volta=9;chamaCarros(5)}
      if(r==='venceu'){o.fase='vitoria';caiu=0;for(const e of carros)if(e.ronda&&e.fase!=='foi'){ctx.quebra?.nuvem?.(e.p.clone(),.9,.8,V(0,1,0),.5);e.fase='foi';e.matrix.makeScale(0,0,0)}const k=qg.lugares.centro;F.fogos(V(k.x,k.y,k.z),20);som('cheer')}
      else if(r==='longe'){o.fase='corre';for(const e of [...carros])if(e.ronda){frota.devolve(e);carros.splice(carros.indexOf(e),1)}}
    }else if(o.fase==='vitoria'){caiu+=dt;duelo.amigo?.passo(dt);if(caiu>2.2&&!o.pronto&&(motor.action.mode==='ground'||caiu>7)){o.pronto=true;vence(o)}}
    else if(o.fase==='fim'){caiu+=dt;if(duelo.depois(dt,caiu))o.acabou=true}
  }
  function larga(){for(const m of as){F.some(m.guardas??[]);m.foe.mode='gone';const i=fight.foes.indexOf(m.foe);if(i>=0)fight.foes.splice(i,1);m.solido?.away();m.luz.fora();ctx.scene.remove(m.g)}frota.fora();carros.length=0;duelo.larga();geo.dispose();mat.dispose()}
  void game
  return Object.defineProperties(o,Object.getOwnPropertyDescriptors({comeca,passo,larga,vai(){pode=true},get as(){return as},get carros(){return carros},get chefe(){return duelo.chefe},get amigo(){return duelo.amigo},fim(){o.fase='fim';caiu=0},
    alvo(){if(o.fase==='imas'){let m=null,d=1e9;for(const e of as)if(!e.morta){const l=F.longe(e.p,false);if(l<d){d=l;m=e}}return m&&{x:m.p.x,z:m.p.z,y:m.p.y,alto:7.6}}if(o.fase==='corre'||o.fase==='chefe'){const c=duelo.chefe&&fight.foes.includes(duelo.chefe)?duelo.chefe.p:qg.lugares.centro;return {x:c.x,z:c.z,y:c.y}}return null},
    outros:()=>o.fase==='imas'?as.filter(m=>!m.morta).map(m=>({x:m.p.x,y:m.p.y,z:m.p.z,alto:7.6})):[],
    faixa(){return o.fase==='imas'?{texto:'Quebre os ímãs gigantes',de:as.length,sim:as.length-faltam()}:o.fase==='corre'?{texto:'Volte pro QG!'}:o.fase==='chefe'?{texto:'Derrote o Magnetão!'}:null}}))
}
