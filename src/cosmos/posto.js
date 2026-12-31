// What a pilot has round them: the ship's own way of going, the seat with all
// that is seen from it, the words over the picture and the sound of it. The
// two halves of a journey share one, over the city (cidade.js) and out among
// the worlds (index.js); whoever has the ship says what its pause is.
import {pilotagem} from './nave.js'
import {cabine} from './cabine.js'
import {painel} from './painel.js'
import {sonoro} from './som.js'
export function posto({renderer,ui,low=false,leve=false,toca=()=>{}}){
  const snd=sonoro(toca),p={nave:pilotagem(),cab:cabine(renderer,{low,leve}),snd,pausa:null}
  p.painel=painel({ui,tocar:(n,...x)=>snd.toca(n,...x),pausa:()=>p.pausa?.()});return p
}
