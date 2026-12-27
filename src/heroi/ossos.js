// The skeleton every hero and most villains share. All its bones lie along
// the world's axes in the pose they are built in (arms straight out), so a
// turn means the same on every body, whatever its size.
import {mul,des,gira,leva,eixo} from './quat.js'
const lado=s=>['clavicle','upperarm','lowerarm','hand',...['thumb','index','middle','ring','pinky'].flatMap(f=>[1,2,3].map(i=>f+'_0'+i))].map(n=>n+'_'+s)
export const OSSOS=['pelvis','spine_01','spine_02','spine_03','neck_01','Head',...lado('l'),...lado('r'),...['l','r'].flatMap(s=>['thigh','calf','foot','ball'].map(n=>n+'_'+s))]
export const N=OSSOS.length,ID=Object.fromEntries(OSSOS.map((n,i)=>[n,i]))
const pai=n=>{
  const k={pelvis:null,spine_01:'pelvis',spine_02:'spine_01',spine_03:'spine_02',neck_01:'spine_03',Head:'neck_01'};if(n in k)return k[n]
  const s=n.slice(-2),b=n.slice(0,-2),m={clavicle:'spine_03',upperarm:'clavicle'+s,lowerarm:'upperarm'+s,hand:'lowerarm'+s,thigh:'pelvis',calf:'thigh'+s,foot:'calf'+s,ball:'foot'+s};if(b in m)return m[b]
  const [f,i]=b.split('_0');return i==='1'?'hand'+s:f+'_0'+(i-1)+s
}
export const PAI=OSSOS.map(n=>pai(n)==null?-1:ID[pai(n)])
export const nova=()=>{const p={q:new Float32Array(4*N),p:new Float32Array(3)};for(let i=0;i<N;i++)p.q[4*i+3]=1;return p}
export const copia=(o,a)=>{o.q.set(a.q);o.p.set(a.p);return o}

