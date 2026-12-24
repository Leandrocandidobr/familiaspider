// Blows, laid over whatever pose the figure is in, after every other solver
// (player/index.js). `state` is what the fight asks for this tick:
// {kind, u, side, aim}: u runs 0..1 over the blow and lands near .45, side is
// +1 for the left limb, aim is the unit direction of the target in the world.
import * as T from 'three'

const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const names=['hip','spine_02','spine_03','neck','upperarm_l','lowerarm_l','upperarm_r','lowerarm_r','upperleg_l','lowerleg_l','upperleg_r','lowerleg_r']

export function strikes(bones,root){
  const find=name=>bones.find(b=>b.name===name)
  const rig=Object.fromEntries(names.map(n=>[n,find(n)]))
  const ends={upperarm_l:'lowerarm_l',lowerarm_l:'hand_l',upperarm_r:'lowerarm_r',lowerarm_r:'hand_r',
    upperleg_l:'lowerleg_l',lowerleg_l:'foot_l',upperleg_r:'lowerleg_r',lowerleg_r:'foot_r'}
  const tip=Object.fromEntries(Object.entries(ends).map(([a,b])=>[a,find(b)]))
  const kept=names.map(()=>new T.Quaternion())
  let on=false
  const a=new T.Vector3(),b=new T.Vector3(),want=new T.Vector3(),delta=new T.Quaternion(),world=new T.Quaternion(),parent=new T.Quaternion()
  const f=new T.Vector3(),l=new T.Vector3(),up=new T.Vector3(0,1,0)

  function restore(){
    if(!on)return
    names.forEach((n,i)=>rig[n].quaternion.copy(kept[i]))
    on=false
  }
  // Turn a bone in the world by `delta`, and everything it carries.
  function turn(bone){
    bone.getWorldQuaternion(world)
    bone.parent.getWorldQuaternion(parent)
    bone.quaternion.copy(parent.invert().multiply(delta).multiply(world))
    bone.updateMatrixWorld(true)
  }
  function spin(name,axis,angle){
    if(!angle)return
    delta.setFromAxisAngle(axis,angle)
    turn(rig[name])
  }
  // Point a limb's bone along (left, up, forward) of the blow by `w`.
  function point(name,x,y,z,w){
    if(w<=0)return
    a.setFromMatrixPosition(rig[name].matrixWorld)
    b.setFromMatrixPosition(tip[name].matrixWorld).sub(a).normalize()
    want.set(0,0,0).addScaledVector(l,x).addScaledVector(up,y).addScaledVector(f,z).normalize()
    delta.setFromUnitVectors(b,want)
    if(w<1)delta.slerp(world.identity(),1-w)
    turn(rig[name])
  }
  const arm=(s,upper,fore,w)=>{const k=s>0?'_l':'_r';point('upperarm'+k,s*upper[0],upper[1],upper[2],w);point('lowerarm'+k,s*fore[0],fore[1],fore[2],w)}
  const leg=(s,thigh,shin,w)=>{const k=s>0?'_l':'_r';point('upperleg'+k,s*thigh[0],thigh[1],thigh[2],w);point('lowerleg'+k,s*shin[0],shin[1],shin[2],w)}
  const guard=(s,w)=>arm(s,[.25,-.75,.5],[-.35,.75,.65],w)

  function apply(state){
    if(!state)return
    names.forEach((n,i)=>kept[i].copy(rig[n].quaternion))
    on=true
    root.updateMatrixWorld(true)
    const {kind,u,side:s,aim}=state
    f.set(aim.x,0,aim.z)
    if(f.lengthSq()<1e-4)f.set(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y))
    f.normalize();l.set(f.z,0,-f.x)
    const y=Math.max(-.9,Math.min(.9,aim.y)),flat=Math.sqrt(1-y*y)
    const w=smooth(0,.14,u)*(1-smooth(.72,1,u))
    // Drawn back, thrown, held a moment, brought home.
    const cock=smooth(0,.18,u)*(1-smooth(.2,.4,u)),hit=smooth(.22,.42,u)
    if(kind==='jab'){
      spin('hip',up,-s*(.35*cock-.45*hit)*w)
      spin('spine_03',up,-s*(.5*cock-.5*hit)*w)
      spin('spine_02',l,.16*hit*w)
      guard(-s,w)
      if(hit<.5)arm(s,[.35,-.55,-.6],[0,.3,.9],w)
      else arm(s,[.02,y,flat],[-.03,y,flat],w)
      leg(-s,[.12,-.8,.6],[.05,-1,-.12],.8*w);leg(s,[.12,-.85,-.5],[0,-.75,-.65],.7*w)
    }else if(kind==='kick'){
      spin('spine_02',l,-.42*hit*w);spin('hip',up,-s*(.3*cock-.5*hit)*w)
      guard(1,w);guard(-1,w)
      if(hit<.4)leg(s,[.1,.05,1],[0,-1,-.1],w)
      else leg(s,[0,y+.06,flat],[0,y,flat],w)
      leg(-s,[.05,-1,-.08],[0,-1,-.15],.8*w)
    }else if(kind==='spin'){
      // Right round on the hips with one leg out.
      spin('hip',up,-s*2*Math.PI*smooth(.05,.8,u))
      const c=2*Math.PI*smooth(.05,.8,u),x=Math.sin(c)*s,z=Math.cos(c)
      const across=f.clone();f.multiplyScalar(z).addScaledVector(l,-x);l.set(f.z,0,-f.x)
      arm(1,[.9,.15,-.2],[.7,.3,.5],w);arm(-1,[.9,.15,-.2],[.7,.3,.5],w)
      leg(s,[.55,.12,.85],[.45,.1,.9],w);leg(-s,[.05,-1,0],[0,-1,-.2],w)
      f.copy(across);l.set(f.z,0,-f.x)
    }else if(kind==='upper'){
      spin('hip',up,s*.7*hit*w);spin('spine_02',l,(.45*cock-.3*hit)*w)
      guard(-s,w)
      if(hit<.35)arm(s,[.3,-.9,-.2],[0,-.2,1],w)
      else arm(s,[.05,1,.35],[-.05,1,.12],w)
      leg(s,[.05,-.3,.9],[0,-1,-.3],hit*w);leg(-s,[.05,-1,-.1],[0,-1,-.25],w)
    }else if(kind==='slam'){
      // Over in the air, then both fists down.
      spin('hip',l,2*Math.PI*smooth(.02,.42,u))
      const tuck=smooth(0,.12,u)*(1-smooth(.34,.44,u))
      if(tuck<.5){arm(1,[.05,hit<.6?1:-.75,.5],[-.1,hit<.6?.9:-.8,.5],w);arm(-1,[.05,hit<.6?1:-.75,.5],[-.1,hit<.6?.9:-.8,.5],w)}
      leg(1,[.12,-.55,-.6],[0,-.3,-1],.8*w);leg(-1,[.12,-.55,-.6],[0,-.3,-1],.8*w)
    }else if(kind==='dive'){
      // Both feet first.
      spin('hip',l,-1.15*w)
      leg(1,[.08,y,flat],[.04,y,flat],w);leg(-1,[.08,y,flat],[.04,y,flat],w)
      arm(1,[.75,.5,-.4],[.6,.6,-.3],w);arm(-1,[.75,.5,-.4],[.6,.6,-.3],w)
    }else if(kind==='cast'){
      spin('spine_03',up,s*.35*w)
      arm(s,[.03,y,flat],[0,y+.08,flat],w)
    }else if(kind==='hold'){
      // Leaning against the weight on the line, both hands on it.
      spin('spine_02',l,-.18)
      arm(1,[.2,y*.8-.15,flat],[-.2,y*.8+.05,flat],1);arm(-1,[.2,y*.8-.15,flat],[-.2,y*.8+.05,flat],1)
    }else if(kind==='swat'){
      // The back of a great arm, right across.
      spin('hip',up,-s*(.55*cock-.75*hit)*w);spin('spine_03',up,-s*(.5*cock-.7*hit)*w)
      const k=smooth(.18,.46,u)*Math.PI*.9-.5
      arm(s,[Math.cos(k),y*.6+.05,Math.sin(k)],[Math.cos(k+.25),y*.6+.05,Math.sin(k+.25)],w)
      arm(-s,[.6,-.7,-.1],[.2,-.4,.9],w)
      leg(1,[.32,-.9,.15],[.1,-1,-.12],.7*w);leg(-1,[.32,-.9,-.1],[.1,-1,-.2],.7*w)
    }else if(kind==='clap'){
      // Arms thrown wide, then the two palms together.
      spin('spine_02',l,(-.3*cock+.28*hit)*w)
      const k=smooth(.26,.42,u)
      arm(1,[1-.86*k,.12,-.35+1.3*k],[1-1.12*k,.12,-.1+1.1*k],w);arm(-1,[1-.86*k,.12,-.35+1.3*k],[1-1.12*k,.12,-.1+1.1*k],w)
      leg(1,[.3,-.9,.25],[.1,-1,-.15],.8*w);leg(-1,[.3,-.9,-.2],[.1,-1,-.3],.8*w)
    }else if(kind==='quake'){
      // Both fists over the head and down into the floor.
      const k=smooth(.24,.44,u)
      spin('spine_02',l,(-.35*(1-k)+.75*k)*w);spin('spine_03',l,.35*k*w)
      arm(1,[.22,1-1.75*k,-.1+.8*k],[-.08,1-1.9*k,.1+.5*k],w);arm(-1,[.22,1-1.75*k,-.1+.8*k],[-.08,1-1.9*k,.1+.5*k],w)
      leg(1,[.45,-.6,.7],[.05,-1,-.5],k*w);leg(-1,[.4,-.8,-.1],[.05,-.6,-.85],k*w)
    }else if(kind==='bite'){
      // The whole upper body thrown at them, claws round the sides.
      spin('spine_02',l,(-.45*cock+.55*hit)*w);spin('neck',l,(-.5*cock+.35*hit)*w)
      const k=smooth(.2,.42,u)
      arm(1,[1-.75*k,.25,-.2+1.1*k],[.8-1.1*k,.1,.5+.4*k],w);arm(-1,[1-.75*k,.25,-.2+1.1*k],[.8-1.1*k,.1,.5+.4*k],w)
      leg(s,[.1,-.55,.8],[0,-1,-.2],.8*w);leg(-s,[.1,-.85,-.55],[0,-.7,-.7],.8*w)
    }else if(kind==='burst'){
      const k=smooth(.24,.44,u)
      spin('spine_02',l,(.6*(1-k)-.35*k)*w);spin('neck',l,-.3*k*w)
      for(const e of [1,-1]){arm(e,[.3+.7*k,-.5+.9*k,.6-.7*k],[-.4+1.3*k,.3+.3*k,.8-.8*k],w);leg(e,[.35,-.85,.2*e],[.1,-1,-.2],.7*w)}
    }else if(kind==='carry'){
      // A weight held overhead.
      spin('spine_02',l,-.12)
      arm(1,[.42,.9,.12],[-.12,1,.02],1);arm(-1,[.42,.9,.12],[-.12,1,.02],1)
    }else if(kind==='hurl'){
      const k=smooth(.05,.4,u)
      spin('spine_02',l,(-.4+.8*k)*w)
      arm(1,[.3,1-.9*k,-.4+1.4*k],[.0,1-.8*k,-.3+1.3*k],w);arm(-1,[.3,1-.9*k,-.4+1.4*k],[.0,1-.8*k,-.3+1.3*k],w)
    }else if(kind==='dash'){
      // Flat out: leaning in, knees and elbows a blur.
      const c=(state.phase??0)*2*Math.PI,q=Math.sin(c),v=Math.cos(c),k=state.w??1
      spin('spine_02',l,.42*k)
      for(const [i,e] of [[1,1],[-1,-1]]){
        const h=e*q,g=e*v
        leg(i,[.05,-1+.35*Math.max(0,h),.95*h],[0,-1+.8*Math.max(0,g),-.15-1.1*Math.max(0,g)],k)
        arm(i,[.22,-.8,-.95*h],[-.12,.15+.35*Math.max(0,-h),.9-.4*Math.max(0,h)],k)
      }
    }else if(kind==='hurt'){
      spin('spine_02',l,-.55*w);spin('neck',l,-.3*w)
      arm(1,[.8,-.2,.5],[.4,.1,.8],w);arm(-1,[.8,-.2,.5],[.4,.1,.8],w)
    }
  }
  return {apply,restore}
}
