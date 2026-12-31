// The family's masks: one for each, in the colours of their clothes, with
// great white eyes that blink and narrow. It is pulled down over the head by
// hand, from the crown to the chin, and off again the same way.
//
// The mask is a shell a little outside this person's own head, moulded from
// it once, the first time it is put on, and moved by the same bones. The
// figure's material draws it (layers.js): below `edge` it is not there yet,
// and above it the head and hair under it are not.
import * as T from 'three'

const COLOURS={
  jose:{a:0xd22f2b,b:0x2450a8,lens:0xffffff},
  leandro:{a:0x1b1c22,b:0xc4262b,lens:0xffffff},
  bruna:{a:0xf0ebe2,b:0xe2508f,lens:0xffffff},
  miguel:{a:0x1d3a78,b:0x9be02f,lens:0xffffff},
  hicaro:{a:0xf1ede4,b:0x24262c,lens:0xffffff},
  rafael:{a:0x5a2cb4,b:0x16c4d6,lens:0xffffff},
  valdeir:{a:0xef7d16,b:0x29211d,lens:0xffffff},
  noah:{a:0x17697a,b:0xff8a2b,lens:0xffffff},
  jeremy:{a:0x2f9e58,b:0xffc62e,lens:0xffffff},
}
const SECONDS=1.15,ANGLES=72,LEVELS=60
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const store=()=>{try{return JSON.parse(localStorage.getItem('familia-mascaras')??'{}')}catch{return {}}}
export const temMascara=id=>id in COLOURS
export const mascarado=id=>!!store()[id]
export function lembrar(id,on){try{localStorage.setItem('familia-mascaras',JSON.stringify({...store(),[id]:on}))}catch{/* This page only. */}}

// The head's surface as a chart: how far it stands from its axis at each
// height and angle, evened out, without the ears.
function mould(g){
  const P=g.attributes.position,kind=g.attributes.pigment,face=[]
  const at=i=>[P.getX(i)*1000,P.getY(i)*1000,P.getZ(i)*1000]
  for(let i=0;i<P.count;i++)if(Math.round(kind.getW(i))===6&&P.getY(i)>1.44)face.push(i)
  let top=-1e9,front=-1e9,back=1e9
  for(const i of face){const [,y]=at(i);top=Math.max(top,y)}
  for(const i of face){const [x,y,z]=at(i);if(y>top-160&&Math.abs(x)<30){front=Math.max(front,z);back=Math.min(back,z)}}
  const mid=(front+back)/2,deep=(front-back)/2
  // The chin: the lowest point well forward of the neck.
  let chin=top
  for(const i of face){const [x,y,z]=at(i);if(z>mid+.52*deep&&Math.abs(x)<18)chin=Math.min(chin,y)}
  const tall=top-chin
  // As wide as the skull is above the ears, and no wider at them.
  let half=0
  for(const i of face){const [x,y]=at(i);if(y>chin+.66*tall&&y<chin+.8*tall)half=Math.max(half,Math.abs(x))}
  const low=Math.max(1462,chin-34),R=new Float32Array(LEVELS*ANGLES),near=new Int32Array(LEVELS*ANGLES).fill(-1)
  const height=j=>{const v=j/(LEVELS-1);return low+(top+6-low)*(1-(1-v)**1.5)}
  const row=y=>{const v=1-(1-Math.max(0,Math.min(1,(y-low)/(top+6-low))))**(1/1.5);return v*(LEVELS-1)}
  for(const i of face){
    let [x,y,z]=at(i);if(y<low-8)continue
    x=Math.sign(x)*Math.min(half,Math.abs(x));z-=mid
    const j=Math.round(row(y)),r=Math.hypot(x,z),k=((Math.round(Math.atan2(x,z)/(2*Math.PI)*ANGLES)%ANGLES)+ANGLES)%ANGLES,n=j*ANGLES+k
    if(r>R[n]){R[n]=r;near[n]=i}
  }
  // The places no point fell on take after their neighbours.
  for(let pass=0;pass<40;pass++){
    let empty=0
    for(let j=0;j<LEVELS;j++)for(let k=0;k<ANGLES;k++){
      const n=j*ANGLES+k;if(near[n]>=0)continue
      let sum=0,count=0,from=-1
      for(const [dj,dk] of [[0,1],[0,-1],[1,0],[-1,0]]){const a=j+dj;if(a<0||a>=LEVELS)continue;const m=a*ANGLES+(k+dk+ANGLES)%ANGLES;if(near[m]>=0&&R[m]>0){sum+=R[m];count++;from=near[m]}}
      if(count){R[n]=sum/count;near[n]=from}else empty++
    }
    if(!empty)break
  }
  for(let pass=0;pass<7;pass++){
    const S=R.slice()
    for(let j=0;j<LEVELS;j++)for(let k=0;k<ANGLES;k++){
      const n=j*ANGLES+k,a=R[j*ANGLES+(k+1)%ANGLES],b=R[j*ANGLES+(k+ANGLES-1)%ANGLES],u=R[Math.min(LEVELS-1,j+1)*ANGLES+k],d=R[Math.max(0,j-1)*ANGLES+k]
      S[n]=.4*R[n]+.15*(a+b+u+d)
    }
    R.set(S)
  }
  return {R,near,height,mid,top,chin,low,half,tall,deep}
}

