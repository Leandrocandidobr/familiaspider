// A herd that has run off. Each of them stands where it got to, and nibbles. It comes along with whoever goes up to
// it, by the very way they went; stops now and then to think; and goes into the pen through the gate, like anybody.
import * as T from 'three'
import {bola,em,junta,rgb} from './feitio.js'
import {marca} from './sombra.js'
import {DE_LONGE} from './delonge.js'
import {bicho} from './bichario.js'
import {ESPECIES} from './fauna.js'

const {sin,cos,hypot,atan2,abs,min,max,exp,random,PI}=Math,V=new T.Vector3()
// No two alike.
const TONS={jegue:[0xa8a4a2,0xb07c4c,0xf2e2c6,0x6c625c]}
// One of them, by itself. `anima(dt,v,nod)`: its legs, for v metres a second, and its head.
export function um({tinta,quem,i=0}){
  const E=ESPECIES[quem],mat=tinta.comum({nome:'Tropa',lado:T.DoubleSide,def:{BICHO:1,SOLO:1},extra:{jeito:{value:new T.Vector4(...E.jeito)},passada:{value:new T.Vector4(i*1.7,0,0,(i*.37+.1)%1)}}}),m=new T.Mesh(bicho(quem).geo,mat),g=new T.Group(),q=mat.uniforms.passada.value
  mat.uniforms.tom.value.set(...rgb((TONS[quem]??E.tons)[i%(TONS[quem]??E.tons).length]));m.frustumCulled=false;m.customDepthMaterial=DE_LONGE;marca(m);m.scale.setScalar(1+.07*((i*2)%3));g.rotation.order='YXZ';g.add(m)
  return {g,m,i,anima(dt,v,nod=0){q.x+=dt*v/E.passo*2.2;q.y+=(min(1,v/2.4)-q.y)*min(1,dt*9);q.z+=(nod-q.z)*min(1,dt*6)},solta(){g.removeFromParent();mat.dispose()}}
}
// Where each has its corner, once it is home.
export const canto=(i,n=4)=>{const w=.6+i/n*2*PI;return [sin(w)*3.3,cos(w)*3.3,w+2.2]}

