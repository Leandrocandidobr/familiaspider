// The clan: founded under one of the two alliances, with a flag of its own,
// and filled by invitation.
import {icone,icons} from '../game/ui/icones.js'
import {ALIANCAS,svg as brasao} from '../game/alianca/logos.js'
import {conta} from './conta.js'
import {folha,campo,pega,limpo,manda,linkDoCla} from './folha.js'
import {bandeira,padrao,CORES,FEITIOS,FIGURAS} from './bandeira.js'
import {quando} from './minha.js'

const NOME_COR=['vermelho','laranja','amarelo','verde','turquesa','azul','roxo','rosa','noite','marrom','cinza','branco']
const DIZ={fundou:n=>n+' fundou o clã',entrou:n=>n+' entrou',saiu:n=>n+' saiu',chefe:n=>n+' agora é o chefe',vice:n=>n+' agora é vice',bandeira:n=>n+' trocou a bandeira',recomecou:()=>'O mundo recomeçou do zero',doou:(n,q)=>n+' guardou '+Number(q).toLocaleString('pt-BR')+' de grana no cofre'}
export function cla({hold,mexeu=()=>{}}){
  let parte='',novo=null,alguem=null,certeza='',convite=''
  const editor=()=>`<div class="oficina"><div class="mastro">${bandeira(novo.b,novo.alianca)}</div><div>
    <h3>Desenho</h3><div class="amostras" role="group" aria-label="Desenho">${FEITIOS.map(([n],i)=>`<button type="button" data-faz="f" data-id="${i}" aria-pressed="${novo.b.f===i}" aria-label="${n}">${bandeira({...novo.b,f:i,s:99},novo.alianca)}</button>`).join('')}</div>
    <h3>Figura</h3><div class="figuras" role="group" aria-label="Figura">${FIGURAS.map((n,i)=>`<button type="button" data-faz="s" data-id="${i}" aria-pressed="${novo.b.s===i}" aria-label="${n}">${icone(icons[n]?n:'estrela')}</button>`).join('')}</div>
    ${[['a','Cor do fundo'],['b','Cor do desenho'],['c','Cor da figura']].map(([k,t])=>`<h3>${t}</h3><div class="cores" role="group" aria-label="${t}">${CORES.map((c,i)=>`<button type="button" data-faz="${k}" data-id="${c}" aria-pressed="${novo.b[k]===c}" aria-label="${NOME_COR[i]}" style="--cor:${c}"></button>`).join('')}</div>`).join('')}</div></div>`
  const P=folha({nome:'cla',titulo:()=>parte==='funda'?'Criar um clã':parte==='bandeira'?'Bandeira do clã':parte==='entra'?'Entrar num clã':conta.cla?limpo(conta.cla.nome):'Clã',hold,pinta(){
    const q=conta.cla,eu=conta.id,voltar=`<button type="button" class="outro" data-faz="volta">${icone('voltar')}<span>Voltar</span></button>`
    if(parte==='entra')return `<form><p>Digite o convite que te mandaram.</p>${campo('convite','Convite','autocapitalize="none" enterkeyhint="go" maxlength="12"')}<button class="ir" data-faz="aceita">${icone('ir')}<span>Entrar</span></button>${voltar}</form>`
    if(parte==='funda'&&novo)return `<form>${campo('nome-cla','Nome do clã','autocapitalize="words" maxlength="20" enterkeyhint="done"')}
      <h3>Qual aliança?</h3><div class="aliancas" role="radiogroup" aria-label="Aliança">${Object.values(ALIANCAS).map(a=>`<button type="button" role="radio" data-faz="alianca" data-id="${a.id}" aria-checked="${novo.alianca===a.id}" style="--cor:${a.cor};--cor2:${a.cor2};--fundo:${a.fundo}">${brasao(a.id)}<b>${a.curto}</b><span>${a.lema}</span></button>`).join('')}</div>
      <p>A aliança decide o tipo da bandeira. O resto é com você:</p>${editor()}<button class="ir" data-faz="fundar">${icone('cla')}<span>Criar o clã</span></button>${voltar}</form>`
    if(parte==='bandeira'&&novo&&q)return `${editor()}<button type="button" class="ir" data-faz="troca">${icone('certo')}<span>Usar esta bandeira</span></button>${voltar}`
    if(!q)return `<div class="vazio">${bandeira(padrao('nacao'),'nacao')}${bandeira(padrao('vida'),'vida')}</div><p>Clã é a sua turma: vocês têm uma bandeira só de vocês. Todo clã faz parte da Nação Profética ou da Vida Nova.</p>
      <button type="button" class="ir" data-faz="funda">${icone('cla')}<span>Criar um clã</span></button><button type="button" class="outro" data-faz="entra">${icone('manda')}<span>Tenho um convite</span></button>`
    const A=ALIANCAS[q.alianca]??ALIANCAS.nacao,chefe=q.chefe===eu,vice=q.vice===eu
    return `<div class="cabeca">${bandeira(q.bandeira,q.alianca)}<div><b>${A.nome}</b><span>${q.gente.length===1?'Só você, por enquanto':q.gente.length+' pessoas'}</span></div></div>
      <button type="button" class="ir" data-faz="chama">${icone('manda')}<span>Chamar gente</span></button>${convite?`<p class="convite">Convite: <b>${limpo(convite)}</b> · vale 7 dias</p>`:''}
      <h3>Quem faz parte</h3><ul class="gente">${q.gente.map(o=>`<li><div><b>${limpo(o.nick)}${o.id===eu?' (você)':''}</b><span>${o.id===q.chefe?'Chefe · ':o.id===q.vice?'Vice · ':''}entrou ${quando(o.vista,conta.estado.hora)}</span></div>${(chefe||vice)&&o.id!==eu&&(chefe||o.id!==q.chefe||vice)?`<button type="button" class="outro" data-faz="alguem" data-id="${o.id}" aria-expanded="${alguem===o.id}" aria-label="Mais sobre ${limpo(o.nick)}">${icone('pontos')}</button>`:''}
        ${alguem===o.id?`<div class="acoes"><button type="button" class="outro" data-faz="socorre" data-id="${o.id}">${icone('conta')}<span>Perdeu o código? Fazer um novo</span></button>${chefe?`<button type="button" class="outro" data-faz="vice" data-id="${o.id}">${icone('estrela')}<span>${o.id===q.vice?'Tirar de vice':'Fazer de vice'}</span></button><button type="button" class="outro" data-faz="passa" data-id="${o.id}">${icone('chefe')}<span>${certeza==='passa'?'Passar a chefia mesmo?':'Passar a chefia'}</span></button>`:''}${o.id!==q.chefe?`<button type="button" class="perigo" data-faz="tira" data-id="${o.id}">${icone('fechar')}<span>${certeza==='tira'?'Tirar mesmo?':'Tirar do clã'}</span></button>`:''}</div>`:''}</li>`).join('')}</ul>
      ${q.diario?.length?`<h3>O que aconteceu</h3><ul class="diario">${q.diario.slice(0,8).map(d=>{const [o,n]=String(d.oque).split(':');return `<li>${limpo((DIZ[o]??(x=>x))(d.quem,n))} <i>${quando(d.quando,conta.estado.hora)}</i></li>`}).join('')}</ul>`:''}
      <div class="lista">${chefe||vice?`<button type="button" class="outro" data-faz="muda">${icone('cla')}<span>Trocar a bandeira</span></button>`:''}<button type="button" class="perigo" data-faz="sai">${icone('fechar')}<span>${certeza==='sai'?q.gente.length===1?'O clã acaba. Sair mesmo?':'Sair mesmo?':'Sair do clã'}</span></button></div>`
  },async clica(b,faz,id){
    const pede=q=>{if(certeza===q){certeza='';return true}certeza=q;P.refaz();return false}
    if(faz==='volta'){parte='';return P.vai()}
    if(faz==='entra'){parte='entra';P.vai();return P.page.querySelector('input')?.focus()}
    if(faz==='funda'){if(!conta.id)await P.tenta(b,()=>conta.sobe());if(!conta.id)return;parte='funda';novo??={alianca:'nacao',b:padrao('nacao')};return P.vai()}
    if(faz==='alianca'){const era=padrao(novo.alianca),mexido=JSON.stringify(era)!==JSON.stringify(novo.b);novo.alianca=id;if(!mexido)novo.b=padrao(id);return P.refaz()}
    if(faz==='f'||faz==='s'){novo.b={...novo.b,[faz]:+id};return P.refaz()}
    if(['a','b','c'].includes(faz)){novo.b={...novo.b,[faz]:id};return P.refaz()}
    if(faz==='fundar'){const r=await P.tenta(b,()=>conta.pede({faz:'funda',nome:pega(P.page,'nome-cla'),alianca:novo.alianca,bandeira:novo.b}));if(r?.ok){parte='';novo=null;P.vai();P.diz('Clã criado! Agora chame a turma.');mexeu()}return}
    if(faz==='muda'){novo={alianca:conta.cla.alianca,b:{...padrao(conta.cla.alianca),...conta.cla.bandeira}};parte='bandeira';return P.vai()}
    if(faz==='troca'){const r=await P.tenta(b,()=>conta.pede({faz:'bandeira',bandeira:novo.b}));if(r?.ok){parte='';P.vai();P.diz('Bandeira nova!');mexeu()}return}
    if(faz==='aceita'){const r=await P.tenta(b,()=>conta.pede({faz:'aceita',convite:pega(P.page,'convite').trim().toLowerCase()}));if(r?.ok){parte='';P.vai();P.diz('Você entrou no clã!');mexeu()}return}
    if(faz==='chama'){const r=await P.tenta(b,()=>conta.pede({faz:'convida'}));if(r?.ok){convite=r.convite;P.refaz();manda(`Entra no meu clã, ${conta.cla.nome}, no Família Spider! O convite é ${convite}`,linkDoCla(convite))}return}
    if(faz==='alguem'){alguem=alguem===id?null:id;certeza='';return P.refaz()}
    if(faz==='socorre'){const r=await P.tenta(b,()=>conta.socorre(id));if(r?.ok){const o=conta.cla.gente.find(o=>o.id===id);P.diz('Código novo de '+(o?.nick??'')+': '+r.codigo);manda('Seu código novo do Família Spider: '+r.codigo)}return}
    if(faz==='vice')return void await P.tenta(b,()=>conta.pede({faz:'vice',quem:conta.cla.vice===id?null:id}),'Feito!')
    if(faz==='passa'){if(pede('passa')){await P.tenta(b,()=>conta.pede({faz:'passa',quem:id}),'Feito!');alguem=null;P.refaz()}return}
    if(faz==='tira'){if(pede('tira')){await P.tenta(b,()=>conta.pede({faz:'tira',quem:id}),'Feito!');alguem=null;P.refaz()}return}
    if(faz==='sai'){if(pede('sai')){const r=await P.tenta(b,()=>conta.pede({faz:'sai'}),'Você saiu do clã.');if(r?.ok){convite='';mexeu()}}}
  },aoFechar(){parte='';alguem=null;certeza=''}})
  // By a link: the invitation is already written.
  P.chamado=s=>{if(conta.cla)return;parte='entra';P.vai();const i=P.page.querySelector('#convite');if(i)i.value=s}
  return P
}
