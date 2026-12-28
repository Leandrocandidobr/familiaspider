// The city calls for help: now and then, wherever the hero is, something
// happens near by, and somebody needs them. A building on fire; one of the
// family held by the enemy; a robot off with a lady's bag; a child who has
// lost their mother; a cat on a roof. One at a time, none of them can be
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
import {heroiPreso,chamaHeroi,cabeLuta} from './heroi.js'
import {LISTA,CHAVE,salvas,atendidos,soma} from './lista.js'
import {presos,livre as liberto} from '../libertos.js'
import './chamados.css'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{min,max,hypot,random}=Math
export {LISTA,salvas,atendidos}
// The first comes soon, so that it is seen that they come at all.
const PRIMEIRO=22,INTERVALO=[55,95],PREMIO=5
// Each kind: what it looks for, and what it makes of it.
const TIPOS={
  fogo:{icon:'fogo',cor:'#ff8a2f',grito:'Tem um prédio pegando fogo! Siga o foguinho!',busca:L=>({de:62,ate:230,alto:[13,75],largura:11,serve:F=>cabeFogo(L,F)}),faz:incendio,sirene:true},
  heroi:{icon:'heroi',cor:'#6cc4ff',grito:h=>liberto(h.quem.id)?'Um dos nossos foi capturado! Siga a luz azul!':`Prenderam o ${h.quem.name}! Siga a luz azul e salve ele!`,busca:L=>({de:55,ate:190,alto:[4,300],largura:6,serve:F=>cabeLuta(L,F)}),faz:heroiPreso,prepara:chamaHeroi},
  andaime:{icon:'socorro',cor:'#ffe14a',grito:'O andaime quebrou! Tem um homem pendurado!',busca:L=>({de:50,ate:200,alto:[14,140],largura:8,serve:F=>cabeAndaime(L,F)}),faz:andaime},
  ladrao:{icon:'bolsa',cor:'#ff7ac0',grito:'Pega ladrão! Um robô roubou uma bolsa!',busca:L=>({de:45,ate:160,alto:[4,300],largura:6,serve:F=>cabeRua(L,F)}),faz:ladrao},
  crianca:{icon:'crianca',cor:'#ffcf4a',grito:'Uma criança se perdeu! Vá até ela!',busca:L=>({de:45,ate:150,alto:[4,300],largura:6,serve:F=>cabePar(L,F)}),faz:crianca},
  gato:{icon:'gato',cor:'#ffa34d',grito:'Tem um bichinho preso no telhado!',busca:(L,map)=>({de:45,ate:160,alto:[6.5,map==='manhattan'?64:30],largura:6,serve:F=>cabeAlto(L,F)}),faz:(K,F)=>buscaAlgo(K,F,{oque:'gato'})},
  pipa:{icon:'pipa',cor:'#7fd0ff',grito:'O Biel precisa de uma mãozinha!',busca:(L,map)=>({de:45,ate:160,alto:[8,map==='manhattan'?60:26],largura:6,serve:F=>cabeAlto(L,F)}),faz:(K,F)=>buscaAlgo(K,F,{oque:'pipa'})}
}
export const tipos=TIPOS

