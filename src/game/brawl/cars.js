// Cars as things to hit, lift and throw. A car taken off the street is the
// fleet's own (world/street/fleet.js, ctx.cars): drawn by it, wherever this
// says, and put back once everyone is far away.
import * as T from 'three'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const G=23.5,CHAR=0x1b1a1d

export function wreckage(ctx,motor,{suit,play,feel,hurt}){
  const bodies=new Map(),smoke=[],a=V(),b=V(),q=new T.Quaternion(),m=new T.Matrix4(),one=V(1,1,1),turn=new T.Quaternion(),axis=V()
  const fleet=()=>ctx.cars

  // Its parked body goes with it: the shapes that stood there are let through.
  function vacate(p){
    for(const s of motor.geo.query(p.x-2.6,p.z-2.6,p.x+2.6,p.z+2.6,[],p.y-1,p.y+4))
      if(s.tag==='parked'&&(s.x-p.x)**2+(s.z-p.z)**2<4){s.player=false;s.camera=false}
  }
  // Off the street and into play: {id,p (the middle of its floor),q,v,spin,hp}.
  function take(id){
    const cars=fleet(),p=cars.at(id,V()),size=cars.size(id)
    const o={id,p,q:new T.Quaternion().setFromAxisAngle(V(0,1,0),cars.heading(id)),v:V(),w:V(),size,hp:3,age:0,state:'rest',matrix:new T.Matrix4(),paint:undefined,roll:0,floor:p.y}
    // The fleet draws its cars nose to -z of the matrix.
    vacate(p)
    bodies.set(id,o);cars.junk.set(id,o)
    pose(o)
    return o
  }
  function pose(o){o.matrix.compose(o.p,o.q,one)}
  // The nearest car within reach, already in play or not. -1: none.
  function near(p,reach){
    if(!fleet()||p.y>-14)return null
    let best=null,least=reach
    for(const o of bodies.values())if(o.state==='rest'){const d=o.p.distanceTo(p);if(d<least){least=d;best=o}}
    const id=fleet().nearest(p.x,p.z,least)
    if(id>=0){
      const at=fleet().at(id,a)
      if(Math.abs(at.y-p.y)<3)return {id,p:at.clone(),fresh:true}
    }
    return best
  }
  const own=o=>o.fresh?take(o.id):o
  function dent(o,dir,force,hurtBy){
    o=own(o)
    o.hp-=hurtBy
    play(o.hp>0?'dent':'heavy');feel?.(true)
    if(o.hp<=0)return blow(o)
    o.state='slide';o.v.copy(dir).multiplyScalar(force).setY(Math.min(5,force*.45));o.w.set(dir.z,0,-dir.x).multiplyScalar(-force*.10)
    for(let i=0;i<3;i++)puff(a.copy(o.p).add(V(Math.random()-.5,1,Math.random()-.5)),.5,.4,[.5,.5,.55])
    return o
  }
  function blow(o){
    o=own(o)
    const at=o.p.clone();at.y+=.8
    o.state='gone';o.paint=CHAR;o.age=0
    o.v.set((Math.random()-.5)*3,8.5,(Math.random()-.5)*3);o.w.set(Math.random()*4-2,0,Math.random()*4-2)
    play('boom');feel?.(true)
    suit.ring(a.copy(at).setY(o.p.y+.1),7.5,.5,[2.4,1.2,.35]);suit.ring(at,4.2,.32,[2.6,1.7,.7],false,V(0,0,1))
    suit.shatter(at,14,11,o.p.y)
    ctx.flourish?.('impact',at,1.3)
    for(let i=0;i<9;i++)puff(a.copy(at).add(V((Math.random()-.5)*2.4,Math.random()*1.4,(Math.random()-.5)*2.4)),1.1+Math.random(),.5+.35*Math.random(),[2.6,1.15+.5*Math.random(),.28],true)
    for(let i=0;i<8;i++)puff(a.copy(at).add(V((Math.random()-.5)*2,1+Math.random()*1.6,(Math.random()-.5)*2)),1.5+Math.random(),1.5+Math.random(),[.10,.095,.11])
    hurt(at,6.2)
    // One that stands close by goes too, a moment later.
    const next=near(at,5.5)
    if(next&&(next.fresh||next.state==='rest')){const o2=own(next);if(o2.hp>0){o2.hp=0;o2.fuse=.22+.2*Math.random()}}
  }
  function puff(p,size,time,colour,hot=false){smoke.push({p:p.clone(),size,time,age:0,colour,hot,seed:Math.random()});if(smoke.length>70)smoke.shift()}

  // Held overhead, then thrown.
  function lift(o){o=own(o);o.state='held';o.age=0;play('dent',.7);return o}
  function hold(o,at,yaw,dt){
    a.copy(at);o.p.lerp(a,Math.min(1,11*dt))
    turn.setFromAxisAngle(axis.set(0,1,0),yaw+Math.PI/2);o.q.slerp(turn,Math.min(1,8*dt));pose(o)
  }
  function hurl(o,dir,speed){o.met=new Set();o.state='thrown';o.age=0;o.v.copy(dir).multiplyScalar(speed);o.w.set(dir.z,.3,-dir.x).multiplyScalar(5)}

  function step(dt,foes,strike){
    for(const o of [...bodies.values()]){
      o.age+=dt
      if(o.fuse!==undefined&&(o.fuse-=dt)<=0){o.fuse=undefined;blow(o);continue}
      if(o.state==='held'||o.state==='rest'){
        if(o.hp<2&&o.state==='rest'&&Math.random()<dt*7)puff(a.copy(o.p).setY(o.p.y+1.1),.6,1.1,[.2,.2,.22])
      }else{
        const wasDown=o.v.y
        o.v.y-=G*dt
        const pace=o.v.length()
        b.copy(o.p).addScaledVector(o.v,dt)
        a.copy(o.p).y+=.8;const to=b.clone();to.y+=.8
        const l=a.distanceTo(to),free=motor.geo.cast(a,to,.7,false)
        const wall=free<l-1e-3
        if(wall){o.v.x*=-.3;o.v.z*=-.3;b.x=o.p.x;b.z=o.p.z}
        o.p.copy(b)
        const w=o.w.length();if(w>.01)o.q.premultiply(turn.setFromAxisAngle(axis.copy(o.w).divideScalar(w),w*dt))
        const floor=motor.below(o.p.x,o.p.y+1.2,o.p.z,3)?.y??-1e3
        const down=o.p.y<=floor+.02
        if(down){
          o.p.y=floor
          if(o.v.y<-3)o.v.y*=-.22;else o.v.y=0
          const k=Math.exp(-3.4*dt);o.v.x*=k;o.v.z*=k;o.w.multiplyScalar(Math.exp(-5*dt))
          if(o.state!=='gone'){const flat=new T.Euler().setFromQuaternion(o.q,'YXZ');turn.setFromEuler(flat.set(0,flat.y,0));o.q.slerp(turn,Math.min(1,6*dt))}
        }
        if(o.state==='thrown'){
          for(const f of foes)if(!o.met.has(f)&&f.p.distanceTo(o.p)<2.6&&o.met.add(f))strike(f,'dive',V(o.v.x,0,o.v.z).normalize())
          if((wall||down)&&o.age>.05){blow(o);continue}
        }else if(o.state==='slide'&&(wall&&pace>9)){blow(o);continue}
        else if(down&&Math.abs(o.v.y)<.1&&o.v.lengthSq()<.2){
          if(o.state==='slide')o.state='rest'
          else if(!o.settled){o.settled=true;o.v.set(0,0,0);o.w.set(0,0,0)}
        }
        if(o.state==='gone'&&o.age<9&&Math.random()<dt*9)puff(a.copy(o.p).setY(o.p.y+1),1+Math.random(),1.6,Math.random()<.35&&o.age<5?[1.8,.8,.2]:[.11,.10,.12],Math.random()<.3)
        pose(o)
      }
      // Back in the traffic once no one is there to see it.
      if(o.age>25&&o.state!=='held'&&o.p.distanceTo(motor.position)>130){bodies.delete(o.id);fleet().junk.delete(o.id)}
    }
    for(let i=smoke.length-1;i>=0;i--){const s=smoke[i];s.age+=dt;s.p.y+=dt*(s.hot?1.6:2.4);if(s.age>s.time)smoke.splice(i,1)}
  }

  // Fire and smoke: soft clumps in the comic's ink.
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Smoke',transparent:true,depthWrite:false,
    vertexShader:'attribute vec4 puff;varying vec3 k;varying vec2 q;varying vec4 s;void main(){q=uv*2.-1.;k=instanceColor;s=puff;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 k;varying vec2 q;varying vec4 s;void main(){
      float a=atan(q.y,q.x),r=length(q),n=.62+.10*sin(a*5.+s.x*40.)+.08*sin(a*9.-s.x*70.)+.05*sin(a*3.+s.x*12.);
      float body=1.-smoothstep(n-.10,n,r);if(body<.02)discard;
      float light=smoothstep(-.5,.8,q.y-.3*q.x);
      vec3 c=k*mix(.62,1.25,light);c=mix(c,c*.35,smoothstep(n-.24,n-.12,r)*.6);
      gl_FragColor=vec4(c,body*s.y);}`}),70)
  const seeds=new T.InstancedBufferAttribute(new Float32Array(280),4);seeds.setUsage(T.DynamicDrawUsage)
  mesh.geometry.setAttribute('puff',seeds);mesh.setColorAt(0,new T.Color(1,1,1));mesh.frustumCulled=false;mesh.renderOrder=3;mesh.count=0;mesh.visible=false;mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  const col=new T.Color(),scale=V()
  function draw(camera){
    mesh.count=smoke.length;mesh.visible=smoke.length>0
    smoke.forEach((s,i)=>{
      const u=s.age/s.time
      mesh.setMatrixAt(i,m.compose(s.p,camera.quaternion,scale.setScalar(s.size*(.35+.9*Math.sqrt(u)))))
      const f=s.hot?1-.75*u:1;mesh.setColorAt(i,col.setRGB(s.colour[0]*f,s.colour[1]*f*(s.hot?1-.5*u:1),s.colour[2]*f))
      seeds.setXYZW(i,s.seed,(1-u)**.7*.92,0,0)
    })
    if(smoke.length){mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=seeds.needsUpdate=true}
  }
  function reset(){for(const id of bodies.keys())fleet()?.junk.delete(id);bodies.clear();smoke.length=0}
  return {near,dent,blow,lift,hold,hurl,step,draw,reset,own,puff,bodies}
}
