// "Minha conta": the nick, the code and what it is for; and, for the owner of
// the game, everybody who plays it.
import {icone} from '../game/ui/icones.js'
import {conta} from './conta.js'
import {folha,campo,pega,limpo,valor,manda} from './folha.js'
import {cartaoDoCodigo,botaoDoCodigo} from './comeco.js'

export const quando=(t,agora=Date.now())=>{const d=Math.floor((agora-3*36e5)/864e5)-Math.floor((t-3*36e5)/864e5);return d<=0?'hoje':d===1?'ontem':d<60?`há ${d} dias`:`há ${Math.floor(d/30)} meses`}
export function minha({hold,nick,recomeca=()=>location.reload()}){
  let ve=false,parte='',certeza='',turma=null,alguem=null
  const P=folha({nome:'conta',titulo:()=>parte==='turma'?'A turma toda':'Minha conta',hold,pinta(){
    const e=conta.estado;if(!e)return '<p>Monte o seu time primeiro.</p>'
    if(parte==='turma')return `<ul class="gente">${(turma??[]).map(o=>`<li><div><b>${limpo(o.nick)}${o.dono?' · dono':''}</b><span>${o.cla?limpo(o.cla)+' · ':''}entrou ${quando(o.vista,e.hora)}</span><span class="tem">${valor({g:o.g,m:o.m})}</span></div>${o.dono?'':`<button type="button" class="outro" data-faz="alguem" data-id="${o.id}" aria-expanded="${alguem===o.id}">${icone('pontos')}<span class="so">Mais</span></button>`}${alguem===o.id?`<div class="acoes"><button type="button" class="outro" data-faz="presente" data-id="${o.id}">${icone('presente')}<span>Dar 1.000 de grana e 10 medalhas</span></button><button type="button" class="outro" data-faz="socorre" data-id="${o.id}">${icone('conta')}<span>Código novo</span></button><button type="button" class="perigo" data-faz="expulsa" data-id="${o.id}">${icone('fechar')}<span>${certeza==='expulsa'?'Apagar mesmo?':'Apagar a conta'}</span></button></div>`:''}</li>`).join('')}</ul><button type="button" class="outro" data-faz="volta">${icone('voltar')}<span>Voltar</span></button>`
    if(parte==='outra')return `<form><p>Digite o código da outra conta. ${conta.guardou?'':'<b>Guarde antes o código desta aqui</b>, pra poder voltar.'}</p>${campo('outro-codigo','Código','autocapitalize="none" enterkeyhint="go"')}<button class="ir" data-faz="entra">${icone('ir')}<span>Entrar</span></button><button type="button" class="outro" data-faz="volta">${icone('voltar')}<span>Voltar</span></button></form>`
    if(parte==='dono')return `<form><p>Só o dono do jogo tem esse código.</p>${campo('codigo-dono','Código de dono','autocapitalize="none" enterkeyhint="go"')}<button class="ir" data-faz="virar">${icone('ir')}<span>Confirmar</span></button><button type="button" class="outro" data-faz="volta">${icone('voltar')}<span>Voltar</span></button></form>`
    return `<p class="eu">${icone('amigo')}<b>${limpo(nick.nome()||e.nick)}</b>${conta.dono?'<em>Dono do jogo</em>':''}<button type="button" class="outro" data-faz="nick">${icone('lapis')}<span>Trocar</span></button></p>
      <p class="sinal ${conta.semRede||!e.id?'fora':''}"><i></i>${!e.id||conta.semRede?'Sem internet: tá guardado aqui e sobe quando ela voltar':'Tudo salvo'}</p>
      <section class="caixa"><h3>Seu código</h3>${cartaoDoCodigo('',ve)}<button type="button" class="outro" data-faz="mostra" aria-pressed="${ve}">${icone('olho')}<span>${ve?'Esconder':'Mostrar'}</span></button></section>
      <div class="lista">${conta.dono?`<button type="button" class="outro" data-faz="turma">${icone('gente')}<span>Ver a turma toda</span></button>`:''}
        <button type="button" class="outro" data-faz="outra">${icone('conta')}<span>Entrar em outra conta</span></button>
        <button type="button" class="outro" data-faz="novo">${icone('cadeado')}<span>${certeza==='novo'?'O código velho para de valer. Trocar?':'Trocar meu código'}</span></button>
        <button type="button" class="outro" data-faz="outros">${icone('fechar')}<span>${certeza==='outros'?'Sair mesmo dos outros celulares?':'Sair dos outros celulares'}</span></button>
        ${conta.dono?'':`<button type="button" class="outro" data-faz="dono">${icone('chefe')}<span>Sou o dono do jogo</span></button><button type="button" class="perigo" data-faz="apaga">${icone('fechar')}<span>${certeza==='apaga'?'Apaga tudo e não tem volta. Apagar mesmo?':'Apagar minha conta'}</span></button>`}</div>`
  },async clica(b,faz,id){
    const pede=q=>{if(certeza===q){certeza='';return true}certeza=q;P.refaz();return false}
    if(faz==='nick'){P.fecha();return nick.abre()}
    if(faz==='mostra'){ve=!ve;return P.refaz()}
    if(['outra','dono'].includes(faz)){parte=faz;P.vai();return P.page.querySelector('input')?.focus()}
    if(faz==='volta'){parte='';certeza='';return P.vai()}
    if(faz==='entra'){const r=await P.tenta(b,()=>conta.entra(pega(P.page,'outro-codigo')));if(r?.ok){P.fecha();recomeca()}return}
    if(faz==='virar'){const r=await P.tenta(b,()=>conta.viraDono(pega(P.page,'codigo-dono')),'Tudo liberado!');if(r?.ok){parte='';P.refaz()}return}
    if(faz==='novo'){if(pede('novo')){const r=await P.tenta(b,()=>conta.novoCodigo(),'Código novo! Guarde ele.');if(r?.ok){ve=true;P.refaz()}}return}
    if(faz==='outros'){if(pede('outros'))await P.tenta(b,()=>conta.pede({faz:'esquece',outros:true}),'Pronto! Só este celular ficou na conta.');return}
    if(faz==='apaga'){if(pede('apaga')){const r=await P.tenta(b,()=>conta.apaga());if(r?.ok){P.fecha();recomeca()}}return}
    if(faz==='turma'){const r=await P.tenta(b,()=>conta.pede({faz:'turma'}));if(r?.ok){turma=r.turma;parte='turma';P.vai()}return}
    if(faz==='alguem'){alguem=alguem===id?null:id;certeza='';return P.refaz()}
    if(faz==='presente'){const r=await P.tenta(b,()=>conta.pede({faz:'presente',quem:id,g:1000,m:10}),'Presente entregue!');if(r?.ok){const o=turma.find(o=>o.id===id);o.g+=1000;o.m+=10;P.refaz()}return}
    if(faz==='socorre'){const r=await P.tenta(b,()=>conta.socorre(id));if(r?.ok){const o=turma.find(o=>o.id===id);P.diz('Código novo de '+o.nick+': '+r.codigo);manda('Seu código novo do Família Spider: '+r.codigo)}return}
    if(faz==='expulsa'){if(pede('expulsa')){const r=await P.tenta(b,()=>conta.pede({faz:'expulsa',quem:id}),'Conta apagada.');if(r?.ok){turma=turma.filter(o=>o.id!==id);P.refaz()}}return}
    await botaoDoCodigo(faz,P)
  },aoFechar(){ve=false;parte='';certeza='';alguem=null}})
  return P
}
