// The people a story is about: a few of them, each with a name, a place and
// something to do; drawn with the same bodies as the street's crowd
// (corpos.js, tinta.js), but one by one and any way up: at a window, in the
// air, on a hero's back.
import * as T from 'three'
import {corpos} from './corpos.js'
import {tinta,sombraDe,TEM} from './tinta.js'
const {sin,cos,atan2,hypot,min,max,abs,floor,random,PI}=Math,gira=a=>atan2(sin(a),cos(a)),up=new T.Vector3(0,1,0)
const PELE=[0xffdcc2,0xf2ba8e,0xdc9c6c,0xc07c4c,0x965833,0x64361f],CABELO=[0x17110f,0x2a1c15,0x3b2519,0x6d4527,0x9c3f22],CIMA=[0xf4f1e8,0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55,0xe2571c,0x7a3f9a,0xe86fa0],BAIXO=[0x2f4a74,0x4a6a96,0x22252c,0xc9b896,0x3a3f35]
const um=l=>l[floor(random()*l.length)],soma=l=>(l??[]).reduce((a,k)=>a+TEM[k],0),MULHER=new Set(['moca','saia','jovem','senhora'])
const CRIANCAS=new Set(['crianca','menina','menino'])
// What each movement does to the face: 1 glad, 2 afraid, 3 crying.
const HUMOR={festa:1,abraca:1,cavalinho:1,voa:1,sim:1,danca:1,acena:2,medo:2,susto:2,pendura:2,cai:2,chora:3}
const Q=['iLugar','iMov','iMis','iCorA','iCorB','iGiro']

