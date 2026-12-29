// The way of a vehicle that nothing stops: along the lanes of a city that has
// them drawn (ctx.rede), from one into the next and back to the first; or, on
// the island's grid, down the street as far as it is clear, round at its end
// and back up the other side. It closes on itself, so it can go on for ever.
import * as T from 'three'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{hypot,atan2,sin,cos,min,max,abs,PI,floor}=Math
// Points a metre and a half apart along a line of them, its corners rounded.
export function alisa(L,passo=1.5,voltas=4){
  const c=[0];for(let i=1;i<L.length;i++)c.push(c[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const n=max(2,floor(c.at(-1)/passo)+1),P=[];let k=1
  for(let i=0;i<n;i++){const s=c.at(-1)*i/(n-1);while(k<L.length-1&&c[k]<s)k++;const u=(s-c[k-1])/max(1e-6,c[k]-c[k-1]);P.push([L[k-1][0]+(L[k][0]-L[k-1][0])*u,L[k-1][1]+(L[k][1]-L[k-1][1])*u])}
  for(let v=0;v<voltas;v++){const Q=P.map(p=>p.slice());for(let i=1;i<P.length-1;i++)for(const e of [0,1])P[i][e]=(Q[i-1][e]+2*Q[i][e]+Q[i+1][e])/4}
  return P
}
// {len, volta (it closes on itself), lugar(s,out)}: where `s` metres along it
// is, and which way it goes there.
export function trilha(P,volta=false,comeco=0){
  const c=new Float32Array(P.length);for(let i=1;i<P.length;i++)c[i]=c[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const len=c.at(-1)
  return {P,len,volta,comeco,lugar(s,out={}){
    s=volta?((s%len)+len)%len:max(0,min(len,s));let a=0,b=P.length-1;while(b-a>1){const m=(a+b)>>1;if(c[m]<=s)a=m;else b=m}
    const u=(s-c[a])/max(1e-6,c[b]-c[a]);out.x=P[a][0]+(P[b][0]-P[a][0])*u;out.z=P[a][1]+(P[b][1]-P[a][1])*u;out.yaw=atan2(P[b][0]-P[a][0],P[b][1]-P[a][1]);return out
  }}
}
export const pista=(K,F,quanto=460)=>K.ctx.rede?.F?.length?pelaRede(K.ctx.rede,F.carro.p,quanto,K.L.proibido):pelaGrade(K,F,quanto)

// `proibido(x,z)`: where it may not go. A ring of lanes through the one that
// passes nearest to `p`, some `quanto` metres round or more.
export function pelaRede(rede,p,quanto,proibido=()=>false){
  const R=rede.F,serve=f=>!!f&&!f.volta&&!f.bus&&f.y==null,soube=new Map()
  const livre=f=>{if(!soube.has(f.i)){let ok=serve(f);for(let k=0;ok&&k<f.p.length;k+=2)ok=!proibido(f.p[k],f.p[k+1]);soube.set(f.i,ok)}return soube.get(f.i)}
  let f=null,d=15,s=0
  for(const o of R){if(o.lig||!serve(o)||o.len<16)continue;for(let k=1;k<o.c.length;k++){const ax=o.p[2*k-2],az=o.p[2*k-1],ux=o.p[2*k]-ax,uz=o.p[2*k+1]-az,l2=ux*ux+uz*uz||1,u=max(0,min(1,((p.x-ax)*ux+(p.z-az)*uz)/l2)),e=hypot(ax+ux*u-p.x,az+uz*u-p.z);if(e<d&&livre(o)){d=e;f=o;s=o.c[k-1]+u*Math.sqrt(l2)}}}
  if(!f)return null
  const via=[f],foi=new Set([f.i]);let soma=f.len
  // On into the lane that turns least, the wide ones first.
  while(soma<quanto*.55){
    const a=via.at(-1),n=a.p.length,ux=a.p[n-2]-a.p[n-4],uz=a.p[n-1]-a.p[n-3],l=hypot(ux,uz)||1;let m=null,nota=-9
    for(const i of a.prox){const g=R[i];if(!g||foi.has(i)||!livre(g))continue;const e=g.p.length,x=g.p[e-2]-g.p[0],z=g.p[e-1]-g.p[1],k=(x*ux+z*uz)/(l*(hypot(x,z)||1))+.3*min(1.5,g.peso??0);if(k>nota){nota=k;m=g}}
    if(!m)break;via.push(m);foi.add(m.i);soma+=m.len
  }
  // And back to where it began, by the shortest way there is.
  for(;via.length;via.pop()){
    const volta=caminho(R,via.at(-1),f,livre);if(!volta)continue
    const pts=[];for(const o of [...via,...volta])for(let k=0;k<o.p.length;k+=2){const q=[o.p[k],o.p[k+1]],a=pts.at(-1);if(!a||hypot(q[0]-a[0],q[1]-a[1])>.3)pts.push(q)}
    pts.push(pts[0].slice());const t=trilha(alisa(pts),true,s);return t.len>150?t:null
  }
  return null
}
// The lanes between the end of `de` and the beginning of `ate`: a heap would
// be more than this many lanes ask for.
function caminho(R,de,ate,livre){
  const custo=new Map([[de.i,0]]),veio=new Map(),fila=[de.i],feito=new Set()
  while(fila.length&&feito.size<1500){
    let b=0;for(let k=1;k<fila.length;k++)if(custo.get(fila[k])<custo.get(fila[b]))b=k;const i=fila.splice(b,1)[0];if(feito.has(i))continue;feito.add(i)
    for(const j of R[i].prox){
      if(j===ate.i){const r=[];for(let k=i;k!==de.i;k=veio.get(k))r.unshift(R[k]);return r}
      const g=R[j];if(!g||feito.has(j)||!livre(g))continue;const c=custo.get(i)+g.len;if(c<(custo.get(j)??1e9)){custo.set(j,c);veio.set(j,i);fila.push(j)}
    }
  }
  return null
}

function pelaGrade({game,L},F,quanto){
  const geo=game.motor.geo,a=V(),b=V(),n=F.n,u=F.u,Y=L.RUA+.95,x0=F.carro.p.x+n.x*3.4,z0=F.carro.p.z+n.z*3.4,PASSO=7
  const limpo=(x,z)=>{if(L.proibido(x,z))return false;const k=game.motor.below(x,L.RUA+2.2,z,3.2);return !!k&&!k.s?.dynamic&&abs(k.y-L.RUA)<.7}
  const corre=(ox,oz,s)=>{let i=0;for(;i<quanto/PASSO/1.6;i++){const x=ox+u.x*s*PASSO*i,z=oz+u.z*s*PASSO*i;a.set(x,Y,z);b.set(x+u.x*s*PASSO,Y,z+u.z*s*PASSO);if(geo.cast(a,b,.9,false)<PASSO-.05||!limpo(b.x,b.z))break}return i*PASSO}
  // How far off the other side of the road is.
  a.set(x0,Y,z0);b.set(x0+n.x*16,Y,z0+n.z*16);const largo=min(10,geo.cast(a,b,.2,false)-2.4);if(largo<4.4)return null
  const x1=x0+n.x*largo,z1=z0+n.z*largo,la=min(corre(x0,z0,1),corre(x1,z1,1)),lb=min(corre(x0,z0,-1),corre(x1,z1,-1));if(la+lb<150)return null
  const P=[],r=largo/2,de=-lb+r+2,ate=la-r-2,p=(s,d)=>P.push([x0+u.x*s+n.x*d,z0+u.z*s+n.z*d])
  for(let s=0;s<ate;s+=6)p(s,0);for(let i=0;i<=8;i++){const w=PI*i/8;p(ate+r*sin(w),r-r*cos(w))}for(let s=ate-6;s>de;s-=6)p(s,largo);for(let i=0;i<=8;i++){const w=PI*i/8;p(de-r*sin(w),r+r*cos(w))}for(let s=de+6;s<0;s+=6)p(s,0);P.push(P[0].slice())
  return trilha(alisa(P,1.5,2),true)
}
