// A robot that has run off with a lady's bag: it goes down the street as fast
// as its legs take it, looks back, laughs. Caught up with and knocked down, or
// tied, it lets go of the bag; and the bag goes back to her.
import * as T from 'three'
import {expoe} from './lista.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,cos,abs,PI}=Math
export function cabeRua(L,F){
  if(F.fundo<2.6)return null
  for(const u of [F.u0,F.u0+4,F.u0-4]){const [x,z]=L.frente(F,u,min(F.fundo-1.1,2.6)),y=L.firme(x,z);if(y==null)continue;const [a,b]=L.frente(F,u+3.4,min(F.fundo-1.1,2.6)),k=L.firme(a,b);if(k!=null)return {...F,ela:V(x,y,z),ele:V(a,k,b)}}
  return null
}
// The rule of one that runs off: which way is open, and away from whoever is
// after it; a good way ahead it stops to laugh. For one of them at a time.
export function fuga({game,L,som,balao}){
  const fight=game.fight,geo=game.motor.geo,a=V(),b=V();let rumo=random()*6.28,pensa=0,para=0
  function foge(e,dt){
    const q=fight.ganchos.heroes().map(h=>h.motor.position).sort((x,y)=>x.distanceToSquared(e.p)-y.distanceToSquared(e.p))[0],dx=e.p.x-q.x,dz=e.p.z-q.z,d=hypot(dx,dz)||1
    e.mode='stand';para-=dt
    if((pensa-=dt)<0||hypot(e.v.x,e.v.z)<1.2&&para<0){
      pensa=.42;let nota=-9;for(let i=0;i<14;i++){const w=rumo+(i%2?1:-1)*Math.ceil(i/2)*.45,x=sin(w),z=cos(w);a.set(e.p.x,e.p.y+.8,e.p.z);b.set(e.p.x+x*9,a.y,e.p.z+z*9);const l=geo.cast(a,b,.4,false);if(l<1.6)continue
        const u=game.motor.below(e.p.x+x*min(l-.6,3.5),e.p.y+.7,e.p.z+z*min(l-.6,3.5),1.6);if(!u||L.proibido(e.p.x+x*6,e.p.z+z*6,-10))continue
        const k=l/9*1.1+(x*dx+z*dz)/d*(d<14?1.5:.5)-.16*Math.ceil(i/2)+random()*.25;if(k>nota){nota=k;pensa=.42;foge.w=w}}
      if(nota>-9)rumo=foge.w;else rumo+=2.4
    }
    // A good way ahead it stops to laugh, and lets them come up.
    if(d>24&&para<-2.6){para=1.7;som('risada');balao.diz(e,'He he he!',()=>V(e.p.x,e.p.y+2.1*e.size,e.p.z),{tempo:1.6,longe:70})}
    const v=para>0?0:d<9?6.6:d<18?6.0:5.0;e.v.x+=(sin(rumo)*v-e.v.x)*min(1,7*dt);e.v.z+=(cos(rumo)*v-e.v.z)*min(1,7*dt);if(e.air)e.v.y-=23.5*dt
    a.copy(e.p).addScaledVector(e.v,dt);b.copy(a);b.y+=.8;const w=V(e.p.x,e.p.y+.8,e.p.z);if(geo.cast(w,b,.35,false)>=w.distanceTo(b)-1e-3){e.p.x=a.x;e.p.z=a.z}else{e.v.x*=.2;e.v.z*=.2;pensa=0}
    const u=game.motor.below(e.p.x,e.p.y+.6,e.p.z,2.4);if(u){e.p.y+=(u.y-e.p.y)*min(1,14*dt);e.v.y=0;e.air=false}
    const olha=para>0?atan2(-dx,-dz):atan2(e.v.x,e.v.z);e.yaw+=atan2(sin(olha-e.yaw),cos(olha-e.yaw))*min(1,10*dt)
  }
  return {foge,get para(){return para}}
}
export function ladrao(K,F){
  const {game,gente,coisas,balao,garupa,L,som,brilha,conta}=K,fight=game.fight,corre=fuga(K),o={tipo:'ladrao',at:V(F.x,L.RUA,F.z),fim:false}
  const ela=gente.novo({corpo:'senhora',nome:'Dona Neide',p:F.ela,yaw:atan2(F.n.x,F.n.z),mov:'acena',cores:{pele:0xdc9c6c,cabelo:0xdcdad8,cima:0x2f8f55,seg:0xf4f1e8,baixo:0x7a3f9a}})
  const bolsa=coisas.poe(coisas.bolsa()),seta=coisas.poe(coisas.seta(0xff5a3c)),farol=coisas.poe(coisas.farol([.35,1.35,.55],1.1));farol.visible=false;farol.position.copy(F.ela)
  const onde=F.ele.clone(),fala=()=>V(ela.p.x,ela.p.y+gente.alto(ela)+.12,ela.p.z),a=V()
  let fase='longe',t=0,f=null,dito=.4,ri=3,com=null,cai=0
  function nasce(){f=fight.recruit(onde.clone(),null,false,'sucata');if(f)Object.assign(f,{regra:corre.foge,hp:3.4,ladrao:true,fresh:0,wait:9});return f}
  const vivo=()=>f&&fight.foes.includes(f)&&f.hp>0&&f.mode!=='gone'&&f.mode!=='tied'
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longe=K.longe(ela.p.x,ela.p.z)
    if(fase==='longe'){
      bolsa.position.set(onde.x,onde.y+.9,onde.z);seta.visible=false
      if((dito-=dt)<0&&longe<60){dito=4.2;balao.diz(ela,'Pega ladrão! Minha bolsa!',fala,{tempo:3,icon:'bolsa',longe:70})}
      if(longe<44&&nasce()){fase='corre';som('risada');K.diz('Corre atrás do robô ladrão!',3.4);balao.diz(f,'He he he!',()=>f&&V(f.p.x,f.p.y+2.1,f.p.z),{tempo:1.8,longe:70})}
    }else if(fase==='corre'){
      if(vivo()){
        onde.copy(f.p);const s=sin(f.yaw),c=cos(f.yaw);bolsa.position.set(f.p.x+c*.42+s*.18,f.p.y+.55+.10*sin(tempo*11),f.p.z-s*.42+c*.18);bolsa.rotation.y=f.yaw
        const d=q.distanceTo(f.p);seta.visible=true;seta.position.set(f.p.x,f.p.y+2.3+.14*sin(tempo*6),f.p.z);seta.rotation.y=tempo*3;seta.scale.setScalar(min(2,max(.9,d/20)))
        if((ri-=dt)<0&&d<40){ri=7+3*random();if(corre.para<0&&random()<.5)som('risada')}
        if((dito-=dt)<0&&longe<50){dito=6;balao.diz(ela,'Ele foi por ali!',fala,{tempo:2.4})}
      }else if(f&&f.hp>0&&f.mode!=='tied'&&f.mode!=='gone'){f=null;fase='longe';seta.visible=false}     // Only left behind.
      else{fase='caiu';cai=0;seta.visible=false;som('sinos');K.diz('Pegou! Agora devolva a bolsa!',3.2);farol.visible=true}
    }else if(fase==='caiu'){
      // It flies to the hero's hand.
      cai+=dt;const h=garupa.herois().filter(h=>!garupa.de(h)).sort((x,y)=>x.motor.position.distanceToSquared(bolsa.position)-y.motor.position.distanceToSquared(bolsa.position))[0];if(!h)return
      a.copy(h.motor.position);a.y+=1;bolsa.position.lerp(a,1-Math.exp(-dt*(3+cai*6)));bolsa.rotation.y+=dt*9;if(bolsa.position.distanceTo(a)<.9||cai>1.6){com=h;garupa.pega(h,{coisa:bolsa,tipo:'mao'});fase='leva';som('oba')}
    }else if(fase==='leva'){
      const m=com.motor;ela.rumo=atan2(m.position.x-ela.p.x,m.position.z-ela.p.z);if(!garupa.de(com)){fase='caiu';cai=0;return}
      if(hypot(m.position.x-ela.p.x,m.position.z-ela.p.z)<3.8&&m.position.y<ela.p.y+4.6){
        garupa.solta(com);fase='festa';t=0;farol.visible=false;bolsa.position.set(ela.p.x+cos(ela.yaw)*.36,ela.p.y+.45,ela.p.z-sin(ela.yaw)*.36);bolsa.rotation.set(0,ela.yaw,0);gente.faz(ela,'festa');brilha(ela.p.clone());conta(1);balao.diz(ela,'Minha bolsa! Obrigada, meu anjo!',fala,{tempo:4,icon:'coracao'});K.venceu(o,'Bolsa devolvida!')
      }
    }else if(t>8)o.pronto=true
  }
  function larga(){o.fim=true;if(com&&garupa.de(com)?.coisa===bolsa)garupa.solta(com);for(const m of [bolsa,seta,farol])coisas.tira(m);if(vivo()){f.mode='gone';f.age=1}balao.cala(ela);if(f)balao.cala(f);ela.some=true}
  return expoe(o,{passo,larga,briga:false,n:F.n,u:F.u,roda:{x:F.ela.x,z:F.ela.z,s:1},get fase(){return fase},get ladrao(){return f},
    get at(){return fase==='corre'?V(onde.x,L.RUA,onde.z):V(ela.p.x,L.RUA,ela.p.z)},
    alvos(){return fase==='festa'?[]:fase==='corre'?[{x:onde.x,y:onde.y,z:onde.z,icon:'bolsa',cor:'#ff7ac0'}]:[{x:ela.p.x,y:ela.p.y,z:ela.p.z,icon:fase==='longe'?'bolsa':'coracao',cor:fase==='longe'?'#ff7ac0':'#7fe08a'}]},
    get faixa(){return fase==='festa'?null:fase==='longe'?{icon:'bolsa',texto:'Roubaram uma bolsa!'}:fase==='corre'?{icon:'bolsa',texto:'Pegue o robô ladrão'}:{icon:'coracao',texto:'Devolva pra Dona Neide'}}
  })
}
