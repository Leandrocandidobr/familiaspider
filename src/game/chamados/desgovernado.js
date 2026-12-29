// No brakes: a small car, or a bus with people in it, that goes round and
// round the streets and cannot stop, whoever drives it shouting out of the
// roof. The others get out of its way. A hero who keeps close has it by the
// back, with a line of web from each hand, and holds it until it stands still.
import * as T from 'three'
import {expoe} from './lista.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,sin,cos,abs,exp,PI}=Math,um=l=>l[Math.floor(random()*l.length)],up=V(0,1,0)
// `vel`: how fast it goes; `segura`: for how long one hero holds it before it
// stops; `alcance`: from how near.
export const RODAS={
  carro:{icon:'carro',cor:'#ffb31c',vel:11,segura:2.8,alcance:15,chamam:'o carro',venceu:'Carro parado! Ninguém se machucou!',quem:{corpo:'senhor',nome:'Seu Osvaldo',cores:{pele:0xf2ba8e,cabelo:0xdcdad8,cima:0x1f6fc4,seg:0xf4f1e8,baixo:0x3a3f35}},
    grita:['Tô sem freio!','Sai da frente!','Alguém me para!','Socorro!','O freio era pra semana que vem!'],alivio:'Ufa! Nunca mais deixo a revisão pra depois!',povo:[]},
  onibus:{icon:'onibus',cor:'#7fe08a',vel:9.4,segura:4.6,alcance:19,chamam:'o ônibus',venceu:'Ônibus parado! Todo mundo salvo!',quem:{corpo:'rapaz',nome:'Jailson',cores:{pele:0x965833,cabelo:0x17110f,cima:0x9fc7ea,seg:0x2f4a74,baixo:0x22252c}},
    grita:['O ônibus tá sem freio!','Segura aí, pessoal!','Ninguém puxa a cordinha!','Socorro, herói!'],alivio:'Valeu, herói! Ponto final, pessoal!',
    povo:[{corpo:'senhora',cores:{pele:0xc07c4c,cabelo:0xdcdad8,cima:0x7a3f9a,seg:0xf4f1e8,baixo:0x3a3f35}},{corpo:'jovem',cores:{pele:0x64361f,cabelo:0x17110f,cima:0xf2c21f,seg:0x1f6fc4,baixo:0x2f4a74}},{corpo:'menina',cores:{pele:0xf2ba8e,cabelo:0x6d4527,cima:0xe86fa0,seg:0xf4f1e8,baixo:0x7a3f9a,leva:0x2f8f55}},{corpo:'moca',cores:{pele:0xdc9c6c,cabelo:0x2a1c15,cima:0xd8322a,seg:0xf4f1e8,baixo:0x2f4a74}}]}
}
// How much of it is held after `dt` more with `n` heroes near: what was gained
// by thirds is not lost again.
export const agarra=(freio,dt,n,segura)=>n?min(1,freio+dt*(1+.7*(n-1))/segura):max(Math.floor(freio*3+1e-6)/3,freio-dt*.10)