function sew(g,m){
  const n=LEVELS*ANGLES+1,P=new Float32Array(3*n),C=new Float32Array(4*n),I=new Uint16Array(4*n),W=new Float32Array(4*n),A=g.attributes
  for(let j=0;j<LEVELS;j++)for(let k=0;k<ANGLES;k++){
    const i=j*ANGLES+k,a=k/ANGLES*2*Math.PI,y=m.height(j)
    // Closing over the crown.
    const v=(y-(m.top-.30*m.tall))/(.30*m.tall+6),cap=v>0?Math.sqrt(Math.max(0,1-v*v)):1
    const r=Math.min(m.R[i]+5.5,(Math.max(m.half,m.deep)+9)*(cap+.02))
    P[3*i]=r*Math.sin(a)/1000;P[3*i+1]=(y+(v>0?3:0))/1000;P[3*i+2]=(m.mid+r*Math.cos(a))/1000
    const s=m.near[i]
    for(let q=0;q<4;q++){I[4*i+q]=A.skinIndex.getComponent(s,q);W[4*i+q]=A.skinWeight.getComponent(s,q)}
  }
  const last=n-1,l=(LEVELS-1)*ANGLES
  P[3*last+1]=(m.top+10)/1000;P[3*last+2]=m.mid/1000
  for(let q=0;q<4;q++){I[4*last+q]=I[4*l+q];W[4*last+q]=W[4*l+q]}
  // CLOTH, and the fraction that says it is a mask.
  for(let i=0;i<n;i++)C.set([.5,.5,.5,.3],4*i)
  const T_=[]
  for(let j=0;j<LEVELS-1;j++)for(let k=0;k<ANGLES;k++){
    const a=j*ANGLES+k,b=j*ANGLES+(k+1)%ANGLES,c=a+ANGLES,d=b+ANGLES
    T_.push(a,b,c,b,d,c)
  }
  for(let k=0;k<ANGLES;k++)T_.push(l+k,l+(k+1)%ANGLES,last)
  const out=new T.BufferGeometry(),put=(name,array,size)=>out.setAttribute(name,new T.BufferAttribute(array,size))
  put('position',P,3);put('pigment',C,4);put('brush',new Float32Array(4*n),4);put('uv',new Float32Array(2*n),2)
  put('skinIndex',I,4);put('skinWeight',W,4);put('occlusion',new Float32Array(n),1)
  out.setIndex(T_);out.computeVertexNormals()
  return out
}

