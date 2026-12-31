// The posters of the arena: which of the five challenges to play, how it
// went, and the strip at the top while one is on. It is played by touch, by
// keyboard (1 to 5, or the arrows) and by gamepad.
import './arena.css'
import {icone} from '../ui/icones.js'
import {controle} from '../alianca/controle.js'
import {DESAFIOS,CORACOES,relogio,mostraRecorde} from './desafios.js'
const cartazes=new URL('../../../art/arena/cartazes.webp',import.meta.url).href

// `hold`: the game stands still behind it. `escolhe`: the posters are asked
// for again, from the button on the strip.
export function painelDaArena({hold=()=>{},escolhe:pede=()=>{},som=()=>{}}={}){
  let aberto=null
  const cartaz=i=>`style="background-image:url(${cartazes});background-position:${(100*i/(DESAFIOS.length-1)).toFixed(2)}% 0"`
  // A dialog that answers once, whichever way it is closed.
  function janela(classe,html,so,volta){
    fecha();const no=document.createElement('dialog');no.className='arena '+classe;no.innerHTML=html;document.body.append(no)
    return new Promise(ok=>{
      let r='fecha';const responde=x=>{if(aberto!==no)return;r=x;no.close()}
      no.addEventListener('close',()=>{no.remove();if(aberto===no)aberto=null;if(so)hold(false);ok(r)})
      no.addEventListener('cancel',e=>{e.preventDefault();responde(volta)})
      no.addEventListener('click',e=>{const b=e.target.closest('button');if(b)responde(b.dataset.r||null)})
      const setas=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']
      no.addEventListener('keydown',e=>{
        e.stopPropagation();const l=[...no.querySelectorAll('button')],k=+e.key
        if(k>=1&&k<=DESAFIOS.length&&classe==='cartazes'){responde(l[k-1].dataset.r);return}
        const i=setas.indexOf(e.key);if(i<0)return
        e.preventDefault();const a=l.indexOf(document.activeElement);l[(a+(i<2?-1:1)+l.length)%l.length].focus()
      })
      no.addEventListener('keyup',e=>e.stopPropagation())
      aberto=no;no.tabIndex=-1;if(so)hold(true);no.showModal();no.focus({preventScroll:true})
      const pad=controle(),olha=()=>{if(aberto!==no)return;pad(no);requestAnimationFrame(olha)};olha()
    })
  }
  // All of them: answers with one's id, or null for none.
  function escolhe({recordes={},so=true}={}){
    som('gongo')
    return janela('cartazes',`<h2>Escolha o desafio</h2><div class="botoes">${DESAFIOS.map((d,i)=>{const r=mostraRecorde(d.id,recordes[d.id]);return `<button type="button" class="cartaz" data-r="${d.id}"><span class="foto" ${cartaz(i)}></span><b>${d.nome}</b><span class="texto">${d.texto}</span>${r?`<em>${r}</em>`:recordes[d.id]?.v?'<em>Já venceu!</em>':''}</button>`}).join('')}<button type="button" class="fraco" data-r="">Agora não</button></div>`,so,null)
  }
  // How it went.
  function fim({desafio:d,venceu,tempo,ondas,novo,melhor,so=true}){
    const vivo=d.id==='vivo',i=DESAFIOS.indexOf(d)
    return janela('resultado'+(venceu?' venceu':''),`<span class="foto" ${cartaz(i)}></span><div class="dentro"><h2>${venceu?'Vitória!':'Fim de jogo!'}</h2><p>${d.fim}</p><p class="marca">${vivo?`Você chegou na <b>onda ${ondas}</b>`:`Tempo: <b>${relogio(tempo)}</b>`}</p>${novo?'<p class="novo">Novo recorde!</p>':melhor?`<p class="melhor">${vivo?'Recorde: onda '+melhor:'Recorde: '+relogio(melhor)}</p>`:''}
      <div class="botoes"><button type="button" data-r="denovo">Jogar de novo</button><button type="button" data-r="outro">Outro desafio</button><button type="button" class="fraco" data-r="sair">Ficar na praça</button></div></div>`,so,'sair')
  }
  function fecha(){const no=aberto;if(no){aberto=null;no.close()}}

  const faixa=document.createElement('div');faixa.className='arena-faixa';faixa.hidden=true;faixa.setAttribute('role','status');document.body.append(faixa)
  for(const tipo of ['pointerdown','touchstart','pointerup'])faixa.addEventListener(tipo,e=>{if(e.target.closest('button'))e.stopPropagation()})
  faixa.addEventListener('click',e=>{if(e.target.closest('button'))pede()})
  function mostra({chama=false,icon,texto,relogio:hora='',vidas=null}){
    faixa.hidden=!chama&&!texto;document.body.classList.toggle('em-arena',!!texto)
    faixa.innerHTML=chama?`<button type="button">${icone('chefe')}<span>Desafios</span></button>`:texto?`${icone(icon)}<span>${texto}</span>${hora?`<em>${hora}</em>`:''}${vidas===null?'':`<b class="${vidas===1?'ultimo':''}" aria-label="${vidas} corações">${Array.from({length:CORACOES},(_,i)=>`<i class="${i<vidas?'':'foi'}">${icone('coracao')}</i>`).join('')}</b>`}`:''
  }
  return {escolhe,fim,fecha,faixa:mostra,get aberto(){return !!aberto},dispose(){fecha();faixa.remove()}}
}
