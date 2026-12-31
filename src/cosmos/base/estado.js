// Somebody's own base: where it stands, what it is built of, and what there is
// in its chest. One on land, on whichever world, and one at the bottom of the
// sea. It is kept on this phone and goes along with the account
// (mundo/tabela.js, `mochila`). Nobody can break into it; but one nobody has
// come to in sixty days is gone, as was agreed.
//
// It is laid out on squares of CELULA metres about its flag, in storeys ANDAR
// high. A piece is [kind, i, j, k, r]: which square, which storey, and which
// way it looks (r quarters of a turn; for a wall, the side of the square it
// stands on: 0 +z, 1 +x, 2 -z, 3 -x).
const {abs,min,max,floor}=Math
export const CHAVE='familia-base',CELULA=4,ANDAR=3.4,RAIO=7,ANDARES=4,MAX=220,DIA=864e5,PRAZO=60*DIA
// `classe`: what it is to its square: a floor, a wall, a thing, or a dome over
// many; `n` squares a side. `m` metal and `c` crystal is what it takes.
export const PECAS={
  piso:{nome:'Piso',classe:'chao',icone:'base',m:2,c:0,aba:'casa'},
  parede:{nome:'Parede',classe:'parede',icone:'base',m:2,c:0,aba:'casa'},
  porta:{nome:'Porta',classe:'parede',icone:'base',m:3,c:0,aba:'casa'},
  janela:{nome:'Janela',classe:'parede',icone:'base',m:2,c:1,aba:'casa'},
  mureta:{nome:'Mureta',classe:'parede',icone:'base',m:1,c:0,aba:'casa'},
  escada:{nome:'Escada',classe:'coisa',icone:'base',m:4,c:0,aba:'casa'},
  domo:{nome:'Domo de ar',classe:'domo',n:5,icone:'base',m:14,c:8,aba:'casa',so:'mar'},
  cama:{nome:'Cama',classe:'coisa',icone:'base',m:3,c:0,aba:'moveis'},
  bau:{nome:'Baú',classe:'coisa',icone:'bolsa',m:3,c:0,aba:'moveis'},
  mesa:{nome:'Painel',classe:'coisa',icone:'mapa',m:4,c:2,aba:'moveis'},
  sofa:{nome:'Sofá',classe:'coisa',icone:'casa',m:2,c:0,aba:'moveis'},
  planta:{nome:'Planta',classe:'coisa',icone:'cacto',m:1,c:0,aba:'moveis'},
  luz:{nome:'Poste de luz',classe:'coisa',icone:'sol',m:1,c:1,aba:'moveis'},
  mina:{nome:'Mineradora',classe:'coisa',icone:'cristal',m:10,c:4,aba:'trabalho',fala:'Dá metal e cristal sozinha.'},
  horta:{nome:'Horta',classe:'coisa',icone:'cacto',m:4,c:1,aba:'trabalho',fala:'Colheita que vira grana.'},
  solar:{nome:'Painel solar',classe:'coisa',icone:'raio',m:5,c:3,aba:'trabalho',fala:'As máquinas rendem mais.'},
  antena:{nome:'Antena',classe:'coisa',icone:'radio',m:4,c:2,aba:'trabalho'},
  pista:{nome:'Pista de pouso',classe:'coisa',n:3,icone:'nave',m:10,c:3,aba:'trabalho',so:'terra',fala:'Pra sua nave e pra visita.'},
  teleporte:{nome:'Teleporte',classe:'coisa',icone:'portal',m:8,c:6,aba:'trabalho',fala:'Vai pra todo canto daqui.'},
  capivara:{nome:'Cercado da capivara',classe:'coisa',n:3,icone:'pata',m:6,c:2,aba:'bichos',so:'terra'},
  jegue:{nome:'Cercado do jegue',classe:'coisa',n:3,icone:'pata',m:6,c:2,aba:'bichos',so:'terra'},
  ema:{nome:'Cercado da ema',classe:'coisa',n:3,icone:'pata',m:6,c:2,aba:'bichos',so:'terra'},
  aquario:{nome:'Aquário',classe:'coisa',icone:'pata',m:5,c:4,aba:'bichos'}
}
export const ABAS=[['casa','Casa'],['moveis','Móveis'],['trabalho','Trabalho'],['bichos','Bichos']]
// Those who can be hired (mundo/tabela.js, `recruta`), and what they do all day.
export const TURMA=[['bento','Bento','minerador'],['zuleide','Zuleide','jardineira'],['tiao','Tião','mecânico'],['marlene','Marlene','cozinheira'],['juca','Juca','minerador'],['dalva','Dalva','jardineira'],['nino','Nino','vigia'],['cida','Cida','piloto']]
// The worlds one can live on.
export const MORADA={terra:['lua','fuzue','mil','poeirao','picole','deserto'],mar:['atlantida']}
export const lado=m=>MORADA.mar.includes(m)?'mar':MORADA.terra.includes(m)?'terra':null
// Which squares a piece takes, and what it is called there.
export function casas([t,i,j,k,r]){
  const P=PECAS[t],n=((P.n??1)-1)/2,l=[]
  if(P.classe==='parede'){const [a,b,q]=r===2?[i,j-1,0]:r===3?[i-1,j,1]:[i,j,r];return [`p${a},${b},${k},${q}`]}
  const c=P.classe==='chao'?'c':P.classe==='domo'?'d':'o';for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)l.push(`${c}${i+a},${j+b},${k}`);return l
}
const inteiro=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
const certa=p=>Array.isArray(p)&&!!PECAS[p[0]]&&inteiro(p[1],-RAIO,RAIO)&&inteiro(p[2],-RAIO,RAIO)&&inteiro(p[3],0,ANDARES-1)&&inteiro(p[4],0,3)