// The uniforms every figure's material is given for it.
export const costura=()=>({
  mask:{value:new T.Vector4(0,0,0,0)},maskBox:{value:new T.Vector4(1,1,1,1)},
  gorroY:{value:0},maskA:{value:new T.Color()},maskB:{value:new T.Color()},maskLook:{value:new T.Vector2()}
})

// A Santa hat: a band of fur round the head, a red cone that falls to one
// side and a pompom at its tip, moulded on this person's own head.
const heads=new WeakMap()
const headOf=g=>{if(!heads.has(g))heads.set(g,mould(g));return heads.get(g)}
export function gorro({actor,own,uniforms}){
  let mesh=null,on=false,shown=true,line=0
  function make(){
    const m=headOf(own),P=[],C=[],I=[],A=own.attributes
    const brow=m.chin+.80*m.tall,back=m.chin+.62*m.tall
    const col=(h,k)=>[h[0]*k,h[1]*k,h[2]*k,-.3],red=[.74,.09,.11],fur=[.95,.93,.88]
    const wide=(m.half+m.deep)/2
    // Rings from the band up the cone, which leans over and droops.
    const N=36,rings=[],add=(p,c)=>{P.push(p[0]/1000,p[1]/1000,p[2]/1000);C.push(...c);return P.length/3-1}
    const low=a=>back+(brow-back)*(.5+.5*Math.cos(a))
    const tube=(list,close)=>{for(let j=0;j<list.length-1;j++)for(let k=0;k<N;k++){const a=list[j][k],b=list[j][(k+1)%N],c=list[j+1][k],d=list[j+1][(k+1)%N];I.push(a,b,c,b,d,c)}if(close){const l=list.at(-1);for(let k=1;k<N-1;k++)I.push(l[0],l[k],l[k+1])}}
    const ring=(r,y,x,z,c,flat=1)=>Array.from({length:N},(_,k)=>{const a=k/N*2*Math.PI,q=typeof r==='function'?r(a):r;return add([x+q*Math.sin(a)*(m.half/wide),(typeof y==='function'?y(a):y),m.mid+z+q*Math.cos(a)*(m.deep/wide)*flat],c)})
    const R=wide+15
    const band=[]
    for(let j=0;j<=6;j++){const t=j/6*Math.PI;band.push(ring(R+3+15*Math.sin(t),a=>low(a)-17*Math.cos(t)+17,0,0,col(fur,.9+.1*Math.sin(t))))}
    tube(band)
    const path=[[0,.30,0,R],[0,.52,-6,R*.90],[6,.80,-14,R*.72],[24,1.02,-22,R*.53],[58,1.12,-28,R*.38],[94,1.06,-30,R*.27],[122,.86,-30,R*.18],[136,.62,-30,R*.12]]
    const cone=path.map(([x,h,z,r],j)=>ring(a=>r*(1+.03*Math.sin(3*a+j)),j<1?a=>low(a)+24:brow+h*m.tall*.62,x,z,col(red,.82+.18*(j%2))))
    tube(cone,true)
    const pom=[],q=[142,brow+.50*m.tall*.62,m.mid-30]
    for(let j=0;j<=10;j++){const t=j/10*Math.PI;pom.push(Array.from({length:N},(_,k)=>{const a=k/N*2*Math.PI,r=25*(1+.05*Math.sin(5*a+j*2));return add([q[0]+r*Math.sin(t)*Math.sin(a),q[1]-r*Math.cos(t),q[2]+r*Math.sin(t)*Math.cos(a)],col(fur,.95))}))}
    tube(pom)
    const n=P.length/3,top=m.near[(LEVELS-2)*ANGLES],SI=new Uint16Array(4*n),SW=new Float32Array(4*n)
    for(let i=0;i<n;i++)for(let k=0;k<4;k++){SI[4*i+k]=A.skinIndex.getComponent(top,k);SW[4*i+k]=A.skinWeight.getComponent(top,k)}
    const g=new T.BufferGeometry(),put=(name,a,s)=>g.setAttribute(name,new T.BufferAttribute(a,s))
    put('position',Float32Array.from(P),3);put('pigment',Float32Array.from(C),4);put('brush',new Float32Array(4*n),4);put('uv',new Float32Array(2*n),2)
    put('skinIndex',SI,4);put('skinWeight',SW,4);put('occlusion',new Float32Array(n),1);g.setIndex(I);g.computeVertexNormals()
    mesh=new T.SkinnedMesh(g,actor.material);mesh.name='gorro';mesh.bind(actor.skeleton,actor.bindMatrix)
    mesh.position.copy(actor.position);mesh.quaternion.copy(actor.quaternion);mesh.scale.copy(actor.scale)
    mesh.frustumCulled=actor.frustumCulled;mesh.layers.mask=actor.layers.mask;if(actor.boundingSphere)mesh.boundingSphere=actor.boundingSphere
    actor.parent.add(mesh);line=back+30
  }
  const draw=()=>{if(mesh)mesh.visible=on&&shown;uniforms.gorroY.value=on&&shown?line:0}
  return {wear(v){on=v;if(on&&!mesh)make();draw()},show(v){shown=v;draw()}}
}

