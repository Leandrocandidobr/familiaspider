// A and B painted large on the floor where the bomb is to be planted: a red
// letter edged in white inside a striped frame. The paint only tints the floor
// under it, so that it lies in the same sun and shade as the rest.
import * as T from 'three'
const {min,max,abs,PI,round,atan2}=Math,FACE="'Black Ops One',Impact,sans-serif"
export function alvos(bombas,ataque,u,{low=false,piso=()=>null}={}){
  const g=new T.Group();g.name='Alvos';const K=low?48:80,sx=ataque.reduce((s,q)=>s+q[0],0)/ataque.length,sz=ataque.reduce((s,q)=>s+q[1],0)/ataque.length
  for(const q in bombas){
    const b=bombas[q],w=b.x1-b.x0,d=b.z1-b.z0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2
    // Read by those who come to plant: its head away from where they begin.
    const giro=round(atan2(x-sx,-(z-sz))/(PI/2))%4
    const c=document.createElement('canvas');c.width=round(w*K);c.height=round(d*K);const e=c.getContext('2d'),W=c.width,H=c.height;e.fillStyle='#000';e.fillRect(0,0,W,H)
    // Red in the red channel, white in the green one.
    const f=.17*K,passo=.62*K,moldura=(cor,p)=>{e.strokeStyle=cor;e.lineWidth=f;e.setLineDash([passo,passo]);e.lineDashOffset=p;e.strokeRect(f*.6,f*.6,W-f*1.2,H-f*1.2);e.setLineDash([])};moldura('#f00',0);moldura('#0f0',passo)
    e.save();e.translate(W/2,H/2);e.rotate(giro*PI/2);const L=min(w,d,5.2)*K*.80;e.font=`400 ${L}px ${FACE}`;e.textAlign='center';e.textBaseline='middle';e.lineJoin='round';e.lineWidth=L*.085;e.strokeStyle='#0f0';e.fillStyle='#f00';e.strokeText(q,0,L*.04);e.fillText(q,0,L*.04);e.restore()
    // Feet have been over it.
    let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;e.globalCompositeOperation='multiply';for(let i=0;i<W*H/260;i++){e.fillStyle=r()<.5?'#777':'#aaa';e.globalAlpha=.55*r();const p=r()*r()*K*.12+1;e.fillRect(r()*W,r()*H,p*(1+r()*2),p)}
    const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=low?2:4;t.flipY=false
    const o=new T.BufferGeometry(),y=(piso(x,z,b.y+.6)??b.y)+.012;o.setAttribute('position',new T.Float32BufferAttribute([b.x0,y,b.z0,b.x1,y,b.z0,b.x1,y,b.z1,b.x0,y,b.z1],3));o.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));o.setIndex([0,2,1,0,3,2])
    // What it leaves of the floor's colour, from none to twice: rgb+a.
    const m=new T.Mesh(o,new T.ShaderMaterial({name:'Alvo',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{map:{value:t},neblina:u.neblina},
      vertexShader:'varying vec2 q;varying float d;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=length(p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform sampler2D map;uniform vec2 neblina;varying vec2 q;varying float d;void main(){vec2 k=texture2D(map,q).rg;vec3 f=mix(mix(vec3(1.),vec3(1.75,1.72,1.66),k.g),vec3(1.22,.30,.24),k.r);f=mix(f,vec3(1.),(1.-exp(-max(0.,d-neblina.x)/neblina.y))*.8);float a=min(1.,min(f.r,min(f.g,f.b)));gl_FragColor=vec4(f-a,a);}'}))
    m.frustumCulled=false;m.renderOrder=1;m.name='Alvo '+q;g.add(m)
  }
  void max;void abs
  return {grupo:g,solta(){g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.uniforms.map.value.dispose();o.material.dispose()}})}}
}
