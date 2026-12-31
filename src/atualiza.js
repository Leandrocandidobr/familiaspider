// Inside the family's Android app the game brings itself up to date: the app
// fetches what was last published and opens it (android/…/Jogo.java and
// Atualiza.java). Here is the page's side: it tells the app how its opening
// goes, so that a version that does not run is given up, and shows in the menu
// what the app says. In a browser there is none of this, and nothing to show.
const casa=globalThis.Casa
export const noApp=typeof casa?.estado==='function'
const ouvintes=new Set()

export function estado(){
  if(!noApp)return null
  const [numero=0,pronta,app,vindo,feito=0,total=0]=String(casa.estado()).split(' ').map(Number)
  return {numero,pronta:!!pronta,app:!!app,vindo:!!vindo,parte:total>0?Math.min(1,feito/total):0}
}
// f(estado) after each change the app tells of. Returns a function that stops it.
export const ouve=f=>{ouvintes.add(f);return ()=>ouvintes.delete(f)}
if(noApp)globalThis.casaAviso=()=>{const e=estado();for(const f of ouvintes)f(e)}

// Which version this is. Its number is the second it was published, so it says
// the day and the time: whoever opens the menu sees that the game has changed.
// The app knows the one it serves; a browser reads the file the app reads.
let doSite=0
export const numero=()=>noApp?estado().numero:doSite
const dois=n=>String(n).padStart(2,'0')
export function quando(n=numero()){
  if(!(n>0))return ''
  const d=new Date(n*1000)
  return `${dois(d.getDate())}/${dois(d.getMonth()+1)} · ${dois(d.getHours())}:${dois(d.getMinutes())}`
}
if(!noApp&&typeof document!=='undefined'&&/^https?:$/.test(globalThis.location?.protocol??''))
  fetch(new URL('versao.txt',document.baseURI)).then(r=>r.ok?r.text():'').then(t=>{doSite=Number(/^numero (\d+)$/m.exec(t)?.[1])||0}).catch(()=>{})

// The page began; it is running; it could not go on.
if(noApp)casa.comecou?.()
export const rodou=()=>{if(noApp)casa.roda?.()}
export const falhou=()=>{if(noApp)casa.falhou?.()}

// The menu's button: {texto, vivo: something to do, vai(): what a press does}, or null.
let pediu=0
export function botao(agora=Date.now()){
  const e=estado()
  if(!e)return null
  if(e.vindo)return {texto:e.parte?`Baixando ${Math.round(100*e.parte)}%`:'Baixando…',vai(){}}
  if(e.pronta)return {texto:'Atualizar agora',vivo:true,vai:()=>casa.troca?.()}
  if(e.app)return {texto:'Baixar app novo',vivo:true,vai:()=>casa.baixaApp?.()}
  if(agora-pediu<2600)return {texto:'Procurando…',vai(){}}
  return {texto:pediu?'Já é a última':'Atualizar',vai(){pediu=Date.now();casa.procura?.();setTimeout(()=>globalThis.casaAviso?.(),2700)}}
}
