// The account of whoever plays on this phone: what is theirs, and what they
// have in their pocket. The server (mundo/) has the last word; here is what it
// last said, and what it has not been told yet, both kept on the phone, so the
// game opens and pays with no internet at all, and catches up later.
//
// An account is a nick and a code. The phone makes up its own key, which goes
// with every request, and the code, which is what opens the account on
// another phone.
import {TABELA,VESTIDOS,premio} from './tabela.js'
import {novoCodigo,limpaCodigo} from './palavras.js'

const KEY='familia-conta',FILA='familia-fila',NUVEM='https://mundo.familiaspider.workers.dev/'
const chaveNova=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const curta=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36)+s.length}
// Two tellings of how far somebody got, made one: the most of each.
export function junta(a,b){
  if(a==null)return b;if(b==null)return a
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b)
  if(typeof a==='boolean'&&typeof b==='boolean')return a||b
  if(Array.isArray(a)&&Array.isArray(b))return [...a,...b.filter(x=>typeof x==='object'?!a.some(y=>JSON.stringify(y)===JSON.stringify(x)):!a.includes(x))]
  if(typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o={...a};for(const k in b)o[k]=junta(a[k],b[k]);return o}
  return a
}

// `guarda`: where the phone keeps things; `pede(p)`: a request, and its answer
// or {ok:false,erro:'rede'}; `livre`: nothing is asked and everything is open,
// as on a developer's own machine.
export function cria({guarda,pede,livre=false,agora=()=>Date.now(),espera=(f,ms)=>setTimeout(f,ms),desiste=t=>clearTimeout(t)}){
  const le=(k,d)=>{try{return JSON.parse(guarda.getItem(k)??'null')??d}catch{return d}},poe=(k,v)=>{try{v==null?guarda.removeItem(k):guarda.setItem(k,JSON.stringify(v))}catch{/* This page only. */}}
  let C=livre?null:le(KEY,null),fila=livre?[]:le(FILA,[]),porta=null,nomeDela=()=>'',indo=null,relogio=0,falhas=0,indoIds=new Set(),sem=null
  if(!Array.isArray(fila))fila=[]
  const ouvem=new Set(),conta=(o={})=>{for(const f of [...ouvem])try{f(o)}catch(e){console.warn('Conta',e)}}
  const grava=()=>{poe(KEY,C);poe(FILA,fila.length?fila:null)}

  // What the game sees: what the server last said, and what is still in line.
  let visto=null
  function ve(){
    if(!C?.estado)return null;if(visto)return visto
    const E=C.estado,pondo=C.escolha&&!E.escolheu;if(!fila.length&&!pondo)return visto=E
    let {g,m,c}=E,itens=E.itens;if(pondo)for(const t of ['heroi','poder'])itens={...itens,[t]:{...itens[t],...Object.fromEntries((C.escolha[t]??[]).map(x=>[x,[1]]))}}
    for(const f of fila){const q=premio(f.ev);if(!q)continue;const n=q.n?Math.min(q.n,f.n??1):1;g+=(q.g??0)*n;m+=(q.m??0)*n;c+=(q.c??0)*n;for(const [t,i] of q.da??[])if(!itens[t]?.[i])itens={...itens,[t]:{...itens[t],[i]:[1]}}}
    return visto={...E,g,m,c,itens,escolheu:E.escolheu||!!pondo}
  }
  const muda=o=>{visto=null;conta(o)}
  const novo=()=>crypto.randomUUID()

  // --- The line to the server --------------------------------------------------------------
  const PERDEU=new Set(['ficha'])
  async function fala(p){const r=await pede({...p,ficha:C.ficha});if(r?.ok){const {ok,sala,deu,mochila,convite,turma,saiu,...e}=r;sem=null;falhas=0;if(e.id){C.estado=e;C.feita=true}if(sala)C.sala=sala}else sem=r?.erro??'rede';return r??{ok:false,erro:'rede'}}
  async function sobe(){
    if(livre||!C)return {ok:false,erro:'sem'}
    if(indo)return indo
    return indo=(async()=>{
      let r={ok:true}
      try{
        if(!C.feita){
          r=await fala({faz:'abre',codigo:limpaCodigo(C.codigo),nick:nomeDela()||C.nick||'Herói',porta:porta?.()??null,convite:C.convite??undefined});if(!r.ok){if(r.erro==='convite'||r.erro==='claCheio'){delete C.convite;grava()}return r}
          delete C.convite;grava()
        }
        if(C.escolha&&!C.estado.escolheu){r=await fala({faz:'escolhe',...C.escolha});if(!r.ok)return r;delete C.escolha}
        else if(C.escolha)delete C.escolha
        const n=nomeDela();if(n&&n!==C.estado.nick){r=await fala({faz:'nick',nick:n});if(!r.ok&&r.erro==='rede')return r}
        while(fila.length){
          const lista=fila.slice(0,50);indoIds=new Set(lista.map(f=>f.id));r=await fala({faz:'feitos',lista});indoIds=new Set()
          if(!r.ok&&r.erro!=='pedido')return r
          const foi=new Set(lista.map(f=>f.id));fila=fila.filter(f=>!foi.has(f.id));grava()
        }
        const m=mudou();if(m){r=await fala({faz:'mochila',poe:m});if(r.ok)C.mandou={...C.mandou,...Object.fromEntries(Object.entries(m).map(([k,v])=>[k,curta(v)]))}}
        else if(agora()-(C.quando??0)>6e4)r=await fala({faz:'eu'})
        if(r.ok)C.quando=agora();return r
      }finally{indo=null;indoIds=new Set();grava();if(!r.ok){if(PERDEU.has(r.erro))await perdida();else marca(Math.min(3e5,15e3*2**falhas++))}else if(fila.length)marca(1500);muda()}
    })()
  }
  // The server knows nothing of this phone's key: the code it keeps may still
  // open the account. If not, the account is gone, and it begins again.
  async function perdida(){
    const r=await pede({faz:'volta',ficha:C.ficha,codigo:limpaCodigo(C.codigo),porta:porta?.()??null,convidado:!porta?.()});if(r?.ok){C.feita=true;await fala({faz:'eu'});return}
    if(r?.erro==='codigo'){C=null;fila=[];grava();muda({acabou:true});return}
    marca(3e5)
  }
  function marca(ms){if(livre)return;desiste(relogio);relogio=espera(()=>{relogio=0;sobe()},ms)}

  // --- How far they have got, as the rest of the game keeps it -----------------------------
  function mudou(){const o={};let n=0;for(const k of TABELA.mochila){let v=null;try{v=guarda.getItem(k)}catch{/* None. */}if(v!=null&&v.length<=24e3&&C.mandou?.[k]!==curta(v)){o[k]=v;n++}}return n?o:null}
  // `troca`: somebody else's was here, and theirs is all on the server.
  function traz(m,troca){for(const k of TABELA.mochila)try{const v=m?.[k];if(v==null){if(troca)guarda.removeItem(k);continue}let o=JSON.parse(v);if(!troca)o=junta(o,le(k,null));guarda.setItem(k,JSON.stringify(o))}catch{/* That one stays as it is. */}}

  // One request that needs an answer now: what is in line goes first.
  async function agoraMesmo(p){
    if(livre)return {ok:false,erro:'livre'};if(!C)return {ok:false,erro:'sem'}
    if(indo)await indo;if(fila.length||!C?.feita){const r=await sobe();if(!r.ok&&(r.erro==='rede'||!C?.feita))return r}
    if(!C)return {ok:false,erro:'sem'};const r=await fala(p);grava();muda();return r
  }
  const E=()=>ve()
  const api={
    livre,ouve(f){ouvem.add(f);return ()=>ouvem.delete(f)},
    get existe(){return livre||!!C},get codigo(){return C?.codigo??''},get guardou(){return !!C?.guardou},guardei(){if(C){C.guardou=true;grava();muda()}},
    get sala(){return C?.sala??null},get estado(){return E()},get dono(){return livre||!!E()?.dono},get g(){return E()?.g??0},get m(){return E()?.m??0},get c(){return E()?.c??0},get cla(){return E()?.cla??null},get id(){return E()?.id??null},
    // Why it is not in touch with the server, or null.
    get semRede(){return livre?null:sem},
    // Something was wanted that is not theirs: whoever has the shop says so.
    falta(tipo,id){conta({falta:[tipo,id]})},
    // Theirs beyond doubt: bought, won, or the owner's.
    possui(tipo,id){const e=E();return !livre&&!!e&&(e.dono||!!e.itens[tipo]?.[id])},
    // Before anybody has chosen, nothing is shut: the first page asks.
    tem(tipo,id){const e=E();return livre||!e||e.dono||!!e.itens[tipo]?.[id]},
    nivel(tipo,id){const e=E();return livre?1:e?.dono?TABELA.loja[tipo]?.nivel?.max??1:e?.itens[tipo]?.[id]?.[0]??0},
    dados(tipo,id){return E()?.itens[tipo]?.[id]?.[1]??null},
    veste(heroi,roupa){return api.tem('roupa',heroi+':'+roupa)||VESTIDOS.includes(heroi)},
    // The page is up: who holds the door, and what their nick is.
    comeca({porta:p,nick:n}={}){porta=p??porta;nomeDela=n??nomeDela;if(C)marca(1200)},
    // The first choice makes the account, with or without the internet.
    async monta({heroi,poder,convite,nick}){
      if(livre)return {ok:true};if(!C)C={ficha:chaveNova(),codigo:novoCodigo(),feita:false}
      if(!C.estado?.escolheu){C.escolha={heroi,poder};if(nick)C.nick=nick;if(convite)C.convite=convite;const {g,m,c}=TABELA.inicio;C.estado??={id:null,nick:nomeDela()||nick||'',dono:false,g,m,c,escolheu:false,itens:{},cla:null}}
      grava();muda();return sobe()
    },
    get montou(){return livre||!!E()?.escolheu},
    // Something was done that pays. Gives what it pays, for whoever shows it.
    fez(ev,n=1){
      const q=premio(ev);if(livre||!C||!q)return null
      if(q.uma){const [t,i]=q.da?.[0]??[];if(t&&E()?.itens[t]?.[i]&&!E()?.dono||fila.some(f=>f.ev===ev))return null}
      const u=fila.at(-1),k=q.n?Math.max(1,Math.min(q.n,Math.floor(n))):1;if(q.n&&u?.ev===ev&&!indoIds.has(u.id)&&u.n+k<=q.n)u.n+=k;else fila.push(q.n?{id:novo(),ev,n:k}:{id:novo(),ev})
      if(fila.length>400)fila.splice(0,fila.length-400);grava();if(!relogio||!q.n)marca(q.n?4e4:1500)
      const d={ev,g:(q.g??0)*k,m:(q.m??0)*k,c:(q.c??0)*k};muda({ganhou:d});return d
    },
    sobe,pede:agoraMesmo,
    async compra(tipo,id){const L=TABELA.loja[tipo];return agoraMesmo({faz:'compra',tipo,id,...L?.conta?{r:novo()}:{de:E()?.itens[tipo]?.[id]?.[0]??0}})},
    async usa(tipo,id,n=1){return agoraMesmo({faz:'usa',tipo,id,n,r:novo()})},
    arruma:(tipo,id,dados)=>agoraMesmo({faz:'arruma',tipo,id,dados}),
    // Into an account that exists, by its code. What this phone had without one goes with it.
    async entra(codigo,{convidado=false}={}){
      const cod=limpaCodigo(codigo),tinha=C;if(livre||cod.length<8)return {ok:false,erro:'codigo'};if(tinha?.feita&&(fila.length||mudou()))await sobe()
      const ficha=chaveNova(),r=await pede({faz:'volta',ficha,codigo:cod,porta:porta?.()??null,convidado:convidado||!porta?.()});if(!r?.ok)return r??{ok:false,erro:'rede'}
      const {ok,sala,...e}=r;C={ficha,codigo:String(codigo).trim().toLowerCase(),feita:true,guardou:true,estado:e,sala:sala??tinha?.sala,quando:agora()};if(tinha)fila=[]
      const b=await fala({faz:'mochila',traz:true});if(b.ok){traz(b.mochila,!!tinha?.feita);C.mandou=Object.fromEntries(Object.entries(b.mochila??{}).map(([k,v])=>[k,curta(v)]))}
      grava();muda({entrou:true});marca(1500);return r
    },
    async novoCodigo(){const s=novoCodigo(),r=await agoraMesmo({faz:'codigo',codigo:limpaCodigo(s)});if(r.ok){C.codigo=s;C.guardou=false;grava();muda()}return r},
    // A code for somebody of the clan who lost theirs.
    async socorre(quem){const s=novoCodigo(),r=await agoraMesmo({faz:'socorre',quem,codigo:limpaCodigo(s)});return r.ok?{ok:true,codigo:s}:r},
    async viraDono(senha){return agoraMesmo({faz:'dono',senha:limpaCodigo(senha)})},
    async apaga(){const r=await agoraMesmo({faz:'apaga'});if(r.ok){C=null;fila=[];grava();muda({acabou:true})}return r},
    // On the way out of the page: what is in line, with no answer awaited.
    despede(manda){if(livre||!C?.feita||!fila.length)return;manda({faz:'feitos',ficha:C.ficha,lista:fila.slice(0,50)})}
  }
  return api
}

