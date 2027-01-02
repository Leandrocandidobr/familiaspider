// Small jointed figures drawn as instances: passers-by and scrap robots.
// Each body part is one instanced mesh for everyone of a kind, so a street
// of people costs a dozen draws. A figure is a plain record; `pose` says how
// its joints stand, in radians, and `set` writes its parts for the frame.
import * as T from 'three'
import {noel} from './noel.js'
import {segue} from './mira.js'
import {bichos} from './bichos.js'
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

const none=()=>tint(new T.BoxGeometry(.001,.001,.001),0x2a2d31)
// `voador`: a flying eye between two rotors, with little claws under it.
const drone=()=>({
  torso:all([tint(ball(.24,.19,.24,0,.10,0,18),white),tint(new T.TorusGeometry(.235,.022,8,24).rotateX(Math.PI/2).translate(0,.10,0),0x2b3036),
    tint(new T.CylinderGeometry(.09,.13,.07,14).translate(0,-.08,0),0x2b3036)]),
  head:all([tint(ball(.13,.13,.07,0,-.40,.205,16),0x14171b),tint(ball(.082,.082,.05,0,-.40,.245,16),0xff5a3c,.85),tint(ball(.03,.03,.02,.028,-.375,.288),0xfff2d8,.9)]),
  hair:all([tint(new T.CylinderGeometry(.007,.007,.16,6).translate(0,-.14,-.08),0x3a3f45),tint(ball(.022,.022,.022,0,-.05,-.08),0xff5a3c,.7)]),
  hips:none(),
  upper:tint(new T.CylinderGeometry(.024,.032,.30,8).translate(0,-.16,0),0x4a5057),
  fore:all([tint(new T.TorusGeometry(.19,.018,8,26).rotateY(0).rotateX(0).rotateY(Math.PI/2).translate(0,-.16,0),white),tint(ball(.036,.05,.036,0,-.16,0),0x2b3036)]),
  hand:all([0,1,2].map(k=>tint(new T.BoxGeometry(.008,.17,.034).translate(0,.085,0).rotateX(k*2.094),0xd9dde0))),
  thigh:tint(new T.CylinderGeometry(.013,.010,.16,6).translate(0,-.08,0),0x4a5057),shin:tint(new T.CylinderGeometry(.010,.004,.11,6).translate(0,-.05,0),0xc9ced2),shoe:none()
})
// `blindado`: slow and square, behind a shield as big as itself.
const tank=()=>({
  head:all([tint(block(.24,.17,.22,0,.09,.02),white),tint(block(.20,.045,.04,0,.10,.135),0x14171b),tint(block(.15,.022,.02,0,.10,.155),0x6fe3ff,.9),
    tint(new T.CylinderGeometry(.05,.05,.05,10).translate(0,-.01,0),0x34383d)]),
  hair:all([tint(block(.05,.10,.20,.0,.21,-.01),0xd9a441)]),
  torso:all([tint(block(.50,.40,.34,0,.26,0),white),tint(block(.40,.14,.06,0,.34,.18),0x3b4046),...[-1,1].map(s=>tint(block(.17,.15,.26,s*.29,.42,0),0xd9a441)),
    tint(new T.CylinderGeometry(.055,.055,.26,10).translate(-.13,.40,-.22),0x34383d),tint(new T.CylinderGeometry(.055,.055,.26,10).translate(.13,.40,-.22),0x34383d)]),
  hips:tint(block(.32,.16,.24),0x3b4046),
  upper:tint(limb(.068,.060,SIZE.upper),0x5a6067),fore:tint(block(.15,.27,.15,0,-.13,0),white),hand:tint(block(.17,.15,.17,0,-.07,0),0x43494f),
  thigh:tint(limb(.085,.075,SIZE.thigh),0x5a6067),shin:tint(block(.17,.40,.18,0,-.21,0),white),shoe:tint(block(.20,.09,.32,0,-.005,.05),0x34383d)
})
export const shieldShape=()=>all([tint(block(.78,1.05,.05),white),tint(block(.62,.10,.03,0,.30,.035),0xd9a441),tint(block(.10,.82,.03,0,0,.035),0xd9a441),
  ...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>tint(ball(.035,.035,.03,a*.32,b*.45,.03),0x34383d))])
