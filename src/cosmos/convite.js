// Told once, in the city, that there is a ship now, and where it is to be
// called from: when nothing else is going on.
import {fala} from '../game/ui/fala.js'

const CHAVE='familia-nave-avisada'
export function convite({ctx,game}){
  try{if(localStorage.getItem(CHAVE))return}catch{return}
  let calmo=0;const roda=setInterval(()=>{
    const f=game.fight,ocupado=document.hidden||ctx.nave?.dentro||ctx.nave?.la||ctx.casa?.dentro||!['livre',null,undefined].includes(ctx.missao?.state)||ctx.chamados?.atual||f.fighting||game.second||document.querySelector('.fala,[aria-modal="true"],dialog[open]')
    calmo=ocupado?0:calmo+1;if(calmo<8)return
    clearInterval(roda);try{localStorage.setItem(CHAVE,'1')}catch{/* Told again another day. */}
    const op=[{label:'Chamar a nave',act:()=>ctx.chamaNave?.()},{label:'Depois'}];op.text='Quer que ela venha te buscar agora? Depois, é só tocar nos três pontinhos.'
    fala('Rádio da Família',['Novidade: a nave ficou pronta! Dá pra subir voando daqui e pousar na Lua, na feira do Fuzuê, nas Mil Ilhas...'],{colour:'#2f6fe0',then:op})
  },2000)
  return ()=>clearInterval(roda)
}
