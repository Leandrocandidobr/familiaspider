// The board in the square: the posters under a little roof. A blow on it
// brings them up to be picked from (brawl/arena.js), so that there is a way
// back to them without touching the screen.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {DESAFIOS} from './desafios.js'

const cartazes=new URL('../../../art/arena/cartazes.webp',import.meta.url).href
const caixa=(w,h,d,x,y,z,hex,r=0)=>{
  const g=new T.BoxGeometry(w,h,d).toNonIndexed();if(r)g.rotateX(r);g.translate(x,y,z);const n=g.attributes.position.count,c=new T.Color(hex),cor=new Float32Array(3*n),sur=new Float32Array(3*n)
  for(let i=0;i<n;i++){cor.set([c.r,c.g,c.b],3*i);sur.set([0,0,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(cor,3));g.setAttribute('surface',new T.BufferAttribute(sur,3));return g
}
function letreiro(){
  const c=document.createElement('canvas');c.width=512;c.height=80;const g=c.getContext('2d');g.fillStyle='#ffb62e';g.fillRect(0,0,512,80);g.fillStyle='#1d1730';g.font='italic 900 66px "Barlow Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('DESAFIOS',256,44)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function quadro(ctx,{at:[x,y,z],yaw}){
  const L=4.1,no=new T.Group(),MD=0x7a4a2b,ME=0x5b3520
  const pau=new T.Mesh(mergeGeometries([...[-1,1].map(s=>caixa(.15,2.75,.15,s*(L/2-.05),1.375,0,ME)),caixa(L,1.42,.08,0,1.62,-.02,MD),caixa(L+.12,.10,.14,0,.90,0,ME),caixa(L+.12,.10,.14,0,2.36,0,ME),caixa(L+.5,.07,.62,0,2.86,.20,0xa32031,.42),caixa(L+.5,.07,.62,0,2.86,-.26,0x86182a,-.42)]),ctx.material({name:'Quadro',side:T.FrontSide}))
  pau.castShadow=pau.receiveShadow=true;no.add(pau)
  const folha=new T.MeshBasicMaterial({color:0xd8d2c8}),papel=new T.MeshBasicMaterial({color:0xcfc6b4})
  new T.TextureLoader().load(cartazes,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=ctx.low?2:4;folha.map=t;folha.needsUpdate=true})
  const M=DESAFIOS.length
  for(let i=0;i<M;i++){
    const w=.92*4/M,h=.69*4/M,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,(i+uv.getX(k))/M)
    const p=new T.Group(),f=new T.Mesh(new T.PlaneGeometry(w+.07,h+.30),papel),m=new T.Mesh(g,folha);f.position.set(0,-.075,0);m.position.z=.006;p.add(f,m);p.position.set((i-(M-1)/2)*4/M,1.70+(i%2?-.05:.04),.035+.004*i);p.rotation.z=[.025,-.018,.012,-.028,.020][i%5];no.add(p)
  }
  const nome=new T.Mesh(new T.PlaneGeometry(1.9,.297),new T.MeshBasicMaterial({map:letreiro(),color:0xe6e0d6}));nome.position.set(0,2.52,.10);no.add(nome)
  no.position.set(x,y,z);no.rotation.y=yaw;no.name='Quadro de desafios';ctx.scene.add(no)
  // Thin, and never quite square to the walls: three posts' worth of solid.
  for(const s of [-1.5,-.5,.5,1.5])ctx.solid(x+Math.cos(yaw)*s,y+1.3,z-Math.sin(yaw)*s,.8,2.6,.8,{tag:'prop',grip:false})
  return {x,z,yaw,frente:[x+Math.sin(yaw)*1.4,z+Math.cos(yaw)*1.4]}
}
