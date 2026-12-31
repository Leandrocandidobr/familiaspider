// Blows, laid over whatever pose the figure is in, after every other solver
// (player/index.js). `state` is what the fight asks for this tick:
// {kind, u, side, aim}: u runs 0..1 over the blow and lands near .45, side is
// +1 for the left limb, aim is the unit direction of the target in the world.
import * as T from 'three'

const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
// Blows struck with an open hand.
// The blows of the family's schools (game/brawl/estilos.js), for a body that has
// not learnt them: the nearest it knows.
const PARECIDO={direto:'jab',gancho:'upper',joelho:'kick',chute:'kick',giratoria:'spin',rasteira:'spin',pisada:'kick',doispes:'dive',murro:'jab',arranha:'swat',compasso:'spin',aubatido:'kick',helice:'spin',helicona:'spin',
  cruzadao:'jab',ombrada:'dive',cometa:'dive',foguete:'upper',ippon:'yank',furacao:'spin',machado:'kick',cotovelo:'jab',sacarolha:'spin',rajada:'kick'}
const OPEN=new Set(['larga','ergue','voo','cadeira','deitado','parafuso','estrela','sentado','estica','pedalada','aviao','flecha','tchau','pirueta','giro','mortal','celular','cast','clap','bite','burst','hurt'])
const names=['hip','spine_02','spine_03','neck','upperarm_l','lowerarm_l','upperarm_r','lowerarm_r','upperleg_l','lowerleg_l','upperleg_r','lowerleg_r']

// How far each joint of a finger folds in a fist, in degrees.
const FOLD={index:[62,88,58],middle:[66,90,58],ring:[70,90,58],pinky:[72,88,56],thumb:[12,30,38]}

