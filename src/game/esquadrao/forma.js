// What the machines of the Esquadrão Dino are made of: plates with their edges
// cut, tubes, domes and horns, each in its colour, ready to be joined in one
// mesh for the game's own light (`color`, and `surface`: kind, glow, grip).
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export const METAL=0xd3dbe8,CHUMBO=0x3a4258,ESCURO=0x1d2233,OURO=0xffc22e,LUZ=0x66f2ff,BRANCO=0xf6f8fc

// Flat faces: every edge is a line of light.
const facetas=g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.computeVertexNormals();return g}
export const pinta=(g,cor,brilho=.26)=>{
  const c=new T.Color(cor),n=g.attributes.position.count,a=new Float32Array(3*n),s=new Float32Array(3*n)
  for(let i=0;i<n;i++){a.set([c.r,c.g,c.b],3*i);s.set([0,brilho,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('surface',new T.BufferAttribute(s,3));return g
}
// `tx`, `tz`: how wide and how deep the top is beside the foot; `fx`, `fz`: how far it leans.
const afina=(g,h,{tx=1,tz=1,fx=0,fz=0})=>{
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){const k=p.getY(i)/h+.5;p.setXYZ(i,p.getX(i)*(1+(tx-1)*k)+fx*k,p.getY(i),p.getZ(i)*(1+(tz-1)*k)+fz*k)}
  return g
}
const poe=(g,x=0,y=0,z=0,{rx=0,ry=0,rz=0}={})=>{if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);return g.translate(x,y,z)}
// A plate: size, colour, place, and how it is cut.
export const placa=(w,h,d,cor,x,y,z,o={})=>pinta(facetas(poe(afina(new RoundedBoxGeometry(w,h,d,1,Math.min(o.c??.22,w*.45,h*.45,d*.45)),h,o),x,y,z,o)),cor,o.brilho)
export const tubo=(r0,r1,l,cor,x,y,z,o={})=>pinta(facetas(poe(new T.CylinderGeometry(r1,r0,l,o.n??12),x,y,z,o)),cor,o.brilho)
export const chifre=(r,l,cor,x,y,z,o={})=>pinta(facetas(poe(new T.ConeGeometry(r,l,o.n??6),x,y,z,o)),cor,o.brilho)
export const bola=(rx,ry,rz,cor,x,y,z,o={})=>{const g=new T.SphereGeometry(1,o.n??14,10);g.scale(rx,ry,rz);return pinta(facetas(poe(g,x,y,z,o)),cor,o.brilho)}
// A flat shape with some thickness, drawn from its corners: [x, y]...
export const recorte=(pontos,grossa,cor,x,y,z,o={})=>{
  const s=new T.Shape(pontos.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:grossa,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:1,curveSegments:4});g.translate(0,0,-grossa/2)
  return pinta(facetas(poe(g,x,y,z,o)),cor,o.brilho)
}
export const dois=f=>[...[-1,1].flatMap(f)]
export const junta=l=>mergeGeometries(l.flat(3))
