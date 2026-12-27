// A cape: a cloth of small weights hung from the shoulders down to the heels,
// that hangs, breathes, drags in the wind of their going, and stays off their
// back, their legs and the ground. One colour outside, another for its lining.
import * as T from 'three'

let stage=null
// The game's paint, handed over once (game/play.js).
export const tecido=ctx=>{stage=ctx}
const NX=9,NY=14,FORA=0xd9421a,BARRA=0xffb52e,FORRO=0xffa51f

export function capa(root,bones,bind){
  if(!stage?.material)return null
  const find=n=>bones.find(b=>b.name===n),spine=find('spine_03'),hip=find('hip'),knees=['lowerleg_l','lowerleg_r'].map(find)
  const at=n=>new T.Vector3().setFromMatrixPosition(bind[bones.indexOf(find(n))]),inv=bind[bones.indexOf(spine)].clone().invert()
  // Where it is sewn on, over the collar from shoulder to shoulder, in the
  // chest's own frame.
  const L=at('upperarm_l'),neck=at('neck'),sew=[]
  for(let i=0;i<NX;i++){const u=i/(NX-1)*2-1,w=Math.abs(u);sew.push(new T.Vector3(u*L.x*.98,neck.y-.012-.045*w*w,neck.z-.088+.082*w*w*w).applyMatrix4(inv))}
  const P=[],Q=[],n=NX*NY;for(let i=0;i<n;i++){P.push(new T.Vector3());Q.push(new T.Vector3())}
  const pos=new Float32Array(3*n),nor=new Float32Array(3*n),sur=new Float32Array(3*n),uv=new Float32Array(2*n),idx=[],c=new T.Color()
  const cor=[new Float32Array(3*n),new Float32Array(3*n)]
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    const k=j*NX+i,borda=j===NY-1||i===0||i===NX-1
    for(const [q,h] of [[0,borda?BARRA:FORA],[1,borda?BARRA:FORRO]]){c.set(h);cor[q].set([c.r**.4545,c.g**.4545,c.b**.4545],3*k)}
    sur.set([3,.10,1],3*k);uv.set([i/NX,j/NY],2*k);if(i<NX-1&&j<NY-1)idx.push(k,k+NX,k+1,k+1,k+NX,k+NX+1)
  }
  const aPos=new T.BufferAttribute(pos,3),aNor=new T.BufferAttribute(nor,3),mesh=new T.Group();mesh.name='Capa';mesh.visible=false
  // Outside and lining: the same cloth, seen from either side of it.
  for(const [q,side] of [[0,T.BackSide],[1,T.FrontSide]]){
    const g=new T.BufferGeometry();g.setAttribute('position',aPos);g.setAttribute('normal',aNor);g.setAttribute('color',new T.BufferAttribute(cor[q],3));g.setAttribute('surface',new T.BufferAttribute(sur,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx)
    const m=new T.Mesh(g,stage.material({name:'Capa',side,dynamic:true}));m.frustumCulled=false;m.castShadow=q===0;m.userData.dynamic=true;m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;mesh.add(m)
  }
  mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false;root.add(mesh)
  let on=false,fresh=true,size=1,time=0
  const antes=new T.Vector3(),passo=new T.Vector3()
  const a=new T.Vector3(),b=new T.Vector3(),back=new T.Vector3(),side=new T.Vector3(),wind=new T.Vector3(),chest=new T.Vector3(),waist=new T.Vector3(),giro=new T.Quaternion(),tras=new T.Vector3(),ar=new T.Vector3(),e=new T.Vector3()
  const TOP=.42,tall=.094
  // `piso`: how high the ground is under them, while they stand on it.
  function step(dt,reset,v,s,piso=-1e9){
    if(!on)return
    size=s
    // At hundreds of metres a second the cloth is taken along with them, and
    // only the wind of it is left for it to feel.
    passo.setFromMatrixPosition(spine.matrixWorld);const de=passo.distanceTo(antes)/Math.max(dt,1e-3),x=Math.max(0,Math.min(1,(de-62)/48)),leva=fresh||reset||de>4000?0:x*x*(3-2*x);e.copy(passo);passo.sub(antes);antes.copy(e)
    if(leva)for(let i=0;i<n;i++){P[i].addScaledVector(passo,leva);Q[i].addScaledVector(passo,leva)}
    const jump=fresh||reset||P[3].distanceToSquared(a.copy(sew[3]).applyMatrix4(spine.matrixWorld))>9
    tras.set(0,0,-1).applyQuaternion(root.getWorldQuaternion(giro)).setY(0).normalize()
    // The way the chest's back faces, from its own bones.
    const l=a.copy(sew[NX-1]).applyMatrix4(spine.matrixWorld).sub(b.copy(sew[0]).applyMatrix4(spine.matrixWorld)).normalize().clone()
    chest.setFromMatrixPosition(spine.matrixWorld);waist.setFromMatrixPosition(hip.matrixWorld)
    const spineUp=e.subVectors(chest,waist).normalize().clone();back.crossVectors(spineUp,l).normalize()
    if(back.dot(a.copy(sew[NX>>1]).applyMatrix4(spine.matrixWorld).sub(chest))<0)back.negate()
    side.copy(l)
    wind.copy(v??a.set(0,0,0)).clampLength(0,76).multiplyScalar(-1)
    // Going down it streams out behind them and a little up, not over the head.
    if(wind.y>0){const w=wind.y;wind.y=w*.20;wind.addScaledVector(tras,w*.52)}
    time+=dt;const force=wind.length(),blow=Math.min(1,force/40),calmo=Math.max(0,1-force/6)
    // Standing still there is always some air up there.
    if(calmo>0){const r=(1.5+1.1*Math.sin(time*.83)+.6*Math.sin(time*2.1))*calmo;wind.addScaledVector(tras,r).addScaledVector(side,.7*Math.sin(time*.61)*calmo)}
    const len=tall*size,steps=2,h=Math.min(.02,dt/steps)
    // The air they go through: still, but for what a fall drags along with it.
    ar.copy(wind);if(v)ar.addScaledVector(v,1-leva);ar.multiplyScalar(h)
    for(let i=0;i<NX;i++)P[i].copy(sew[i]).applyMatrix4(spine.matrixWorld)
    if(jump){for(let j=1;j<NY;j++)for(let i=0;i<NX;i++)P[j*NX+i].copy(P[i]).addScaledVector(back,.02*j).addScaledVector(spineUp,-len*j);for(let i=0;i<n;i++)Q[i].copy(P[i]);fresh=false}
    for(let z=0;z<steps;z++){
      for(let j=1;j<NY;j++)for(let i=0;i<NX;i++){
        const k=j*NX+i,p=P[k],o=Q[k]
        a.subVectors(p,o).sub(ar).multiplyScalar(.965).add(ar);o.copy(p)
        // Weight, the wind of going, and its flutter: a wave that runs down it.
        const f=Math.sin(time*(7+8*blow)-j*.72+i*.40)*(.8+force*.62*(.25+j/NY))+Math.sin(time*2.1+i)*.5
        p.add(a);p.addScaledVector(wind,h*h*4.2);p.y-=11*h*h*(1-.75*blow);p.addScaledVector(back,h*h*(f+1.5));p.x+=nor[3*k]*h*h*f*2.6;p.y+=nor[3*k+1]*h*h*f*2.6;p.z+=nor[3*k+2]*h*h*f*2.6
      }
      for(let r=0;r<5;r++){
        for(let j=1;j<NY;j++)for(let i=0;i<NX;i++){
          const k=j*NX+i
          liga(k,k-NX,len,j===1)
          if(i)liga(k,k-1,TOP*size*(1+1.35*(j/(NY-1))**.85)/(NX-1),false)
        }
        // Off the back, the seat and the calves, and off the ground.
        for(let k=NX;k<n;k++){
          const p=P[k];a.subVectors(p,waist);const up=a.dot(spineUp),out=a.dot(back),wide=Math.abs(a.dot(side)),lim=(up>-.1?.115:.10)*size
          if(up>-.12*size&&up<.55*size&&wide<.26*size&&out<lim)p.addScaledVector(back,lim-out)
          else if(up<=-.12*size)for(const b0 of knees){b.setFromMatrixPosition(b0.matrixWorld);a.subVectors(p,b);const d=a.length(),R=.125*size;if(d<R&&d>1e-4)p.addScaledVector(a,(R-d)/d)}
          if(p.y<piso+.03)p.y=piso+.03
          // Upright, it never goes over their head.
          if(spineUp.y>.45){const y=chest.y+(.16+.02*(k/NX|0))*size;if(p.y>y)p.y+=(y-p.y)*.6}
        }
      }
    }
    for(let i=0;i<n;i++)P[i].toArray(pos,3*i)
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;a.subVectors(P[j*NX+Math.min(NX-1,i+1)],P[j*NX+Math.max(0,i-1)]);b.subVectors(P[Math.min(NY-1,j+1)*NX+i],P[Math.max(0,j-1)*NX+i]);b.cross(a).normalize().toArray(nor,3*k)}
    aPos.needsUpdate=aNor.needsUpdate=true
  }
  function liga(i,j,l,fixo){
    const p=P[i],o=P[j];a.subVectors(p,o);const d=a.length();if(d<1e-6)return
    const pinned=j<NX;a.multiplyScalar((d-l)/d*(pinned?1:.5));p.sub(a);if(!pinned)o.add(a)
  }
  return {mesh,step,show(x){on=x;mesh.visible=x;if(x)fresh=true}}
}
