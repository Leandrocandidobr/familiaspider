// Noah and Jeremy themselves, at Porto Estrela: in their corner (clube.js), in a capsule that is adrift (resgate.js),
// or wherever Jeremy has hidden. They are of the family, with bodies like theirs (heroi/), so each is fetched only when
// somebody is about to see him. João Reis and Magna (donos.js) are fetched and stand there in the same way. Whoever is being played is not there a second time.
import * as T from 'three'
import {makePlayer} from '../player/index.js'
import {mandaAntes} from '../render/aosPoucos.js'
import {solto as livre} from '../game/libertos.js'
import {CADETES,CANTOS,CLUBE,esconde} from './clube.js'
import {DONOS} from './donos.js'
import {VAGA,cascoDaCapsula} from './resgate.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,exp,min,max,hypot,atan2,floor,random,PI}=Math,volta=a=>atan2(sin(a),cos(a))
// What Jeremy says until somebody has brought Noah home.
const CADE_O_NOAH=['O Noah foi testar a cápsula nova e não voltou! Eu falei pra ele botar combustível. Eu falei!','Tô ouvindo o rádio do Noah daqui. Ele tá cantando. Então tá bem.']

// `outro(id)`: another one's body, as `corpos` gives it (colegas.js); `vila`: the places of this world, to know the port
// by; `luta()`: who writes a word on the air (game/brawl).
export function cadetes({cena,tinta,u,uh,renderer,leve,po,som,painel,vila,outro,luta}){
  const eles=new Map(),a=V(),b=V(),olhar=V();let t=0,fila=Promise.resolve(),jogo=null,noah=null,casco=null,chamou=4
  for(const [id,c] of Object.entries({...CADETES,...DONOS}))eles.set(id,{id,c,ator:null,vindo:false,quer:false,novo:true,p:V(),yaw:0,antes:V(),ato:'',tato:0,oi:false,festa:0,danca:6+6*random(),foge:null,some:false,
    acao:{velocity:V(),anchor:null,runWall:null,wall:null,mode:'ground',age:0,hand:0,touchdown:Infinity,clearance:0,catchAge:Infinity,releaseAge:Infinity},pose:{kind:'lider',u:.5,side:1,aim:V(0,0,1),w:1,phase:random()*5}})
  const casa=id=>vila.acha('porto')?.gente.find(g=>g.quem===id)??null,porto=()=>{const v=vila.acha('porto');return v?.feito?v:null}
  const diz=(o,texto,alto=1.95)=>luta()?.pop(a.copy(o.p).setY(o.p.y+alto*(o.ator?.tall??.9)),texto)
  // --- Fetched, and let go of -------------------------------------------------------------------------
  function busca(o){
    if(o.ator||o.vindo||!outro)return;o.vindo=true
    fila=fila.then(async()=>{if(!o.quer)return;const d=await outro(o.id);if(!o.quer||!d)return;const c=makePlayer(d.asset,uh,d.look,d.sewn);await mandaAntes({renderer},c.root);if(!o.quer)return;o.ator=c;o.novo=true;c.root.visible=false;marca(c.root);cena.add(c.root)}).catch(e=>console.warn('Cadete',o.id,e)).finally(()=>{o.vindo=false})
  }
  function tira(o){if(o.ator){o.ator.root.removeFromParent();o.ator=null}}
  function solta(){for(const o of eles.values()){o.quer=false;o.oi=false;tira(o)}if(casco){casco.solta();casco=null}jogo=null;noah=null}
  // --- What they do ---------------------------------------------------------------------------------------
  // `ato`: one of the gestures of heroi/golpes.js, or nothing: standing there as anybody does.
  const faz=(o,ato,s=0)=>{if(o.ato!==ato){o.ato=ato;o.tato=0}if(s)o.festa=s}
  // Up on the pack, that way, and out of sight in a puff.
  function foge(o,x,z,fim){o.foge={t:0,de:o.p.clone(),w:atan2(x-o.p.x,z-o.p.z),fim};o.festa=0;som('liga');diz(o,['FUI!','TCHAU!','VUUUM!','ATÉ JÁ!'][floor(random()*4)])}
  function noAr(o,dt){
    const f=o.foge;f.t+=dt;const s=f.t;o.yaw+=volta(f.w-o.yaw)*(1-exp(-dt*9));o.p.set(f.de.x+sin(f.w)*(2*s+8*s*s),f.de.y+3*s+7.5*s*s,f.de.z+cos(f.w)*(2*s+8*s*s));o.ato='voo'
    if(random()<dt*(leve?14:44))po?.solta(a.copy(o.p).setY(o.p.y+.5).clone(),V((random()-.5)*2,-7,(random()-.5)*2),.55,.5,random()<.5?0xffd890:0xe4ecf6,{brasa:random()<.5})
    if(s>1.55){po?.roda(a.copy(o.p).clone(),leve?5:12,4,1.2,.7,0xe4ecf6);o.foge=null;o.some=true;f.fim?.()}
  }
  // At home: whoever comes near is looked at, and greeted once.
  function emCasa(o,g,eu,dt,conversa){
    const d=eu?hypot(eu.x-o.p.x,eu.z-o.p.z):1e9;let quer=g.yaw0;if(d<11)quer=atan2(eu.x-o.p.x,eu.z-o.p.z)
    o.yaw+=volta(quer-o.yaw)*(1-exp(-dt*5));if(d>26)o.oi=false
    if(o.festa>0){o.festa-=dt;faz(o,'viva');if(o.festa<=0)faz(o,'');return}
    if(d<9&&!o.oi){o.oi=true;faz(o,'viva',1.5);diz(o,DONOS[o.id]?['OPA!','CHEGA MAIS!','BEM-VINDO!'][floor(random()*3)]:livre(o.id)?['OI!','E AÍ!','OPA!'][floor(random()*3)]:'OI!');return}
    if(conversa&&d<4)return faz(o,'conversa');if(o.id==='noah'||DONOS[o.id])return faz(o,d<11?'':'lider')
    o.danca-=dt;if(o.danca<-5)o.danca=10+9*random();faz(o,o.danca<0&&d>5?'danca':'')
  }
  // --- Hide and seek: the rules are in clube.js, this is he who hides -------------------------------------
  const onde=c=>{const v=vila.acha('porto');return b.set((v?.x??0)+c.x,c.em??0,(v?.z??0)+c.z)}
  function brinca(){
    const o=eles.get('jeremy'),s=esconde(),j=jogo={s,o,conta:4,fala:0};o.quer=true;busca(o);o.festa=0;o.some=false
    const proximo=()=>s.canto
    foge(o,onde(proximo()).x,b.z)
    return {get s(){return s},larga(venceu){if(jogo!==j)return;jogo=null;o.festa=0;const g=casa('jeremy');if(venceu&&!o.some&&g)foge(o,g.x,g.z);else{o.some=false;o.foge=null}},
      // Tells what to write over the picture: {texto, k, fim}; `alvo`, when he may be shown.
      passo(dt,eu){
        if(s.fase==='conta'){const n=max(0,3-floor(s.t));if(n!==j.conta&&n){j.conta=n;som('bip');painel.letreiro(String(n),'Não vale espiar!',.8)}}
        const canto=s.canto,q=onde(canto),r=s.passo(dt,eu,q)
        if(r==='esconde'){o.some=false;o.foge=null;o.p.copy(onde(s.canto));o.novo=true;o.yaw=random()*6.283;som('alerta');painel.letreiro(s.n?'De novo!':'Lá vou eu!','Fique de olho no quente e frio',2.2)}
        else if(r==='risada'){if(s.d<60)som('risada');if(s.d<30)diz(o,['HIHIHI!','HEHE!','PSIU!'][floor(random()*3)],1.5)}
        else if(r==='dica'){som('radio');painel.diz('Jeremy: “'+s.canto.dica+'”',4.6)}
        else if(r==='mostra')painel.diz('Jeremy: “Tá bom, tá bom... eu dou uma dica: olha a marca!”',4)
        else if(r==='achou'){som('descobre');po?.roda(a.copy(q).setY(q.y+1).clone(),leve?6:14,4,.8,.8,0xffe08a);faz(o,'viva',9);diz(o,s.n>=s.total?'VOCÊ VENCEU!':['ME ACHOU!','AAAH!','COMO ASSIM?!'][floor(random()*3)]);painel.letreiro('Achou!',s.n+' de '+s.total,1.8)}
        else if(r==='fim')return {fim:true}
        // Found: a moment to be glad, and off to the next one.
        if(s.fase==='achou'&&s.n<s.total&&s.t>1.05&&!o.foge&&!o.some){const c=s.depois();foge(o,onde(c).x,b.z)}
        return {texto:s.fase==='conta'?'Contando...':s.fase==='achou'?'Achou! '+s.n+'/'+s.total:s.grau[1]+' · '+s.n+'/'+s.total,k:s.fase==='procura'?s.grau[2]:s.fase==='achou'?1:0}
      },
      get alvo(){return s.fase==='procura'&&s.mostra?[o.p.x,o.p.y+2.2,o.p.z]:null}}
  }
  // --- Each frame --------------------------------------------------------------------------------------------
  // `m`: the world they are at; `eu`: whoever is on foot; `quem`: who that is; `conversa`: somebody is talking.
  function passo(dt,{aqui,eu,quem,camera,conversa}){
    t+=dt;const v=aqui?porto():null;if(!v){if(casco||[...eles.values()].some(o=>o.ator))solta();return}
    // The capsule that came home stands by their corner for good.
    const estacionada=livre('noah')&&!noah;if(estacionada!==!!casco){if(casco){casco.solta();casco=null}else if(eu){casco=cascoDaCapsula({tinta,u});casco.g.position.set(v.x+VAGA.x,VAGA.y+.26,v.z+VAGA.z);casco.g.rotation.y=-PI/4;cena.add(casco.g)}}
    for(const o of eles.values()){
      const g=casa(o.id);if(!g)continue;const brincando=jogo?.o===o,preso=o.id==='noah'&&noah,ha=quem!==o.id&&(o.id!=='noah'||livre('noah')||preso);if(quem===o.id&&brincando)jogo=null
      // Not to be spoken to where he is not.
      g.fora=!ha||!!brincando||!!preso;if(o.id==='jeremy')g.falas=livre('noah')?o.c.falas:CADE_O_NOAH
      if(!brincando&&!preso){o.some=false;if(!o.foge)o.p.set(g.x,g.y,g.z)}
      if(preso)o.p.copy(noah.p);const olho=eu??camera?.position,d=olho?olho.distanceTo(o.p):1e9,longe=leve?52:96
      o.quer=ha&&(!!brincando||(preso?d<1100:!!eu&&d<longe*(o.ator?1.3:1)));if(o.quer)busca(o);else if(!o.vindo)tira(o)
      const c=o.ator;if(o.foge)noAr(o,dt);if(!c)continue
      c.root.visible=!o.some&&d<(preso?380:longe*1.4);if(!c.root.visible||!(dt>0)){o.novo=true;continue}
      // --- Where he stands, and what he is at ---
      if(preso){c.root.position.copy(noah.p).add(a.set(0,-.78,.05).applyQuaternion(noah.q));c.root.quaternion.copy(noah.q);faz(o,d<130?'viva':'')}
      else{
        if(!brincando)emCasa(o,g,eu,dt,conversa)
        else if(!o.foge){
          // Hiding, he crouches, and peeps at whoever comes close; found, he cheers.
          const q=eu?hypot(eu.x-o.p.x,eu.z-o.p.z):1e9;if(o.festa>0){o.festa-=dt;faz(o,'viva')}else faz(o,'agacha');if(q<16&&q>.4)o.yaw+=volta(atan2(eu.x-o.p.x,eu.z-o.p.z)-o.yaw)*(1-exp(-dt*4))
        }
        c.root.position.copy(o.p);c.root.rotation.set(0,o.yaw,0)
      }
      if(o.novo)o.antes.copy(c.root.position);const m=o.acao;m.velocity.copy(c.root.position).sub(o.antes).divideScalar(max(dt,1e-3));if(preso||m.velocity.lengthSq()>4e3)m.velocity.set(0,0,0);o.antes.copy(c.root.position);const modo=o.foge?'air':'ground';if(m.mode!==modo){m.mode=modo;m.age=0}else m.age+=dt
      // Far off on a weak phone, every other frame will do.
      o.conta=(o.conta??0)+1;if(leve&&d>9&&!o.foge&&o.conta%2)continue;const passa=leve&&d>9&&!o.foge?dt*2:dt
      o.tato+=passa;const P=o.pose;if(o.ato){P.kind=o.ato;P.u=o.ato==='agacha'?.15:.5;P.w=1;P.phase=o.ato==='voo'?0:P.phase;P.aim.set(sin(o.yaw),0,cos(o.yaw));c.blow=P}else c.blow=null
      c.olhar=eu&&d<14&&!preso?olhar.set(eu.x,eu.y+1.3,eu.z):null;c.ante?.(camera?.position);c.update(t,passa,0,o.novo,m);o.novo=false
    }
    // Until somebody has come up to them, Jeremy calls out.
    const j=eles.get('jeremy'),q=eu&&!jogo&&quem!=='jeremy'&&!livre('jeremy')?hypot(eu.x-j.p.x,eu.z-j.p.z):0;if(q>12&&q<62&&(chamou-=dt)<0){chamou=7+4*random();diz(j,['EI!','AQUI!','PSIU! AQUI!'][floor(random()*3)]);if(j.ator)faz(j,'viva',1.6)}
  }
  return {passo,brinca,solta,
    // Noah in his capsule, for as long as it is out there (guerra.js).
    embarca(c){noah=c},desembarca(){noah=null;const o=eles.get('noah');o.foge=null;o.novo=true;faz(o,'viva',5)},
    // Somebody has just joined them.
    entrou(id){for(const o of eles.values())if(o.id===id||id==='noah')faz(o,'viva',5)},
    get jogando(){return !!jogo},quem:id=>eles.get(id),onde:id=>eles.get(id)?.p}
}
export {CLUBE,CANTOS}
