// The shop: others of the family, powers and their levels, and clothes. All of
// it with the game's own money, which comes from playing.
import {icone,poderes} from '../game/ui/icones.js'
import {conta} from './conta.js'
import {TABELA} from './tabela.js'
import {folha,valor,carteira,limpo} from './folha.js'
import {BICHOS,qual,leva} from '../game/bicho/lista.js'

const FOTOS=import.meta.glob('../../art/roupas/*.webp',{eager:true,query:'?url',import:'default'})
const DELES=import.meta.glob('../../art/bichos/*.webp',{eager:true,query:'?url',import:'default'})
const foto=(h,r)=>FOTOS[`../../art/roupas/${h}-${r}.webp`]??''
const FALA={corda:'Balança na teia e puxa robô de longe.',forte:'Pulo gigante, escala prédio e levanta carro.',veloz:'Corre em cima da água e bate num piscar.',covid:'Gruda em tudo e se estica na gosma.',voador:'Voa por cima da cidade inteira.'}
// What a level is worth: how much harder it hits, and how much faster it goes (poder.js).
export function loja({heroes,suits,hold,quem,troca,veste,poder,roupas,som=()=>{}}){
  const L=TABELA.loja;let certeza='',dequem=null
  const preco=(tipo,id)=>L[tipo].itens?.[id]?.preco??L[tipo].preco,cabe=p=>conta.tudo||['g','m','c'].every(k=>(p?.[k]??0)<=conta[k])
  // A press to ask, a second to be sure.
  const botao=(faz,id,p,verbo)=>`<button type="button" class="compra ${cabe(p)?'':'curto'}" data-faz="${faz}" data-id="${id}">${certeza===faz+id?'<span>Confirmar?</span>':verbo?`<span>${verbo}</span>`:''}${valor(p)}</button>`
  const P=folha({nome:'loja',titulo:'Loja',topo:carteira,hold,abas:[['poder','raio','Poderes'],['heroi','gente','Personagens'],['roupa','roupa','Roupas'],['mascote','pata','Bichinhos']],pinta(aba){
    if(!conta.estado)return '<p>Monte o seu time primeiro.</p>'
    if(aba==='heroi')return `<div class="cartas">${heroes.map(h=>{const tem=conta.tem('heroi',h.id),vende=!!L.heroi.itens[h.id];return `<div class="carta ${tem?'':'falta'}"><img src="${h.picture}" alt="" width="112" height="112"><b>${h.name}</b>${tem?h.id===quem()?`<span class="ja">${icone('certo')}Jogando</span>`:`<button type="button" class="outro" data-faz="joga" data-id="${h.id}"><span>Jogar</span></button>`:vende?botao('heroi',h.id,preco('heroi',h.id)):`<span class="ja">${icone('cadeado')}${h.espera?'Está no espaço':'Salve na cidade'}</span>`}</div>`}).join('')}</div>`
    if(aba==='mascote'){const vai=qual();return `<div class="cartas bichos">${BICHOS.map(b=>{const tem=conta.tem('mascote',b.id);return `<div class="carta ${tem?'':'falta'}"><img src="${DELES[`../../art/bichos/${b.id}.webp`]??''}" alt="" width="150" height="150"><b>${b.nome}</b><em>${b.o}</em>${tem?b.id===vai?`<button type="button" class="outro" data-faz="guarda" data-id="${b.id}"><span>Deixar em casa</span></button>`:`<button type="button" class="outro" data-faz="leva" data-id="${b.id}"><span>Levar junto</span></button>`:botao('mascote',b.id,preco('mascote',b.id))}</div>`}).join('')}</div><p>O bichinho anda com você, sobe nas suas costas quando você voa e dá uma mordidinha nos inimigos.</p>`}
    if(aba==='poder')return `<ul class="poderes-loja">${suits.map(s=>{
      const tem=conta.tem('poder',s.id),n=conta.nivel('poder',s.id),N=L.poder.nivel,o=L.poder.itens[s.id],falta=(o.pede??[]).filter(([t,i])=>!conta.tem(t,i)).map(([,i])=>suits.find(x=>x.id===i)?.name)
      return `<li class="${tem?'':'falta'}"><i class="poder-${s.id}">${icone(poderes[s.id][0])}</i><div><b>${s.name}</b><span>${FALA[s.id]}</span>${tem?`<span class="niveis" aria-label="Nível ${n} de ${N.max}">${Array.from({length:N.max},(_,i)=>`<u class="${i<n?'on':''}"></u>`).join('')}<em>Nível ${n}</em></span>`:''}</div>
        ${tem?n>=N.max?`<span class="ja">${icone('certo')}No máximo</span>`:botao('nivel',s.id,N.precos?.[n-1]??N.preco,'Subir'):falta.length?`<span class="ja">${icone('cadeado')}${falta.length===1?'Falta '+falta[0]:'Precisa dos outros '+(o.pede.length)}</span>`:botao('poder',s.id,preco('poder',s.id),'Comprar')}</li>`}).join('')}</ul><p>Medalha só sai em missão. Cada nível deixa o poder mais forte e mais rápido.</p>`
    const meus=heroes.filter(h=>conta.tem('heroi',h.id)),h=meus.find(x=>x.id===(dequem??quem()))??meus[0];if(!h)return ''
    return `<div class="caras" role="group" aria-label="De quem">${meus.map(x=>`<button type="button" data-faz="dequem" data-id="${x.id}" aria-pressed="${x===h}" aria-label="${x.name}"><img src="${x.picture}" alt="" width="52" height="52"></button>`).join('')}</div>
      <div class="cartas roupas">${roupas(h.id).map(r=>`<div class="carta ${r.aberta?'':'falta'}"><img src="${foto(h.id,r.id)}" alt="" width="150" height="190" loading="lazy"><b>${limpo(r.name)}</b>${r.aberta?h.id===quem()?r.usando?`<span class="ja">${icone('certo')}Usando</span>`:`<button type="button" class="outro" data-faz="veste" data-id="${r.id}"><span>Vestir</span></button>`:`<span class="ja">${icone('certo')}É sua</span>`:r.premio?`<span class="ja">${icone('missao')}${limpo(r.premio)}</span>`:r.falta?`<span class="ja">${icone('cadeado')}${limpo(r.falta)}</span>`:botao('roupa',h.id+':'+r.id,preco('roupa'))}</div>`).join('')}</div>`
  },async clica(b,faz,id){
    if(faz==='dequem'){dequem=id;certeza='';return P.refaz()}
    if(faz==='leva'||faz==='guarda'){const b=BICHOS.find(x=>x.id===id);leva(faz==='leva'?id:null);som('ok');certeza='';return P.diz(faz==='leva'?b.nome+' vai com você!':b.nome+' ficou em casa.')}
    if(faz==='joga'){som('ok');P.fecha();return troca(id)}
    if(faz==='veste'){const r=veste(id);if(r)som('ok');return P.refaz()}
    if(certeza!==faz+id){certeza=faz+id;return P.refaz()}
    certeza='';const tipo=faz==='nivel'?'poder':faz,n=tipo==='roupa'?'A roupa é sua!':tipo==='mascote'?BICHOS.find(b=>b.id===id)?.nome+' agora é da sua turma!':tipo==='heroi'?heroes.find(h=>h.id===id)?.name+' entrou pro time!':faz==='nivel'?null:suits.find(s=>s.id===id)?.name+' é seu!'
    const r=await P.tenta(b,()=>conta.compra(tipo,id),n??'');if(!r?.ok)return som('nao');som('compra');if(tipo==='mascote')leva(id);if(faz==='nivel')P.diz(suits.find(s=>s.id===id)?.name+' subiu pro nível '+conta.nivel('poder',id)+'!');poder()
  },aoFechar(){certeza='';dequem=null}})
  return P
}
