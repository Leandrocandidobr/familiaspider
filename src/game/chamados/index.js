// The city calls for help: now and then, wherever the hero is, something
// happens near by, and somebody needs them. A building on fire; one of the
// family held by the enemy; a robot off with a lady's bag; a child who has
// lost their mother; a cat on a roof; pizzas to take round; a bank being
// robbed; a car or a bus with no brakes. One at a time, none of them can be
// failed, and any can be asked for from the guide.
import * as T from 'three'
import {elenco} from '../../povo/elenco.js'
import {icone} from '../ui/icones.js'
import {sounds} from '../brawl/sounds.js'
import {premiar,ganhou} from '../roupas.js'
import {coisas as fazCoisas} from './coisas.js'
import {fogo as fazFogo} from './fogo.js'
import {baloes} from './balao.js'
import {garupa as fazGarupa} from './garupa.js'
import {lugares} from './lugares.js'
import {incendio,cabe as cabeFogo} from './incendio.js'
import {busca as buscaAlgo,crianca,cabeAlto,cabePar} from './leva.js'
import {ladrao,cabeRua} from './ladrao.js'
import {andaime,cabeAndaime} from './andaime.js'
import {pizza,cabePizza} from './pizza.js'
import {banco,cabeBanco} from './banco.js'
import {desgovernado} from './desgovernado.js'
import {pista} from './pista.js'
import {heroiPreso,chamaHeroi,cabeLuta} from './heroi.js'
import {LISTA,CHAVE,salvas,atendidos,soma} from './lista.js'
import {presos,livre as liberto} from '../libertos.js'
import {compilaAosPoucos} from '../../render/aosPoucos.js'
import {largavel} from '../ui/larga.js'
import './chamados.css'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{min,max,abs,hypot,random}=Math
export {LISTA,salvas,atendidos}
// The first comes soon, so that it is seen that they come at all.
const PRIMEIRO=22,INTERVALO=[55,95],PREMIO=5
// One that comes by itself asks first, for this long. Said no to, or let
// pass, it is gone, and the next takes its time, more of it the second time.
const CONVITE=14,DEPOIS=[[130,190],[260,360]]
// Somewhere to run: a ring of streets that a thing with no brakes goes round.
const roda=(K,F)=>{const trilha=pista(K,F);return trilha&&{...F,trilha}}
// Each kind: what it looks for, and what it makes of it.
const TIPOS={
  fogo:{icon:'fogo',cor:'#ff8a2f',convite:'Tem um prédio pegando fogo!',grito:'Tem um prédio pegando fogo! Siga o foguinho!',busca:L=>({de:62,ate:230,alto:[13,75],largura:11,serve:F=>cabeFogo(L,F)}),faz:incendio,sirene:true},
  heroi:{icon:'heroi',cor:'#6cc4ff',convite:h=>liberto(h.quem.id)?'Um dos nossos foi capturado!':`Prenderam o ${h.quem.name}!`,grito:h=>liberto(h.quem.id)?'Um dos nossos foi capturado! Siga a luz azul!':`Prenderam o ${h.quem.name}! Siga a luz azul e salve ele!`,busca:L=>({de:55,ate:190,alto:[4,300],largura:6,serve:F=>cabeLuta(L,F)}),faz:heroiPreso,prepara:chamaHeroi},
  andaime:{icon:'socorro',cor:'#ffe14a',convite:'O andaime quebrou! Tem um homem pendurado!',grito:'O andaime quebrou! Tem um homem pendurado!',busca:L=>({de:50,ate:200,alto:[14,140],largura:8,serve:F=>cabeAndaime(L,F)}),faz:andaime},
  ladrao:{icon:'bolsa',cor:'#ff7ac0',convite:'Um robô roubou uma bolsa!',grito:'Pega ladrão! Um robô roubou uma bolsa!',busca:L=>({de:45,ate:160,alto:[4,300],largura:6,serve:F=>cabeRua(L,F)}),faz:ladrao},
  crianca:{icon:'crianca',cor:'#ffcf4a',convite:'Uma criança se perdeu!',grito:'Uma criança se perdeu! Vá até ela!',busca:L=>({de:45,ate:150,alto:[4,300],largura:6,serve:F=>cabePar(L,F)}),faz:crianca},
  gato:{icon:'gato',cor:'#ffa34d',convite:'Tem um bichinho preso no telhado!',grito:'Tem um bichinho preso no telhado!',busca:(L,map)=>({de:45,ate:160,alto:[6.5,map==='manhattan'?64:30],largura:6,serve:F=>cabeAlto(L,F)}),faz:(K,F)=>buscaAlgo(K,F,{oque:'gato'})},
  pipa:{icon:'pipa',cor:'#7fd0ff',convite:'O Biel precisa de uma mãozinha!',grito:'O Biel precisa de uma mãozinha!',busca:(L,map)=>({de:45,ate:160,alto:[8,map==='manhattan'?60:26],largura:6,serve:F=>cabeAlto(L,F)}),faz:(K,F)=>buscaAlgo(K,F,{oque:'pipa'})},
  pizza:{icon:'pizza',cor:'#ffb31c',convite:'O entregador de pizza precisa de ajuda!',grito:'O entregador de pizza precisa de ajuda!',busca:L=>({de:40,ate:150,alto:[4,300],largura:6,serve:F=>cabePizza(L,F)}),faz:pizza},
  carro:{icon:'carro',cor:'#ffb31c',convite:'Tem um carro sem freio na rua!',grito:'Um carro sem freio! Corre lá e segura ele!',busca:(L,map,K)=>({de:45,ate:170,alto:[3,300],largura:5,serve:F=>roda(K,F)}),faz:(K,F)=>desgovernado(K,F,{tipo:'carro'})},
  banco:{icon:'banco',cor:'#ffd23c',convite:'Assalto ao banco!',grito:'Assalto ao banco! Os robôs estão levando o dinheiro!',busca:L=>({de:50,ate:190,alto:[7,300],largura:7,serve:F=>cabeBanco(L,F)}),faz:banco},
  onibus:{icon:'onibus',cor:'#7fe08a',convite:'Um ônibus sem freio, cheio de gente!',grito:'Um ônibus sem freio, cheio de gente! Segura ele!',busca:(L,map,K)=>({de:45,ate:180,alto:[3,300],largura:5,serve:F=>roda(K,F)}),faz:(K,F)=>desgovernado(K,F,{tipo:'onibus'})}
}
export const tipos=TIPOS

