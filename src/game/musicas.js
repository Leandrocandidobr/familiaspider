// The family's own songs, chosen on each device and kept on it alone
// (IndexedDB): never sent anywhere. The menu's page for them, and what the
// jukebox (tema.js) plays together with the game's.
import {head} from './input/ink.js'

const KINDS=[['cidade','Na cidade','a primeira abre o jogo'],['noite','De noite',''],['combate','Na briga de rua',''],['chefe','No chefe',''],['robos','Robôs gigantes','na Cidade dos Heróis'],['transforma','Transformação','virar Dino, juntar os robôs'],['espaco','No espaço','de nave']]
// Where a song goes, by what its file is called: "luta robos gigantes", "musica para noite".
const PISTAS=[['transforma',/transform|juntando|guerreir|morf|uniao/],['robos',/rob[oô]|gigante|mecha/],['espaco',/espa[cç]o|nave|planeta|lua/],['noite',/noite|noturn/],['chefe',/chef|boss|vil[aã]o/],['combate',/luta|briga|combate|monstro/]]
export const lugarDe=nome=>{const n=nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return PISTAS.find(([,r])=>r.test(n))?.[0]??'cidade'}
const open=()=>new Promise((ok,no)=>{
  const r=indexedDB.open('familia-musicas',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('songs',{keyPath:'id',autoIncrement:true})
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
})
async function store(mode,work){
  const db=await open()
  try{
    return await new Promise((ok,no)=>{
      const t=db.transaction('songs',mode),r=work(t.objectStore('songs'))
      t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)
    })
  }finally{db.close()}
}
// Songs picked together play in the order of their names: spy1, then spy2.
export async function guardar(files,kind='cidade'){
  const list=[...files].sort((a,b)=>a.name.localeCompare(b.name,'pt',{numeric:true}))
  for(const f of list)await store('readwrite',s=>s.add({kind:kind==='todas'?lugarDe(f.name):kind,name:f.name.replace(/\.[^.]+$/,''),blob:new Blob([f],{type:f.type||'audio/mpeg'})}))
  navigator.storage?.persist?.().catch(()=>{})
}
let shelf=[]
// Each keeps one address while the page is open: one may be playing.
const urls=new Map()
export async function own(){
  try{shelf=await store('readonly',s=>s.getAll())??[]}catch{shelf=[]}
  const lists={}
  for(const [kind] of KINDS){
    const mine=shelf.filter(s=>s.kind===kind).map(s=>{if(!urls.has(s.id))urls.set(s.id,URL.createObjectURL(s.blob));return urls.get(s.id)})
    if(mine.length)lists[kind]=mine
  }
  return lists
}

const safe=text=>String(text).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
export function songsPanel(changed){
  const node=document.createElement('div');node.className='guide musicas';node.setAttribute('role','group');node.setAttribute('aria-labelledby','songs-title')
  const file=document.createElement('input');file.type='file';file.accept='audio/*,.mp3,.m4a,.ogg,.wav';file.multiple=true;file.hidden=true
  let back=()=>{},close=()=>{},direct=false,kind='cidade',said=''
  function paint(){
    node.innerHTML=head('songs-title','Músicas',direct)+
      '<p class="note">Escolha músicas deste aparelho. Elas entram na roda com as do jogo e ficam só aqui.</p>'+
      '<p class="note">Pode escolher várias de uma vez: o jogo olha o nome do arquivo e põe cada uma no lugar certo.</p><button type="button" class="add" data-add="todas">Escolher todas de uma vez</button>'+
      KINDS.map(([id,name,hint])=>{
        const mine=shelf.filter(s=>s.kind===id)
        return `<section><h3>${name}${hint?` <small>${hint}</small>`:''}</h3>`+
          (mine.length?`<ul>${mine.map(s=>`<li><span>${safe(s.name)}</span><button type="button" data-drop="${s.id}" aria-label="Tirar ${safe(s.name)}">Tirar</button></li>`).join('')}</ul>`:'<p class="note">Só as do jogo, por enquanto.</p>')+
          `<button type="button" class="add" data-add="${id}">Escolher música</button></section>`
      }).join('')+`<p class="note" role="status">${safe(said)}</p>`
    node.append(file)
  }
  async function refresh(){await changed(await own());paint()}
  file.addEventListener('change',async()=>{
    const files=[...file.files];file.value=''
    if(!files.length)return
    said='Guardando…';paint()
    try{
      await guardar(files,kind)
      said=kind==='todas'?files.map(f=>f.name.replace(/\.[^.]+$/,'')+': '+(KINDS.find(k=>k[0]===lugarDe(f.name))?.[1]??'')).join('. ')+'.':files.length>1?files.length+' músicas guardadas.':'Música guardada.'
    }catch{said='Não deu pra guardar. Pode faltar espaço no aparelho.'}
    await refresh()
  })
  node.addEventListener('click',async e=>{
    const hit=e.target.closest('button');if(!hit)return
    if(hit.dataset.act==='back')return back()
    if(hit.dataset.act==='close')return close()
    if(hit.dataset.add){kind=hit.dataset.add;file.multiple=true;file.click();return}
    if(hit.dataset.drop){await store('readwrite',s=>s.delete(Number(hit.dataset.drop))).catch(()=>{});said='';await refresh()}
  })
  return {node,label:'Músicas',open(panel,done,from='menu',shut=done){
    back=done;close=shut;direct=from==='play';said='';paint();panel.append(node)
    own().then(()=>paint())
    node.querySelector('[data-act]')?.focus({preventScroll:true})
  }}
}