// The others on its way go over to one side and wait there until nobody looks.
function afasta(K,T_,frente){
  const {ctx,L,som,game}=K,C=ctx.cars,fora=new Map(),p=V(),q=new T.Quaternion(),um1=V(1,1,1),e={};let vez=0
  const cheio=(x,z,menos)=>{let d=9;for(let i=0;i<C.count();i++){if(i===menos||C.junk.has(i))continue;C.at(i,p);if(abs(p.x-x)<7&&abs(p.z-z)<7)d=min(d,hypot(p.x-x,p.z-z))}return d}
  function tira(i,ref){
    C.at(i,p);const de=p.clone(),h=C.heading(i),lx=cos(ref.yaw),lz=-sin(ref.yaw),l=(de.x-ref.x)*lx+(de.z-ref.z)*lz,anda=3.1-abs(l),lados=[l>=0?1:-1,l>=0?-1:1]
    const livre=s=>{const a=V(de.x,de.y+1,de.z),b=V(de.x+lx*s*(anda+1.1),de.y+1,de.z+lz*s*(anda+1.1));return game.motor.geo.cast(a,b,.3,false)>=anda+1.05?cheio(de.x+lx*s*anda,de.z+lz*s*anda,i):0},s=livre(lados[0])>2.1?lados[0]:livre(lados[1])>livre(lados[0])?lados[1]:lados[0]
    const o={id:i,de,h,dx:lx*s*anda,dz:lz*s*anda,k:0,s,matrix:new T.Matrix4(),roll:0,desvio:true};fora.set(i,o);C.junk.set(i,o);if(random()<.6)som('bibi',0,i);poe(o)
  }
  function poe(o){const k=o.k*o.k*(3-2*o.k);p.set(o.de.x+o.dx*k,o.de.y,o.de.z+o.dz*k);q.setFromAxisAngle(up,o.h+o.s*.35*sin(PI*k));o.matrix.compose(p,q,um1)}
  function passo(dt,s,anda=true){
    if(!C?.junk)return
    if(anda&&(vez-=dt)<0){vez=.10;const pts=[2,7,12,17,22].map(k=>T_.lugar(s+frente+k,{})),n=C.moving?.()??0
      for(let i=0;i<n&&fora.size<14;i++){if(C.junk.has(i))continue;C.at(i,p);if(abs(p.x-pts[0].x)>32||abs(p.z-pts[0].z)>32||abs(p.y-L.RUA)>2)continue;for(const g of pts)if(hypot(p.x-g.x,p.z-g.z)<2.9){tira(i,g);break}}}
    const eu=game.motor.position,cam=ctx.camera
    for(const [i,o] of fora){
      if(o.k<1){o.k=min(1,o.k+dt*2.1);poe(o);if(o.k===1){const z=C.size(i);o.solido=ctx.standing?.add({x:o.de.x+o.dx,y:o.de.y+z.h/2,z:o.de.z+o.dz,w:z.w,h:z.h,d:z.d??z.l??4.6,yaw:o.h,tag:'prop',grip:false})}}
      // Nobody there to see it go: far off, or well behind the camera.
      else{const x=o.de.x-eu.x,z=o.de.z-eu.z,d=hypot(x,z);let some=d>120;if(!some&&cam&&d>40){cam.getWorldDirection(p);some=p.x*x+p.z*z<-.2*d}if(some){o.solido?.away();if(C.junk.get(i)===o)C.junk.delete(i);fora.delete(i)}}
    }
  }
  void e;return {passo,get vazio(){return !fora.size}}
}

