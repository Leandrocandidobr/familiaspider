// One match on the screen: loads its map, its people and its weapons, runs
// the rules (jogo.js) and shows, sounds and says all that they tell. Whoever
// opens the menus is index.js; whoever talks to the other phones, rede.js.
import * as T from 'three'
import {mapa,MAPAS} from './mapa.js'
import {gente,elenco} from './gente.js'
import {modelos,pele,malha} from './modelos.js'
import {partida,OLHO} from './jogo.js'
import {bots} from './bots.js'
import {ARMAS} from './armas.js'
import {TIMES,doTime,porId} from './elenco.js'
import {hud,esc} from './hud.js'
import {pinos} from './pinos.js'
import {controles} from './controles.js'
import {maos} from './maos.js'
import {tinta} from './tinta.js'
const {min,max,abs,hypot,sin,cos,PI,atan2,exp,random,sqrt}=Math
const volta=a=>a>PI?a-2*PI:a<-PI?a+2*PI:a,um=L=>L[Math.floor(random()*L.length)]
const RAIO={bisnaga:.095,trovao:.135,doze:.062,metralhinha:.085,aca:.11,emequatro:.105,awpincel:.22,matapombo:.15,tecoteco:.085,pipoqueira:.066,penoventa:.085,feira:.105,olhuda:.105,metranca:.120,faquinha:.13,rolo:.24}
// One after another, without being painted oneself: what is said of it.
const SEQUENCIA=[0,0,['dupla','Pintada dupla!'],['tripla','Pintada tripla!'],['monster','Monster Paint!'],['ultra','Ultra Paint!'],['rampage','Raaaampage!']]
const MOTIVO={pintou:'Pintaram o outro time inteiro',explodiu:'A bomba de tinta estourou',limpou:'A bomba foi limpa a tempo',tempo:'O tempo acabou'}