const coil=(r,w,l,turns,hex)=>{class C extends T.Curve{getPoint(t,o=new T.Vector3()){const a=t*turns*6.283;return o.set(r*Math.cos(a),-l*t,r*Math.sin(a))}}return tint(new T.TubeGeometry(new C(),turns*12,w,6),hex)}
// `mola`: a round one with a spring for a leg. It comes over the roofs.
const mola=()=>({
  head:all([tint(ball(.03,.03,.03,0,-.02,0),0x34383d)]),hair:tint(all([new T.CylinderGeometry(.010,.010,.20,6).translate(-.09,.02,0).rotateZ(.25).toNonIndexed(),new T.CylinderGeometry(.010,.010,.20,6).translate(.09,.02,0).rotateZ(-.25).toNonIndexed(),ball(.034,.034,.034,-.13,.13,0,8).toNonIndexed(),ball(.034,.034,.034,.13,.13,0,8).toNonIndexed()]),0xffcf3a,.5),
  torso:all([tint(ball(.30,.28,.28,0,.24,0,20),0xffb81f),tint(new T.TorusGeometry(.292,.030,8,26).rotateX(Math.PI/2).translate(0,.24,0),0x2b3036),...[-1,1].flatMap(s=>[tint(ball(.085,.095,.04,s*.105,.32,.245,14),0xfff6de,.35),tint(ball(.036,.046,.025,s*.095,.315,.285,10),0x14171b)]),tint(ball(.11,.045,.03,0,.145,.262,12),0x14171b),...[-1,0,1].map(i=>tint(block(.045,.035,.02,i*.055,.160,.285),0xfff6de))]),
  hips:all([tint(new T.CylinderGeometry(.13,.16,.09,16).translate(0,.02,0),0x2b3036),coil(.105,.026,.72,5.5,0xc7ccd2),tint(new T.CylinderGeometry(.17,.20,.08,16).translate(0,-.76,0),0xd8452e)]),
  upper:tint(limb(.036,.032,SIZE.upper),0x5a6067),fore:tint(limb(.034,.040,SIZE.fore),0x5a6067),hand:tint(ball(.085,.085,.085,0,-.05,0,12),0xd8452e),thigh:none(),shin:none(),shoe:none()
})
// `bomba`: small, round, lit, and in a hurry.
const bomba=()=>({
  head:none(),hair:all([tint(new T.CylinderGeometry(.075,.085,.08,14).translate(0,.15,0),0xb9bec4),tint(new T.CylinderGeometry(.014,.014,.16,6).rotateZ(-.4).translate(.03,.20,0),0xe9dcc0),tint(ball(.045,.055,.045,.065,.29,0,8),0xffb52e,1.4)]),
  torso:all([tint(ball(.44,.44,.44,0,.16,0,24),0x39425e),tint(new T.TorusGeometry(.44,.022,6,30).translate(0,.16,0),0x2b3036),...[-1,1].flatMap(s=>[tint(ball(.125,.15,.06,s*.15,.26,.385,14),0xfff6de,.4),tint(ball(.052,.07,.035,s*.13,.25,.438,10),0x14171b),tint(block(.20,.045,.06,0,0,0).rotateZ(-s*.42).translate(s*.155,.435,.37),0x14171b)]),tint(ball(.16,.065,.04,0,.03,.415,12),0xd8452e)]),
  hips:none(),upper:tint(limb(.030,.028,SIZE.upper),0x34383d),fore:tint(limb(.028,.032,SIZE.fore),0x34383d),hand:tint(ball(.07,.07,.07,0,-.04,0,10),0xf2c21f),
  thigh:tint(limb(.052,.048,SIZE.thigh),0x34383d),shin:tint(limb(.048,.052,SIZE.shin),0x34383d),shoe:tint(ball(.13,.09,.20,0,.02,.06,12),0xf2c21f)
})
// `ima`: a horseshoe magnet for a head, wound about with copper.
const ima=()=>({
  head:all([...[-1,1].flatMap(s=>[tint(block(.13,.26,.13,s*.205,.30,0),0xd8322a),tint(block(.135,.12,.135,s*.205,.46,0),0xe9ecef),tint(block(.10,.02,.10,s*.205,.53,0),0x7fe0ff,1.2)]),tint(new T.TorusGeometry(.205,.066,10,20,Math.PI).rotateZ(Math.PI).translate(0,.19,0),0xd8322a),...[-1,1].flatMap(s=>[tint(ball(.055,.062,.04,s*.075,.17,.075,12),0xfff6de,.4),tint(ball(.025,.032,.02,s*.068,.165,.108,8),0x14171b)]),tint(new T.CylinderGeometry(.05,.06,.12,10),0x34383d)]),hair:none(),
  torso:all([tint(new T.CylinderGeometry(.20,.17,.42,16).translate(0,.25,0),0x8fb4d8),...[0,1,2,3,4,5].map(i=>tint(new T.TorusGeometry(.200-.004*i,.020,6,22).rotateX(Math.PI/2).translate(0,.11+.055*i,0),0xc8752e)),tint(ball(.06,.06,.04,0,.27,.19,12),0x7fe0ff,1),...[-1,1].map(s=>tint(ball(.10,.09,.10,s*.23,.42,0),0x34383d))]),
  hips:tint(ball(.14,.10,.12),0x34383d),upper:tint(limb(.046,.042,SIZE.upper),0x5a6067),fore:tint(limb(.056,.066,SIZE.fore),0xc8752e),hand:all([tint(new T.TorusGeometry(.075,.030,8,16,4.4).rotateZ(.9).translate(0,-.09,0),0xd8322a),tint(ball(.04,.04,.04,0,-.01,0),0x34383d)]),
  thigh:tint(limb(.060,.052,SIZE.thigh),0x5a6067),shin:tint(limb(.070,.082,SIZE.shin),0xc8752e),shoe:tint(block(.14,.08,.25,0,-.005,.045),0x34383d)
})
// `caco`: a soldier of baked clay, out of a potter's bin: a pot with a lid for
// a head and a fire inside it, a jar for a chest, and shards for hands.
const BARRO=0xf2a06a,BARRO2=0xb4613a,BRASA=0xffb347,FUNDO=0x2a1712
const torno=(pts,n=14)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),n)
const caco=()=>({
  head:all([tint(torno([[.05,.02],[.11,.05],[.155,.14],[.150,.22],[.110,.28],[.118,.305]]),BARRO),tint(torno([[.128,.30],[.128,.325],[.06,.365],[.022,.375],[.030,.41],[0,.425]]),BARRO2),tint(block(.20,.060,.05,0,.185,.125),FUNDO),
    ...[-1,1].map(s=>tint(ball(.030,.020,.012,s*.052,.187,.152,8),BRASA,1.3)),tint(block(.10,.018,.03,0,.105,.140),FUNDO),...[-1,1].map(s=>tint(new T.TorusGeometry(.036,.012,6,10).rotateY(Math.PI/2).translate(s*.168,.18,0),BARRO2)),
    tint(block(.010,.085,.012,.085,.245,.118).rotateZ(-.06),BRASA,.9)]),
  hair:tint(ball(.001,.001,.001,0,.2,0,4),BARRO),
  torso:all([tint(torno([[.10,.02],[.165,.08],[.225,.24],[.232,.34],[.19,.43],[.115,.47],[.125,.49]],16).scale(1,1,.84),BARRO),tint(new T.TorusGeometry(.222,.014,6,18).rotateX(Math.PI/2).scale(1,1,.84).translate(0,.38,0),BARRO2),tint(new T.TorusGeometry(.196,.012,6,18).rotateX(Math.PI/2).scale(1,1,.84).translate(0,.15,0),BARRO2),
    ...[[-.05,.33,.5],[.01,.27,-.6],[-.03,.21,.55],[.03,.16,-.4]].map(([x,y,r])=>tint(block(.014,.085,.02).rotateZ(r).translate(x,y,.186),BRASA,1.1)),...[-1,1].map(s=>tint(ball(.085,.070,.085,s*.235,.42,0,9),BARRO2))]),
  hips:tint(torno([[.05,-.09],[.12,-.07],[.155,0],[.135,.06]]),BARRO2),
  upper:tint(limb(.046,.040,SIZE.upper),FUNDO),fore:tint(torno([[.040,0],[.062,-.05],[.084,-.18],[.070,-SIZE.fore]].reverse(),10),BARRO),
  hand:all([tint(ball(.058,.056,.058,0,-.03,0,8),BARRO2),...[-.5,0,.5].map(r=>tint(new T.ConeGeometry(.026,.17,4).rotateX(Math.PI).translate(0,-.12,0).rotateZ(r*.8),BARRO))]),
  thigh:tint(limb(.056,.048,SIZE.thigh),FUNDO),shin:tint(torno([[.050,0],[.074,-.08],[.092,-.30],[.080,-SIZE.shin]].reverse(),10),BARRO),
  shoe:tint(ball(.075,.050,.130,0,-.008,.035,9),BARRO2)
})
const builds={robot,person,drone,tank,noel,mola,bomba,ima,caco,...bichos}

