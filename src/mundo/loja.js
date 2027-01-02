// The shops, and what was bought in them. Two pages of the same things: in a
// shop, only what is not theirs yet, with its price; in the menu, only what is,
// to be put on, called or flown. All of it with the game's own money, which
// comes from playing.
import {icone,poderes} from '../game/ui/icones.js'
import {conta} from './conta.js'
import {TABELA} from './tabela.js'
import {NOVATOS} from '../game/libertos.js'
import {LOJAS} from './lojas.js'
import {folha,valor,carteira,limpo,numero} from './folha.js'
import {BICHOS,qual,leva} from '../game/bicho/lista.js'
import {EXTRAS,LUGARES,TONS,vestido,poe as poeExtra,tira as tiraExtra} from '../game/extras/lista.js'
import {FROTA,PECAS,TINTAS,hangar} from '../cosmos/hangar.js'
import {ARMAS,VEICULOS,meu} from '../cosmos/catalogo.js'

const FOTOS=import.meta.glob('../../art/roupas/*.webp',{eager:true,query:'?url',import:'default'})
const DELES=import.meta.glob('../../art/bichos/*.webp',{eager:true,query:'?url',import:'default'})
const DAS_NAVES=import.meta.glob('../../art/naves/*.webp',{eager:true,query:'?url',import:'default'})
const DOS_EXTRAS=import.meta.glob('../../art/extras/*.webp',{eager:true,query:'?url',import:'default'})
const CORES_=[['pintura','Pintura'],['casco','Casco'],['luzes','Luzes']],hexa=n=>'#'+n.toString(16).padStart(6,'0')
const foto=(h,r)=>FOTOS[`../../art/roupas/${h}-${r}.webp`]??FOTOS[`../../art/roupas/poder-${r}.webp`]??''
const FALA={corda:'Balança na teia e puxa robô de longe.',forte:'Pulo gigante, escala prédio e levanta carro.',veloz:'Corre em cima da água e bate num piscar.',covid:'Gruda em tudo e se estica na gosma.',voador:'Voa por cima da cidade inteira.'}
const ABAS={poder:['raio','Poderes'],heroi:['gente','Personagens'],roupa:['roupa','Roupas'],extra:['mascara','Acessórios'],nave:['nave','Naves'],peca:['ajustes','Kits'],posto:['recarga','Combustível'],veiculo:['carro','Veículos'],arma:['raio','Armas'],mascote:['pata','Bichinhos']}
// What there is a page of in the menu, in its order.
export const MEUS=['heroi','roupa','extra','mascote','nave','veiculo','arma']
const nada=t=>`<p class="vazio">${icone('certo')}<span>${t}</span></p>`
const TUDO='Você já tem tudo daqui!',ONDE='<p class="onde">Quer mais? As lojas ficam nos mapas: toque em Achar lojas, no menu.</p>'

