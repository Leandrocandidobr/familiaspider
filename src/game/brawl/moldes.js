// What the small figures here are put together of: balls, rods, rings and
// flat pieces, each with its colour and how much it glows. The bodies are in
// bichos.js and novatos.js; how the parts are joined, in puppets.js.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const tint=(g,hex,glow=0,kind=0)=>{
  g=g.index?g.toNonIndexed():g
  const c=new T.Color(hex),n=g.attributes.position.count,color=new Float32Array(n*3),surface=new Float32Array(n*3)
  for(let i=0;i<n;i++){color.set([c.r,c.g,c.b],3*i);surface.set([kind,glow,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('surface',new T.BufferAttribute(surface,3))
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color','surface'].includes(k))g.deleteAttribute(k)
  return g
}
export const all=l=>mergeGeometries(l.flat(3))
// (A bead has fewer sides than a head: nobody can count them.)
export const ball=(rx,ry,rz,x=0,y=0,z=0,n=14)=>{const r=Math.max(rx,ry,rz);n=r<.022?Math.min(n,6):r<.045?Math.min(n,9):n;return new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.7))).scale(rx,ry,rz).translate(x,y,z)}
export const block=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
export const rod=(r0,r1,l,n=10)=>new T.CylinderGeometry(r0,r1,l,n)
export const ring=(r,t,n=20,k=8)=>new T.TorusGeometry(r,t,k,n)
export const limb=(r0,r1,l,n=10)=>mergeGeometries([new T.CylinderGeometry(r0,r1,l,n,1,true).translate(0,-l/2,0).toNonIndexed(),ball(r0,r0*.9,r0,0,0,0,n).toNonIndexed(),ball(r1,r1*.9,r1,0,-l,0,n).toNonIndexed()])
export const none=()=>tint(new T.BoxGeometry(.001,.001,.001),0x2a2d31)
export const both=f=>[-1,1].map(f)
export const U=.27,F=.25,TH=.43,SH=.42
// Round the edge of a shape: a flat piece with some body to it.
export const chapa=(pts,d)=>{const s=new T.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:1}).translate(0,0,-d/2)}
// A bent pipe through some points, thinner and thicker as `r` says (0 to 1 along it).
export function cano(pts,r=.02,n=16,m=7){
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(c,n,1,m,false),p=g.attributes.position,f=typeof r==='function'?r:()=>r,o=new T.Vector3()
  for(let i=0;i<=n;i++){c.getPointAt(i/n,o);const k=f(i/n);for(let j=0;j<=m;j++){const q=i*(m+1)+j;p.setXYZ(q,o.x+(p.getX(q)-o.x)*k,o.y+(p.getY(q)-o.y)*k,o.z+(p.getZ(q)-o.z)*k)}}
  g.computeVertexNormals();return g
}
// The same sheet seen from its other side, a little smaller: the lining of a skirt, a coat, a hat.
export function avesso(g,k=.97){const o=g.clone().scale(k,1,k),i=o.index.array;for(let n=0;n<i.length;n+=3){const t=i[n];i[n]=i[n+1];i[n+1]=t}o.computeVertexNormals();return o}
