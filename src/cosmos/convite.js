// Told once each, in the city: that there is a ship now, and that one can dive,
// that there is a port up there, a ship for all of them, and two cadets to bring home, and where each is to be found. One at a time, when nothing else is going on.
import {fala} from '../game/ui/fala.js'

const AVISOS=[
  {chave:'familia-nave-avisada',diz:'Novidade: a nave ficou pronta! Dá pra subir voando daqui e pousar na Lua, na feira do Fuzuê, nas Mil Ilhas...',texto:'Quer que ela venha te buscar agora? Depois, é só tocar nos três pontinhos.',sim:'Chamar a nave',vai:ctx=>ctx.chamaNave?.()},
  {chave:'familia-mar-avisado',diz:'Novidade: dá pra mergulhar! Lá embaixo tem recife, golfinho, submarino e uma cidade inteira debaixo de uma bolha.',texto:'Quer descer agora? Depois, é só entrar na água e tocar em Mergulhar.',sim:'Mergulhar',vai:ctx=>ctx.mar?.desce()},
  {chave:'familia-porto-avisado',diz:'Novidade: tem um porto no espaço! É o Porto Estrela, logo ali em cima, com cantina, oficina e nave chegando o dia inteiro. E os piratas do Doutor Sucata tão de olho nele.',texto:'Quer chamar a nave agora? Depois, é só tocar nos três pontinhos.',sim:'Chamar a nave',vai:ctx=>ctx.chamaNave?.()},
  {chave:'familia-capivara-avisada',diz:'Novidade: a Capivara chegou! É a nave grande da família. Dá pra andar lá dentro, tem cozinha, tem beliche e três canhões. Cabem quatro: um pilota e os outros atiram.',texto:'Quer subir a bordo agora? Depois, é só tocar nos três pontinhos.',sim:'Subir a bordo',vai:ctx=>ctx.vaiCapivara?.()},
  {chave:'familia-cadetes-avisados',diz:'Novidade: tem dois cadetes novos no Porto Estrela, lá no espaço: o Noah e o Jeremy! Um tá perdido numa cápsula, e o outro ninguém acha.',texto:'Quem buscar os dois pode jogar com eles. Quer chamar a nave agora?',sim:'Chamar a nave',vai:ctx=>ctx.chamaNave?.()}]
export function convite({ctx,game}){
  let a;try{a=AVISOS.find(a=>!localStorage.getItem(a.chave))}catch{return}if(!a)return
  let calmo=0;const roda=setInterval(()=>{
    const f=game.fight,ocupado=document.hidden||ctx.nave?.dentro||ctx.nave?.la||ctx.casa?.dentro||!['livre',null,undefined].includes(ctx.missao?.state)||ctx.chamados?.atual||f.fighting||game.second||document.querySelector('.fala,[aria-modal="true"],dialog[open]')
    calmo=ocupado?0:calmo+1;if(calmo<8)return
    clearInterval(roda);try{localStorage.setItem(a.chave,'1')}catch{/* Told again another day. */}
    const op=[{label:a.sim,act:()=>a.vai(ctx)},{label:'Depois'}];op.text=a.texto;fala('Rádio da Família',[a.diz],{colour:'#2f6fe0',then:op})
  },2000)
  return ()=>clearInterval(roda)
}
