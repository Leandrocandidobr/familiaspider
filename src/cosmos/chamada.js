// Calling the family aboard: the link that brings them, and how it is sent.
// (Only for trying it out at home: a line of its own.)
export const daqui=()=>{const l=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).get('linha');return l?[l]:undefined}
const SITE='https://leandrocandidobr.github.io/familiaspider/'
export const linkDaNave=id=>{const l=location,casa=/(^|\.)github\.io$|workers\.dev$/.test(l.hostname)||/^(localhost|127\.0\.0\.1)$/.test(l.hostname)?l.href:SITE;return new URL('nave.html?nave='+id,casa).href}
export async function chama(id){
  const u=linkDaNave(id),t='Bora de Capivara? Entra na minha nave: '+u;if(globalThis.Casa?.manda){globalThis.Casa.manda(t);return true}
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text:'Bora de Capivara? Entra na minha nave:',url:u});return true}catch(e){if(e?.name==='AbortError')return false}
  open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');return true
}
export const PORQUE={ninguem:'Essa nave já foi embora. Peça outro convite.',cheia:'A nave tá cheia!',versao:'Os jogos estão em versões diferentes. Atualize os dois.',rede:'Não deu pra conectar. Confere a internet.'}