// --- This phone's ---------------------------------------------------------------------------
const L=globalThis.location,q=new URLSearchParams(L?.search??''),emCasa=!L||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(L.hostname)
const casa=emCasa?q.get('mundo'):NUVEM
async function pede(p){
  const freio=new AbortController(),t=setTimeout(()=>freio.abort(),12e3)
  // Plain text: a page of another address may send it without asking first.
  try{const r=await fetch(casa,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(p),signal:freio.signal,credentials:'omit',referrerPolicy:'no-referrer'});return await r.json()}
  catch{return {ok:false,erro:'rede'}}finally{clearTimeout(t)}
}
export const conta=cria({guarda:globalThis.localStorage??{getItem:()=>null,setItem(){},removeItem(){}},pede,livre:!casa||typeof __CAPTURE__!=='undefined'&&__CAPTURE__})
if(!conta.livre&&globalThis.document){
  const sai=()=>conta.despede(p=>navigator.sendBeacon?.(casa,JSON.stringify(p)))
  addEventListener('pagehide',sai);document.addEventListener('visibilitychange',()=>{if(document.hidden)sai();else conta.sobe()});addEventListener('online',()=>conta.sobe())
  if(q.has('debug'))globalThis.CONTA=conta
}
// Whose clan an invitation is to, asked by somebody who has no account yet (senha.js).
export const espia=convite=>casa?pede({faz:'espia',convite}):Promise.resolve(null)
// What each refusal means, for whoever plays.
export const PORQUE={rede:'Sem internet agora. Tenta de novo daqui a pouco!',sem:'Primeiro monte o seu time.',livre:'Aqui tá tudo liberado.',semGrana:'Falta grana! Faça mais missões.',semMedalha:'Faltam medalhas! Elas só saem em missão.',semCristal:'Falta cristal! Quebre pedras nos outros planetas.',falta:'Ainda falta uma coisa antes dessa.',
  semVaga:'Não cabe mais: compre outra vaga ou venda uma.',semVagaClasse:'Você já tem uma desse tamanho.',cheio:'Já tá cheio!',codigo:'Esse código não abre nenhuma conta. Confere se tá certinho.',senha:'Não é esse o código de dono.',devagar:'Muitas tentativas. Espera um pouquinho e tenta de novo.',
  convite:'Esse convite não vale mais. Peça outro.',jaTemCla:'Você já tá num clã. Saia dele primeiro.',claCheio:'Esse clã tá lotado.',nomeUsado:'Já existe um clã com esse nome.',nome:'Escolha um nome com pelo menos 3 letras.',semCla:'Você não tá em nenhum clã.',naoPode:'Só o chefe do clã pode fazer isso.',porta:'Precisa da senha da família ou de um convite.',tabela:'O servidor tá acordando. Tenta de novo daqui a pouco!',servidor:'Deu ruim no servidor. Tenta de novo daqui a pouco!'}
export const porque=r=>PORQUE[r?.erro]??'Não deu certo. Tenta de novo!'
