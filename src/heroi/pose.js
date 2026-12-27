// Poses drawn by hand: which way each limb points, seen from the trunk that
// carries it. `fora`, `cima`, `frente`: out to its own side, up, forward.
import {ID,PAI,N,nova} from './ossos.js'
import {mul,des,euler,gira,leva} from './quat.js'
const G=Math.PI/180
// The turn that takes the frame (u0,h0) to (u,h), all unit, square to it.
function quadro(o,i,u0,h0,u,h){
  const c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],w0=c(u0,h0),w=c(u,h),m=[]
  for(let r=0;r<3;r++)for(let k=0;k<3;k++)m.push(u[r]*u0[k]+h[r]*h0[k]+w[r]*w0[k])
  const [a,b,d,e,f,g,j,k,l]=m,t=a+f+l;let x,y,z,s
  if(t>0){s=.5/Math.sqrt(t+1);o[i+3]=.25/s;o[i]=(k-g)*s;o[i+1]=(d-j)*s;o[i+2]=(e-b)*s}
  else if(a>f&&a>l){s=2*Math.sqrt(1+a-f-l);o[i+3]=(k-g)/s;o[i]=.25*s;o[i+1]=(b+e)/s;o[i+2]=(d+j)/s}
  else if(f>l){s=2*Math.sqrt(1+f-a-l);o[i+3]=(d-j)/s;o[i]=(b+e)/s;o[i+1]=.25*s;o[i+2]=(g+k)/s}
  else{s=2*Math.sqrt(1+l-a-f);o[i+3]=(e-b)/s;o[i]=(d+j)/s;o[i+1]=(g+k)/s;o[i+2]=.25*s}
}
const un=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],R=new Float32Array(4*N),Q=new Float32Array(4)
// Fingers: how far each joint folds, in degrees: [near, mid, tip], thumb last.
const MAOS={punho:[[72,92,60],[74,94,60],[76,94,60],[78,92,58],[30,38,42]],solta:[[14,20,14],[18,24,16],[22,28,18],[26,32,20],[10,14,12]],aberta:[[2,4,4],[0,2,2],[0,3,2],[2,5,4],[-8,2,0]],garra:[[24,46,34],[26,48,34],[28,48,34],[30,50,34],[18,24,20]],espalma:[[-6,4,2],[-4,2,2],[-4,2,2],[-6,6,4],[-22,0,0]],segura:[[62,70,46],[64,72,46],[66,72,46],[68,74,46],[34,30,26]]}
const DEDOS=['index','middle','ring','pinky','thumb']
export function mao(p,s,nome,k=1){
  const M=typeof nome==='string'?MAOS[nome]:nome,l=s==='l'?1:-1
  DEDOS.forEach((d,i)=>{for(let j=1;j<=3;j++){const a=M[i][j-1]*G*k,o=4*ID[d+'_0'+j+'_'+s]
    // Fingers fold down (about z in the pose with arms out); the thumb across.
    if(d==='thumb')euler(p.q,o,0,-l*a*.8,-l*a*.45);else euler(p.q,o,0,0,-l*a)}})
}
export function desenha(e){
  const p=nova(),q=p.q,[cx=0,cy=0,cz=0]=e.corpo??[],[sx=0,sy=0,sz=0]=e.coluna??[],[hx=0,hy=0,hz=0]=e.cabeca??[]
  euler(q,0,cx*G,cy*G,cz*G);if(e.quadril)p.p.set(e.quadril)
  for(const [n,k] of [['spine_01',.30],['spine_02',.35],['spine_03',.35]])euler(q,4*ID[n],sx*G*k,sy*G*k,sz*G*k)
  euler(q,4*ID.neck_01,hx*G*.4,hy*G*.4,hz*G*.4);euler(q,4*ID.Head,hx*G*.6,hy*G*.6,hz*G*.6)
  for(const s of ['l','r']){
    const l=s==='l'?1:-1,B=e['b'+s]??e.b,P=e['p'+s]??e.p,w=v=>un([v[0]*l,v[1],v[2]]),cl=ID['clavicle_'+s],ua=ID['upperarm_'+s],la=ID['lowerarm_'+s],ha=ID['hand_'+s]
    if(B){
      const u=w(B[0]),f=w(B[1]??B[0])
      // The shoulder goes with the arm, part of the way.
      const sobe=Math.max(0,u[1])*22*G,frente=u[2]*14*G;euler(q,4*cl,0,-l*frente,l*sobe)
      let h=cruz(u,f);if(Math.hypot(...h)<.05)h=cruz(u,cruz(u,B[2]?w(B[2]).map(x=>-x):[0,0,-1]));h=un(h);if(B[3])h=h.map(x=>-x)
      const h0=[0,-l,0],u0=[l,0,0];quadro(R,4*ua,u0,h0,u,h);quadro(R,4*la,u0,h0,f,un(cruz(cruz(f,h),f)))
      des(q,4*ua,q,4*cl,R,4*ua);des(q,4*la,R,4*ua,R,4*la)
    }
    // The wrist: [bent back, sideways, turned], degrees.
    const [mx=0,my=0,mt=0]=e['m'+s]??e.m??[];euler(q,4*ha,l*mt*.6*G*l,l*my*G,l*mx*G)
    if(mt){euler(Q,0,mt*.4*G,0,0);mul(q,4*la,q,4*la,Q,0)}
    mao(p,s,e['d'+s]??e.d??'solta')
    if(P){
      const u=w(P[0]),f=w(P[1]??P[0]);let h=cruz(u,f);if(Math.hypot(...h)<.05)h=[1,-u[0]/(u[1]||-1),0];h=un(h);if(h[0]<0)h=h.map(x=>-x)
      const t=ID['thigh_'+s],c=ID['calf_'+s],h0=[1,0,0],u0=[0,-1,0];const hu=un(cruz(cruz(u,h),u)),hf=un(cruz(cruz(f,h),f));quadro(q,4*t,u0,h0,u,hu);quadro(R,4*c,u0,h0,f,hf);des(q,4*c,q,4*t,R,4*c)
    }
    const [fx=0,fy=0,fz=0]=e['f'+s]??e.f??[];euler(q,4*ID['foot_'+s],fx*G,l*fy*G,l*fz*G);euler(q,4*ID['ball_'+s],(e.dedos??0)*G,0,0)
  }
  return p
}
export {G}
