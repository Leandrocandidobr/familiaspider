// What people in the street say, in a bubble over their heads: a word or two,
// with a picture for whoever cannot read yet.
import * as T from 'three'
import {icone} from '../ui/icones.js'
import {tela} from '../../tela.js'

export function baloes(ctx){
  const camada=document.createElement('div');camada.className='chamado-baloes';camada.setAttribute('aria-hidden','true');document.body.append(camada)
  const vivos=new Map(),v=new T.Vector3()
  // `onde`: gives the point it hangs over; `tempo` in seconds, 0 until told.
  function diz(quem,texto,onde,{tempo=2.6,icon='',cor='#fff',longe=46}={}){
    let o=vivos.get(quem)
    if(!o){const no=document.createElement('div');camada.append(no);vivos.set(quem,o={no,chave:''})}
    const chave=texto+icon+cor;if(o.chave!==chave){o.chave=chave;o.no.style.setProperty('--balao',cor);o.no.innerHTML=(icon?icone(icon):'')+(texto?'<span></span>':'');if(texto)o.no.lastChild.textContent=texto;o.no.classList.remove('surge');void o.no.offsetWidth;o.no.classList.add('surge')}
    o.onde=onde;o.resta=tempo||1e9;o.longe=longe
  }
  function cala(quem){const o=vivos.get(quem);if(!o)return;o.no.remove();vivos.delete(quem)}
  function passo(dt,camera){
    if(!vivos.size||!camera)return
    const duo=document.body.classList.contains('duo'),W=duo?tela.w/2:tela.w,H=tela.h,e=camera.position
    for(const [quem,o] of vivos){
      if((o.resta-=dt)<=0){cala(quem);continue}
      const p=o.onde();if(!p){cala(quem);continue}
      const d=e.distanceTo(p);v.copy(p).project(camera)
      const some=v.z>1||d>o.longe||Math.abs(v.x)>1.02||Math.abs(v.y)>1.05;o.no.hidden=some;if(some)continue
      const k=Math.max(.62,Math.min(1.06,11/Math.max(6,d)+.30)),x=Math.max(64,Math.min(W-64,(v.x*.5+.5)*W)),y=Math.max(92,Math.min(H-40,(.5-v.y*.5)*H))
      o.no.style.transform=`translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`
    }
  }
  return {diz,cala,passo,limpa(){for(const q of [...vivos.keys()])cala(q)},dispose(){camada.remove();vivos.clear()}}
}
