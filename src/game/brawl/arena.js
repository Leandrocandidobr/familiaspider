// The arena: one of five challenges (../arena/desafios.js), picked off the
// posters on the way in. Waves of Santas with the virus and then the great
// one, who comes up through the floor (noel.js) and is cured; waves of robots
// and their king; all the villains, one after another; or waves without end,
// with five hearts for everyone together. But for those hearts everything is
// made easy on purpose: the heroes cannot lose, only be sent flying for a
// moment. The way out opens when a challenge is over, and there is always
// another to pick.
import * as T from 'three'
import {noelzao} from './noel.js'
import {fala} from '../ui/fala.js'
import {premiar} from '../roupas.js'
import {desafio,NOEIS,DIZ_NOEL,ROBOS,DIZ_ROBOS,CHEFES,NOVATOS,RODA,CORACOES,onda,anota,recordes,relogio,pedido,embrulha,abre} from '../arena/desafios.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// As many as may be on their feet at once: the rest wait their turn outside.
const CABEM=9
const ROBO=['sucata','voador','bomba','salta','blindado','ima'],EQUIPES={noel:['noel'],robos:[...ROBO,'rei'],chefes:[...CHEFES,'voador','sucata'],novos:[...NOVATOS],vivo:[...ROBO,'noel','verde','polvo','bruto',...RODA]}
// Where it is villains only, one after another.
const FILAS={chefes:CHEFES,novos:NOVATOS}

