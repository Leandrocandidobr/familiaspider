// Something to stand on wherever a roof or a floor is seen: a building is
// held up by a few boxes, and what they leave out of it is lined here. Flat
// ground gets a box down to `fundo`; a slope, a thin slab that lies along it.
const {hypot,atan2,sin,cos,abs,max,min,ceil,floor,sqrt}=Math

// `tris`: corners of the triangles of one plane, nine numbers each, in the
// world; `caixas`: what holds there already, [x, z, w, d, yaw, top].
// `poe(x, y, z, w, h, d, options)` puts each one up.
export function forra(poe,tris,{yaw=0,fundo=null,caixas=[],passo=1,menor=.7,grosso=.26}={}){
  // The plane, from its largest triangle.
  let nx=0,ny=0,nz=0,area=0
  for(let t=0;t<tris.length;t+=9){
    const ux=tris[t+3]-tris[t],uy=tris[t+4]-tris[t+1],uz=tris[t+5]-tris[t+2],vx=tris[t+6]-tris[t],vy=tris[t+7]-tris[t+1],vz=tris[t+8]-tris[t+2]
    let a=uy*vz-uz*vy,b=uz*vx-ux*vz,c=ux*vy-uy*vx;if(b<0){a=-a;b=-b;c=-c}nx+=a;ny+=b;nz+=c;area+=b/2
  }
  if(!(ny>1e-6)||area<menor)return 0
  const gx=-nx/ny,gz=-nz/ny,g=hypot(gx,gz);if(g>1.7)return 0
  const plano=g<.025,Y=plano?yaw:atan2(gx,gz),c=cos(Y),q=sin(Y),y0=tris[1]-gx*tris[0]-gz*tris[2]
  // In its own frame: v goes up the slope.
  const n=tris.length/9,P=new Float64Array(6*n);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9
  for(let k=0;k<3*n;k++){const x=tris[3*k],z=tris[3*k+2],u=x*c-z*q,v=x*q+z*c;P[2*k]=u;P[2*k+1]=v;u0=min(u0,u);u1=max(u1,u);v0=min(v0,v);v1=max(v1,v)}
  const U=u1-u0,V=v1-v0;if(U<.25||V<.25)return 0
  let feitos=0
  const caixa=(a,b,e,f)=>{
    const u=(a+b)/2,v=(e+f)/2,x=u*c+v*q,z=v*c-u*q,y=y0+gx*x+gz*z
    if(plano){const base=fundo??y-grosso;if(y-base<.02)return;poe(x,(y+base)/2,z,b-a,y-base,f-e,{yaw:Y})}else poe(x,y-grosso/2,z,b-a,grosso,f-e,{yaw:Y,slope:g})
    feitos++
  }
  const held=(x,z,y)=>{for(const [bx,bz,w,d,by,top] of caixas){if(top<y-.36)continue;const cc=cos(by),ss=sin(by),a=(x-bx)*cc-(z-bz)*ss,b=(x-bx)*ss+(z-bz)*cc;if(abs(a)<w/2+.02&&abs(b)<d/2+.02)return true}return false}
  if(area>U*V*.985&&!caixas.length){caixa(u0,u1,v0,v1);return feitos}
  const p=max(.4,min(passo,sqrt(area)/5)),nu=max(1,ceil(U/p)),nv=max(1,ceil(V/p)),du=U/nu,dv=V/nv,M=new Uint8Array(nu*nv)
  for(let t=0;t<n;t++){
    const a=P[6*t],b=P[6*t+1],e=P[6*t+2]-a,f=P[6*t+3]-b,h=P[6*t+4]-a,k=P[6*t+5]-b,D=e*k-f*h;if(abs(D)<1e-9)continue
    const i0=max(0,floor((min(a,a+e,a+h)-u0)/du)),i1=min(nu-1,floor((max(a,a+e,a+h)-u0)/du)),j0=max(0,floor((min(b,b+f,b+k)-v0)/dv)),j1=min(nv-1,floor((max(b,b+f,b+k)-v0)/dv))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(M[j*nu+i])continue;const x=u0+(i+.5)*du-a,y=v0+(j+.5)*dv-b,s=(x*k-y*h)/D,r=(e*y-f*x)/D;if(s>=-.001&&r>=-.001&&s+r<=1.001)M[j*nu+i]=1}
  }
  if(caixas.length)for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)if(M[j*nu+i]){const u=u0+(i+.5)*du,v=v0+(j+.5)*dv,x=u*c+v*q,z=v*c-u*q;if(held(x,z,y0+gx*x+gz*z))M[j*nu+i]=0}
  // The largest block from each corner that is left, over and over.
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    if(!M[j*nu+i])continue
    let largo=0;while(i+largo<nu&&M[j*nu+i+largo])largo++
    let bw=largo,bh=1,best=largo*du*dv,w=largo
    for(let h=1;j+h<nv;h++){let k=0;while(k<w&&M[(j+h)*nu+i+k])k++;if(!k)break;w=k;const A=w*du*(h+1)*dv;if(A>best){best=A;bw=w;bh=h+1}}
    for(let b=0;b<bh;b++)for(let a=0;a<bw;a++)M[(j+b)*nu+i+a]=0
    if(best>=menor*.6&&(bw*du>.3&&bh*dv>.3))caixa(u0+i*du,u0+(i+bw)*du,v0+j*dv,v0+(j+bh)*dv)
  }
  return feitos
}
// Triangles of a mesh that lie in the same plane, brought together.
export function planos(junta=.12){
  const m=new Map()
  return {poe(nx,ny,nz,x0,y0,z0,x1,y1,z1,x2,y2,z2){
    const l=hypot(nx,ny,nz)||1,a=nx/l,b=ny/l,c=nz/l,d=(a*x0+b*y0+c*z0)/b,k=Math.round(a*24)+','+Math.round(c*24)+','+Math.round(d/junta);let t=m.get(k);if(!t)m.set(k,t=[]);t.push(x0,y0,z0,x1,y1,z1,x2,y2,z2)
  },lista:()=>m.values()}
}
