// The signs of a real city: over the shops, standing out from the walls, up
// on the roofs, all off one sheet (art/places/*-placas.webp and where each is
// on it, d.placas); and the great screens, that change their picture.
import * as T from 'three'
import {Batch,rng} from '../../world/batch.js'
import {deepen} from '../goiania.js'

export const folha=(url,{low=false,cor=T.SRGBColorSpace}={})=>fetch(url).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{
  // Half as large where memory is short.
  const k=low?.5:1,c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);im.close?.()
  const t=new T.CanvasTexture(c);t.colorSpace=cor;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=low?2:4;return t})

const CL=['f61','f41','f25','p5','p3','ban','emp','car','tel','tit'],LADO=170
// Where a wall is taken up by a board or a screen (game/chamados/lugares.js).
const tapa=(ctx,x,y,z,nx,nz,w,h)=>(ctx.tapado??=[]).push({x,y,z,nx,nz,w:w/2,h:h/2})
export async function placas(ctx,d,{Y,url,telao,fora=()=>false}){
  const sheet=await folha(url,{low:ctx.low}),{w:W,h:H,m:onde}=d.placas,K=1/d.k,r=rng(77),cel=new Map()
  const celula=(x,z)=>{const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);if(!cel.has(k))cel.set(k,{p:new Batch(),f:new Batch()});return cel.get(k)}
  const uv=(cl,i)=>{const l=onde[cl],[x,y,w,h]=l[i%l.length],e=1.2;return [(x+e)/W,1-(y+h-e)/H,(x+w-e)/W,1-(y+e)/H]}
  const tinta={color:0xffffff,kind:'paint',glow:.16},ferro={color:0x3a3d42,kind:'iron'}
  // Its face about (0, 0, z) of the frame pushed, and its sides, `fundo` deep.
  function face(b,cl,i,w,h,z=0,fundo=0,costas=false){
    const [u0,v0,u1,v1]=uv(cl,i),a=w/2,c=h/2,um=u0+.0012,vm=v1-.0010,q=[[um,vm],[um,vm],[um,vm],[um,vm]]
    b.quad([-a,-c,z],[a,-c,z],[a,c,z],[-a,c,z],tinta,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
    if(costas)b.quad([a,-c,z-fundo],[-a,-c,z-fundo],[-a,c,z-fundo],[a,c,z-fundo],tinta,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
    if(fundo)b.quad([a,-c,z],[a,-c,z-fundo],[a,c,z-fundo],[a,c,z],tinta,q).quad([-a,-c,z-fundo],[-a,-c,z],[-a,c,z],[-a,c,z-fundo],tinta,q).quad([-a,c,z],[a,c,z],[a,c,z-fundo],[-a,c,z-fundo],tinta,q).quad([-a,-c,z-fundo],[a,-c,z-fundo],[a,-c,z],[-a,-c,z],tinta,q)
  }
  // --- Over the shops of the street -----------------------------------------
  const conta={},lojas=[];const vez=cl=>{const n=onde[cl].length;conta[cl]=(conta[cl]??-1)+1;const k=conta[cl];return (k*7+Math.floor(k/n)*3)%n}
  for(let i=0;i<d.js.length;i++){
    const x=d.jx[2*i]*K,z=d.jx[2*i+1]*K,yaw=d.jyaw[i]/1e4,w=d.jw[i]*K,s=d.js[i]/255;if(fora(x,z))continue
    const largo=Math.min(w*.92,6.4),cl=largo>4.5?'f61':largo>2.8?'f41':'f25',h=largo/{f61:6,f41:4,f25:2.5}[cl],id=vez(cl);lojas.push({x,z,yaw,w,s,cl,id})
    const b=celula(x,z).p;b.push(x+Math.sin(yaw)*.03,Y+3.02+h*.5,z+Math.cos(yaw)*.03,yaw);face(b,cl,id,largo,h,.16,ctx.low&&s<.5?0:.16);b.pop()
  }
  // --- Up the walls and on the roofs ------------------------------------------
  for(let i=0;i<d.ayaw.length;i++){
    const c=d.ac[2*i],cl=c===10?'car':CL[c],id=d.ac[2*i+1],x=d.ax[3*i]*K,y=d.ax[3*i+1]*K,z=d.ax[3*i+2]*K,yaw=d.ayaw[i]/1e4,w=d.aw[2*i]/100,h=d.aw[2*i+1]/100,{p:b,f}=celula(x,z);if(fora(x,z))continue
    const nx=Math.sin(yaw),nz=Math.cos(yaw);if(c!==8)tapa(ctx,x,Y+y,z,nx,nz,c===3||c===4?.6:w,h)
    if(c===3||c===4){
      // Standing out over the street, read from either side.
      const o=.16+w/2;b.push(x+nx*o,Y+y,z+nz*o,yaw+Math.PI/2);face(b,cl,id,w,h,.09,.18,true);b.pop()
      f.push(x,Y+y,z,yaw).box(0,h*.36,.1,.07,.07,.34,ferro).box(0,-h*.36,.1,.07,.07,.34,ferro).pop()
    }else if(c===8){
      b.push(x,Y+y,z,yaw);face(b,cl,id,w,h,.12,.24,true);b.pop();f.push(x,Y+y,z,yaw)
      for(const X of [-.38,0,.38])f.box(X*w,-h/2-.8,-.25,.12,h+1.6,.12,ferro).beam([X*w,h*.2,-.3],[X*w,-h/2-1.6,-1.7],.09,.09,ferro);f.box(0,-h*.25,-.3,w*.9,.1,.1,ferro).pop()
      ctx.solid(x,Y+y,z,w,h,.4,{yaw,tag:'prop',grip:false})
    }else if(c===5){b.push(x+nx*.02,Y+y,z+nz*.02,yaw);face(b,cl,id,w,h,.10,.10);b.pop()}
    else{b.push(x+nx*.02,Y+y,z+nz*.02,yaw);face(b,cl,id,w,h,c<3||c===9?.12:.26,c<3||c===9?.12:.26);b.pop()}
  }
  const papel=ctx.material({name:'Letreiros',map:sheet,side:T.FrontSide,alphaTest:0}),change=(m,a,b)=>{if(!m.fragmentShader.includes(a))throw Error('The wash changed: '+a);m.fragmentShader=m.fragmentShader.replace(a,b)}
  // Lit from inside after dark.
  change(papel,'float glow=vSurface.y;','float glow=vSurface.y*(1.+4.6*night);base*=1.+.62*night;')
  const ferros=ctx.material({name:'Ferragens',side:T.FrontSide}),finos=[]
  for(const {p,f} of cel.values()){
    if(p.indexCount){const g=p.geometry(true);g.computeBoundingSphere();const m=new T.Mesh(g,papel);m.name='Letreiros';m.castShadow=false;ctx.scene.add(m)}
    if(f.indexCount){const g=deepen(f.geometry(true));g.computeBoundingSphere();const m=new T.Mesh(g,ferros);m.name='Ferragens';m.castShadow=false;ctx.scene.add(m);finos.push([m,g.boundingSphere.center,g.boundingSphere.radius+(ctx.low?90:170)])}
  }
  ctx.tick(()=>{const e=ctx.camera?.position;if(e)for(const [m,c,R] of finos)m.visible=c.distanceToSquared(e)<R*R})
  await teloes(ctx,d,{Y,url:telao,fora})
  return {lojas,papel,face,uv,sheet}
}

// The screens: eight pictures, each for some seconds, one pushing the other
// out in its own way; made of small lamps, seen from near.
async function teloes(ctx,d,{Y,url,fora}){
  const map=await folha(url,{low:ctx.low}),b=new Batch(),moldura=new Batch(),lugar=[],K=1/d.k
  const tela=(x,y,z,yaw,w,q,jeito)=>{
    const h=w/1.6;tapa(ctx,x,Y+y,z,Math.sin(yaw),Math.cos(yaw),w+.6,h+.6);b.push(x+Math.sin(yaw)*.42,Y+y,z+Math.cos(yaw)*.42,yaw).quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],{color:0xffffff,kind:'plain',glow:1}).pop();for(let i=0;i<4;i++)lugar.push(q,jeito,w,0)
    const c={color:0x24262c,kind:'iron'};moldura.push(x+Math.sin(yaw)*.2,Y+y,z+Math.cos(yaw)*.2,yaw).box(0,0,0,w+.5,h+.5,.36,c).pop()
  }
  for(const [x,y,z,giro,w,q] of d.teloes)tela(x,y,z,giro*Math.PI/180,w,q,(q*3)%4)
  for(let i=0;i<d.ayaw.length;i++)if(d.ac[2*i]===10&&!fora(d.ax[3*i]*K,d.ax[3*i+2]*K))tela(d.ax[3*i]*K,d.ax[3*i+1]*K,d.ax[3*i+2]*K,d.ayaw[i]/1e4,d.aw[2*i]/100,(i*5)%8,i%4)
  const g=b.geometry(true);g.setAttribute('place',new T.BufferAttribute(new Float32Array(lugar),4));g.computeBoundingSphere()
  const m=ctx.material({name:'Telões',map,side:T.FrontSide,alphaTest:0,bendDecl:'attribute vec4 place;flat out vec4 vTela;',bend:'vTela=place;'})
  const change=(a,b)=>{if(!m.fragmentShader.includes(a))throw Error('The wash changed: '+a);m.fragmentShader=m.fragmentShader.replace(a,b)}
  change('void main(){',`flat in vec4 vTela;
vec4 quadro(float i,vec2 q){i=mod(i,8.);vec2 c=vec2(mod(i,4.),floor(i/4.));q=clamp(q,vec2(.003,.005),vec2(.997,.995));return textureGrad(card,vec2((c.x+q.x)*.25,1.-(c.y+1.-q.y)*.5),dFdx(vCard)*vec2(.25,.5),dFdy(vCard)*vec2(.25,.5));}
void main(){`)
  change('vec4 mark=texture2D(card,vCard);',`float hora=time/6.5+vTela.x*.37,vez=floor(hora)+vTela.x,troca=smoothstep(.0,.13,fract(hora));vec2 tl=vCard;vec4 mark;
  if(vTela.y<.5)mark=tl.x<troca?quadro(vez,vec2(tl.x+1.-troca,tl.y)):quadro(vez-1.,vec2(tl.x-troca,tl.y));
  else if(vTela.y<1.5)mark=tl.y<troca?quadro(vez,vec2(tl.x,tl.y+1.-troca)):quadro(vez-1.,vec2(tl.x,tl.y-troca));
  else if(vTela.y<2.5)mark=fract(tl.x*10.)<troca*1.02?quadro(vez,tl):quadro(vez-1.,tl);
  else mark=length((tl-.5)*vec2(1.6,1.))<troca*1.1?quadro(vez,tl):quadro(vez-1.,tl);
  {vec2 l=tl*vec2(vTela.z,vTela.z/1.6)*16.,e=fwidth(l);float perto=1.-smoothstep(.15,.6,max(e.x,e.y));vec2 o=fract(l)-.5;mark.rgb*=mix(1.,1.35-1.5*dot(o,o)*2.,perto);mark.rgb*=1.+.05*sin(tl.y*90.-time*7.);}`)
  change('float glow=vSurface.y;','float glow=1.12;')
  const t=new T.Mesh(g,m);t.name='Telões';t.castShadow=false;ctx.scene.add(t)
  {const g=deepen(moldura.geometry(true));g.computeBoundingSphere();const m=new T.Mesh(g,ctx.material({name:'Molduras',side:T.FrontSide}));m.name='Molduras';ctx.scene.add(m)}
}
