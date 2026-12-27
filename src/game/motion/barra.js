// Something to hang from: the arm of a traffic light or a lamp over the
// street, a flagpole out from a front. In the air, near enough to one, both
// hands take it; the body swings under it as a gymnast's does, right round if
// it came fast; and forward held, it is let go on the way up. Left alone it
// hangs, and after a while hangs by a line, head down.
import {Vector3} from 'three'
const {sin,cos,abs,max,min,hypot,atan2,PI,exp}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const G=27,LADO=2.8

export function barra(geo,feet,p,v,quanto=()=>1){
  const perto=[],at=new Vector3(),e=new Vector3(),n=new Vector3(),d=new Vector3(),mao=new Vector3()
  const s={on:false,at,eixo:e,n,ang:0,w:0,R:2,idade:0,parado:0,ponta:false,espera:0,r0:2,s:null}
  // The nearest bar the hands could close on, if any.
  function acha(alcance){
    const alto=quanto();let melhor=null,menos=alcance
    for(const o of geo.query(p.x-LADO,p.z-LADO,p.x+LADO,p.z+LADO,perto,p.y+.5*alto,p.y+2.9*alto)){
      if(o.dynamic||o.r||o.slope||o.stairs||o.h>.42)continue
      const longo=max(o.w,o.d),fino=min(o.w,o.d);if(fino>.42||longo<1.1||longo>13)continue
      const y=(o.minY+o.maxY)/2,ex=o.w>o.d?o.cos:o.sin,ez=o.w>o.d?-o.sin:o.cos
      const u=clamp((p.x-o.x)*ex+(p.z-o.z)*ez,-longo/2+.3,longo/2-.3),x=o.x+ex*u,z=o.z+ez*u
      const h=hypot(p.x-x,p.z-z),alt=y-p.y,far=hypot(h,alt<1.0*alto?1.0*alto-alt:alt>2.15*alto?alt-2.15*alto:0)
      if(far>=menos)continue
      // Room under it for the whole of them.
      const chao=feet.below(x,y-.3,z,2.3*alto);if(chao&&y-chao.y<2.12*alto)continue
      menos=far;melhor={o,x,y,z,ex,ez}
    }
    return melhor
  }
  function pega(heading){
    if(s.on||s.espera>0)return false
    const b=acha(.55+.022*v.length());if(!b)return false
    const alto=quanto();s.s=b.o;at.set(b.x,b.y,b.z);e.set(b.ex,0,b.ez);n.set(b.ez,0,-b.ex)
    const vai=v.x*n.x+v.z*n.z;if(abs(vai)>1.2?vai<0:heading.dot(n)<0)n.negate()
    s.R=1.96*alto;const rx=(p.x-at.x)*n.x+(p.z-at.z)*n.z,ry=p.y-at.y;s.ang=clamp(atan2(rx,-ry),-1.7,1.7);s.r0=clamp(hypot(rx,ry),.6*s.R,1.35*s.R)
    s.w=clamp(((v.x*n.x+v.z*n.z)*cos(s.ang)+v.y*sin(s.ang))/s.R,-8.6,8.6);if(abs(s.w)<.9)s.w=.9
    s.on=true;s.idade=s.parado=0;s.ponta=false;return true
  }
  function larga(espera=.7){s.on=s.ponta=false;s.espera=espera}
  // Where the body is for that angle: the feet, a body's length from the bar.
  function poe(){
    const k=min(1,s.idade/.16),r=s.r0+(s.R-s.r0)*k*k*(3-2*k),x=sin(s.ang)*r
    p.set(at.x+n.x*x,at.y-cos(s.ang)*r,at.z+n.z*x);const t=s.w*s.R;v.set(n.x*cos(s.ang)*t,sin(s.ang)*t,n.z*cos(s.ang)*t)
  }
  // One tick. Says how it ended, if it did: 'solta' (v is theirs), 'cai'.
  function passo(dt,{intent,pula,desce,corda}){
    s.idade+=dt;const quer=intent.dot(n),forte=hypot(intent.x,intent.z)
    if(desce){larga(.8);v.set(0,-2,0);return 'cai'}
    if(corda){larga(.5);return 'corda'}
    if(pula){
      // Up over it, or on with the swing.
      const vai=s.w>1.2&&sin(s.ang)>-.2;if(vai)solta(1.1);else{const f=forte>.3&&abs(quer)>.3?intent:n,l=Math.sign(f.dot(n))||1;p.addScaledVector(n,l*.52);v.set(f.x*9,17.5,f.z*9)}
      larga();return 'solta'
    }
    // Turned about: the other way round.
    if(quer<-.5&&abs(s.w)<2.2&&abs(sin(s.ang))<.5&&s.idade>.25){n.negate();s.ang=-s.ang;s.w=-s.w}
    s.w+=(-G/s.R*sin(s.ang)-(forte>.3?.16:1.5)*s.w)*dt
    if(quer>.3&&cos(s.ang)>-.1)s.w+=(s.w>=0?8.5:3.5)*quer*dt
    s.w=clamp(s.w,-9.5,9.5);s.ang+=s.w*dt
    const volta=s.ang/(2*PI),a=s.ang-2*PI*Math.round(volta)
    if(quer>.3&&s.w>1.6&&a>.86&&a<1.5&&s.idade>.22){solta(1);larga();return 'solta'}
    // Hanging there.
    if(abs(s.w)<.55&&abs(a)<.14&&forte<.2){s.parado+=dt;s.w*=exp(-3*dt)}else{s.parado=0;s.ponta=false}
    if(s.parado>1.4)s.ponta=true
    poe();return null
  }
  // Off it: with the way of the swing, and something over.
  function solta(k){const t=max(9,s.w*s.R)*1.18*k,c=max(.35,cos(s.ang)),y=max(.3,sin(s.ang));v.set(n.x*max(15,t*c*1.35),max(15.5,t*y*1.5+6),n.z*max(15,t*c*1.35))}
  return Object.assign(s,{pega,passo,larga,acha,tick(dt){s.espera-=dt},reset(){s.on=s.ponta=false;s.espera=0}})
}
