// President Strike with the family: whoever opens a room, and whoever comes
// into it. Each phone moves its own player and says where it is; the one that
// opened the room moves the bots as well, and keeps the clock and the rounds.
// Who shoots decides what was hit, whoever was hit takes the damage and says
// when they are out. What is said goes straight from phone to phone where that
// can be (WebRTC), and through the family's line (junto/linha.js) where not;
// that line is also how the phones find each other.
import {linha as abreLinha} from '../game/junto/linha.js'
import {ARMAS} from './armas.js'
import {doTime,porId} from './elenco.js'
import {ALTO,BAIXO} from './fisica.js'
import {OLHO,OLHO_BAIXO,TEMPO,GANHO} from './jogo.js'
import {pronto as limpaNome} from '../nick.js'
const {min,max,abs,hypot,exp,PI}=Math
export const FALA=2 // what this one speaks: another number does not understand it
const CASA='ps',MAOS=[...Object.keys(ARMAS),'bomba'],FASES=['espera','compra','joga','fim','acabou'],ONDE=[null,'mao','chao','plantada','limpa','estourou']
const UMA={sala:'s',e:'e',mundo:'m',comeca:'f',volta:'f'},SOME=9000,ANUNCIA=2500,VAGAS=5,agora=()=>performance.now()
const d1=x=>Math.round(x*10)/10,d2=x=>Math.round(x*100)/100,d3=x=>Math.round(x*1000)/1000,volta=a=>a>PI?a-2*PI:a<-PI?a+2*PI:a
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',codigo=()=>Array.from({length:5},()=>LETRAS[Math.floor(Math.random()*LETRAS.length)]).join('')
export const eCodigo=s=>/^[A-HJ-NP-Z2-9]{5}$/.test(s??'')
const num=(x,ruim=0)=>Number.isFinite(x)?x:ruim

// --- Straight from one phone to another ----------------------------------------------------
// Two pipes: one where all arrives, in order, and one for what is soon old.
// Whoever came in calls; both ends are told through the line, each once.
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]
export function cano({chama,diz,ouve,mudou}){
  if(typeof RTCPeerConnection==='undefined')return null
  let pc;try{pc=new RTCPeerConnection({iceServers:ICE})}catch{return null}
  let certo=null,leve=null,vivo=false,morto=false
  const v=()=>{const q=!morto&&certo?.readyState==='open';if(q!==vivo){vivo=q;mudou(q)}}
  const arma=c=>{c.onmessage=e=>{try{ouve(JSON.parse(e.data))}catch{/* Not ours. */}};c.onopen=c.onclose=v;return c}
  // All that is known of the ways here, in one message.
  const junta=()=>new Promise(f=>{if(pc.iceGatheringState==='complete')return f();const t=setTimeout(f,1400);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);f()}})})
  const conta=async()=>{await junta();if(!morto)diz({t:pc.localDescription.type,s:pc.localDescription.sdp})}
  if(chama){certo=arma(pc.createDataChannel('c'));leve=arma(pc.createDataChannel('l',{ordered:false,maxRetransmits:0}));pc.createOffer().then(o=>pc.setLocalDescription(o)).then(conta).catch(()=>{})}
  else pc.ondatachannel=e=>{const c=arma(e.channel);if(c.label==='c')certo=c;else leve=c;v()}
  pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)){if(vivo){vivo=false;mudou(false)}}}
  return {
    get vivo(){return vivo},
    async sinal(d){try{await pc.setRemoteDescription({type:d.t,sdp:d.s});if(d.t==='offer'){await pc.setLocalDescription(await pc.createAnswer());await conta()}}catch{/* By the line, then. */}},
    manda(m,solto){const c=solto&&leve?.readyState==='open'?leve:certo;if(c?.readyState!=='open'||solto&&c.bufferedAmount>40000)return false;try{c.send(JSON.stringify(m));return true}catch{return false}},
    fecha(){morto=true;vivo=false;try{pc.close()}catch{/* Gone. */}}
  }
}

