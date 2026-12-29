// The mission of Vida Nova: Rainha Vespa has flown off with the four seeds of
// light. They are found about Shibuya, each with those who guard it, and go
// round the hero, shining, until all four are together; at the garden she
// wants them back; and then each is set in its pot, and grows.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {arvoreta} from '../../places/qg/comum.js'
import {V,naCalcada} from './ferramentas.js'
const {sin,cos,PI,min,max,random}=Math
const SITIOS=[[42.5,13.66,-42.5],[-74.5,11.62,-30.5],[-2.5,-.4,71.5],[-58,-19.2,-60]],CORES=[[1.9,1.5,.35],[.55,1.9,.75],[1.9,.7,1.25],[.6,1.35,2.0]],TONS=[0xffe07a,0x9af5b0,0xffb0d8,0xa8dcff]
const GUARDAS=[['verde','polvo'],['verde','verde','polvo'],['polvo','bruto'],['verde','bruto','polvo']]
export function sementes(F,{radio,qg,parceiro,lideres,vence,vezes=0,forte=c=>c}){
  const {ctx,game,motor,fight,suit,som}=F,o={id:'sementes',alianca:'vida',fase:'',pronto:false}
  let t=0,chefe=null,amigo=null,disse=false,caiu=0,plantando=null
  // The first time they are where they always were; after that, anywhere.
  let n0=0;const outros=vezes?F.sitios({n:4,centro:qg,de:40,ate:190,longe:50,serve:(L,G)=>++n0%2&&G.topo-L.RUA<44?F.telhado(1.6)(L,G):naCalcada(L,G)}):null
  const brilho=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffffb0');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
  const pele=ctx.material({name:'Sementes de luz',side:T.DoubleSide,dynamic:true})
  const grao=cor=>{const b=new Batch();b.sphere(0,0,0,.24,.34,.24,{color:cor,kind:'plain',glow:1.1},14,10).rod([0,.30,0],[.03,.50,0],.035,{color:0x6fd08a,kind:'leaf',glow:.4},6,.02);for(const s of [-1,1])b.sphere(.03+s*.13,.55,0,.14,.045,.075,{color:0x8fe06a,kind:'leaf',glow:.5},8,5);return b.geometry(true)}
  const L=SITIOS.map(([x,y,z],i)=>{
    const g=new T.Group(),m=new T.Mesh(grao(TONS[i]),pele),s=new T.Sprite(new T.SpriteMaterial({map:brilho,color:TONS[i],transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.75}));m.frustumCulled=false;s.scale.setScalar(2.4);g.add(m,s);g.name='Semente de luz';g.visible=false;ctx.scene.add(g)
    return {i,p:V(x,y,z),g,s,luz:F.facho(CORES[i]),guardas:null,pega:false,plantada:false,puxa:0,vaso:qg.vasos[i],arvore:null,cresce:0}
  })
  const faltam=()=>L.filter(s=>!s.pega).length,sobram=()=>L.filter(s=>!s.plantada).length
  function comeca(){o.fase='aviso';return ()=>{som('zumbido',1);const q=motor.position;for(let i=0;i<5;i++)setTimeout(()=>{suit.ring(V(q.x+(random()-.5)*16,q.y+4+5*random(),q.z+(random()-.5)*16),3,.5,CORES[i%4],true);som('zap')},i*180)}}
  function busca(){o.fase='busca';for(let i=0;i<50&&outros&&!outros.pronto;i++)outros.passo(8);if(outros?.r.length===4)outros.r.forEach((s,i)=>L[i].p.copy(s.p));for(const s of L){const u=motor.below(s.p.x,s.p.y+4,s.p.z,9);if(u)s.p.y=u.y;s.g.position.set(s.p.x,s.p.y+1.5,s.p.z);s.g.visible=true;s.luz.em(s.p)}}
  function pegou(s){
    s.pega=true;s.luz.apaga();F.anel(V(s.g.position.x,s.g.position.y-1,s.g.position.z),CORES[s.i]);som('sinos');som('viva',0,1);const n=faltam(),raf=lideres.fala('rafael')
    if(n===3)radio.fala('higinex',['Achou uma! Olha como ela brilha! Faltam 3!'],{entra:false})
    else if(n===2)radio.fala(raf,['Metade já foi! Você é fera!'],{entra:false})
    else if(n===1)radio.fala('higinex',['Só falta uma! Siga a luz!'],{entra:false})
    else{o.fase='corre';disse=false;radio.fala('vespa',['BZZZ! Devolve as MINHAS sementes!',['higinex','A Rainha Vespa está no nosso jardim! Corre pra cá!']],{entra:false})}
  }
  // One knee on the ground, and it is in the earth.
  function planta(s){
    plantando={s,t:0};s.plantada=true;s.de=s.g.position.clone();motor.velocity.set(0,0,0);som('suit')
  }
  function broto(s){
    const b=new Batch(),flor=[[0xffe07a,0xfff6c8],[0xc8ffd0,0xffffff],[0xf59ac0,0xffd6ea],[0xa8dcff,0xffffff]][s.i];arvoreta(b,0,0,0,1.25,{flor,alto:1.25,raio:1.0,cores:[0x4f9a44,0x67b254,0x85c86a]});for(let k=0;k<9;k++){const a=k*2.4,r=.55+.35*((k*7)%5)/5;b.sphere(r*cos(a),1.7+.9*((k*5)%7)/7,r*sin(a),.09,.12,.09,{color:TONS[s.i],kind:'plain',glow:1.2},7,5)}
    const m=new T.Mesh(b.geometry(true),pele);m.position.set(s.vaso.x,s.vaso.y-.05,s.vaso.z);m.scale.setScalar(.01);m.castShadow=true;m.frustumCulled=false;m.name='Árvore de luz';ctx.scene.add(m);(qg.crescidas??=[])[s.i]=m;s.arvore=m;s.cresce=0
  }
  function passo(dt){
    t+=dt;const q=motor.position;if(o.fase==='aviso')outros?.passo()
    if(o.fase==='busca'){
      for(const s of L){
        if(s.pega)continue
        const g=s.g,d=F.longe(s.p);g.position.y=s.p.y+1.5+.2*sin(t*2+s.i);g.rotation.y+=dt*1.4;s.s.material.opacity=.65+.2*sin(t*4+s.i)
        if(!s.guardas&&d<25){s.guardas=F.guardas(s.p,GUARDAS[min(3,4-faltam())],4.2,[.5,1.8,.4]);fight.tell('Uma semente de luz!',2)}
        if(s.guardas&&d>95){F.some(s.guardas);s.guardas=null}
        // While there is anybody by it, it is not to be had.
        if(!s.guardas||F.vivos(s.guardas).length){if(s.guardas&&d<3.4&&!s.disse){s.disse=true;fight.tell('Derrote os guardas primeiro!',2)}continue}
        if(d<6){s.puxa+=dt;g.position.lerp(V(q.x,q.y+1.2,q.z),1-Math.exp(-7*dt*min(1,s.puxa*3)));if(g.position.distanceTo(V(q.x,q.y+1.2,q.z))<1.1||s.puxa>1){pegou(s);break}}
      }
    }else if(o.fase==='corre'){
      lideres.fora(true);const c=qg.lugares.centro;if(F.longe(c)<26&&!radio.aberto||F.longe(c)<17){o.fase='chefe';disse=false;const p=V(c.x,c.y+2.5,c.z);som('zumbido',1);chefe=forte(fight.inva.vilao('vespa',p));amigo=parceiro.chama()}
    }else if(o.fase==='chefe'){
      if(amigo?.pronto&&amigo.modo==='espera'){const v=qg.lugares.viceFora;amigo.p.set(v.x,v.y,v.z);amigo.yaw=v.yaw;amigo.modo='luta';lideres.vice(false);parceiro.diz(amigo,'Deixa que eu te ajudo!',2.4)}
      amigo?.passo(dt);if(!disse&&chefe&&chefe.hp<chefe.cheio*.5){disse=true;parceiro.diz(amigo,'Ela tá cansando!',2.2)}
      const fora=!fight.foes.includes(chefe)||chefe.mode==='gone'
      if(fora&&chefe.hp<=0){o.fase='planta';disse=false;if(amigo)amigo.modo='festa';caiu=0;som('cheer');for(const s of L)s.luz.em(s.vaso);setTimeout(()=>o.fase==='planta'&&radio.fala('higinex',['Ela foi embora! Agora plante as 4 sementes nos vasos de ouro!'],{presenca:true,alegre:true}),1300)}
      else if(fora){chefe=null;amigo?.solta();amigo=null;o.fase='corre';lideres.vice(true)}
    }else if(o.fase==='planta'){
      caiu+=dt;amigo?.passo(dt);if(amigo&&caiu>4&&amigo.modo==='festa'){amigo.solta();amigo=null;lideres.vice(true)}
      if(plantando){
        const {s}=plantando;plantando.t+=dt;const k=min(1,plantando.t/1.0);s.g.position.lerpVectors(s.de,V(s.vaso.x,s.vaso.y+.1,s.vaso.z),k*k*(3-2*k));s.g.position.y+=sin(k*PI)*.9;s.g.scale.setScalar(.46+.5*sin(k*PI))
        if(plantando.t>1.15){s.g.visible=false;s.luz.apaga();broto(s);F.anel(V(s.vaso.x,s.vaso.y,s.vaso.z),CORES[s.i],2.6);som('sinos');som('quebracristal');plantando=null;const n=sobram();if(n)fight.tell(n===1?'Falta uma!':`Faltam ${n}!`,1.6)
          if(!n){o.fase='vitoria';caiu=0;som('cheer');const c=qg.lugares.centro;F.fogos(V(c.x,c.y,c.z),22,8);ctx.nevar?.petalas?.();}}
      }else{let m=null,d=2.6;for(const s of L)if(!s.plantada){const l=Math.hypot(q.x-s.vaso.x,q.z-s.vaso.z);if(l<d&&Math.abs(q.y-s.vaso.y)<2.4){d=l;m=s}}if(m&&motor.action.mode==='ground')planta(m)}
    }else if(o.fase==='vitoria'){caiu+=dt;if(caiu>2.4&&!o.pronto&&(motor.action.mode==='ground'||caiu>7)){o.pronto=true;vence(o)}}
    else if(o.fase==='fim'){caiu+=dt;amigo?.passo(dt);if(caiu>5)o.acabou=true}
    // Those in hand go round the hero, one after another.
    let n=0;for(const s of L)if(s.pega&&!s.plantada){const a=t*1.7+s.i*PI/2,alto=game.actor?.tall??1,alvo=V(q.x+.62*sin(a),q.y+1.95*alto+.42+.08*sin(t*2.3+s.i),q.z+.62*cos(a));s.g.position.lerp(alvo,1-Math.exp(-11*dt));s.g.rotation.y+=dt*2;s.g.scale.setScalar(.46);s.s.material.opacity=.42;n++}
    for(const s of L)if(s.arvore&&s.cresce<1){s.cresce=min(1,s.cresce+dt/1.7);const k=s.cresce,e=1+2.2*(k-1)**3+1.2*(k-1)**2;s.arvore.scale.setScalar(max(.01,e))}
    void n
  }
  const olha=()=>plantando?{kind:'planta',u:min(1,plantando.t/1.15),side:1,aim:V(plantando.s.vaso.x-motor.position.x,0,plantando.s.vaso.z-motor.position.z).normalize(),w:1,phase:0}:null
  function larga(){for(const s of L){F.some(s.guardas??[]);s.luz.fora();ctx.scene.remove(s.g)}if(chefe&&fight.foes.includes(chefe)){chefe.mode='gone';chefe.age=1;fight.ganchos.bar?.(false)}amigo?.solta();amigo=null;lideres.vice(true)}
  return Object.defineProperties(o,Object.getOwnPropertyDescriptors({comeca,passo,larga,vai:busca,pose:olha,get L(){return L},get chefe(){return chefe},get amigo(){return amigo},fim(){o.fase='fim';caiu=0},
    alvo(){if(o.fase==='busca'){let m=null,d=1e9;for(const s of L)if(!s.pega){const l=F.longe(s.p,false);if(l<d){d=l;m=s}}return m&&{x:m.p.x,z:m.p.z,y:m.p.y}}if(o.fase==='corre'||o.fase==='chefe'){const c=chefe&&fight.foes.includes(chefe)?chefe.p:qg.lugares.centro;return {x:c.x,z:c.z,y:c.y}}if(o.fase==='planta'){let m=null,d=1e9;for(const s of L)if(!s.plantada){const l=Math.hypot(motor.position.x-s.vaso.x,motor.position.z-s.vaso.z);if(l<d){d=l;m=s}}return m&&{x:m.vaso.x,z:m.vaso.z,y:m.vaso.y}}return null},
    outros:()=>o.fase==='busca'?L.filter(s=>!s.pega).map(s=>({x:s.p.x,y:s.p.y,z:s.p.z})):[],
    faixa(){return o.fase==='busca'?{texto:'Sementes de luz',de:4,sim:4-faltam()}:o.fase==='corre'?{texto:'Volte pro jardim!'}:o.fase==='chefe'?{texto:'Derrote a Rainha Vespa!'}:o.fase==='planta'?{texto:'Plante as sementes',de:4,sim:4-sobram()}:null}}))
}
