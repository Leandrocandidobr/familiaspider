// On foot in another world, with all that is known from the city: the same
// steps, the same rope, the same suits and the same fight (game/play.js), over
// ground, and among things, that are of here. What the city would lend them
// is made up of little: this is that little.
import * as T from 'three'
import {play} from '../game/play.js'
import {prepare} from '../game/motion/geometry.js'
import {NOCORPO} from './tinta.js'
import {bando,regras,TIPOS} from './bando.js'

const V=(...a)=>new T.Vector3(...a),um=v=>({value:v}),CELA=24

// The solid things of a place, by squares, put there and taken away as they
// come near and are left behind.
export function solidos(){
  const mapa=new Map(),k=(i,j)=>i*1048576+j,f=x=>Math.floor(x/CELA);let n=0
  // `y` is the middle of it, as the motor has it (game/motion/geometry.js).
  function poe(raw){
    const s=prepare({},{tag:'building',grip:true,...raw},2e6+(++n),false),em=[]
    for(let j=f(s.minZ);j<=f(s.maxZ);j++)for(let i=f(s.minX);i<=f(s.maxX);i++){const q=k(i,j);let c=mapa.get(q);if(!c)mapa.set(q,c=[]);c.push(s);em.push([q,c])}
    s.away=()=>{for(const [q,c] of em){const i=c.indexOf(s);if(i>=0)c.splice(i,1);if(!c.length)mapa.delete(q)}em.length=0}
    return s
  }
  // And here where it stands.
  const add=raw=>poe({...raw,y:raw.y+raw.h/2})
  return {poe,add,limpa(){mapa.clear()},query(x0,z0,x1,z1,collect){const i0=f(x0),i1=f(x1),j0=f(z0),j1=f(z1);if((i1-i0+1)*(j1-j0+1)>900){for(const c of mapa.values())collect(c);return}for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=mapa.get(k(i,j));if(c)collect(c)}}}
}