export function arena(all){
  const {ctx,motor,options,page,foes,state,suit,recruit,equipe,play,tell,flash,pop,rede,barra}=all
  const alive=f=>f.mode!=='gone'&&f.mode!=='tied'
  const spots=ctx.arena.spots,d=V()
  // `modo`: which challenge, null while none is. `estado`: 0 on, 1 won, 2
  // over. `fila`: those of the wave still to come.
  let modo=null,estado=0,round=-1,wait=1.4,boss=null,vilao=null,morto=null,bar=null,over=false,t=0,puffs=0,tempo=0,vidas=0,imune=0,fila=[],forca=1,segue=false,fim=0,pediu=false,painel=null
  state.arena=true
  if(page){
    bar=document.createElement('div');bar.className='boss';bar.hidden=true
    bar.innerHTML='<b>Papai Noel Covid</b><span><i></i></span>';page.append(bar)
  }
  const vivos=()=>foes.reduce((n,f)=>n+(alive(f)&&!f.copia?1:0),0),gente=()=>all.heroes().length
  function open(at,kind){
    suit.ring(at.clone().setY(at.y+.08),2.2,.45,[.5,1.1,1.5]);suit.ring(at.clone().setY(at.y+1),1.6,.4,[.5,1.1,1.5],true)
    const f=/^(verde|polvo|bruto)$/.test(kind)?all.inva.feito(kind,at.clone()):recruit(kind==='voador'?at.clone().setY(at.y+4):at,null,kind==='noel'&&Math.random()<.16,kind)
    if(forca>1)f.hp*=forca
    return f
  }
  // The openings nearest the hero, but not on top of them.
  const vagas=(perto=4.5)=>{const q=motor.position;return spots.map(([x,z])=>{const under=motor.below(x,motor.street(x,z)+1.4,z,2.2);return under&&V(x,under.y,z)}).filter(p=>p&&p.distanceTo(q)>perto&&motor.clear(p.x,p.y+.02,p.z)).sort((m,n)=>m.distanceTo(q)-n.distanceTo(q))}
  function enter(kinds){
    const free=vagas()
    kinds.forEach((kind,i)=>free.length&&open(free[i%Math.min(free.length,kinds.length+1)].clone().add(V((i%3-1)*.4,0,(i%2)*.5)),kind))
  }
  // A villain comes, some way off and in plain view.
  function chama(kind,k=1){
    const l=vagas(7),p=l[Math.min(l.length-1,1)]??vagas(3)[0]??motor.position.clone().add(V(5,.1,0))
    vilao=all.inva.vilao(kind,p.clone(),{forca:k*(1+.35*(gente()-1)),junto:true});morto=null
    if(kind==='rei'){vilao.p.y+=16;vilao.air=true;vilao.v.y=-6;vilao.cai=true;vilao.wait=2.6}
    if(kind==='nevasca')ctx.nevar?.(45)
    ctx.olha?.(p.x,p.z,-.04,6.5);return vilao
  }

  // --- Papai Noel Covid ---------------------------------------------------------
  let santa=null
  const giant=()=>santa??=noelzao(ctx,{motor,suit,play,tell,flash,pop,feel:h=>options.feel?.(h),heroes:()=>all.heroes(),call:n=>enter(Array(n).fill('noel')),won:thanks,rede,
    seen(k){if(bar)bar.querySelector('i').style.width=(100*k).toFixed(1)+'%'}})
  function crown(){
    const [x,z]=ctx.arena.throne,y=motor.below(x,motor.street(x,z)+1.4,z,2.2)?.y??motor.street(x,z)
    ctx.arena.abrir?.(x,z,y);giant().start(x,y,z);boss=santa
    for(const f of santa.foes)if(!foes.includes(f))foes.push(f)
    // No one stands where he comes out.
    for(const h of all.heroes()){d.subVectors(h.motor.position,V(x,y,z)).setY(0);const far=d.length();if(far<4.6){d.normalize();if(!far)d.set(0,0,1);h.motor.fling(d.x*13,8,d.z*13)}}
    if(bar)bar.hidden=false
    ctx.olha?.(x,z,-.04,8)
  }
  // Cured: he says so, and gives what he has.
  function thanks(){
    boss??=santa;if(bar)bar.hidden=true
    play('sinos');ctx.nevar?.(70);{const [x,z]=ctx.arena.throne;ctx.olha?.(x,z,-.06,7.5)}
    const nova=premiar('natal')
    acaba(1,'VOCÊS SALVARAM O NATAL!',0,page?()=>fala('Papai Noel',['Ho ho ho! Muito obrigado, heróis!','Aquele vírus tinha pegado em mim e nos meus ajudantes. Agora estou curado!','Feliz Natal pra toda a família! Trouxe um presente pra vocês.'],{then:Object.assign([{label:'Vestir agora',act:()=>ctx.vestirNatal?.()},{label:'Depois'}],{text:nova?'Roupa de Natal liberada!':'A roupa de Natal já é sua. Quer vestir?'})}):null)
  }

  // --- From one wave to the next --------------------------------------------------
  function proxima(){
    round++;forca=1;const total=ondas()
    if(modo==='noel'){
      if(round>=NOEIS.length)return crown()
      tell(`Onda ${round+1} de ${total} · ${DIZ_NOEL[round]}`,2.8);play(round%2?'hohoho':'sinos');play('alert');enter(NOEIS[round]);wait=2.4
    }else if(modo==='robos'){
      if(round>=ROBOS.length){chama('rei');return}
      tell(`Onda ${round+1} de ${total} · ${DIZ_ROBOS[round]}`,2.8);play('alert');solta([...ROBOS[round]]);wait=2.6
    }else if(FILAS[modo]){chama(FILAS[modo][round],.95+.05*round);wait=3.6}
    else{
      const o=onda(round+1);forca=o.forca*(1+.2*(gente()-1));solta([...o.quem]);wait=2.8
      if(o.chefe)chama(o.chefe,o.forcaChefe);else{tell(`Onda ${round+1} · ${o.diz}`,2.4);play('alert')}
    }
  }
  const solta=l=>{fila=l;enter(fila.splice(0,CABEM))},ondas=()=>modo==='noel'?NOEIS.length:modo==='robos'?ROBOS.length:FILAS[modo]?.length??0
  // The wave is over: a word, and a heart back for a villain beaten.
  function limpou(){
    if(vilao){
      vilao=null
      if(modo==='robos')return acaba(1,'A arena é de vocês!',2800)
      if(FILAS[modo]){const L=FILAS[modo].length,m=modo;if(round>=L-1)return acaba(1,'A arena é de vocês!',2800);wait=4.2;setTimeout(()=>{if(modo===m&&!over&&!vilao)tell(round===L-2?'Último chefe!':'Chefe derrotado! O próximo já vem!',2.6)},1500);return}
      if(modo==='vivo'){if(vidas<CORACOES){vidas++;tell('Ganharam um coração!',2);play('oba')}wait=3.6;return}
    }
    if(modo==='vivo'){play('luz');wait=2.2}
  }
  // Someone was hit: only where there are hearts does it matter.
  function tomou(){
    if(modo!=='vivo'||over||imune>0||round<0)return
    if(segue){imune=1.2;rede.coracao?.();return}
    imune=1.5;vidas--;play('dent',1);const p=motor.position;if(page){page.classList.remove('ai');void page.offsetWidth;page.classList.add('ai')}
    if(vidas<=0)return acaba(2,'Fim de jogo! Vocês foram gigantes!')
    if(vidas===1)tell('Cuidado! Último coração!',2.4)
    else suit.ring(p.clone().setY(p.y+1),1.8,.3,[2,.4,.5],true)
  }

  // --- Beginning and end -------------------------------------------------------------
  function limpa(){
    fila=[];vilao=null;morto=null;boss=null;all.larga?.();all.inva?.reset();santa?.off();if(santa)santa.segue=segue
    for(let i=foes.length-1;i>=0;i--)foes.splice(i,1)
    barra(false);if(bar){bar.hidden=true;bar.querySelector('i').style.width='100%'}
  }
  function comeca(id,{de=null}={}){
    const D=desafio(id);if(!D)return
    painel?.fecha();limpa();for(const k of EQUIPES[id])equipe(k)
    modo=id;estado=0;over=false;round=-1;tempo=0;vidas=CORACOES;imune=0;puffs=0;wait=id==='noel'?1.2:3.2;forca=1
    if(de)tell(`${de} escolheu: ${D.nome}!`,2.6);else if(D.diz)tell(D.diz,2.8)
    play('gongo');ctx.arena.modo=id;ctx.arena.tranca?.()
  }
  // `espera`: the one who was beaten has a last word first.
  function acaba(como,diz,espera=0,antes=null){
    if(over)return
    over=true;estado=como;fim=t;wait=.2;puffs=como===1?0:99;fila=[]
    const r=anota(modo,{venceu:como===1,tempo,ondas:round+1}),D=desafio(modo)
    for(const f of foes)if(!f.giant&&alive(f)){f.mode='gone';f.age=0}
    barra(false);if(bar)bar.hidden=true;play('cheer');if(como===1)ctx.jukebox?.festa?.()
    if(espera)setTimeout(()=>over&&tell(diz,4),espera);else tell(diz,4)
    ctx.arena.won?.()
    if(!page)return
    const mostra=()=>{if(!over)return;if(r.novo)tell('NOVO RECORDE!',3);painel?.fim({desafio:D,venceu:como===1,tempo,ondas:round+1,so:gente()<2,...r}).then(depois)}
    const conversa=antes?.();conversa?conversa.then(()=>setTimeout(mostra,500)):setTimeout(mostra,espera+2600)
  }
  function depois(x){if(!over||x==='fecha')return;if(x==='denovo')return comeca(modo);if(x==='outro')return pergunta();solto()}
  // Nothing on: only the square, and the posters to go back to.
  function solto(){modo=null;estado=0;over=false;round=-1;ctx.arena.modo=null;pediu=true}
  function pergunta(){
    const quer=pedido();if(quer)return comeca(quer)
    if(!page||!painel)return comeca('noel')
    if(over)solto()
    pediu=true;painel.escolhe({recordes:recordes(),so:gente()<2}).then(id=>{if(modo||id==='fecha')return;if(id)comeca(id);else{ctx.arena.won?.();tell('O portal está aberto. Para jogar, é só bater no quadro!',3.4)}})
  }

  // Whoever is stuck behind the hedge or the tree, out of everyone's sight,
  // leaps over it: no wave waits for one who cannot get through.
  const olho=V(),alvo=V()
  function lado(q,de){
    const w0=Math.atan2(de.x-q.x,de.z-q.z)
    for(let i=0;i<16;i++){
      const w=w0+(i%2?1:-1)*.40*Math.ceil(i/2),r=2.7+.5*(i%3),x=q.x+Math.sin(w)*r,z=q.z+Math.cos(w)*r,u=motor.below(x,q.y+1.4,z,3)
      if(u&&motor.clear(x,u.y+.02,z)&&!motor.geo.occluded(olho.set(q.x,q.y+1,q.z),alvo.set(x,u.y+1,z)))return V(x,u.y,z)
    }
    return null
  }
  function destrava(dt){
    for(const f of foes){
      if(f.remote||f.giant||f.vilao||f.copia||f.wall||!alive(f))continue
      if(f.pula){
        if(f.mode!=='stand'&&f.mode!=='wind'){f.pula=null;continue}
        const o=f.pula,u=Math.min(1,(o.t+=dt)/.8);f.p.lerpVectors(o.de,o.para,u);f.p.y+=4*2.9*u*(1-u);f.v.set(0,0,0);f.air=u<1;f.mode='stand';f.wait=Math.max(f.wait,.7)
        if(u>=1){f.pula=null;suit.ring(f.p.clone().setY(f.p.y+.08),1.7,.3,[1.3,1.1,.6]);play('pouso',.5)}
        continue
      }
      if(f.mode!=='stand'||f.fly||f.wraps){f.preso=0;continue}
      let q=null,least=1e9;for(const h of all.heroes()){const l=h.motor.position.distanceToSquared(f.p);if(l<least){least=l;q=h.motor.position}}
      if(!motor.geo.occluded(olho.set(q.x,q.y+1,q.z),alvo.set(f.p.x,f.p.y+1,f.p.z))){f.preso=0;continue}
      if(!(f.preso>0))f.onde=f.p.clone()
      if((f.preso=(f.preso??0)+dt)<3)continue
      f.preso=0;if(f.onde.distanceTo(f.p)>2)continue
      const p=lado(q,f.p);if(p){f.pula={t:0,de:f.p.clone(),para:p};play('salto')}
    }
  }

  function fogos(dt){
    if(puffs<14&&(wait-=dt)<=0){puffs++;wait=.35;const [x,z]=spots[puffs%spots.length];suit.ring(V(x,motor.position.y+9+5*Math.random(),z),4,.7,[[2.2,.7,.4],[.5,1.6,2.2],[2.1,1.7,.4],[1.6,.5,2]][puffs%4],true);play('boom',.25)}
  }
  // The board: a blow on it, with nothing on, and the posters are up.
  let batia=false,perto=false
  function quadro(input){
    const q=ctx.arena.quadro,p=motor.position,junto=!!q&&!modo&&!painel?.aberto&&Math.hypot(p.x-q.frente[0],p.z-q.frente[1])<2.6&&p.y<motor.street(q.x,q.z)+2
    if(junto!==perto){perto=junto;ctx.portals?.say(junto?'Bata aqui para escolher o desafio':null)}
    const bate=!!input?.hit;if(junto&&bate&&!batia)pergunta();batia=bate
  }
  function step(dt,input){
    t+=dt;imune-=dt;quadro(input)
    if(!over){cercar(dt);destrava(dt)}
    santa?.step(dt)
    painel??=ctx.arena.painel?.({escolhe:pergunta})??null
    faixa()
    if(over)return fogos(dt)
    if(!modo){if(!pediu&&(painel||!page||t>6)&&(wait-=dt)<=0)pergunta();return}
    if(round>=0||segue)tempo+=dt
    if(vilao&&(!alive(vilao)||!foes.includes(vilao))){morto={de:t};if(segue||vilao.remote)vilao=null;else limpou();if(over)return}
    if(boss||segue)return
    // Those still to come, as there is room for them.
    if(fila.length&&vivos()<CABEM-2)enter(fila.splice(0,3))
    if(fila.length||foes.some(alive))return
    if(limpo!==round&&round>=0){limpo=round;limpou()}
    if((wait-=dt)>0)return
    proxima()
  }
  let limpo=-1,visto=''
  // What the strip at the top says.
  function faixa(){
    if(!painel)return
    const D=modo&&desafio(modo),n=ondas(),final=modo==='noel'&&boss||modo==='robos'&&round>=n
    const f=!D||over?{chama:!painel.aberto&&!modo&&pediu}:{icon:D.icon,texto:round<0?'Prepare-se!':FILAS[modo]?`Chefe ${Math.min(n,round+1)} de ${n}`:modo==='vivo'?`Onda ${round+1}`:final?'Chefe final':`Onda ${Math.min(n,round+1)} de ${n}`,relogio:modo==='vivo'?'':relogio(tempo),vidas:modo==='vivo'?vidas:null}
    const k=JSON.stringify(f);if(k===visto)return;visto=k;painel.faixa(f)
  }
  // Walls that are not seen, round the square and over it.
  const cerca=(ctx.arena.cerca??[]).map(([x,z],i,l)=>{const [X,Z]=l[(i+1)%l.length],n=Math.hypot(X-x,Z-z);return {x,z,nx:-(Z-z)/n,nz:(X-x)/n}})
  let aviso=0
  function segura(p,v,rope){
    let hit=null
    for(const e of cerca){
      const far=(p.x-e.x)*e.nx+(p.z-e.z)*e.nz
      if(far>=.4)continue
      p.x+=e.nx*(.4-far);p.z+=e.nz*(.4-far);const out=v.x*e.nx+v.z*e.nz
      if(out<0){v.x-=e.nx*out*1.25;v.z-=e.nz*out*1.25;if(out<-3)hit=e}
    }
    const lid=motor.street(p.x,p.z)+(ctx.arena.teto??30);if(p.y>lid){p.y=lid;if(v.y>0)v.y=0}
    if(hit&&rope&&aviso<=0){aviso=.5;suit.ring(V(p.x-hit.nx*.5,p.y+1,p.z-hit.nz*.5),1.9,.4,[.5,1.3,1.9],false,V(hit.nx,0,hit.nz));play('swish',.4)}
  }
  function cercar(dt){
    aviso-=dt
    for(const h of all.daqui())segura(h.motor.position,h.motor.velocity,true)
    for(const f of foes)if(!f.giant&&!f.remote)segura(f.p,f.v,false)
  }

  function reset(){
    // Sent back to the start: the same wave comes again.
    if(!modo||over)return
    const r=round,s=tempo,v=vidas,volta=!segue;limpa();if(volta){round=Math.max(-1,r-1);limpo=round;tempo=s;vidas=v;wait=2.4}
  }

  // --- Along with others on their own phones (junto/luta.js) ---------------------------
  // Whoever began first runs it: the waves are theirs, and the great ones.
  function seguir(x){segue=x;if(santa)santa.segue=x;if(!x)wait=Math.max(wait,1.5)}
  const lead=()=>segue||!modo||over&&t-fim>5?null:embrulha({round,modo,estado,vidas,tempo})
  function ouve(l,quem){
    const x=abre(l);if(!x)return
    if(x.modo!==modo||over&&!x.estado){if(x.estado)return;comeca(x.modo,{de:quem??'Seu amigo'})}
    if(over)return
    if(x.round>round){
      round=x.round;limpo=round;const n=ondas()
      if(modo==='noel'&&round<n){tell(`Onda ${round+1} de ${n} · ${DIZ_NOEL[round]}`,2.8);play(round%2?'hohoho':'sinos')}
      else if(modo==='robos'&&round<n){tell(`Onda ${round+1} de ${n} · ${DIZ_ROBOS[round]}`,2.8);play('alert')}
      else if(modo==='vivo'&&(round+1)%5){tell(`Onda ${round+1} · ${onda(round+1).diz}`,2.4);play('alert')}
    }
    if(Math.abs(x.tempo-tempo)>2)tempo=x.tempo
    if(modo==='vivo'&&x.vidas!==vidas){if(x.vidas<vidas&&x.vidas===1)tell('Cuidado! Último coração!',2.4);vidas=x.vidas}
    if(x.estado&&modo!=='noel')acaba(x.estado,x.estado===1?'A arena é de vocês!':'Fim de jogo! Vocês foram gigantes!')
  }
  // The villain, as told: what is left of it, for a moment after it is beaten too.
  const fala_=()=>{const v=vilao;if(v&&!v.remote&&alive(v))return morto=null,ultimo=all.inva.conta(v);if(morto&&t-morto.de<2&&ultimo){const l=[...ultimo];l[5]=0;return l}return null}
  let ultimo=null
  function doVilao(l,dono){if(over||!modo)return;const f=all.inva?.ouve(l,dono);if(f&&f!==vilao){vilao=f;ctx.olha?.(f.p.x,f.p.z,-.04,6.5)}}
  function gigante(m){
    if(over||modo!=='noel')return
    if(m&&!giant().on){
      const [x,y,z]=m[0];ctx.arena.abrir?.(x,z,y);round=NOEIS.length;santa.segue=segue;santa.take(m);boss=santa
      for(const f of santa.foes)if(!foes.includes(f))foes.push(f)
      const me=all.heroes()[0];d.subVectors(me.motor.position,V(x,y,z)).setY(0);if(d.length()<4.6){d.normalize();me.motor.fling(d.x*13,8,d.z*13||9)}
      if(bar)bar.hidden=false;ctx.olha?.(x,z,-.04,8)
    }else if(m||santa?.on)m&&santa.take(m)
  }
  return {comeca,pergunta,seguir,lead,ouve,gigante,doVilao,falaVilao:fala_,tomou,step,reset,giant,
    get segue(){return segue},get over(){return over},get round(){return round},get modo(){return modo},get vidas(){return vidas},get tempo(){return tempo},get painel(){return painel},get fila(){return fila},
    get boss(){return boss??(vilao&&alive(vilao)?vilao:null)},get santa(){return santa},
    // For trying it out: straight to a wave.
    skip(n){round=n-1;limpo=round;foes.length=0;fila=[];wait=0},get waves(){return ondas()}}
}
