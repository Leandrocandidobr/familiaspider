// The ships, seen from outside. The models come nose to +z; here they all
// look down -z, as what flies them does (nave.js), and are as long as told.
import * as T from 'three'
import {DE_LONGE} from './delonge.js'
import {abre} from './coisas.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),um=v=>({value:v})
// How long each is, and where its fire comes out: x (both sides, unless in
// the middle), y, z in parts of its length, and how wide.
export const NAVES={
  jabuticaba:{longa:10.5,pes:1.15,fogo:[[.0,.02,.47,.055]]},caca:{longa:10,fogo:[[.13,0,.46,.045]]},garra:{longa:12,fogo:[[.12,0,.44,.05]]},martelo:{longa:17,fogo:[[.16,0,.46,.05]]},
  cargueiro:{longa:44,fogo:[[.12,0,.48,.05],[0,.04,.48,.045]]},capivara:{longa:72,fogo:[[.10,0,.48,.045],[0,.0,.48,.045]]},flecha:{longa:11,fogo:[[.0,.0,.47,.05]]},besouro:{longa:9,fogo:[[.10,0,.44,.05]]},argola:{longa:16,fogo:[[.10,0,.44,.045]]},
  // Of the same mould as another (`de`): the great one somebody flies by themselves (hangar.js).
  besourinho:{de:'besouro',longa:6,fogo:[[.10,0,.44,.05]]},
  sucuri:{de:'cargueiro',longa:23,fogo:[[.12,0,.48,.05],[0,.04,.48,.045]]},
  // Those with a drawing of their own, each in a parcel by itself (`so`), fetched when somebody flies
  // it. `dela`: what of it takes a paint: 1, what is coloured; 2, what is light.
  calango:{so:1,dela:1,longa:11,fogo:[[.055,.01,.44,.035],[.23,.03,.40,.045]]},garca:{so:1,dela:2,longa:11.5,fogo:[[0,-.01,.44,.055]]},carcara:{so:1,dela:1,longa:12,fogo:[[.155,.03,.14,.04]]},
  tatu:{so:1,dela:2,longa:12,fogo:[[.085,.045,.46,.035],[.085,-.045,.46,.035]]},arraia:{so:1,dela:1,longa:25,fogo:[[.14,.0,.46,.035]]}
}
// Whose colours: what is painted, the body, and the bright parts.
export const CORES={jose:[0xe23a34,0xffffff,0x4f8bff],bruna:[0xff5fa8,0xffffff,0xffe066],leandro:[0x2f6fe0,0xffffff,0xffc23a],juan:[0x1b63d8,0xffffff,0x58d8ff],kira:[0xf4be1e,0xeef2fa,0x5fe0ff],noah:[0x1c8a9c,0xffffff,0xff8a2b],jeremy:[0x3fb35a,0xffffff,0xffd23f],outra:[0xffa92e,0xffffff,0x5fe0ff],feira:[0x2fc7a0,0xffffff,0xffe066],lata:[0x8a3fd0,0xd8d0e6,0xff4a6a]}

const chamaV=/* glsl */`attribute float f,z0;varying vec2 q;varying float k;uniform float time,forca;void main(){q=uv;k=f;vec3 p=position;float t=1.-uv.y;p.z=z0+(p.z-z0)*forca*(1.+.16*sin(time*47.+f*9.)+.10*sin(time*83.+f*5.));p.xy*=1.+.05*sin(time*61.+t*9.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`
const chamaF=/* glsl */`varying vec2 q;varying float k;uniform vec3 corA;uniform float forca;void main(){float t=1.-q.y;vec3 c=mix(vec3(1.,.97,.86),corA,smoothstep(.0,.35,t));float a=(1.-smoothstep(.25,1.,t))*min(1.,forca*1.6);gl_FragColor=vec4(c*(1.5-.7*t)*a,1.);}`

// The fire of so many mouths, for one so long.
export const jatoDe=(o,L)=>{const p=[];let n=0;for(const [x,y,z,r] of o)for(const s of x?[-1,1]:[1]){const g=new T.ConeGeometry(r*L,1,12,6,true).toNonIndexed();g.translate(0,.5,0).rotateX(Math.PI/2);g.scale(1,1,L*.42);g.translate(s*x*L,y*L,z*L);p.push([g,n++,z*L])}
  const total=p.reduce((a,[g])=>a+g.attributes.position.count,0),G=new T.BufferGeometry(),pos=new Float32Array(3*total),uv=new Float32Array(2*total),f=new Float32Array(total),z0=new Float32Array(total);let at=0;for(const [g,i,z] of p){const c=g.attributes.position.count;pos.set(g.attributes.position.array,3*at);uv.set(g.attributes.uv.array,2*at);f.fill(i,at,at+c);z0.fill(z,at,at+c);at+=c;g.dispose()}
  G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setAttribute('f',new T.BufferAttribute(f,1));G.setAttribute('z0',new T.BufferAttribute(z0,1));return G}
export const chamaDe=uf=>new T.ShaderMaterial({name:'Fogo da nave',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:uf,vertexShader:chamaV,fragmentShader:chamaF})

export async function frota(tinta,u){
  const M={...await abre('naves')},geos=new Map(),vem=new Map()
  // (One that has not come yet: `traz` it; until then the family's own stands for it.)
  const pronta=q=>!!M[NAVES[q]?.de??q],traz=q=>pronta(q)?Promise.resolve(true):vem.get(q)??vem.set(q,abre('casco-'+q).then(m=>{Object.assign(M,m);return true}).catch(e=>{console.warn('Casco',e);setTimeout(()=>vem.delete(q),8e3);return false})).get(q)
  function molde(qual){
    if(geos.has(qual))return geos.get(qual)
    const d=NAVES[qual],m=M[d.de??qual],k=d.longa/m.tam.z,g=m.geo.clone().rotateY(Math.PI).scale(k,k,k);g.computeBoundingBox();g.computeBoundingSphere()
    const o={geo:g,foto:m.foto,L:d.longa,tam:m.tam.clone().multiplyScalar(k),fogo:jatoDe(d.fogo,d.longa)};geos.set(qual,o);return o
  }
  const comum=new Map()
  return {molde,pronta,traz,
    // One ship: `cores`, what it is painted; `propria`, with a paint of its own to flash by itself.
    faz(qual,cores='outra',{propria=false}={}){
      if(!pronta(qual)){traz(qual);qual='jabuticaba'}
      const o=molde(qual),c=Array.isArray(cores)?cores:CORES[cores]??CORES.outra,chave=qual+c.join();let mat=propria?null:comum.get(chave)
      if(!mat){mat=tinta.comum({nome:'Nave '+qual,foto:o.foto,pinta:c,...(NAVES[qual].dela&&{def:{DELA:NAVES[qual].dela}})});if(!propria)comum.set(chave,mat)}
      const g=new T.Group(),casco=new T.Mesh(o.geo,mat),uf={time:u.time,forca:um(.4),corA:um(V(.25,.55,1.2))},fogo=new T.Mesh(o.fogo,chamaDe(uf))
      casco.customDepthMaterial=DE_LONGE;fogo.renderOrder=30;g.add(casco,fogo);marca(casco);g.name='Nave '+qual
      return {g,casco,fogo,mat,L:o.L,tam:o.tam,qual,forca:uf.forca,corFogo:uf.corA,solta(){g.removeFromParent();fogo.material.dispose();if(propria)mat.dispose()}}
    }}
}
export {DE_LONGE}
