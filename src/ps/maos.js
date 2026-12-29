// What whoever plays sees of themselves: the weapon and the two hands, drawn
// over all else, by a camera of their own. They sway with the step and the
// look, kick with each shot, and load, part by part.
import * as T from 'three'
import {malha,pele} from './modelos.js'
import {ARMAS} from './armas.js'
const {min,max,abs,sin,cos,PI,exp,hypot}=Math
const ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},ida=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x))
// Where each sort is held: aside, below, ahead of the eye.
const ONDE={longa:[.088,-.150,-.235],curta:[.092,-.150,-.285],pistola:[.082,-.128,-.400],faca:[.135,-.150,-.330],joga:[.150,-.120,-.380],bomba:[.0,-.235,-.420]}
export function maos(A,G,u){
  const cena=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.01,6),raiz=new T.Group(),inclina=new T.Group();cena.add(inclina);inclina.add(raiz)
  const mA=pele(u,{perto:true}),mD=pele(u,{perto:true,maos:true}),mE=pele(u,{perto:true,maos:true}),armas={},dir=malha(A.direita,mD),esq=malha(A.esquerda,mE);raiz.add(dir,esq);mE.uniforms=mD.uniforms
  for(const k in ARMAS){const m=armas[k]=malha(A[k],mA);m.visible=false;raiz.add(m)}
  const P=mA.uniforms.partes.value,luz=mA.uniforms.luz.value,sol=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3()
  const boca=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({name:'Jato',transparent:true,depthWrite:false,depthTest:false,uniforms:{cor:{value:new T.Color()},f:{value:0},s:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 cor;uniform float f,s;varying vec2 q;void main(){float a=atan(q.y,q.x),r=length(q),k=.42+.30*sin(a*5.+s)+.18*sin(a*11.-s*2.);float m=smoothstep(k,k-.16,r/(.35+.65*f));if(m<.02)discard;vec3 c=mix(cor*1.5,vec3(1.),smoothstep(.28,.05,r)*.7);gl_FragColor=vec4(pow(c,vec3(1./2.2)),m*(1.-f*f));}'}));boca.visible=false;boca.renderOrder=5;raiz.add(boca)
  let atual=null,heroi=null,fase=0,sx=0,sy=0,recuo=0,sobe=0,ry=0,desliza=9,golpe=1,forte=false,vez=1,lanca=1,aperta=1,jato=1,queda=0,ay=0,ap=0
  function veste(id,cores,tinta){heroi=id;const c=mD.uniforms.cores.value;c[0].set(cores[0]);c[1].set(cores[1]);c[2].set(cores[2]);mA.uniforms.tinta.value.set(tinta);boca.material.uniforms.cor.value.set(tinta)}
  const poe=(m,x,y,z,rx=0,ry_=0,rz=0,s=1)=>m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry_,rz,'YXZ')),new T.Vector3(s,s,s))
  // `p`: the player (jogo.js); `o`: {dt, yaw, pitch, luz, aspecto, mostra}
  function passo(p,{dt,cor,camera,mostra=true}){
    const id=p.mao,a=ARMAS[id],M=A[id],k=M.estilo;if(id!==atual){if(atual)armas[atual].visible=false;armas[id].visible=true;atual=id;desliza=9;golpe=lanca=1}
    cena.visible=mostra&&p.vivo&&!p.zoom;if(!cena.visible)return
    luz.copy(cor);mD.uniforms.luz.value.copy(cor)
    // The sun, as this small scene has it: turned with the look.
    sol.copy(u.sol.value).applyQuaternion(q.copy(camera.quaternion).invert());mA.uniforms.solV.value.copy(sol);mD.uniforms.solV.value.copy(sol)
    const vel=hypot(p.c.vx,p.c.vz),anda=min(1,vel/4.6)*(p.c.solo?1:0);fase+=dt*vel*1.62;const dy=Math.atan2(sin(p.yaw-ay),cos(p.yaw-ay)),dp=p.pitch-ap;ay=p.yaw;ap=p.pitch;const f=1-exp(-11*dt)
    sx+=(max(-.09,min(.09,dy*1.1/max(.3,dt*60)))-sx)*f;sy+=(max(-.07,min(.07,dp*1.1/max(.3,dt*60)))-sy)*f;recuo*=exp(-(a.auto?17:10)*dt);sobe*=exp(-9*dt);ry*=exp(-10*dt);queda+=((p.c.solo?0:max(-.05,min(.05,-p.c.vy*.010)))-queda)*(1-exp(-9*dt))
    desliza+=dt;golpe=min(1,golpe+dt/(forte?.62:.36));lanca=min(1,lanca+dt/.34);aperta=min(1,aperta+dt/.16);jato=min(1,jato+dt/.07)
    let [x,y,z]=ONDE[k],rx=0,ryy=0,rz=0
    x+=sin(fase)*.0085*anda-sx*.5;y+=-abs(cos(fase))*.0095*anda+.004*sin(G.t*1.6)-sy*.35+queda-.012*p.baixo;z+=.055*recuo;rx+=.10*sobe+sy*.9+.012*sin(G.t*1.3);ryy+=sx*1.1+ry;rz+=sin(fase)*.012*anda-sx*.6
    // taken out
    const s=ss(0,1,p.saca/(a.saca||.4));y-=.26*s;rx-=.75*s;rz+=.25*s
    for(let i=0;i<4;i++)P[i].identity()
    let [ex,ey,ez]=M.esq,erx=0,ery=0,erz=0,comE=!['faca','joga'].includes(k),dx=0,dyy=0,dz=0,drx=0,drz=0
    // loading
    if(p.recarga>0&&a.pente){
      if(a.cartucho){ // one shell after another, from below
        const t=1-p.recarga/a.recarga,w=max(0,min(1,t));rz-=.42;rx+=.16;x-=.03;y+=.035;const vai=ida(.05,.45,.62,.95,w),c=M.pente;ex=c[0];ey=c[1]-.035-.20*(1-vai);ez=c[2]-.03-.05*(1-vai);erx=.3;poe(P[1],0,-.20*(1-ss(.05,.45,w))+.02*ss(.5,.62,w),-.05*(1-ss(.05,.45,w)));if(w>.66)poe(P[1],0,5,0)}
      else{
        const t=1-p.recarga/a.recarga,ab=ida(0,.14,.82,1,t),sai=ss(.16,.32,t)*(1-ss(.42,.60,t)),mao=ida(.04,.16,.64,.72,t),puxa=ida(.70,.76,.80,.86,t),c=M.pente
        rz-=(k==='pistola'?.30:.48)*ab;rx+=(k==='pistola'?.42:.22)*ab;y+=(k==='pistola'?.05:.045)*ab;x-=.045*ab;const bate=ida(.58,.61,.61,.67,t);y+=.012*bate
        const cima=id==='bisnaga'?-1:1;poe(P[1],.03*sai,-.24*sai*cima,-.05*sai*cima,.5*sai*cima,0,.5*sai);ex+=(c[0]+.03*sai-ex)*mao;ey+=(c[1]-.035-.24*sai*cima-ey)*mao;ez+=(c[2]-.24*0-.05*sai*cima-ez)*mao
        if(k!=='pistola'){ex+=(-.02-ex)*puxa;ey+=(.05-ey)*puxa;ez+=(.045-.05*ida(.76,.79,.79,.82,t)-ez)*puxa;poe(P[2],0,0,-.05*ida(.76,.79,.79,.83,t))}else poe(P[2],0,0,-.035*(1-ss(.72,.76,t))*ss(.02,.05,t))
      }
    }else if(a.ferrolho&&desliza<a.ferrolho+.1){ // the pump, or the bolt, after each
      const t=desliza/a.ferrolho
      if(id==='doze'){const g=ida(.30,.52,.62,.84,t);poe(P[2],0,0,-.085*g);ez-=.085*g;rx-=.05*g;rz-=.05*g}
      else{const g=ida(.30,.42,.80,.92,t),l=ida(.42,.55,.62,.78,t);poe(P[2],0,.0,-.075*l,0,0,0);rz-=.16*g;rx+=.05*g;dx=-.045*g;dyy=.06*g;dz=-.02*g-.075*l;drx=.35*g;drz=-.5*g}
    }
    if(k==='pistola'&&!(p.recarga>0)){if(id==='trovao')poe(P[2],0,0,-.045*ida(0,.02,.05,.10,desliza));else{const c=1-.20*sin(PI*aperta);P[1].makeScale(2-c,c,1)}if(p.balas[id]===0&&id==='trovao')poe(P[2],0,0,-.045)}
    poe(P[3],0,0,-.006*ida(0,.02,.04,.10,desliza))
    if(id==='faquinha'){ // pointing up and across; then through, one way or the other, or straight in
      const g=golpe,f=g<1&&forte?1:0,c=g<1&&!forte?1:0,s=ida(0,.20,.34,1,g)*c,v=vez;x+=.012;y+=.012;rx+=.62;ryy+=.42;rz+=.20
      x+=(v>0?-.26:.02)*s+.10*(v>0?ida(0,.10,.10,.22,g):0)*c;y+=(v>0?-.035:.05)*s;z-=.11*s;ryy+=(v>0?.95:-1.15)*s-.55*(v>0?ida(0,.10,.10,.22,g):0)*c;rz+=(v>0?-1.25:.95)*s;rx-=.42*s
      const a1=ida(0,.22,.26,.40,g)*f,b1=ida(.26,.40,.56,1,g)*f;z+=.10*a1-.24*b1;x+=.03*a1-.105*b1;y+=.03*a1+.045*b1;rx+=.25*a1-.60*b1;ryy+=-.10*a1-.30*b1;rz-=.35*b1
    }else if(k==='faca'){const g=golpe,q=forte?1.35:1;ryy+=.55-1.5*ida(0,.22,.3,1,g)*(g<1?1:0)*q;x-=.20*ida(0,.24,.4,1,g);z-=.13*ida(0,.24,.4,1,g)*q;rz+=.35-1.1*ida(0,.2,.45,1,g);rx+=.12-(forte?.5*ida(0,.2,.4,1,g):0)}
    if(k==='joga'){const g=lanca;rx+=.5*ida(0,.25,.3,.5,g)-1.0*ida(.3,.6,.7,1,g);z-=.22*ida(.3,.6,.7,1,g);y+=.08*ida(0,.3,.5,1,g)-(g>.62&&g<1?.5:0)}
    if(k==='bomba'){ex=-.075;ey=-.085;ez=.115;erx=-.4;if(p.faz){const t=G.t*9;ex+=.012*sin(t*1.3);ey+=.05+.012*abs(sin(t));ez+=.012;y+=.02;rx+=.25}dx=.075;dyy=-.03;dz=.05}
    // washing the bomb off: the hands go round and round, nothing in them
    const limpa=p.faz?.q==='limpa';armas[id].visible=!limpa;if(limpa){const t=G.t*8;x=.02;y=-.19;z=-.36;rx=-.55;ryy=rz=0;dx=-.07+.03*cos(t);dz=.05*sin(t);ex=.07+.03*cos(t+2);ez=.10+.05*sin(t+2);ey=.03;comE=true}
    inclina.position.set(x,y,z);inclina.rotation.set(rx,ryy,rz,'YXZ');raiz.rotation.y=PI
    dir.position.set(dx,dyy,dz);dir.rotation.set(drx,0,drz);esq.visible=comE;esq.position.set(ex,ey,ez);esq.rotation.set(erx,ery,erz)
    boca.visible=jato<1&&!a.faca&&!a.joga;if(boca.visible){const b=M.boca;boca.position.set(b[0],b[1],b[2]+.03);boca.scale.setScalar((k==='pistola'?.13:.19)*(a.bagos?1.5:1));boca.rotation.set(0,PI,0);boca.material.uniforms.f.value=jato}
    mA.uniforms.flash.value=mD.uniforms.flash.value=max(0,1-jato)*.5
  }
  function tiro(p){const c=ARMAS[p.mao];recuo=min(1.5,recuo+(c.auto?.62:1));sobe=min(1.6,sobe+(c.auto?.32:1));ry+=(Math.random()-.5)*(c.auto?.022:.03);desliza=0;aperta=0;jato=0;boca.material.uniforms.s.value=Math.random()*20}
  return {cena,cam,veste,passo,tiro,golpe(f=false){golpe=0;forte=f;vez=-vez},joga(){lanca=0},get heroi(){return heroi},
    // Drawn after the world, upon it.
    desenha(r,asp){if(!cena.visible)return;cam.aspect=asp;cam.fov=asp>1?52:64;cam.updateProjectionMatrix();r.clearDepth();r.render(cena,cam)},solta(){mA.dispose();mD.dispose();mE.dispose()}}
}