export function sessao({renderer,cena,u,tinta,terra,low,leve,quem,toca=()=>{},sente=()=>{},som=()=>{},po=null}){
  let mundo=null,secos=()=>[]
  const camera=new T.PerspectiveCamera(44,1,renderer.capabilities.reversedDepthBuffer?.08:.2,renderer.capabilities.reversedDepthBuffer?4e5:1.2e5),S=solidos(),tiques=[]
  // The lights a body is painted by (heroi/material.js) and what the clock of
  // the game moves, apart from the world's own.
  const uh={...u,SOMBRA:NOCORPO.sombra(leve),NOAR:NOCORPO.fim,time:um(0),night:um(0),sun:u.sol,focus:um(5),wind:um(.5),lit:um(1),paint:um(1),sunRay:um(V()),dusk:um(0),vision:um(0),mist:um(new T.Vector4(0,0,1,0)),tone:um(new T.Vector4()),FORA:true}
  const clima={now:{night:0,day:1,rain:0},sky:'dia',rain:'nao',step(){},draw(){},set(){},turn:()=>'dia',wet:()=>'nao'}
  const ctx={mundo:true,canvas:renderer.domElement,renderer,scene:cena,camera,low,portions:false,sheets:null,u:uh,art:{},quality:{name:leve?'leve':low?'lean':'full',detail:leve?.4:low?.7:1,crowd:1,on(){}},shapes:[],ticks:tiques,
    tick(f){tiques.push(f)},untick(f){const i=tiques.indexOf(f);if(i>=0)tiques[i]=null},async step(){},solid(x,y,z,w,h,d,o={}){return S.poe({x,y,z,w,h,d,...o})},lajes:[],laje(){},movers:()=>[],
    box:(x,y,z,w,h,d)=>S.poe({x,y,z,w,h,d,tag:'prop',grip:false,roof:false}),disc:(x,y,z,r,h)=>S.poe({x,y,z,w:r*2,h,d:r*2,r,tag:'prop',grip:false,roof:false}),
    material:tinta.material,mark:m=>m,flourish(){},cut(){},glow(){},send(){},prime(){},finish(){},resize(){},render(){},inteira:m=>m,racha:()=>false,rebake(){},
    lamp:()=>({p:V(),off(){}}),crossing:true,waterAt:()=>true,nivel:{rua:-1e6,agua:-1e6},gravidade:1,
    // Out here it is the suit's pack that lifts, for as long as the jump is held (index.js, voaJato):
    // the suit that flies by itself does not, or nobody could come down by letting go.
    semVoo:true,towers:[],course:false,edges:[],clima,crossingLess:true,
    standing:{fixed:[],grid:new Map(),wide:{collect(){}},floors:terra.pisos,add:S.poe},streamed:{query:S.query},teto:p=>terra.chao(p.x,p.z)+420,
    brawlSound:toca,brawlFeel:sente,
    // How they hold themselves, when it is this place that says so (traje.js).
    casa:{step:(dt,i)=>ctx.veic?ctx.veic.passo(dt,ctx.veic.comando?.(i)??i):false,pose:()=>ctx.gesto??null,abrigo:0},gesto:null,
    // At the wheel of something (veiculos.js): the view is its own.
    veic:null,nave:{get dentro(){return !!ctx.veic?.dentro},olha:l=>ctx.veic.olha(l),quieto:{x:0,y:0,quiet:true},filma(c,dt){if(ctx.veic?.dentro)ctx.veic.filma(c,dt)}},
    turmas:c=>Object.fromEntries(Object.keys(TIPOS).map(k=>[k,()=>bando(c,tinta,k,{most:leve?7:12,po:(p,D)=>po?.roda(p,5,2,.9*D.size,.8,mundo?.poCor??0xd8d8e4),tom:()=>{if(TIPOS[k].de==='robos')return [.95,.45,.16];const l=mundo?.bicho??[[.6,.9,.5]];return l[Math.floor(Math.random()*l.length)]}})]))}
  const jogo=play(ctx,quem.asset,quem)
  // Whoever turns up here is asked for by the place, not by the city's list.
  jogo.fight.state.enabled=false
  const luta=jogo.fight,F=luta.mundo,R=regras({F,luta,motor:jogo.motor,chao:(x,z)=>terra.chao(x,z),som,po,anel:(p,r,t,c)=>jogo.suit.ring(p,r,t,c,false,V(0,1,0)),topo:()=>mundo?.mar?0:1e9,secos:()=>secos(),cena,tinta,leve}),p=V()
  // What the great ones of the desert set rolling (bando-do-sertao.js).
  ctx.tick((t,dt)=>R.sertao.passo(Math.min(.05,dt??0)))
  // One of them, there. What is said in `o` goes over what it is by nature.
  function chama(tipo,x,z,o={}){
    const D=TIPOS[tipo],y=o.y??(jogo.motor.below(x,terra.chao(x,z)+9,z,30)?.y??terra.chao(x,z)),f=luta.recruit(p.set(x,y+(D.voa?1.6:0),z),null,!!D.big,tipo)
    Object.assign(f,{hp:D.hp,size:D.size,regra:R[tipo],guard:0,orbit:Math.random()*6.28,wait:.6+1.6*Math.random(),fly:false,mode:'stand',...(D.parado&&{boss:true,daze:-1e9}),...(D.chefe&&{boss:true,daze:0,nome:D.chefe,regra:R[tipo]??R.chefe}),...o});f.hpMax=f.hp
    const antes=o.fim,lata=D.de==='robos'||D.lata;f.fim=f=>{
      F.middle(f,p);F.flash(p,D.big||D.chefe?1.4:.9);som(lata?'estouro':'quebra');F.pop(p,lata?'CRASH!':D.agua?'BLUP!':'PLUFT!');jogo.suit.ring(p.clone(),D.size*2,.32,lata?[2.2,1.2,.4]:[1.2,1.4,2.2],false,V(0,0,1))
      if(D.agua)for(let i=0;i<(leve?5:16)*(D.chefe?2:1);i++)po?.solta(p.clone().add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(D.size*1.6)),V((Math.random()-.5)*3,1.5+Math.random()*2,(Math.random()-.5)*3),.10+.30*Math.random()**2,1.4+Math.random(),0xd8f8ff,{bolha:true,peso:-2.4,segura:1.7,de:.6})
      if(lata)jogo.suit.shatter?.(p.clone(),D.chefe?22:9,7,f.p.y)
      if(f.nome)F.barra(false);if(tipo==='trio')for(let i=0;i<3;i++){const w=i*2.1;chama('pingo',f.p.x+Math.sin(w),f.p.z+Math.cos(w),{y:f.p.y+1,tom:f.tom,grupo:f.grupo})}
      antes?.(f)
    }
    if(tipo==='casulo')f.solta??=f=>{const w=Math.random()*6.283,g=chama(mundo?.ninhada?mundo.ninhada[Math.floor(Math.random()*mundo.ninhada.length)]:Math.random()<.72?'pingo':'bicudo',f.p.x+Math.sin(w)*1.6,f.p.z+Math.cos(w)*1.6,{y:f.p.y+1.6});g.v.set(Math.sin(w)*4,5,Math.cos(w)*4);som('bolha')}
    return f
  }
  return {ctx,jogo,camera,S,uh,clima,tiques,chama,luta,set mundo(m){mundo=m},set secos(f){secos=f},get mundo(){return mundo},
    // All of them gone at once: somewhere else now.
    limpa(){for(const f of luta.foes)f.mode='gone';luta.foes.length=0;R.sertao.limpa();F.barra(false)}}
}