// `own`: the person's figure as tailored. `id`: whose mask.
export function mascara({actor,own,uniforms,id}){
  const colours=COLOURS[id];if(!colours)return null
  let mesh=null,m=null,k=0,want=false,moving=false,shown=true,blink=2.4,t=0,squint=0
  function make(){
    m=headOf(own);mesh=new T.SkinnedMesh(sew(own,m),actor.material)
    mesh.name='mascara';mesh.bind(actor.skeleton,actor.bindMatrix)
    mesh.position.copy(actor.position);mesh.quaternion.copy(actor.quaternion);mesh.scale.copy(actor.scale)
    mesh.frustumCulled=actor.frustumCulled;mesh.renderOrder=actor.renderOrder;mesh.layers.mask=actor.layers.mask
    if(actor.boundingSphere)mesh.boundingSphere=actor.boundingSphere
    actor.parent.add(mesh)
    uniforms.maskBox.value.set(m.chin+.50*m.tall,m.half,.5*m.tall,m.mid)
    const linear=(c,hex)=>c.setRGB((hex>>16)/255,(hex>>8&255)/255,(hex&255)/255)
    linear(uniforms.maskA.value,colours.a);linear(uniforms.maskB.value,colours.b)
  }
  function draw(){
    const on=shown&&k>0
    if(mesh)mesh.visible=on
    if(!m)return
    // Pulled down fast at first, then settled under the chin.
    const e=1-(1-k)**1.7
    uniforms.mask.value.set(m.top+30+(m.low+6-m.top-30)*e,on?1:0,m.chin-4,smooth(0,1,k))
  }
  function wear(on,quick=false){
    want=on;if(on&&!mesh)make()
    if(quick||!mesh){k=on?1:0;moving=false}else moving=true
    draw()
  }
  function step(dt,fast=0){
    if(!mesh)return
    t+=dt
    if(moving){k=Math.max(0,Math.min(1,k+(want?1:-1)*dt/SECONDS));if(k===(want?1:0))moving=false;draw()}
    if(k<=0)return
    // The eyes: a blink now and then, narrower at speed.
    blink-=dt;if(blink<-.16)blink=1.8+3.6*((t*7.31)%1)
    squint+=(Math.min(1,Math.max(0,(fast-22)/26))-squint)*Math.min(1,dt*5)
    uniforms.maskLook.value.set(blink<0?Math.sin(Math.PI*Math.min(1,-blink/.16)):0,squint)
  }
  return {wear,step,set at(v){if(!mesh)make();k=v;want=true;moving=false;draw()},show(on){shown=on;draw()},get on(){return want},get moving(){return moving},
    // What the hands are doing about it (strike.js).
    get pose(){return moving&&shown?{kind:'mascara',u:1-(1-k)**1.7,w:Math.min(1,Math.min(k,1-k)*7+.0),side:1}:null}}
}