// `bind`: each bone's matrix at rest. A limb is aimed from how it hangs at
// rest on the bone that carries it, not from the pose it was in, so it never
// comes round twisted, with the wrist or the elbow wrung out.
export function strikes(bones,root,bind){
  const find=name=>bones.find(b=>b.name===name)
  const rig=Object.fromEntries(names.map(n=>[n,find(n)]))
  const ends={upperarm_l:'lowerarm_l',lowerarm_l:'hand_l',upperarm_r:'lowerarm_r',lowerarm_r:'hand_r',
    upperleg_l:'lowerleg_l',lowerleg_l:'foot_l',upperleg_r:'lowerleg_r',lowerleg_r:'foot_r'}
  const tip=Object.fromEntries(Object.entries(ends).map(([a,b])=>[a,find(b)]))
  const at=b=>bones.indexOf(b),still={}
  for(const b of bones){
    const q=new T.Quaternion().setFromRotationMatrix(bind[at(b)])
    if(b.parent?.isBone)q.premultiply(new T.Quaternion().setFromRotationMatrix(bind[at(b.parent)]).invert())
    still[b.name]=q
  }
  const digits=[],fist=new Map(),flat=new T.Vector3(0,0,1)
  for(const k of ['_l','_r'])for(const d in FOLD)FOLD[d].forEach((angle,j)=>{
    const b=find(d+'_0'+(j+1)+k);if(!b)return
    digits.push([k,b]);fist.set(b,still[b.name].clone().multiply(new T.Quaternion().setFromAxisAngle(flat,angle*Math.PI/180)))
  })
  const all=[...names.map(n=>rig[n]),...['hand_l','hand_r','foot_l','foot_r'].map(find),...digits.map(d=>d[1])]
  const kept=all.map(()=>new T.Quaternion()),hipAt=new T.Vector3()
  let on=false,sunk=false
  const a=new T.Vector3(),b=new T.Vector3(),want=new T.Vector3(),delta=new T.Quaternion(),world=new T.Quaternion(),parent=new T.Quaternion()
  const rested=new T.Quaternion(),f=new T.Vector3(),l=new T.Vector3(),up=new T.Vector3(0,1,0)

  function restore(){
    if(!on)return
    all.forEach((b,i)=>b.quaternion.copy(kept[i]))
    if(sunk){rig.hip.position.copy(hipAt);sunk=false}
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
    const bone=rig[name]
    bone.parent.getWorldQuaternion(parent)
    rested.copy(parent).multiply(still[name])
    b.copy(tip[name].position).applyQuaternion(rested).normalize()
    want.set(0,0,0).addScaledVector(l,x).addScaledVector(up,y).addScaledVector(f,z).normalize()
    delta.setFromUnitVectors(b,want)
    rested.premultiply(delta).premultiply(parent.invert())
    if(w<1)bone.quaternion.slerp(rested,w);else bone.quaternion.copy(rested)
    bone.updateMatrixWorld(true)
    // What is at the end of it lies straight on from it.
    const end=tip[name]
    if(name.startsWith('lower'))end.quaternion.slerp(still[end.name],w),end.updateMatrixWorld(true)
  }
  // Fingers folded, or for a throw of the line, as they are.
  // A giant's hand is one piece already.
  function clench(w,only){if(root.userData.fists===false)return;for(const [k,b] of digits)if(!only||only===k)b.quaternion.slerp(fist.get(b),w)}
  const arm=(s,upper,fore,w)=>{const k=s>0?'_l':'_r';point('upperarm'+k,s*upper[0],upper[1],upper[2],w);point('lowerarm'+k,s*fore[0],fore[1],fore[2],w)}
  const leg=(s,thigh,shin,w)=>{const k=s>0?'_l':'_r';point('upperleg'+k,s*thigh[0],thigh[1],thigh[2],w);point('lowerleg'+k,s*shin[0],shin[1],shin[2],w)}
  // Down on bent knees: thighs and shins along these, and the hips lowered
  // by as much as that shortens the legs, so that the feet stay put.
  const knee=new T.Vector3(),foot_=new T.Vector3(),hipW=new T.Vector3()
  function crouch(thigh,shin,w,wide=0){
    if(w<=0)return
    rig.upperleg_l.getWorldPosition(hipW);rig.lowerleg_l.getWorldPosition(knee);find('foot_l').getWorldPosition(foot_)
    const L1=hipW.distanceTo(knee),L2=knee.distanceTo(foot_),n=v=>-v[1]/Math.hypot(...v)
    const drop=(L1*(1-n(thigh))+L2*(1-n(shin)))*w
    if(!sunk){hipAt.copy(rig.hip.position);sunk=true}
    rig.hip.getWorldPosition(a);a.y-=drop;rig.hip.parent.worldToLocal(a);rig.hip.position.copy(a);rig.hip.updateMatrixWorld(true)
    leg(1,[thigh[0]+wide,thigh[1],thigh[2]],shin,w);leg(-1,[thigh[0]+wide,thigh[1],thigh[2]],shin,w)
  }
  const guard=(s,w)=>arm(s,[.25,-.75,.5],[-.35,.75,.65],w)

  function apply(state){
    if(!state)return
    all.forEach((b,i)=>kept[i].copy(b.quaternion))
    on=true
    root.updateMatrixWorld(true)
    const {u,side:s,aim}=state,kind=PARECIDO[state.kind]??state.kind
    f.set(aim.x,0,aim.z)
    if(f.lengthSq()<1e-4)f.set(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y))
    f.normalize();l.set(f.z,0,-f.x)
    const y=Math.max(-.9,Math.min(.9,aim.y)),flat=Math.sqrt(1-y*y)
    const w=smooth(0,.14,u)*(1-smooth(.72,1,u))
    // Drawn back, thrown, held a moment, brought home.
    const cock=smooth(0,.18,u)*(1-smooth(.2,.4,u)),hit=smooth(.22,.42,u)
    if(!OPEN.has(kind))clench(kind==='carry'||kind==='hold'||kind==='dash'||kind==='gira'?1:w)
    else if(kind==='cast')clench(w,s>0?'_r':'_l')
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
    }else if(kind==='yank'){
      // The line thrown, taken in both hands and hauled in past the hip.
      const k=smooth(.3,.52,u)
      spin('hip',up,-s*(.25-.7*k)*w);spin('spine_02',l,(.12-.42*k)*w)
      arm(s,[.04+.1*k,y*(1-k)-.25*k,flat*(1-k)+.35*k],[.02-.1*k,y*(1-k)-.1*k,flat*(1-k)-.75*k],w)
      arm(-s,[.1,y*(1-k)-.5*k-.1,flat*(1-k)+.5*k],[-.25,y*(1-k)+.1,flat*(1-k)+.55*k],w)
      leg(s,[.2,-.85,.5],[.05,-1,-.1],.8*w);leg(-s,[.2,-.85,-.45],[0,-.8,-.55],.8*w)
    }else if(kind==='whip'){
      // Right round, the line out at the end of a straight arm.
      const c=2*Math.PI*smooth(.08,.86,u)
      spin('hip',up,-s*c)
      const x=Math.sin(c)*s,z=Math.cos(c),across=f.clone();f.multiplyScalar(z).addScaledVector(l,-x);l.set(f.z,0,-f.x)
      arm(s,[.75,.1,.65],[.7,.08,.7],w);arm(-s,[.3,-.7,.3],[-.4,.5,.7],w)
      leg(s,[.32,-.85,.3],[.08,-1,-.15],w);leg(-s,[.3,-.9,-.25],[.05,-.95,-.3],w)
      f.copy(across);l.set(f.z,0,-f.x)
    }else if(kind==='cast'){
      spin('spine_03',up,s*.35*w)
      arm(s,[.03,y,flat],[0,y+.08,flat],w)
    }else if(kind==='hold'){
      // Leaning against the weight on the line, both hands on it.
      spin('spine_02',l,-.18)
      arm(1,[.2,y*.8-.15,flat],[-.2,y*.8+.05,flat],1);arm(-1,[.2,y*.8-.15,flat],[-.2,y*.8+.05,flat],1)
    }else if(kind==='gira'){
      // Turning on the spot with a weight on the line: arms straight out to
      // it, the whole body thrown back, heels dug in, one foot past the other.
      const k=state.w??1,c=(state.phase??0)*2*Math.PI
      const j=e=>Math.max(0,Math.sin(c+(e>0?0:Math.PI)))
      crouch([.26,-.86,.44],[.04,-.98,-.02],.55+.45*k)
      for(const e of [1,-1])leg(e,[.26,-.86+.30*j(e),.44+.10*j(e)],[.04,-.98+.10*j(e),-.02-.42*j(e)],1)
      spin('hip',l,-(.10+.30*k));spin('spine_02',l,-(.12+.16*k));spin('neck',l,(.12+.22*k))
      arm(1,[.10,y,flat],[-.13,y+.02,flat],1);arm(-1,[.10,y,flat],[-.13,y+.02,flat],1)
    }else if(kind==='larga'){
      // Let go: the arms fly on after it, a step to keep the balance.
      const k=smooth(0,.12,u)*(1-smooth(.55,1,u))
      spin('spine_02',l,.22*k);spin('hip',up,-.35*k)
      arm(1,[.30,.30,.95],[.10,.35,.95],k);arm(-1,[.30,.30,.95],[.10,.35,.95],k)
      leg(1,[.22,-.85,.55],[.05,-1,-.12],.9*k);leg(-1,[.22,-.90,-.42],[.0,-.82,-.55],.9*k)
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
      const q=Math.sin(performance.now()/260)*.02
      spin('spine_02',l,-.14+q)
      arm(1,[.62,.80,.10],[.02+q,1,.02],1);arm(-1,[.62,.80,.10],[.02-q,1,.02],1)
    }else if(kind==='hurl'){
      // Drawn back over the head, a step in, and away with both hands.
      const back=smooth(0,.26,u)*(1-smooth(.26,.42,u)),k=smooth(.24,.46,u),o=1-smooth(.74,1,u)
      spin('spine_02',l,(-.50*back+.62*k)*o);spin('hip',l,(-.12*back+.16*k)*o)
      arm(1,[.50,1-1.05*k,-.55*back+1.05*k],[.06,1-1.05*k,-.75*back+1.15*k],o);arm(-1,[.50,1-1.05*k,-.55*back+1.05*k],[.06,1-1.05*k,-.75*back+1.15*k],o)
      leg(1,[.24,-.9,.55*k+.1],[.05,-1,-.10-.2*k],.9*o);leg(-1,[.24,-.95,-.35*k-.1],[.02,-.92,-.42*k],.9*o)
    }else if(kind==='pisa'){
      // A knee up to the chest, and the foot through the street.
      const cima=smooth(.02,.40,u)*(1-smooth(.50,.60,u)),bate=smooth(.52,.62,u)*(1-smooth(.86,1,u))
      spin('spine_02',l,-.24*cima+.42*bate);spin('hip',f,s*.12*cima)
      arm(1,[.86,-.10+.35*cima-.35*bate,.05],[.30,.35*cima-.6*bate,.75],Math.max(cima,bate));arm(-1,[.86,-.10+.35*cima-.35*bate,.05],[.30,.35*cima-.6*bate,.75],Math.max(cima,bate))
      if(cima>.02){leg(-s,[.14,-1,-.04],[.02,-1,-.06],cima);leg(s,[.26,.22,1],[.02,-.98,-.10],cima)}
      if(bate>.02)crouch([.40,-.80,.46],[.04,-.92,-.36],bate*.9)
    }else if(kind==='ergue'){
      // Down for it, both hands under, and up over the head.
      const baixo=smooth(0,.22,u)*(1-smooth(.34,.70,u)),sobe=smooth(.34,.86,u),q=smooth(0,.16,u)
      if(baixo>.02)crouch([.46,-.52,.74],[.02,-.84,-.55],baixo)
      spin('spine_02',l,.72*baixo-.16*sobe);spin('spine_03',l,.24*baixo);spin('neck',l,-.45*baixo)
      const mid=4*sobe*(1-sobe)
      const A=[.50+.12*sobe,-.86+1.66*sobe,.62*(1-sobe)+.45*mid+.10],B=[-.10+.12*sobe,-.55+1.55*sobe,.85*(1-sobe)+.35*mid+.02]
      arm(1,A,B,q);arm(-1,A,B,q)
    }else if(kind==='agacha'){
      // Gathering itself: on its haunches, arms back, shaking with it.
      const k=state.w,q=Math.random()-.5,z=(state.u??0)
      crouch([.44,-.58+.20*(1-z),.70],[.02,-.84,-.54],k)
      spin('spine_02',l,(.50+.12*z)*k+.02*q*z);spin('neck',l,-.46*k)
      for(const e of [1,-1])arm(e,[.52,-.70+.03*q*z,-.60-.2*z],[.10,-.82,.10-.55*z],k)
    }else if(kind==='saltao'){
      // Off like a shot, balled up over the top, both fists ready coming down.
      const vai=1-smooth(.10,.26,u),bola=smooth(.10,.26,u)*(1-smooth(.62,.80,u)),cai=smooth(.62,.80,u),k=state.w??1
      spin('hip',l,(.30*vai+.10*bola-.10*cai)*k);spin('spine_02',l,(-.18*vai+.30*bola-.28*cai)*k);spin('neck',l,(-.25*vai-.30*bola+.25*cai)*k)
      for(const e of [1,-1]){
        const m=.06*Math.sin((state.t??0)*7+e)
        arm(e,[.36*vai+.86*bola+.34*cai,-.80*vai+.28*bola+.96*cai+m,-.45*vai-.38*bola-.20*cai],[.10*vai+.30*bola-.34*cai,-.86*vai+.80*bola+.62*cai,-.30*vai+.36*bola-.70*cai],k)
        leg(e,[.12*vai+.42*bola+.28*cai,-1*vai-(.16+.12*e)*bola-.72*cai,-(.10+.22*e)*vai+.92*bola+.50*cai],[.02,-1*vai-.74*bola-.86*cai,-.30*vai-.66*bola-.55*cai],k)
      }
    }else if(kind==='baque'){
      // Into the ground on both fists and one knee; then up again.
      const k=1-smooth(.46,1,u),q=smooth(0,.07,u)
      crouch([.52,-.40,.78],[.04,-.72,-.70],k*q)
      spin('spine_02',l,.80*k*q);spin('spine_03',l,.26*k*q);spin('neck',l,-.62*k*q)
      arm(1,[.44,-.88,.42],[.02,-1,.10],k*q);arm(-1,[.44,-.88,.42],[.02,-1,.10],k*q)
    }else if(kind==='escala'){
      // Up a wall by main force: a hand driven into it, the body hauled past
      // it, and then the other. `phase` runs once for the two of them.
      const c=(state.phase??0)*Math.PI*2,k=state.w??1
      spin('spine_02',l,-.10*k);spin('hip',up,.16*Math.sin(c)*k);spin('neck',l,-.34*k)
      for(const e of [1,-1]){
        const t=((state.phase??0)+(e>0?0:.5))%1,sobe=smooth(0,.20,t),puxa=smooth(.24,1,t),alto=sobe*(1-puxa)
        // From the hip, back and up, then forward into the wall; and hauled down.
        const solta=1-sobe
        arm(e,[.62-.34*alto,-.10+1.05*alto-.10*solta,.72-.30*alto-.75*Math.sin(Math.PI*sobe)*(sobe<1?1:0)],[-.05+.05*alto,.42+.45*alto,.86-.30*alto],k)
        const j=smooth(.30,.62,t)*(1-smooth(.80,1,t))
        leg(e,[.48,-.62+.62*j,.56+.30*j],[.05,-.86,-.36+.14*j],k)
      }
    }else if(kind==='dash'){
      // Flat out: leaning in, knees and elbows a blur.
      const c=(state.phase??0)*2*Math.PI,q=Math.sin(c),v=Math.cos(c),k=state.w??1
      spin('spine_02',l,.42*k)
      for(const [i,e] of [[1,1],[-1,-1]]){
        const h=e*q,g=e*v
        leg(i,[.05,-1+.35*Math.max(0,h),.95*h],[0,-1+.8*Math.max(0,g),-.15-1.1*Math.max(0,g)],k)
        arm(i,[.22,-.8,-.95*h],[-.12,.15+.35*Math.max(0,-h),.9-.4*Math.max(0,h)],k)
      }
    }else if(kind==='tchau'){
      // Goodbye, with the free hand, half turned to whoever is behind.
      const k=state.w,q=Math.sin(u*Math.PI*9)*smooth(.1,.2,u)*(1-smooth(.85,.97,u))
      spin('spine_03',up,s*.55*k);spin('neck',up,s*.75*k)
      arm(s,[.78,.62,-.12],[.18+.55*q,1,-.10],k)
    }else if(kind==='pirueta'){
      // Once round the line, the arm that holds it still on it.
      const k=state.w,c=2*Math.PI*smooth(.04,.94,u)
      spin('hip',up,s*c)
      const x=Math.sin(c)*s,z=Math.cos(c),af=f.clone(),al=l.clone(),n=Math.hypot(aim.x,aim.y,aim.z)||1
      f.set(0,0,1);l.set(1,0,0)
      arm(s,[s*aim.x/n,aim.y/n,aim.z/n],[s*aim.x/n,aim.y/n,aim.z/n],1)
      f.copy(af).multiplyScalar(z).addScaledVector(al,x);l.set(f.z,0,-f.x)
      arm(-s,[.95,.25,-.1],[.85,.45,.1],k)
      leg(s,[.06,-1,.12],[.02,-1,-.1],k);leg(-s,[.20,-.55,.8],[-.12,-.75,-.65],k)
      f.copy(af);l.copy(al)
    }else if(kind==='giro'){
      // A spin like a top's, arms and legs drawn in, then thrown open.
      const c=4*Math.PI*smooth(0,.92,u),k=state.w*(1-smooth(.86,1,u)),wide=smooth(.62,.82,u)
      spin('hip',up,s*c)
      const x=Math.sin(c)*s,z=Math.cos(c),af=f.clone(),al=l.clone()
      f.multiplyScalar(z).addScaledVector(al,x);l.set(f.z,0,-f.x)
      for(const e of [1,-1]){
        arm(e,[.15+.85*wide,-.45+.65*wide,.65-.6*wide],[-.85+1.7*wide,.45-.1*wide,.35],k)
        leg(e,[.06+.42*wide,-1+.2*wide,e*.12*wide],[-.02+.3*wide,-1,-.12],k)
      }
      f.copy(af);l.copy(al)
    }else if(kind==='mortal'){
      // Heels over head, tucked, and out of it like a star.
      const c=2*Math.PI*smooth(.02,.9,u),k=state.w*(1-smooth(.88,1,u)),tuck=smooth(.02,.18,u)*(1-smooth(.62,.82,u)),wide=1-tuck
      spin('hip',l,-c)
      const af=f.clone(),au=up.clone(),x=Math.sin(c),z=Math.cos(c)
      f.copy(af).multiplyScalar(z).addScaledVector(au,x);up.copy(au).multiplyScalar(z).addScaledVector(af,-x)
      for(const e of [1,-1]){
        arm(e,[.18+.75*wide,-.35+.75*wide,.75-.6*wide],[-.25+1.1*wide,-.45+.95*wide,.7-.6*wide],k)
        leg(e,[.10+.4*wide,-.05-.8*wide,1-.9*wide],[.02+.3*wide,-.75-.2*wide,-.75+.7*wide],k)
      }
      f.copy(af);up.copy(au)
    }else if(kind==='parafuso'){
      // Laid out straight and turning about its own length, like a screw.
      const c=2*Math.PI*smooth(.04,.92,u),k=state.w*(1-smooth(.86,1,u)),flat=smooth(.0,.22,u)*(1-smooth(.72,.95,u))
      spin('hip',l,1.15*flat*k)
      const along=up.clone().applyAxisAngle(l,1.15*flat*k)
      spin('hip',along,s*c)
      const af=f.clone(),al=l.clone(),au=up.clone()
      f.applyAxisAngle(l,1.15*flat*k);up.copy(along);f.applyAxisAngle(along,s*c);l.applyAxisAngle(along,s*c)
      for(const e of [1,-1]){
        arm(e,[.22+.5*(1-flat),.9*flat-.1,.25],[-.25+.7*(1-flat),.95*flat,.25],k)
        leg(e,[.05+.2*(1-flat),-1,.05*e],[.0,-1,-.10-.25*(e*s>0?1:0)],k)
      }
      f.copy(af);l.copy(al);up.copy(au)
    }else if(kind==='estrela'){
      // Thrown wide open at the top of the flight, chest to the sky, then
      // gathered for the next line.
      const k=state.w*smooth(0,.16,u)*(1-smooth(.78,1,u)),q=Math.sin(u*Math.PI*2)
      spin('spine_02',l,-.42*k);spin('neck',l,-.30*k);spin('hip',l,(-.35+.25*q)*k);spin('hip',f,s*.35*q*k)
      arm(1,[.86,.50+.10*q,-.22],[.80,.62,-.15],k);arm(-1,[.86,.50-.10*q,-.22],[.80,.62,-.15],k)
      leg(s,[.42,-.80,.35],[.20,-.85,-.40],k);leg(-s,[.38,-.80,-.42],[.25,-.80,-.55],k)
    }else if(kind==='sentado'){
      // At home on the line: sat back in the air, one ankle on the other
      // knee, the free arm behind the head.
      const k=state.w,q=Math.sin((state.t??0)*3)*.06
      spin('hip',l,-.42*k);spin('neck',l,.25*k)
      arm(-s,[.80,.55,-.18],[-.82,.42,-.30],k)
      leg(s,[.10,.10+q,1],[.02,-1,.12+q],k);leg(-s,[.52,.02+q,.85],[-.92,-.18,.30],k)
    }else if(kind==='estica'){
      // Reaching out along the arc: one arm, one leg and the back in a line.
      const k=state.w*smooth(0,.2,u),q=Math.sin(u*Math.PI)
      spin('spine_02',l,-.30*q*k);spin('spine_03',up,s*.45*q*k);spin('neck',up,s*.35*k)
      arm(s,[.55,.10-.35*q,-.80],[.45,.05-.30*q,-.88],k)
      leg(s,[.10,-.62,-.78],[.05,-.50,-.86],k);leg(-s,[.10,-.45,.90],[.02,-.95,-.32],k)
    }else if(kind==='pedalada'){
      // Running on the air under the line.
      const k=state.w,c=u*Math.PI*6
      spin('hip',l,.18*k)
      for(const e of [1,-1]){
        const q=Math.sin(c)*e,v=Math.cos(c)*e
        leg(e,[.05,-.80+.35*Math.max(0,q),.85*q],[0,-1+.55*Math.max(0,v),-.15-.95*Math.max(0,v)],k)
        if(e===-s)arm(e,[.22,-.80,-.85*q],[-.12,.05,.95],k)
      }
    }else if(kind==='aviao'){
      // Flat on the air, arms out, banking one way and the other.
      const k=state.w,q=Math.sin((state.t??0)*1.7)
      spin('hip',l,1.15*k);spin('hip',f,.32*q*k);spin('neck',l,-.75*k)
      const af=f.clone(),au=up.clone();f.applyAxisAngle(l,1.15*k);up.applyAxisAngle(l,1.15*k)
      arm(1,[1,.10+.12*q,-.12],[.98,.14,-.10],k);arm(-1,[1,.10-.12*q,-.12],[.98,.14,-.10],k)
      leg(1,[.14,-1,-.08],[.06,-.92,-.36],k);leg(-1,[.14,-1,.04],[.06,-1,-.14],k)
      f.copy(af);up.copy(au)
    }else if(kind==='flecha'){
      // Head first, arms along the sides, straight as an arrow.
      const k=state.w,q=Math.sin((state.t??0)*5)*.04
      spin('hip',l,2.35*k);spin('neck',l,-.55*k)
      const af=f.clone(),au=up.clone();f.applyAxisAngle(l,2.35*k);up.applyAxisAngle(l,2.35*k)
      for(const e of [1,-1]){arm(e,[.24,-.95,-.22+q*e],[.12,-1,-.12],k);leg(e,[.05,-1,.04*e],[.02,-1,-.10],k)}
      f.copy(af);up.copy(au)
    }else if(kind==='voo'){
      // On the air: upright and at ease when still; laid along it, one fist
      // ahead, when going. `w` how fast, `phase` the lean into a turn.
      const k=state.w??0,t=performance.now()/1000,bob=Math.sin(t*1.7),roll=(state.phase??0)
      const g=smooth(.05,.75,k),lie=1.42*g-Math.asin(Math.max(-1,Math.min(1,aim.y??0)))*g
      spin('hip',f,-roll*.75*g);spin('hip',l,lie+.05*bob*(1-g))
      spin('neck',l,-.85*g);spin('spine_02',l,-.10*g)
      // The body's own up and forward, from here on.
      const F=f.clone(),U=up.clone();f.applyAxisAngle(l,lie);up.applyAxisAngle(l,lie)
      if(g>.4)clench(1)
      const fast=smooth(.7,1,k),o=1-g
      arm(-1,[.10*g+.42*o,1*g-.80*o,.08*g-.12*o],[.02*g+.10*o,1*g-.92*o,.02+.30*o],1)
      arm(1,[.30*o+.12*g,-.92,-.10-.12*g+.14*fast*0],[.06,-.96,.16*o-.10*g],1)
      if(fast>.6)arm(1,[.16,.98,.10],[.02,1,.02],(fast-.6)/.4)
      leg(1,[.05,-1,.30*o-.02],[.0,-1,-.42*o-.05],1);leg(-1,[.05,-1,.05*o-.05-.04*Math.sin(t*3)*g],[.0,-1,-.16*o-.06],1)
      f.copy(F);up.copy(U)
    }else if(kind==='raio'){
      // Eyes on it: chest out, fists at the sides.
      const k=state.w??1;clench(1)
      spin('spine_02',l,-.12*k);arm(1,[.34,-.90,-.22],[.06,-.95,.24],k);arm(-1,[.34,-.90,-.22],[.06,-.95,.24],k)
      spin('neck',l,-Math.asin(Math.max(-.8,Math.min(.8,aim.y??0)))*.7*k)
    }else if(kind==='cadeira'){
      // On a chair: thighs level, shins down, hands on the knees; a look
      // about now and then, and a foot that swings.
      const k=state.w??1,t=state.t??performance.now()/1000,q=Math.sin(t*1.1)*.05,v=Math.sin(t*.43)
      spin('spine_02',l,(-.06+.02*Math.sin(t*1.6))*k);spin('neck',up,.42*v*Math.abs(v)*k)
      arm(1,[.26,-.86,.42],[-.10,-.36,.92],k);arm(-1,[.26,-.86,.42],[-.10,-.36,.92],k)
      leg(1,[.16,-.06,1],[.02,-1,.06+Math.max(0,q)*4],k);leg(-1,[.16,-.06,1],[.02,-1,.06+Math.max(0,-q)*4],k)
    }else if(kind==='deitado'){
      // On the back, hands behind the head, one ankle over the other.
      const k=state.w??1,t=state.t??performance.now()/1000,q=Math.sin(t*1.3)*.02
      spin('hip',l,-1.53*k);spin('neck',l,.22*k)
      const af=f.clone(),au=up.clone();f.applyAxisAngle(l,-1.53*k);up.applyAxisAngle(l,-1.53*k)
      for(const e of [1,-1])arm(e,[.86,.48,-.02+q],[-.88,.44,-.16],k)
      leg(1,[.07,-1,.02],[.0,-1,-.02],k);leg(-1,[.05,-1,.10],[-.16,-1,.02],k)
      f.copy(af);up.copy(au)
    }else if(kind==='celular'){
      // Down a long way, at ease: an arm behind the head, the phone in the
      // other hand, a leg over the other.
      const k=state.w,q=Math.sin((state.t??0)*2.3)*.05
      spin('hip',l,-.55*k);spin('neck',l,.42*k)
      // Now and then the arm goes out for a picture of it all.
      const foto=smooth(.35,.6,((state.t??0)*.42)%1)*(1-smooth(.82,.98,((state.t??0)*.42)%1))
      arm(1,[.16+.34*foto,-.30+.95*foto,.85-.25*foto],[-.52+.84*foto,.62+.10*foto,.42+q+.2*foto],k);arm(-1,[.80,.62,-.10],[-.80+.7*foto,.35+.6*foto,-.42+.3*foto],k)
      leg(1,[.10,-.30,.95],[-.42,-.55,.55+q],k);leg(-1,[.10,-.45,.85],[.02,-.95,-.10-q],k)
    }else if(kind==='mascara'){
      // Both hands on the hem, from over the crown down to the chin.
      const k=state.w,d=u,mid=4*d*(1-d)
      spin('neck',l,(.22*(1-d)-.10*d)*k)
      for(const e of [1,-1])arm(e,[.62+.25*mid,.72-1.00*d,.10+.40*d],[-.62-.10*mid,.62-.06*d,.12+.36*d],k)
    }else if(kind==='hurt'){
      spin('spine_02',l,-.55*w);spin('neck',l,-.3*w)
      arm(1,[.8,-.2,.5],[.4,.1,.8],w);arm(-1,[.8,-.2,.5],[.4,.1,.8],w)
    }
  }
  return {apply,restore}
}
