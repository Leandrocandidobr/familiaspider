// Small jointed figures drawn as instances: passers-by and scrap robots.
// Each body part is one instanced mesh for everyone of a kind, so a street
// of people costs a dozen draws. A figure is a plain record; `pose` says how
// its joints stand, in radians, and `set` writes its parts for the frame.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const tint=(g,hex,glow=0)=>{
  g=g.index?g.toNonIndexed():g
  const c=new T.Color(hex),n=g.attributes.position.count
  const color=new Float32Array(n*3),surface=new Float32Array(n*3)
  for(let i=0;i<n;i++){color.set([c.r,c.g,c.b],3*i);surface.set([0,glow,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3))
  g.setAttribute('surface',new T.BufferAttribute(surface,3))
  return g
}
const ball=(rx,ry,rz,x=0,y=0,z=0,n=12)=>new T.SphereGeometry(1,n,Math.round(n*.7)).scale(rx,ry,rz).translate(x,y,z)
// A limb hanging from its joint at the origin, `l` long.
const limb=(r0,r1,l,n=9)=>mergeGeometries([
  new T.CylinderGeometry(r0,r1,l,n,1,true).translate(0,-l/2,0).toNonIndexed(),
  ball(r0,r0*.9,r0,0,0,0,n).toNonIndexed(),ball(r1,r1*.9,r1,0,-l,0,n).toNonIndexed()])
const block=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
const all=list=>mergeGeometries(list)

const white=0xffffff
export const SIZE={hip:.9,neck:.5,shoulder:.19,upper:.27,fore:.25,thigh:.43,shin:.42,pelvis:.09}

// `person`: soft shapes, coloured by instance. The eyes and mouth are dark.
const person=()=>({
  head:all([tint(ball(.102,.128,.112,0,.17,.01,16),white),tint(ball(.045,.07,.045,0,.03,0),white),
    tint(ball(.024,.03,.028,0,.158,.118),white),
    ...[-1,1].flatMap(s=>[tint(ball(.022,.026,.012,s*.04,.187,.104),0xf4efe9),tint(ball(.012,.017,.008,s*.04,.186,.114),0x1b1210),
      tint(block(.036,.007,.012,s*.041,.222,.108),0x2b1c16),tint(ball(.014,.028,.02,s*.102,.17,0),white)]),
    tint(block(.045,.008,.01,0,.108,.107),0x7a3a34)]),
  hair:tint(all([ball(.112,.105,.118,0,.222,-.012,14).toNonIndexed(),ball(.1,.1,.06,0,.15,-.075,12).toNonIndexed()]),white),
  torso:tint(all([ball(.185,.13,.115,0,.4,0,14).toNonIndexed(),new T.CylinderGeometry(.165,.15,.4,14,1).scale(1,1,.68).translate(0,.2,0).toNonIndexed()]),white),
  hips:tint(ball(.155,.12,.115,0,.0,0,14),white),
  upper:tint(limb(.056,.046,SIZE.upper),white), fore:tint(limb(.047,.038,SIZE.fore),white),
  hand:tint(ball(.036,.056,.03,0,-.05,0),white),
  thigh:tint(limb(.083,.06,SIZE.thigh),white), shin:tint(limb(.06,.045,SIZE.shin),white),
  shoe:tint(ball(.05,.045,.115,0,-.01,.05),white)
})
// `robot`: put together from scrap: a pot for a head, a barrel chest,
// stovepipe limbs and big round fists. The visor and the lamp are lit.
const robot=()=>({
  head:all([tint(new T.CylinderGeometry(.125,.14,.2,14).translate(0,.16,0),white),tint(ball(.126,.07,.126,0,.26,0,14),white),
    tint(block(.2,.055,.05,0,.175,.115),0x15181c),
    ...[-1,1].map(s=>tint(ball(.026,.022,.012,s*.05,.176,.142),0xffc25a,.55)),
    tint(block(.13,.03,.04,0,.095,.125),0x2a2d31),tint(new T.CylinderGeometry(.05,.05,.08,10).translate(0,.03,0),0x34383d)]),
  hair:all([tint(new T.CylinderGeometry(.008,.008,.13,6).translate(.06,.37,0),0x3a3f45),tint(ball(.024,.024,.024,.06,.445,0),white)]),
  torso:all([tint(new T.CylinderGeometry(.215,.17,.42,16).scale(1,1,.82).translate(0,.26,0),white),
    tint(new T.TorusGeometry(.205,.018,6,18).rotateX(Math.PI/2).scale(1,1,.82).translate(0,.38,0),0x3b4046),
    tint(new T.TorusGeometry(.18,.016,6,18).rotateX(Math.PI/2).scale(1,1,.82).translate(0,.12,0),0x3b4046),
    tint(block(.15,.13,.03,0,.27,.165),0x4a5057),tint(ball(.03,.03,.02,.035,.29,.185),0xffc25a,.4),
    ...[-1,1].map(s=>tint(ball(.085,.075,.085,s*.215,.42,0),white))]),
  hips:all([tint(ball(.13,.1,.11,0,0,0,14),0x3f454b)]),
  upper:tint(limb(.05,.044,SIZE.upper),0x5a6067), fore:tint(limb(.062,.074,SIZE.fore),white),
  hand:tint(ball(.085,.085,.085,0,-.06,0,12),white),
  thigh:tint(limb(.062,.052,SIZE.thigh),0x5a6067), shin:tint(limb(.074,.086,SIZE.shin),white),
  shoe:tint(all([block(.13,.075,.24,0,-.005,.045).toNonIndexed()]),0x43494f)
})

