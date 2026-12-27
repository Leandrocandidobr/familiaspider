import {readFileSync,readdirSync} from 'fs'
import {decodeTile,AREA,PROP,BFLAG} from '/home/claude/fontes/t/src/shared/tileformat.js'
const D='/home/claude/fontes/gp/tiles/shibuya/'
export function tudo(){const l=[];for(const f of readdirSync(D))if(/^t_.*\.bin$/.test(f)){const b=readFileSync(D+f);l.push(decodeTile(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)))}return l}
if(process.argv[1].endsWith('ler.mjs')){
  const T=tudo();let n=0,l2=0,k={},p={},s=0,h=[]
  const area=(r)=>{let a=0;for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length;a+=r[i]*r[j+1]-r[j]*r[i+1]}return a/2}
  for(const t of T){n+=t.buildings.length;for(const b of t.buildings){if(b.flags&BFLAG.LOD2)l2++;h.push(b.height)}for(const a of t.areas)k[a.kind]=(k[a.kind]??0)+a.polygons.length;for(const q of t.props)p[q.kind]=(p[q.kind]??0)+1;s+=t.signs.length}
  const nome=o=>Object.fromEntries(Object.entries(o).map(([a,b])=>[b,a]));const A=nome(AREA),P=nome(PROP)
  console.log(T.length,'tiles',n,'prédios',l2,'com LOD2',s,'letreiros');console.log(Object.entries(k).map(([a,b])=>A[a]+' '+b).join(', '));console.log(Object.entries(p).map(([a,b])=>P[a]+' '+b).join(', '))
  h.sort((a,b)=>b-a);console.log(h.slice(0,20).map(x=>x.toFixed(0)).join())
  for(const R of [250,350,500,700,900]){let c=0,q=0,L=0,sf=0,pt=0;for(const t of T){for(const b of t.buildings){const r=b.polygons[0]?.[0];if(!r)continue;let x=0,z=0;for(let i=0;i<r.length;i+=2){x+=r[i];z+=r[i+1]}x/=r.length/2;z/=r.length/2;if(Math.hypot(x,z)<R){c++;if(b.flags&1)L++;sf+=b.surfaces.length;pt+=r.length/2}}for(const g of t.signs)if(Math.hypot(g.x,g.z)<R)q++}console.log(R,c,'prédios',L,'LOD2',sf,'faces',pt,'pontos',q,'letreiros')}
}