export function elenco(ctx,{chao=null}={}){
  const low=ctx.low,FINO=low?22:36,CAP=10,gente=[],grupo=new T.Group();grupo.name='Elenco';ctx.scene.add(grupo)
  let K=null,sombras=null;const lotes=new Map()
  corpos().then(k=>{K=k}).catch(e=>console.warn('Elenco',e))
  function lote(forma,mat,cap,nomes,nome){
    const g=new T.InstancedBufferGeometry();g.index=forma.index;for(const k in forma.attributes)g.setAttribute(k,forma.attributes[k])
    const at={};for(const k of nomes){const a=new T.InstancedBufferAttribute(new Float32Array(4*cap),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);at[k]=a}
    g.instanceCount=0;const m=new T.Mesh(g,mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.userData.dynamic=true;m.name=nome;m.visible=false;grupo.add(m);return {m,g,at,cap,n:0}
  }
  // One body at one fineness, made ready the first time somebody has it.
  function doCorpo(c,fino){
    const k=c.nome+fino;let l=lotes.get(k);if(l)return l
    const mat=tinta(ctx.u,K.ossos,c,fino,true);l=lote(c.formas[fino?0:1],mat,CAP,Q,'Elenco • '+c.nome)
    if(fino&&!low){l.m.castShadow=true;l.m.customDepthMaterial=sombraDe(mat)}
    lotes.set(k,l);return l
  }
  // `corpo`: which of the bodies; `cores`: {pele, cabelo, cima, baixo, seg,
  // sapato, leva}; `tem`: names out of tinta.js.
  function novo({corpo='rapaz',nome='',p,yaw=0,mov='para',tam=1,cores={},tem=null,olha=true}){
    const e=tem??(corpo==='rapaz'?['curta']:corpo==='senhor'?['curta','aberta','oculos']:corpo==='moca'||corpo==='saia'?['curta']:corpo==='jovem'?['curta','estampa']:corpo==='senhora'?['dobrada','aberta','oculos']:corpo==='crianca'?['curta','bermuda','listra']:corpo==='menina'?['curta','listra','guri','mulher']:corpo==='menino'?['curta','bermuda','listra','guri']:corpo==='bombeiro'?['farda']:corpo==='terno'?['terno']:[])
    const o={nome,corpo,p:new T.Vector3(...(p.isVector3?p.toArray():p)),yaw,q:null,tam,mov,fase:random()*30,antes:0,mis:0,ox:0,oy:0,olha,vel:0,indo:null,rumo:null,some:false,visivel:true,sombra:true,
      a:[cores.pele??um(PELE),cores.cabelo??um(CABELO),cores.cima??um(CIMA),cores.baixo??um(BAIXO)],b:[cores.seg??um(CIMA),cores.sapato??0x2b2320,cores.leva??0x7a4a2a,soma(e)+(MULHER.has(corpo)?TEM.mulher:0)]}
    if(corpo==='bombeiro')Object.assign(o.a,{2:cores.cima??0x3a3d4c,3:cores.baixo??0x3a3d4c}),o.b[2]=cores.leva??0xd8231f,o.b[1]=0x17171b
    gente.push(o);return o
  }
  const tira=o=>{const i=gente.indexOf(o);if(i>=0)gente.splice(i,1)}
  const linha=o=>{const M=K.mov[o.mov]??K.mov.para;return M.de+(M.laco?((o.fase%M.q)+M.q)%M.q:min(M.q-.01,o.fase))}
  // From one movement into another, by way of a short mix of the two.
  function faz(o,mov,ja=false){if(o.mov===mov)return;if(K){o.antes=linha(o);o.mis=ja?0:1}o.mov=mov;o.fase=K&&!K.mov[mov]?.laco?0:random()*8}
  // Off to a point on the ground, at a walk or a run; then `chega`.
  function vai(o,x,z,vel=1.3,chega=null){o.indo={x,z,vel,chega}}
  const chega=new T.Vector3()
  function passo(dt,olho){
    if(!K)return
    for(const o of gente){
      if(o.indo){
        const x=o.indo.x-o.p.x,z=o.indo.z-o.p.z,l=hypot(x,z),v=min(o.indo.vel,l*3+.25)
        if(l<.12){const f=o.indo.chega;o.indo=null;o.vel=0;if(o.mov==='anda'||o.mov==='corre')faz(o,'para');f?.(o)}
        else{o.vel+=(v-o.vel)*min(1,7*dt);o.p.x+=x/l*o.vel*dt;o.p.z+=z/l*o.vel*dt;o.rumo=atan2(x,z);faz(o,o.vel>2.3?'corre':'anda');const u=chao?.(o.p.x,o.p.y+.7,o.p.z,1.9);if(u)o.p.y+=(u.y-o.p.y)*min(1,12*dt)}
      }else o.vel=0
      if(o.rumo!=null){const e=gira(o.rumo-o.yaw);o.yaw+=e*min(1,8*dt);if(abs(e)<.01&&!o.indo)o.rumo=null}
      const M=K.mov[o.mov]??K.mov.para;o.fase+=dt*M.fps*(o.vel>.12?o.vel/((o.mov==='corre'?4.1:1.02)*o.tam):1)*(o.ritmo??1);if(o.mis>0)o.mis=max(0,o.mis-dt*4.5)
      // The head goes to the hero, no farther than a neck does.
      let tx=0,ty=0;if(o.olha&&olho&&!o.q){const dx=olho.x-o.p.x,dz=olho.z-o.p.z,d=hypot(dx,dz),a=gira(atan2(dx,dz)-o.yaw);if(d<40&&abs(a)<1.9){tx=max(-1.0,min(1.0,a));ty=max(-.5,min(.75,atan2(olho.y+.9-o.p.y-1.5*o.tam,max(.8,d))))}}
      o.ox+=(tx-o.ox)*min(1,5*dt);o.oy+=(ty-o.oy)*min(1,5*dt)
      if(o.some&&(o.sumindo=(o.sumindo??1)-dt*2.2)<=0)o.fora=true
    }
    for(let i=gente.length-1;i>=0;i--)if(gente[i].fora)gente.splice(i,1)
  }
  const g=new T.Quaternion()
  function pinta(camera){
    if(!K||!gente.length&&!grupo.visible)return
    grupo.visible=gente.length>0
    for(const l of lotes.values())l.n=0;if(sombras)sombras.n=0
    const e=camera.position,m=camera.matrixWorld.elements,fx=-m[8],fy=-m[9],fz=-m[10]
    for(const o of gente){
      if(!o.visivel)continue
      const x=o.p.x-e.x,y=o.p.y+.9-e.y,z=o.p.z-e.z;if(x*fx+y*fy+z*fz<-2)continue
      const d2=x*x+y*y+z*z,c=K.lista.find(k=>k.nome===o.corpo)??K.lista[0],l=doCorpo(c,d2<FINO*FINO);if(l.n>=l.cap)continue
      const i=4*l.n++,A=l.at,r=linha(o),k=o.some?max(.01,o.sumindo??1):1;if(o.q)g.copy(o.q);else g.setFromAxisAngle(up,o.yaw)
      A.iLugar.array.set([o.p.x,o.p.y,o.p.z,0],i);A.iMov.array.set([r,o.tam*k,o.ox,-o.oy],i);A.iMis.array.set([o.antes,o.mis,o.humor??HUMOR[o.mov]??0,0],i);A.iCorA.array.set(o.a,i);A.iCorB.array.set(o.b,i);A.iGiro.array.set([g.x,g.y,g.z,g.w],i)
      if(o.sombra&&!o.q&&d2<55*55){
        sombras??=lote(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.ShaderMaterial({name:'Elenco • chão',transparent:true,depthWrite:false,vertexShader:'attribute vec4 iLugar;varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(iLugar.xyz+vec3(position.x*.40*iLugar.w,.03,position.z*.34*iLugar.w),1.);}',fragmentShader:'varying vec2 q;void main(){float r=length(q);if(r>1.)discard;gl_FragColor=vec4(.03,.02,.07,.42*(1.-smoothstep(.15,1.,r)));}'}),40,['iLugar'],'Elenco • chão');sombras.m.renderOrder=1
        if(sombras.n<sombras.cap)sombras.at.iLugar.array.set([o.p.x,o.p.y,o.p.z,o.tam*(CRIANCAS.has(o.corpo)?.75:1)],4*sombras.n++)
      }
    }
    for(const l of [...lotes.values(),...sombras?[sombras]:[]]){l.g.instanceCount=l.n;l.m.visible=l.n>0;if(l.n)for(const k in l.at)l.at[k].needsUpdate=true}
  }
  // How high the hips are of a body that stands: what it is carried by.
  const quadril=o=>(K?.lista.find(k=>k.nome===o.corpo)?.perna??.95)*o.tam
  const alto=o=>((K?.lista.find(k=>k.nome===o.corpo)?.cabeca.y??1.5)+.28)*o.tam
  // Every body a call may bring, made ready to be drawn; null until they are here.
  const prepara=nomes=>{if(!K)return null;for(const n of nomes){const c=K.lista.find(k=>k.nome===n);if(c){doCorpo(c,true);doCorpo(c,false)}}return grupo}
  function dispose(){ctx.scene.remove(grupo);for(const l of lotes.values())l.m.material.dispose();gente.length=0}
  void chega;void cos
  return {novo,tira,faz,vai,passo,pinta,prepara,dispose,gente,quadril,alto,limpa(){gente.length=0},get pronto(){return !!K}}
}