export function chamados({ctx,game,map,herois:quemHa}){
  const motor=game.motor,fight=game.fight,L=lugares(ctx,motor),gente=elenco(ctx,{chao:motor.below}),coisas=fazCoisas(ctx),balao=baloes(ctx),garupa=fazGarupa({ctx,game,gente})
  let fogo=null,t=0,espera=PRIMEIRO,atual=null,busca=null,pedido=null,querQuem=null,ultimo='',fila=[],calmo=0,cansou=0
  const som=(nome,...a)=>ctx.brawlSound?.(sounds[nome](...a))
  const faixa=document.createElement('div');faixa.className='chamado-faixa';faixa.hidden=true;faixa.setAttribute('role','status');document.body.append(faixa)
  let mostrada='',convite=0,aceito=true,recusas=0
  const saida=largavel(faixa,()=>{if(!atual)return;acaba();fight.tell('Tudo bem! Outra pessoa ajuda lá.',2)},'Largar o chamado?')
  // The question itself: what has happened, a yes, a no, and how long there is.
  function pergunta(texto){
    mostrada='?';faixa.hidden=false;faixa.classList.add('pede');document.body.classList.add('em-chamado','em-convite');faixa.style.setProperty('--chamado',TIPOS[atual.tipo].cor)
    faixa.innerHTML=icone(TIPOS[atual.tipo].icon)+'<span></span><div class="resposta"><button type="button" class="sim">Vou lá!<kbd>'+(pads().length?'▲':'Enter')+'</kbd></button><button type="button" class="nao">Recusar<kbd>'+(pads().length?'▼':'N')+'</kbd></button></div><u><s></s></u>';faixa.querySelector('span').textContent=texto
  }
  for(const type of ['pointerdown','touchstart','mousedown'])faixa.addEventListener(type,e=>e.stopPropagation())
  faixa.addEventListener('click',e=>{const b=e.target.closest('.resposta button');if(b)b.classList.contains('sim')?aceita():recusa(true)})
  const tecla=e=>{if(!atual||aceito||e.repeat||e.target instanceof HTMLInputElement||document.querySelector('dialog[open]'))return;if(e.code==='Enter'||e.code==='KeyN'){e.preventDefault();e.stopPropagation();e.code==='Enter'?aceita():recusa(true)}}
  addEventListener('keydown',tecla,{capture:true})
  // On a gamepad, up on the arrows is a yes and down a no: the rest is at play.
  let setas=0;const pads=()=>[...(navigator.getGamepads?.()??[])].filter(g=>g?.connected)
  function maos(){let b=0;for(const g of pads())for(const i of [12,13])if(g.buttons[i]?.pressed)b|=1<<i;const novo=b&~setas;setas=b;if(novo&1<<12)aceita();else if(novo&1<<13)recusa(true)}
  function aceita(){
    if(!atual||aceito)return;aceito=true;recusas=0;const c=TIPOS[atual.tipo],o=atual;faixa.classList.remove('pede');document.body.classList.remove('em-convite');mostrada='';nota(o.faixa)
    if(c.sirene)setTimeout(()=>{if(atual===o)som('bombeiros',.55)},300);fight.tell(typeof c.grito==='function'?c.grito(o.trouxe):c.grito,4.4)
  }
  function recusa(dita){
    if(!atual||aceito)return;acaba();const [a,b]=DEPOIS[min(recusas++,DEPOIS.length-1)];espera=a+random()*(b-a);if(dita)fight.tell('Tudo bem! Outra pessoa ajuda lá.',2)
  }
  function nota(f){
    if(f&&!aceito)return
    const chave=f?[f.icon,f.texto,f.de,f.sim,f.relogio,f.pressa,f.frio].join():'';if(chave===mostrada)return;mostrada=chave;faixa.hidden=!f;faixa.classList.remove('pede');document.body.classList.toggle('em-chamado',!!f);document.body.classList.remove('em-convite');if(!f){saida.fecha();return}
    faixa.style.setProperty('--chamado',f.icon==='coracao'?'#7fe08a':TIPOS[atual?.tipo]?.cor??'#ffcf4a')
    faixa.innerHTML=icone(f.icon)+'<span></span>'+(f.relogio?`<em class="${f.pressa?'pressa':f.frio?'frio':''}">${f.relogio}</em>`:'')+(f.de?`<b>${Array.from({length:f.de},(_,i)=>`<i class="${i<f.sim?'sim':''}"></i>`).join('')}</b>`:'');faixa.querySelector('span').textContent=f.texto;if(!atual?.pronto)saida.poe()
  }
  const COR=[[2.2,.7,.4],[.5,1.6,2.2],[2.1,1.7,.4],[1.6,.5,2],[.5,2,.8]]
  const K={ctx,game,gente,coisas,balao,garupa,L,som,map,V,
    get fogo(){return fogo??=fazFogo(ctx)},
    // How far the hero is from a place in the street; high over it is far too.
    longe(x,z){const q=motor.position;return hypot(q.x-x,q.z-z,max(0,q.y-24))},
    diz(texto,tempo=2.6){fight.tell(texto,tempo)},
    anel(p,cor=[2,1.5,.4]){game.suit.ring(p.clone().setY(p.y+.1),2.6,.45,cor);game.suit.ring(p.clone().setY(p.y+1),1.8,.4,cor,true)},
    // Somebody is safe: rings go up, one for each so far.
    brilha(p,n=1){for(let i=0;i<3;i++)game.suit.ring(p.clone().setY(p.y+.1+i*.9),3.4-.6*i,.5+.12*i,[.5,2,.8]);som('sinos');som('viva',0,1);void n},
    conta(n=1){const s=soma(n);if(s>=PREMIO&&!ganhou('resgate')&&premiar('resgate'))setTimeout(()=>{fight.tell('Você ganhou a Roupa do Resgate! Está no menu, em Personagens',5);som('cheer')},3600)},
    // All of it done: a party in the street.
    venceu(o,texto){atendidos(o.tipo,1);fight.tell(texto,3);som('cheer');festa={p:o.at.clone(),n:14,t:0};calmo=6},
    entrou:quem=>quemHa.entrou?.(quem),
    // Room for a call: the parked cars about there go, bodies and all, until
    // what this returns is called.
    vaga(x,z,r){
      const C=ctx.cars,p=V(),foram=[],corpos=[];if(C)for(let i=C.moving?.()??0;i<C.count();i++){
        C.at(i,p);if(hypot(p.x-x,p.z-z)>r||C.junk.has(i))continue;const s={matrix:null,chamado:true};C.junk.set(i,s);foram.push([i,s])
        for(const q of motor.geo.query(p.x-2.6,p.z-2.6,p.x+2.6,p.z+2.6,[],p.y-1,p.y+4))if(q.tag==='parked'&&q.player&&(q.x-p.x)**2+(q.z-p.z)**2<4){q.player=q.camera=false;corpos.push(q)}
      }
      return ()=>{for(const q of corpos.splice(0))q.player=q.camera=true;for(const [i,s] of foram.splice(0))if(C.junk.get(i)===s)C.junk.delete(i)}
    },
    // What has to go on for a while after a call is over: `faz(dt)`, until it says true.
    depois(faz){restos.push(faz)},
    herois:quemHa}
  let festa=null;const restos=[]
  // (Where a map has no mission of its own its state is null.)
  const emMissao=()=>!!ctx.missao?.state&&ctx.missao.state!=='livre'||!!ctx.alianca?.ocupado
  const livre=()=>!ctx.arena&&!atual&&!emMissao()&&!ctx.evento?.on&&!ctx.casa?.dentro&&!motor.trilho&&!motor.passeio&&motor.position.y<650&&!fight.fighting&&!ctx.chefaoLigado&&!document.querySelector('.fala')
  // The very first anyone sees is the building on fire. From then on, while
  // a hero is still held, every other call is theirs.
  const proximo=()=>{if(presos().length&&ultimo!=='heroi'&&(ultimo||atendidos('fogo')))return 'heroi';if(!fila.length)fila=Object.keys(TIPOS).sort((a,b)=>!atendidos('fogo')&&!ultimo?(b==='fogo')-(a==='fogo')||random()-.5:random()-.5);if(fila[0]===ultimo&&fila.length>1)fila.push(fila.shift());return fila.shift()}
  // What a call is drawn with goes to the driver early, off to one side, so
  // that nothing stops for it when somebody calls: one at a time, for all at
  // once would stop the game a few seconds into it. One of each is kept, and
  // with it its program.
  let aquecer=5,guardados=null
  async function aquece(){
    const r=ctx.renderer,corpos=gente.prepara(['moca','senhora','senhor','rapaz','jovem','bombeiro','menina','menino']);if(!corpos||!r?.compileAsync){aquecer=corpos?null:2;return}
    const l=[corpos,...K.fogo.malhas];for(const faz of ['roda','farol','seta','bolha','varanda','caminhao','moto','pizzas','carro','onibus','fachada','saco']){l.push(coisas[faz]());await new Promise(f=>setTimeout(f,50))}
    guardados=l;await compilaAosPoucos(ctx,l)
  }
  function procura(tipo){const c=TIPOS[tipo];busca={tipo,q:L.procura(c.busca(L,map,K)),vezes:0,trouxe:c.prepara?.(K,querQuem)??null,espera:0};querQuem=null}
  // `asked`: asked for by name, there is nothing left to ask.
  function comeca(tipo,F,trouxe,asked){
    const c=TIPOS[tipo];ultimo=tipo;atual=c.faz(K,F,{vezes:atendidos(tipo),trouxe});atual.tipo=tipo;atual.trouxe=trouxe;cansou=0;aceito=!!asked
    if(!aceito){convite=CONVITE;pergunta(typeof c.convite==='function'?c.convite(trouxe):c.convite);faixa.classList.remove('chama');void faixa.offsetWidth;faixa.classList.add('chama');som('chamada');return}
    faixa.classList.remove('chama');nota(atual.faixa);void faixa.offsetWidth;faixa.classList.add('chama');som('chamada');if(c.sirene)setTimeout(()=>som('bombeiros',.55),700);fight.tell(typeof c.grito==='function'?c.grito(trouxe):c.grito,4.4)
  }
  function acaba(){atual?.larga();atual=null;nota(null);espera=INTERVALO[0]+random()*(INTERVALO[1]-INTERVALO[0])}
  function tick(time,dt){
    const camera=ctx.camera
    if(!(dt>0)){gente.pinta(camera);fogo?.pinta();return}
    dt=min(dt,.05);t+=dt;if(aquecer!=null&&(aquecer-=dt)<0){aquecer=null;aquece().catch(e=>console.warn('Chamados',e))}
    if(!atual)calmo-=dt
    if(busca){
      const F=busca.F??busca.q.passo(ctx.low?3:6),b=busca;if(F){
        // The place is there; whoever is to be in it may still be on the way.
        if(!b.trouxe||b.trouxe.pronto){const asked=!!pedido;busca=null;pedido=null;comeca(b.tipo,F,b.trouxe,asked)}
        else if(b.trouxe.falhou||(b.espera+=dt)>25){b.trouxe.solta();busca=null;if(pedido)fight.tell('Não deu agora. Tente outro chamado!',3);pedido=null;espera=8}
        else{b.F=F;if(pedido&&!b.disse&&b.espera>1){b.disse=true;fight.tell('Já já aparece...',2)}}
      }
      else if(busca.q.fim){
        // No room for that here: something else, or the same from farther on.
        const era=busca;busca=null;if(pedido&&era.vezes<2){const c=TIPOS[pedido].busca(L,map,K);busca={...era,q:L.procura({...c,de:30,ate:c.ate*(1.5+era.vezes)}),vezes:era.vezes+1}}else{era.trouxe?.solta();if(pedido)fight.tell('Aqui não achei lugar pra isso. Chegue mais perto dos prédios!',3);pedido=null;espera=14}
      }
    }else if(!atual){
      if(pedido&&!ctx.arena)procura(pedido);else if(livre()){if(calmo<0&&(espera-=dt)<0)procura(proximo())}
    }
    if(atual){
      const q=motor.position,longe=hypot(q.x-atual.at.x,q.z-atual.at.z)
      atual.passo(dt,t);nota(atual.faixa)
      if(!aceito){
        // Going there is a yes; and with no word at all it is let pass.
        convite-=dt;const s=faixa.querySelector('u s');if(s)s.style.transform=`scaleX(${max(0,convite/CONVITE).toFixed(3)})`
        maos();if(!atual)return;if(atual.pronto||longe<14&&abs(q.y-atual.at.y)<9)aceita();else if(convite<0){recusa(false);return}
      }
      // Not wanted: they were seen to by somebody else.
      const outra=ctx.evento?.on||emMissao()
      cansou=outra?cansou+dt*6:longe>330||motor.trilho?cansou+dt:0
      if(cansou>12&&(outra||!garupa.algum)){if(!atual.pronto&&!outra)fight.tell('Outra pessoa ajudou lá. Já já aparece mais!',2.6);acaba()}
      else if(atual.pronto&&(longe>70||(atual.sobra=(atual.sobra??16)-dt)<0))acaba()
    }
    if(festa){festa.t-=dt;if(festa.t<0){festa.t=.34;festa.n--;const p=festa.p;game.suit.ring(V(p.x+(random()-.5)*20,p.y+9+8*random(),p.z+(random()-.5)*20),4,.7,COR[festa.n%5],true);som('boom',.2);if(festa.n<=0)festa=null}}
    for(let i=restos.length-1;i>=0;i--)if(restos[i](dt))restos.splice(i,1)
    // No robots turn up by the way while somebody needs help.
    fight.state.resgate=!!atual||calmo>0||!!ctx.alianca?.ocupado
    garupa.passo(dt,t);gente.passo(dt,motor.position);fogo?.passo(dt,camera?.position);balao.passo(dt,camera)
    gente.pinta(camera);fogo?.pinta()
  }
  function dispose(){acaba();removeEventListener('keydown',tecla,{capture:true});gente.dispose();fogo?.dispose();balao.dispose();faixa.remove()}
  return {tick,dispose,tipos:TIPOS,get atual(){return atual},get buscando(){return !!busca},get aquecido(){return !!guardados},L,K,
    // Asked for by name, from the guide.
    pede(tipo,quem=null){if(ctx.arena)return false;if(atual)acaba();pedido=tipo;querQuem=quem;busca?.trouxe?.solta();busca=null;return true},
    larga(){if(atual)acaba()},adia(s){espera=max(espera,s)},
    alvos:()=>atual&&aceito?atual.alvos():[],
    // A call that waits for an answer, and the two there are.
    get convite(){return atual&&!aceito?convite:0},aceita,recusa:()=>recusa(true)}
}
void CHAVE