export function desgovernado(K,F,{tipo='carro'}={}){
  const {ctx,game,gente,coisas,balao,garupa,L,som,conta}=K,R=RODAS[tipo],via=F.trilha,obj=coisas.poe(coisas[tipo]()),D=obj.userData,o={tipo,at:V(F.x,L.RUA,F.z),fim:false}
  const seta=coisas.poe(coisas.seta(0xffd23c)),quem=gente.novo({...R.quem,p:V(),mov:'acena',olha:false}),povo=[],fios=new Map(),outros=afasta(K,via,D.L/2)
  const pos=V(),a=V(),b=V(),fr={},tr={},giro=new T.Quaternion(),caixa={id:'chamado',x:0,y:0,z:0,w:D.W,h:D.H,d:D.L,yaw:0,tag:'car',vx:0,vz:0,grip:false}
  if(!ctx.moveis){ctx.moveis=[];const antes=ctx.movers;ctx.movers=(t,p)=>{const l=antes?antes(t,p):[];return ctx.moveis.length?l.concat(ctx.moveis):l}}
  ctx.moveis.push(caixa)
  let fase='corre',t=0,s=via.comeco??0,v=R.vel,freio=0,yaw=0,dito=.6,bip=1,fumo=0,puxa=0,perto=[],sai=0
  const topo=()=>V(quem.p.x,quem.p.y+gente.alto(quem)+.15,quem.p.z)
  // A point of it, in the world: `x` to its left, `y` up, `z` to its nose.
  const ponto=(x,y,z,out=V())=>out.set(x,y,z).applyQuaternion(giro).add(pos)
  function poe(tempo){
    via.lugar(s+D.L*.30,fr);via.lugar(s-D.L*.30,tr);yaw=Math.atan2(fr.x-tr.x,fr.z-tr.z);const louco=fase==='corre'?min(1,v/R.vel):0
    pos.set((fr.x+tr.x)/2,L.RUA,(fr.z+tr.z)/2);giro.setFromEuler(new T.Euler(-.02*freio*louco,yaw+.055*sin(tempo*2.3)*louco,.028*sin(tempo*3.1)*louco,'YXZ'))
    obj.position.copy(pos);obj.position.y+=.02*abs(sin(tempo*17))*louco;obj.quaternion.copy(giro)
    Object.assign(caixa,{x:pos.x,y:pos.y+D.H/2,z:pos.z,yaw,vx:sin(yaw)*v,vz:cos(yaw)*v});o.at.set(pos.x,L.RUA,pos.z)
    if(fase!=='festa'){ponto(...D.dono,quem.p);quem.yaw=yaw+(quem.mov==='acena'?.5*sin(tempo*1.4):0)}
  }
  // How far a hero is from it, all along its length.
  function longe(m){const x=m.position.x-pos.x,z=m.position.z-pos.z,l=x*sin(yaw)+z*cos(yaw),u=max(0,abs(l)-D.L/2),w=max(0,abs(x*cos(yaw)-z*sin(yaw))-D.W/2);return hypot(u,w,max(0,m.position.y-pos.y-D.H))}
  function fio(h){let f=fios.get(h.id);if(!f){f=[coisas.poe(coisas.teia()),coisas.poe(coisas.teia())];fios.set(h.id,f);som('teia')}return f}
  function solta(id){const f=fios.get(id);if(f){for(const m of f)coisas.tira(m);fios.delete(id)}}
  function amarra(h){
    // To its back, or to its nose for whoever is before it.
    const m=h.motor,x=(m.position.x-pos.x)*sin(yaw)+(m.position.z-pos.z)*cos(yaw),z=x>D.L*.2?-D.gancho[2]:D.gancho[2],mao=h.actor().wrists
    fio(h).forEach((f,i)=>{ponto((i?-1:1)*D.gancho[0],D.gancho[1],z,b);if(mao?.[i])a.copy(mao[i]);else{a.copy(m.position);a.y+=1.2}coisas.estica(f,a,b)})
  }
  function passo(dt,tempo){
    t+=dt;const q=game.motor.position,longeDe=hypot(q.x-pos.x,q.z-pos.z)
    outros.passo(dt,s,fase==='corre')
    if(fase==='corre'){
      perto=garupa.herois().filter(h=>longe(h.motor)<R.alcance);const antes=Math.floor(freio*3+1e-6);freio=agarra(freio,dt,perto.length,R.segura)
      for(const h of perto)amarra(h);for(const id of [...fios.keys()])if(!perto.some(h=>h.id===id))solta(id)
      if(perto.length&&!puxa){K.diz('Segura firme! Fique perto!',2.6)}puxa=perto.length?1.2:max(0,puxa-dt)
      if(Math.floor(freio*3+1e-6)>antes){som('sentido');K.anel(ponto(0,0,0,a).clone(),[1.8,1.4,.4])}
      // Slower for whoever is far behind it; slower still the more it is held.
      const quer=R.vel*(longeDe>80?.62:1)*(perto.length?1-.72*freio:1-.42*freio);v+=(quer-v)*min(1,2.2*dt);s+=v*dt
      if(perto.length&&(fumo-=dt)<0){fumo=.07;const x=um([-1,1])*D.W*.42,z=um([-1,1])*D.L*.31;ponto(x,.12,z,a);K.fogo.nuvem(a,.35,1.5+random(),.8+.5*random(),b.set(-sin(yaw)*v*.25,1.1,-cos(yaw)*v*.25),{forte:.62,branca:.9});if(random()<.7)K.fogo.faisca(a,b.set((random()-.5)*3-sin(yaw)*3,2+2*random(),(random()-.5)*3-cos(yaw)*3),.5);if(random()<.10)som('freada',.5+.5*freio)}
      if((bip-=dt)<0&&longeDe<75){bip=1.1+1.6*random();som(random()<.7?'bibi':'buzina',0,7)}
      if((dito-=dt)<0&&longeDe<75){dito=3.4+1.5*random();balao.diz(quem,um(R.grita),topo,{tempo:2.4,icon:R.icon,longe:80})}
      if(freio>=1){fase='para';t=0;som('freada',1);som('crava')}
    }else if(fase==='para'){
      // The last few metres.
      v*=exp(-5.5*dt);s+=v*dt;for(const h of perto)if(longe(h.motor)<R.alcance*1.6)amarra(h);if((fumo-=dt)<0){fumo=.05;ponto(um([-1,1])*D.W*.42,.12,um([-1,1])*D.L*.31,a);K.fogo.nuvem(a,.5,2.2+random(),1.1+.6*random(),b.set((random()-.5)*2,1.3,(random()-.5)*2),{forte:.75,branca:.9})}
      if(t>.75){v=0;for(const id of [...fios.keys()])solta(id);festa(tempo)}
    }else{
      if((sai-=dt)<0&&povo.length<R.povo.length)desce()
      if(t>10)o.pronto=true
    }
    poe(tempo);seta.visible=fase!=='festa';if(seta.visible){seta.position.set(pos.x,pos.y+D.H+(tipo==='onibus'?1.9:1.5)+.16*sin(tempo*6),pos.z);seta.rotation.y=tempo*3;seta.scale.setScalar(min(2.4,max(1,longeDe/20)))}
  }
  // The side with the nearer pavement is where people get off.
  let lado=-1
  function festa(tempo){
    fase='festa';t=0;perto=[];poe(tempo);const livre=k=>{a.set(pos.x,pos.y+1.2,pos.z);ponto(k*(D.W/2+9),1.2,0,b);return game.motor.geo.cast(a,b,.1,false)};lado=livre(1)<livre(-1)-.6?1:-1
    const s=lado*(D.W/2+1.0);ponto(s,0,D.L*.5-1.0,a);const y=L.firme(a.x,a.z)??pos.y;quem.p.set(a.x,y,a.z);quem.yaw=yaw+lado*PI/2;quem.olha=true;gente.faz(quem,'festa');quem.humor=1
    K.brilha(quem.p.clone());som('viva');conta(1);balao.diz(quem,R.alivio,topo,{tempo:4.6,icon:'coracao',longe:70});K.venceu(o,R.venceu);sai=.9
  }
  function desce(){
    const i=povo.length;sai=.75;ponto(lado*(D.W/2+.55),0,D.L*.5-1.0,a);const y=L.firme(a.x,a.z)??pos.y,g=gente.novo({...R.povo[i],p:V(a.x,y,a.z),yaw:yaw+lado*PI/2,mov:'para'});povo.push(g);conta(1)
    ponto(lado*(D.W/2+1.7+.5*(i%2)),0,D.L*.5-2.6-1.7*i,b);gente.vai(g,b.x,b.z,1.7,()=>{g.rumo=yaw+lado*PI/2;gente.faz(g,'festa')})
    if(i===1)balao.diz(g,'Eu quero de novo!',()=>V(g.p.x,g.p.y+gente.alto(g)+.12,g.p.z),{tempo:3,longe:50})
  }
  function larga(){
    o.fim=true;for(const id of [...fios.keys()])solta(id);for(const m of [obj,seta])coisas.tira(m);const i=ctx.moveis.indexOf(caixa);if(i>=0)ctx.moveis.splice(i,1)
    balao.cala(quem);for(const g of [quem,...povo]){balao.cala(g);g.some=true}K.depois(dt=>{outros.passo(dt,s,false);return outros.vazio})
  }
  poe(0)
  return expoe(o,{passo,larga,n:F.n,u:F.u,via,obj,get fase(){return fase},get freio(){return freio},get perto(){return perto.length},
    alvos(){return fase==='festa'?[]:[{x:pos.x,y:pos.y+.6,z:pos.z,icon:R.icon,cor:R.cor}]},
    get faixa(){return fase==='festa'?null:{icon:R.icon,texto:perto.length?'Segura firme!':freio>0?'Chegue perto de novo!':`Pare ${R.chamam}!`,de:3,sim:min(3,Math.floor(freio*3+1e-6))}}
  })
}