export function tropa({cena,tinta,som,painel,po}){
  let s=null,balao=null
  const coracoes=b=>{for(let i=0;i<5;i++)po?.solta(V.set(b.x+(random()-.5)*1.4,b.y+1.5+random()*.6,b.z+(random()-.5)*1.4).clone(),new T.Vector3((random()-.5)*.8,1.5+random(),(random()-.5)*.8),.22,.95,0xff7aa8,{brasa:true})}
  function comeca(p,v,chao){
    larga();const c=v.pontos?.[p.ate]??{x:v.x,z:v.z};balao??=junta([0,1,2].map(i=>[bola(.055+.04*i,0xffffff,60,8),em(.14*i,.17*i,0)]));v.fugidos=true
    s={p,v,c,chao,trilha:[],t:0,n:0,l:p.itens.map(([x,z],i)=>{const b=um({tinta,quem:p.bicho,i});Object.assign(b,{x:v.x+x,z:v.z+z,ox:v.x+x,oz:v.z+z,yaw:i*2.1,v:0,modo:'solto',t:i,vez:0,incl:0});b.y=chao(b.x,b.z);b.nuvem=new T.Mesh(balao,tinta.comum({nome:'Balao'}));b.nuvem.position.set(.28,1.95,.7);b.nuvem.visible=false;b.g.add(b.nuvem);b.g.position.set(b.x,b.y,b.z);cena.add(b.g);return b})}
  }
  function larga(){if(!s)return;for(const b of s.l){b.nuvem.material.dispose();b.solta()}s.v.fugidos=false;s=null}
  // So far behind whoever leads, on the way they took.
  const atras=(eu,d)=>{let {x,z}=eu;for(let i=s.trilha.length-1;i>=0;i--){const q=s.trilha[i],r=hypot(q.x-x,q.z-z);if(d<=r){const f=r?d/r:0;return [x+(q.x-x)*f,z+(q.z-z)*f]}d-=r;x=q.x;z=q.z}return [x,z]}
  // Tells how many are home.
  function passo(dt,eu,alcance=2){
    if(!s)return 0;const {l,c,p,chao,trilha}=s,R=p.raio??7.6;s.t+=dt;let casa=0
    if(eu){const u=trilha[trilha.length-1];if(!u||hypot(eu.x-u.x,eu.z-u.z)>1){trilha.push({x:eu.x,z:eu.z});if(trilha.length>70)trilha.shift()}}
    const fila=l.filter(b=>b.modo==='vem'||b.modo==='pensa').sort((a,b)=>a.vez-b.vez),la=eu&&hypot(eu.x-c.x,eu.z-c.z)<R
    for(const b of l){
      b.t-=dt;let quer=0,tx=b.x,tz=b.z,nod=0;const de=eu?hypot(eu.x-b.x,eu.z-b.z):1e9
      if(b.modo==='solto'){
        if(b.t<0){b.t=2.5+random()*4;b.anda=random()<.5?[b.ox+(random()-.5)*11,b.oz+(random()-.5)*11]:null}
        if(b.anda&&hypot(b.anda[0]-b.x,b.anda[1]-b.z)>.6){[tx,tz]=b.anda;quer=1.1}else nod=.60+.18*sin(s.t*3+b.i)
        if(de<alcance+1.1&&abs(eu.y-b.y)<3.4){b.modo='vem';b.vez=++s.n;b.t=11+random()*8;som('zurro');som('carinho');coracoes(b);painel.diz(l.filter(o=>o.modo==='solto').length?'Ele vai atrás de você! Vai pro curral ou busca os outros.':'Todos juntos! Agora pro curral.',2.6)}
      }else if(b.modo==='vem'){
        [tx,tz]=eu?atras(eu,2.7+2.4*fila.indexOf(b)):[b.x,b.z];const d=hypot(tx-b.x,tz-b.z);quer=d<.4?0:min(d>14?24:15.5,d*2.3)
        if(de>95){b.modo='solto';b.ox=b.x;b.oz=b.z;b.t=2;b.anda=null;som('zurro');painel.diz('Um ficou pra trás! Volta lá, que ele te espera.',2.8)}
        else if(hypot(b.x-c.x,b.z-c.z)<R+4||la&&hypot(b.x-c.x,b.z-c.z)<R+16){b.modo='entra';b.porta=hypot(b.x-c.x,b.z-c.z)>R-.5}
        else if(b.t<0&&!fila.some(o=>o.modo==='pensa')){b.modo='pensa';b.t=1.5+random()*1.3}
      }else if(b.modo==='pensa'){if(b.t<0){b.modo='vem';b.t=11+random()*9}}
      else if(b.modo==='entra'){
        const [qx,qz]=canto(b.i,l.length),[px,pz]=p.porta??[0,0];if(b.porta){tx=c.x+px;tz=c.z+pz;if(hypot(tx-b.x,tz-b.z)<1.1)b.porta=false}else{tx=c.x+qx;tz=c.z+qz}
        const d=hypot(tx-b.x,tz-b.z);quer=b.porta?5:min(4.4,d*2+.5);if(!b.porta&&d<.35){b.modo='casa';som('pega');coracoes(b)}
      }else{casa++;nod=.55*max(0,sin(s.t*.6+b.i*1.9));b.yaw+=atan2(sin(canto(b.i,l.length)[2]-b.yaw),cos(canto(b.i,l.length)[2]-b.yaw))*(1-exp(-dt*2))}
      b.nuvem.visible=b.modo==='pensa';if(b.nuvem.visible)b.nuvem.scale.setScalar(.9+.18*sin(s.t*5))
      const dx=tx-b.x,dz=tz-b.z,d=hypot(dx,dz);b.v+=(quer-b.v)*(1-exp(-dt*6));if(quer&&d>.01){const k=min(d,b.v*dt)/d;b.x+=dx*k;b.z+=dz*k;const w=atan2(dx,dz);b.yaw+=atan2(sin(w-b.yaw),cos(w-b.yaw))*(1-exp(-dt*7))}
      b.y+=(chao(b.x,b.z)-b.y)*(1-exp(-dt*16));const sx=sin(b.yaw)*.7,sz=cos(b.yaw)*.7;b.incl+=(atan2(chao(b.x-sx,b.z-sz)-chao(b.x+sx,b.z+sz),1.4)-b.incl)*(1-exp(-dt*8));b.g.position.set(b.x,b.y,b.z);b.g.rotation.set(b.incl,b.yaw,0);b.anima(dt,b.v>.15?b.v:0,nod)
    }
    return casa
  }
  return {comeca,passo,larga,get lista(){return s?.l??[]},get curral(){return s?.c}}
}