const pairs=new Set(['upper','fore','hand','thigh','shin','shoe'])
const M=()=>new T.Matrix4()

export function puppets(ctx,kind,most){
  const parts=(kind==='robot'?robot:person)(), meshes={}
  const material=ctx.material({side:T.FrontSide,dynamic:true,name:kind==='robot'?'Scrap robots':'Passers-by'})
  const group=new T.Group()
  group.name=kind==='robot'?'Scrap robots':'Passers-by'
  for(const name in parts){
    const count=most*(pairs.has(name)?2:1)
    const mesh=meshes[name]=new T.InstancedMesh(parts[name],material,count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,new T.Color(white))
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.count=0
    group.add(mesh)
  }
  ctx.scene.add(group)
  const root=M(),body=M(),chest=M(),a=M(),b=M(),c=M(),m=M(),q=new T.Quaternion(),e=new T.Euler(),one=V(1,1,1),at=V()
  let n=0
  const joint=(out,parent,x,y,z,rx=0,ry=0,rz=0)=>out.multiplyMatrices(parent,m.compose(at.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),one))
  const write=(name,i,matrix,color)=>{
    meshes[name].setMatrixAt(i,matrix)
    meshes[name].setColorAt(i,color)
  }
  function begin(){n=0}
  // `f`: {p, turn (quaternion), size, pose, colours}. A pose holds:
  // lift, lean, twist, roll, nod, look, armL/armR [swing, out, elbow],
  // legL/legR [swing, out, knee].
  function set(f){
    if(n>=most)return
    const {pose,colours:k}=f,S=SIZE
    root.compose(f.p,f.turn,at.setScalar(f.size??1))
    joint(body,root,0,S.hip+(pose.lift??0),0,pose.tip??0,0,pose.roll??0)
    write('hips',n,body,k.legs)
    joint(chest,body,0,.04,0,pose.lean??0,pose.twist??0,0)
    write('torso',n,chest,k.top)
    joint(a,chest,0,S.neck,0,pose.nod??0,pose.look??0,0)
    write('head',n,a,k.skin)
    write('hair',n,a,k.hair)
    for(const [i,s] of [[0,1],[1,-1]]){
      const arm=i?pose.armR:pose.armL,leg=i?pose.legR:pose.legL,j=2*n+i
      joint(a,chest,s*(S.shoulder+.015),.42,0,-arm[0],0,s*arm[1])
      write('upper',j,a,k.top)
      joint(b,a,0,-S.upper,0,-arm[2],0,0)
      write('fore',j,b,k.top)
      joint(c,b,0,-S.fore,0)
      write('hand',j,c,k.skin)
      joint(a,body,s*S.pelvis,-.03,0,-leg[0],0,s*leg[1])
      write('thigh',j,a,k.legs)
      joint(b,a,0,-S.thigh,0,leg[2],0,0)
      write('shin',j,b,k.legs)
      joint(c,b,0,-S.shin,0,leg[0]-leg[2]-(pose.tip??0))
      write('shoe',j,c,k.shoes)
    }
    n++
  }
  function end(){
    for(const name in meshes){
      const mesh=meshes[name]
      mesh.count=n*(pairs.has(name)?2:1)
      mesh.visible=n>0
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
  end()
  return {begin,set,end,group}
}

export const rest=()=>({lift:0,lean:0,twist:0,roll:0,tip:0,nod:0,look:0,armL:[0,.12,.2],armR:[0,.12,.2],legL:[0,.02,.05],legR:[0,.02,.05]})
// Walk or run: `phase` in strides, `pace` 0..1 from a stroll to a run.
export function stride(pose,phase,pace){
  const w=phase*2*Math.PI,k=.42+.5*pace
  const leg=(o,u)=>{
    const s=Math.sin(u)
    o[0]=k*s+.1*pace;o[1]=.02
    o[2]=.08+(.65+.75*pace)*Math.max(0,Math.cos(u))**1.4+.12*pace
  }
  leg(pose.legL,w);leg(pose.legR,w+Math.PI)
  pose.armL[0]=-(.38+.5*pace)*Math.sin(w);pose.armR[0]=(.38+.5*pace)*Math.sin(w)
  pose.armL[1]=pose.armR[1]=.1
  pose.armL[2]=pose.armR[2]=.25+1.15*pace
  pose.lift=-.03-.02*pace+.022*(1+pace)*Math.cos(2*w)
  pose.lean=.04+.2*pace;pose.twist=.12*Math.sin(w);pose.nod=-.02;pose.look=0;pose.roll=pose.tip=0
  return pose
}
