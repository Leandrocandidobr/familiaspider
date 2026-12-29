// The places a mission sends the hero to, pinned in the city itself: a yellow
// pin over each, seen through whatever stands before it, with how far it is
// written under it. One out of the view waits at the edge of the screen and
// points the way. It is the pin that says the distance, not the compass: it
// stands where the eye already is.
import {Vector3} from 'three'
import {icone} from './icones.js'
import {svg} from '../alianca/logos.js'
import {medida,tela} from '../../tela.js'

const MAIS=6,PERTO=7
// Room left at the edges: the compass, the mission's bar and what is being said
// above, less of it on a phone on its side; the thumbs' buttons below.
const BEIRA={lado:45,cima:168,baixo:.27}
export const metros=d=>d<995?Math.round(d)+' m':(d/1000).toFixed(1).replace('.',',')+' km'

// Where a pin stands on a screen of w by h: x and y in pixels, whether it had
// to be brought in to the edge, and the way it points there (0 up, clockwise).
// p: the place as the camera projects it; atras: whether it is behind.
export function lugarNaTela(p,atras,w,h,beira=BEIRA){
  let x=p.x*w/2,y=-p.y*h/2
  if(atras){x=-x;y=-y;if(Math.abs(y)<h*.2)y=h*.2}
  const L=w/2-beira.lado,T=h/2-Math.min(beira.cima,h*.3),B=h/2-h*beira.baixo
  const fora=atras||Math.abs(x)>L||y<-T||y>B
  if(fora){
    const k=Math.min(L/Math.max(1e-3,Math.abs(x)),(y<0?T:B)/Math.max(1e-3,Math.abs(y)))
    if(atras||k<1){x*=k;y*=k}
  }
  return {x:w/2+x,y:h/2+y,fora,rumo:Math.atan2(x,-y)}
}

// The corners under the thumbs are theirs: a pin waiting at the edge steps out
// of them, up its side of the screen, or sideways when it waits at the foot.
export function foraDosDedos(s,cantos,w){
  if(s.fora)for(const c of cantos){
    if(s.x<c.x0-28||s.x>c.x1+28||s.y<c.y0-46||s.y>c.y1+28)continue
    if(Math.abs(Math.sin(s.rumo))>.5&&c.y0>134)s.y=c.y0-50
    else s.x=c.x0>w/2?c.x0-34:c.x1+34
  }
  return s
}
// Where those corners are: read now and then, as they come and go by the finger.
function dedos(){
  let lidos=[],em=-1e9
  return (now,w)=>{
    if(now-em<1500)return lidos
    em=now;const lados=[null,null]
    for(const e of document.querySelectorAll('.touch button,.pad button,.stick')){
      const r=e.getBoundingClientRect();if(!r.width)continue
      const i=r.x+r.width/2>w/2?1:0,c=lados[i]??={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9}
      c.x0=Math.min(c.x0,r.left);c.y0=Math.min(c.y0,r.top);c.x1=Math.max(c.x1,r.right);c.y1=Math.max(c.y1,r.bottom)
    }
    return lidos=lados.filter(Boolean)
  }
}

// chao(x,z): how high the ground is there, for a mark that does not say.
export function pinos(page,chao=()=>0){
  const folha=medida(page),camada=document.createElement('div');camada.className='pinos';camada.setAttribute('aria-hidden','true')
  // Under all the rest of the page: what is said and the buttons stay whole.
  page.prepend(camada)
  const lista=[],cantos=dedos(),p=new Vector3(),v=new Vector3(),alturas=new Map();let visto=0
  function novo(){
    const el=document.createElement('div');el.className='pino';el.innerHTML='<b><i></i></b><s></s><span></span>';camada.append(el)
    return {el,seta:el.querySelector('s'),i:el.querySelector('i'),span:el.querySelector('span'),icon:'',dito:'',classe:'',on:false}
  }
  const altura=(m,now)=>{
    if(m.y!=null)return m.y
    const k=Math.round(m.x/2)+','+Math.round(m.z/2),h=alturas.get(k)
    if(h&&now-h.t<4000)return h.y
    if(alturas.size>40)alturas.clear()
    const y=chao(m.x,m.z);alturas.set(k,{y,t:now});return y
  }
  // marks: the compass's own (bussola.js); those with `pino` are pinned.
  return function draw(now,camera,at,marks){
    const w=folha.w||tela.w,h=folha.h||tela.h;let n=0
    if(w&&h)for(const m of marks){
      if(!m.pino||n>=MAIS)continue
      const base=altura(m,now),d=Math.hypot(m.x-at.x,(base-at.y)*.9,m.z-at.z)
      if(d<PERTO)continue
      const o=lista[n]??=novo();n++
      p.set(m.x,base+(m.alto??2.6),m.z);v.copy(p).applyMatrix4(camera.matrixWorldInverse);p.project(camera)
      const s=foraDosDedos(lugarNaTela(p,v.z>-.05,w,h),cantos(now,w),w),classe='pino'+(s.fora?' fora':'')+(m.principal?'':' outro')+(d<16?' perto':'')
      if(!o.on){o.el.hidden=false;o.on=true}
      if(classe!==o.classe)o.el.className=o.classe=classe
      const icon=m.logo?'@'+m.logo:m.icon;if(icon!==o.icon){o.icon=icon;o.i.innerHTML=m.logo?svg(m.logo):icone(m.icon)}
      const dito=metros(d);if(dito!==o.dito)o.span.textContent=o.dito=dito
      o.el.style.transform=`translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`
      if(s.fora)o.seta.style.transform=`rotate(${s.rumo.toFixed(2)}rad)`
    }
    for(let i=n;i<visto;i++){lista[i].el.hidden=true;lista[i].on=false}
    visto=n
  }
}
