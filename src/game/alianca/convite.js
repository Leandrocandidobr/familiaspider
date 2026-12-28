// The question at the end of a mission: to join the alliance or not. A yes is
// stamped on a card with the hero's own picture.
import {svg,ALIANCAS} from './logos.js'
import {FALANTES,folhaUrl} from './falantes.js'
import {controle} from './controle.js'
const cara=(q,col)=>`<i style="background-image:url(${folhaUrl});background-position:${col*25}% ${FALANTES.indexOf(q)*20}%"></i>`
const LIDERES={nacao:['therezinha','bruna'],vida:['higinex','rafael']}
// `heroi`: {id, name, picture}; answers with {entrou, vestir}.
export function convite({id,heroi,hold=()=>{},som=()=>{},entra=()=>{}}){
  const A=ALIANCAS[id],[l,v]=LIDERES[id],no=document.createElement('dialog');no.className='convite';no.style.setProperty('--a',A.cor);no.style.setProperty('--b',A.cor2)
  const topo=(c1,c2)=>`<span class="raios"></span><div class="emblema">${svg(id)}<span class="lideres">${cara(l,c1)}${cara(v,c2)}</span></div>`
  no.setAttribute('aria-labelledby','convite-t')
  no.innerHTML=`<div class="dentro">${topo(3,3)}<h2 id="convite-t">Deseja se juntar à</h2><h3>Aliança ${A.curto}?</h3><p>${A.lema}. Dá pra fazer parte das duas alianças!</p><div class="botoes"><button type="button" data-r="sim">Sim, quero!</button><button type="button" class="fraco" data-r="nao">Agora não</button></div></div>`
  document.body.append(no);for(const type of ['keydown','keyup'])no.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  return new Promise(ok=>{
    let entrou=false,vestir=false
    no.addEventListener('close',()=>{no.remove();hold(false);ok({entrou,vestir})})
    no.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return
      if(b.dataset.r==='nao')return no.close()
      if(b.dataset.r==='sim'){
        entrou=true;entra();som('carimbo');setTimeout(()=>som('cheer'),380)
        const mulher=heroi.id==='bruna',cs=[A.cor2,'#ffffff',A.cor,'#ffd23f','#59d6ff']
        no.innerHTML=`<div class="dentro">${topo(3,3)}<h2>${mulher?'Bem-vinda':'Bem-vindo'} à</h2><h3>Aliança ${A.curto}!</h3><div class="carteira"><img src="${heroi.picture}" alt=""><div><b></b><span>Faz parte da aliança!</span></div>${svg(id)}</div><p>Você ganhou o traje da aliança!</p><div class="botoes"><button type="button" data-r="veste">Vestir agora</button><button type="button" class="fraco" data-r="fica">Depois</button></div><span class="confete">${Array.from({length:46},(_,i)=>`<i style="left:${(i*37)%100}%;background:${cs[i%5]};animation-delay:${-(i*.41)%3.4}s;--x:${((i*53)%120)-60}px;--g:${(i%2?1:-1)*(300+(i*71)%500)}deg"></i>`).join('')}</span></div>`
        no.querySelector('.carteira b').textContent=heroi.name;no.querySelector('button').focus({preventScroll:true});return
      }
      vestir=b.dataset.r==='veste';no.close()
    })
    hold(true);som('sinos');no.showModal()
    const pad=controle(),olha=()=>{if(!no.isConnected)return;pad(no);requestAnimationFrame(olha)};olha()
  })
}