// `so`: 'loja', or 'meu' for what is theirs.
// What a level is worth: how much harder it hits, and how much faster it goes (poder.js).
export function loja({so='loja',heroes,suits,hold,quem,troca,veste,poder,roupas,carro=null,som=()=>{}}){
  const L=TABELA.loja,minha=so==='meu';let certeza='',dequem=null,onde=LOJAS.feira
  const preco=(tipo,id)=>L[tipo].itens?.[id]?.preco??L[tipo].preco,cabe=p=>conta.tudo||['g','m','c'].every(k=>(p?.[k]??0)<=conta[k])
  // A press to ask, a second to be sure.
  const botao=(faz,id,p,verbo)=>`<button type="button" class="compra ${cabe(p)?'':'curto'}" data-faz="${faz}" data-id="${id}">${certeza===faz+id?'<span>Confirmar?</span>':verbo?`<span>${verbo}</span>`:''}${valor(p)}</button>`
  const ja=(t,i='certo')=>`<span class="ja">${icone(i)}${t}</span>`,usar=(faz,id,t)=>`<button type="button" class="outro" data-faz="${faz}" data-id="${id}"><span>${t}</span></button>`
  const desenho=i=>`<i class="desenho">${icone(i)}</i>`,imagem=(src,w,h)=>!src?desenho('roupa'):`<img src="${src??''}" alt="" width="${w}" height="${h}" loading="lazy">`
  const carta=(img,nome,sub,pe,mais='')=>`<div class="carta ${mais}">${img}<b>${nome}</b>${sub?`<em>${sub}</em>`:''}${pe}</div>`
  const fila=(l,tipo,vazio=TUDO)=>l.length?`<div class="cartas ${tipo}">${l.join('')}</div>`:nada(vazio)
  const niveis=(n,N,de)=>`<span class="niveis" aria-label="Nível ${n} de ${N}">${Array.from({length:N},(_,i)=>`<u class="${i<n?'on':''}"></u>`).join('')}<em>${n?'Nível '+n:de}</em></span>`
  // For a ship of a size they have one of already: that one goes in part payment.
  const naTroca=n=>{const c=L.nave.itens[n.id]?.classe,v=c&&!conta.tudo&&FROTA.find(x=>L.nave.itens[x.id]?.classe===c&&hangar.tem(x.id));if(!v)return null;const a=preco('nave',n.id).g,b=Math.floor(preco('nave',v.id).g*L.nave.vende);return {velha:v,g:Math.max(0,a-b),volta:b}}

  const PAGINAS={
    heroi:()=>minha?fila(heroes.filter(h=>conta.tem('heroi',h.id)&&!(h.espera&&!conta.possui('heroi',h.id)&&!conta.livre)).map(h=>carta(imagem(h.picture,112,112),h.name,'',h.id===quem()?ja('Jogando'):usar('joga',h.id,'Jogar'))),'')
      :fila(heroes.filter(h=>!conta.tem('heroi',h.id)).map(h=>carta(imagem(h.picture,112,112),h.name,'',L.heroi.itens[h.id]?botao('heroi',h.id,preco('heroi',h.id)):ja(h.espera?NOVATOS.includes(h.id)?'Vença o Esquadrão Dino':'Está no espaço':'Salve na cidade','cadeado'))),''),
    roupa(){
      const meus=heroes.filter(h=>conta.tem('heroi',h.id)),h=meus.find(x=>x.id===(dequem??quem()))??meus[0];if(!h)return ''
      const caras=`<div class="caras" role="group" aria-label="De quem">${meus.map(x=>`<button type="button" data-faz="dequem" data-id="${x.id}" aria-pressed="${x===h}" aria-label="${x.name}"><img src="${x.picture}" alt="" width="52" height="52"></button>`).join('')}</div>`
      const de=h.id===quem(),l=roupas(h.id).filter(r=>!!r.aberta===minha);if(!minha)l.sort((a,b)=>!!(a.premio||a.falta)-!!(b.premio||b.falta))
      return caras+fila(l.map(r=>carta(imagem(foto(h.id,r.id),150,190),limpo(r.name),'',minha?r.usando&&de?ja('Usando'):de?usar('veste',r.id,'Vestir'):ja('É sua'):r.premio?ja(limpo(r.premio),'missao'):r.falta?ja(limpo(r.falta),'cadeado'):botao('roupa',h.id+':'+r.id,preco('roupa')))),'roupas',minha?'Nenhuma ainda.':'Todas as roupas de '+h.name+' já são suas!')
    },
    extra(){
      const dele=quem(),v=vestido(dele),tem=e=>conta.tem('extra',e.id),L_=LUGARES.map(([l,nome])=>{const q=EXTRAS.filter(e=>e.lugar===l&&tem(e)===minha);if(!q.length)return ''
        const on=e=>v[l]?.[0]===e.id,c=minha&&v[l]&&EXTRAS.find(e=>e.id===v[l][0])?.cores
        return `<h3>${nome}</h3><div class="cartas extras">${q.map(e=>carta(imagem(DOS_EXTRAS[`../../art/extras/${e.id}.webp`],120,120),e.nome,'',minha?on(e)?usar('tiraextra',l,'Tirar'):usar('poeextra',e.id,'Usar'):botao('extra',e.id,preco('extra',e.id)),on(e)?'usa':'')).join('')}</div>${c?`<div class="tintas" role="group" aria-label="Cor"><span>Cor</span>${TONS.map(c=>`<button type="button" data-faz="corextra" data-id="${v[l][0]}:${c}" aria-pressed="${v[l][1]===c}" aria-label="Cor ${hexa(c)}" style="--c:${hexa(c)}"></button>`).join('')}</div>`:''}`}).join('')
      return L_?L_+(minha?'<p>Vai por cima da roupa que o personagem já usa. Cada personagem tem a sua mistura!</p>':''):nada(minha?'Nenhum ainda. Tem chapéu, óculos, capa e mais no Ateliê.':TUDO)
    },
    mascote(){
      const vai=qual(),l=BICHOS.filter(b=>conta.tem('mascote',b.id)===minha)
      return fila(l.map(b=>carta(imagem(DELES[`../../art/bichos/${b.id}.webp`],150,150),b.nome,b.o,minha?b.id===vai?usar('guarda',b.id,'Deixar em casa'):usar('leva',b.id,'Chamar'):botao('mascote',b.id,preco('mascote',b.id)))),'bichos',minha?'Você ainda não tem um bichinho. Eles moram na Casa dos Bichinhos.':'Todos já são da sua turma! Chame pelo menu.')+(minha?'':'<p>O bichinho anda com você, sobe nas suas costas quando você voa e dá uma mordidinha nos inimigos.</p>')
    },
    nave(){
      const vai=hangar.qual,V=L.nave,desenha=n=>imagem(DAS_NAVES[`../../art/naves/${n.id}.webp`],260,180)
      if(minha)return fila(FROTA.filter(n=>hangar.tem(n.id)).map(n=>carta(desenha(n),n.nome,n.o,n===vai?ja('É a que vem'):usar('voa',n.id,'Usar essa'))),'bichos naves')+`<h3>Cores da ${vai.nome}</h3>${CORES_.map(([k,nome])=>`<div class="tintas" role="group" aria-label="${nome}"><span>${nome}</span>${TINTAS[k].map(c=>`<button type="button" data-faz="tinta" data-id="${k}:${c}" aria-pressed="${hangar.escolhida(vai.id,k)===c}" aria-label="${nome} ${hexa(c)}" style="--c:${hexa(c)}"></button>`).join('')}</div>`).join('')}`
      const falta=FROTA.filter(n=>!hangar.tem(n.id)),tenho=FROTA.filter(n=>V.itens[n.id]&&hangar.tem(n.id)&&!conta.tudo)
      return fila(falta.map(n=>{const q=naTroca(n);return carta(desenha(n),n.nome,n.o,q?botao('naTroca',n.id,{g:q.g||1},'Dou a '+q.velha.nome+' e'):botao('nave',n.id,preco('nave',n.id)))}),'bichos naves')
        +(tenho.length?`<h3>Vender as suas</h3><div class="cartas bichos naves">${tenho.map(n=>carta(desenha(n),n.nome,'',`<button type="button" class="outro vende" data-faz="vende" data-id="${n.id}"><span>${certeza==='vende'+n.id?'Vender mesmo?':'Vender'}</span>${valor({g:Math.floor(preco('nave',n.id).g*V.vende)},'+')}</button>`)).join('')}</div>`:'')
        +'<p>Além da Jabuticaba, cabe mais uma pequena e uma capital. Já tem uma desse tamanho? Ela entra na troca por metade do preço.</p>'
    },
    peca:()=>`<ul class="poderes-loja">${PECAS.map(q=>{const n=conta.montou?hangar.nivel(q.id):0,N=L.peca.nivel;return `<li><i>${icone(q.icone)}</i><div><b>${q.nome}</b><span>${q.fala}</span>${niveis(n,N.max,'De fábrica')}</div>${n>=N.max?ja('No máximo'):botao('peca',q.id,n?N.precos[n-1]:L.peca.preco,n?'Subir':'Pôr')}</li>`}).join('')}</ul><p>As peças valem pra todas as suas naves. Cristal sai das pedras dos outros planetas: atira nelas a pé ou de nave.</p>`,
    posto(){
      const t=Math.round(hangar.tanque*100),n=conta.tudo?0:conta.c,X=TABELA.troca.c.g,lotes=[...new Set([10,50,n])].filter(q=>q>0&&q<=n).sort((a,b)=>a-b)
      return `<div class="tanque" role="img" aria-label="Tanque em ${t}%"><span style="width:${t}%"></span><b>Tanque ${t}%</b></div><ul class="poderes-loja">
        <li><i>${icone('recarga')}</i><div><b>Galão</b><span>Meio tanque de hiperespaço.</span></div>${t>=100?ja('Tanque cheio'):botao('combustivel','galao',preco('combustivel','galao'))}</li>
        <li><i>${icone('recarga')}</i><div><b>Completa!</b><span>Enche até a tampa.</span></div>${t>=100?ja('Tanque cheio'):botao('combustivel','cheio',preco('combustivel','cheio'))}</li></ul>
        <h3>Trocar cristal por grana</h3>${conta.tudo?nada('Seu bolso não tem fundo!'):lotes.length?`<div class="lotes">${lotes.map(q=>`<button type="button" class="outro vende" data-faz="cambio" data-id="${q}"><span>${certeza==='cambio'+q?'Trocar mesmo?':numero(q)+' cristais'}</span>${valor({g:q*X},'+')}</button>`).join('')}</div>`:'<p>Quebre pedras nos outros planetas e traga o cristal: cada um vale '+X+' de grana.</p>'}`
    },
    veiculo:()=>fila(Object.entries(VEICULOS).filter(([id])=>meu('veiculo',id)===minha).map(([id,v])=>carta(desenho(v.icone),v.nome,v.frase,minha?carro?usar('carro',id,'Chamar'):'':botao('veiculo',id,preco('veiculo',id)))),'bichos')+'<p>Os carros rodam nas cidades e nos outros planetas. Barco e submarino, só onde tem mar.</p>',
    arma:()=>fila(ARMAS.filter(a=>meu('arma',a.id)===minha).map(a=>carta(desenho('raio'),a.nome,a.frase,minha?'':botao('arma',a.id,preco('arma',a.id)))),'bichos')+(minha?'<p>Vão com você nos outros planetas. Troque pelo botão da arma.</p>':''),
    poder:()=>`<ul class="poderes-loja">${suits.map(s=>{
      const tem=conta.tem('poder',s.id),n=conta.nivel('poder',s.id),N=L.poder.nivel,o=L.poder.itens[s.id],falta=(o.pede??[]).filter(([t,i])=>!conta.tem(t,i)).map(([,i])=>suits.find(x=>x.id===i)?.name)
      return `<li class="${tem?'':'falta'}"><i class="poder-${s.id}">${icone(poderes[s.id][0])}</i><div><b>${s.name}</b><span>${FALA[s.id]}</span>${tem?niveis(n,N.max,''):''}</div>
        ${tem?n>=N.max?ja('No máximo'):botao('nivel',s.id,N.precos?.[n-1]??N.preco,'Subir'):falta.length?ja(falta.length===1?'Falta '+falta[0]:'Precisa dos outros '+(o.pede.length),'cadeado'):botao('poder',s.id,preco('poder',s.id),'Comprar')}</li>`}).join('')}</ul><p>Medalha só sai em missão. Cada nível deixa o poder mais forte e mais rápido.</p>`
  }
  const CERTO={roupa:()=>'A roupa é sua!',nave:id=>FROTA.find(x=>x.id===id)?.nome+' é sua!',peca:id=>PECAS.find(x=>x.id===id)?.nome+' melhorado!',extra:id=>EXTRAS.find(x=>x.id===id)?.nome+' é seu! Use pelo menu.',mascote:id=>BICHOS.find(b=>b.id===id)?.nome+' agora é da sua turma!',heroi:id=>heroes.find(h=>h.id===id)?.name+' entrou pro time!',poder:id=>suits.find(s=>s.id===id)?.name+' é seu!',arma:id=>ARMAS.find(a=>a.id===id)?.nome+' é seu!',veiculo:id=>VEICULOS[id]?.nome+' é seu!',combustivel:()=>'Tanque abastecido!'}
  const P=folha({nome:so,titulo:()=>minha?'Minhas coisas':onde.nome,topo:carteira,hold,abas:()=>(minha?MEUS:onde.abas).map(a=>[a,...ABAS[a]]),pinta(aba){
    if(!conta.estado&&!conta.livre)return '<p>Monte o seu time primeiro.</p>'
    return PAGINAS[aba]()+(minha?ONDE:'')
  },async clica(b,faz,id){
    if(faz==='dequem'){dequem=id;certeza='';return P.refaz()}
    if(faz==='poeextra'){poeExtra(quem(),id);som('ok');return P.refaz()}
    if(faz==='tiraextra'){tiraExtra(quem(),id);som('ok');return P.refaz()}
    if(faz==='corextra'){const [k,c]=id.split(':');poeExtra(quem(),k,+c);som('ok');return P.refaz()}
    if(faz==='voa'){hangar.usa(id);som('ok');certeza='';return P.diz(hangar.qual.nome+' vem quando você chamar!')}
    if(faz==='tinta'){const [k,c]=id.split(':');hangar.pinta(hangar.qual.id,k,+c);som('ok');return P.refaz()}
    if(faz==='leva'||faz==='guarda'){const b=BICHOS.find(x=>x.id===id);leva(faz==='leva'?id:null);som('ok');certeza='';return P.diz(faz==='leva'?b.nome+' vai com você!':b.nome+' ficou em casa.')}
    if(faz==='carro'){som('ok');P.fecha();return carro(id)}
    if(faz==='joga'){som('ok');P.fecha();return troca(id)}
    if(faz==='veste'){const r=veste(id);if(r)som('ok');return P.refaz()}
    if(certeza!==faz+id){certeza=faz+id;return P.refaz()}
    certeza=''
    if(faz==='vende'){const r=await P.tenta(b,()=>conta.vende('nave',id),'Vendida!');som(r?.ok?'compra':'nao');return}
    if(faz==='cambio'){const r=await P.tenta(b,()=>conta.cambio('c',+id),'Negócio fechado!');som(r?.ok?'compra':'nao');return}
    if(faz==='naTroca'){
      const n=FROTA.find(x=>x.id===id),q=naTroca(n);if(!q)return P.refaz();if(conta.g+q.volta<preco('nave',id).g){som('nao');return P.diz('Falta grana! Faça mais missões.',true)}
      const r=await P.tenta(b,async()=>{const v=await conta.vende('nave',q.velha.id);return v?.ok?conta.compra('nave',id):v},'Troca feita! '+n.nome+' é sua!');som(r?.ok?'compra':'nao');if(r?.ok)hangar.usa(id);return
    }
    const tipo=faz==='nivel'?'poder':faz,r=await P.tenta(b,()=>conta.compra(tipo,id),faz==='nivel'?'':CERTO[tipo]?.(id)??'');if(!r?.ok)return som('nao');som('compra')
    if(tipo==='mascote')leva(id);if(tipo==='extra')poeExtra(quem(),id);if(tipo==='nave')hangar.usa(id);if(tipo==='combustivel'){hangar.poe(id==='cheio'?1:.5);hangar.anota(true)}
    P.refaz();if(faz==='nivel')P.diz(suits.find(s=>s.id===id)?.name+' subiu pro nível '+conta.nivel('poder',id)+'!');poder()
  },aoFechar(){certeza='';dequem=null}})
  if(minha)P.page.classList.add('loja')
  return {page:P.page,fecha:P.fecha,get aberta(){return P.aberta},abre(aba,loja){if(!minha){onde=LOJAS[loja]??LOJAS.feira;if(!onde.abas.includes(aba))aba=onde.abas[0]}P.abre(aba)}}
}
