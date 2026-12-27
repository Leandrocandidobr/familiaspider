// prédios (com a casca LOD2), chão, objetos e placas do recorte, pro Python
import {writeFileSync} from 'fs'
import {tudo} from './ler.mjs'
const T=tudo(),B=[-1400,-1400,1500,1052],out={b:[],a:[],p:[],w:[],m:[],s:[]},R=v=>Math.round(v*100)/100
const J=[-600,-600,600,520],perto=(x,z)=>x>J[0]&&x<J[2]&&z>J[1]&&z<J[3]
for(const t of T){
  for(const b of t.buildings){const r=b.polygons[0]?.[0];if(!r)continue;const [x,z]=r;if(!(x>B[0]&&x<B[2]&&z>B[1]&&z<B[3]))continue;const p=perto(x,z)
    out.b.push({u:b.usage,s:b.storeys,f:b.flags,y:R(b.base),h:R(b.height),m:R(b.measuredHeight),c:b.hint,p:b.polygons.map(p=>p.map(r=>[...r].map(R))),q:p?b.surfaces.map(s=>[s.roof?1:0,s.rings.map(r=>[...r].map(R))]):[]})}
  for(const a of t.areas)for(const p of a.polygons){const r=p[0];if(r&&perto(r[0],r[1]))out.a.push([a.kind,a.code,p.map(r=>[...r].map(R))])}
  for(const q of t.props)if(perto(q.x,q.z))out.p.push([q.kind,q.variant,Math.round(q.rot*1000)/1000,R(q.x),R(q.z),R(q.scale)])
  for(let i=0;i<t.wires.length;i+=4)if(perto(t.wires[i],t.wires[i+1]))out.w.push([...t.wires.slice(i,i+4)].map(R))
  for(let i=0;i<t.walls.length;i+=5)if(perto(t.walls[i],t.walls[i+1]))out.m.push([...t.walls.slice(i,i+5)].map(R))
  for(const g of t.signs)if(perto(g.x,g.z))out.s.push([g.style,g.color,R(g.x),R(g.y),R(g.z),Math.round(g.nx*1000)/1000,Math.round(g.nz*1000)/1000,R(g.w),R(g.h),g.text])
}
writeFileSync('cru.json',JSON.stringify(out));console.log(out.b.length,'prédios',out.b.filter(b=>b.q.length).length,'com casca',out.a.length,'áreas',out.p.length,'objetos',out.w.length,'fios',out.m.length,'muros',out.s.length,'placas')
