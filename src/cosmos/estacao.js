// What was built between the worlds, and hangs there: the port of everybody
// (porto.js) and the fortress of the robots (forte.js). Each is a world to
// itself with a sheet of its own (carta.js), but there is no ball to it: from
// afar and from near it is the same thing that is drawn, here.
import * as T from 'three'
import {MUNDOS} from './mundos.js'
import {carta} from './carta.js'
import {marca} from './sombra.js'
import {DE_LONGE} from './delonge.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,exp,random,PI}=Math
// How far off its sheet takes over, lets go of a ship, and where it begins to be seen.
export const PERTO=5200,SAIU=6400,VISTA=9e4
// Those who pass by, on their way to somewhere else.
const PASSAM=[['argola','feira'],['flecha','leandro'],['besouro','bruna'],['cargueiro','outra'],['besouro','feira'],['flecha','jose']]

export function estacoes({cena,tinta,leve}){
  const a=V(),b=V(),q0=new T.Quaternion()
  const lista=Object.values(MUNDOS).filter(m=>m.estacao).map(m=>{const C=carta();C.poe(V(...m.pos),m.R,V(...m.centro),0);const q=C.giroSai(0,0);return {id:m.id,m,C,onde:V(...m.onde),cima:V(...m.centro),q,g:null,passam:[],d:1e18,t:0}})
  let frota=null,vez=0
  function monta(E){
    const g=E.g=new T.Group(),c=new T.Mesh(E.m.casco(),tinta.comum({nome:'Estação '+E.id}));g.name='Estação • '+E.id;c.customDepthMaterial=DE_LONGE;marca(c);E.casco=c;g.add(c);E.m.enfeita?.(g,{tinta,leve,frota,E});cena.add(g)
  }
  // On a straight line past it, from one end to the other.
  function rota(E,n){
    const w=random()*6.283,r=E.m.raio+130+random()*520,s=n.casco==='cargueiro'?34+10*random():70+70*random();n.d.set(cos(w),(random()-.5)*.16,-sin(w)).normalize();n.a.set(sin(w)*r,(random()-.35)*260,cos(w)*r);n.v=s;n.s=-3200;n.yaw=atan2(-n.d.x,-n.d.z);n.g.rotation.set(Math.asin(n.d.y),n.yaw,0,'YXZ')
  }
  function passeiam(E,dt){
    const quantos=E.m.passam?leve?1:E.m.passam:0
    while(E.passam.length<quantos){const [casco,cor]=PASSAM[vez++%PASSAM.length],c=frota.faz(casco,cor),n={c,g:c.g,casco,d:V(),a:V(),v:0,s:0,yaw:0};c.forca.value=.9;rota(E,n);n.s=-3200+6400*random();E.g.add(c.g);E.passam.push(n)}
    for(const n of E.passam){n.s+=n.v*dt;if(n.s>3200)rota(E,n);n.g.position.copy(n.a).addScaledVector(n.d,n.s);n.g.visible=!E.alarme}
  }
  return {lista,acha:id=>lista.find(E=>E.id===id)??null,
    pronta(f){frota=f},
    // The nearest of them, and how far it is (`d`).
    perto(p){let E=null;for(const o of lista){o.d=o.onde.distanceTo(p);if(!o.sumiu&&(!E||o.d<E.d))E=o}return E},
    // `eu`: the world whose sheet they are on, if they are on one; `p`: where the ship is, in space.
    segue(dt,eu,p){
      for(const E of lista){
        // What was blown up is put together again, as such things are.
        if(E.sumiu&&(E.volta-=dt)<=0)E.sumiu=false
        const aqui=eu===E.m,ve=!E.sumiu&&(aqui||!eu&&E.onde.distanceTo(p)<VISTA);if(ve&&!E.g)monta(E);if(E.g)E.g.visible=ve;if(!ve)continue
        if(aqui){E.g.position.set(0,0,0);E.g.quaternion.copy(q0)}else{E.g.position.subVectors(E.onde,p);E.g.quaternion.copy(E.q)}
        E.t+=dt;passeiam(E,dt);E.m.move?.(E,dt)
      }
    },
    // Out of the walls of it: `p` is moved (on its own sheet), and `n` told which way; how deep it was, or 0.
    barra(m,p,r,n){
      const f=hypot(p.x,p.z);let fundo=0;const tira=(x,y,z,q)=>{if(q>fundo){fundo=q;n.set(x,y,z)}}
      // The body, round, under the deck.
      const l=m.perfil;if(p.y<-1&&p.y>l.at(-1)[0]-r)for(let i=1;i<l.length;i++){const [y0,r0]=l[i-1],[y1,r1]=l[i];if(p.y>y0||p.y<y1)continue;const R=r1+(r0-r1)*(p.y-y1)/(y0-y1);if(f<R+r)tira(p.x/(f||1),0,p.z/(f||1),R+r-f);break}
      for(const [R,y,k] of m.aneis??[]){const d=f-R,e=p.y-y,h=hypot(d,e);if(h<k+r){const c=p.x/(f||1),s=p.z/(f||1);tira(c*d/(h||1),e/(h||1),s*d/(h||1),k+r-h)}}
      for(const [x,y,z,k] of m.bolas??[]){a.set(p.x-x,p.y-y,p.z-z);const h=a.length();if(h<k+r)tira(a.x/(h||1),a.y/(h||1),a.z/(h||1),k+r-h)}
      // (Long things, by their six sides.)
      for(const [x0,x1,y0,y1,z0,z1] of m.caixas??[]){const l=[p.x-x0+r,x1+r-p.x,p.y-y0+r,y1+r-p.y,p.z-z0+r,z1+r-p.z],q=min(...l),i=l.indexOf(q);if(q>0)tira(i===0?-1:i===1?1:0,i===2?-1:i===3?1:0,i===4?-1:i===5?1:0,q)}
      for(const [x,z,k,y0,y1] of m.torres??[]){const d=hypot(p.x-x,p.z-z);if(p.y>y0-r&&p.y<y1+r&&d<k+r)tira((p.x-x)/(d||1),0,(p.z-z)/(d||1),k+r-d)}
      if(fundo)p.addScaledVector(n,fundo);return fundo
    },
    // Whether a straight way from `p` to `q` (on its sheet) runs into it: how far along, or 1.
    raio(m,p,q){const L=p.distanceTo(q),k=min(24,Math.ceil(L/9));for(let i=1;i<=k;i++){a.copy(p).lerp(q,i/k);if(!m.caixas&&a.y<0&&a.y>-9&&hypot(a.x,a.z)<m.raio||this.barra(m,a,0,b))return (i-.5)/k}return 1}
  }
}
