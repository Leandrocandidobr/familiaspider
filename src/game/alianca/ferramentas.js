// What both missions of the alliances are made with: robots called to a
// place, rings of light, fireworks, a beam over where to go, the city's hour.
import * as T from 'three'
import {sounds} from '../brawl/sounds.js'
const {sin,cos,hypot,max,min,random,PI}=Math
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// Open pavement before a building, with nothing over it.
export function naCalcada(L,G){
  for(const u of [G.u0,G.u0+3,G.u0-3])for(const d of [min(G.fundo-1.3,2.8),2.2]){const [x,z]=L.frente(G,u,d),y=L.aberto(x,z);if(y==null)continue;let ok=true;for(let k=0;k<6&&ok;k++){const w=k*PI/3;ok=L.firme(x+1.1*sin(w),z+1.1*cos(w))!=null}if(ok)return {...G,p:V(x,y,z)}}
  return null
}
const ALIENS=new Set(['verde','polvo','bruto'])
export function ferramentas({ctx,game}){
  const motor=game.motor,fight=game.fight,suit=game.suit,som=(n,...a)=>ctx.brawlSound?.(sounds[n](...a))
  const longe=(p,y=true)=>{const q=motor.position;return hypot(q.x-p.x,q.z-p.z,y?max(0,Math.abs(q.y-p.y)-3):0)}
  // Those who guard a place, round it, each where there is ground.
  function guardas(p,kinds,raio=4.6,cor=[1.8,.7,.3]){
    const out=[];kinds.forEach((kind,i)=>{
      const w=i/kinds.length*2*PI+random()*.5;let x=p.x+raio*sin(w),z=p.z+raio*cos(w),u=motor.below(x,p.y+2.4,z,4);if(!u||!motor.clear(x,u.y+.02,z)){x=p.x+1.6*sin(w);z=p.z+1.6*cos(w);u=motor.below(x,p.y+2.4,z,4)}
      const q=V(x,(u?.y??p.y)+(kind==='voador'?4:0),z);suit.ring(q.clone().setY((u?.y??p.y)+.1),2,.4,cor);const f=ALIENS.has(kind)&&fight.inva?.feito?fight.inva.feito(kind,q):fight.recruit(q,null,false,ALIENS.has(kind)?'sucata':kind);if(f)out.push(f)
    });som('alert');return out
  }
  const vivo=f=>fight.foes.includes(f)&&f.mode!=='gone'&&fight.alive(f),vivos=l=>l.filter(vivo)
  const some=l=>{for(const f of l)if(!f.remote&&fight.foes.includes(f)){f.mode='gone';f.age=1}}
  const anel=(p,cor=[2,1.5,.4],r=3)=>{for(let i=0;i<3;i++)suit.ring(p.clone().setY(p.y+.1+i*.9),r-.5*i,.5+.12*i,cor)}
  const CORES=[[2.2,.7,.4],[.5,1.6,2.2],[2.1,1.7,.4],[1.6,.5,2],[.5,2,.8]]
  let festa=null
  const fogos=(p,n=16,alto=11)=>{festa={p:p.clone(),n,alto,t:0}}
  // The beam over what is to be reached: one shape, many of them.
  const forma=new T.CylinderGeometry(.9,1.3,90,18,1,true).translate(0,45,0),luzes=[]
  function facho(cor){
    const m=new T.ShaderMaterial({name:'Facho da missão',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},cor:{value:new T.Color(...cor)}},vertexShader:'varying vec2 q;varying float d;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);d=smoothstep(5.,26.,distance(p.xz,cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:'uniform float t;uniform vec3 cor;varying vec2 q;varying float d;void main(){float a=(.12+.88*d)*(1.-q.y)*(1.-q.y)*(.7+.3*sin(q.y*50.-t*5.));gl_FragColor=vec4(cor*a*.6,1.);}'}),o=new T.Mesh(forma,m);o.frustumCulled=false;o.renderOrder=4;o.visible=false;o.name='Facho da missão';o.userData.dynamic=true;ctx.scene.add(o);luzes.push(o)
    return {o,em(p){o.position.set(p.x,p.y,p.z);o.visible=true},apaga(){o.visible=false},fora(){ctx.scene.remove(o);m.dispose();luzes.splice(luzes.indexOf(o),1)}}
  }
  let t=0
  function passo(dt){
    t+=dt;for(const o of luzes)o.material.uniforms.t.value=t
    if(festa&&(festa.t-=dt)<0){festa.t=.32;festa.n--;const p=festa.p;suit.ring(V(p.x+(random()-.5)*24,p.y+festa.alto+8*random(),p.z+(random()-.5)*24),4,.75,CORES[festa.n%5],true);som('boom',.22);if(festa.n<=0)festa=null}
  }
  // Places about a point for a mission, `longe` metres from one another and
  // other ones every time: a few candidates looked at whenever `passo` is
  // called. `serve(L,G)`: {p} from the front of a building, or nothing.
  function sitios({n,centro,de=40,ate=170,longe:entre=60,alto=[3,300],largura=5,serve}){
    const r=[];let q=null,volta=0
    return {r,get pronto(){return r.length>=n||volta>5},passo(quantos=5){
      const L=ctx.chamados?.L;if(!L||r.length>=n||volta>5)return
      q??=L.procura({de:volta?20:de,ate:ate+50*volta,alto,largura,centro:V(centro.x,0,centro.z),tentativas:240,serve:G=>{const s=serve(L,G);return s&&r.every(o=>hypot(o.p.x-s.p.x,o.p.z-s.p.z)>entre-9*volta)?s:null}})
      const s=q.passo(quantos);if(s){r.push(s);q=null}else if(q.fim){q=null;volta++}
    }}
  }
  // A roof with room to stand something on: flat, near its edge, over the street.
  const telhado=(raio=2.3)=>(L,G)=>{
    for(const d of [-3.2,-4.6,-6])for(const k of [0,3,-3]){const [x,z]=L.frente(G,k,d),u=motor.below(x,G.topo+3,z,4.5);if(!u||!motor.clear(x,u.y+.05,z))continue
      let ok=true;for(let i=0;i<8&&ok;i++){const w=i*PI/4,v=motor.below(x+raio*sin(w),u.y+1,z+raio*cos(w),1.6);ok=!!v&&Math.abs(v.y-u.y)<.25}if(ok)return {...G,p:V(x,u.y,z)}}
    return null
  }
  // Cars out of the traffic for a while, each drawn where its matrix says,
  // and what stood where they were parked let through.
  function frota(){
    const l=[],um=V(1,1,1),up=V(0,1,0),e=V()
    const poe=o=>{o.matrix.compose(o.p,o.q,um)}
    return {l,poe,
      pega(id){
        const C=ctx.cars;if(!C||C.junk.has(id))return null;const o={id,p:C.at(id,V()).clone(),q:new T.Quaternion().setFromAxisAngle(up,C.heading(id)),tam:C.size(id),matrix:new T.Matrix4(),roll:0,corpos:[],missao:true}
        for(const s of motor.geo.query(o.p.x-2.6,o.p.z-2.6,o.p.x+2.6,o.p.z+2.6,[],o.p.y-1,o.p.y+4))if(s.tag==='parked'&&s.player&&(s.x-o.p.x)**2+(s.z-o.p.z)**2<4){s.player=s.camera=false;o.corpos.push(s)}
        poe(o);C.junk.set(id,o);l.push(o);return o
      },
      // The nearest of them to a point, small ones, parked or not.
      perto(p,raio,n,serve=()=>true){
        const C=ctx.cars,r=[];if(!C)return r;for(let i=0;i<C.count();i++){if(C.junk.has(i))continue;C.at(i,e);const d=hypot(e.x-p.x,e.z-p.z);if(d>raio||Math.abs(e.y-p.y)>5)continue;const z=C.size(i),fundo=z.d??z.l??4.6;if(fundo<3||fundo>7||!serve(e))continue;r.push([d,i])}
        return r.sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])
      },
      // It stands there: something to bump into, until it goes.
      firma(o){const d=e.set(0,0,-1).applyQuaternion(o.q);o.solido?.away();o.solido=ctx.standing?.add({x:o.p.x,y:o.p.y+(o.tam.h??1.5)/2,z:o.p.z,w:o.tam.w??1.9,h:o.tam.h??1.5,d:o.tam.d??o.tam.l??4.6,yaw:Math.atan2(d.x,d.z),tag:'prop',grip:false})??null},
      devolve(o){o.solido?.away();o.solido=null;for(const s of o.corpos)s.player=s.camera=true;if(ctx.cars?.junk.get(o.id)===o)ctx.cars.junk.delete(o.id);const i=l.indexOf(o);if(i>=0)l.splice(i,1)},
      fora(){for(const o of [...l])this.devolve(o)}
    }
  }
  // The last fight, at the headquarters: a villain, and somebody at the hero's
  // side. `passo` says 'luta', 'venceu', or 'longe' when the hero has left.
  function duelo({vilao,forte=c=>c,qg,parceiro,lideres,entra='Vamos juntos!',meio='Tá quase! Não para!',alto=0,ajeita=()=>{}}){
    let chefe=null,amigo=null,disse=false
    const l=qg.lugares,solta=()=>{amigo?.solta();amigo=null;lideres.vice(true)}
    return {get chefe(){return chefe},get amigo(){return amigo},
      comeca(){const c=l.centro;chefe=forte(fight.inva.vilao(vilao,V(c.x,c.y+alto,c.z)));disse=false;ajeita(chefe);amigo=parceiro.chama()},
      passo(dt){
        if(amigo?.pronto&&amigo.modo==='espera'){const q=l.viceFora;amigo.p.set(q.x,q.y,q.z);amigo.yaw=q.yaw;amigo.modo='luta';lideres.vice(false);parceiro.diz(amigo,entra,2.4)}
        amigo?.passo(dt);if(!chefe)return 'longe';if(!disse&&chefe.hp<chefe.cheio*.5){disse=true;parceiro.diz(amigo,meio,2.2)}
        if(fight.foes.includes(chefe)&&chefe.mode!=='gone')return 'luta'
        if(chefe.hp<=0){if(amigo)amigo.modo='festa';return 'venceu'}
        chefe=null;solta();return 'longe'
      },
      // After it: they cheer for a while, and go when nobody is speaking.
      depois(dt,t){amigo?.passo(dt);if(amigo&&t>7&&amigo.modo==='festa'&&!lideres.falando){amigo.modo='sai';amigo.saindo=0}if(amigo?.fora||t>16){solta();return true}return !amigo&&t>3},
      larga(){if(chefe&&fight.foes.includes(chefe)){chefe.mode='gone';chefe.age=1;fight.ganchos.bar?.(false)}solta()}
    }
  }
  void cos;void min
  return {ctx,game,motor,fight,suit,som,longe,guardas,vivo,vivos,some,anel,fogos,facho,sitios,telhado,frota,duelo,passo,nome:()=>game.playing}
}
