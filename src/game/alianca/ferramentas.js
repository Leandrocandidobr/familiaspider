// What both missions of the alliances are made with: robots called to a
// place, rings of light, fireworks, a beam over where to go, the city's hour.
import * as T from 'three'
import {sounds} from '../brawl/sounds.js'
const {sin,cos,hypot,max,min,random,PI}=Math
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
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
  void cos;void min
  return {ctx,game,motor,fight,suit,som,longe,guardas,vivo,vivos,some,anel,fogos,facho,passo,nome:()=>game.playing}
}
