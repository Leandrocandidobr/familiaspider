// The second mission of Vida Nova: Dona Nevasca has put Shibuya under snow, and
// four people are shut up in blocks of ice about the city. Each that is broken
// open thaws the street round it; and then she is met in the garden. With her
// gone the sun comes back, and the snow goes from there outward.
import * as T from 'three'
import {V,naCalcada} from './ferramentas.js'
const {sin,cos,PI,min,max,random,hypot,floor}=Math,VIDA=9
const GUARDAS=[['sucata','sucata'],['sucata','salta','sucata'],['blindado','sucata'],['voador','sucata','blindado']],GELADO={skin:0xcfeaff,hair:0x7fc8f4,top:0x9fd6fa,legs:0x5fa8e0,shoes:0xffffff}
const PRESOS=[
  {corpo:'senhor',nome:'Seu Kenji',diz:'Brrr! Obrigado!',cores:{pele:0xf2ba8e,cabelo:0xdcdad8,cima:0xd8322a,seg:0xf4f1e8,baixo:0x3a3f35}},
  {corpo:'moca',nome:'Yumi',diz:'Meu sorvete congelou também!',cores:{pele:0xffdcc2,cabelo:0x17110f,cima:0xf2c21f,seg:0xf4f1e8,baixo:0x7a3f9a}},
  {corpo:'menino',nome:'Taro',diz:'Virei um picolé! Que legal!',cores:{pele:0xf2ba8e,cabelo:0x17110f,cima:0x2f8f55,seg:0xf4f1e8,baixo:0x2f4a74,leva:0xe2571c}},
  {corpo:'rapaz',nome:'Hiro',diz:'Eu só fui comprar um lámen!',cores:{pele:0xdc9c6c,cabelo:0x2a1c15,cima:0xe86fa0,seg:0xf4f1e8,baixo:0x22252c}}
]
// A block of ice as it was hewn: flat faces, light at their edges, and more
// cracks in it the more it was struck.
function bloco(){
  const g=new T.IcosahedronGeometry(1,1).toNonIndexed(),p=g.attributes.position;const jaz=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!jaz.has(k))jaz.set(k,.90+.22*random());const r=jaz.get(k);p.setXYZ(i,p.getX(i)*r*.92,max(-.86,p.getY(i)*r)*1.34,p.getZ(i)*r*.80)}g.computeVertexNormals();g.translate(0,1.15,0);return g
}
const gelo=t=>new T.ShaderMaterial({name:'Bloco de gelo',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t,racha:{value:0},bate:{value:0}},
  vertexShader:'uniform float bate,t;varying vec3 n,e,l;void main(){l=position;vec3 P=position*(1.+bate*.025*sin(t*60.+position.y*9.));vec4 w=modelMatrix*vec4(P,1.);n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float t,racha,bate;varying vec3 n,e,l;
    vec2 H(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.55);}
    float teia(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=g+H(i+g)-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
    void main(){float f=pow(1.-abs(dot(normalize(n),e)),1.5);vec2 q=abs(n.y)>.7?l.xz:abs(n.x)>abs(n.z)?l.zy:l.xy;
      float r=(1.-smoothstep(.0,.05,teia(q*2.2)))*smoothstep(0.,.3,racha)+(1.-smoothstep(.0,.035,teia(q*4.6+3.)))*smoothstep(.35,1.,racha),v=.5+.5*sin(l.y*3.+l.x*5.);
      float A=clamp(.26+.56*f+.75*r+.10*v+.3*bate,0.,.96);gl_FragColor=vec4(mix(vec3(.42,.74,1.0),vec3(1.05,1.10,1.15),clamp(f*.9+r+.25*v,0.,1.)),A);}`})

export function nevasca(F,{radio,qg,parceiro,lideres,vence,forte}){
  const {ctx,game,motor,fight,suit,som}=F,o={id:'nevasca',alianca:'vida',fase:'',pronto:false},u=ctx.u,sky=game.sky,K=()=>ctx.chamados?.K
  const busca=F.sitios({n:4,centro:qg,de:40,ate:190,longe:52,serve:naCalcada}),geo=[bloco(),bloco()],luzes=u.luzes.value
  let t=0,frio=0,quer=0,pode=false,caiu=0,sol=0;const L=[],duelo=F.duelo({vilao:'nevasca',forte,qg,parceiro,lideres,entra:'Bora esquentar isso aqui!',meio:'Ela tá derretendo!',alto:.4})
  const faltam=()=>L.filter(s=>!s.solto).length
  for(let i=0;i<4;i++)luzes[i].set(0,0,0,0)
  function comeca(){
    o.fase='aviso';return ()=>{quer=1;if(sky)sky.forca={night:0,day:1,rain:0};ctx.nevar?.(30);som('cristal');som('sopro',1);const q=motor.position;for(let i=0;i<6;i++)setTimeout(()=>{suit.ring(V(q.x+(random()-.5)*16,q.y+2+5*random(),q.z+(random()-.5)*16),3,.5,[.8,1.7,2.4],true);som('cristal',.7)},i*200)}
  }
  function monta(){
    o.fase='gelo';quer=1;if(sky)sky.forca={night:0,day:1,rain:0}
    busca.r.forEach((s,i)=>{
      const m=new T.Mesh(geo[i%2],gelo(u.time)),p=s.p.clone(),q=PRESOS[i%PRESOS.length],yaw=Math.atan2(s.n.x,s.n.z);m.position.copy(p);m.rotation.y=yaw+i*.9;m.frustumCulled=false;m.renderOrder=3;m.userData.dynamic=true;m.name='Bloco de gelo';ctx.scene.add(m)
      const quem=K()?.gente.novo({corpo:q.corpo,nome:q.nome,cores:q.cores,p:p.clone(),yaw,mov:'susto',olha:false})??null;if(quem)quem.ritmo=0
      const b={i,p,m,quem,q,vida:VIDA,luz:F.facho([.5,1.4,2.2]),guardas:null,solto:false,treme:0,derrete:0}
      b.solido=ctx.standing?.add({x:p.x,y:p.y+1.2,z:p.z,w:1.6,h:2.4,d:1.4,yaw,tag:'prop',grip:false})
      b.foe={giant:'gelo',boss:true,kind:'antena',p:V(p.x,p.y+1.0,p.z),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size:1.35,big:true,mode:'stand',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,hits:0,pose:null,folga:.8,colours:{top:new T.Color(0xbfe6ff),legs:new T.Color(0x7fc8f4)},chefe:{struck:(f,h,duro)=>bateu(b,h,duro)}}
      fight.foes.push(b.foe);b.luz.em(p);L.push(b)
    })
  }
  function bateu(b,h,duro){
    if(b.solto||o.fase!=='gelo')return
    b.vida-=h;b.treme=1;const q=motor.position,p=V(b.p.x,q.y+1.1,b.p.z);p.add(V(q.x-p.x,0,q.z-p.z).normalize().multiplyScalar(.9));fight.ganchos.flash(p,duro?1:.6);fight.ganchos.pop(p,['CRÉC!','TLIM!','CRÁS!','TREC!'][floor(random()*4)]);som('cristal',1);som(duro?'heavy':'hit',1);suit.shatter(p,duro?9:5,4.5,b.p.y);ctx.brawlFeel?.(duro)
    b.m.material.uniforms.racha.value=min(1,1-max(0,b.vida)/VIDA);if(b.vida<=0)quebra(b)
  }
  function quebra(b){
    b.solto=true;b.foe.mode='gone';b.solido?.away();b.m.visible=false;b.luz.apaga();F.some(b.guardas??[]);const p=V(b.p.x,b.p.y+1.1,b.p.z);fight.devagar?.(.6);som('quebracristal');som('sinos');fight.ganchos.flash(p,1.6);fight.ganchos.pop(p,'LIVRE!');suit.shatter(p,24,9,b.p.y);for(let k=0;k<3;k++)suit.ring(p.clone(),3+2.4*k,.45+.12*k,[.8,1.7,2.4],k%2===0)
    luzes[b.i].set(b.p.x,b.p.z,1,0);b.derrete=1;const g=b.quem;if(g){const k=K();g.ritmo=1;g.olha=true;k.gente.faz(g,'festa');g.humor=1;k.balao.diz(g,b.q.diz,()=>V(g.p.x,g.p.y+k.gente.alto(g)+.12,g.p.z),{tempo:3.6,icon:'coracao',longe:70});som('viva',0,1)}
    const n=faltam(),raf=lideres.fala('rafael')
    if(n===3)radio.fala('higinex',['Soltou um! Olha o gelo derretendo!'],{entra:false})
    else if(n===2)radio.fala(raf,['Metade já foi! Você é fera!'],{entra:false})
    else if(n===1)radio.fala('higinex',['Só falta uma pessoa! Corre lá!'],{entra:false})
    else if(!n){o.fase='corre';radio.fala('nevasca',['Quem ligou o aquecedor?! Agora eu vou congelar o seu jardim!',['higinex','A Dona Nevasca está no nosso jardim! Corre pra cá!']],{entra:false});som('sopro',1)}
  }
  function passo(dt){
    t+=dt;frio+=(quer-frio)*min(1,dt*(quer?.75:.5));u.gelo.value=frio<.004&&!quer?0:frio;if(quer)ctx.nevar?.(4)
    for(const b of L)if(b.derrete)luzes[b.i].z=b.derrete=min(46,b.derrete+dt*(9+b.derrete*.25))
    if(sol)luzes[3].z=sol=min(520,sol+dt*(24+sol*.6))
    if(o.fase==='aviso'){busca.passo();if(pode&&busca.pronto&&K()?.gente.pronto){if(busca.r.length)monta();else o.acabou=true}return}
    for(const b of L){b.treme=max(0,b.treme-dt*4);const U=b.m.material.uniforms;U.bate.value=b.treme;if(b.m.visible){b.m.position.set(b.p.x+sin(t*66)*.035*b.treme,b.p.y,b.p.z+cos(t*59)*.035*b.treme)}}
    if(o.fase==='gelo'){
      for(const b of L){
        if(b.solto)continue
        if(!fight.foes.includes(b.foe)){b.foe.mode='stand';fight.foes.push(b.foe)}
        const d=F.longe(b.p)
        if(!b.guardas&&d<24){b.guardas=F.guardas(b.p,GUARDAS[min(3,L.length-faltam())],4.4,[.7,1.6,2.4]);for(const f of b.guardas)for(const k in GELADO)f.colours?.[k]?.set(GELADO[k]);fight.tell('Quebre o gelo!',2)}
        if(b.guardas&&d>95){F.some(b.guardas);b.guardas=null}
      }
    }else if(o.fase==='corre'){
      const c=qg.lugares.centro;lideres.fora(true);if(F.longe(c)<26&&!radio.aberto||F.longe(c)<17){o.fase='chefe';som('sopro',1);som('cristal');duelo.comeca()}
    }else if(o.fase==='chefe'){
      const r=duelo.passo(dt);if(r==='venceu'){o.fase='vitoria';caiu=0;const c=qg.lugares.centro;luzes[3].set(c.x,c.z,1,0);sol=1;som('luz');som('cheer');F.fogos(V(c.x,c.y,c.z),20,8);setTimeout(()=>{if(o.fase==='vitoria'||o.fase==='fim')ctx.nevar?.petalas?.()},1600)}else if(r==='longe')o.fase='corre'
    }else if(o.fase==='vitoria'){caiu+=dt;duelo.amigo?.passo(dt);if(caiu>2.6&&!o.pronto&&(motor.action.mode==='ground'||caiu>7)){o.pronto=true;vence(o)}}
    else if(o.fase==='fim'){caiu+=dt;quer=0;if(duelo.depois(dt,caiu)&&frio<.03)o.acabou=true}
  }
  function larga(){
    quer=0;u.gelo.value=0;for(const q of luzes)q.set(0,0,0,0);if(sky)sky.forca=null
    for(const b of L){F.some(b.guardas??[]);b.foe.mode='gone';const i=fight.foes.indexOf(b.foe);if(i>=0)fight.foes.splice(i,1);b.solido?.away();b.luz.fora();ctx.scene.remove(b.m);b.m.material.dispose();if(b.quem){K()?.balao.cala(b.quem);b.quem.some=true}}
    duelo.larga();for(const g of geo)g.dispose()
  }
  void hypot
  return Object.defineProperties(o,Object.getOwnPropertyDescriptors({comeca,passo,larga,vai(){pode=true},get L(){return L},get chefe(){return duelo.chefe},get amigo(){return duelo.amigo},fim(){o.fase='fim';caiu=0;if(sky)sky.forca=null},
    alvo(){if(o.fase==='gelo'){let m=null,d=1e9;for(const b of L)if(!b.solto){const l=F.longe(b.p,false);if(l<d){d=l;m=b}}return m&&{x:m.p.x,z:m.p.z,y:m.p.y}}if(o.fase==='corre'||o.fase==='chefe'){const c=duelo.chefe&&fight.foes.includes(duelo.chefe)?duelo.chefe.p:qg.lugares.centro;return {x:c.x,z:c.z,y:c.y}}return null},
    outros:()=>o.fase==='gelo'?L.filter(b=>!b.solto).map(b=>({x:b.p.x,y:b.p.y,z:b.p.z})):[],
    faixa(){return o.fase==='gelo'?{texto:'Solte quem está no gelo',de:L.length,sim:L.length-faltam()}:o.fase==='corre'?{texto:'Volte pro jardim!'}:o.fase==='chefe'?{texto:'Derrote a Dona Nevasca!'}:null}}))
}