// `ao`: {salas(), sala(), comeca(escolha), caiu(why), sinal(on), fala(p,tipo,i), aviso(text)}
export function rede({palavra,nome,casas,ao={},linha=abreLinha,faz=cano}){
  const eu='j'+Math.random().toString(36).slice(2,9)
  let geral=null,quarto=null,sala=null,mestre=null,dono=false,fase='fora',escolha=null,n=0,fechada=false,G=null,surdo=false,tempo=0,batida=0,vez=0,errado=0,bombaErrada=0,ultimo=null,esperaMundo=null,semSinal=false
  const salas=new Map(),gente=new Map(),canos=new Map(),vistos=new Map(),ultimas=new Map(),ouvido=new Map(),prontos=new Set(),relogios=new Set()
  const depois=(ms,f)=>{const t=setTimeout(()=>{relogios.delete(t);f()},ms);relogios.add(t)}

  // --- The rooms that are open ---------------------------------------------------------------
  let abrindo=null
  function ouveSalas(){
    if(geral||abrindo||fechada)return;abrindo=linha({word:palavra,channels:[CASA],houses:casas,changed:()=>ao.salas?.(),hear(c,m){
      if(!m||typeof m!=='object'||m.de===eu||!eCodigo(m.s))return
      if(m.q==='sala'){const nova=!salas.has(m.s);salas.set(m.s,{id:m.s,de:String(m.de).slice(0,12),nome:limpaNome(m.a)||'Alguém',mapa:String(m.m).slice(0,20),modo:m.o==='mata'?'mata':'bomba',gente:num(m.g,1),jogando:!!m.j,fala:m.v,em:agora()});if(nova)ao.salas?.()}
      else if(m.q==='fecha'){if(salas.delete(m.s))ao.salas?.()}
      else if(m.q==='quem'&&dono&&sala)anuncia()
    }}).then(l=>{abrindo=null;if(fechada){l.close();return}geral=l;let v=0;const q=()=>{if(fechada||geral!==l)return;if(l.ligada){l.send(CASA,{q:'quem',s:'AAAAA',de:eu});if(dono)anuncia()}else if(++v<20)depois(500,q)};q()}).catch(()=>{abrindo=null})
  }
  function calaSalas(){geral?.close();geral=null;salas.clear()}
  function anuncia(){if(dono&&sala)geral?.send(CASA,{q:'sala',s:sala,de:eu,a:nome(),m:escolha.mapa,o:escolha.modo,g:gente.size,j:fase==='jogo'?1:0,v:FALA})}

  // --- Sending ----------------------------------------------------------------------------------
  const CANAL=()=>'ps-'+sala
  // Through the line, what must arrive goes three times: the same one is heard once.
  function pelaLinha(m,solto){const l=quarto,c=CANAL();if(!l)return;l.send(c,m);if(!solto)for(const t of [260,900])depois(t,()=>{if(quarto===l)l.send(c,m)})}
  function pra(id,m,solto=false){m.de??=eu;m.n??=++n;m.pra=id;const c=canos.get(id);if(!(c?.vivo&&c.manda(m,solto)))pelaLinha(m,solto)}
  function todos(m,solto=false,menos=null){
    m.de??=eu;m.n??=++n
    if(!dono){const c=canos.get(mestre);if(!(c?.vivo&&c.manda(m,solto)))pelaLinha(m,solto);return}
    let falta=0;for(const id of gente.keys())if(id!==eu&&id!==menos){const c=canos.get(id);if(!(c?.vivo&&c.manda(m,solto)))falta++}
    if(falta)pelaLinha(m,solto)
  }

  // --- Hearing ----------------------------------------------------------------------------------
  function chega(m,de=null){
    if(fechada||!m||typeof m!=='object'||typeof m.de!=='string'||m.de===eu||m.de.length>12||m.pra&&m.pra!==eu||!Number.isFinite(m.n))return
    if(de&&dono&&m.de!==de)return
    let v=vistos.get(m.de);if(!v)vistos.set(m.de,v=new Set());if(v.has(m.n))return;v.add(m.n);if(v.size>500){let i=0;for(const x of v){v.delete(x);if(++i>200)break}}
    ouvido.set(m.de,agora());if(!dono&&m.de===mestre&&semSinal){semSinal=false;ao.sinal?.(true)}
    // Through the line the old may come after the new: of these only the latest counts.
    const q=UMA[m.q];if(q){const k=m.de+q;if((ultimas.get(k)??0)>m.n)return;ultimas.set(k,m.n)}
    try{dono?comoDono(m):comoVisita(m)}catch(e){console.warn('Rede',m.q,e)}
  }
  async function entraNoQuarto(id){
    sala=id;const l=await linha({word:palavra,channels:['ps-'+id],houses:casas,hear:(c,m)=>{if(sala===id)chega(m)}});if(fechada||sala!==id){l.close();return false}quarto=l
    for(let i=0;i<40&&!l.ligada;i++)await new Promise(f=>setTimeout(f,150));return l.ligada
  }

  // --- The room, by who opened it ------------------------------------------------------------------
  // Everyone in a place of their own: another president where one is taken.
  function poe(id,q={}){
    const g=gente.get(id);if(!g)return;const L=[...gente.values()].filter(o=>o.id!==id),cabe=t=>L.filter(o=>o.time===t).length<VAGAS
    let t=q.time===0||q.time===1?q.time:g.time??(L.filter(o=>o.time===0).length>L.filter(o=>o.time===1).length?1:0);if(!cabe(t))t=1-t
    const livres=doTime(t).filter(h=>!L.some(o=>o.heroi===h.id)),quer=[q.heroi,g.heroi].find(h=>livres.some(l=>l.id===h));g.time=t;g.heroi=quer??livres[Math.floor(Math.random()*livres.length)]?.id
  }
  const retrato=()=>({q:'sala',e:escolha,g:[...gente.values()].map(o=>[o.id,o.nome,o.time,o.heroi]),f:fase,v:FALA})
  function conta(){todos(retrato());anuncia();ao.sala?.()}
  function comoDono(m){
    const id=m.de
    if(m.q==='oi'){
      if(m.v!==FALA){pra(id,{q:'nao',p:'versao'});return}
      const novo=!gente.has(id);if(novo){if(gente.size>=2*VAGAS){pra(id,{q:'nao',p:'cheia'});return}gente.set(id,{id,nome:limpaNome(m.a)||'Alguém',time:null,heroi:null});poe(id,{time:m.t,heroi:m.h});ao.aviso?.(gente.get(id).nome+' entrou na sala!')}
      conta();return
    }
    if(m.q==='liga'){let c=canos.get(id);if(m.d?.t==='offer'){c?.fecha();c=novoCano(id,false)}c?.sinal(m.d);return}
    if(!gente.has(id)){if(m.q!=='tchau')pra(id,{q:'nao',p:'fora'},true);return}
    if(m.q==='quero'){const g=gente.get(id);if(fase==='jogo'&&G){const p=G.acha(id);if(p&&(p.time!==m.t||p.heroi!==m.h)){saiDoJogo(id);poe(id,{time:m.t,heroi:m.h});entraEmJogo(g)}}else poe(id,{time:m.t,heroi:m.h});conta()}
    else if(m.q==='tchau')perde(id,'saiu')
    else if(m.q==='pronto'){prontos.add(id);if(G){if(!G.acha(id))entraEmJogo(gente.get(id));pra(id,mundo())}}
    else if(m.q==='pede'){if(G)pra(id,mundo())}
    else if(m.q==='comprei'){const p=G?.acha(id);if(p)G.pronto(p)}
    else if(m.q==='e'){if(G)for(const s of m.p??[])if(s[0]===id)recebe(s)}
    else if(G&&FEITOS[m.q]){ // what they did: here, and to the others
      if(m.q==='leva'){const o=G.acha(m.o);if(o&&!o.meu)pra(o.id,{...m});else if(o)aplica(m);return}
      todos({...m},false,id);aplica(m)
    }
  }
  function perde(id,como){
    const g=gente.get(id);if(!g)return;gente.delete(id);prontos.delete(id);canos.get(id)?.fecha();canos.delete(id);ouvido.delete(id)
    if(fase==='jogo'&&G)saiDoJogo(id,g);ao.aviso?.(g.nome+(como==='saiu'?' saiu':' caiu'));conta()
  }
  // Someone comes into a match under way: in place of the bot who was that president.
  function entraEmJogo(g){const b=G.jogadores.find(p=>p.heroi===g.heroi&&p.id!==g.id);if(b?.bot){surdo=false;G.sai(b.id);todos({q:'sai',p:b.id})}const p=G.entra({...g,bot:false,meu:false});p.vivo=false;todos({q:'entra',p:[g.id,g.nome,g.time,g.heroi,0]});G.confere()}
  function saiDoJogo(id,g=gente.get(id)){
    G.sai(id);todos({q:'sai',p:id});if(!g||G.jogadores.some(p=>p.heroi===g.heroi))return
    const h=porId[g.heroi],p=G.entra({id:h.id,nome:h.nome,time:h.time,heroi:h.id,bot:true});if(G.modo==='bomba'&&G.fase!=='espera')p.vivo=false;todos({q:'entra',p:[h.id,h.nome,h.time,h.id,1]});G.confere()
  }

  // --- The room, by who came into it ------------------------------------------------------------------
  function comoVisita(m){
    const seu=m.de===mestre
    if(m.q==='sala'){
      mestre=m.de;escolha=m.e;gente.clear();for(const [id,a,t,h] of m.g??[])if(porId[h])gente.set(id,{id,nome:limpaNome(a)||'Alguém',time:t?1:0,heroi:h});jogando=m.f==='jogo';if(!gente.has(eu)){if(fase!=='batendo')cai('Você caiu da sala.',true);return}if(fase==='batendo'){fase='sala';resposta?.(true);resposta=null;ligaCano()}
      ao.sala?.();return
    }
    if(!seu&&!(G&&FEITOS[m.q]&&!DELE.has(m.q)))return
    if(m.q==='nao'){if(m.p==='fora'){if(fase!=='batendo')cai('Você caiu da sala.',true)}else{resposta?.(m.p);resposta=null}}
    else if(m.q==='fecha')cai('Quem abriu a sala saiu.')
    else if(m.q==='liga')canos.get(mestre)?.sinal(m.d)
    else if(m.q==='comeca'){if(gente.has(eu)){escolha=m.e;fase='jogo';solta();const g=gente.get(eu);ao.comeca?.({...m.e,time:g.time,heroi:g.heroi})}}
    else if(m.q==='volta'){fase='sala';solta();ao.volta?.()}
    else if(m.q==='mundo'){ultimo=m;if(esperaMundo){esperaMundo();esperaMundo=null}else if(G)poeMundo(m)}
    else if(m.q==='e'){if(G){for(const s of m.p??[])recebe(s);if(m.g)acerta(m.g)}}
    else if(G&&FEITOS[m.q])aplica(m)
  }
  let resposta=null,jogando=false
  function novoCano(id,chama){const c=faz({chama,diz:d=>pra(id,{q:'liga',d}),ouve:m=>{if(canos.get(id)===c&&(!m.pra||m.pra===eu))chega(m,id)},mudou:v=>{ao.sala?.();if(!v&&!dono&&fase!=='fora')depois(4000,ligaCano)}});if(c)canos.set(id,c);return c}
  let tentou=0
  function ligaCano(){if(dono||fechada||fase==='fora'||!mestre||canos.get(mestre)?.vivo||tentou>4)return;tentou++;canos.get(mestre)?.fecha();novoCano(mestre,true);depois(9000,()=>{if(!canos.get(mestre)?.vivo)ligaCano()})}
  // Out of the room without having asked for it. What still comes from one that
  // was left is nobody's business any more.
  function cai(t,denovo=false){if(fase==='fora')return;const s=sala;larga();ao.caiu?.(t,denovo?s:null)}

  // --- Now and then ------------------------------------------------------------------------------------------
  const ritmo=setInterval(()=>{
    if(fechada)return;const t=agora();let foi=false;for(const [k,s] of salas)if(t-s.em>SOME){salas.delete(k);foi=true}if(foi)ao.salas?.()
    if(!sala)return
    if(dono){if(t-tempo>ANUNCIA){tempo=t;anuncia();if(fase!=='jogo'&&gente.size>1)todos(retrato(),true)}for(const id of [...gente.keys()])if(id!==eu&&t-(ouvido.get(id)??t)>SOME*(fase==='jogo'&&!prontos.has(id)?4:1))perde(id,'caiu')}
    else if(fase!=='fora'&&fase!=='batendo'){if(t-tempo>1800){tempo=t;todos({q:'to'},true)}const d=t-(ouvido.get(mestre)??t);if(d>4500&&!semSinal){semSinal=true;ao.sinal?.(false)}if(d>26000)cai('Sem sinal de quem abriu a sala.')}
  },900)

  // --- In a match ---------------------------------------------------------------------------------------------
  const FEITOS={},DELE=new Set(['rodada','vale','acabou','terminou','explodiu','entra','sai'])
  const acha=id=>G.acha(id)
  // What is told by another phone is done here without being told again.
  function aplica(m){surdo=true;try{FEITOS[m.q](m)}finally{surdo=false}}
  const conta_=(q,d)=>{if(!surdo&&G&&fase==='jogo')todos({q,...d})}
  function solta(){G=null;prontos.clear();ultimo=null;errado=bombaErrada=0}
  function liga(g){
    G=g;if(dono)fase='jogo'
    const meu=p=>p?.meu,o=(q,f)=>g.ouve(q,d=>{if(G===g)f(d)})
    o('acerto',({o,por,dano,gasta,arma,parte,x,y,z,dx,dz})=>{if(!surdo&&!o.meu&&por?.meu){const m={q:'leva',o:o.id,por:por.id,dano,gasta,arma,parte,x:d2(x),y:d2(y),z:d2(z),dx:d2(dx),dz:d2(dz)};dono?pra(o.id,m):todos(m)}})
    o('pintou',({o,por,arma,cabeca,ajuda,dx,dz})=>{if(meu(o))conta_('pintou',{o:o.id,por:por?.id??null,arma,cabeca:cabeca?1:0,ajuda:ajuda?.id??null,dx:d2(dx??0),dz:d2(dz??0)})})
    o('golpe',({p,forte,o,h})=>{if(meu(p))conta_('golpe',{p:p.id,forte:forte?1:0,o:o?.id??null,h:h?[h.x,h.y,h.z,h.nx,h.ny,h.nz].map(d2):null})})
    o('joga',({p,o})=>{if(meu(p))conta_('joga',{p:p.id,o:[o.id,o.q,...[o.x,o.y,o.z,o.vx,o.vy,o.vz].map(d2)]})})
    o('larga',({q,o,p,x,y,z})=>{if(meu(p))conta_('larga',o?{p:p.id,o:[o.id,o.arma,o.balas,o.guardadas,d2(o.x),d2(o.y),d2(o.z)]}:{p:p.id,b:[d2(x),d2(y),d2(z)]});void q})
    o('pega',({p,o})=>{if(meu(p))conta_('pega',{p:p.id,o:o.id})})
    o('pegaBomba',({p})=>{if(meu(p))conta_('pegaBomba',{p:p.id})})
    o('plantou',({p,x,y,z})=>{if(meu(p))conta_('plantou',{p:p.id,b:[d2(x),d2(y),d2(z)]})})
    o('limpou',({p})=>{if(meu(p))conta_('limpou',{p:p.id})})
    // Whoever has done with the shop: the one who opened counts them.
    o('pronto',({p})=>{if(!dono&&meu(p))todos({q:'comprei'})})
    o('nasce',({p})=>{if(g.modo==='mata'&&meu(p)&&g.fase==='joga')conta_('nasce',{p:p.id,c:[d2(p.c.x),d2(p.c.y),d2(p.c.z),d3(p.yaw)]})})
    // Where they begin again is where they are, until they say otherwise.
    o('nasce',({p})=>{if(!p.meu&&p.longe)Object.assign(p.longe,{x:p.c.x,y:p.c.y,z:p.c.z,vx:0,vz:0,b:p.longe.b|4,briga:0})})
    if(!dono)return
    for(const id of prontos)pra(id,mundo())
    o('rodada',({n,vira})=>conta_('rodada',{r:n,ataque:g.ataque,placar:g.placar,vira:vira?1:0,bomba:g.bomba.quem,ordem:g.jogadores.map(p=>p.id),tab:tabela()}))
    o('vale',()=>conta_('vale'));o('explodiu',()=>conta_('explodiu'))
    o('acabou',({time,motivo,melhor})=>conta_('acabou',{time,motivo,melhor:melhor?.id??null,placar:g.placar}))
    o('terminou',({time})=>conta_('terminou',{time,placar:g.placar,tab:tabela()}))
  }
  // Who did what, as the one who opened has it.
  const tabela=()=>G.jogadores.map(p=>[p.id,p.k,p.d,p.a,p.mvp,p.pontos]),poeTabela=L=>{for(const [id,k,d,a,mvp,pontos] of L??[]){const p=acha(id);if(p)Object.assign(p,{k,d,a,mvp,pontos})}}
  Object.assign(FEITOS,{
    leva(m){const o=acha(m.o);if(o?.meu){surdo=false;G.leva(o,{dano:num(m.dano),gasta:num(m.gasta),por:acha(m.por)??null,porId:m.por,arma:m.arma,parte:m.parte,x:num(m.x),y:num(m.y),z:num(m.z),dx:num(m.dx),dy:0,dz:num(m.dz)})}},
    pintou(m){const o=acha(m.o);if(o&&!o.meu){o.vivo||=!!(o.longe&&o.longe.b&4);G.pintou({o:m.o,por:m.por,arma:m.arma,cabeca:!!m.cabeca,ajuda:m.ajuda,dx:num(m.dx),dz:num(m.dz)})}},
    golpe(m){const p=acha(m.p);if(p&&!p.meu)G.diz('golpe',{p,forte:!!m.forte,o:acha(m.o)??null,h:m.h?{x:m.h[0],y:m.h[1],z:m.h[2],nx:m.h[3],ny:m.h[4],nz:m.h[5]}:null})},
    joga(m){const p=acha(m.p),[id,q,x,y,z,vx,vy,vz]=m.o;if(!p||!ARMAS[q]?.joga)return;const o={id,q,por:p.id,x,y,z,vx,vy,vz,t:0,meu:false};G.voando.push(o);G.diz('joga',{p,o})},
    larga(m){const p=acha(m.p);if(m.b){Object.assign(G.bomba,{onde:'chao',quem:null,x:m.b[0],y:m.b[1],z:m.b[2],quemL:m.p,tL:G.t});G.diz('larga',{q:'bomba',x:m.b[0],y:m.b[1],z:m.b[2],p})}else{const [id,arma,balas,guardadas,x,y,z]=m.o;if(!ARMAS[arma]||G.chao.some(o=>o.id===id))return;const o={id,arma,balas,guardadas,x,y,z,t:G.t,de:m.p};G.chao.push(o);if(G.chao.length>14)G.chao.shift();G.diz('larga',{q:arma,o,p})}},
    pega(m){const p=acha(m.p),i=G.chao.findIndex(o=>o.id===m.o);if(i<0)return;const [o]=G.chao.splice(i,1);if(p){p.tem[ARMAS[o.arma].vaga]=o.arma;G.diz('pega',{p,o})}},
    pegaBomba(m){const p=acha(m.p);if(!p||G.bomba.onde==='plantada')return;Object.assign(G.bomba,{onde:'mao',quem:p.id});G.diz('pegaBomba',{p})},
    plantou(m){G.plantou({p:m.p,x:m.b[0],y:m.b[1],z:m.b[2]})},
    limpou(m){const p=acha(m.p);if(p){surdo=false;G.limpou(p)}},
    nasce(m){const p=acha(m.p);if(p&&!p.meu)revive(p,m.c)},
    fala(m){const p=acha(m.p);if(p)ao.fala?.(p,String(m.t).slice(0,12),num(m.i))},
    entra(m){const [id,a,t,h,b]=m.p;if(!acha(id)&&porId[h]){const p=G.entra({id,nome:!b&&limpaNome(a)||porId[h].nome,time:t?1:0,heroi:h,bot:!!b,meu:id===eu});p.vivo=false}},
    sai(m){if(m.p!==eu)G.sai(m.p)},
    rodada(m){poeTabela(m.tab);G.rodadaNova({n:m.r,ataque:m.ataque,placar:m.placar,vira:!!m.vira,bomba:m.bomba,ordem:m.ordem})},
    vale(){G.comecaDeVerdade()},
    acabou(m){G.acabou({time:m.time,motivo:m.motivo,melhor:m.melhor,placar:m.placar})},
    terminou(m){poeTabela(m.tab);G.terminou({time:m.time,placar:m.placar})},
    explodiu(){G.explode();G.diz('explodiu',{})}
  })
  function revive(p,c=null){
    const r=p.longe;if(c)Object.assign(p.c,{x:c[0],y:c[1],z:c[2]});else if(r)Object.assign(p.c,{x:r.x,y:r.y,z:r.z});if(c&&r)Object.assign(r,{x:c[0],y:c[1],z:c[2],vx:0,vz:0,b:r.b|4});Object.assign(p,{vivo:true,vida:100,baixo:0,faz:null,recarga:0});if(c)p.yaw=c[3];p.danos.clear();G.diz('nasce',{p})
  }

  // Where each is and what they have in hand, some times a second.
  const estado=p=>{const c=p.c;return [p.id,d2(c.x),d2(c.y),d2(c.z),d3(p.yaw),d3(p.pitch),d1(c.vx),d1(c.vz),(c.solo?1:0)|(p.baixo>.5?2:0)|(p.vivo?4:0)|(p.recarga>0?8:0)|(p.capa>0?16:0)|(p.faz?.q==='planta'?32:0)|(p.faz?.q==='limpa'?64:0)|(p.zoom>0?128:0)|(p.kit?256:0)|(p.protege>0?512:0)|(p.capacete?1024:0),MAOS.indexOf(p.mao),max(0,Math.ceil(p.vida)),(p.tiros??0)%250]}
  function recebe(s){
    if(!Array.isArray(s)||!s.slice(1).every(Number.isFinite))return;const p=acha(s[0]);if(!p||p.meu)return
    const novo=!p.longe,r=p.longe??={tiros:s[11],falta:0,briga:0};Object.assign(r,{s,x:s[1],y:s[2],z:s[3],yaw:s[4],pitch:s[5],vx:s[6],vz:s[7],b:s[8],vida:s[10],t:0});if(novo&&p.vivo)Object.assign(p.c,{x:r.x,y:r.y,z:r.z})
    const k=(s[11]-r.tiros+250)%250;r.tiros=s[11];if(k&&k<16)r.falta=min(8,r.falta+k)
    const mao=MAOS[s[9]];if(mao&&mao!==p.mao){p.mao=mao;p.zoom=0;p.recarga=0;G.diz('troca',{p})}
  }
  function move(p,dt){
    const r=p.longe,c=p.c;if(!r)return;r.t+=dt;const vivo=!!(r.b&4)
    if(vivo!==p.vivo){if((r.briga+=dt)>.9){r.briga=0;if(vivo)revive(p);else{p.vivo=false;p.vida=0;if(dono)G.confere()}}}else r.briga=0
    if(!p.vivo||G.fase==='compra'&&r.t>.6)return
    const a=min(.25,r.t),dx=r.x+r.vx*a-c.x,dz=r.z+r.vz*a-c.z,dy=r.y-c.y,d=hypot(dx,dy,dz),k=d>4?1:1-exp(-13*dt),k2=1-exp(-16*dt)
    c.x+=dx*k;c.z+=dz*k;c.y+=dy*(d>4?1:1-exp(-19*dt));c.vx+=(r.vx-c.vx)*k2;c.vz+=(r.vz-c.vz)*k2;c.solo=!!(r.b&1);p.yaw=volta(p.yaw+volta(r.yaw-p.yaw)*k2);p.pitch+=(r.pitch-p.pitch)*k2
    p.baixo=max(0,min(1,p.baixo+(r.b&2?1:-1)*dt/.15));c.h=ALTO-(ALTO-BAIXO)*p.baixo;p.olho=OLHO+(OLHO_BAIXO-OLHO)*p.baixo
    p.vida=r.vida;p.capa=r.b&16?max(p.capa,50):0;p.capacete=!!(r.b&1024);p.kit=!!(r.b&256);p.zoom=r.b&128&&ARMAS[p.mao]?.zoom?1:0;p.protege=r.b&512?.2:0
    const rec=!!(r.b&8);if(rec&&!r.rec){p.recarga=ARMAS[p.mao]?.recarga??0;G.diz('recarrega',{p})}r.rec=rec;p.recarga=rec?max(.01,p.recarga-dt):0
    const f=r.b&32?'planta':r.b&64?'limpa':null;if((p.faz?.q??null)!==f){p.faz=f?{q:f,t:0,de:f==='planta'?TEMPO.planta:p.kit?TEMPO.kit:TEMPO.limpa}:null;if(f)G.diz('comecou',{p,q:f})}else if(p.faz)p.faz.t=min(p.faz.de,p.faz.t+dt)
    r.calma=max(0,(r.calma??0)-dt);if(r.falta>0&&r.calma<=0){r.falta--;r.calma=(ARMAS[p.mao]?.cad??.1)*.8;G.finge(p)}
    const v=hypot(r.vx,r.vz);if(c.solo&&v>1){p.passos+=v*dt;if(p.passos>(v>3.4?2.05:1.55)){p.passos=0;G.diz('passo',{p,m:G.M.chao(c.x,c.z,c.y+.3).m,leve:p.baixo>.5||v<2.9})}}
  }
  // Every frame of a match.
  function passo(dt){
    if(!G||fase!=='jogo')return;for(const p of G.jogadores)if(!p.meu)move(p,dt)
    const lento=dono?[...gente.keys()].some(id=>id!==eu&&!canos.get(id)?.vivo):!canos.get(mestre)?.vivo;if((batida-=dt)>0||dono&&gente.size<2)return;batida=lento?.12:.05
    const m={q:'e',p:G.jogadores.filter(p=>p.meu||dono&&gente.size>2&&p.longe).map(p=>p.meu?estado(p):p.longe.s)};if(dono&&++vez%4===0){const B=G.bomba;m.g=[FASES.indexOf(G.fase),d2(G.resta),G.rodada,...G.placar,ONDE.indexOf(B.onde),B.quem,d2(B.x),d2(B.y),d2(B.z),d2(B.resta)]}
    todos(m,true)
  }
  // Whoever came in goes by the clock of the one who opened.
  function acerta(g){
    const [f,resta,rodada,a,b,onde,quem,x,y,z,rb]=g;if(FASES[f]!==G.fase||rodada!==G.rodada){if(++errado>5){errado=-8;pra(mestre,{q:'pede'},true)}return}errado=0
    if(abs(G.resta-resta)>.35)G.resta=resta;G.placar[0]=a;G.placar[1]=b;const B=G.bomba
    if(ONDE[onde]!==B.onde||quem!==B.quem){if(++bombaErrada>4){bombaErrada=0;Object.assign(B,{onde:ONDE[onde],quem,x,y,z})}}else{bombaErrada=0;if(B.onde==='plantada'&&abs(B.resta-rb)>.3)B.resta=rb}
  }
  // All there is, for who has just come.
  function mundo(){
    const B=G.bomba;return {q:'mundo',e:escolha,f:FASES.indexOf(G.fase),resta:d2(G.resta),r:G.rodada,placar:[...G.placar],ataque:G.ataque,perdas:[...G.perdas],passou:d1(G.passou),b:[ONDE.indexOf(B.onde),B.quem,d2(B.x),d2(B.y),d2(B.z),d2(B.resta),B.sitio],
      chao:G.chao.map(o=>[o.id,o.arma,o.balas,o.guardadas,d2(o.x),d2(o.y),d2(o.z)]),g:G.jogadores.map(p=>[p.id,p.nome,p.time,p.heroi,p.bot?1:0,p.vivo?1:0,p.k,p.d,p.a,p.mvp,p.pontos,...estado(p).slice(1)])}
  }
  function poeMundo(m){
    surdo=true
    try{
      const ids=new Set((m.g??[]).map(g=>g[0]));for(const p of [...G.jogadores])if(!ids.has(p.id)&&!p.meu)G.sai(p.id)
      for(const [id,a,t,h,bot,vivo,k,d,aj,mvp,pontos,...s] of m.g??[]){
        if(!porId[h])continue;const p=acha(id)??G.entra({id,nome:!bot&&limpaNome(a)||porId[h].nome,time:t?1:0,heroi:h,bot:!!bot,meu:id===eu});Object.assign(p,{k,d,a:aj,mvp,pontos})
        if(!p.meu){recebe([id,...s]);if(vivo&&!p.vivo)revive(p);else if(!vivo)p.vivo=false}
      }
      const meu=acha(eu),era=G.fase,[onde,quem,x,y,z,rb,sitio]=m.b,outra=G.rodada!==m.r;Object.assign(G,{fase:FASES[m.f]??'espera',resta:m.resta,rodada:m.r,placar:[...m.placar],ataque:m.ataque,perdas:[...m.perdas],passou:m.passou});Object.assign(G.bomba,{onde:ONDE[onde],quem,x,y,z,resta:rb,sitio})
      G.chao=(m.chao??[]).map(([id,arma,balas,guardadas,x,y,z])=>({id,arma,balas,guardadas,x,y,z,t:G.t-1,de:null}))
      if(meu&&(era==='espera'||outra)){if(era==='espera')meu.dinheiro=min(GANHO.teto,GANHO.comeco+700*max(0,m.r-1));if(G.modo==='mata'&&G.fase==='joga'&&!meu.vivo)meu.renasce=.05;else if(G.modo==='bomba'&&G.fase==='compra'){surdo=false;G.nasce(meu,2)}else if(G.modo==='bomba')meu.vivo=false}
    }finally{surdo=false}
  }

  // --- For the menus and the match ------------------------------------------------------------------------------
  // Leaves the room, telling the others.
  function larga(){
    const l=quarto,c=[...canos.values()]
    if(sala){
      const m=dono?{q:'fecha'}:mestre&&fase!=='batendo'?{q:'tchau'}:null,canal=CANAL()
      // Said again on the way out, for a line that loses some: nobody waits for one who left.
      if(m){todos(m);for(const t of dono?[260,800]:[160,380])setTimeout(()=>l?.send(canal,m),t)}
      if(dono)geral?.send(CASA,{q:'fecha',s:sala,de:eu})
    }
    quarto=null;if(l||c.length)setTimeout(()=>{l?.close();for(const x of c)x.fecha()},dono?1200:500)
    sala=null;mestre=null;dono=false;fase='fora';escolha=null;tentou=0;semSinal=false;solta();gente.clear();canos.clear();vistos.clear();ultimas.clear();ouvido.clear();resposta?.(false);resposta=null
  }
  return {
    eu,salas,gente,ouveSalas,calaSalas,larga,liga,passo,mundo,poeMundo,
    get id(){return eu},get sala(){return sala},get dono(){return dono},get fase(){return fase},get escolha(){return escolha},get mestre(){return mestre},get jogando(){return jogando},get ligada(){return !!(geral?.ligada||quarto?.ligada)},
    direto:id=>!!canos.get(id??mestre)?.vivo,
    // Opens a room, for a match to come or for the one that is on.
    async abre(e,jogo=null){larga();dono=true;escolha={mapa:e.mapa,modo:e.modo,nivel:e.nivel};fase=jogo?'jogo':'sala';const id=codigo();gente.set(eu,{id:eu,nome:nome(),time:e.time,heroi:e.heroi});ouveSalas();const ok=await entraNoQuarto(id);if(ok){if(jogo)liga(jogo);anuncia();ao.sala?.()}else if(sala===id)larga();return ok?id:null},
    // Knocks at a room: true, or why not.
    async bate(id,quero={}){
      larga();fase='batendo';if(!await entraNoQuarto(id)){larga();return 'rede'}
      const r=await new Promise(f=>{resposta=f;let v=0;const oi=()=>{if(resposta!==f)return;if(++v>9){resposta=null;f('ninguem');return}quarto?.send(CANAL(),{q:'oi',de:eu,n:++n,a:nome(),t:quero.time,h:quero.heroi,v:FALA});depois(1100,oi)};oi()});if(r!==true)larga();return r
    },
    muda(e){if(!dono||!escolha)return;Object.assign(escolha,e);conta()},
    quero(time,heroi){if(dono){poe(eu,{time,heroi});conta()}else todos({q:'quero',t:time,h:heroi})},
    // The one who opened begins: the others are told to load the same map.
    comeca(){if(!dono)return null;prontos.clear();fase='jogo';solta();for(const id of gente.keys())ouvido.set(id,agora());todos({q:'comeca',e:escolha});anuncia();const g=gente.get(eu);return {...escolha,time:g.time,heroi:g.heroi}},
    // Whoever comes into a match under way goes straight to it.
    vai(){if(dono||!gente.has(eu))return null;fase='jogo';solta();const g=gente.get(eu);return {...escolha,time:g.time,heroi:g.heroi}},
    paraSala(){if(!dono)return;fase='sala';solta();todos({q:'volta'});conta()},
    // Everyone has the map, or it has been long enough.
    async todosProntos(ms=14000){const t=agora();while(agora()-t<ms&&!fechada){if([...gente.keys()].every(id=>id===eu||prontos.has(id)))return true;await new Promise(f=>setTimeout(f,120))}return false},
    // For who came in: the match as it is, once the map is here.
    async pronto(ms=9000){ultimo=null;const vem=new Promise(f=>{esperaMundo=f});const t=agora();todos({q:'pronto'});while(!ultimo&&agora()-t<ms&&!fechada&&fase==='jogo'){await Promise.race([vem,new Promise(f=>setTimeout(f,1500))]);if(!ultimo)todos({q:'pronto'},true)}esperaMundo=null;if(!ultimo)throw Error('Sem resposta de quem abriu a sala')},
    monta(g){G=g;fase='jogo';poeMundo(ultimo);liga(g);return g.acha(eu)},
    fala(tipo,i){if(G)todos({q:'fala',p:eu,t:tipo,i})},
    fim(){larga();fechada=true;clearInterval(ritmo);calaSalas();for(const t of relogios)clearTimeout(t)}
  }
}
