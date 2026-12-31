// The face of a world, as a map of it: how high the ground is, what kind of
// ground, and which way it leans, for the whole ball, made from its number.
// The same map draws it from far away (esfera.js) and lifts the land when it
// is near (relevo.js), so that a crater seen from space is there to be walked
// into.
import {fbm3,crista3,n3,cratera,dado} from './ruido.js'

const {PI,sin,cos,sqrt,max,min,abs,floor,acos,atan2,asin}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}

// Each kind of face: [height, kind of ground], both 0 to 1, for a direction.
const CARAS={
  lua(x,y,z,s){const m=fbm3(x*1.7,y*1.7,z*1.7,s,4),t=fbm3(x*6,y*6,z*6,s+20,4);return [.50+.16*m+.07*t,passo(-.04,.16,m+.12*t)]},
  // Land in folds, with seas between.
  vivo(x,y,z,s){const m=fbm3(x*1.5,y*1.5,z*1.5,s,5),c=crista3(x*2.6+m,y*2.6,z*2.6-m,s+9,5),t=passo(-.12,.34,m);return [.38+.20*m+.36*t*c,passo(-.25,.25,fbm3(x*3.1,y*3.1,z*3.1,s+31,4)+.35*y*y-.1)]},
  mar(x,y,z,s){const m=fbm3(x*4.2,y*4.2,z*4.2,s,5),c=crista3(x*8,y*8,z*8,s+9,3);return [.36+.30*m+.30*passo(.16,.5,m)*c,passo(-.2,.2,fbm3(x*6,y*6,z*6,s+31,3))]},
  areia(x,y,z,s){const m=fbm3(x*1.4,y*1.4,z*1.4,s,5),c=crista3(x*3+m*1.4,y*3.4,z*3,s+9,5),f=.5+.5*sin(y*21+m*7);return [.42+.18*m+.30*c*passo(-.1,.3,m)+.03*f,clamp(.5+.5*m+.25*(f-.5),0,1)]},
  gelo(x,y,z,s){const m=fbm3(x*1.6,y*1.6,z*1.6,s,4),e=fbm3(x*4+5,y*4,z*4,s+70,3)*.35;let r=0;for(let i=0;i<3;i++){const k=2.1+i*1.7,A=x*.8+y*.36+z*.48,B=-x*.6+y*.48+z*.64,C=-y*.8+z*.6,q=1-abs(fbm3(A*k+m+e,B*k-e,C*k-m,s+40+i,2));r=max(r,passo(.915,.995,q)*(1-.22*i))}return [.52+.14*m-.09*r+.10*passo(.1,.5,m)*crista3(x*4,y*4,z*4,s+9,4),1-r]},
  fogo(x,y,z,s){const m=fbm3(x*1.8,y*1.8,z*1.8,s,4),q=1-abs(fbm3(x*2.6,y*2.6,z*2.6,s+40,4)),r=passo(.88,.985,q);return [.50+.16*m-.12*r+.14*crista3(x*4,y*4,z*4,s+9,4),1-r]}
}

// How many great craters each kind keeps.
const BURACOS={lua:300,areia:26,gelo:34,fogo:40}

