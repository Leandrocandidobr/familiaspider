// People who stand about in the streets: at the bus stops, and in twos and
// threes on the pavement. A copy of the game may bring them in its assets/
// (gente.bin: models with their own picture, no bones); without the file the
// streets have only those who walk.
import * as T from 'three'
import {rng} from '../world/batch.js'

const REACH=78
// `lado`: how far to the side of a line they stand to talk.
export async function parados(ctx,{stops,lines,Y,low,lado=1.7}){
  let file
  try{
    const r=await fetch(new URL('assets/gente.bin',document.baseURI));if(!r.ok||/html/.test(r.headers.get('content-type')??''))return
    file=await r.arrayBuffer()
  }catch{return}
  const v=new DataView(file),n=v.getUint32(0,true),SIDE=256,sheets=new Uint8Array(n*SIDE*SIDE*4),shapes=[]
  if(!(n>0&&n<200))return
  const paper=document.createElement('canvas');paper.width=paper.height=SIDE
  const pen=paper.getContext('2d',{willReadFrequently:true});let at=4
  for(let i=0;i<n;i++){
    const m=v.getUint32(at,true),f=v.getUint32(at+4,true),b=v.getUint32(at+8,true);at+=16
    const P=new Float32Array(3*m),U=new Float32Array(2*m),place=new Float32Array(4*m),surface=new Float32Array(3*m),I=new Uint16Array(3*f)
    for(let k=0;k<3*m;k++,at+=2)P[k]=v.getInt16(at,true)/4000
    for(let k=0;k<2*m;k++,at+=2)U[k]=v.getUint16(at,true)/4095
    for(let k=0;k<3*f;k++,at+=2)I[k]=v.getUint16(at,true)
    for(let k=0;k<m;k++){place[4*k+3]=i;surface[3*k+2]=1}
    const picture=await createImageBitmap(new Blob([new Uint8Array(file,at,b)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});at+=b
    pen.drawImage(picture,0,0,SIDE,SIDE);sheets.set(pen.getImageData(0,0,SIDE,SIDE).data,i*SIDE*SIDE*4);picture.close()
    const g=new T.BufferGeometry(),put=(name,a,size,norm)=>g.setAttribute(name,new T.BufferAttribute(a,size,norm))
    put('position',P,3);put('uv',U,2);put('place',place,4);put('surface',surface,3);put('color',new Uint8Array(3*m).fill(255),3,true)
    g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();shapes.push(g)
  }
  const atlas=new T.DataArrayTexture(sheets,SIDE,SIDE,n);atlas.generateMipmaps=true;atlas.minFilter=T.LinearMipmapLinearFilter;atlas.magFilter=T.LinearFilter;atlas.anisotropy=4;atlas.needsUpdate=true
  const mat=ctx.material({name:'Gente parada',side:T.FrontSide,uniforms:{sheets:{value:atlas}},bendDecl:'attribute vec4 place;flat out float vSheet;',bend:'vSheet=place.w;'})
  const change=(a,b)=>{if(!mat.fragmentShader.includes(a))throw Error('The wash changed: '+a);mat.fragmentShader=mat.fragmentShader.replace(a,b)}
  change('vec3 base=vTint;','vec3 base=pow(texture(sheets,vec3(vCard,vSheet)).rgb,vec3(1.))*1.04*vTint;')
  mat.fragmentShader='uniform highp sampler2DArray sheets;flat in float vSheet;\n'+mat.fragmentShader
  // Where each one stands.
  const r=rng(8128),spots=[];let who=0
  const stand=(x,z,yaw)=>spots.push({x,z,yaw:yaw+(r()-.5)*.5,who:who++*7%n,size:.97+.07*r()})
  for(const [x,z,yaw] of stops){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(let k=0,m=2+Math.floor(r()*3);k<m;k++){const X=-1.9+k*1.15+r()*.4,Z=.35+.5*r();stand(x+X*c+Z*s,z-X*s+Z*c,yaw)}
  }
  for(const [x,z,ux,uz,l,s] of lines)for(let t=9+r()*14;t<l-8;t+=20+26*r()){
    const X=x+ux*t+uz*s*lado,Z=z+uz*t-ux*s*lado,m=r()<.25?3:2,a=r()*6.283
    if(stops.some(([p,q])=>(p-X)**2+(q-Z)**2<30))continue
    // Round one another, talking.
    for(let k=0;k<m;k++){const b=a+k*2*Math.PI/m;stand(X+.52*Math.sin(b),Z+.52*Math.cos(b),b+Math.PI)}
  }
  const most=low?16:34,CAP=6,meshes=shapes.map(g=>{
    const mesh=new T.InstancedMesh(g,mat,CAP);mesh.name='Gente parada';mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=!low;mesh.receiveShadow=true;ctx.scene.add(mesh);return mesh})
  const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),k=new T.Vector3(),last=new T.Vector3(1e9,0,0)
  ctx.tick(()=>{
    const e=ctx.camera?.position;if(!e||last.distanceToSquared(e)<16)return
    last.copy(e)
    for(const m of meshes)m.count=0
    const near=[]
    for(const s of spots){const d=(s.x-e.x)**2+(s.z-e.z)**2+(e.y-Y)**2;if(d<REACH*REACH)near.push([d,s])}
    near.sort((a,b)=>a[0]-b[0])
    for(const [,s] of near.slice(0,most)){const m=meshes[s.who];if(m.count<CAP)m.setMatrixAt(m.count++,M.compose(p.set(s.x,Y,s.z),q.setFromAxisAngle(up,s.yaw),k.setScalar(s.size)))}
    for(const m of meshes){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}
  })
  return spots.length
}