// `escolha`: {mapa,modo,nivel,time,heroi,nome,quantos,vence}. `ao`: {fim(o que
// fazer), pausa(on)}. Resolves once it can be played.
export async function jogada({r,palco,op,sons,vozes,escolha,low=false,rede=null,progresso=()=>{},ao={}}){
  // Whoever came into a room asks for the match as it is before the rest.
  const [M,J,A]=await Promise.all([mapa(escolha.mapa,{low,progresso:k=>progresso(.08+.5*k)}),gente().then(v=>{progresso(.72);return v}),modelos()])
  const G=partida({map:M,modo:escolha.modo,nivel:escolha.nivel,vence:escolha.vence??6,alvo:escolha.alvo??40,dono:rede?.dono??true}),B=bots(G)
  progresso(.86)
  const cena=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.05,240);cam.rotation.order='YXZ';cena.add(M.grupo)
  const E=elenco(J,{u:M.u,claro:M.claro,low}),P=tinta({A,u:M.u,claro:M.claro,M:G.M,low}),H=maos(A,G,M.u);cena.add(E.grupo,P.grupo)
  const CORES=TIMES.map(t=>t.tinta),geo=q=>{const g=A[q].g;if(!g.attributes.position4)g.setAttribute('position4',g.attributes.position);return g}

  // --- Who plays ----------------------------------------------------------------------------
  const quadro=new Map() // how each player is shown
  G.ouve('entra',({p})=>{
    const o=E.novo(p.heroi,{tinta:TIMES[1-p.time].tinta}),m=pele(M.u);m.uniforms.tinta.value.set(TIMES[p.time].tinta);const w=malha(A[p.mao],m);w.matrixAutoUpdate=false;w.frustumCulled=false;cena.add(w)
    const nome=document.createElement('div');nome.className='ps-nome t'+p.time+(p.bot?'':' gente');nome.textContent=p.nome;nome.hidden=true;nomes.append(nome)
    o.dono=p;o.est={x:0,y:0,z:0,chao:0,yaw:0,pitch:0,vx:0,vz:0,ag:0,solo:true,vivo:false,recarga:0,faz:null,festa:false,arma:w,brilha:0};quadro.set(p.id,{o,w,m,nome,mao:null})
  })
  G.ouve('sai',({p})=>{const q=quadro.get(p.id);if(!q)return;E.some(q.o);q.w.removeFromParent();q.m.dispose();q.nome.remove();quadro.delete(p.id);if(vista===p)vista=eu})
  const nomes=document.createElement('div');nomes.className='ps-nomes';palco.append(nomes)
  let eu=null
  if(!rede||rede.dono){
    // Those of the family each in their place, and bots in what is left.
    const n=escolha.quantos??5;eu=G.entra({id:escolha.id??'eu',nome:escolha.nome,time:escolha.time,heroi:escolha.heroi})
    if(rede)for(const g of rede.gente.values())if(g.id!==eu.id)G.entra({...g,bot:false,meu:false})
    for(const t of [0,1]){const L=doTime(t).filter(g=>!G.jogadores.some(p=>p.heroi===g.id));for(const g of L.slice(0,max(0,n-G.doLado(t).length)))G.entra({id:g.id,nome:g.nome,time:t,heroi:g.id,bot:true})}
    rede?.liga(G)
  }else{progresso(.9,'Entrando na partida…');await rede.pronto();eu=rede.monta(G)}
  let vista=eu

  // --- Through whose eyes --------------------------------------------------------------------
  const olho={x:0,y:OLHO,z:0,yaw:0,pitch:0,rola:0},treme={v:0};let fov=64,foraEm=-9,assiste=null,passada=0
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches
  function troca(p){vista=p;H.veste(p.heroi,J.lista[p.heroi]?.braco??['#d8a27c','#333333','#333333'],TIMES[p.time].tinta);olho.yaw=p.yaw;olho.pitch=p.pitch}
  // Another of one's own to look through; of the others, when there is none.
  function proximo(d=1){const L=G.vivos(eu.time).filter(p=>p!==eu),K=L.length?L:G.jogadores.filter(p=>p.vivo&&p!==eu);if(!K.length){assiste=null;return}const i=K.indexOf(assiste);assiste=K[(i+d+K.length)%K.length];troca(assiste)}
  function olha(dt){
    if(eu.vivo&&vista!==eu){assiste=null;troca(eu)}
    if(!eu.vivo&&G.t-foraEm>2.1&&(!assiste||!assiste.vivo))proximo()
    const p=vista,c=p.c;let y,yaw,pitch,rola=0
    if(p.vivo){
      y=c.y+p.olho-(p.subiu??0)
      if(p===eu){yaw=p.yaw;pitch=p.pitch}else{const k=1-exp(-13*dt);olho.yaw=volta(olho.yaw+volta(p.yaw-olho.yaw)*k);olho.pitch+=(p.pitch-olho.pitch)*k;yaw=olho.yaw;pitch=olho.pitch}
      yaw+=p.recuo[1];pitch+=p.recuo[0]
      const v=hypot(c.vx,c.vz);if(!calmo&&c.solo&&v>.6){passada+=dt*v*1.62;y-=abs(cos(passada))*.012*min(1,v/4)}
      olho.x=c.x;olho.z=c.z;olho.y=y
    }else{ // down on the floor, looking at who did it
      const t=min(1,(G.t-foraEm)*2.2),s=t*t*(3-2*t),q=culpado?.vivo?culpado:null;olho.y+=(c.y+.62-olho.y)*(1-exp(-7*dt));if(q){const a=atan2(-(q.c.x-c.x),-(q.c.z-c.z)),b=atan2(q.c.y+1.3-olho.y,hypot(q.c.x-c.x,q.c.z-c.z)),k=1-exp(-5*dt);p.yaw=volta(p.yaw+volta(a-p.yaw)*k);p.pitch+=(b-p.pitch)*k}yaw=p.yaw;pitch=p.pitch;rola=.16*s
    }
    treme.v*=exp(-7*dt);const q=op.treme&&!calmo?treme.v:0
    cam.position.set(olho.x,olho.y,olho.z);cam.rotation.set(max(-1.52,min(1.52,pitch+q*.5*sin(G.t*61))),yaw+q*.4*sin(G.t*47+1),rola+q*.35*sin(G.t*53+2))
    const asp=innerWidth/innerHeight,base=asp<1?78:asp<1.5?68:62,z=ARMAS[p.mao]?.zoom,alvo=p.zoom&&z?z[p.zoom-1]:base;fov=abs(alvo-fov)<.4?alvo:fov+(alvo-fov)*(1-exp(-22*dt));op.fov=fov
    if(cam.fov!==fov||cam.aspect!==asp){cam.fov=fov;cam.aspect=asp;cam.updateProjectionMatrix()}cam.updateMatrixWorld()
    sons.ouve.x=olho.x;sons.ouve.z=olho.z;sons.ouve.yaw=yaw
  }

  // --- The glass, the fingers ------------------------------------------------------------------
  let pausado=false,acabou=false,culpado=null
  const D=hud({palco,G,quem:()=>eu,sons,op,compra:q=>G.compra(eu,q),pronto(){G.pronto(eu)},usa(q){if(q==='pausa')pausa(true);else if(q.startsWith('arma:'))C.aperta(q)},fala:(tipo,i)=>{vozes.diz(eu,tipo,{i,forca:true});rede?.fala(tipo,i)},frases:()=>vozes.frases(eu.heroi)})
  const C=controles({palco,hud:D,op,pausa:()=>pausa(true),placar:on=>D.abrePlacar(on),loja:()=>D.abreLoja(!D.lojaAberta),fala:()=>D.abreFala(true),volta(){if(D.lojaAberta)D.abreLoja(false);else if(D.falaAberta)D.abreFala(false);else if(D.placarAberto)D.abrePlacar(false);else pausa(true)},ativo:()=>!pausado&&!acabou&&!D.lojaAberta&&!D.falaAberta})
  const PN=pinos({palco,G})
  vozes.quando((p,texto)=>{if(p.time===eu.time||hypot(p.c.x-olho.x,p.c.z-olho.z)<14)D.radio(p,texto)})
  D.quandoLoja(on=>{if(on)C.solta();else{C.prende();conta?.()}C.limpa()})
  function pausa(on){if(acabou||on===pausado)return;pausado=on;C.limpa();if(on)C.solta();ao.pausa?.(on);if(!on)C.prende()}
  const passaVista=e=>{if(!eu.vivo&&assiste&&!pausado&&!acabou&&!e.target.closest('button,.ps-painel'))proximo()};palco.addEventListener('pointerdown',passaVista)

  // --- What happens, shown and heard --------------------------------------------------------------
  const onde=p=>p===vista?null:p.c,dele=p=>quadro.get(p?.id),v3=new T.Vector3(),cor=t=>TIMES[t].tinta
  // Where the paint leaves from: the muzzle, as it is seen.
  function boca(p,ox,oy,oz){
    if(p===vista){const f=p.zoom?0:1;return v3.set(.105*f,-.085*f-.02,-.62).applyQuaternion(cam.quaternion).add(cam.position)}
    const q=dele(p),b=A[p.mao]?.boca;if(q&&b&&q.o.dentro)return v3.set(b[0],b[1],b[2]).applyMatrix4(q.w.matrix);return v3.set(ox,oy-.15,oz)
  }
  G.ouve('tiro',({p,arma:a,ox,oy,oz,riscos})=>{
    sons.tiro(a,onde(p));const q=dele(p),b=boca(p,ox,oy,oz),t=cor(p.time),raio=RAIO[a]??.1;if(p===vista)H.tiro(p);else if(q)q.o.recuo=min(1.3,q.o.recuo+.8)
    const o={x:b.x,y:b.y,z:b.z};riscos.forEach((s,i)=>{
      const longe=hypot(s.x-olho.x,s.z-olho.z);P.bala(o,s,t,()=>{
        if(s.em){const v=dele({id:s.em});if(v&&(v.o.dono!==vista||!v.o.dono.vivo))E.mancha(v.o,s.x,s.y,s.z,raio*1.15);if(longe<26&&i<4)P.espirra(s.x,s.y,s.z,-s.dx,-s.dy,-s.dz,t,low?3:6,2.2,.018)}
        else if(s.parede){P.mancha(s.x,s.y,s.z,s.nx,s.ny,s.nz,raio*(.8+.5*random()),t,G.t);if(longe<20&&i<3)P.espirra(s.x,s.y,s.z,s.nx,s.ny,s.nz,t,low?2:4,1.8,.014);if(i<2)sons.toca('splat',s,{alcance:22})}
      },a==='awpincel'?.045:a==='matapombo'?.032:ARMAS[a]?.bagos?.014:.023)})
  })
  G.ouve('golpe',({p,forte,o,h})=>{
    const q=dele(p),a=p.mao;if(p===vista)H.golpe(forte);else if(q)q.o.golpe=1;sons.toca('golpe',onde(p),{arg:a,alcance:16})
    if(o)setTimeout(()=>{sons.toca('pancada',onde(p),{alcance:18});P.espirra(o.c.x,o.c.y+1.2,o.c.z,-sin(o.yaw),.2,-cos(o.yaw),cor(p.time),low?4:9,2.4,.02);const v=dele(o);if(v&&o!==vista)E.mancha(v.o,o.c.x+(p.c.x-o.c.x)*.2,o.c.y+1.15,o.c.z+(p.c.z-o.c.z)*.2,RAIO[a]*1.3)},70)
    else if(h)setTimeout(()=>{P.mancha(h.x,h.y,h.z,h.nx,h.ny,h.nz,RAIO[a]*(.8+.4*random()),cor(p.time),G.t);sons.toca(a==='faquinha'?'lamina':'splat',onde(p)&&h,{alcance:16})},80)
  })
  G.ouve('seco',({p})=>{if(p===vista)sons.toca('seco')});G.ouve('zoom',({p})=>{if(p===vista)sons.toca('zoom')})
  G.ouve('troca',({p})=>{const q=dele(p);if(q)q.o.saca=0;if(p===vista)sons.toca('saca')})
  // Loading, by ear: out, in, and drawn back.
  G.ouve('recarrega',({p})=>{const a=ARMAS[p.mao],q=p.mao,T_=a.recarga;if(!a.cartucho)for(const [k,s] of [[.16,'tira'],[.60,'poe'],[.77,a.vaga===2?'ferrolho':'']])if(s)setTimeout(()=>{if(p.vivo&&p.recarga>0&&p.mao===q&&!pausado)sons.toca(s,onde(p),{alcance:12})},k*T_*1000);if(!p.bot||p.time===eu.time&&random()<.22)vozes.diz(p,'recarrega',{onde:onde(p)})})
  G.ouve('cartucho',({p})=>sons.toca('poe',onde(p),{alcance:12}));G.ouve('recarregou',({p})=>{if(ARMAS[p.mao].cartucho)sons.toca('bomba12',onde(p),{alcance:14})})
  G.ouve('joga',({p,o})=>{const q=dele(p);if(q)q.o.joga=1;if(p===vista)H.joga();sons.toca('joga',onde(p));if(o.q==='bexiga'&&p.time===eu.time)vozes.diz(p,'joga',{onde:onde(p),forca:p===eu||random()<.6})})
  G.ouve('quica',({o,l})=>sons.toca('quica',o,{alcance:18}))
  G.ouve('estoura',({o})=>{const p=G.acha(o.por);P.estoura(o.x,o.y,o.z,cor(p?.time??0),G.t);sons.toca('estoura',o,{alcance:60,eco:.6});const d=hypot(o.x-olho.x,o.y-olho.y,o.z-olho.z);treme.v=max(treme.v,.10*max(0,1-d/11))})
  G.ouve('farinha',({o})=>{sons.toca('farinha',o,{alcance:60,eco:.6});for(let i=0;i<3;i++)P.espirra(o.x,o.y+.1+.15*i,o.z,0,1,0,'#fffdf4',low?10:22,4.6-i,.05)})
  G.ouve('cegou',({p,t})=>{if(p!==vista)return;D.cega(t);sons.toca('zumbe');if(p===eu&&op.vibra!==false&&C.tipo==='toque')navigator.vibrate?.(60)})
  G.ouve('nuvem',({o})=>sons.toca('chia',o,{alcance:24}))
  G.ouve('acerto',({o,por,parte,dano})=>{if(por===vista&&por&&o.time!==por.time){D.acertou(parte==='cabeca',o.vida<=dano);sons.toca(parte==='cabeca'?'testa':'acerto')}})
  G.ouve('leva',({o,dano,arma,dx=0,dz=0})=>{
    if(o!==vista)return;const c=arma==='tombo'?'#c9b48a':cor(1-o.time);D.mancha(atan2(-dx,-dz)-o.yaw<-PI?atan2(-dx,-dz)-o.yaw+2*PI:atan2(-dx,-dz)-o.yaw,dano,c);sons.toca('dor');treme.v=max(treme.v,min(.05,dano*.0011));if(o===eu)D.abreLoja(false);if(o===eu&&op.vibra!==false&&C.tipo==='toque')navigator.vibrate?.(min(60,14+dano*.5))
  })
  const seguidas=new Map();let pintadas=0,minhas=0
  G.ouve('pintou',d=>{
    const {o,por,arma,cabeca}=d,q=dele(o);D.morte(d);sons.toca('pintou',onde(o),{alcance:30});if(q){E.mancha(q.o,o.c.x+sin(o.yaw)*.1,o.c.y+1.2,o.c.z+cos(o.yaw)*.1,.3);if(!por)q.o.mat.uniforms.tinta.value.set(cor(1-o.time))}
    P.espirra(o.c.x,o.c.y+1.1,o.c.z,-d.dx,.5,-d.dz,cor(por?.time??1-o.time),low?8:18,3.4,.03);P.mancha(o.c.x,G.M.chao(o.c.x,o.c.z,o.c.y+.5,.1).y+.002,o.c.z,0,1,0,.55+.3*random(),cor(por?.time??1-o.time),G.t)
    if(o===eu){culpado=por&&por!==o?por:null;foraEm=G.t;assiste=null;C.levanta();if(op.vibra!==false&&C.tipo==='toque')navigator.vibrate?.([40,40,90])}
    seguidas.set(o.id,0);const n=por&&por.time!==o.time?(seguidas.get(por.id)??0)+1:0,s=SEQUENCIA[min(6,n)];if(n)seguidas.set(por.id,n)
    if(por===eu&&n){
      minhas++;const como=ARMAS[arma]?.faca?'De faquinha! Que humilhação!':cabeca?'Bem na testa!':'',longe=hypot(o.c.x-eu.c.x,o.c.z-eu.c.z)>32
      D.aviso(s?s[1]:'Pintou '+o.nome+'!',s?`${n} seguidas. ${como||'Pintou '+o.nome+'!'}`:como,{tempo:s?2.1:1.5,cor:s?'seq s'+min(6,n):''});vozes.locutor(s?s[0]:ARMAS[arma]?.faca?'humilha':longe?'obra':null,{em:.25})
      if(minhas>2&&minhas===G.doLado(1-eu.time).length)vozes.locutor('todos',{em:1.5});if(s)treme_()
    }else if(n>2&&s){D.radio(null,`${por.nome}: ${s[1]}`,{sinal:false});if(n>3||!por.bot)vozes.locutor(s[0],{em:.3})}
    if(!pintadas++&&por&&n===1)vozes.locutor('primeira',{em:.3})
    if(por&&por!==o){const t=cabeca?'testa':'pinta';if(por===eu?random()<.75:random()<(cabeca?.5:.28))vozes.diz(por,t,{onde:onde(por),em:.35});else if(random()<.4)vozes.diz(o,'pintado',{onde:onde(o),em:.25})}else if(random()<.6)vozes.diz(o,'pintado',{onde:onde(o),em:.25})
    if(G.fase==='joga'&&o.time===eu.time&&eu.vivo&&G.vivos(eu.time).length===1&&G.vivos(1-eu.time).length>1)vozes.locutor('so',{em:1})
  })
  G.ouve('nasce',({p})=>{const q=dele(p);if(q)E.limpo(q.o);if(p===eu){assiste=null;culpado=null;troca(eu);C.limpa()}})
  G.ouve('larga',({p,q})=>{sons.toca('quica',onde(p),{alcance:14});if(q==='bomba'&&G.ataque===eu.time&&G.fase==='joga'){D.radio(null,'A bomba caiu!',{sinal:false});vozes.locutor('caiu',{em:.4})}});G.ouve('pega',({p})=>sons.toca('pega',onde(p),{alcance:10}))
  G.ouve('pegaBomba',({p})=>{if(p===eu){D.aviso('Você está com a bomba!','Siga as setas e plante no A ou no B',{tempo:3,icone:'bomba'});treme_();vozes.locutor('combomba')}else if(p.time===eu.time)D.radio(p,'A bomba está comigo!')})
  G.ouve('comecou',({p,q})=>{if(q==='planta')sons.toca('planta',onde(p),{alcance:20});else{sons.toca('esfrega',onde(p),{alcance:16});if(p.time===eu.time)vozes.diz(p,'limpa',{onde:onde(p)})}})
  let esfrega=0
  G.ouve('plantou',({p,sitio})=>{sons.toca('planta',onde(p??eu),{alcance:40});D.aviso('A bomba foi plantada!',G.ataque===eu.time?`Proteja o ponto ${sitio??''}`:`Corre pro ponto ${sitio??''} e limpa!`,{tempo:3.2,cor:'t'+G.ataque});vozes.locutor('plantada');if(p&&(p.time===eu.time||hypot(p.c.x-olho.x,p.c.z-olho.z)<16))vozes.diz(p,'planta',{onde:onde(p),em:1.3})})
  G.ouve('limpou',({p})=>{sons.toca('ganha');vozes.locutor('limpa')})
  G.ouve('bipe',({resta})=>{P.bipe();sons.toca('bipe',G.bomba,{alcance:46})})
  G.ouve('explodiu',()=>{const b=G.bomba,d=hypot(b.x-olho.x,b.z-olho.z);P.estoura(b.x,b.y+.3,b.z,cor(G.ataque),G.t,{grande:true,n:low?34:80});sons.toca('explode',b,{alcance:160,eco:1});treme.v=max(treme.v,.22*max(.12,1-d/45));if(d<17)for(let i=0;i<4;i++)D.mancha(random()*6.3,60,cor(G.ataque));vozes.locutor('estourou',{em:.8})})
  G.ouve('passo',({p,m,leve})=>{if(leve)return;if(p===vista)sons.toca('passo',null,{arg:m});else sons.toca('passo',p.c,{arg:m,alcance:p.time===eu.time?11:19})})
  G.ouve('pula',({p})=>sons.toca('pula',onde(p),{alcance:12}));G.ouve('caiu',({p,v})=>{if(v>3)sons.toca('cai',onde(p),{alcance:16});if(p===eu&&v>6)treme.v=max(treme.v,.012)})
  G.ouve('viu',({p,o})=>{if(p.time===eu.time&&random()<.35)vozes.diz(p,'viu',{onde:onde(p)})})
  // The rounds. They begin with the shop open; what is to be done is said over
  // it, and again, large, once it is shut.
  let conta=null;const treme_=()=>{if(op.vibra!==false&&C.tipo==='toque')navigator.vibrate?.([70,50,70])}
  G.ouve('rodada',({n,vira})=>{
    P.limpa();D.limpa();minhas=0;pintadas=0;avisou.clear();assiste=null;const at=G.atacante(eu)
    if(G.modo==='mata'){
      const [a,b]=G.placar;conta=()=>{conta=null;D.aviso(n===1?'Mata-mata!':`Rodada ${n}`,n===1?`Quem pintar ${G.alvo} primeiro ganha`:`Está ${a} a ${b}. Quem pintar ${G.alvo} primeiro ganha`,{tempo:3.4})}
      if(eu.vivo)D.abreLoja(true);if(!D.lojaAberta)conta();vozes.locutor(n===1?'prepara':null);return
    }
    const decide=G.placar[0]===G.vence-1&&G.placar[1]===G.vence-1;const minha=G.bomba.quem===eu.id,nome=vira?'Troca de lado!':decide?'Rodada decisiva!':`Rodada ${n}`
    conta=()=>{conta=null;if(at&&minha){D.aviso('Você está com a bomba!','Siga as setas e plante no A ou no B',{tempo:4.5,icone:'bomba'});treme_();vozes.locutor('combomba',{em:.15})}else D.aviso(nome,at?`${G.acha(G.bomba.quem)?.nome??'Alguém'} está com a bomba. Ajude a plantar no A ou no B`:'Defesa: não deixe plantarem no A nem no B',{tempo:4,cor:'t'+eu.time})}
    if(eu.vivo)D.abreLoja(true);if(!D.lojaAberta)conta()
    vozes.locutor(vira?'troca':decide?'ultima':n===1?'prepara':null)
  })
  G.ouve('pronto',({p})=>{if(p===eu&&G.jogadores.some(o=>!o.bot&&!o.pronto))D.radio(null,'Esperando os outros comprarem…',{sinal:false})})
  G.ouve('vale',()=>{sons.toca('vale');vozes.locutor('valendo');const L=G.vivos(eu.time);vozes.diz(random()<.5?eu:um(L)??eu,'comeca',{em:.9,forca:true});if(L.length)setTimeout(()=>{if(G.fase==='joga'&&random()<.5)vozes.diz(um(G.vivos(1-eu.time)),'comeca',{onde:um(G.vivos(1-eu.time))?.c})},2600)})
  let venceu=null
  G.ouve('acabou',({time,motivo,melhor})=>{
    venceu=time;const ganhei=time===eu.time
    // Nobody's round: all painted at once, or two who did not meet.
    if(time==null){D.aviso(motivo==='tempo'?'Acabou o tempo!':'Todo mundo pintado!','Todos voltam juntos',{tempo:3});sons.toca('conta');return}
    if(G.modo==='mata'){D.aviso(TIMES[time].nome+' levaram a rodada!','Pintaram o outro time inteiro. Todos voltam juntos',{tempo:3,cor:'t'+time});sons.toca(ganhei?'ganha':'perde');vozes.locutor('vence'+time,{em:.3});const q=um(G.vivos(time));if(q)vozes.diz(random()<.4&&ganhei?eu:q,'vence',{em:1.7,forca:true});return}
    D.aviso(TIMES[time].nome+' venceram!',MOTIVO[motivo]+(melhor?`. Destaque: ${melhor.nome}`:''),{tempo:5,cor:'t'+time});sons.toca(ganhei?'ganha':'perde');vozes.locutor('vence'+time,{em:.7})
    const L=G.doLado(time).filter(p=>p.vivo),q=um(L.length?L:G.doLado(time)),z=um(G.doLado(1-time));if(q)vozes.diz(random()<.45&&ganhei?eu:q,'vence',{em:2,forca:true});if(z&&random()<.6)setTimeout(()=>vozes.diz(z,'perde',{forca:true}),4300)
    if(G.placar[time]===G.vence-1)vozes.locutor('perto',{em:3.4})
  })
  G.ouve('terminou',({time})=>{
    acabou=true;venceu=time;C.solta();C.limpa();vozes.locutor(time<0?'empate':'ganha'+time,{em:.2});sons.toca(time===eu.time?'ganha':'perde')
    setTimeout(()=>{if(morto)return;D.mostra(false);PN.mostra(false);D.abrePlacar(true,time<0?'Empate!':time===eu.time?`Vitória dos ${TIMES[time].nome}!`:`${TIMES[time].nome} venceram`);ao.fim?.({time,ganhou:time===eu.time,eu})},1800)
  })
  const avisou=new Set()
  let batida=0
  function relogio(){
    // The last seconds before it begins, one by one.
    const falta=G.fase==='compra'?Math.ceil(G.resta):0;if(falta!==batida){batida=falta;if(falta>0)sons.toca('conta')}
    if(G.fase==='joga'&&G.bomba.onde!=='plantada')for(const [s,k] of [[30,'trinta'],[10,'dez']])if(G.resta<s&&G.resta>s-1&&!avisou.has(k)){avisou.add(k);vozes.locutor(k)}
    for(const p of G.jogadores)if(p.faz?.q==='limpa'){if((esfrega-=1/60)<=0){esfrega=.42;sons.toca('esfrega',onde(p),{alcance:14})}break}}

  // --- Whom one means ----------------------------------------------------------------------------------
  const ima={dx:0,dy:0,forca:0};let mira=null,imaP=null,tIma=0
  function procura(dt){
    const p=eu;ima.forca=0;if(!p.vivo||G.fase!=='joga'){mira=null;return}
    if((tIma-=dt)<=0){
      tIma=.07;imaP=null;let nota=1
      const [ox,oy,oz]=G.olhos(p),[dx,dy,dz]=G.frente(p.yaw+p.recuo[1],p.pitch+p.recuo[0]),h=G.M.raio(ox,oy,oz,dx,dy,dz,90),x=G.alvoEm(p,ox,oy,oz,dx,dy,dz,h?h.t:90,.02);mira=x&&!(G.nuvens.length&&G.naNuvem(ox,oy,oz,ox+dx*x.t,oy+dy*x.t,oz+dz*x.t))?x.p:null
      if(C.tipo!=='mouse'&&op.ajuda&&!ARMAS[p.mao].joga)for(const o of G.jogadores){if(!o.vivo||o.time===p.time)continue;const X=o.c.x-ox,Z=o.c.z-oz,d=hypot(X,Z);if(d>42)continue;const a=abs(volta(atan2(-X,-Z)-p.yaw)),b=abs(atan2(o.c.y+1.15-.4*o.baixo-oy,d)-p.pitch),lim=.075+min(.30,.95/max(1.2,d));const q=hypot(a,b)/lim;if(q<nota&&G.ve(p,o)){nota=q;imaP=o;imaP.nota=q}}
    }
    if(imaP?.vivo){const [ox,oy,oz]=G.olhos(p),X=imaP.c.x-ox,Z=imaP.c.z-oz,d=hypot(X,Z);ima.dx=volta(atan2(-X,-Z)-p.yaw-p.recuo[1]);ima.dy=atan2(imaP.c.y+1.18-.4*imaP.baixo-oy,d)-p.pitch-p.recuo[0];ima.forca=max(0,1-.75*(imaP.nota??1))*(G.nivel==='madeirada'?.7:1)}
  }

  // --- A frame --------------------------------------------------------------------------------------------
  const luz=new T.Vector3(1,1,1),clara=new T.Vector3(),exposto=M.u.exposicao.value
  function estado(o){
    const p=o.dono,q=quadro.get(p.id),s=o.est;if(!q||p===vista&&p.vivo){if(q)q.w.visible=false;return null}
    const c=p.c;s.x=c.x;s.y=c.y-(p.subiu??0);s.z=c.z;s.chao=c.solo?c.y:G.M.chao(c.x,c.z,c.y+.4,.1).y;s.yaw=p.yaw;s.pitch=p.pitch;s.vx=c.vx;s.vz=c.vz;s.ag=p.baixo;s.solo=c.solo;s.vivo=p.vivo;s.faz=p.faz?.q??null;s.festa=(G.fase==='fim'||G.fase==='acabou')&&p.vivo&&p.time===venceu
    const a=ARMAS[p.mao];s.recarga=p.recarga>0&&a.recarga?min(.99,max(.01,1-p.recarga/a.recarga)):0;s.brilha=p.protege>0?.35+.25*sin(G.t*9):0
    if(q.mao!==p.mao){q.mao=p.mao;q.w.geometry=geo(p.mao);Object.assign(o.arma,{estilo:A[p.mao].estilo,esq:A[p.mao].esq,pente:A[p.mao].pente})}
    const temArma=p.vivo&&!s.festa;s.arma=temArma?q.w:null;if(!temArma)q.w.visible=false;return s
  }
  const pt=new T.Vector3()
  function etiquetas(){
    const W=innerWidth,H_=innerHeight;for(const {o,nome} of quadro.values()){
      const p=o.dono;let on=p.vivo&&p!==vista&&p.time===eu.time&&!(vista===eu&&eu.zoom>0);if(on){pt.set(p.c.x,p.c.y+(porId[p.heroi]?.olho??1.6)-p.baixo*.56+.36,p.c.z).project(cam);on=pt.z<1&&abs(pt.x)<1&&abs(pt.y)<1;if(on){const d=hypot(p.c.x-olho.x,p.c.z-olho.z),k=max(.72,min(1,9/max(1,d)));nome.style.transform=`translate(${((pt.x*.5+.5)*W).toFixed(1)}px,${((.5-pt.y*.5)*H_).toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(2)})`}}
      if(nome.on!==on){nome.on=on;nome.hidden=!on}
    }
  }
  // The bomb on the back of whoever carries it, for all to see.
  const lata=malha(A.bomba,pele(M.u)),qL=new T.Quaternion(),vL=new T.Vector3(),mL=new T.Matrix4(),UM=new T.Vector3(1,1,1);lata.matrixAutoUpdate=false;lata.visible=false;cena.add(lata)
  function costas(){
    const p=G.modo==='bomba'&&G.bomba.onde==='mao'?G.acha(G.bomba.quem):null,q=p&&p.vivo&&p!==vista&&p.mao!=='bomba'?quadro.get(p.id):null;lata.visible=!!q?.o.dentro;if(!lata.visible)return
    const {R,X,no}=q.o;qL.set(R[12],R[13],R[14],R[15]);vL.set(0,-.02,-.265).applyQuaternion(qL);vL.x+=X[9];vL.y+=X[10];vL.z+=X[11];mL.compose(vL,qL,UM);no.updateMatrix();lata.matrix.multiplyMatrices(no.matrix,mL);lata.matrixWorldNeedsUpdate=true
    lata.material.uniforms.tinta.value.set(cor(p.time));lata.material.uniforms.luz.value.copy(q.o.mat.uniforms.luz.value);lata.material.uniforms.olho.value.copy(cam.position)
  }
  let nuvem=0
  function passo(dt){
    if(morto)return
    M.u.t.value=G.t
    if(!(pausado&&!rede)){
      procura(dt);eu.segura=C.tipo!=='mouse';if(eu.vivo)C.le(eu,dt,ima);else{C.le(vazio,dt,null);if(vazio.e.troca!=null||vazio.e.pula&&!pulou)proximo(vazio.e.troca==='tras'?-1:1);pulou=vazio.e.pula;vazio.e.troca=null}
      // Never longer steps than these: whoever runs does not go through walls.
      const n=min(4,max(1,Math.ceil(dt/.034)));for(let i=0;i<n;i++)G.passo(dt/n,B.pensa);rede?.passo(dt);relogio()
    }
    olha(dt);if(!eu.vivo&&vista!==eu&&!vista.vivo)assiste=null
    E.passo(dt,cam,estado);for(const {o,m} of quadro.values())if(o.dentro){m.uniforms.luz.value.copy(o.mat.uniforms.luz.value);m.uniforms.olho.value.copy(cam.position)}
    costas();P.passo(dt,G,cam,CORES);M.claro(olho.x,olho.z,clara);luz.lerp(clara,1-exp(-8*dt))
    // Eyes get used to the dark of a room, and to the sun again.
    M.u.exposicao.value=exposto*min(2.1,max(1,sqrt(.95/max(.05,.25*luz.x+.62*luz.y+.13*luz.z))));H.passo(vista,{dt,cor:luz,camera:cam,mostra:vista.vivo&&!acabou})
    nuvem=0;for(const n of G.nuvens){const d=hypot(n.x-olho.x,(n.y+1-olho.y)*1.2,n.z-olho.z);nuvem=max(nuvem,max(0,min(1,(n.r*.95-d)/1.1)))}
    D.passo(dt,{p:vista,abre:G.abertura(vista),alvo:vista===eu?mira:null,tipo:C.tipo,nuvem:nuvem*.96,assiste:vista!==eu?vista:null});etiquetas();PN.passo(cam,vista,eu)
  }
  const vazio={e:{x:0,z:0,troca:null},yaw:0,pitch:0,zoom:0};let pulou=false
  function desenha(){r.setRenderTarget(null);r.clear();r.render(cena,cam);H.desenha(r,innerWidth/innerHeight)}
  let morto=false
  function fim(){if(morto)return;morto=true;palco.removeEventListener('pointerdown',passaVista);C.solta();C.fim();D.fim();PN.fim();nomes.remove();P.solta();E.solta();H.solta();for(const q of quadro.values())q.m.dispose();M.solta();vozes.cala()}
  // Everything on the card before it is seen: no hitch at the first shot.
  function aquece(){
    troca(eu);const guardados=[];E.passo(.016,cam,o=>{const p=o.dono;return {...o.est,x:olho.x,y:olho.y-1.6,z:olho.z-3,vivo:true,arma:quadro.get(p.id).w}});cena.traverse(o=>{if(o.isMesh&&!o.visible){guardados.push(o);o.visible=true}});try{r.compile(cena,cam);H.aquece?.(r)}catch{/* Later, then. */}for(const o of guardados)o.visible=false
  }
  aquece();progresso(.97)
  if(!rede||rede.dono){if(rede?.gente.size>1){progresso(.98,'Esperando a família carregar o mapa…');await rede.todosProntos()}G.comeca()}
  // Whoever came in while the others buy, buys as well.
  else if(G.fase==='compra'&&eu.vivo)D.abreLoja(true)
  return {G,M,E,P,H,D,C,cam,cena,olho,armas:A,passo,desenha,pausa,proximo,fim,
    // A room opened with the match under way: from here on it does not stop for a menu.
    conecta(q){rede=q;if(q&&pausado)C.limpa()},get eu(){return eu},get vista(){return vista},get pausado(){return pausado},get acabou(){return acabou},mapa:MAPAS.find(m=>m.id===escolha.mapa),nomeEscapado:esc(eu.nome)}
}
