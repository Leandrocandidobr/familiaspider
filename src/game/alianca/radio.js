// The communicator: whoever leads an alliance, on a small screen at the top of
// the picture, their mouth going as the words come. It rings, crackles, is
// broken into by a villain, and at the end may ask something. The game goes on
// behind it. `agora` tells the great screens of the city who is on.
import {svg,ALIANCAS} from './logos.js'
import {FALANTES,DADOS,cara,folhaUrl} from './falantes.js'
import {voz} from './voz.js'
import {icone} from '../ui/icones.js'
import {controle} from './controle.js'
import './alianca.css'

const {sin,max,min}=Math
export function radio({som=()=>{},comSom=()=>true}){
  const no=document.createElement('section');no.className='radio';no.hidden=true;no.setAttribute('role','status');no.setAttribute('aria-live','polite');document.body.append(no)
  for(const type of ['pointerdown','pointerup','touchstart'])no.addEventListener(type,e=>e.stopPropagation())
  const agora={quem:null,falando:false,col:0,lin:0,ruido:0,presenca:false}
  let atual=null,quadro=0,t0=0,pisca=2.6,pad=null
  // The face: which of its five pictures.
  function rosto(dt,t){
    const o=atual;if(!o)return
    let col=0
    if(o.toca)col=(t%2.4)>2.2?4:3
    else if(o.falando){const k=t*7.3,a=.38+.62*(sin(k)*.5+sin(k*1.73+1.1)*.32+sin(k*.61+.4)*.30);col=sin(t*1.9)>.93?0:a>.62?2:a>.24?1:0}
    else{pisca-=dt;if(pisca<-.13)pisca=2+3*Math.random();col=pisca<0?4:o.alegre?3:0}
    agora.quem=o.quem;agora.falando=!!o.falando;agora.col=col;agora.lin=FALANTES.indexOf(o.quem);agora.presenca=!!o.presenca;agora.ruido+=(o.ruido-agora.ruido)*min(1,dt*(o.ruido>agora.ruido?20:2.4))
    const img=no.querySelector('.rosto');if(img&&img.q!==col+'/'+agora.lin){img.q=col+'/'+agora.lin;img.style.backgroundPosition=cara(o.quem,col)}
    no.style.setProperty('--ruido',agora.ruido.toFixed(2))
    if(o.falando)for(const [i,b] of [...no.querySelectorAll('.ondas i')].entries())b.style.transform=`scaleY(${(.2+.8*Math.abs(sin(t*9+i*1.7)*sin(t*3.1+i))).toFixed(2)})`
    if(DADOS[o.quem]?.alianca===null)img&&(img.style.transform=`translate(${(sin(t*41)*1.5).toFixed(1)}px,${(sin(t*33)*1.5+(o.falando?sin(t*15)*2:0)).toFixed(1)}px) scale(1.04)`)
  }
  function corre(now){
    if(!atual){quadro=0;return}
    const t=now/1000,dt=min(.1,t-(t0||t));t0=t;passo(dt);rosto(dt,t);if(!document.querySelector('dialog[open]'))pad?.(no,toque);quadro=requestAnimationFrame(corre)
  }
  function passo(dt){
    const o=atual;if(!o||o.toca)return
    if(o.escritas<o.texto.length){
      const antes=o.escritas;o.conta+=dt*o.ritmo;o.escritas=min(o.texto.length,Math.floor(o.conta))
      if(o.escritas!==antes){o.dito.textContent=o.texto.slice(0,o.escritas);o.resto.textContent=o.texto.slice(o.escritas)
        if(!o.comVoz&&(o.nota=(o.nota??0)+1)%3===1&&/\w/.test(o.texto[o.escritas-1]??''))som('voz',DADOS[o.quem]?.bipe??220)}
    }else if(!o.dita){o.dita=true}
    o.falando=o.comVoz?!o.calou:!o.dita
    if(o.dita&&(!o.comVoz||o.calou)){o.espera-=dt;if(o.espera<0&&o.segue)o.segue()}
  }
  function monta(o){
    const d=DADOS[o.quem],id=o.alianca??d.alianca,A=ALIANCAS[id]??{cor:'#2b2f45',cor2:'#59d6ff',tinta:'#fff'},mau=d.alianca===null
    no.className='radio'+(mau?' mau':'')+(o.presenca?' presente':'')+(o.toca?' toca':'');no.style.setProperty('--a',mau?'#141a2e':A.cor);no.style.setProperty('--b',mau?'#59d6ff':A.cor2)
    no.innerHTML=`<div class="tela"><div class="rosto" style="background-image:url(${folhaUrl})"></div><span class="chuvisco"></span><span class="ondas">${'<i></i>'.repeat(5)}</span></div><div class="diz"><header>${mau?icone('raio'):svg(id)}<b></b><small></small>${o.toca?'':`<button type="button" class="alto" aria-pressed="${voz.ligada}" aria-label="Voz">${icone(voz.ligada?'som':'mudo')}</button>`}</header><p><span class="dito"></span><span class="resto"></span></p><div class="botoes"></div></div>`
    no.querySelector('header b').textContent=d.nome;no.querySelector('small').textContent=mau?d.cargo:o.toca?'está chamando':A.curto??''
    o.dito=no.querySelector('.dito');o.resto=no.querySelector('.resto');no.hidden=false;document.body.classList.add('com-radio')
    if(!quadro){t0=0;quadro=requestAnimationFrame(corre)}
  }
  function linha(o,texto,ultima){
    o.texto=texto;o.escritas=0;o.conta=0;o.dita=false;o.calou=false;o.ritmo=max(26,min(46,texto.length/2.6));o.espera=ultima&&o.botoes?.length?1e9:.9+(voz.ligada&&voz.tem&&comSom()?0:texto.length*.026)
    o.dito.textContent='';o.resto.textContent=texto
    o.comVoz=voz.ligada&&voz.tem&&comSom()
    if(o.comVoz){const n=o.nVoz=(o.nVoz??0)+1;voz.fala(o.quem,texto).then(ok=>{if(atual!==o||o.nVoz!==n)return;o.calou=true;if(!ok)o.comVoz=false})}
  }
  const botoes=(o,lista)=>{const d=no.querySelector('.botoes');d.replaceChildren(...lista.map((b,i)=>{const e=document.createElement('button');e.type='button';e.className=b.fraco?'fraco':'';e.innerHTML=(b.icon?icone(b.icon):'')+'<span></span>';e.lastChild.textContent=b.nome;e.onclick=()=>o.fim(i);return e}))}
  function some(){voz.cala();atual=null;agora.quem=null;agora.falando=false;no.hidden=true;no.replaceChildren();document.body.classList.remove('com-radio')}
  // Lines one after another, by whoever says each: 'text', or [who, 'text'].
  // Answers with the number of the button pressed, or -1.
  function fala(quem,linhas,{botoes:bs=null,presenca=false,alegre=false,ruido=.16,alianca,entra=true}={}){
    atual?.fim(-1);pad=controle();const l=linhas.map(x=>Array.isArray(x)?{quem:x[0],texto:x[1],antes:x[2]}:{quem,texto:x})
    return new Promise(ok=>{
      let i=-1
      const o={quem:l[0].quem,presenca,alegre,ruido,botoes:bs,alianca}
      o.fim=r=>{if(atual!==o)return;some();ok(r)}
      o.segue=()=>{
        voz.cala();i++
        if(i>=l.length)return bs?.length?undefined:o.fim(-1)
        const x=l[i],mau=DADOS[x.quem].alianca===null;if(i===0||x.quem!==o.quem){o.quem=x.quem;monta(o);agora.ruido=presenca?0:1;o.ruido=mau?.42:ruido;if(!presenca)som(mau?'interfere':'chiado')}
        x.antes?.();no.querySelector('.botoes').replaceChildren();linha(o,x.texto,i===l.length-1);if(i===l.length-1&&bs?.length)botoes(o,bs)
      }
      atual=o;if(entra&&!presenca)som('radio');o.segue()
    })
  }
  // A tap brings all of the line, and then the next.
  no.addEventListener('click',e=>{
    const b=e.target.closest('button');if(b?.classList.contains('alto')){voz.liga(!voz.ligada);b.setAttribute('aria-pressed',voz.ligada);b.innerHTML=icone(voz.ligada?'som':'mudo');if(atual)atual.comVoz=false;return}
    if(!b)toque()
  })
  function toque(){
    const o=atual;if(!o||o.toca)return
    if(o.escritas<o.texto.length){o.conta=o.texto.length;return}
    if(o.espera<1e8)o.segue()
  }
  addEventListener('keydown',e=>{const o=atual;if(!o||e.repeat||e.target instanceof HTMLInputElement||document.querySelector('dialog[open]'))return;if(e.code==='KeyE'||e.code==='Enter'){const b=no.querySelector('.botoes button');if(b){e.preventDefault();b.click()}}})
  // It rings: true once it is answered, false if not in `tempo` seconds.
  function chama(quem,{tempo=16,texto='Atenda, herói!'}={}){
    atual?.fim(-1);pad=controle()
    return new Promise(ok=>{
      let n=0;const o={quem,toca:true,ruido:.35,alegre:true};let relogio=0
      o.fim=i=>{if(atual!==o)return;clearInterval(relogio);some();ok(i===0)}
      atual=o;monta(o);o.dito.textContent=texto;botoes(o,[{nome:'Atender',icon:'radio'},{nome:'Recusar',icon:'fechar',fraco:true}]);som('toca');relogio=setInterval(()=>{if(document.hidden)return;n+=2.4;if(n>=tempo)return o.fim(-1);som('toca')},2400)
    })
  }
  return {fala,chama,agora,cala(){atual?.fim(-1)},get aberto(){return !!atual},get tocando(){return !!atual?.toca}}
}
