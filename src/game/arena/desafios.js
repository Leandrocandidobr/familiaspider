// The five challenges of the arena, as lists: who comes, when, and what is
// said. brawl/arena.js plays them; the posters are painel.js. Nothing here
// touches the picture, so that it can be tried without one.
import {conta} from '../../mundo/conta.js'
export const DESAFIOS=[
  {id:'noel',nome:'Papai Noel Covid',texto:'Cinco ondas de Papais Noéis doentes, e o Noelzão no fim.',icon:'virus',fim:'O Natal foi salvo!'},
  {id:'robos',nome:'Invasão dos Robôs',texto:'Cinco ondas de robôs, e o Rei Sucata no fim.',icon:'robo',diz:'Invasão dos robôs!',fim:'O Rei Sucata virou sucata!'},
  {id:'chefes',nome:'Arena dos Chefes',texto:'Seis vilões, um de cada vez. Em quanto tempo?',icon:'chefe',diz:'Arena dos chefes! Um de cada vez!',fim:'Nenhum vilão aguentou!'},
  {id:'vivo',nome:'Sobrevivência',texto:'Ondas sem fim e cinco corações. Quantas você aguenta?',icon:'coracao',diz:'Sobrevivência! Quantas ondas vocês aguentam?',fim:'Que luta!'},
  // (Last in the list, whatever comes: phones tell each other of them by their number.)
  {id:'novos',nome:'Turma da Bagunça',texto:'Os quatro vilões novos, um depois do outro.',icon:'mascara',diz:'Turma da Bagunça! Acabem com essa festa!',fim:'Acabou a bagunça!'}
]
export const desafio=id=>DESAFIOS.find(d=>d.id===id)
const vezes=(...l)=>l.flatMap(([k,n])=>Array(n).fill(k))

export const NOEIS=[5,6,7,8,10].map(n=>vezes(['noel',n]))
export const DIZ_NOEL=['Papais Noéis com covid! Derrube todos!','Tem mais vindo!','Eles estão bravos!','Quase lá!','Última onda!']
export const ROBOS=[
  vezes(['sucata',5]),
  vezes(['sucata',3],['voador',3]),
  vezes(['bomba',4],['salta',2],['sucata',2]),
  vezes(['blindado',2],['ima',1],['voador',2],['sucata',2]),
  vezes(['sucata',4],['salta',2],['blindado',1],['ima',1],['bomba',2])
]
export const DIZ_ROBOS=['Eles invadiram a praça!','Olha pra cima!','Cuidado com as bombas!','Eles têm escudo! Bate forte!','Última onda!']
// From the one who only frightens to the one with the crown.
export const CHEFES=['fantasma','apagao','vespa','nevasca','magnetao','rei']
// Those who came to town last (brawl/novatos.js); and everybody, for the waves without end.
export const NOVATOS=['carrapicho','enchente','rojao','tatu']
export const RODA=['fantasma','rojao','apagao','tatu','vespa','enchente','nevasca','carrapicho','magnetao','rei']
export const CORACOES=5

// --- Waves without end --------------------------------------------------------
// What each costs, and the wave it may first be seen in.
export const PRECO={sucata:[1,1],noel:[1,2],verde:[1,3],bomba:[1,4],voador:[1.4,2],salta:[1.4,4],polvo:[1.6,3],ima:[2.2,6],blindado:[2.6,6],bruto:[3,8]}
const TEMAS=[['sucata','sucata','voador'],['noel','noel','sucata'],['verde','polvo','verde','bruto'],['bomba','salta','sucata','ima','blindado']]
const FALA=['Robôs chegando!','Papais Noéis outra vez!','Aliens! Cuidado com os raios!','Agora vem tudo misturado!']
export const cofre=n=>Math.min(24,3.6+1.55*n)
// Every fifth is a villain, with a few along; the crown comes last, and then
// they start again, each time tougher.
export function onda(n,sorte=Math.random){
  const chefe=n%5===0?RODA[(n/5-1)%RODA.length]:null,tema=(n-1)%5%TEMAS.length
  const pode=(chefe?['sucata','voador']:TEMAS[tema]).filter(k=>PRECO[k][1]<=n||k==='sucata')
  let resta=chefe?Math.min(5,1+n/5):cofre(n);const quem=[]
  // One of each first, so that every wave shows what it is made of.
  for(const k of new Set(pode))if(PRECO[k][0]<=resta){quem.push(k);resta-=PRECO[k][0]}
  while(quem.length<18){const cabe=pode.filter(k=>PRECO[k][0]<=resta+1e-9);if(!cabe.length)break;const k=cabe[Math.floor(sorte()*cabe.length)];quem.push(k);resta-=PRECO[k][0]}
  return {quem,chefe,diz:chefe?null:FALA[tema],forca:1+.05*Math.max(0,n-6),forcaChefe:.62+.08*(n/5-1)}
}

// --- What is kept of it ----------------------------------------------------------
const CHAVE='familia-arena'
export function recordes(){try{return JSON.parse(localStorage.getItem(CHAVE)||'{}')||{}}catch{return {}}}
export const relogio=s=>{const n=Math.max(0,Math.floor(s));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
// The challenge is over: whether that was the best so far, and the best now.
export function anota(id,{venceu=false,tempo=0,ondas=0}={}){
  const tudo=recordes(),r=tudo[id]??={},antes=id==='vivo'?r.o??0:r.t??0;let novo=false
  if(id==='vivo'){novo=ondas>antes;if(novo)r.o=ondas;r.v=(r.v??0)+1}
  else if(venceu){r.v=(r.v??0)+1;novo=!antes||tempo<antes;if(novo)r.t=Math.round(tempo*10)/10}
  try{localStorage.setItem(CHAVE,JSON.stringify(tudo))}catch{/* This time only. */}
  // What it pays (mundo/tabela.js): won, or by the wave.
  if(id==='vivo'){if(ondas>1)conta.fez('onda',ondas-1)}else if(venceu)conta.fez('arena:'+id)
  return {novo:novo&&antes>0,melhor:id==='vivo'?r.o??0:r.t??0,vezes:r.v??0}
}
export const mostraRecorde=(id,r)=>id==='vivo'?(r?.o?'Recorde: onda '+r.o:''):r?.t?'Recorde: '+relogio(r.t):''

// Picked in the guide, wherever that was opened: begun on the way in.
const PEDIDO='familia-desafio'
export const pede=id=>{try{sessionStorage.setItem(PEDIDO,id)}catch{/* Then it is picked there. */}}
export function pedido(){try{const id=sessionStorage.getItem(PEDIDO);sessionStorage.removeItem(PEDIDO);return desafio(id)?id:null}catch{return null}}

// --- Between telephones -------------------------------------------------------------
// What whoever runs it says of it: [round, which, how it stands, hearts, seconds].
export const embrulha=({round,modo,estado,vidas,tempo})=>[round,DESAFIOS.findIndex(d=>d.id===modo),estado,vidas,Math.round(tempo)]
export function abre(l){
  if(!Array.isArray(l)||l.length<5||!l.every(Number.isFinite))return null
  const d=DESAFIOS[l[1]];return d?{round:Math.max(-1,Math.min(9999,Math.floor(l[0]))),modo:d.id,estado:[0,1,2].includes(l[2])?l[2]:0,vidas:Math.max(0,Math.min(CORACOES,Math.floor(l[3]))),tempo:Math.max(0,Math.min(1e5,l[4]))}:null
}
