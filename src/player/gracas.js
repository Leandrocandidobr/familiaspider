// Play, on the way: a wave with the free hand on the rope, a turn about the
// line, a spin after letting go, and a look at the phone on a long way down.
// Laid over the figure's own flight (strike.js), and dropped at once for
// anything that matters: a dive, a blow, a wall, the ground.
import * as T from 'three'

const LONG={tchau:1.9,pirueta:1.05,giro:.8,mortal:.85}
const ease=(from,to,dt,s)=>from+(to-from)*(1-Math.exp(-dt*s))

export function gracas({root,bones}){
  let now=null,rest=1.2,air=0,swing=0,was='',turn=0,phone=null,w=0
  const find=n=>bones.find(b=>b.name===n),head=find('head')??find('neck')
  const start=(kind,side=1,aim=null)=>{now={kind,u:0,side,aim:aim??{x:0,y:0,z:0},w:0,t:0}}
  function step(dt,action,busy){
    const a=action,mode=a?.mode,v=a?.velocity
    if(mode==='swing'&&was!=='swing')swing=0
    if(mode==='air'&&was==='swing'||mode==='jump'&&was==='swing')air=0
    const let_go=was==='swing'&&(mode==='air'||mode==='jump')
    swing+=dt;air+=dt;rest-=dt
    if(mode!=='air'&&mode!=='jump')air=0
    was=mode
    const free=!!v&&!busy&&!a.dive&&!a.runWall&&!a.wall&&!a.move
    if(now){
      const k=now.kind,over=!free||
        (k==='tchau'||k==='pirueta'?mode!=='swing'||!a.anchor:mode!=='air'&&mode!=='jump')||
        k==='celular'&&(a.clearance<20||v.y>-3)
      now.t+=dt
      now.over||=over&&!((k==='giro'||k==='mortal')&&mode==='swing'&&now.u>.8)
      if(k!=='celular'){now.u=Math.min(1,now.t/LONG[k]);if(now.u>=1)now=null}
      if(now){
        now.w=ease(now.w,now.over?0:1,dt,now.over?16:k==='celular'?7:12)
        if(now.over&&now.w<.04)now=null
        else if(k==='pirueta'&&a.anchor){const p=root.position;now.aim={x:a.anchor.x-p.x,y:a.anchor.y-p.y-1.5,z:a.anchor.z-p.z}}
      }
      if(!now)rest=.9
    }
    if(!now&&free&&rest<=0){
      if(mode==='swing'&&a.anchor&&a.hand&&swing>.35&&swing<.8){
        turn++
        if(turn%3===1)start('tchau',-a.hand)
        else if(turn%3===2&&a.clearance>9)start('pirueta',a.hand)
        else rest=.7
      }else if(let_go&&a.clearance>15&&v.y>-6)start(turn%2?'giro':'mortal',turn%4<2?1:-1)
      else if(mode==='air'&&air>.75&&v.y<-13&&a.clearance>46)start('celular',1)
    }
    return now&&now.w>.01?now:null
  }
  // The phone, in the hand and turned to the face, once the pose is drawn.
  const p=new T.Vector3(),q=new T.Vector3(),m=new T.Matrix4(),up=new T.Vector3(0,1,0)
  function hold(){
    const on=now?.kind==='celular'&&now.w>.25
    if(!on){if(phone)phone.visible=false;return}
    if(!phone){
      phone=new T.Group();phone.name='celular'
      const box=(w,h,d,c)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}))
      const back=box(.082,.164,.011,0x14141c),screen=box(.072,.150,.002,0xbfe9ff);screen.position.z=.0066
      const bar=box(.072,.022,.002,0xff5367);bar.position.set(0,.064,.0072)
      phone.add(back,screen,bar)
      for(const [y,wide,c] of [[.030,.050,0xffffff],[.006,.040,0x8fd0f0],[-.018,.050,0xffffff],[-.042,.034,0x8fd0f0]]){const l=box(wide,.013,.002,c);l.position.set((wide-.06)/2*(c===0xffffff?1:-1),y,.0072);phone.add(l)}
      root.parent?.add(phone)
    }
    if(phone.parent!==root.parent)root.parent?.add(phone)
    const hand=find('middle_01_l')??find('hand_l'),palm=find('hand_l')
    hand.getWorldPosition(p);palm.getWorldPosition(q);p.lerp(q,.15)
    head.getWorldPosition(q);q.y+=.10
    m.lookAt(q,p,up);phone.quaternion.setFromRotationMatrix(m)
    q.sub(p).normalize();phone.position.copy(p).addScaledVector(q,.035);phone.position.y+=.03
    phone.visible=true
  }
  return {step,hold,start:(kind,side)=>start(kind,side),get now(){return now?.kind??null}}
}