export function cria({guarda,agora=()=>Date.now()}){
  const vazio=()=>({terra:null,mar:null,metal:0,cristal:0,dia:'',salario:''})
  const le=()=>{try{const o=JSON.parse(guarda.getItem(CHAVE)??'null');if(!o||typeof o!=='object')return vazio();const s={...vazio(),...o};for(const l of ['terra','mar']){const b=s[l];if(!b||typeof b!=='object'||!MORADA[l].includes(b.m)||!Number.isFinite(b.x)||!Number.isFinite(b.z)){s[l]=null;continue}b.p=(Array.isArray(b.p)?b.p:[]).filter(certa).slice(0,MAX);b.visto=+b.visto||agora();b.prod=+b.prod||agora()}s.metal=max(0,min(9999,+s.metal||0));s.cristal=max(0,min(9999,+s.cristal||0));return s}catch{return vazio()}}
  let S=le();const ouvem=new Set()
  const grava=()=>{try{guarda.setItem(CHAVE,JSON.stringify(S))}catch{/* This page only. */}},muda=x=>{grava();for(const f of ouvem)f(x)}
  const mapa=b=>{const m=new Map();b.p.forEach((p,i)=>{for(const c of casas(p))m.set(c,i)});return m}
  const conta=(b,t)=>b.p.reduce((n,p)=>n+(p[0]===t),0)
  const eu={ouve(f){ouvem.add(f);return ()=>ouvem.delete(f)},rele(){S=le()},
    get metal(){return S.metal},get cristal(){return S.cristal},de:l=>S[l],get tem(){return !!(S.terra||S.mar)},
    conta:(l,t)=>S[l]?conta(S[l],t):0,
    ganha({metal=0,cristal=0}){S.metal=min(9999,S.metal+metal);S.cristal=min(9999,S.cristal+cristal);muda('ganha')},
    // The flag goes up. What there was of another on that side is taken down, and half of it comes back.
    funda(l,{m,x,z}){
      if(!MORADA[l]?.includes(m))return false;const t=agora(),era=S[l];if(era){const [a,b]=eu.valor(l);S.metal+=floor(a/2);S.cristal+=floor(b/2)}else if(!S.terra&&!S.mar){S.metal+=70;S.cristal+=24}
      S[l]={m,x:Math.round(x*10)/10,z:Math.round(z*10)/10,p:l==='mar'?[['domo',0,0,0,0]]:[],visto:t,prod:t};muda('funda');return true
    },
    valor:l=>S[l].p.reduce(([a,b],p)=>[a+PECAS[p[0]].m,b+PECAS[p[0]].c],[0,0]),
    larga(l){if(!S[l])return;const [a,b]=eu.valor(l);S[l]=null;S.metal+=floor(a/2);S.cristal+=floor(b/2);muda('funda')},
    // Why a piece does not go there; or nothing.
    porque(l,p){
      const b=S[l],P=PECAS[p[0]];if(!b||!P)return 'nada';if(P.so&&P.so!==l)return P.so==='mar'?'Só no fundo do mar':'Só em terra firme'
      const [t,i,j,k]=p,n=((P.n??1)-1)/2;if(!certa(p)||abs(i)+n>RAIO||abs(j)+n>RAIO)return 'Muito longe da bandeira';if(b.p.length>=MAX)return 'A base já tá gigante!'
      const M=mapa(b),C=casas(p);if(C.some(c=>M.has(c)))return 'Já tem coisa aqui'
      if(P.classe==='coisa'&&k===0&&C.includes('o0,0,0'))return 'Aqui é o lugar da bandeira'
      if(k>0){
        if(P.classe==='domo'||(P.n??1)>1&&P.classe==='coisa')return 'Só no chão'
        if(P.classe==='chao'){const segura=[0,1,2,3].some(r=>M.has(casas(['parede',i,j,k-1,r])[0]))||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>M.has(`c${i+a},${j+c},${k}`)||b.p[M.get(`o${i+a},${j+c},${k-1}`)]?.[0]==='escada');if(!segura)return 'Precisa de parede embaixo'}
        else if(P.classe==='coisa'?!M.has(`c${i},${j},${k}`):!M.has(`c${i},${j},${k}`)&&![[0,1],[1,0],[0,-1],[-1,0]].some(([a,c],r)=>r===p[4]&&M.has(`c${i+a},${j+c},${k}`)))return 'Precisa de piso embaixo'
      }
      if(S.metal<P.m)return 'Falta metal: quebre pedras com o laser';if(S.cristal<P.c)return 'Falta cristal: quebre pedras com o laser'
      return null
    },
    poe(l,p){if(eu.porque(l,p))return false;const P=PECAS[p[0]];S.metal-=P.m;S.cristal-=P.c;S[l].p.push([...p]);muda('peca');return true},
    // What stands at a spot, the last put first: the thing, the wall, the floor.
    em(l,i,j,k,r){const b=S[l];if(!b)return -1;const M=mapa(b);for(const c of [`o${i},${j},${k}`,...casas(['parede',i,j,k,r]),`c${i},${j},${k}`,`d${i},${j},${k}`])if(M.has(c))return M.get(c);return -1},
    tira(l,n){const b=S[l],p=b?.p[n];if(!p)return null;if(p[0]==='domo'&&conta(b,'domo')<2)return null;b.p.splice(n,1);const P=PECAS[p[0]];S.metal+=P.m;S.cristal+=P.c;muda('peca');return p},
    // Somebody comes home. Tells what became of it: 'sumiu' if it was too long.
    visita(l){const b=S[l];if(!b)return null;const t=agora();if(t-b.visto>PRAZO){S[l]=null;muda('funda');return 'sumiu'}b.visto=t;grava();return 'ok'},
    // How long the machines went on by themselves, a day at the most, and what they have ready.
    pronto(l,gente=0){const b=S[l];if(!b)return {metal:0,cristal:0,horta:0,horas:0};const h=max(0,min(24,(agora()-b.prod)/36e5)),k=(1+.25*min(4,conta(b,'solar')))*(1+.25*min(8,gente)),n=conta(b,'mina');return {metal:floor(6*n*h*k),cristal:floor(2*n*h*k),horta:h>=2?min(8,conta(b,'horta')):0,horas:h}},
    recolhe(l,gente=0){const r=eu.pronto(l,gente);if(!r.metal&&!r.cristal&&!r.horta)return r;S[l].prod=agora();S.metal=min(9999,S.metal+r.metal);S.cristal=min(9999,S.cristal+r.cristal);muda('ganha');return r},
    // Whoever works there is paid by the day.
    get pago(){return S.salario===hoje(agora())},paga(){S.salario=hoje(agora());muda('turma')}
  }
  return eu
}
export const hoje=t=>new Date(t-3*36e5).toISOString().slice(0,10)
export const base=cria({guarda:globalThis.localStorage??{getItem:()=>null,setItem(){}}})
