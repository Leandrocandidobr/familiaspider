// The wind of the desert. There is always a little of it: dry bushes roll by,
// and a column of dust goes about its business, with somebody inside of it, or
// so they say in the village. And now and then it gets up in earnest: for half
// a minute there is nothing to be seen but sand; and then the sun is out again.
import * as T from 'three'
import {forma,em,junta,rgb} from './feitio.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,hypot,exp,random,PI,floor,atan2}=Math,passo_=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
export function ventos({cena,tinta,u,po,som,painel,leve}){
  const DIR=V(.94,0,.34).normalize(),LADO=V(-DIR.z,0,DIR.x),a=V(),b=V(),q=new T.Quaternion(),q2=new T.Quaternion(),m4=new T.Matrix4(),s=V(),cor=V(.92,.76,.52)
  let mundo=null,chao=null,forca=0,falta=120,dura=0,uiva=0,t=0
  // --- What rolls by ---------------------------------------------------------------------------
  const N=leve?2:4,moitas=Array.from({length:N},()=>({p:V(),vy:0,g:0,r:.6+random()*.35,on:false,w:random()*6.28,espera:random()*9}));let malha=null
  function feixe(){const l=[];for(let i=0;i<9;i++)l.push([forma(new T.TorusGeometry(.80+.05*(i%3),.030,4,13),i%3?0x9a7a4c:0xb8965e),em(0,0,0,i*1.3,[1,.92+.05*(i%2),1],i*.8,i*.35)]);for(let i=0;i<7;i++)l.push([forma(new T.CylinderGeometry(.012,.028,1.5,4),0x80623c),em(0,0,0,i*.9,1,i*1.1,i*.5)]);return junta(l)}
  // --- What goes round and round -----------------------------------------------------------------
  const mat=new T.ShaderMaterial({name:'Redemoinho',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:u.time,luzSol:u.luzSol,luzCeu:u.luzCeu,cor:{value:V(.90,.67,.40)}},
    vertexShader:'attribute float forca;uniform float time;varying vec2 q;varying float f;void main(){q=uv;f=forca;vec3 p=position;float k=q.y*q.y;p.xz*=.72+.28*q.y+.13*sin(q.y*23.-time*7.);p.x+=(sin(time*1.7+q.y*3.2)*.9+sin(time*.6)*.8)*k;p.z+=(cos(time*1.4+q.y*2.7)*.9)*k;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}',
    fragmentShader:'uniform float time;uniform vec3 cor,luzSol,luzCeu;varying vec2 q;varying float f;void main(){float a=q.x*6.2832,s=smoothstep(.30,.74,.5+.5*sin(a+q.y*21.-time*8.)),r=smoothstep(.52,.88,.5+.5*sin(a*2.+q.y*37.-time*12.+2.)),k=(.24+.62*s+.30*r)*smoothstep(0.,.03,q.y)*(1.-smoothstep(.50,1.,q.y));gl_FragColor=vec4(cor*(luzSol*.62+luzCeu*.42),k*f);}'})
  const M=leve?1:2,cols=Array.from({length:M},()=>({x:0,z:0,y:0,w:random()*6.28,t:0,T:0,espera:6+random()*20}));let coluna=null,forcaA=null
  // --- The grains that fly past, in the storm: strokes, in a box that goes along with the eye --------
  const matG=new T.ShaderMaterial({name:'Areia no vento',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:u.time,olho:u.olho,forca:{value:0},dir:{value:DIR},cor:{value:V(1,.90,.68)}},
    vertexShader:'attribute vec3 semente;uniform float time;uniform vec3 olho,dir;varying float f;varying vec2 q;void main(){const vec3 B=vec3(26.,9.,26.);vec3 d=normalize(dir+vec3(0.,.10*sin(time*1.3+semente.y*20.),0.)),p=semente*B+d*mod(time,520.)*(17.+11.*semente.y);p=mod(p-olho+B*.5,B)-B*.5+olho;vec3 v=olho-p;float l=length(v);vec3 s=normalize(cross(d,v/l));q=position.xy;f=smoothstep(.8,2.6,l)*(1.-smoothstep(7.,13.,l));gl_Position=projectionMatrix*viewMatrix*vec4(p+d*position.x*(.35+.75*semente.z)+s*position.y*(.010+.018*semente.x),1.);}',
    fragmentShader:'uniform float forca;uniform vec3 cor;varying float f;varying vec2 q;void main(){float k=(1.-q.x*q.x)*(1.-q.y*q.y);gl_FragColor=vec4(cor,k*f*forca*.85);}'});let graos=null
  function traz(){
    if(malha)return;{const n=leve?70:220,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('semente',new T.InstancedBufferAttribute(Float32Array.from({length:3*n},random),3));g.instanceCount=n;graos=new T.Mesh(g,matG);graos.name='Areia no vento';graos.frustumCulled=false;graos.visible=false;graos.renderOrder=26;cena.add(graos)}
malha=new T.InstancedMesh(feixe(),tinta.comum({nome:'Moita seca',lado:T.DoubleSide}),N);malha.customDepthMaterial=DE_LONGE;marca(malha)
    const g=new T.CylinderGeometry(2.7,.45,11,leve?14:24,leve?9:18,true).translate(0,5.5,0);forcaA=new T.InstancedBufferAttribute(new Float32Array(M),1);forcaA.setUsage(T.DynamicDrawUsage);g.setAttribute('forca',forcaA);coluna=new T.InstancedMesh(g,mat,M);coluna.renderOrder=23
    for(const o of [malha,coluna]){o.name=o===malha?'Moitas':'Redemoinhos';o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(o)}
  }
  const some=()=>{if(malha)malha.visible=coluna.visible=graos.visible=false}
  // Somewhere upwind of whoever looks, on dry ground.
  function nasce(o,olho){const l=(random()-.5)*70,d=34+random()*26;o.p.set(olho.x-DIR.x*d+LADO.x*l,0,olho.z-DIR.z*d+LADO.z*l);const y=chao(o.p.x,o.p.z);if(y<.5||y>olho.y+30)return false;o.p.y=y;o.vy=2;o.on=true;return true}
  return {
    get forca(){return forca},cor,
    poe(m,chao_){mundo=m.tempestade?m:null;chao=chao_;forca=0;dura=0;falta=100+random()*90;if(m.poCor)cor.set(...rgb(m.poCor)).lerp(a.set(1,.94,.80),.25);for(const o of moitas){o.on=false;o.espera=random()*8}for(const c of cols){c.T=0;c.espera=5+random()*18}if(mundo)traz();else some()},
    limpa(){mundo=null;forca=0;some()},
    // For the tests, and for whoever cannot wait.
    ja(){falta=0;dura=0},get colunas(){return cols},
    // `calmo`: nothing is going on that one has to see well for; `joga(p,v)`: whoever stands there is thrown up.
    passo(dt,{olho,eu=null,alt=0,calmo=true,joga=()=>{}}){
      if(!mundo||!dt)return;t+=dt
      if(dura>0){dura-=dt;if(!calmo)dura=min(dura,6);forca+=(passo_(0,7,dura)*.999-forca)*(1-exp(-dt*.55));if((uiva-=dt)<0){uiva=2.5+random()*.5;som('ventania')}if(dura<=0){falta=190+random()*170;painel.diz('Passou! Ficou areia até no pensamento.',2.8)}}
      else{forca*=exp(-dt*.7);if(forca<.004)forca=0;if(calmo&&alt<500&&(falta-=dt)<0){dura=31;uiva=0;painel.letreiro('Tempestade de areia!','Segura o chapéu!',3)}}
      if(alt>160){some();return}malha.visible=coluna.visible=true
      graos.visible=forca>.03;matG.uniforms.forca.value=forca
      moitas.forEach((o,i)=>{
        if(!o.on){if((o.espera-=dt)<0&&!nasce(o,olho))o.espera=1}else{
          const v=2.6+(i%2)*1.1+9*forca,w=.35*sin(t*.5+o.w),dx=DIR.x+LADO.x*w,dz=DIR.z+LADO.z*w;o.p.x+=dx*v*dt;o.p.z+=dz*v*dt;const y=chao(o.p.x,o.p.z);o.vy-=9.5*dt;o.p.y+=o.vy*dt;if(o.p.y<=y){o.p.y=y;o.vy=random()<.45?1.2+random()*(1.6+3*forca):.4}o.g+=v*dt/o.r;o.dir=atan2(dx,dz)
          if(y<.15||hypot(o.p.x-olho.x,o.p.z-olho.z)>74){o.on=false;o.espera=2+random()*(14-10*forca)}
        }
        const k=o.on?o.r:1e-4;malha.setMatrixAt(i,m4.compose(a.copy(o.p).setY(o.p.y+k*.86),q.setFromAxisAngle(b.set(0,1,0),o.dir??0).multiply(q2.setFromAxisAngle(b.set(1,0,0),o.g)),s.setScalar(k)))
      });malha.instanceMatrix.needsUpdate=true
      cols.forEach((c,i)=>{
        if(c.T<=0){if((c.espera-=dt)<0){const w=random()*6.28,d=26+random()*34;c.x=olho.x+sin(w)*d;c.z=olho.z+cos(w)*d;const y=chao(c.x,c.z);if(y<.6||y>olho.y+25)c.espera=1;else{c.T=c.t=26+random()*24;c.w=random()*6.28}}}
        else{c.t-=dt;c.w+=(random()-.5)*dt*3;const v=2.2;c.x+=(cos(c.w)*v+DIR.x*(1+4*forca))*dt;c.z+=(sin(c.w)*v+DIR.z*(1+4*forca))*dt;const y=chao(c.x,c.z);c.y+=(y-c.y)*(1-exp(-dt*8));if(random()<dt*(leve?3:9)){const w=random()*6.28;po.solta(a.set(c.x+cos(w)*.9,c.y+.2,c.z+sin(w)*.9),b.set(-sin(w)*3,1.6+random()*2,cos(w)*3),.35+random()*.4,.8,mundo.poCor??0xf0cc90,{})}
          if(eu&&hypot(eu.x-c.x,eu.z-c.z)<2&&eu.y-c.y<3&&(c.cala??0)<t){c.cala=t+3;joga(c)}
          if(c.t<=0||y<.3||hypot(c.x-olho.x,c.z-olho.z)>120){c.T=0;c.espera=8+random()*22}}
        const k=c.T>0?min(1,(c.T-c.t)/2,c.t/2.5):0;forcaA.setX(i,max(0,k)*.85);coluna.setMatrixAt(i,m4.compose(a.set(c.x,c.y-.1,c.z),q.identity(),s.set(1,max(.01,k),1)))
      });coluna.instanceMatrix.needsUpdate=true;forcaA.needsUpdate=true
    }}
}
void floor;void PI;void cos
