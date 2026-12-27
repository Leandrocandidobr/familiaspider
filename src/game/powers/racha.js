// Cracks: what a heavy blow leaves in a street or on a wall. A broken hole,
// and jagged lines that run out of it, fork, and thin to nothing. Four are
// drawn once on a small sheet; each mark is one of them, turned its own way,
// and fades after a while.
import * as T from 'three'

const SIDE=512
function sheet(){
  const paint=(what)=>{
    const c=document.createElement('canvas');c.width=c.height=2*SIDE
    const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,c.width,c.height)
    for(let k=0;k<4;k++){
      let s=77+k*1301
      const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647}
      g.save();g.beginPath();g.rect(k%2*SIDE,(k>>1)*SIDE,SIDE,SIDE);g.clip();g.translate((k%2+.5)*SIDE,((k>>1)+.5)*SIDE)
      g.strokeStyle=g.fillStyle='#fff';g.lineCap='round'
      const rim=what==='pale'?1:0,R=SIDE*.5
      const run=(x,y,a,len,w,deep)=>{
        const n=5+Math.floor(3*rnd());let bend=rnd()<.5?1:-1
        for(let i=0;i<n;i++){
          const l=len/n*(.65+.7*rnd()),b=a+bend*(.20+.42*rnd());bend=-bend
          const nx=x+Math.cos(b)*l,ny=y+Math.sin(b)*l,k=1-(i+.5)/n
          if(Math.hypot(nx,ny)>R*.97)return
          g.lineWidth=Math.max(1.3,w*k)+rim*2.6;g.beginPath();g.moveTo(x+rim*1.6,y+rim*1.8);g.lineTo(nx+rim*1.6,ny+rim*1.8);g.stroke()
          x=nx;y=ny
          if(deep&&i<n-1&&rnd()<.62)run(x,y,b+(rnd()<.5?-1:1)*(.55+.55*rnd()),len*(.28+.22*rnd()),w*k*.62,deep-1)
        }
      }
      const many=8+k%3
      for(let i=0;i<many;i++){const a=(i+.7*rnd())/many*6.283;run(Math.cos(a)*R*.12,Math.sin(a)*R*.12,a,R*(.62+.36*rnd()),8.5+4.5*rnd(),2)}
      // Some run across, from one line to the next: plates of street.
      for(let i=0;i<7;i++){const a=rnd()*6.283,r=R*(.26+.34*rnd());run(Math.cos(a)*r,Math.sin(a)*r,a+1.57+.3*(rnd()-.5),R*(.20+.16*rnd()),3.4,0)}
      g.beginPath()
      for(let i=0,n=11;i<n;i++){const a=i/n*6.283,r=R*(.125+.085*rnd())*(1+rim*.07);g[i?'lineTo':'moveTo'](Math.cos(a)*r+rim*2,Math.sin(a)*r+rim*2)}
      g.closePath();g.fill();g.restore()
    }
    return g.getImageData(0,0,c.width,c.height).data
  }
  const dark=paint('dark'),pale=paint('pale'),out=new Uint8Array(2*SIDE*2*SIDE*2)
  for(let i=0;i<out.length/2;i++){out[2*i]=dark[4*i];out[2*i+1]=pale[4*i]}
  const t=new T.DataTexture(out,2*SIDE,2*SIDE,T.RGFormat,T.UnsignedByteType)
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true
  return t
}

export function rachaduras(ctx){
  const MANY=ctx.low?12:22,up=new T.Vector3(0,1,0),list=[]
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Racha',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{sheet:{value:null}},
    // Drawn where it is, but a hand nearer the eye: paving, paint, sills and
    // grass lie a little proud of what is walked on.
    vertexShader:`attribute vec2 mark;varying vec2 q;varying float k;void main(){
      k=mark.y;q=(uv*.984+.008+vec2(mod(mark.x,2.),floor(mark.x/2.)))*.5;
      vec4 v=viewMatrix*instanceMatrix*vec4(position,1.);v.xyz*=1.-min(.30,.05*length(v.xyz))/max(1.,length(v.xyz));gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D sheet;varying vec2 q;varying float k;void main(){
      vec2 s=texture2D(sheet,q).rg;float a=max(s.r*.95,s.g*.42)*k;if(a<.012)discard;
      gl_FragColor=vec4(mix(vec3(.93,.89,.82),vec3(.066,.050,.060),smoothstep(.0,.5,s.r)),a);}`}),MANY)
  mesh.name='Rachaduras';mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.dynamic=true;mesh.renderOrder=1
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const mark=new T.InstancedBufferAttribute(new Float32Array(2*MANY),2);mark.setUsage(T.DynamicDrawUsage);mesh.geometry.setAttribute('mark',mark)
  ctx.scene.add(mesh)
  const m=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Quaternion(),s=new T.Vector3()
  // `n`: the way the face looks. `size`: how far the longest crack runs.
  function add(at,size=2.4,n=up,life=9){
    mesh.material.uniforms.sheet.value??=sheet()
    list.push({p:at.clone().addScaledVector(n,.04),n:n.clone(),size,look:Math.floor(4*Math.random()),turn:6.283*Math.random(),age:0,life})
    if(list.length>MANY)list.shift()
  }
  function step(dt){for(let i=list.length-1;i>=0;i--){list[i].age+=dt;if(list[i].age>list[i].life)list.splice(i,1)}}
  function draw(){
    mesh.count=list.length;mesh.visible=!!list.length
    if(!list.length)return
    list.forEach((o,i)=>{
      const R=o.size*(.5+.5*Math.min(1,o.age/.09))
      q.setFromUnitVectors(up,o.n).multiply(turn.setFromAxisAngle(up,o.turn));mesh.setMatrixAt(i,m.compose(o.p,q,s.set(R,1,R)))
      mark.setXY(i,o.look,1-Math.max(0,o.age-o.life+1.6)/1.6)
    })
    mesh.instanceMatrix.needsUpdate=mark.needsUpdate=true
  }
  return {add,step,draw,reset:()=>{list.length=0},dispose:()=>{mesh.material.uniforms.sheet.value?.dispose();mesh.geometry.dispose();mesh.material.dispose()}}
}
