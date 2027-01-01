// The family's ship in the city: it comes down where there is room for it
// when somebody calls, is boarded, and flies over the roofs in the city's own
// picture, up through its clouds, to where space begins; from there on, and
// until it is back, the other half of it draws the frame (index.js). Both ways
// it is one flight, without a cut.
//
// Heights are metres over the street, as in game/espaco/ceu.js.
import * as T from 'three'
import {frota as frotaDe,CORES} from './frota.js'
import {hangar} from './hangar.js'
import {luzes,tintas} from './tinta.js'
import {po as poDe} from './po.js'
import {rasgo} from './nave.js'
import {CIDADES,deixaDescer,deixaSubir,deixaMar} from './cidades.js'
import {posto as postoDe} from './posto.js'
import {telasDe} from './telas.js'
import {SOLO,TOPO,MAR,tons} from '../game/espaco/ceu.js'
import {sala} from '../senha.js'
import {nick} from '../nick.js'
import {daqui} from './chamada.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,exp,min,max,abs,hypot,atan2,PI,random}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},Y=V(0,1,0)
const QUIETO={x:0,y:0,quiet:true}

// `quem()`: who goes, {id,asset,look,vestir(jogo)}; `mapa`: which city this is;
// `viaja(id)`: to another one, whose page finds the ship on its way down.
export function naveDaCidade({ctx,game,ui,leve,mapa,quem,viaja,toca,sente,menu=null}){
  const {scene,renderer}=ctx,low=ctx.low,u=luzes(),tinta=tintas(u,{sombra:false}),aqui=CIDADES.find(c=>c.id===mapa)??CIDADES[0],motor=()=>game.motor
  let ato='',t=0,minha=null,frota=null,po=null,P=null,alem=null,vindo=null,abrindo=null,vaga=null,solido=null,rumo=0,de=null,dentro=false,fase='chao',tf=0,tremor=0,abalo=0,calor=0,vista='dentro',olharX=0,olharY=0,solto=0,la=false,quemE=null,indo=false,cala=0,preto=0,escurece=null
  const a=V(),b=V(),susto=V(),olho=V(),q1=new T.Quaternion(),qo=new T.Quaternion(),qCam=new T.Quaternion(),e1=new T.Euler(0,0,0,'YXZ'),solL=V(),acha=[]
  try{vista=localStorage.getItem('familia-nave-vista')==='fora'?'fora':'dentro'}catch{/* From inside. */}

  // What the city writes over its picture is put away while they are in it (painel.css).
  game.fight.page?.classList.add('da-cidade')
  // --- The button, and the dark of getting in and out --------------------------------------
  const botao=document.createElement('button');botao.type='button';botao.className='casa-botao nave-botao';botao.hidden=true;botao.textContent='Entrar na nave';const veu=document.createElement('div');veu.className='nave-veu';document.body.append(veu,botao)
  let quer=false;for(const k of ['pointerdown','touchstart','mousedown'])botao.addEventListener(k,e=>{e.stopPropagation();if(k==='pointerdown'){e.preventDefault();quer=true}},{passive:false})
  botao.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)quer=true})
  addEventListener('keydown',e=>{if((e.code==='Enter'||e.code==='KeyF')&&!botao.hidden&&!e.repeat&&!e.target.matches?.('input,textarea')&&!document.querySelector('[aria-modal="true"],dialog[open]')){quer=true;e.preventDefault();e.stopPropagation()}},{capture:true})
  function escuro_(faz){if(escurece)return;escurece={faz,t:0,indo:true}}

  // --- What it is made of ---------------------------------------------------------------------
  function carrega(){
    return vindo??=(async()=>{quemE=await quem();P=postoDe({renderer,ui,low,leve,toca});frota=await frotaDe(tinta,u);po=poDe(scene,u,{leve});ctx.mark(po.malha.material);return P})().catch(e=>{vindo=null;throw e})
  }
  // The other half of it is got ready while they are still on their way; on a
  // weak phone it is a page of its own (nave.html), with the city put away.
  const abre=()=>leve?null:abrindo??=import('./index.js').then(m=>{alem=m.cosmos({renderer,canvas:ctx.canvas,ui,low,leve,toca,sente,quem:quemE,posto:P,palavra:sala()??'aberta',nome:()=>nick()||'Alguém',casas:daqui(),casa:{...menu,id:mapa,hora,nome:'Voltar pra '+aqui.nome,volta:()=>volta(),mar:de=>volta({mar:true,de}),desce:o=>desce(o),
    // Somebody else goes on, there and here.
    vira:outro}});return alem.prepara()}).catch(e=>{abrindo=null;console.warn('Cosmos',e)})
  // Somebody else goes on, or the same in other clothes.
  async function outro(id){await ctx.viraHeroi?.(id);const q=await quem();if(q.id!==id)return null;quemE=q;if(minha)nova();return q}
  async function vira(id){if(la)return alem.vira(id);const q=await outro(id);if(q)alem?.troca(q);if(dentro)game.actor.root.visible=false}
  function nova(){if(minha)scene.remove(minha.g);minha=hangar.faz(frota,quemE.id,CORES);minha.casco.frustumCulled=false;ctx.beam(minha.fogo.material);scene.add(minha.g);P.nave.casco=hangar.jeito}
  const som=(n,...x)=>P?.snd.toca(n,...x),meio=()=>minha.tam.y*.5+.55,diz=(s,q=2.6)=>dentro?P.painel.diz(s,q):game.fight.tell(s,q)

  // --- Where there is room for it --------------------------------------------------------------
  const piso=(x,y,z,alto=16,fundo=40)=>motor().below(x,y+alto,z,fundo)?.y??null
  function cabe(x,z,y0,w){
    const y=piso(x,y0,z);if(y===null||motor().geo.nivel&&y<motor().geo.nivel.agua+.4)return null
    const s=sin(w),c=cos(w),L=minha.L*.46,W=minha.tam.x*.40;for(const [i,j] of [[0,L],[0,-L],[W,0],[-W,0],[W,L*.7],[-W,L*.7],[W,-L*.7],[-W,-L*.7]]){const h=piso(x+i*c+j*s,y,z-i*s+j*c,2.5,5);if(h===null||abs(h-y)>.5)return null}
    const r=max(L,W);acha.length=0;for(const o of motor().geo.query(x-r,z-r,x+r,z+r,acha,y+.75,y+6))if(o.maxY>y+.8&&o.minY<y+6&&o.tag!=='hero'){const X=(o.minX+o.maxX)/2-x,Z=(o.minZ+o.maxZ)/2-z,i=X*c-Z*s,j=X*s+Z*c;if(abs(i)<W+(o.maxX-o.minX)/2&&abs(j)<L+(o.maxZ-o.minZ)/2)return null}
    // And nothing over it, all the way up.
    if(motor().geo.occluded(a.set(x,y+6,z),b.set(x,y+190,z)))return null
    return {x,y,z,w}
  }
  function procura(x0,y0,z0,w0,ate=60){
    let best=null,least=1e9;for(let r=9;r<=ate;r+=r<20?3.5:6)for(let i=0;i<12;i++){const k=((i+1)>>1)*(i&1?1:-1)*PI/6,w=w0+k,x=x0-sin(w)*r,z=z0-cos(w)*r,p=cabe(x,z,y0,w0+PI/2);if(!p)continue;const c=r+abs(k)*6+abs(p.y-y0)*1.6;if(c<least){least=c;best=p}if(best&&r>least+8)return best}
    return best
  }
  // Up on a roof with no room on it, it waits in the air by its edge.
  function noAr(x0,y0,z0,w0){
    const L=minha.L*.5+.5,W=minha.tam.x*.5+.5,R=max(L,W),alt=minha.tam.y+1.5
    for(let r=W+1.6;r<W+22;r+=2.2)for(let i=0;i<12;i++){
      const w=w0+((i+1)>>1)*(i&1?1:-1)*PI/6,x=x0-sin(w)*r,z=z0-cos(w)*r,s=sin(w+PI/2),c=cos(w+PI/2);acha.length=0;let livre=true
      for(const o of motor().geo.query(x-R,z-R,x+R,z+R,acha,y0-1.6,y0+alt))if(o.maxY>y0-1.4&&o.minY<y0+alt&&o.tag!=='hero'){const X=(o.minX+o.maxX)/2-x,Z=(o.minZ+o.maxZ)/2-z;if(abs(X*c-Z*s)<W+(o.maxX-o.minX)/2&&abs(X*s+Z*c)<L+(o.maxZ-o.minZ)/2){livre=false;break}}
      if(livre&&!motor().geo.occluded(a.set(x,y0+alt,z),b.set(x,y0+190,z)))return {x,y:y0-.35,z,w:w0+((i+1)>>1)*(i&1?1:-1)*PI/6+PI/2,ar:true}
    }
    return null
  }

  // --- Called: it comes ---------------------------------------------------------------------------
  async function chama(){
    if(dentro||la||indo)return;if(ctx.casa?.dentro||game.second)return diz(game.second?'Com 2 jogadores na tela a nave não vem!':'Vá pra rua pra chamar a nave!')
    if(ato==='chao'&&minha?.chave===hangar.chave(quemE?.id)&&vaga&&hypot(motor().position.x-vaga.x,motor().position.z-vaga.z)<60){diz('A nave já tá aqui pertinho!');return}
    indo=true;diz('Chamando a nave...',1.6);try{await carrega()}finally{indo=false}
    const q=await quem();if(q.id!==quemE.id){quemE=q;alem?.troca(q);if(minha)nova()}await frota.traz(hangar.qual.modelo);if(minha?.chave!==hangar.chave(quemE.id))nova();P.nave.casco=hangar.jeito;hangar.poe(1);hangar.anota(true)
    const p=motor().position,yaw=game.lens.yaw,v=procura(p.x,p.y,p.z,yaw)??noAr(p.x,p.y,p.z,yaw);if(!v){diz('Aqui não cabe a nave. Vá pra um lugar mais aberto!',3.4);return}
    solta();vaga=v;ato='vem';t=0;rumo=v.w;som('liga');diz('Olha o céu: a nave tá chegando!',2.6)
  }
  const solta=()=>{solido?.away?.();solido=null}
  function pousou(v){ato='chao';vaga=v;solta();solido=ctx.standing?.add?.({x:v.x,y:v.y+minha.tam.y*.42,z:v.z,w:minha.tam.x*.42,h:minha.tam.y*.72,d:minha.L*.86,yaw:v.w,tag:'building',grip:true})??null}
  const cor=0xcfc8bd,poeira=(p,y,n)=>po?.roda(a.set(p.x,y+.2,p.z),n,10,1.7,.9,cor,.35)

  // --- In, and out ----------------------------------------------------------------------------------
  function entra(){
    if(dentro)return;solta();dentro=true;fase='chao';tf=0;const n=P.nave,m=motor();n.p.set(vaga.x,vaga.y+meio(),vaga.z);n.v.set(0,0,0);n.rapido=0;n.vira=n.sobe=n.turbo=n.freio=n.pulso=n.embalo=0;n.q.setFromEuler(e1.set(0,vaga.w,0));qCam.copy(n.q);olharX=olharY=0
    abre();P.pausa=pausa;m.trilho=voo;game.actor.root.visible=false;P.painel.liga(true);P.painel.modo('nave');P.painel.temPulso(false);P.cab.chama.value=P.cab.nevoa.value=0;P.cab.tamanho(ctx.canvas.width,ctx.canvas.height);som('entra');for(const f of game.fight.foes)if(!f.boss&&f.p.distanceTo(m.position)<40)f.mode='gone'
  }
  function some(){dentro=false;motor().trilho=null;P.painel.liga(false);P.snd.cala();game.actor.root.visible=true}
  function sai(){
    const n=P.nave,w=yaw(),c=[[-1,-.2],[1,-.2],[-1,.2],[1,.2],[0,-.75],[0,.8]];let at=null,lado_=w;for(const [s,f] of c){a.set(s*(minha.tam.x*.27+1.7),0,f*minha.L).applyAxisAngle(Y,w);const x=n.p.x+a.x,z=n.p.z+a.z,y=piso(x,vaga.y,z,2.5,6);if(y!==null&&abs(y-vaga.y)<2.2){at=[x,y+.05,z];lado_=atan2(a.x,a.z);break}}
    at??=[n.p.x,vaga.y+minha.tam.y,n.p.z];some();pousou({...vaga,w});som('sai');// Seen from beyond them, with the ship behind.
    game.leva({position:at,heading:lado_,view:{yaw:lado_+.55,pitch:.10,zoom:6}});game.actor.root.visible=true
  }
  const yaw=()=>{const f=P.nave.frente;return atan2(-f.x,-f.z)}
  function pousa(){
    if(fase!=='voo')return;const n=P.nave,f=n.frente,y=piso(n.p.x,n.p.y,n.p.z,2,400)??SOLO,v=procura(n.p.x+f.x*8,y,n.p.z+f.z*8,yaw(),90)??procura(n.p.x+f.x*30,SOLO,n.p.z+f.z*30,yaw(),90);if(!v){som('alerta');diz('Aqui não cabe. Procure uma praça ou uma rua larga!',2.6);return}
    v.w=yaw();vaga=v;fase='desce';tf=0;som('bip');diz('Pousando... segura firme!',2)
  }
  function decola(){if(fase!=='chao')return;fase='sobe';tf=0;abalo=max(abalo,.5);som('liga');sente?.(true)}

  // --- The flight ------------------------------------------------------------------------------------
  // The motor lends it the body (motor.js, noTrilho): it goes where the ship goes.
  const alto=()=>P.nave.p.y-SOLO
  const voo={on:true,modo:'nave',ar:null,passo(dt,input,p,v){
    const n=P.nave,gas={x:input.x,y:input.y,turbo:input.grip,freio:input.dive},h=alto();if(P.painel.aberto||escurece){gas.x=gas.y=0;gas.turbo=gas.freio=false}tf+=dt
    if((solto-=dt)<0){const k=exp(-dt*3.2);olharX*=k;olharY*=k}
    if(fase==='chao'){n.v.set(0,0,0);n.rapido=0;const k=1-exp(-dt*5);n.vira-=n.vira*k;n.sobe-=n.sobe*k;n.turbo-=n.turbo*k}
    else if(fase==='sobe'){
      const k=min(1,tf/2.1);n.v.set(0,min(17,2+tf*tf*7),0);n.p.addScaledVector(n.v,dt);abalo=max(abalo,.62*(1-k*.5));if(!vaga.ar&&n.p.y-vaga.y<14&&random()<dt*(leve?8:34))poeira(n.p,vaga.y,2)
      e1.setFromQuaternion(n.q);e1.x=.20*k;e1.z=0;n.q.slerp(q1.setFromEuler(e1),1-exp(-dt*2));if(k>=1){fase='voo';n.rapido=30;n.v.copy(n.frente).multiplyScalar(26).setY(n.v.y)}
    }else if(fase==='desce'){
      const al=vaga,y=al.y+meio(),dx=al.x-n.p.x,dz=al.z-n.p.z,l=hypot(dx,dz),H=n.p.y-y,perto=passo(26,3,l),q=1-exp(-dt*2.8);a.set(dx,0,dz).multiplyScalar(min(1,85/(l||1))*1.35);const vy=l>9?clamp((max(30,l*.4)-H)*1.2,-40,24):-max(1.7,min(24,H*.95));n.v.x+=(a.x-n.v.x)*q;n.v.z+=(a.z-n.v.z)*q;n.v.y+=(vy-n.v.y)*(1-exp(-dt*3));n.p.addScaledVector(n.v,dt)
      n.rapido=n.v.length();n.vira*=exp(-dt*4);n.sobe*=exp(-dt*4);n.rola*=exp(-dt*4);n.freio+=(1-n.freio)*(1-exp(-dt*3));n.turbo*=exp(-dt*3);e1.set(-.04-.10*(1-perto)*min(1,l/40),al.w,0);n.q.slerp(q1.setFromEuler(e1),1-exp(-dt*2.2));abalo=max(abalo,.20+.34*passo(11,1.5,H));if(H<10&&random()<dt*(leve?8:34))poeira(n.p,al.y,2)
      if(n.p.y<y+.06){n.p.set(al.x,y,al.z);n.v.set(0,0,0);n.rapido=0;fase='chao';abalo=1.15;som('pousou');sente?.(true);poeira(n.p,al.y,leve?6:16)}
    }else{
      // Among the towers it goes at a walk, and over them faster the higher it is.
      const solo=motor().below(n.p.x,n.p.y+1,n.p.z,160)?.y??max(SOLO,n.p.y-160),livre=h>1500?h*.55:max(0,min(h>220?h-120:n.p.y-solo-16,h));n.passo(dt,gas,{acima:Y,liga:1,alt:livre,minimo:46,teto:900});bate(n,dt,solo)
      // The way up out of the air is the same for all.
      if((h>TOPO-60||leve&&h>MAR[0]+130)&&n.v.y>0){if(sobeTudo())return true;if(h>TOPO+400){n.p.y=SOLO+TOPO+400;if(n.v.y>0)n.v.y=0}}
      const c0=hypot(n.p.x,n.p.z);if(c0>5200){e1.setFromQuaternion(n.q);const w=atan2(n.p.x,n.p.z),d=atan2(sin(w-e1.y),cos(w-e1.y));e1.y+=d*min(1,dt*(c0-5200)/2600);n.q.setFromEuler(e1)}
    }
    atira(dt,input)
    // Shaken by the air it tears through; by the clouds, a little; by what it does.
    const nuvem=passo(MAR[0]-90,MAR[0]+40,h)*(1-passo(MAR[1]-20,MAR[1]+110,h));calor=rasgo(h/1.92e6,.03,n.v.length()*1.5)*passo(1700,2600,h);abalo*=exp(-dt*3.4)
    tremor+=(clamp(calor*1.25+n.turbo*.12+nuvem*.55+.30*passo(260,1100,h)*min(1,n.v.length()/300)+abalo,0,1.6)-tremor)*(1-exp(-dt*9))
    const w=n.v.length();P.snd.passo(dt,{gas:fase==='chao'?0:clamp(.35+.65*n.turbo+(fase==='voo'?0:.5)-.25*n.freio,0,1.2),v:clamp(Math.log10(1+w)/6,0,1),calor,tremor,vento:clamp(w/260,0,1)*passo(3000,900,h),vazio:0,vivo:fase==='chao'?.45:1})
    p.copy(n.p);v.copy(n.v);return true
  }}
  // Held off the walls, and lifted over what it was going to meet.
  function bate(n,dt,solo){
    const m=motor(),f=n.frente,l=max(16,n.rapido*.42);a.copy(n.p);b.copy(f).multiplyScalar(l).add(n.p);const k=m.geo.cast(a,b,2.6,false)
    if(k<l-1e-3){const q=passo(l,6,k);n.v.y+=q*70*dt;n.p.y+=q*34*dt;n.v.addScaledVector(f,-q*n.rapido*2.4*dt);q1.setFromAxisAngle(a.set(1,0,0),q*1.9*dt);n.q.multiply(q1);if(k<6){n.v.reflect(b.copy(f)).multiplyScalar(.45);n.v.y=max(n.v.y,12);n.rapido*=.4;n.p.addScaledVector(n.v,dt*2);if(abalo<.6){som('tranco');sente?.(true)}abalo=max(abalo,1)}}
    const y=max(solo,SOLO)+4.2;if(n.p.y<y){if(n.v.y<-9&&abalo<.5){som('tranco');sente?.(true);abalo=.9}n.p.y+=(y-n.p.y)*(1-exp(-dt*9));if(n.v.y<0)n.v.y*=.3;q1.setFromAxisAngle(a.set(1,0,0),dt*1.4*passo(.1,-.6,n.frente.y));n.q.multiply(q1)}
  }
  function atira(dt,i){
    cala-=dt;if(!i.hit||cala>0||fase!=='voo'||P.painel.aberto)return;const G=hangar.jeito.tiro;cala=G.ritmo*1.3;som('laser');abalo=max(abalo,.08);const n=P.nave,f=n.frente;
    // The bolts strike the city's own villains.
    const m=motor();b.copy(f).multiplyScalar(260).add(n.p);let alvo=null,least=.985;for(const o of game.fight.foes){if(!game.fight.alive(o)||o.boss)continue;a.copy(o.p).sub(n.p);const d=a.length();if(d>260)continue;const k=a.dot(f)/d;if(k>least){least=k;alvo=o}}
    a.set((atira.l=-(atira.l??1))*minha.tam.x*.30,-.35,-minha.L*.42).applyQuaternion(n.q).add(n.p);const fim=alvo?alvo.p.clone().setY(alvo.p.y+1):b.clone().sub(n.p).setLength(max(4,m.geo.cast(n.p,b,.2,false))).add(n.p);raio(a.clone(),fim);if(G.par){a.sub(n.p);b.set(1,0,0).applyQuaternion(n.q);a.addScaledVector(b,-2*a.dot(b)).add(n.p);raio(a.clone(),fim)}if(alvo)game.fight.mundo?.strike(alvo,G.dano>8?'kick':'jab',f.clone())
  }
  const raios=[],matR=new T.MeshBasicMaterial({color:new T.Color(1.4,3.2,3.6),transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}),geoR=new T.BoxGeometry(.16,.16,1)
  function raio(p,q){const o=new T.Mesh(geoR,matR);o.renderOrder=28;o.frustumCulled=false;scene.add(o);raios.push({o,p,q,t:0,d:p.distanceTo(q)})}

  // --- Up and out, and down again -------------------------------------------------------------------
  // In the air's own colours, by the hour.
  function hora(){const k=ctx.u,noite=(k.dusk??k.night).value*(1-k.mist.value.z),tarde=max(0,1-k.mist.value.z-noite),claro=V(1,1,1),escuro=V(.6,.73,.9);tons(k,claro,escuro);return {noite,tarde,claro,escuro}}
  // How it stands, told by the city's own ground, for the other half to go on from.
  function sobeTudo(){
    if(la||indo)return true;const n=P.nave;if(game.t<(voo.desde??0)||!leve&&!alem?.pronto){if(!abrindo)abre();return false}
    const {noite,tarde,claro,escuro}=hora();const o={id:aqui.id,x:n.p.x,z:n.p.z,alt:alto(),noite,tarde,tremor,vista}
    if(leve){indo=true;deixaSubir({...o,q:n.q.toArray(),v:n.v.toArray(),rapido:n.rapido,quem:quemE.id});veu.classList.add('nuvem');veu.style.display='block';veu.style.opacity=1;location.href=new URL('nave.html'+location.search,location.href).href;return true}
    la=true;minha.g.visible=false;ato='fora';alem.vemDaCidade({...o,claro,escuro,qCam:qCam.clone(),ceu:ceuCor.x<0?null:ceuCor.clone()});ceuCor.x=-1;return true
  }
  // `o`: {id,x,z,alt,rapido}: the ship itself is as the city would have it already.
  function desce(o){
    if(o.id!==mapa){deixaDescer(o.id);viaja(o.id);return false}
    volta({voando:o});return true
  }
  // Under the water of this city there is the sea (oceano.js): down, and up again where they went in. And to
  // the desert (`ir`: deserto.js) straight from where they stand, and back to it.
  let deOnde=null
  async function mergulha(ir=''){
    if(dentro||la||indo)return;indo=true;const p=motor().position;deOnde={p:p.toArray(),yaw:game.lens.yaw,heading:motor().yaw}
    try{
      await carrega();const q=await quem();if(q.id!==quemE.id){quemE=q;alem?.troca(q);if(minha)nova()}som(ir?'teleporte':'mergulha')
      if(leve){deixaMar({id:mapa,quem:quemE.id,ir,...deOnde});await new Promise(r=>setTimeout(r,250));location.href=new URL('nave.html'+location.search,location.href).href;await new Promise(()=>{})}
      await abre();if(!alem?.pronto)throw Error('Sem mar')
      if(minha)minha.g.visible=false;la=true;await (ir?alem.aoSolo(ir):alem.aoMar())
    }catch(e){if(la){la=false;alem?.sai()}throw e}finally{indo=false}
  }
  function volta({voando=null,mar=false,de=''}={}){
    la=false;alem.sai()
    if(mar&&deOnde){ctx.aguas?.ja('',{deserto:'areia',ninho:'ceu'}[de]??'');if(minha)minha.g.visible=ato==='chao';game.leva({position:deOnde.p,heading:deOnde.heading,view:{yaw:deOnde.yaw,pitch:.12,zoom:6}});game.actor.root.visible=true;som(de==='deserto'?'teleporte':'emerge');ctx.aguas?.desce();deOnde=null;return}
    if(!voando){motor().trilho=null;dentro=false;game.actor.root.visible=true;minha.g.visible=false;ato='';vaga=null;const p=motor().position,y=piso(0,SOLO+200,0,60,400);if(p.y>SOLO+400||p.y<SOLO-5)game.summit?.();else game.leva({position:p.toArray(),view:{yaw:game.lens.yaw,pitch:.1,zoom:6}});void y;return}
    chegaVoando(voando)
  }
  function chegaVoando(o){
    const n=P.nave,m=motor();ato='chao';dentro=true;fase='voo';tf=0;minha.g.visible=true;P.pausa=pausa;if(alem)vista=alem.vista;setTimeout(abre,6000);n.p.set(o.x,o.alt+SOLO,o.z);n.rapido=min(n.rapido,900);n.v.copy(n.frente).multiplyScalar(n.rapido);n.pulso=n.embalo=0;tremor=o.tremor??.6;ctx.ceu?.ja?.()
    game.reset({position:n.p.toArray(),heading:PI,start:game.t,view:{yaw:yaw(),pitch:.2,zoom:6}});m.trilho=voo;game.actor.root.visible=false;P.painel.liga(true);P.painel.modo('nave');P.painel.temPulso(false);P.painel.letreiro(aqui.nome,'Bem-vindo de volta!',2.6);qCam.copy(n.q)
    // Its nose out of the dive, before the roofs.
    voo.desde=game.t+4
  }
  // The page of a city opened from up there: they come out of the clouds in the ship.
  async function chega(){
    await carrega();if(!minha)nova();P.nave.q.setFromEuler(e1.set(-.62,.4,0));P.nave.rapido=420;P.cab.tamanho(ctx.canvas.width,ctx.canvas.height);chegaVoando({x:0,z:620,alt:1650,tremor:1})
  }

  // Where the ship that was called is, coming or waiting, for the compass and its pin in the city.
  ctx.naveLa=()=>minha&&!dentro&&!la&&(ato==='vem'||ato==='chao')?{x:vaga.x,y:vaga.y,z:vaga.z,alto:meio()+3}:null
  // --- Each frame of the city ---------------------------------------------------------------------------
  const telas=telasDe(()=>({espaco:false,nome:aqui.nome,v:P.nave.v.length(),h:max(0,alto()-(fase==='chao'?vaga.y+meio()-SOLO:0)),yaw:yaw(),x:P.nave.p.x,z:P.nave.p.z,pontos:pontos()}),900)
  const pontos=()=>[...(ctx.qgs??[]).map(q=>({x:q.x??q.at?.[0]??0,z:q.z??q.at?.[2]??0,cor:'#ffd23f'}))]
  function luz(){
    const k=ctx.u,m=k.mist.value,noite=(k.dusk??k.night).value,dia=m.z*(1-noite),tarde=max(0,1-dia-noite);u.time.value=k.time.value;u.sol.value.copy(k.sun.value);if(u.sol.value.y<.2){u.sol.value.y=.2;u.sol.value.normalize()}
    u.luzSol.value.set(1.12,1.05,.95).multiplyScalar(dia).addScaledVector(a.set(1.14,.74,.54),tarde).addScaledVector(a.set(.34,.40,.66),noite);u.luzCeu.value.set(.56,.64,.82).multiplyScalar(dia).addScaledVector(a.set(.56,.46,.62),tarde).addScaledVector(a.set(.13,.15,.32),noite);u.luzChao.value.copy(u.luzCeu.value).multiplyScalar(.74);u.arAlto.value.copy(u.luzCeu.value)
  }
  ctx.tick((T_,dt)=>{
    dt=min(.1,dt??0);if(!minha||la)return;luz();t+=dt;const c=ctx.camera.position;u.olho.value.copy(c)
    for(let i=raios.length-1;i>=0;i--){const r=raios[i];r.t+=dt;const s=min(r.d,r.t*620),l=min(9,r.d*.5);if(s>=r.d){po?.solta(r.q,V(0,1,0),1.1,.18,0x9ff0ff,{brasa:true});scene.remove(r.o);raios.splice(i,1);continue}a.copy(r.q).sub(r.p).normalize();r.o.position.copy(r.p).addScaledVector(a,s);r.o.quaternion.setFromUnitVectors(b.set(0,0,1),a);r.o.scale.z=l}
    po?.passo(dt)
    const g=minha.g;if(!dentro){
      if(ato==='vem'){
        // Out of the sky behind the roofs, a turn, and straight down.
        const k=min(1,t/4.2),r=(1-k)**2.2,q=passo(4.0,6.8,t),y=vaga.y+meio();a.set(sin(rumo),0,cos(rumo));g.position.set(vaga.x+a.x*620*r,y+26*(1-q)**1.3+300*r**.8,vaga.z+a.z*620*r);g.quaternion.setFromEuler(e1.set(-.14*(1-k)+.12*passo(.5,.8,k)*(1-passo(.85,1,k)),rumo,.06*sin(t*1.7)*(1-q)));minha.forca.value=.9-.35*k;if(!vaga.ar&&q>.45&&q<1&&random()<dt*(leve?7:26))poeira(vaga,vaga.y,2)
        if(q>=1){pousou({...vaga});if(vaga.ar)diz('A nave tá te esperando na beirada!',3);else{som('pousou');poeira(vaga,vaga.y,leve?5:14)}}
      }else if(ato==='chao'){g.position.set(vaga.x,vaga.y+meio()+(vaga.ar?.10*sin(t*1.5):0),vaga.z);g.quaternion.setFromEuler(e1.set(0,vaga.w,vaga.ar?.02*sin(t*1.1):0));minha.forca.value=vaga.ar?.5:0;const d=hypot(c.x-vaga.x,c.z-vaga.z);if(d>420){scene.remove(g);minha=null;solta();ato='';return}}
      minha.fogo.visible=minha.forca.value>.05;minha.casco.layers.enable(0);g.visible=ato==='vem'||ato==='chao'
    }
    // The way in.
    // (In the middle of a fight too: the ship is a way out of it.)
    const p=motor().position,perto=!dentro&&!escurece&&ato==='chao'&&!motor().trilho&&hypot(p.x-vaga.x,p.z-vaga.z)<minha?.L*.62+(vaga.ar?7:3.6)&&abs(p.y-vaga.y)<7&&!ctx.casa?.perto;if(botao.hidden===perto)botao.hidden=!perto
    if(quer){quer=false;if(perto)escuro_(entra)}
    if(dentro){P.painel.passo(dt);P.painel.podem(P.painel.aberto||escurece?[]:fase==='chao'?[{texto:'Decolar',icone:'voar',vai:decola},{texto:'Sair da nave',icone:'crianca',vai:()=>escuro_(sai)}]:fase==='voo'&&alto()<420?[{texto:'Pousar',icone:'mergulho',vai:pousa}]:[]);marca()}
  })
  // Where to point the nose: the way up.
  function marca(){const l=[];if(!P.painel.aberto&&fase==='voo'&&alto()<TOPO){const k=P.painel;qo.copy(vista==='fora'?qCam:P.nave.q).multiply(q1.identity());if(vista!=='fora')qo.multiply(P.cab.camera.quaternion);qo.invert();a.set(0,1,0).applyQuaternion(qo);l.push({id:'ceu',nome:'Espaço',icone:'planeta',cor:'#7fd0ff',x:a.x,y:a.y,z:a.z,d:TOPO-alto()});k.marcas(l,vista==='fora'?66:P.cab.fov,ctx.canvas.width/ctx.canvas.height,vista!=='fora')}else P.painel.marcas(l,60,1)}

  // The view: from the seat, or from behind; what it was is given back after.
  const antes={p:V(),q:new T.Quaternion(),fov:0}
  function filma(cam,dt){
    if(escurece){const e=escurece;e.t+=max(dt,1/60);if(e.indo){preto=min(1,e.t/.22);if(preto>=1){e.faz();e.indo=false;e.t=0}}else{preto=max(0,1-e.t/.35);if(preto<=0)escurece=null}veu.style.opacity=preto.toFixed(3);veu.style.display=preto?'block':'none'}
    if(!dentro||la)return null
    const n=P.nave,cab=P.cab,W=ctx.canvas.width,H=ctx.canvas.height,fora=vista==='fora';antes.p.copy(cam.position);antes.q.copy(cam.quaternion);antes.fov=cam.fov;if(cab.alvo.width!==W||cab.alvo.height!==H)cab.tamanho(W,H);for(let k=P.painel.vista;k>0;k--)troca();game.actor.root.visible=false
    solL.copy(u.sol.value).applyQuaternion(q1.copy(n.q).invert());cab.u.luzSol.value.copy(u.luzSol.value).multiplyScalar(.92).addScalar(.04);cab.u.luzCeu.value.copy(u.luzCeu.value).multiplyScalar(.72).addScalar(.05);cab.estado.olharX=olharX;cab.estado.olharY=olharY;cab.chama.value=calor;cab.passo(dt,{tremor,vira:n.vira,sobe:n.sobe,empurra:n.empurra,calor,solL},telas)
    let fov;if(fora){
      if(dt)qCam.slerp(n.q,1-exp(-dt*(fase==='voo'?5:2.4)));qo.copy(qCam).multiply(q1.setFromEuler(e1.set(clamp(olharY,-1,.7)-.10,olharX,0)));const L=minha.L*(W<H?2.15:1.6)*(1+.16*n.turbo);olho.copy(n.p).add(b.set(0,minha.tam.y*.75+.6,L).applyQuaternion(qo));olho.x+=sin(t*47)*.05*tremor;olho.y+=sin(t*61+2)*.06*tremor;b.copy(n.p).setY(n.p.y+1);const d=b.distanceTo(olho),k=motor().geo.cast(b,olho,.3,false);if(k<d)olho.lerpVectors(b,olho,max(.12,k/d));fov=(W<H?66:52)+10*n.turbo
    }else{cab.camera.updateMatrixWorld(true);qo.copy(n.q).multiply(q1.setFromEuler(e1.set(0,0,n.rola*.35))).multiply(cab.camera.quaternion);olho.copy(n.p);olho.y+=1.1;fov=cab.fov+10*n.turbo}
    cam.position.copy(olho);cam.quaternion.copy(qo);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld(true)
    const g=minha.g;g.visible=true;g.position.copy(n.p);g.quaternion.copy(n.q).multiply(q1.setFromEuler(e1.set(0,0,n.rola*.8)));minha.casco.visible=fora;minha.fogo.visible=fora&&fase!=='chao';minha.forca.value=.35+1.2*n.turbo-.2*n.freio+(fase==='sobe'?.6:0);if(!fora)g.visible=false
    return ()=>{cam.position.copy(antes.p);cam.quaternion.copy(antes.q);if(cam.fov!==antes.fov){cam.fov=antes.fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld(true);minha&&(minha.casco.visible=true);if(fase==='voo'&&alto()>TOPO-420&&!leve)cheira();if(!fora&&dentro&&!la)cab.desenha(null,1)}
  }
  // What colour the sky is where they are headed, for it to go on from there.
  const pingo=new Uint8Array(4),ceuCor=V(-1,0,0);function cheira(){const gl=renderer.getContext();gl.readPixels(ctx.canvas.width>>1,ctx.canvas.height*.66|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pingo);a.set(pingo[0],pingo[1],pingo[2]).divideScalar(255);if(ceuCor.x<0)ceuCor.copy(a);else ceuCor.lerp(a,.25)}
  function troca(){vista=vista==='dentro'?'fora':'dentro';qCam.copy(P.nave.q);try{localStorage.setItem('familia-nave-vista',vista)}catch{/* Not kept. */}diz(vista==='dentro'?'Vista da cabine':'Vista de fora',1.4)}

  return {chama,filma,chega,mergulha,vira,get dentro(){return dentro&&!la},get la(){return la},get alem(){return alem},get posto(){return P},get ato(){return ato},get fase(){return fase},get minha(){return minha},get vaga(){return vaga},entra,sai,decola,pousa,
    // Where people had better not be.
    get susto(){return !la&&vaga&&(ato==='vem'||dentro&&(fase==='desce'||fase==='sobe'))?susto.set(vaga.x,vaga.y,vaga.z):null},
    // The look round, asked of the view of the game.
    olha(l){if(l?.dx||l?.dy){solto=.9;olharX=clamp(olharX+l.dx,-2.3,2.3);olharY=clamp(olharY-l.dy,-.9,1)}},
    pausa(){if(la)return alem.pausa();return dentro?pausa():false},
    tamanho(){alem?.tamanho()},frame(dt){alem.frame(dt)},quieto:QUIETO}
  // What the pause button does in here.
  function pausa(){
      const k=P.painel;if(k.aberto){k.fechaMenu();return true}
      k.folha=menu?.folha;k.pausa({nao:['nave','capivara','lojas','mar','ninho','deserto','dois','mascara'],aqui:[{texto:vista==='dentro'?'Ver por fora':'Ver de dentro',icone:'imagem',vai:troca},...(fase==='chao'?[{texto:'Sair da nave',icone:'crianca',vai:()=>escuro_(sai)}]:fase==='voo'&&alto()<420?[{texto:'Pousar',icone:'mergulho',vai:pousa}]:[]),{texto:'Voltar pro chão',icone:'casa',novo:true,vai:()=>escuro_(largaTudo)}]});return true
  }
  // Out of it at once, wherever it is.
  function largaTudo(){some();minha.g.visible=false;ato='';vaga=null;game.summit()}
}
