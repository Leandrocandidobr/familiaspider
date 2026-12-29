// "Baixa": the game for a phone with a small card and little memory, such as
// a Moto E7 (two gigabytes, a PowerVR GE8320). Such a phone was drawing at
// the light tier's lowest level already and still showed ten frames a second:
// what weighed was not the count of pixels alone but the million triangles of
// a view down an avenue, and the work done for each pixel, twice. So Baixa is
// not one more step of the live ladder (quality.js) but a way of its own of
// making and drawing the city, chosen before anything is made:
//   the city ends in the haze some hundreds of metres off, and what stands
//   past that is not drawn at all (vista.js);
//   each surface has one sheet, one shadow and none of the print's marks
//   (render/wash.frag, LEVE), and the picture is finished in one short pass
//   (render/finish-leve.frag);
//   fewer cars, people and props, and no richer layers past the next corner.
// The rest of the game is the same: the same streets, walls, missions, and
// the same way of playing with somebody whose phone draws it all.
//
// It is said here and read everywhere, because a shader's text and a tile's
// layers are made of it: `leve` is one answer for the whole page, and
// changing it (game/ui/grafico.js) opens the page again.

// What can be asked for, as it is kept: by itself, Baixa, Média and Alta.
export const escolhas=['auto','leve','low','high']
export const nomes={auto:'Automática',leve:'Baixa',low:'Média',high:'Alta'}
export const chave='swing-quality'
// The name of this device's card, and whether Auto found it too weak in play.
const placaKey='swing-placa',sofreKey='swing-sofre'

const guarda=(f,senao=null)=>{try{return f()}catch{return senao}}
const kept=k=>guarda(()=>localStorage.getItem(k))
export const guardaPlaca=nome=>{if(nome&&nome!==kept(placaKey))guarda(()=>localStorage.setItem(placaKey,String(nome).slice(0,120)))}
export const sofreu=(on=true)=>guarda(()=>on?localStorage.setItem(sofreKey,'1'):localStorage.removeItem(sofreKey))

// Cards that cannot draw the city as the light tier does: some fifty billion
// operations a second or fewer, where the light tier wants three times that.
//   PowerVR  the Rogue G6 and GE8 families (Helio A and G2x-G3x, Unisoc)
//   Mali     the T families and the smallest of the G: G31, G51, and G52 and
//            G57 where the name says a single core
//   Adreno   the 300s and 400s, and 504 to 509
export const placaFraca=nome=>/powervr.*\b(sgx|gx?6\d{3}|ge8\d{3})/i.test(nome||'')||
  /mali-?\s?(4\d\d|t\d{3})/i.test(nome||'')||/mali-?\s?g(31|51)\b/i.test(nome||'')||/mali-?\s?g(52|57)\s?(mc|mp)1\b/i.test(nome||'')||
  /adreno\D{0,8}(3\d\d|4\d\d|50[4-9])\b/i.test(nome||'')

// Whether this device is one of those. coarse: held in the hand; memory: the
// gigabytes the browser tells of (none on an iPhone, which is never one).
export const fraco=({coarse=false,memory,placa,sofre=false}={})=>!!coarse&&(memory<=2||placaFraca(placa)||!!sofre)

// The name of the card, asked of a context of its own the first time a phone
// that might be one of those opens the game, and kept.
function perguntaPlaca(){
  const antes=kept(placaKey)
  if(antes!==null)return antes
  return guarda(()=>{
    const gl=document.createElement('canvas').getContext('webgl2',{antialias:false,depth:false,powerPreference:'low-power'})
    if(!gl)return ''
    const info=gl.getExtension('WEBGL_debug_renderer_info'),nome=String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')
    guardaPlaca(nome);gl.getExtension('WEBGL_lose_context')?.loseContext();return nome
  },'')
}

// ?quality= asks for one for this visit, over the choice kept in Ajustes.
export function escolhida(search=typeof location==='undefined'?'':location.search){
  const pedida=new URLSearchParams(search).get('quality')
  return escolhas.includes(pedida)?pedida:escolhas.includes(kept(chave))?kept(chave):'auto'
}

const pagina=typeof document!=='undefined'&&typeof matchMedia==='function'
const captura=typeof __CAPTURE__!=='undefined'&&!!__CAPTURE__&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('proof')
// Whether Auto takes this device for a weak one.
export const pequeno=pagina&&!captura&&guarda(()=>{
  const coarse=matchMedia('(pointer:coarse)').matches,memory=navigator.deviceMemory
  if(!coarse||memory===undefined)return false
  return fraco({coarse,memory,sofre:kept(sofreKey)==='1',placa:memory>2&&memory<=4?perguntaPlaca():''})
},false)
export const leve=pagina&&!captura&&(escolhida()==='leve'||escolhida()==='auto'&&pequeno)

// A phone Auto did not take for a weak one, and that shows itself to be: with
// nothing left to shed, fewer than LENTO frames a second for most of a stretch
// of play. Says so once: seconds since the last frame, and whether the picture
// is at its least. One slow stretch (a call, a download) is not enough.
export const LENTO=21
export function sufoco({limite=30,janela=5}={}){
  let tempo=0,quadros=0,lento=0,dito=false
  return (segundos,minimo)=>{
    if(dito||!(segundos>0)||segundos>1)return false
    if(!minimo){tempo=quadros=0;return false}
    tempo+=segundos;quadros++
    if(tempo<janela)return false
    lento=Math.max(0,lento+(quadros/tempo<LENTO?tempo:-tempo));tempo=quadros=0
    return dito=lento>=limite
  }
}