// One body's measures: `J`, where its joints are, feet at 0.
export function corpo(J){
  const off=new Float32Array(3*N);for(let i=0;i<N;i++)for(let k=0;k<3;k++)off[3*i+k]=J[3*i+k]-(PAI[i]<0?0:J[3*PAI[i]+k])
  const R=new Float32Array(4*N),X=new Float32Array(3*N),v=new Float32Array(3)
  const len=(a,b)=>Math.hypot(J[3*a]-J[3*b],J[3*a+1]-J[3*b+1],J[3*a+2]-J[3*b+2])
  const c={J,off,R,X,quadril:J[1],coxa:len(ID.thigh_l,ID.calf_l),canela:len(ID.calf_l,ID.foot_l),braco:len(ID.upperarm_l,ID.lowerarm_l),antebraco:len(ID.lowerarm_l,ID.hand_l),
    // Where every joint is, and which way it is turned, for a pose.
    monta(pose,ate=N){
      const q=pose.q
      for(let i=0;i<ate;i++){
        const p=PAI[i]
        if(p<0){for(let k=0;k<4;k++)R[k]=q[k];for(let k=0;k<3;k++)X[k]=off[k]+pose.p[k];continue}
        mul(R,4*i,R,4*p,q,4*i);gira(v,0,R,4*p,off[3*i],off[3*i+1],off[3*i+2]);X[3*i]=X[3*p]+v[0];X[3*i+1]=X[3*p+1]+v[1];X[3*i+2]=X[3*p+2]+v[2]
      }
      return c
    }}
  return c
}
// Turns bone i, in the whole body's axes, by `t`; what hangs from it follows.
const T=new Float32Array(4),U=new Float32Array(4)
export function volta(pose,c,i,t,peso=1){
  if(peso<1){U[0]=U[1]=U[2]=0;U[3]=1;const d=t[3]<0?-1:1;for(let k=0;k<4;k++)U[k]=U[k]*(1-peso)+t[k]*peso*d;const l=1/Math.hypot(...U);for(let k=0;k<4;k++)U[k]*=l;t=U}
  mul(T,0,t,0,c.R,4*i);for(let k=0;k<4;k++)c.R[4*i+k]=T[k]
  const p=PAI[i];if(p<0)for(let k=0;k<4;k++)pose.q[k]=T[k];else des(pose.q,4*i,c.R,4*p,c.R,4*i)
}
// An arm or a leg brought to a point: a, b its two long bones, e its end, at
// `alvo`, the elbow or knee towards `polo` (a direction).
const A=new Float32Array(4),B=new Float32Array(4),W=new Float32Array(3)
export function alcanca(pose,c,a,b,e,alvo,polo,peso=1){
  if(peso<=0)return
  const X=c.X,ax=X[3*a],ay=X[3*a+1],az=X[3*a+2],l1=Math.hypot(X[3*b]-ax,X[3*b+1]-ay,X[3*b+2]-az),l2=Math.hypot(X[3*e]-X[3*b],X[3*e+1]-X[3*b+1],X[3*e+2]-X[3*b+2])
  let tx=alvo[0],ty=alvo[1],tz=alvo[2];if(peso<1){tx=X[3*e]+(tx-X[3*e])*peso;ty=X[3*e+1]+(ty-X[3*e+1])*peso;tz=X[3*e+2]+(tz-X[3*e+2])*peso}
  let dx=tx-ax,dy=ty-ay,dz=tz-az,d=Math.hypot(dx,dy,dz)||1e-6;dx/=d;dy/=d;dz/=d;d=Math.min((l1+l2)*.9995,Math.max(Math.abs(l1-l2)*1.02+.01,d))
  // The plane the limb bends in: where the joint is now, drawn to the pole.
  let px=polo[0],py=polo[1],pz=polo[2];const k=px*dx+py*dy+pz*dz;px-=k*dx;py-=k*dy;pz-=k*dz;let pl=Math.hypot(px,py,pz)
  if(pl<1e-4){px=X[3*b]-ax;py=X[3*b+1]-ay;pz=X[3*b+2]-az;const m=px*dx+py*dy+pz*dz;px-=m*dx;py-=m*dy;pz-=m*dz;pl=Math.hypot(px,py,pz)||1}
  px/=pl;py/=pl;pz/=pl
  const ca=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))),sa=Math.sqrt(1-ca*ca),jx=ax+(dx*ca+px*sa)*l1,jy=ay+(dy*ca+py*sa)*l1,jz=az+(dz*ca+pz*sa)*l1
  leva(A,0,(X[3*b]-ax)/l1,(X[3*b+1]-ay)/l1,(X[3*b+2]-az)/l1,(jx-ax)/l1,(jy-ay)/l1,(jz-az)/l1)
  // What is below turns with the upper bone first.
  gira(W,0,A,0,X[3*e]-X[3*b],X[3*e+1]-X[3*b+1],X[3*e+2]-X[3*b+2])
  const ex=ax+dx*d,ey=ay+dy*d,ez=az+dz*d;leva(B,0,W[0]/l2,W[1]/l2,W[2]/l2,(ex-jx)/l2,(ey-jy)/l2,(ez-jz)/l2)
  const fim=c.R.slice(4*e,4*e+4)
  volta(pose,c,a,A);mul(c.R,4*b,c.R,4*a,pose.q,4*b);X[3*b]=jx;X[3*b+1]=jy;X[3*b+2]=jz
  volta(pose,c,b,B);X[3*e]=ex;X[3*e+1]=ey;X[3*e+2]=ez
  mul(c.R,4*e,c.R,4*b,pose.q,4*e);c.fim=fim
}
// The end of a limb kept as it was turned before it moved.
export function firma(pose,c,e,r=c.fim,peso=1){if(!r)return;if(peso<1){for(let k=0;k<4;k++)T[k]=r[k];const d=T[0]*c.R[4*e]+T[1]*c.R[4*e+1]+T[2]*c.R[4*e+2]+T[3]*c.R[4*e+3]<0?-1:1;for(let k=0;k<4;k++)T[k]=c.R[4*e+k]*(1-peso)+r[k]*peso*d;const l=1/Math.hypot(...T);for(let k=0;k<4;k++)T[k]*=l;r=T.slice()}
  for(let k=0;k<4;k++)c.R[4*e+k]=r[k];des(pose.q,4*e,c.R,4*PAI[e],c.R,4*e)}
export {eixo}
