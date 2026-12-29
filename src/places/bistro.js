// The arena: the street of the Bistro. The scene is Amazon Lumberyard
// Bistro (Open Research Content Archive, 2017, CC-BY 4.0), made light by
// scripts/places. Its solids are read off the same model.
import * as T from 'three'
import {STREET} from './index.js'
import {sidewalk} from '../world/sidewalk.js'
import solids from './bistro-solids.json'
import {esculturas} from '../game/brawl/noel.js'
import {quadro} from '../game/arena/quadro.js'

const LIFT=STREET-.2
export async function build(ctx,progress){
  const [file,sheet]=await Promise.all([
    fetch(new URL('../../art/places/bistro.bin',import.meta.url)).then(r=>{if(!r.ok)throw Error('Bistro '+r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}),
    fetch(new URL('../../art/places/bistro.webp',import.meta.url)).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})),esculturas()])
  await progress?.(.4)
  const size=new DataView(file).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size)))
  const atlas=layers(sheet,head.layers,ctx.renderer)
  const material=(name,cut)=>{
    const m=ctx.material({name,side:cut?T.DoubleSide:T.FrontSide,uniforms:{sheets:{value:atlas}},
      bendDecl:'attribute vec4 place;flat out float vSheet;',bend:'vSheet=place.w;'})
    // The model's own colours under the city's light and ink.
    const change=(a,b)=>{if(!m.fragmentShader.includes(a))throw Error('The wash changed: '+a);m.fragmentShader=m.fragmentShader.replace(a,b)}
    change('vec3 base=vTint;','vec4 own=texture(sheets,vec3(vCard,vSheet));vec3 base=pow(own.rgb,vec3(.86))*1.22*vTint;'+(cut?'if(own.a<.42)discard;':''))
    m.fragmentShader='uniform highp sampler2DArray sheets;flat in float vSheet;\n'+m.fragmentShader
    return m
  }
  const mats=[material('Bistro',false),material('Bistro leaves',true)]
  let at=4+size
  const take=(Type,n)=>{const a=new Type(file,at,n);at+=Math.ceil(a.byteLength/4)*4;return a}
  const pieces=[]
  // What stands where the great one comes up goes with the floor: leaves
  // well round him, posts and hedges close by.
  const abrir=(x,z,y)=>{for(const [mesh,cut] of pieces){
    const g=mesh.geometry,P=g.attributes.position,I=g.index.array,out=[],r=cut?8.5:4.3,low=y+(cut?.2:.16);let gone=false
    for(let i=0;i<I.length;i+=3){let near=0;for(let k=0;k<3;k++){const v=I[i+k],q=!cut&&P.getY(v)>y+2.6?7:r;if(P.getY(v)>low&&P.getY(v)<y+18&&(P.getX(v)-x)**2+(P.getZ(v)-z)**2<q*q)near++}if(near===3)gone=true;else out.push(I[i],I[i+1],I[i+2])}
    if(gone)g.setIndex(new T.BufferAttribute(new I.constructor(out),1))
  }}
  for(const p of head.parts){
    const place=take(Int16Array,4*p.n),normal=take(Int8Array,4*p.n),uv=take(Uint16Array,2*p.n),index=take(p.wide?Uint32Array:Uint16Array,p.m)
    const pos=new Float32Array(3*p.n),surface=new Float32Array(3*p.n),layer=new Float32Array(4*p.n),color=new Uint8Array(3*p.n).fill(255)
    for(let i=0;i<p.n;i++){
      pos[3*i]=place[4*i]/500;pos[3*i+1]=place[4*i+1]/500+10+LIFT;pos[3*i+2]=place[4*i+2]/500+10
      layer[4*i+3]=place[4*i+3];const lamp=normal[4*i+3]
      surface[3*i]=0;surface[3*i+1]=lamp?.85:0;surface[3*i+2]=1
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(normal,4),3,0,true))
    g.setAttribute('uv',new T.Float16BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(color,3,true));g.setAttribute('surface',new T.BufferAttribute(surface,3));g.setAttribute('place',new T.BufferAttribute(layer,4))
    g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mats[p.cut]);mesh.name=p.cut?'Bistro leaves':'Bistro';mesh.castShadow=!p.cut;mesh.receiveShadow=true;ctx.scene.add(mesh);pieces.push([mesh,p.cut])
  }
  // Past the model, plain stone out to the haze.
  const floor=new T.PlaneGeometry(900,900).rotateX(-Math.PI/2).translate(0,STREET-.12,0),n=floor.attributes.position.count
  floor.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n).fill(.16),3));floor.setAttribute('surface',new T.BufferAttribute(new Float32Array(3*n).map((_,i)=>i%3===2?1:i%3?0:4),3))
  const far=new T.Mesh(floor,ctx.material({name:'Bistro floor',side:T.FrontSide}));far.name='Floor';ctx.scene.add(far)
  for(const [x0,z0,x1,z1,h] of solids.solid)ctx.solid((x0+x1)/2,STREET+h/2,(z0+z1)/2,x1-x0,h,z1-z0,{tag:h>3?'building':'prop',grip:h>3})
  for(const [x0,z0,x1,z1,h] of solids.walk){const y=h-.2;if(y>.03)ctx.solid((x0+x1)/2,STREET+y/2,(z0+z1)/2,x1-x0,y,z1-z0,{tag:'kerb',grip:false,camera:false})}
  await progress?.(.8)
  // Those who walk by wear what the city's tailor makes.
  ctx.mapBlocks={near:()=>[]};ctx.sidewalkGuests=[];ctx.crowdTiers=low=>low?[3,8,8]:[4,12,12]
  sidewalk(ctx)
  // The square past the arch, round its tree.
  ctx.arena={spots:[[40.8,32.2],[35.8,29.2],[31.2,29.8],[40.8,36.8],[38.8,40.8],[27.8,38.8],[33.8,43.2],[45.2,31.2],[37.8,50.8],[29.2,50.2],[33.8,25.2],[19.2,31.8]],throne:[36,37],abrir,quadro:quadro(ctx,{at:[37.2,STREET,24.5],yaw:-.84}),
    // The square, within its walls: no one leaves it while there is a fight.
    cerca:[[24.5,25.6],[29,23],[34.5,22.2],[40,23.5],[46,27.5],[49.6,31.4],[47.4,38],[44.3,51],[41,53.6],[31.5,54],[25.8,50.4],[21.2,45.4],[18.6,38.4],[19.4,33.6]],teto:24}
  return {sun:[56],bounds:[-44,-40,52,60],near:[4,14,58,62],top:32,
    start:{position:[26.5,STREET+.1,34.2],yaw:-Math.PI/2,look:-Math.PI/2},
    portal:{at:[27.8,STREET,38.8],yaw:1.1,open:false,beam:60,tone:[1.5,.9,.25],label:'Portal aberto! Entre para voltar a Manhattan'},
    // The way out: open once a challenge is over, shut while one is on.
    ready(){ctx.arena.won=()=>ctx.exit.open();ctx.arena.tranca=()=>{const p=ctx.exit;p.isOpen=p.group.visible=false;p.uniforms.open.value=0}}}
}

// One picture of 8 columns into a texture of layers, sRGB, with its mips.
function layers(sheet,count,renderer){
  const S=256,canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(S,S):Object.assign(document.createElement('canvas'),{width:S,height:S})
  const g=canvas.getContext('2d',{willReadFrequently:true}),data=new Uint8Array(S*S*4*count)
  for(let i=0;i<count;i++){g.clearRect(0,0,S,S);g.drawImage(sheet,i%8*S,Math.floor(i/8)*S,S,S,0,0,S,S);data.set(g.getImageData(0,0,S,S).data,i*S*S*4)}
  sheet.close?.()
  const t=new T.DataArrayTexture(data,S,S,count)
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true
  return t
}