const pairs=new Set(['upper','fore','hand','thigh','shin','shoe'])
const M=()=>new T.Matrix4()

export function puppets(ctx,kind,most){
  const parts=builds[kind](), meshes={}, beiras={}, niveis=[], title=kind==='person'?'Passers-by':'Robots · '+kind
  const material=ctx.material({side:T.FrontSide,dynamic:true,name:title})
  const group=new T.Group()
  group.name=title
  for(const name in parts){
    const count=most*(pairs.has(name)?2:1)
    const mesh=meshes[name]=new T.InstancedMesh(parts[name],material,count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,new T.Color(white))
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.count=0
    group.add(mesh)
    // The line round those that are near (mira.js).
    if(kind!=='person'){beiras[name]=segue(mesh);group.add(beiras[name].o)}
  }
  ctx.scene.add(group)
  const root=M(),body=M(),chest=M(),a=M(),b=M(),c=M(),m=M(),q=new T.Quaternion(),e=new T.Euler(),one=V(1,1,1),at=V()
  let n=0
  const joint=(out,parent,x,y,z,rx=0,ry=0,rz=0)=>out.multiplyMatrices(parent,m.compose(at.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),one))
  const write=(name,i,matrix,color)=>{
    meshes[name].setMatrixAt(i,matrix)
    meshes[name].setColorAt(i,color)
  }
  function begin(){n=0;niveis.length=0}
  // `f`: {p, turn (quaternion), size, pose, colours}. A pose holds:
  // lift, lean, twist, roll, nod, look, armL/armR [swing, out, elbow],
  // legL/legR [swing, out, knee].
  function set(f){
    if(n>=most)return
    const {pose,colours:k}=f,S=SIZE
    niveis.push(f.f?.marca??0)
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
      const c=beiras[name];if(c){const ha=niveis.some(v=>v>.03),q=pairs.has(name)?2:1;c.o.count=mesh.count;c.o.visible=n>0&&ha;if(ha){for(let i=0;i<mesh.count;i++)c.n.array[i]=niveis[Math.floor(i/q)];c.n.needsUpdate=true}}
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
