// Quaternions kept in flat arrays, xyzw: the few things a body needs.
export function mul(o,i,a,j,b,k){
  const ax=a[j],ay=a[j+1],az=a[j+2],aw=a[j+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3]
  o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz
}
// a, undone, then b.
export function des(o,i,a,j,b,k){
  const ax=-a[j],ay=-a[j+1],az=-a[j+2],aw=a[j+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3]
  o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz
}
export function mistura(o,i,a,j,b,k,t){
  const d=a[j]*b[k]+a[j+1]*b[k+1]+a[j+2]*b[k+2]+a[j+3]*b[k+3],s=1-t,u=d<0?-t:t
  let x=a[j]*s+b[k]*u,y=a[j+1]*s+b[k+1]*u,z=a[j+2]*s+b[k+2]*u,w=a[j+3]*s+b[k+3]*u;const l=1/(Math.hypot(x,y,z,w)||1)
  o[i]=x*l;o[i+1]=y*l;o[i+2]=z*l;o[i+3]=w*l
}
export function gira(o,i,q,j,x,y,z){
  const qx=q[j],qy=q[j+1],qz=q[j+2],qw=q[j+3],tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x)
  o[i]=x+qw*tx+qy*tz-qz*ty;o[i+1]=y+qw*ty+qz*tx-qx*tz;o[i+2]=z+qw*tz+qx*ty-qy*tx
}
export function eixo(o,i,x,y,z,a){const l=Math.hypot(x,y,z)||1,s=Math.sin(a/2)/l;o[i]=x*s;o[i+1]=y*s;o[i+2]=z*s;o[i+3]=Math.cos(a/2)}
// The shortest turn that takes direction a to direction b (both unit).
export function leva(o,i,ax,ay,az,bx,by,bz){
  const d=ax*bx+ay*by+az*bz
  if(d<-.99999){let x=0,y=-az,z=ay;if(y*y+z*z<1e-6){x=-az;y=0;z=ax}const l=1/Math.hypot(x,y,z);o[i]=x*l;o[i+1]=y*l;o[i+2]=z*l;o[i+3]=0;return}
  const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,w=1+d,l=1/Math.hypot(x,y,z,w);o[i]=x*l;o[i+1]=y*l;o[i+2]=z*l;o[i+3]=w*l
}
// Turns about x, then y, then z, all about the world's axes.
export function euler(o,i,x,y,z){
  const a=Math.sin(x/2),b=Math.cos(x/2),c=Math.sin(y/2),d=Math.cos(y/2),e=Math.sin(z/2),f=Math.cos(z/2)
  // z * y * x
  const yx=[d*a,c*b,-c*a,d*b]
  o[i]=f*yx[0]-e*yx[1];o[i+1]=f*yx[1]+e*yx[0];o[i+2]=f*yx[2]+e*yx[3];o[i+3]=f*yx[3]-e*yx[2]
}
