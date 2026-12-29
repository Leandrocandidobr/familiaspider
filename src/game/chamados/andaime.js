// A painter's scaffold with one of its ropes gone: it hangs askew high on the
// front of a building, and he hangs from the end of it by his hands. He holds
// on for as long as it takes. Once he is off, down it comes.
import * as T from 'three'
import {expoe} from './lista.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,abs}=Math,LARGO=4.2,BAIXO=1.25
// A bare piece of wall two bays wide and two floors high; and pavement to one
// side of it, where nothing will fall.
export function cabeAndaime(L,F){
  if(F.fundo<3)return null
  const livres=L.vagas(F,{de:5.2,ate:33}),tem=new Set(livres.map(v=>v.k+'/'+v.andar)),boas=[]
  for(const v of livres)for(const s of [1,-1])if(v.andar>=2&&tem.has(`${v.k+s}/${v.andar}`)&&tem.has(`${v.k+s}/${v.andar-1}`)&&tem.has(`${v.k}/${v.andar-1}`))boas.push({v,s})
  boas.sort(()=>random()-.5)
  for(const {v,s} of boas.slice(0,8))for(const l of [5.4,-5.4,6.8,-6.8,8.2,-8.2]){
    const [x,z]=L.frente(F,v.u+s*1.8+l,min(F.fundo-1.2,2.6)),y=L.aberto(x,z);if(y!=null)return {...F,v,s,dele:V(x,y,z)}
  }
  return null
}
export function andaime(K,F){
  const {game,gente,coisas,balao,garupa,L,som,brilha,conta}=K,o={tipo:'andaime',at:V(F.x,L.RUA,F.z),fim:false},{v,s}=F,yaw=atan2(F.n.x,F.n.z)
  const topo=V(v.x-F.u.x*s*.7+F.n.x*.85,v.y+2.1,v.z-F.u.z*s*.7+F.n.z*.85),alto=max(1,F.topo+.42-topo.y)
  const a=coisas.poe(coisas.andaime(alto)),{tabua,corda}=a.userData,arm=[0,LARGO].map(l=>{const m=coisas.poe(coisas.braco(l>0));m.position.set(topo.x+F.u.x*s*l,F.topo+.42,topo.z+F.u.z*s*l);m.rotation.y=yaw;return m})
  a.position.copy(topo);a.rotation.y=atan2(-F.u.z*s,F.u.x*s)
  const seta=coisas.poe(coisas.seta(0xffd23c)),luz=coisas.poe(coisas.farol([.35,1.35,.55],1.3)),roda=coisas.poe(coisas.roda(2.6,[.22,1.,.40],1));luz.position.copy(F.dele);roda.position.set(F.dele.x,F.dele.y+.07,F.dele.z);roda.rotation.y=yaw;luz.visible=roda.visible=false
  const ponta=V(),fim=V(LARGO,-BAIXO-.06,0),g=gente.novo({corpo:'bombeiro',nome:'Seu Zeca',p:topo.clone(),yaw,mov:'pendura',tem:['farda'],cores:{pele:0xc07c4c,cima:0xe2571c,baixo:0x2f4a74,leva:0xf2c21f}})
  const ele=gente.novo({corpo:'bombeiro',nome:'Tião',p:F.dele,yaw,mov:'aponta',tem:['farda'],cores:{pele:0x64361f,cima:0xe2571c,baixo:0x4a6a96,leva:0xf4f1e8}});ele.rumo=atan2(v.x-F.dele.x,v.z-F.dele.z)
  let fase='longe',t=0,dito=.4,range=1,com=null,cai=-1,vy=0,giro=0
  const fala=q=>()=>V(q.p.x,q.p.y+gente.alto(q)+.12,q.p.z)
  function balanca(tempo){tabua.rotation.z=-(.64+.05*sin(tempo*1.15)+.02*sin(tempo*2.9));a.rotation.x=.02*sin(tempo*.8);a.updateMatrixWorld(true);ponta.copy(fim).applyMatrix4(tabua.matrixWorld)}
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longe=K.longe(F.x,F.z)
    if(cai<0)balanca(tempo)
    else if(cai<2){
      // One creak more, and the other rope goes too.
      if((cai+=dt)>.75){corda.visible=false;vy-=22*dt;giro+=dt*1.1;a.position.y+=vy*dt;tabua.rotation.z=-max(.05,.64-giro);const u=game.motor.below(a.position.x+F.u.x*s*2,F.topo,a.position.z+F.u.z*s*2,F.topo-L.RUA+4)?.y??L.RUA
        if(a.position.y<u+BAIXO+.12){a.position.y=u+BAIXO+.08;tabua.rotation.z=-.05;cai=9;const c=V(a.position.x+F.u.x*s*2,u+.1,a.position.z+F.u.z*s*2);som('desaba',.55);som('heavy');game.suit.shatter?.(c,12,6,u);game.suit.ring(c.clone(),4.2,.45,[1.5,1.3,1]);game.suit.ring(c.clone().setY(u+.5),2.6,.4,[1.8,1.4,.7],true)}
      }
    }
    if(fase==='longe'||fase==='sobe'){
      g.p.set(ponta.x,ponta.y-gente.alto(g)*1.085,ponta.z);g.yaw=yaw
      seta.position.set(g.p.x+F.n.x*.3,g.p.y+3.1+.14*sin(tempo*5),g.p.z+F.n.z*.3);seta.rotation.y=tempo*2.4;seta.scale.setScalar(min(2.2,max(1,q.distanceTo(g.p)/20)))
      if((range-=dt)<0&&longe<44){range=2.4+1.8*random();som('ferro')}
      if((dito-=dt)<0&&longe<70){dito=3.6;balao.diz(g,['Socorro! Vou cair!','Não aguento muito!','Me ajuda!'][Math.floor(random()*3)],fala(g),{tempo:2.6,icon:'socorro',longe:80})}
      if(fase==='longe'&&longe<48){fase='sobe';balao.diz(ele,'A corda arrebentou!',fala(ele),{tempo:3.4,longe:60});K.diz('Suba e pegue o Seu Zeca!',3.4)}
      for(const h of garupa.herois()){
        const m=h.motor;if(garupa.de(h)||hypot(m.position.x-g.p.x,m.position.z-g.p.z)>3.8||abs(m.position.y+.9-g.p.y-1)>3.6)continue
        com=h;garupa.pega(h,{pessoa:g});fase='leva';cai=0;seta.visible=false;luz.visible=roda.visible=true;som('oba',0,1);K.anel(m.position.clone(),[.6,1.6,.7]);balao.diz(g,'Ufa! Segura firme!',fala(g),{tempo:2.6,icon:'coracao'});K.diz('Agora desça até o Tião!',3.2);gente.faz(ele,'acena');ele.humor=1;break
      }
    }else if(fase==='leva'){
      const m=com.motor;if(!garupa.de(com)){garupa.pega(com,{pessoa:g});return}
      ele.rumo=atan2(m.position.x-ele.p.x,m.position.z-ele.p.z)
      if(hypot(m.position.x-ele.p.x,m.position.z-ele.p.z)<3.9&&m.position.y<ele.p.y+(m.voo?.on?2.4:4.6)&&(m.action.mode==='ground'||m.action.mode==='land'||m.voo?.on)){
        garupa.solta(com);fase='festa';t=0;luz.visible=false;const w=atan2(m.position.x-ele.p.x,m.position.z-ele.p.z);g.p.set(ele.p.x+sin(w)*.72,ele.p.y,ele.p.z+Math.cos(w)*.72);g.yaw=w+Math.PI;g.olha=ele.olha=false;ele.yaw=w;ele.rumo=null;ele.humor=null;gente.faz(g,'abraca');gente.faz(ele,'abraca')
        brilha(ele.p.clone());conta(1);som('oba');balao.diz(g,'Você salvou minha vida!',fala(g),{tempo:4,icon:'coracao'});K.venceu(o,'O Seu Zeca está salvo!')
      }
    }else{roda.material.uniforms.k.value=max(0,1-t*.6);if(t>3.6&&ele.mov==='abraca'){for(const p of [g,ele]){gente.faz(p,'festa');p.olha=true;p.rumo=atan2(q.x-p.p.x,q.z-p.p.z)}}if(t>9)o.pronto=true}
  }
  function larga(){o.fim=true;if(com&&garupa.de(com)?.pessoa===g)garupa.solta(com);for(const m of [a,...arm,seta,luz,roda])coisas.tira(m);balao.cala(g);balao.cala(ele);g.some=ele.some=true}
  balanca(0);g.p.set(ponta.x,ponta.y-2,ponta.z)
  return expoe(o,{passo,larga,n:F.n,u:F.u,roda:{x:F.dele.x,z:F.dele.z,s:1},quem:g,get fase(){return fase},
    alvos(){return fase==='festa'?[]:fase==='leva'?[{x:ele.p.x,y:ele.p.y,z:ele.p.z,icon:'coracao',cor:'#7fe08a'}]:[{x:g.p.x,y:g.p.y,z:g.p.z,icon:'socorro',cor:'#ffe14a'}]},
    get faixa(){return fase==='festa'?null:fase==='leva'?{icon:'coracao',texto:'Leve até o Tião'}:{icon:'socorro',texto:'Salve o Seu Zeca!'}}
  })
}
