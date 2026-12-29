// A street full of people. They walk the pavements, stop to talk or to look
// at a telephone, wait at the great crossing and go over it all at once, put
// up umbrellas when it rains; and when a hero comes by they look, wave and
// film, get out of the way, or run from a fight. Hundreds of them: each is a
// few numbers here, and a body drawn by the card (corpos.js, tinta.js).
//
// `ctx.povo`: {quantos: how many, [low, high]; roupa: 'jp' or 'br';
// parados: how many stand; perto: how many of them to a metre of pavement;
// rodas: [x, z] of each ring of people round someone dancing}.
import {leve} from '../leve.js'
import * as T from 'three'
import {corpos} from './corpos.js'
import {tinta,sombraDe,TEM} from './tinta.js'
const {random,floor,sin,cos,hypot,atan2,min,max,abs,PI,sqrt}=Math,TAU=2*PI,liso=x=>{x=max(0,min(1,x));return x*x*(3-2*x)},gira=a=>atan2(sin(a),cos(a)),um=l=>l[floor(random()*l.length)]
// Every list is gone through before it repeats: no two side by side alike.
const saco=l=>{let r=[];return ()=>{if(!r.length)r=[...l].sort(()=>random()-.5);return r.pop()}}
const PELE={jp:[0xffe2c8,0xfad6b2,0xf6cba0,0xf0bf92,0xffe8d4,0xe8b083,0xfbd4ae,0xf5c69a,0xffdcc0,0xf2c49a,0xc98a5c,0x7d4f35],br:[0xffdcc2,0xf7c8a2,0xf2ba8e,0xe8ad82,0xdc9c6c,0xcf8d5c,0xc07c4c,0xad6b3f,0x965833,0x7d4628,0x64361f,0x4f2a19]}
const CABELO={jp:[0x1a1412,0x211816,0x15110f,0x2b1d18,0x3a251b,0x1a1412,0x5a3522,0x8a5a34,0xc79a5c,0xb8584a,0x7a4a8a,0xd98aa8],br:[0x17110f,0x1f1613,0x2a1c15,0x3b2519,0x523322,0x6d4527,0x8f5d30,0xc08a45,0x17110f,0x2a1c15,0x9c3f22]},GRISALHO=[0x8d8a86,0xb8b4ac,0xd8d4cc,0x6b6763]
const CIMA={jp:[0x1b1c22,0xf1eee6,0x2b3550,0xb9a88c,0x6f757c,0xf4f1e8,0x22242a,0x8a9a78,0x7a2f35,0xd9cdb8,0x3f6a8c,0xe0b23a,0xc85a3a,0x9aa7b4,0xe58aa0,0x2f5a4a,0x5a4a6a],br:[0xf4f1e8,0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55,0xe2571c,0x7a3f9a,0x17181d,0xe86fa0,0x27b0a8,0xb9c4cc,0x9ad05a,0xf0a24a,0x3d5a8a]}
const BAIXO={jp:[0x20222a,0x2f3f5f,0x4a5a78,0xb8a685,0x2a2a2e,0x6d6f74,0xe6e0d2,0x3a3f35,0x54443a,0x16181e],br:[0x2f4a74,0x4a6a96,0x22252c,0x6b7f99,0xc9b896,0x3a3f35,0x86a0bd,0x7b6a52,0xf0ead8]}
const VIVAS=[0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55,0xe2571c,0x7a3f9a,0xe86fa0,0x27b0a8,0xf4f1e8,0x17181d],TERNO=[0x1e2430,0x2a2c33,0x3a3d45,0x23304a,0x4a4238],SAPATO=[0x17171b,0xf0ede4,0x2b2320,0x4a382b,0xd8322a,0xf0ede4,0x3a5a8a],BOLSA=[0x2b2320,0x7a4a2a,0x17181d,0xc9a878,0x8c1f2f,0x3a4a3a],MOCHILA=[0xc8302a,0x1f6fc4,0x17181d,0xf2c21f,0x2f8f55,0x7a4a2a,0xe86fa0]
const GUARDA=[0xf6f8fa,0xf6f8fa,0xe9f1f6,0x22283a,0x17181d,0xc8302a,0xf2c21f,0x2f6fae,0xf6f8fa,0x3a7a5a,0xe58aa0]
// Who there is: how many of each, by the clothes of the place.
const TURMA={jp:{rapaz:5,terno:5,mochileiro:3,senhor:2,moca:5,saia:4,jovem:5,senhora:2,crianca:1},br:{rapaz:7,terno:2,mochileiro:3,senhor:3,moca:3,saia:4,jovem:6,senhora:3,crianca:2}}
const hex=c=>c
export function povo(ctx,motor,sinais={}){
  const G=ctx.povo,low=ctx.low,N=leve?Math.round(G.quantos[0]*.36):G.quantos[low?0:1],R=leve?58:G.raio?.[low?0:1]??(low?88:128),jeito=G.roupa??'jp',FINO=leve?6:low?17:30,X=ctx.travessia
  const gente=[],grupo=new T.Group();grupo.name='Povo';ctx.scene.add(grupo)
  let K=null,malhas=null,sombras=null,guardas=null,t=0,chuva=0
  corpos().then(k=>{K=k;arma()}).catch(e=>console.warn('Povo',e))

  // --- What is drawn ---------------------------------------------------------------------
  const CAP=max(24,Math.ceil(N*.42))
  function lote(forma,mat,cap,nomes,nome){
    const g=new T.InstancedBufferGeometry();g.index=forma.index;for(const k in forma.attributes)g.setAttribute(k,forma.attributes[k])
    const at={};for(const k of nomes){const a=new T.InstancedBufferAttribute(new Float32Array(4*cap),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);at[k]=a}
    g.instanceCount=0;const m=new T.Mesh(g,mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.userData.dynamic=true;m.name=nome;m.visible=false;grupo.add(m);return {m,g,at,cap,n:0}
  }
  function arma(){
    const Q=['iLugar','iMov','iMis','iCorA','iCorB']
    malhas=K.lista.map(c=>[true,false].map((fino,i)=>{const mat=tinta(ctx.u,K.ossos,c,fino),l=lote(c.formas[i],mat,fino?min(CAP,34):CAP,Q,'Povo • '+c.nome);if(fino&&!low){l.m.castShadow=true;l.m.customDepthMaterial=sombraDe(mat)}return l}))
    // A soft dark patch under each.
    const q=new T.PlaneGeometry(2,2).rotateX(-PI/2);sombras=lote(q,new T.ShaderMaterial({name:'Povo • chão',transparent:true,depthWrite:false,uniforms:{},vertexShader:'attribute vec4 iLugar;varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(iLugar.xyz+vec3(position.x*.40*iLugar.w,.03,position.z*.34*iLugar.w),1.);}',fragmentShader:'varying vec2 q;void main(){float r=length(q);if(r>1.)discard;gl_FragColor=vec4(.03,.02,.07,.42*(1.-smoothstep(.15,1.,r)));}'}),N,['iLugar'],'Povo • chão');sombras.m.renderOrder=1
    guardas=lote(sombrinha(),new T.ShaderMaterial({name:'Guarda-chuvas',side:T.DoubleSide,uniforms:{sun:ctx.u.sun,night:ctx.u.night,lit:ctx.u.lit},vertexShader:'attribute vec4 iLugar,iMov;attribute vec3 cor;varying vec3 vN,vP,vC;vec3 tom(float f){float r=floor(f/65536.);f-=r*65536.;float g=floor(f/256.);return vec3(r,g,f-g*256.)/255.;}void main(){vec3 u=normalize(iMov.xyz),a=normalize(cross(vec3(0.,.02,1.),u)),b=cross(u,a);vec3 p=iLugar.xyz+(a*position.x+u*position.y+b*position.z)*iMov.w;vN=a*normal.x+u*normal.y+b*normal.z;vP=p;vC=cor.x<0.?tom(iLugar.w):cor;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:'uniform vec3 sun;uniform float night,lit;varying vec3 vN,vP,vC;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float f=dot(N,V)<0.?-1.:1.;N*=f;float k=smoothstep(-.1,.4,dot(N,sun))*lit*(1.-night)*.5+.5;vec3 c=vC*mix(vec3(.62,.66,.82),vec3(1.08,1.04,.98),k)*(f<0.?.72:1.);c*=mix(vec3(1.),vec3(.50,.56,.86),night);c+=vec3(.5,.6,.75)*smoothstep(.75,1.,dot(reflect(-V,N),vec3(0.,1.,0.)))*.35;gl_FragColor=vec4(max(c,vec3(.004)),0.);}'}),min(N,240),['iLugar','iMov'],'Guarda-chuvas')
  }
  // Eight ribs, the cloth between them, a stick and its crook.
  function sombrinha(){
    const p=[],n=[],c=[],tri=(a,b,d,cor)=>{const u=new T.Vector3().subVectors(b,a),v=new T.Vector3().subVectors(d,a).cross(u).negate().normalize();for(const q of [a,b,d]){p.push(q.x,q.y,q.z);n.push(v.x,v.y,v.z);c.push(...cor)}},V=(x,y,z)=>new T.Vector3(x,y,z),pano=[-1,0,0],ferro=[.12,.12,.14]
    for(let i=0;i<8;i++){const a=i*TAU/8,b=(i+1)*TAU/8,m=(a+b)/2,e=(w,r,y)=>V(r*cos(w),y,r*sin(w)),A=e(a,.27,.84),B=e(b,.27,.84),C=e(a,.52,.70),D=e(b,.52,.70),M=e(m,.485,.715);tri(V(0,.90,0),B,A,pano);tri(A,B,M,pano);tri(A,M,C,pano);tri(B,D,M,pano)}
    for(let i=0;i<4;i++){const a=i*TAU/4,b=(i+1)*TAU/4,e=(w,y)=>V(.010*cos(w),y,.010*sin(w));tri(e(a,-.10),e(b,-.10),e(b,.93),ferro);tri(e(a,-.10),e(b,.93),e(a,.93),ferro)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('cor',new T.Float32BufferAttribute(c,3));return g
  }

  // --- Who they are ------------------------------------------------------------------------
  const pele=saco(PELE[jeito]),cabelo=saco(CABELO[jeito]),cima=saco(CIMA[jeito]),baixo=saco(BAIXO[jeito]),viva=saco(VIVAS),sapato=saco(SAPATO),quem=saco(Object.entries(TURMA[jeito]).flatMap(([n,k])=>Array(k).fill(n))),br=jeito==='br'
  function veste(o){
    const n=o.nome=quem(),c=o.corpo=K.lista.find(c=>c.nome===n),f=(p,...l)=>random()<p?l.reduce((a,b)=>a+TEM[b],0):0,mulher=['moca','saia','jovem','senhora'].includes(n);let e=mulher?TEM.mulher:0
    let A=cima(),S=cima(),B=baixo(),H=cabelo(),D=sapato(),L=um(BOLSA);while(S===A)S=cima()
    if(n==='rapaz'){e+=f(br?.8:.45,'curta');e+=f(br?.42:.14,'bermuda');const p=random();e+=p<.24?TEM.listra:p<.44?TEM.estampa:p<.60?TEM.metade:p<.76&&!br?TEM.aberta:0;e+=f(.16,'barba')+f(.14,'oculos')}
    else if(n==='terno'){A=B=um(TERNO);S=um([0x8c1f2f,0x1f3f8a,0x2f5a4a,0xb08a2a,0x3a3a44]);if(br&&random()<.5){A=um([0xf4f1e8,0xb9d4ec,0xd9dfe6]);e+=TEM.dobrada}else e+=TEM.terno;e+=f(.9,'bolsa')+f(.34,'oculos')+f(.14,'barba');D=um([0x17171b,0x3a241a])}
    else if(n==='mochileiro'){e+=TEM.bolsa+TEM.alca;const p=random();e+=p<.4?TEM.aberta:p<.65?TEM.estampa:p<.8?TEM.metade:0;e+=f(br?.6:.2,'curta')+f(br?.4:.16,'bermuda')+f(.2,'barba');L=um(MOCHILA)}
    else if(n==='senhor'){H=um(GRISALHO);e+=random()<.4?TEM.xadrez:TEM.aberta;e+=f(.62,'oculos')+f(.22,'barba')+f(br?.6:.2,'curta')}
    else if(n==='moca'){const k=random()<(br?.12:.62);if(k){e+=TEM.casaco+TEM.aberta;A=um([0xb9a88c,0x22242a,0x6f757c,0x7a2f35,0xd9cdb8,0x2b3550,0x8a9a78])}else e+=random()<.4?TEM.listra:0;e+=f(.8,'bolsa')+f(br&&!k?.7:.1,'curta')+f(.3,'decote')+f(.12,'oculos')}
    else if(n==='saia'){e+=f(.72,'bolsa')+f(br?.7:.3,'curta')+f(br?.05:.5,'meia')+f(.22,'xadrez')+f(.2,'listra')+f(.1,'oculos');B=random()<.5?viva():baixo()}
    else if(n==='jovem'){e+=TEM.bolsa*(random()<.7);if(e&TEM.bolsa)e+=TEM.alca;const p=random();e+=p<.3?TEM.aberta:p<.55?TEM.estampa:p<.7?TEM.metade:p<.8?TEM.listra:0;e+=f(br?.7:.35,'curta')+f(.14,'oculos');L=um(MOCHILA)}
    else if(n==='senhora'){if(random()<.6)H=um(GRISALHO);e+=TEM.aberta+f(.6,'bolsa')+f(.4,'oculos')+f(br?.5:.1,'dobrada');L=um([0xd9c39a,0xe86fa0,0x2f8f55,0xf4f1e8])}
    else{A=viva();S=viva();L=um(MOCHILA);H=um([0xd8322a,0x1f6fc4,0xf2c21f,0xf4f1e8]);H=cabelo();e+=TEM.bolsa+TEM.alca+f(.5,'listra')+f(.5,'curta')+f(.5,'bermuda')}
    if(!br&&random()<.16)e+=TEM.mascara
    if(n==='mochileiro')L=um(MOCHILA)
    o.a=[hex(pele()),H,A,B];o.b=[S,D,L,e];o.jeito=e;o.crianca=n==='crianca';o.mao=n==='senhora'&&e&TEM.bolsa?'r':n==='terno'&&e&TEM.bolsa?'l':''
    o.tam=.95+.10*random();o.passo=um(o.mao?['anda','firme']:o.jeito&TEM.alca?['anda','andaalca','andatela']:['anda','anda','firme','andatela']);o.perna=o.corpo.perna*o.tam
  }

  // --- Where they go ------------------------------------------------------------------------
  // Each pavement has a few free ways along it, found the first time someone
  // comes near: straight runs with nothing standing in them.
  const L=ctx.pavements.lines.map((l,i)=>({i,x:l[0],z:l[1],ux:l[2],uz:l[3],l:l[4],w:l[6]??1.6,trilhos:null,pontas:null})),CEL=48,mapa=new Map(),chave=(a,b)=>a*4096+b
  for(const l of L)for(let s=0;s<=l.l;s+=CEL/2){const k=chave(floor((l.x+l.ux*s)/CEL),floor((l.z+l.uz*s)/CEL));let q=mapa.get(k);if(!q)mapa.set(k,q=[]);if(q.at(-1)!==l)q.push(l)}
  const de=new T.Vector3(),para=new T.Vector3()
  const chao=(x,y,z)=>motor.below(x,y+.7,z,1.9)
  function trilhos(l){
    if(l.trilhos)return l.trilhos
    const T_=l.trilhos=[],u=motor.below(l.x+l.ux*l.l*.5,-17.6,l.z+l.uz*l.l*.5,3.2),y=(u?.y??-19.05)+.55
    const w=l.w,F=w>2?[-1,-.6,-.2,.2,.6,1]:w>1?[-1,-.4,.3,1]:[-.7,.7]
    for(const f of F){
      const off=f*w,ox=-l.uz*off,oz=l.ux*off;let s=0,n=0
      while(s<l.l-4&&n++<7){de.set(l.x+l.ux*s+ox,y,l.z+l.uz*s+oz);para.set(l.x+l.ux*l.l+ox,y,l.z+l.uz*l.l+oz);const d=motor.geo.cast(de,para,.24,false),livre=min(l.l-s,d);if(livre>5)T_.push({l,x:l.x+l.ux*s+ox,z:l.z+l.uz*s+oz,ux:l.ux,uz:l.uz,c:livre-.4,f,borda:abs(f)>=.7});s+=livre+1.3}
    }
    return T_
  }
  // From the end of one to the start of another by it.
  function segue(o){
    const x=o.p.x,z=o.p.z,q=mapa.get(chave(floor(x/CEL),floor(z/CEL)))??[];let best=null,nota=0
    for(let k=0;k<min(9,q.length);k++){
      const l=um(q);if(l===o.via?.l&&random()<.6)continue
      for(const r of trilhos(l)){
        const s=(x-r.x)*r.ux+(z-r.z)*r.uz,e=max(0,min(r.c,s)),dx=r.x+r.ux*e-x,dz=r.z+r.uz*e-z,d=hypot(dx,dz);if(d>6.5)continue
        const resto=max(r.c-e,e),n=resto*(1-.12*d)*(.4+random());if(n>nota&&resto>6){nota=n;best=[r,e,r.c-e>e?1:-1]}
      }
    }
    if(best){o.via=best[0];o.s=best[1];o.sentido=random()<.8?best[2]:(best[1]>6&&best[0].c-best[1]>6?-best[2]:best[2]);return true}
    return false
  }

  // --- Coming in and going out ---------------------------------------------------------------
  const vis=new T.Vector3(),olho=new T.Vector3(),frente=new T.Vector3()
  const naVista=(x,y,z,d2)=>{const c=ctx.camera;if(!c)return false;vis.set(x-olho.x,y+1-olho.y,z-olho.z);const a=vis.dot(frente);return a>0&&a*a>vis.lengthSq()*.40&&d2<62*62}
  const ocupado=(x,z,r)=>gente.some(e=>(e.p.x-x)**2+(e.p.z-z)**2<r*r)
  function nasce(x,z,y0=-17.7,mais={}){
    const u=motor.below(x,y0,z,2.6);if(!u||u.s?.dynamic||u.y<-20.2||!motor.clear(x,u.y+.05,z))return null
    const o={p:new T.Vector3(x,u.y,z),y:u.y,yaw:random()*TAU,vel:0,fase:random()*40,pensa:random()*.4,flee:0,wave:0,mov:'para',antes:0,mis:0,ox:0,oy:0,qx:0,qy:0,lado:0,ritmo:1.12+.55*random(),fa:0,folga:random()*9,modo:'anda',seed:random(),pe:random()*.4,...mais}
    veste(o);gente.push(o);return o
  }
  const noCanto=c=>{const a=random()*TAU,r=sqrt(random());return [c[0]+c[2]*r*cos(a)*c[4]-c[3]*r*sin(a)*c[5],c[1]+c[2]*r*cos(a)*c[5]+c[3]*r*sin(a)*c[4]]}
  const naPraca=([x,z,r])=>{const a=random()*TAU,k=r*sqrt(random());return [x+k*sin(a),z+k*cos(a)]}
  let nosCantos=0
  const PARADO=['tela','tela','fone','braco','olha','para']
  function entra(q,ja){
    // The great crossing first: people wait there at all hours.
    if(X&&hypot(q.x-X.meio[0],q.z-X.meio[1])<R*.9&&nosCantos<N*(G.cantos??.42)&&!(ctx.chefaoLigado&&!ja)){
      const c=floor(random()*X.cantos.length),p=noCanto(X.cantos[c]),d2=(p[0]-q.x)**2+(p[1]-q.z)**2;if(ocupado(p[0],p[1],.62)||!ja&&naVista(p[0],q.y,p[1],d2))return
      const o=nasce(p[0],p[1],-17.9,{modo:'espera',canto:c,pressa:random()*2.4});if(o){o.yaw=o.rumo=atan2(X.meio[0]-p[0],X.meio[1]-p[1])+(random()-.5)*.7;nosCantos++;o.parado=random()<.34?'tela':random()<.3?'fala':um(['para','olha','para','braco'])}return
    }
    // About a square, from one side to the other.
    if(random()<.2){
      const l=(ctx.pavements.squares??[]).filter(([x,z,r])=>hypot(q.x-x,q.z-z)<R+r);if(l.length){
        const P=um(l),p=naPraca(P),d2=(p[0]-q.x)**2+(p[1]-q.z)**2;if(d2<16||!ja&&naVista(p[0],q.y,p[1],d2)||ocupado(p[0],p[1],.8))return
        const o=nasce(p[0],p[1],-17.7,{praca:P,modo:'passeia'});if(o&&random()<.45){o.modo='para';o.parado=um(PARADO);o.rumo=o.yaw;o.fica=10+30*random()}return
      }
    }
    const a=random()*TAU,r=R*sqrt(random()),l=um(mapa.get(chave(floor((q.x+r*cos(a))/CEL),floor((q.z+r*sin(a))/CEL)))??[null]);if(!l)return
    const T_=trilhos(l);if(!T_.length)return
    const v=um(T_),s=random()*v.c,x=v.x+v.ux*s,z=v.z+v.uz*s,d2=(x-q.x)**2+(z-q.z)**2;if(d2>R*R||d2<16||!ja&&naVista(x,q.y,z,d2)||ocupado(x,z,.8))return
    if(v.borda&&random()<(G.parados??.42)){
      // Standing: alone against the wall, or a few in a ring.
      const n=random()<.52?1:2+floor(random()*2.6),px=-v.uz*Math.sign(v.f||1),pz=v.ux*Math.sign(v.f||1)
      if(n===1){const o=nasce(x,z,-17.7,{modo:'para',parado:um(PARADO),rumo:atan2(-px,-pz)+(random()-.5)*1.2,fica:14+50*random(),via:v,s});if(o)o.yaw=o.rumo;return}
      const g={},c=[x-px*.35,z-pz*.35],w=random()*TAU,rr=.52+.10*n
      for(let i=0;i<n;i++){const h=w+i*TAU/n+(random()-.5)*.35,o=nasce(c[0]+rr*sin(h),c[1]+rr*cos(h),-17.7,{modo:'para',grupo:g,fica:26+60*random(),via:v,s,rumo:h+PI});if(o){o.yaw=o.rumo;o.parado=i===0?'fala':um(['fala','para','olha','braco','fala'])}}return
    }
    nasce(x,z,-17.7,{via:v,s,sentido:random()<.5?1:-1})
  }

  // A ring of people round someone dancing.
  const rodas=(G.rodas??[]).map(([x,z])=>({x,z,ate:0}))
  const naPista=(x,z)=>(ctx.rede?.F??[]).some(f=>{if(f.volta)return false;const p=f.p;for(let i=0;i<p.length-2;i+=2){const ux=p[i+2]-p[i],uz=p[i+3]-p[i+1],l=ux*ux+uz*uz||1,k=max(0,min(1,((x-p[i])*ux+(z-p[i+1])*uz)/l));if(hypot(p[i]+ux*k-x,p[i+1]+uz*k-z)<2.7)return true}return false})
  function roda(r,q,ja){
    if(t<r.ate||hypot(r.x-q.x,r.z-q.z)>R*.8||!ja&&naVista(r.x,q.y,r.z,(r.x-q.x)**2+(r.z-q.z)**2))return
    r.ate=t+20;if(gente.some(o=>o.roda===r))return
    const n=jeito==='br'?2:3,m=low?11:15,h=random()*TAU
    for(let i=0;i<n;i++){const a=h+i*TAU/n,o=nasce(r.x+(n>1?.95:0)*sin(a),r.z+(n>1?.95:0)*cos(a),-17.7,{modo:'para',parado:'danca',grupo:r,roda:r,danca:true,fica:1e9,rumo:a});if(o){o.yaw=o.rumo;o.fase=i*.2;o.seed=.99}}
    for(let i=0;i<m;i++){const a=h+(i+.3*random())*TAU/m,d=3+.7*random()+(i%3===2?.7:0),o=naPista(r.x+d*sin(a),r.z+d*cos(a))?null:nasce(r.x+d*sin(a),r.z+d*cos(a),-17.7,{modo:'para',grupo:r,roda:r,fica:1e9,rumo:a+PI});if(o){o.yaw=o.rumo;o.parado=um(PLATEIA)}}
  }
  const PLATEIA=['festa','festa','foto','foto','olha','para','braco','fala']

  // --- What they do ---------------------------------------------------------------------------
  const solta=o=>{if(o.modo==='espera'||o.modo==='cruza')nosCantos--}
  function atravessa(o){
    const left=X.livre();if(!(left>0)||X.total-left<o.pressa)return
    let c=floor(random()*(X.cantos.length-1));if(c>=o.canto)c++
    // As fast as it takes to be over in time; too far, they wait for the next.
    const p=noCanto(X.cantos[c]),v=hypot(p[0]-o.p.x,p[1]-o.p.z)/max(1,left-1.5);if(v>2.15)return
    o.vai=p;o.canto=c;o.modo='cruza';o.pressa_=max(o.ritmo*1.05,v)
  }
  // Every so often each one looks about.
  function pensa(o,q,briga){
    const dx=q.x-o.p.x,dz=q.z-o.p.z,d=hypot(dx,dz),alto=q.y-o.p.y,v=motor.velocity?.length?.()??0
    if(briga&&d<15&&abs(alto)<9&&o.flee<=0){o.flee=2.6+2*random();o.fuga=atan2(-dx,-dz)+(random()-.5)*.9;o.fa=0;return}
    if(o.flee>0)return
    if(X&&ctx.chefaoLigado){const e=hypot(o.p.x-X.meio[0],o.p.z-X.meio[1]);if(e<33){o.flee=2+random()*1.5;o.fuga=atan2(o.p.x-X.meio[0],o.p.z-X.meio[1])+(random()-.5)*.5;return}if(e<60&&o.fa<=0&&random()<.10){o.fa=5+6*random();o.gesto=o.mao?'olha':'foto'}}
    // A hero: they look, and some of them stop for a picture.
    const perto=d<15&&abs(alto)<14,passa=!perto&&d<46&&(v>12||alto>6)&&alto<70
    o.interesse=perto||passa&&o.seed>.35?1:0
    if(o.fa<=0&&o.folga<=0&&(perto&&d>1.6&&random()<(o.crianca?.30:.085)||passa&&random()<.018)){
      o.fa=3.2+3.6*random();o.folga=10+16*random();const p=random();o.gesto=o.crianca||p<.26?'festa':p<.86&&!o.mao?'foto':'olha'
    }
    if(o.roda){if(!o.danca&&random()<.05)o.parado=um(PLATEIA);return}
    if(o.praca&&o.modo==='para'&&d>9&&(o.fica-=.3)<0){o.modo='passeia';o.vai=null}
    if(o.modo==='passeia'&&!o.vai)for(let k=0;k<4;k++){const p=naPraca(o.praca);if(hypot(p[0]-o.p.x,p[1]-o.p.z)<3)continue;de.copy(o.p).y+=.75;para.set(p[0],de.y,p[1]);if(motor.geo.cast(de,para,.26,false)>=de.distanceTo(para)-.05){o.vai=p;break}}
    if(o.praca)return
    if(o.modo==='para'&&!o.grupo&&d>22&&(o.fica-=.3)<0){o.modo='anda';o.fica=0;if(!o.via)segue(o);o.sentido=random()<.5?1:-1}
    if(o.modo==='para'&&o.grupo&&d>22&&(o.fica-=.3)<0){o.modo='anda';o.grupo=null;o.sentido=random()<.5?1:-1}
    if(o.modo==='anda'&&!o.via&&!segue(o))o.some=true
    if(o.modo==='espera'&&!ctx.chefaoLigado)atravessa(o)
    if(o.modo==='anda'&&o.seed<.10&&random()<.006&&d>18){o.modo='para';o.parado=um(PARADO);o.rumo=o.yaw+(random()-.5)*1.6;o.fica=6+12*random()}
  }
  // Those near each other, by the square metre.
  const vaga=new Map();let varre=0
  const casa=(x,z)=>floor(x/1.4)*8192+floor(z/1.4)
  // The cars about, by squares of six metres: people go round one that stands,
  // and each looks ahead for people before it moves.
  const autos=new Map(),CASA=6
  function olhaCarros(q){
    autos.clear();const lista=ctx.rede?.carros;if(!lista)return
    for(const c of lista){if(c.fora||abs(c.y-(-19.2))>3)continue;const dx=c.x-q.x,dz=c.z-q.z;if(dx*dx+dz*dz>90*90)continue
      const r=c.L/2+1.4,s=sin(c.yaw),k=cos(c.yaw),X0=floor((min(c.x-abs(s)*r,c.x+abs(s)*r)-1)/CASA),X1=floor((c.x+abs(s)*r+1)/CASA),Z0=floor((c.z-abs(k)*r-1)/CASA),Z1=floor((c.z+abs(k)*r+1)/CASA)
      for(let i=X0;i<=X1;i++)for(let j=Z0;j<=Z1;j++){const n=i*8192+j;let l=autos.get(n);if(!l)autos.set(n,l=[]);l.push(c)}
      // Nobody is walked over: how far to the first of them ahead of it.
      if(c.now<.25&&c.gente==null)continue
      let livre=1e3;const g=c.L/2;for(let a=g+.2;a<g+10&&livre>99;a+=1.3){for(const b of [-.7,.7]){const l=vaga.get(casa(c.x+s*a+k*b,c.z+k*a-s*b));if(!l)continue;for(const e of l){const ex=e.p.x-c.x,ez=e.p.z-c.z,f=ex*s+ez*k,w=ex*k-ez*s;if(f>g-.2&&abs(w)<1.25)livre=min(livre,f-g)}}}
      c.gente=livre<99?livre:null
    }
  }
  // Round a car in the way: along its side to the nearer end.
  function rodeia(o,fx,fz){
    const l=autos.get(floor(o.p.x/CASA)*8192+floor(o.p.z/CASA));if(!l)return null
    for(const c of l){
      const s=sin(c.yaw),k=cos(c.yaw),dx=o.p.x-c.x,dz=o.p.z-c.z,a=dx*s+dz*k,b=dx*k-dz*s,A=c.L/2+.42,B=1.34;if(abs(a)>A||abs(b)>B)continue
      const lado=B-abs(b)<A-abs(a)+.3
      // Never inside it.
      const p=lado?(B-abs(b)):(A-abs(a)),f=min(p,.06+.10*o.vel*.3);if(lado){const w=Math.sign(b||1)*f;o.p.x+=k*w;o.p.z-=s*w}else{const w=Math.sign(a||1)*f;o.p.x+=s*w;o.p.z+=k*w}
      let va=fx*s+fz*k,vb=fx*k-fz*s
      if(lado){if(vb*b<0){vb=0;if(abs(va)<.35)va=(abs(va)>.08?Math.sign(va):Math.sign(a||1))*.9}}else if(va*a<0){va=0;if(abs(vb)<.35)vb=(abs(vb)>.08?Math.sign(vb):Math.sign(b||1))*.9}
      const n=hypot(va,vb)||1;va/=n;vb/=n;return [va*s+vb*k,va*k-vb*s]
    }
    return null
  }
  function desvia(o,fx,fz){
    // Someone ahead: a little to one side, each to their own right.
    const cx=o.p.x+fx*.75,cz=o.p.z+fz*.75;let k=0
    for(const [a,b] of [[0,0],[fx*.9,fz*.9]]){const l=vaga.get(casa(cx+a,cz+b));if(!l)continue;for(const e of l){if(e===o)continue;const ex=e.p.x-o.p.x,ez=e.p.z-o.p.z,a_=ex*fx+ez*fz,s=ex*fz-ez*fx;if(a_>.05&&a_<1.5&&abs(s)<.52)k+=s>=-.04?-1:1}}
    return max(-1,min(1,k))
  }
  function anda(o,dt,q){
    let fx=0,fz=0,quer=0,parado=null
    if(o.flee>0){
      o.flee-=dt;fx=sin(o.fuga);fz=cos(o.fuga);quer=3.7+o.seed;o.fora=true;if((o.pe-=dt)<0){o.pe=.35;de.copy(o.p).y+=.7;para.set(de.x+fx*2.2,de.y,de.z+fz*2.2);if(motor.geo.cast(de,para,.2,false)<2.1)o.fuga+=(o.seed<.5?1:-1)*(.8+.6*random())}
      if(o.flee<=0){if(o.modo==='espera'||o.modo==='cruza')nosCantos--;o.grupo=null;if(o.roda){o.roda=null;o.danca=false;o.parado=um(PARADO)}if(o.praca){o.modo='passeia';o.vai=null}else{o.modo='anda';o.via=null;if(!segue(o)){o.flee=1.2;o.fuga+=random()-.5}}}
    }else if(o.fa>0){o.fa-=dt;parado=o.gesto;o.rumo_=atan2(q.x-o.p.x,q.z-o.p.z)}
    else if(o.modo==='cruza'){
      const x=o.vai[0]-o.p.x,z=o.vai[1]-o.p.z,l=hypot(x,z);if(l<.5){o.modo='espera';o.vai=null;o.pressa=random()*2.4;o.rumo=atan2(X.meio[0]-o.p.x,X.meio[1]-o.p.z)+(random()-.5)*.7;if(random()<.4){nosCantos--;o.modo='anda';o.via=null;if(!segue(o)){nosCantos++;o.modo='espera'}}}
      else{fx=x/l;fz=z/l;quer=X.livre()>0?o.pressa_:max(2.5,o.pressa_)}
    }else if(o.modo==='passeia'&&o.vai){
      const x=o.vai[0]-o.p.x,z=o.vai[1]-o.p.z,l=hypot(x,z);if(l<.5){o.vai=null;if(random()<.4){o.modo='para';o.parado=um(PARADO);o.rumo=o.yaw;o.fica=8+20*random()}}else{fx=x/l;fz=z/l;quer=o.ritmo}
    }else if(o.modo==='anda'&&o.via){
      const r=o.via;let k=o.sentido;if(k>0?o.s>r.c-.5:o.s<.5){if(!segue(o)){o.sentido=k=-k}}
      const w=o.via,s=o.s+o.sentido*1.6,x=w.x+w.ux*s-o.p.x,z=w.z+w.uz*s-o.p.z,l=hypot(x,z)||1;fx=x/l;fz=z/l;quer=o.ritmo
    }else parado=o.parado??'para'
    if(quer){
      if((o.lado_t=(o.lado_t??0)-dt)<0){o.lado_t=.14+.1*random();o.lado_=desvia(o,fx,fz)}
      o.lado+=((o.lado_??0)-o.lado)*min(1,6*dt);const s=o.lado*.62,vx=fx+fz*s*.9,vz=fz-fx*s*.9,l=hypot(vx,vz)||1;fx=vx/l;fz=vz/l
      if(autos.size){const g=rodeia(o,fx,fz);if(g){fx=g[0];fz=g[1]}}
    }
    o.vel+=(quer-o.vel)*min(1,(quer>o.vel?4:7)*dt);if(!quer&&o.vel<.08)o.vel=0
    if(o.vel){if(!quer){fx=sin(o.yaw);fz=cos(o.yaw)}o.p.x+=fx*o.vel*dt;o.p.z+=fz*o.vel*dt;if(o.modo==='anda'&&o.via)o.s=(o.p.x-o.via.x)*o.via.ux+(o.p.z-o.via.z)*o.via.uz}
    // Out of a hero's way.
    const dx=o.p.x-q.x,dz=o.p.z-q.z,d=hypot(dx,dz);if(d<1.05&&abs(o.p.y-q.y)<1.4){const f=(1.05-d)*min(1,9*dt)/(d||1);o.p.x+=dx*f;o.p.z+=dz*f}
    if((o.pe_=(o.pe_??random()*.4)-dt)<0&&o.vel){o.pe_=.28+.12*random();const u=chao(o.p.x,o.p.y,o.p.z);if(!u||u.y<-20.4)o.some=true;else o.y=u.y}
    o.p.y+=(o.y-o.p.y)*min(1,12*dt)
    const rumo=quer?atan2(fx,fz):o.fa>0?o.rumo_:o.rumo??o.yaw,e=gira(rumo-o.yaw);o.yaw+=e*min(1,(quer?7:4.2)*dt)
    // The head: to the hero, no farther than a neck goes.
    let tx=0,ty=0;if(o.interesse||o.fa>0){const a=gira(atan2(-dx,-dz)-o.yaw);if(abs(a)<1.75){tx=max(-1.05,min(1.05,a));ty=max(-.35,min(.72,atan2(q.y+.9-o.p.y-1.5,max(.8,d))))}}
    else if(o.modo==='para'&&!o.grupo)tx=.35*sin(t*.31+o.seed*40)
    if(parado==='foto')tx*=.3,ty*=.4;if(parado==='tela'||!parado&&o.passo==='andatela')ty=o.interesse?ty:0
    o.ox+=(tx-o.ox)*min(1,5*dt);o.oy+=(ty-o.oy)*min(1,5*dt);o.wave=parado==='festa'?1:0
    // Which movement, and how far into it.
    const molha=o.guarda&&!(o.fa>0&&parado==='festa');let n=o.vel>2.3?'corre':o.vel>.12?molha?'andachuva':o.passo:molha&&parado!=='foto'?'chuva':parado??'para'
    if(n!==o.mov){if(o.mov){o.antes=linha(o);o.mis=1}o.mov=n;o.fase=n==='festa'||n==='susto'?0:random()*30}
    const M=K.mov[n];o.fase+=dt*M.fps*(o.vel>.12?o.vel/((n==='corre'?4.1:1.02)*o.perna/.92):1);if(o.mis>0)o.mis=max(0,o.mis-dt*4.5)
  }
  const linha=o=>{const M=K.mov[o.mov];return M.de+(M.laco?((o.fase%M.q)+M.q)%M.q:min(M.q-.01,o.fase))}
  let cheio=false,vez=0
  function step(dt,briga){
    if(!K||!ctx.pavements)return
    t+=dt;const q=motor.position,alto=q.y+19.2,c=ctx.camera,noChao=alto<(G.alto??115);chuva=ctx.u.mist?.value.w??0
    if(c){olho.copy(c.position);c.getWorldDirection(frente)}
    if(noChao&&K)for(const r of rodas)roda(r,q,!cheio)
    if(noChao&&gente.length<N){const n=cheio?low?3:5:N*3;for(let i=0;i<n&&gente.length<N;i++)entra(q,!cheio);cheio=true}
    if((varre-=dt)<0){varre=.16;vaga.clear();for(const o of gente){const k=casa(o.p.x,o.p.z);let l=vaga.get(k);if(!l)vaga.set(k,l=[]);l.push(o)}olhaCarros(q)}
    for(let i=gente.length-1;i>=0;i--){
      const o=gente[i],d2=(o.p.x-q.x)**2+(o.p.z-q.z)**2;if(o.some||d2>(R+14)**2||!noChao&&alto>170){solta(o);gente[i]=gente.at(-1);gente.pop();continue}
      o.folga-=dt;if((o.pensa-=dt)<0){o.pensa=.24+.16*random();pensa(o,q,briga);const m=chuva>.22&&o.seed<.86&&o.mao!=='r'&&!o.crianca;if(!!o.guarda!==m&&random()<.12)o.guarda=m}
      // Far away they move in longer steps, turn about.
      const longe=d2>60*60?3:d2>34*34?2:1;o.deve=(o.deve??0)+dt;if(longe===1||(i+vez)%longe===0){anda(o,min(.12,o.deve),q);o.deve=0}
    }
    vez++
  }
  // A new place all at once: everyone anew, round it.
  function limpa(){gente.length=0;for(const r of rodas)r.ate=0;nosCantos=0;cheio=false}

  // --- The picture -------------------------------------------------------------------------------
  const a=new T.Vector3()
  function draw(camera){
    if(!malhas)return
    for(const m of malhas)for(const l of m)l.n=0;sombras.n=guardas.n=0
    const q=motor.position,e=camera.position,m=camera.matrixWorld.elements,fx=-m[8],fy=-m[9],fz=-m[10],rx=m[0],ry=m[1],rz=m[2],meia=Math.tan(camera.fov*PI/360)*camera.aspect*1.08+.04,hx=q.x-e.x,hz=q.z-e.z,hl=max(.01,hx*hx+hz*hz),muda=chuva>.05||gente.some(o=>o.guarda)
    for(const o of gente){
      const x=o.p.x-e.x,y=o.p.y+.9-e.y,z=o.p.z-e.z,f=x*fx+y*fy+z*fz;if(f<-1)continue
      if(abs(x*rx+y*ry+z*rz)>max(0,f)*meia+1.3)continue
      const d2=x*x+y*y+z*z
      // Nobody stands between the lens and the hero.
      if(d2<64){const s=(x*hx+z*hz)/hl;if(y>-3.2&&s<.88){const k=max(0,s);if(hypot(hx*k-x,hz*k-z)<(s<.35?1.2:.62))continue}}
      const fino=d2<FINO*FINO,l=malhas[o.corpo.k][fino?0:1],b=l.n<l.cap?l:malhas[o.corpo.k][1];if(b.n>=b.cap)continue
      const i=4*b.n++,A=b.at,L_=A.iLugar.array,M_=A.iMov.array;L_[i]=o.p.x;L_[i+1]=o.p.y;L_[i+2]=o.p.z;L_[i+3]=o.yaw;const r=linha(o);M_[i]=r;M_[i+1]=o.tam;M_[i+2]=o.ox;M_[i+3]=-o.oy
      if(fino){A.iMis.array[i]=o.antes;A.iMis.array[i+1]=o.mis}
      const celular=o.mov==='tela'||o.mov==='andatela'||o.mov==='foto'||o.mov==='fone'?TEM.celular:0,ca=A.iCorA.array,cb=A.iCorB.array;for(let k=0;k<4;k++){ca[i+k]=o.a[k];cb[i+k]=o.b[k]}cb[i+3]=o.jeito+celular-(o.guarda&&o.mao==='r'?TEM.bolsa:0)
      if(d2<55*55&&sombras.n<sombras.cap){const j=4*sombras.n++,S=sombras.at.iLugar.array;S[j]=o.p.x;S[j+1]=o.p.y;S[j+2]=o.p.z;S[j+3]=o.tam*(o.crianca?.75:1)}
      if(muda&&o.guarda&&(o.mov==='andachuva'||o.mov==='chuva')&&guardas.n<guardas.cap){
        // In the hand that holds it, over the head.
        const T_=K.ossos.image.data,W=K.ossos.image.width,bb=13,p=4*(floor(r)*W+o.corpo.coluna+2*bb),J=o.corpo.mao,qx=T_[p],qy=T_[p+1],qz=T_[p+2],qw=T_[p+3],ux=2*(qy*J[2]-qz*J[1]),uy=2*(qz*J[0]-qx*J[2]),uz=2*(qx*J[1]-qy*J[0]);let X_=(J[0]+qw*ux+qy*uz-qz*uy+T_[p+4])*o.tam,Y_=(J[1]+qw*uy+qz*ux-qx*uz+T_[p+5])*o.tam,Z_=(J[2]+qw*uz+qx*uy-qy*ux+T_[p+6])*o.tam
        const s=sin(o.yaw),c=cos(o.yaw),j=4*guardas.n++,g=guardas.at,topo=1.50*o.tam*o.perna/.92,dx=-X_*.9,dz=.02-Z_,dy=max(.45,topo+.34-Y_),lx=X_*c+Z_*s,lz=Z_*c-X_*s;g.iLugar.array[j]=o.p.x+lx;g.iLugar.array[j+1]=o.p.y+Y_;g.iLugar.array[j+2]=o.p.z+lz;g.iLugar.array[j+3]=GUARDA[floor(o.seed*97)%GUARDA.length]
        g.iMov.array[j]=dx*c+dz*s;g.iMov.array[j+1]=dy;g.iMov.array[j+2]=dz*c-dx*s;g.iMov.array[j+3]=o.tam*1.06
      }
    }
    for(const l of [...malhas.flat(),sombras,guardas]){l.g.instanceCount=l.n;l.m.visible=l.n>0;if(l.n)for(const k in l.at){const v=l.at[k];v.clearUpdateRanges();v.addUpdateRange(0,4*l.n);v.needsUpdate=true}}
  }
  function dispose(){ctx.scene.remove(grupo);for(const m of malhas?.flat()??[])m.m.material.dispose()}
  void a;void liso;void sinais
  return {step,draw,limpa,dispose,gente,get pronto(){return !!K}}
}