export function* assa({cara,sem,relevo=1},W=512){
  const H=W>>1,alto=new Float32Array(W*H),tipo=new Float32Array(W*H),f=CARAS[cara]??CARAS.lua
  for(let j=0;j<H;j++){
    const la=PI*(.5-(j+.5)/H),y=sin(la),c=cos(la)
    for(let i=0;i<W;i++){const lo=2*PI*((i+.5)/W-.5),q=f(c*sin(lo),y,c*cos(lo),sem);alto[j*W+i]=q[0];tipo[j*W+i]=q[1]}
    if(j%6===5)yield j/H*.7
  }
  // --- What has fallen on it ---------------------------------------------------
  const r=dado(sem*77+5),n=BURACOS[cara]??0
  for(let k=0;k<n;k++){
    const la=asin(2*r()-1),lo=2*PI*(r()-.5),R=k<n*.03?.12+.12*r():k<n*.2?.045+.05*r():.012+.03*r()*r(),raios=k<n*.3&&r()<.34?1:0,cx=cos(la)*sin(lo),cy=sin(la),cz=cos(la)*cos(lo),A=R*(cara==='lua'?1.05:.7),fase=r()*9,L=raios?R*5:R*1.9
    const j0=max(0,floor((.5-(la+L)/PI)*H)),j1=min(H-1,floor((.5-(la-L)/PI)*H)+1)
    for(let j=j0;j<=j1;j++){
      const b=PI*(.5-(j+.5)/H),y=sin(b),c=cos(b),q=(cos(L)-sin(la)*y)/max(1e-5,cos(la)*c);if(q>1)continue
      const w=q<-1?PI:acos(q),i0=floor(((lo-w)/(2*PI)+.5)*W),i1=floor(((lo+w)/(2*PI)+.5)*W)+1
      for(let i=i0;i<=i1&&i-i0<W;i++){
        const o=2*PI*((i+.5)/W-.5),x=c*sin(o),z=c*cos(o),d=acos(clamp(x*cx+y*cy+z*cz,-1,1))/R,I=j*W+((i%W)+W)%W
        if(d<1.9)alto[I]+=cratera(d)*A
        // The bright dust thrown out of the young ones, in rays.
        if(raios&&d>.9&&d<5){const an=atan2(x*cz-z*cx,y*sqrt(cx*cx+cz*cz)-cy*(x*cx+z*cz)/max(1e-5,sqrt(cx*cx+cz*cz)));tipo[I]=min(1.6,tipo[I]+.75*max(0,sin(an*7+fase)*.6+sin(an*11+fase*2)*.4)**2*(1-d/5)*passo(.9,1.3,d))}
        else if(raios&&d<=1)tipo[I]=min(1.6,tipo[I]+.45*(1-d*.6))
      }
    }
    if(k%6===5)yield .7+.2*k/n
  }
  // --- And as a picture ----------------------------------------------------------
  const P=new Uint8Array(4*W*H),K=relevo*W/(2*PI)*1.15,at=(i,j)=>alto[clamp(j,0,H-1)*W+((i%W)+W)%W]
  for(let j=0;j<H;j++){
    const c=max(.12,cos(PI*(.5-(j+.5)/H)))
    for(let i=0;i<W;i++){
      const o=4*(j*W+i),nx=-(at(i+1,j)-at(i-1,j))*.5*K/c,ny=(at(i,j+1)-at(i,j-1))*.5*K,l=1/sqrt(1+nx*nx+ny*ny)
      P[o]=127.5+127.5*nx*l;P[o+1]=127.5+127.5*ny*l;P[o+2]=255*clamp(alto[j*W+i],0,1);P[o+3]=255*clamp(tipo[j*W+i]/1.6,0,1)
    }
    if(j%16===15)yield .9+.1*j/H
  }
  return {W,H,alto,foto:P}
}

// All of it at once, or a little of it to each frame: `folga` milliseconds.
export async function mapaDe(m,W=512,folga=0){
  const g=assa(m,W);let t=performance.now(),r=g.next()
  while(!r.done){if(folga&&performance.now()-t>folga){await new Promise(k=>setTimeout(k,12));t=performance.now()}r=g.next()}
  return r.value
}
// The height at a direction, smooth between the points of the map.
export function alturaDo(mapa){
  const {W,H,alto}=mapa,at=(i,j)=>{if(j<0){j=-1-j;i+=W>>1}else if(j>=H){j=2*H-1-j;i+=W>>1}return alto[j*W+((i%W)+W)%W]}
  const cub=(a,b,c,d,t)=>{const u=1-t;return (u*u*u*a+(3*t*t*t-6*t*t+4)*b+(3*u*u*u-6*u*u+4)*c+t*t*t*d)/6}
  return (x,y,z)=>{
    const u=(atan2(x,z)/(2*PI)+.5)*W-.5,v=(.5-asin(clamp(y,-1,1))/PI)*H-.5,i=floor(u),j=floor(v),s=u-i,t=v-j,l=[0,0,0,0]
    for(let k=0;k<4;k++)l[k]=cub(at(i-1,j-1+k),at(i,j-1+k),at(i+1,j-1+k),at(i+2,j-1+k),s)
    return cub(l[0],l[1],l[2],l[3],t)
  }
}