export function chamados({ctx,game,map,herois:quemHa}){
  const motor=game.motor,fight=game.fight,L=lugares(ctx,motor),gente=elenco(ctx,{chao:motor.below}),coisas=fazCoisas(ctx),balao=baloes(ctx),garupa=fazGarupa({ctx,game,gente})
  let fogo=null,t=0,espera=PRIMEIRO,atual=null,busca=null,pedido=null,querQuem=null,ultimo='',fila=[],calmo=0,cansou=0
  const som=(nome,...a)=>ctx.brawlSound?.(sounds[nome](...a))
  const faixa=document.createElement('div');faixa.className='chamado-faixa';faixa.hidden=true;faixa.setAttribute('role','status');document.body.append(faixa)
  let mostrada=''
  function nota(f){
    const chave=f?[f.icon,f.texto,f.de,f.sim].join():'';if(chave===mostrada)return;mostrada=chave;faixa.hidden=!f;document.body.classList.toggle('em-chamado',!!f);if(!f)return
    faixa.style.setProperty('--chamado',f.icon==='coracao'?'#7fe08a':TIPOS[atual?.tipo]?.cor??'#ffcf4a')
    faixa.innerHTML=icone(f.icon)+'<span></span>'+(f.de?`<b>${Array.from({length:f.de},(_,i)=>`<i class="${i<f.sim?'sim':''}"></i>`).join('')}</b>`:'');faixa.querySelector('span').textContent=f.texto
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
    herois:quemHa}
  let festa=null
  // (Where a map has no mission of its own its state is null.)
  const emMissao=()=>!!ctx.missao?.state&&ctx.missao.state!=='livre'||!!ctx.alianca?.ocupado
  const livre=()=>!ctx.arena&&!atual&&!emMissao()&&!ctx.evento?.on&&!ctx.casa?.dentro&&!motor.trilho&&!motor.passeio&&motor.position.y<650&&!fight.fighting&&!ctx.chefaoLigado&&!document.querySelector('.fala')
  // The very first anyone sees is the building on fire. From then on, while
  // a hero is still held, every other call is theirs.
  const proximo=()=>{if(presos().length&&ultimo!=='heroi'&&(ultimo||atendidos('fogo')))return 'heroi';if(!fila.length)fila=Object.keys(TIPOS).sort((a,b)=>!atendidos('fogo')&&!ultimo?(b==='fogo')-(a==='fogo')||random()-.5:random()-.5);if(fila[0]===ultimo&&fila.length>1)fila.push(fila.shift());return fila.shift()}
  // What a call is drawn with goes to the driver early, off to one side, so
  // that nothing stops for it when somebody calls. One of each is kept, and
  // with it its program.
  let aquecer=5,guardados=null
  async function aquece(){
    const r=ctx.renderer,corpos=gente.prepara(['moca','senhora','senhor','rapaz','jovem','bombeiro','menina','menino']);if(!corpos||!r?.compileAsync){aquecer=corpos?null:2;return}
    const l=[corpos,...K.fogo.malhas];for(const faz of ['roda','farol','seta','bolha','varanda','caminhao']){l.push(coisas[faz]());await new Promise(f=>setTimeout(f,50))}
    const tudo=new T.Group(),alvo=ctx.stand?.()??null,era=r.getRenderTarget();tudo.children.push(...l);let feito
    try{r.setRenderTarget(alvo);feito=r.compileAsync(tudo,ctx.camera,ctx.scene)}finally{r.setRenderTarget(era)}
    try{await feito}catch{/* They are made when they are first drawn. */}
    alvo?.dispose();guardados=tudo
  }
  function procura(tipo){const c=TIPOS[tipo];busca={tipo,q:L.procura(c.busca(L,map)),vezes:0,trouxe:c.prepara?.(K,querQuem)??null,espera:0};querQuem=null}
  function comeca(tipo,F,trouxe){
    const c=TIPOS[tipo];ultimo=tipo;atual=c.faz(K,F,{vezes:atendidos(tipo),trouxe});atual.tipo=tipo;cansou=0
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
        if(!b.trouxe||b.trouxe.pronto){busca=null;pedido=null;comeca(b.tipo,F,b.trouxe)}
        else if(b.trouxe.falhou||(b.espera+=dt)>25){b.trouxe.solta();busca=null;if(pedido)fight.tell('Não deu agora. Tente outro chamado!',3);pedido=null;espera=8}
        else{b.F=F;if(pedido&&!b.disse&&b.espera>1){b.disse=true;fight.tell('Já já aparece...',2)}}
      }
      else if(busca.q.fim){
        // No room for that here: something else, or the same from farther on.
        const era=busca;busca=null;if(pedido&&era.vezes<2){const c=TIPOS[pedido].busca(L,map);busca={...era,q:L.procura({...c,de:30,ate:c.ate*(1.5+era.vezes)}),vezes:era.vezes+1}}else{era.trouxe?.solta();if(pedido)fight.tell('Aqui não achei lugar pra isso. Chegue mais perto dos prédios!',3);pedido=null;espera=14}
      }
    }else if(!atual){
      if(pedido&&!ctx.arena)procura(pedido);else if(livre()){if(calmo<0&&(espera-=dt)<0)procura(proximo())}
    }
    if(atual){
      const q=motor.position,longe=hypot(q.x-atual.at.x,q.z-atual.at.z)
      atual.passo(dt,t);nota(atual.faixa)
      // Not wanted: they were seen to by somebody else.
      const outra=ctx.evento?.on||emMissao()
      cansou=outra?cansou+dt*6:longe>330||motor.trilho?cansou+dt:0
      if(cansou>12&&(outra||!garupa.algum)){if(!atual.pronto&&!outra)fight.tell('Outra pessoa ajudou lá. Já já aparece mais!',2.6);acaba()}
      else if(atual.pronto&&(longe>70||(atual.sobra=(atual.sobra??16)-dt)<0))acaba()
    }
    if(festa){festa.t-=dt;if(festa.t<0){festa.t=.34;festa.n--;const p=festa.p;game.suit.ring(V(p.x+(random()-.5)*20,p.y+9+8*random(),p.z+(random()-.5)*20),4,.7,COR[festa.n%5],true);som('boom',.2);if(festa.n<=0)festa=null}}
    // No robots turn up by the way while somebody needs help.
    fight.state.resgate=!!atual||calmo>0||!!ctx.alianca?.ocupado
    garupa.passo(dt,t);gente.passo(dt,motor.position);fogo?.passo(dt,camera?.position);balao.passo(dt,camera)
    gente.pinta(camera);fogo?.pinta()
  }
  function dispose(){acaba();gente.dispose();fogo?.dispose();balao.dispose();faixa.remove()}
  return {tick,dispose,tipos:TIPOS,get atual(){return atual},get buscando(){return !!busca},get aquecido(){return !!guardados},L,K,
    // Asked for by name, from the guide.
    pede(tipo,quem=null){if(ctx.arena)return false;if(atual)acaba();pedido=tipo;querQuem=quem;busca?.trouxe?.solta();busca=null;return true},
    larga(){if(atual)acaba()},adia(s){espera=max(espera,s)},
    alvos:()=>atual?atual.alvos():[]}
}
void CHAVE
