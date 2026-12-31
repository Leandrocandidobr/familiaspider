// Under water they go any way they look: forward with the stick, up with one
// button and down with another. The steps of the game do not move them
// meanwhile (sessao.js, casa.step); the view is from behind (filma), and stays
// under with them. Where there is air down there, in a bubble as large as a
// square, they are on their feet again.
import * as T from 'three'
import {OSSOS} from '../heroi/ossos.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,abs,min,max,hypot,atan2,exp,PI,random,sqrt}=Math,clamp=(x,a,b)=>max(a,min(b,x)),PELVE=OSSOS.indexOf('pelvis'),BOLHA={bolha:true,peso:-2.4,segura:1.7,de:.6}

export function nado({jogo,luta,terra,S,po,som=()=>{},sente=()=>{},leve=false,aspecto=()=>1,fere,secos=()=>[],nivel=null,topo=()=>false}){
  const vista=Object.assign(V(),{d:V(0,0,-1)}),c=V(),v=V(),a=V(),b=V(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),cam={yaw:0,pitch:.1,d:4.6,p:V(),novo:true}
  // `nivel.agua`: where the top of the water is, for the motor; `topo`: what is done up there, if not to come out.
  let on=false,t=0,tonto=0,yaw=0,incl=0,rola=0,torpedo=0,recarga=0,hitAntes=false,folego=0,bolha=0,rapido=0,anel=0
  const hip=()=>{const J=jogo.actor.corpo?.b?.corpo?.J;return J?J[3*PELVE+1]:.9*(jogo.actor.tall??1)}
  const seco=(x,y,z,folga=0)=>secos().find(s=>hypot(x-s.x,y-s.y,z-s.z)<s.r+folga)??null

  function entra({x,y,z,yaw:w=null}={}){
    if(on)return;const m=jogo.motor;on=true;c.set(x??m.position.x,(y??m.position.y)+hip(),z??m.position.z);c.y=min(c.y,-.75);v.copy(m.velocity).multiplyScalar(.4);yaw=w??m.yaw;cam.yaw=jogo.lens.yaw;cam.pitch=clamp(jogo.lens.pitch,-.4,.7);cam.novo=true;incl=0;torpedo=0;bolha=0;tonto=0;m.action.mode='swim';som('mergulha');for(let i=0;i<(leve?5:16);i++)borbulha(1)
  }
  // Out at the top, or into the air of a dome.
  function sai({em=null}={}){
    if(!on)return;on=false;if(nivel)nivel.agua=em?-1e6:0;const m=jogo.motor,h=hip(),R=jogo.actor.root;R.rotation.order='YXZ';R.rotation.set(0,yaw,0);const y=em?max(terra.chao(c.x,c.z)+.1,c.y-h):-.45;jogo.leva({position:[c.x,y,c.z],heading:yaw,view:{yaw:cam.yaw,pitch:clamp(cam.pitch,-.1,.6),zoom:6}});m.velocity.set(v.x*.6,em?min(0,v.y*.4):max(0,v.y*.5),v.z*.6);som(em?'bolha':'emerge');for(let i=0;i<(leve?4:12);i++)borbulha(1.4)
  }
  const borbulha=(k=1)=>po?.solta(a.set(c.x+(random()-.5)*.7*k,c.y+(random()-.2)*.7*k,c.z+(random()-.5)*.7*k),b.set((random()-.5)*.6,1.4+random()*1.2,(random()-.5)*.6),.05+.13*random()**2,1.4+random()*1.4,0xd8f8ff,BOLHA)

  // Out of what is solid, on every side: walls, floors and roofs.
  function encosta(r){
    S.query(c.x-r,c.z-r,c.x+r,c.z+r,l=>{for(const s of l){
      if(c.y-r>s.maxY||c.y+r<s.minY||s.tag==='hero')continue;const dx=c.x-s.x,dz=c.z-s.z,cy=clamp(c.y,s.minY,s.maxY);let nx=0,ny=0,nz=0,d=0
      if(s.r){const l=hypot(dx,dz)||1e-4,k=min(l,s.r);nx=dx-dx/l*k;nz=dz-dz/l*k;ny=c.y-cy;d=hypot(nx,ny,nz);if(d<1e-4){const fora=s.r-l+r,cima=s.maxY-c.y+r;if(cima<fora){c.y+=cima;v.y=max(0,v.y)}else{c.x+=dx/l*fora;c.z+=dz/l*fora}continue}}
      else{const u=dx*s.cos-dz*s.sin,w=dx*s.sin+dz*s.cos,du=u-clamp(u,-s.w/2,s.w/2),dw=w-clamp(w,-s.d/2,s.d/2);nx=du*s.cos+dw*s.sin;nz=-du*s.sin+dw*s.cos;ny=c.y-cy;d=hypot(nx,ny,nz);if(d<1e-4){const pu=s.w/2-abs(u)+r,pw=s.d/2-abs(w)+r,cima=s.maxY-c.y+r;if(cima<=pu&&cima<=pw){c.y+=cima;v.y=max(0,v.y)}else{const su=pu<pw?(u<0?-1:1)*pu:0,sw=pu<pw?0:(w<0?-1:1)*pw;c.x+=su*s.cos+sw*s.sin;c.z+=-su*s.sin+sw*s.cos}continue}}
      if(d>=r)continue;nx/=d;ny/=d;nz/=d;c.x+=nx*(r-d);c.y+=ny*(r-d);c.z+=nz*(r-d);const k=v.x*nx+v.y*ny+v.z*nz;if(k<0){v.x-=nx*k;v.y-=ny*k;v.z-=nz*k}
    }})
  }

  // One step. `i`: what the hands ask (game/controls.js).
  function passo(dt,i){
    t+=dt;const m=jogo.motor
    // Struck by somebody (the motor was thrown: fling): head over heels for a while.
    if(m.action.mode!=='swim'){v.copy(m.velocity).multiplyScalar(.95);v.y=clamp(v.y,-6,6);tonto=.55;torpedo=0;som('dano');for(let k=0;k<(leve?4:12);k++)borbulha(1.3)}
    if(tonto>0){tonto-=dt;i={x:0,y:0}}
    const x=clamp(i.x||0,-1,1),y=clamp(i.y||0,-1,1),turbo=!!i.grip,sy=sin(cam.yaw),cy=cos(cam.yaw),pit=cam.pitch-.12,cp=cos(pit)
    a.set((-sy*cp)*y+cy*x,(-sin(pit))*y+(i.jump?1:0)-(i.dive?1:0),(-cy*cp)*y-sy*x);const quer=min(1,a.length());if(quer>.05)a.normalize()
    // A burst straight ahead, spinning, with both fists before them.
    recarga-=dt;if(i.hit&&!hitAntes&&recarga<=0){torpedo=.42;recarga=.62;anel=0;if(quer<.1)a.set(-sy*cp,-sin(pit),-cy*cp);v.addScaledVector(a,13);som('torpedo');sente(false);for(let k=0;k<(leve?3:9);k++)borbulha(1.2)}hitAntes=!!i.hit
    torpedo=max(0,torpedo-dt);const top=torpedo>0?17:turbo?10.5:5.2;b.copy(a).multiplyScalar(quer*top);v.lerp(b,1-exp(-dt*(torpedo>0?1.2:quer>.05?3.4:1.7)));if(quer<.05)v.y+=.16*sin(t*1.4)*dt
    c.addScaledVector(v,dt);const f=terra.chao(c.x,c.z)+.52;if(c.y<f){c.y=f;if(v.y<0)v.y=0}encosta(.42);rapido=v.length()
    const l=hypot(v.x,v.z);if(l>.5){const d=atan2(sin(atan2(v.x,v.z)-yaw),cos(atan2(v.x,v.z)-yaw));yaw+=clamp(d,-dt*7,dt*7);rola+=(clamp(-d*1.4,-.8,.8)-rola)*(1-exp(-dt*5))}else rola*=exp(-dt*4)
    const querI=rapido>1.1?clamp(atan2(v.y,max(.4,l)),-1.25,1.25):0;incl+=(querI-incl)*(1-exp(-dt*6))
    if(torpedo>0){anel+=dt;for(const o of [...luta.foes]){if(!luta.alive(o)||(o.torp??-9)>t-.6)continue;b.copy(o.p);b.y+=.9*o.size;if(b.distanceTo(c)<1.7+.7*o.size){o.torp=t;fere(o,{dano:3.2,de:{}},b.sub(c).normalize().clone());luta.mundo.pop(V(o.p.x,o.p.y+1.7*o.size,o.p.z),['BLUB!','SPLASH!','TCHIBUM!'][Math.floor(random()*3)]);som('acerto');sente(true);v.multiplyScalar(.45)}}}
    // Breath, that goes up in beads; and more of them the faster they go.
    folego-=dt;if(folego<=0){folego=2.2+random();bolha=.5}if(bolha>0){bolha-=dt;if(random()<dt*(leve?8:20))borbulha(.3)}if((turbo&&quer>.2||torpedo>0)&&random()<dt*(leve?10:34))po?.solta(a.set(c.x-v.x*.06+(random()-.5)*.3,c.y-v.y*.06,c.z-v.z*.06+(random()-.5)*.3),b.copy(v).multiplyScalar(-.10).setY(.6+random()),.06+.15*random()**2,.9+random()*.9,0xe8fcff,BOLHA)
    // What the body is told: that it swims, this fast, with the top of the water where it lies.
    const h=hip();m.position.set(c.x,c.y-h,c.z);m.velocity.copy(v);m.yaw=yaw;const A=m.action;if(A.mode!=='swim')A.mode='swim';A.water=m.position.y+h;A.immersion=9;A.wall=null;A.dive=false;A.age+=dt;A.splashAge=9;m.runSpeed=rapido
    const s=seco(c.x,c.y,c.z);if(s){sai({em:s});return true}if(c.y>-.35&&v.y>-.2){if(topo()){c.y=-.7;v.y=min(v.y,-1.2);return true}if(v.y>0||i.jump){sai();return true}c.y=-.35}
    return true
  }
  function olha(l){if(l?.dx||l?.dy){cam.yaw+=l.dx||0;cam.pitch=clamp(cam.pitch+(l.dy||0),-1.15,1.2)}}
  function filma(k,dt){
    const W=aspecto()<1,D=(W?5.4:4.9)*(1+.10*clamp((rapido-5)/8,0,1)),tall=jogo.actor.tall??1;cam.d+=(D-cam.d)*(cam.novo?1:1-exp(-dt*4));a.copy(c);a.y+=.35*tall;if(cam.novo)cam.p.copy(a);else cam.p.lerp(a,1-exp(-dt*13));cam.novo=false
    b.set(sin(cam.yaw)*cos(cam.pitch),sin(cam.pitch),cos(cam.yaw)*cos(cam.pitch));const alvo=a.copy(cam.p).addScaledVector(b,cam.d),s=jogo.motor.geo.cast(cam.p,alvo,.22,true),r=terra.raio(cam.p,alvo,.35)*cam.d;k.position.copy(cam.p).addScaledVector(b,max(1.1,min(s,r)))
    // It does not come up through the top before they do.
    if(c.y<-1&&k.position.y>-.28)k.position.y=-.28;k.position.y=max(k.position.y,terra.chao(k.position.x,k.position.z)+.35);k.lookAt(cam.p.x-b.x*4,cam.p.y-b.y*4,cam.p.z-b.z*4);const fov=(W?62:52)+8*clamp((rapido-6)/8,0,1);if(abs(k.fov-fov)>.05){k.fov+=(fov-k.fov)*(1-exp(-dt*5));k.updateProjectionMatrix()}k.updateMatrixWorld(true);vista.copy(k.position);vista.d.copy(b).negate()
    // Laid along the way they go, turned about their middle.
    const R=jogo.actor.root,h=hip(),giro=torpedo>0?(1-torpedo/.42)*PI*2:0;R.rotation.order='YXZ';R.rotation.set(-incl+tonto*9,yaw,rola*.6+giro);R.position.copy(c).sub(a.set(0,h,0).applyQuaternion(q.setFromEuler(e.set(-incl+tonto*9,yaw,rola*.6+giro))));R.updateMatrixWorld(true)
  }
  // `vista`: where they are seen from, and (d) which way.
  return {entra,sai,passo,olha,filma,seco,cam,c,v,vista,get on(){return on},get dentro(){return on},get torpedo(){return torpedo>0},get rapido(){return rapido},larga(){if(on){on=false;jogo.actor.root.rotation.set(0,yaw,0)}},leva(x,y,z){c.set(x,y,z);v.set(0,0,0);cam.novo=true}}
}
