// The shop: others of the family, powers and their levels, and clothes. All of
// it with the game's own money, which comes from playing.
import {icone,poderes} from '../game/ui/icones.js'
import {conta} from './conta.js'
import {TABELA} from './tabela.js'
import {folha,valor,carteira,limpo} from './folha.js'
import {BICHOS,qual,leva} from '../game/bicho/lista.js'
import {EXTRAS,LUGARES,TONS,vestido,poe as poeExtra,tira as tiraExtra} from '../game/extras/lista.js'
import {FROTA,PECAS,TINTAS,hangar} from '../cosmos/hangar.js'

const FOTOS=import.meta.glob('../../art/roupas/*.webp',{eager:true,query:'?url',import:'default'})
const DELES=import.meta.glob('../../art/bichos/*.webp',{eager:true,query:'?url',import:'default'})
const DAS_NAVES=import.meta.glob('../../art/naves/*.webp',{eager:true,query:'?url',import:'default'})
const DOS_EXTRAS=import.meta.glob('../../art/extras/*.webp',{eager:true,query:'?url',import:'default'})
const CORES_=[['pintura','Pintura'],['casco','Casco'],['luzes','Luzes']],hexa=n=>'#'+n.toString(16).padStart(6,'0')
const foto=(h,r)=>FOTOS[`../../art/roupas/${h}-${r}.webp`]??''
const FALA={corda:'Balança na teia e puxa robô de longe.',forte:'Pulo gigante, escala prédio e levanta carro.',veloz:'Corre em cima da água e bate num piscar.',covid:'Gruda em tudo e se estica na gosma.',voador:'Voa por cima da cidade inteira.'}
// What a level is worth: how much harder it hits, and how much faster it goes (poder.js).
export function loja({heroes,suits,hold,quem,troca,veste,poder,roupas,som=()=>{}}){
  const L=TABELA.loja;let certeza='',dequem=null
  const preco=(tipo,id)=>L[tipo].itens?.[id]?.preco??L[tipo].preco,cabe=p=>conta.tudo||['g','m','c'].every(k=>(p?.[k]??0)<=conta[k])
  // A press to ask, a second to be sure.
  const botao=(faz,id,p,verbo)=>`<button type="button" class="compra ${cabe(p)?'':'curto'}" data-faz="${faz}" data-id="${id}">${certeza===faz+id?'<span>Confirmar?</span>':verbo?`<span>${verbo}</span>`:''}${valor(p)}</button>`
  const P=folha({nome:'loja',titulo:'Loja',topo:carteira,hold,abas:[['poder','raio','Poderes'],['heroi','gente','Personagens'],['roupa','roupa','Roupas'],['extra','mascara','Misturar'],['nave','nave','Naves'],['mascote','pata','Bichinhos']],pinta(aba){
    if(!conta.estado)return '<p>Monte o seu time primeiro.</p>'
    if(aba==='heroi')return `<div class="cartas">${heroes.map(h=>{const tem=conta.tem('heroi',h.id),vende=!!L.heroi.itens[h.id];return `<div class="carta ${tem?'':'falta'}"><img src="${h.picture}" alt="" width="112" height="112"><b>${h.name}</b>${tem?h.id===quem()?`<span class="ja">${icone('certo')}Jogando</span>`:`<button type="button" class="outro" data-faz="joga" data-id="${h.id}"><span>Jogar</span></button>`:vende?botao('heroi',h.id,preco('heroi',h.id)):`<span class="ja">${icone('cadeado')}${h.espera?'Está no espaço':'Salve na cidade'}</span>`}</div>`}).join('')}</div>`
    if(aba==='nave'){
      const vai=hangar.qual,V=L.nave
      return `<div class="cartas bichos naves">${FROTA.map(n=>{const tem=hangar.tem(n.id),minha=n===vai,p=preco('nave',n.id),volta=p&&{g:Math.floor((p.g??0)*V.vende)};return `<div class="carta ${tem?'':'falta'}"><img src="${DAS_NAVES[`../../art/naves/${n.id}.webp`]??''}" alt="" width="260" height="180"><b>${n.nome}</b><em>${n.o}</em>${tem?minha?`<span class="ja">${icone('certo')}É a que vem</span>`:`<button type="button" class="outro" data-faz="voa" data-id="${n.id}"><span>Usar essa</span></button>`:botao('nave',n.id,p)}${tem&&V.itens[n.id]&&!conta.tudo?`<button type="button" class="outro vende" data-faz="vende" data-id="${n.id}">${certeza==='vende'+n.id?'<span>Vender mesmo?</span>':'<span>Vender</span>'}${valor(volta,'+')}</button>`:''}</div>`}).join('')}</div>
        <p>Além da Jabuticaba, cabe mais uma pequena e uma capital. A Capivara, de 4 lugares, é da família e continua no menu.</p>
        <h3>Cores da ${vai.nome}</h3>${CORES_.map(([k,nome])=>`<div class="tintas" role="group" aria-label="${nome}"><span>${nome}</span>${TINTAS[k].map(c=>`<button type="button" data-faz="tinta" data-id="${k}:${c}" aria-pressed="${hangar.escolhida(vai.id,k)===c}" aria-label="${nome} ${hexa(c)}" style="--c:${hexa(c)}"></button>`).join('')}</div>`).join('')}
        <h3>Peças</h3><ul class="poderes-loja">${PECAS.map(q=>{const n=conta.montou?hangar.nivel(q.id):0,N=L.peca.nivel;return `<li><i>${icone(q.icone)}</i><div><b>${q.nome}</b><span>${q.fala}</span><span class="niveis" aria-label="Nível ${n} de ${N.max}">${Array.from({length:N.max},(_,i)=>`<u class="${i<n?'on':''}"></u>`).join('')}<em>${n?'Nível '+n:'De fábrica'}</em></span></div>${n>=N.max?`<span class="ja">${icone('certo')}No máximo</span>`:botao('peca',q.id,n?N.precos[n-1]:L.peca.preco,n?'Subir':'Pôr')}</li>`}).join('')}</ul>
        <p>As peças valem pra todas as suas naves. Cristal sai das pedras dos outros planetas: atira nelas a pé ou de nave.</p>`
    }
    if(aba==='extra'){
      const dele=quem(),v=vestido(dele);return LUGARES.map(([l,nome])=>`<h3>${nome}</h3><div class="cartas extras">${EXTRAS.filter(e=>e.lugar===l).map(e=>{const tem=conta.tem('extra',e.id),on=v[l]?.[0]===e.id;return `<div class="carta ${tem?'':'falta'} ${on?'usa':''}"><img src="${DOS_EXTRAS[`../../art/extras/${e.id}.webp`]??''}" alt="" width="120" height="120" loading="lazy"><b>${e.nome}</b>${tem?on?`<button type="button" class="outro" data-faz="tiraextra" data-id="${l}"><span>Tirar</span></button>`:`<button type="button" class="outro" data-faz="poeextra" data-id="${e.id}"><span>Usar</span></button>`:botao('extra',e.id,preco('extra',e.id))}</div>`}).join('')}</div>${v[l]&&EXTRAS.find(e=>e.id===v[l][0])?.cores?`<div class="tintas" role="group" aria-label="Cor"><span>Cor</span>${TONS.map(c=>`<button type="button" data-faz="corextra" data-id="${v[l][0]}:${c}" aria-pressed="${v[l][1]===c}" aria-label="Cor ${hexa(c)}" style="--c:${hexa(c)}"></button>`).join('')}</div>`:''}`).join('')+'<p>Vai por cima da roupa que o personagem já usa. Cada personagem tem a sua mistura!</p>'}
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
    if(faz==='poeextra'){poeExtra(quem(),id);som('ok');return P.refaz()}
    if(faz==='tiraextra'){tiraExtra(quem(),id);som('ok');return P.refaz()}
    if(faz==='corextra'){const [k,c]=id.split(':');poeExtra(quem(),k,+c);som('ok');return P.refaz()}
    if(faz==='voa'){hangar.usa(id);som('ok');certeza='';return P.diz(hangar.qual.nome+' vem quando você chamar!')}
    if(faz==='tinta'){const [k,c]=id.split(':');hangar.pinta(hangar.qual.id,k,+c);som('ok');return P.refaz()}
    if(faz==='leva'||faz==='guarda'){const b=BICHOS.find(x=>x.id===id);leva(faz==='leva'?id:null);som('ok');certeza='';return P.diz(faz==='leva'?b.nome+' vai com você!':b.nome+' ficou em casa.')}
    if(faz==='joga'){som('ok');P.fecha();return troca(id)}
    if(faz==='veste'){const r=veste(id);if(r)som('ok');return P.refaz()}
    if(certeza!==faz+id){certeza=faz+id;return P.refaz()}
    if(faz==='vende'){certeza='';const r=await P.tenta(b,()=>conta.vende('nave',id),'Vendida!');som(r?.ok?'compra':'nao');return}
    certeza='';const tipo=faz==='nivel'?'poder':faz,n=tipo==='roupa'?'A roupa é sua!':tipo==='nave'?FROTA.find(x=>x.id===id)?.nome+' é sua!':tipo==='peca'?PECAS.find(x=>x.id===id)?.nome+' melhorado!':tipo==='extra'?EXTRAS.find(x=>x.id===id)?.nome+' é seu!':tipo==='mascote'?BICHOS.find(b=>b.id===id)?.nome+' agora é da sua turma!':tipo==='heroi'?heroes.find(h=>h.id===id)?.name+' entrou pro time!':faz==='nivel'?null:suits.find(s=>s.id===id)?.name+' é seu!'
    const r=await P.tenta(b,()=>conta.compra(tipo,id),n??'');if(!r?.ok)return som('nao');som('compra');if(tipo==='mascote')leva(id);if(tipo==='extra'){poeExtra(quem(),id);P.refaz()}if(tipo==='nave')hangar.usa(id);if(faz==='nivel')P.diz(suits.find(s=>s.id===id)?.name+' subiu pro nível '+conta.nivel('poder',id)+'!');poder()
  },aoFechar(){certeza='';dequem=null}})
  return P
}
