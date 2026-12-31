// A room for a few of the family, each on their own phone: whoever opens it
// has the say, and the others come in. What this is about is no business of
// the room: it carries what it is given, and tells who is there.
//
// What must arrive goes by the sure pipe, or three times by the line, and is
// heard once; what is soon old goes any way it can, and of what comes late
// only the latest counts (`tipo.solto`).
import {linha as abreLinha} from './linha.js'
import {cano} from './cano.js'
import {pronto as limpaNome} from '../../nick.js'
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',codigo=()=>Array.from({length:5},()=>LETRAS[Math.floor(Math.random()*LETRAS.length)]).join(''),agora=()=>performance.now()
export const eCodigo=s=>/^[A-HJ-NP-Z2-9]{5}$/.test(s??'')
// How long a room is remembered, and how long somebody's silence is borne with.
const SOME=9000,PERDE=16000,ANUNCIA=2500

// `casa`: what kind of room it is, the name of its channels; `fala`: which way it speaks, that both ends must share;
// `vagas`: how many fit, whoever opened it included; `nome()`, `sobre()`: who this one is, and what else to tell of them;
// `ao`: {salas(), gente(), chega(m, id), caiu(why), sinal(on), aviso(text)}.
export function sala({palavra,casa,fala=1,vagas=4,nome,sobre=()=>({}),casas,ao={},linha=abreLinha,faz=cano,perde=PERDE}){
  const eu='j'+Math.random().toString(36).slice(2,9)
  let geral=null,abrindo=null,quarto=null,id=null,mestre=null,dono=false,fase='fora',n=0,fechada=false,tempo=0,semSinal=false,resposta=null,tentou=0,lista=0
  const salas=new Map(),gente=new Map(),canos=new Map(),vistos=new Map(),ultimas=new Map(),ouvido=new Map(),relogios=new Set(),CANAL=()=>casa+'-'+id
  const depois=(ms,f)=>{const t=setTimeout(()=>{relogios.delete(t);f()},ms);relogios.add(t)}
  // --- Those that are open ---------------------------------------------------------------------
  function ouveSalas(){
    if(geral||abrindo||fechada)return;abrindo=linha({word:palavra,channels:[casa],houses:casas,changed:()=>ao.salas?.(),hear(c,m){
      if(!m||typeof m!=='object'||m.de===eu||!eCodigo(m.s))return
      if(m.q==='sala'){const nova=!salas.has(m.s);salas.set(m.s,{id:m.s,de:String(m.de).slice(0,12),nome:limpaNome(m.a)||'Alguém',gente:Number.isFinite(m.g)?m.g:1,vagas:Number.isFinite(m.c)?m.c:vagas,fala:m.v,em:agora()});if(nova)ao.salas?.()}
      else if(m.q==='fecha'){if(salas.delete(m.s))ao.salas?.()}else if(m.q==='quem'&&dono&&id)anuncia()
    }}).then(l=>{abrindo=null;if(fechada){l.close();return}geral=l;let v=0;const q=()=>{if(fechada||geral!==l)return;if(l.ligada){l.send(casa,{q:'quem',s:'AAAAA',de:eu});if(dono)anuncia()}else if(++v<20)depois(500,q)};q()}).catch(()=>{abrindo=null})
  }
  function calaSalas(){geral?.close();geral=null;salas.clear()}
  const anuncia=()=>{if(dono&&id)geral?.send(casa,{q:'sala',s:id,de:eu,a:nome(),g:gente.size,c:vagas,v:fala})}
  // --- Sending -------------------------------------------------------------------------------------
  function pelaLinha(m,solto){const l=quarto,c=CANAL();if(!l)return;l.send(c,m);if(!solto)for(const t of [260,900])depois(t,()=>{if(quarto===l)l.send(c,m)})}
  function pra(q,m,solto=false){m={...m,de:eu,n:++n,pra:q};const c=canos.get(q);if(!(c?.vivo&&c.manda(m,solto)))pelaLinha(m,solto)}
  // To all: from who came in, to whoever opened it.
  function manda(m,{solto=false,menos=null}={}){
    // (By the line it reaches everybody: whoever it is not for is told so.)
    m={...m,de:eu,n:++n,...(menos&&{nao:menos})};if(!dono){const c=canos.get(mestre);if(!(c?.vivo&&c.manda(m,solto)))pelaLinha(m,solto);return}
    let falta=0;for(const q of gente.keys())if(q!==eu&&q!==menos){const c=canos.get(q);if(!(c?.vivo&&c.manda(m,solto)))falta++}if(falta)pelaLinha(m,solto)
  }
  // --- Hearing ----------------------------------------------------------------------------------------
  function chega(m,de=null){
    if(fechada||!m||typeof m!=='object'||typeof m.de!=='string'||m.de===eu||m.de.length>12||m.pra&&m.pra!==eu||m.nao===eu||!Number.isFinite(m.n))return;if(de&&dono&&m.de!==de)return
    let v=vistos.get(m.de);if(!v)vistos.set(m.de,v=new Set());if(v.has(m.n))return;v.add(m.n);if(v.size>500){let i=0;for(const x of v){v.delete(x);if(++i>200)break}}
    ouvido.set(m.de,agora());if(!dono&&m.de===mestre&&semSinal){semSinal=false;ao.sinal?.(true)}
    if(m.z){const k=m.de+m.q;if((ultimas.get(k)??0)>m.n)return;ultimas.set(k,m.n)}
    try{dono?comoDono(m):comoVisita(m)}catch(e){console.warn('Sala',m.q,e)}
  }
  async function entra(q){
    id=q;const l=await linha({word:palavra,channels:[casa+'-'+q],houses:casas,hear:(c,m)=>{if(id===q)chega(m)}});if(fechada||id!==q){l.close();return false}quarto=l
    for(let i=0;i<40&&!l.ligada;i++)await new Promise(f=>setTimeout(f,150));return l.ligada
  }
  const retrato=()=>({q:'sala',g:[...gente.values()].map(o=>[o.id,o.nome,o.sobre]),v:fala})
  function conta(){manda(retrato());anuncia();ao.gente?.()}
  function comoDono(m){
    const q=m.de;if(m.q==='oi'){
      if(m.v!==fala){pra(q,{q:'nao',p:'versao'});return}const novo=!gente.has(q);if(novo){if(gente.size>=vagas){pra(q,{q:'nao',p:'cheia'});return}gente.set(q,{id:q,nome:limpaNome(m.a)||'Alguém',sobre:m.o??{}});ao.aviso?.(gente.get(q).nome+' entrou!')}else{const g=gente.get(q);g.nome=limpaNome(m.a)||g.nome;g.sobre=m.o??{}}conta();return}
    if(m.q==='liga'){let c=canos.get(q);if(m.d?.t==='offer'){c?.fecha();c=novoCano(q,false)}c?.sinal(m.d);return}
    if(!gente.has(q)){if(m.q!=='tchau')pra(q,{q:'nao',p:'fora'},true);return}
    if(m.q==='tchau')some(q,'saiu');else if(m.q!=='to')ao.chega?.(m,q)
  }
  function some(q,como){const g=gente.get(q);if(!g)return;gente.delete(q);canos.get(q)?.fecha();canos.delete(q);ouvido.delete(q);ao.aviso?.(g.nome+(como==='saiu'?' saiu':' caiu'));ao.saiu?.(q);conta()}
  // Taken for gone, when they were only away (the phone in a pocket): they come in again, if there is room.
  let voltou=0
  function volta(){const t=agora();if(voltou&&t-voltou>9000){voltou=0;cai('Você caiu da nave.');return}if(!voltou)voltou=t;if(t-(oi??0)<1000)return;oi=t;quarto?.send(CANAL(),{q:'oi',de:eu,n:++n,a:nome(),o:sobre(),v:fala})}
  let oi=0
  function comoVisita(m){
    // (Of the lists of who is there, one that comes late says less than what is known.)
    if(m.q==='sala'){if(m.n<lista)return;lista=m.n;mestre=m.de;gente.clear();for(const [q,a,o] of m.g??[])gente.set(q,{id:q,nome:limpaNome(a)||'Alguém',sobre:o??{}});if(!gente.has(eu)){if(fase!=='batendo')volta();return}voltou=0;if(fase==='batendo'){fase='dentro';resposta?.(true);resposta=null;ligaCano()}ao.gente?.();return}
    if(m.q==='nao'&&fase==='dentro'&&m.p==='cheia'){cai('A nave encheu enquanto você tava fora.');return}
    if(m.q==='nao'&&fase==='batendo'){if(m.p!=='fora'){resposta?.(m.p);resposta=null}return}
    if(m.de!==mestre)return;if(m.q==='nao'){if(m.p==='fora')volta()}else if(m.q==='fecha')cai('Quem chamou saiu.');else if(m.q==='liga')canos.get(mestre)?.sinal(m.d);else if(fase==='dentro')ao.chega?.(m,m.de)
  }
  function novoCano(q,chama){const c=faz({chama,diz:d=>pra(q,{q:'liga',d}),ouve:m=>{if(canos.get(q)===c&&(!m.pra||m.pra===eu))chega(m,q)},mudou:v=>{ao.gente?.();if(!v&&!dono&&fase!=='fora')depois(4000,ligaCano)}});if(c)canos.set(q,c);return c}
  function ligaCano(){if(dono||fechada||fase==='fora'||!mestre||canos.get(mestre)?.vivo||tentou>4)return;tentou++;canos.get(mestre)?.fecha();novoCano(mestre,true);depois(9000,()=>{if(!canos.get(mestre)?.vivo)ligaCano()})}
  function cai(t){if(fase==='fora')return;larga();ao.caiu?.(t)}
  const ritmo=setInterval(()=>{
    if(fechada)return;const t=agora();let foi=false;for(const [k,s] of salas)if(t-s.em>SOME){salas.delete(k);foi=true}if(foi)ao.salas?.();if(!id)return
    if(dono){if(t-tempo>ANUNCIA){tempo=t;anuncia();if(gente.size>1)manda(retrato(),{solto:true})}for(const q of [...gente.keys()])if(q!==eu&&t-(ouvido.get(q)??t)>perde)some(q,'caiu')}
    else if(fase==='dentro'){if(t-tempo>1800){tempo=t;manda({q:'to'},{solto:true})}const d=t-(ouvido.get(mestre)??t);if(d>4500&&!semSinal){semSinal=true;ao.sinal?.(false)}if(d>26000)cai('Sem sinal de quem chamou.')}
  },900)
  function larga(){
    const l=quarto,c=[...canos.values()];if(id){const m=dono?{q:'fecha'}:mestre&&fase!=='batendo'?{q:'tchau'}:null,canal=CANAL();if(m){const x={...m,de:eu,n:++n};for(const o of c)o.manda(x);l?.send(canal,x);for(const t of dono?[260,800]:[160,380])setTimeout(()=>l?.send(canal,x),t)}if(dono)geral?.send(casa,{q:'fecha',s:id,de:eu})}
    quarto=null;if(l||c.length)setTimeout(()=>{l?.close();for(const x of c)x.fecha()},dono?1200:500);id=null;mestre=null;dono=false;fase='fora';tentou=0;lista=0;semSinal=false;gente.clear();canos.clear();vistos.clear();ultimas.clear();ouvido.clear();resposta?.(false);resposta=null
  }
  return {eu,salas,gente,ouveSalas,calaSalas,larga,manda,pra,get id(){return id},get dono(){return dono},get mestre(){return mestre},get on(){return !!id&&(dono||fase==='dentro')},get ouvindo(){return !!geral},get ligada(){return !!(geral?.ligada||quarto?.ligada)},
    // Whether all of them are straight on: then more can be said.
    get direto(){return dono?[...gente.keys()].every(q=>q===eu||canos.get(q)?.vivo):!!canos.get(mestre)?.vivo},
    async abre(){larga();dono=true;fase='dentro';const q=codigo();gente.set(eu,{id:eu,nome:nome(),sobre:sobre()});ouveSalas();const ok=await entra(q);if(ok){anuncia();ao.gente?.()}else if(id===q)larga();return ok?q:null},
    // Knocks at one: true, or why not.
    async bate(q){larga();fase='batendo';if(!await entra(q)){larga();return 'rede'}const r=await new Promise(f=>{resposta=f;let v=0;const oi=()=>{if(resposta!==f)return;if(++v>9){resposta=null;f('ninguem');return}quarto?.send(CANAL(),{q:'oi',de:eu,n:++n,a:nome(),o:sobre(),v:fala});depois(1100,oi)};oi()});if(r!==true)larga();return r},
    // What there is to tell of this one has changed.
    renova(){if(!id)return;if(dono){const g=gente.get(eu);g.nome=nome();g.sobre=sobre();conta()}else if(fase==='dentro')manda({q:'oi',a:nome(),o:sobre(),v:fala})},
    fim(){larga();fechada=true;clearInterval(ritmo);calaSalas();for(const t of relogios)clearTimeout(t)}}
}
