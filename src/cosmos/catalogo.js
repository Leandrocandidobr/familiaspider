// What there is to shoot with on foot, and to drive, out in the other worlds:
// told here by itself, for the shop (mundo/loja.js) to know of it without all
// that draws it.
import {conta} from '../mundo/conta.js'

export const ARMAS=[
  {id:'laser',nome:'Laser',frase:'Rápido e certeiro',cor:0x5fe8ff,ritmo:.17,v:70,dano:1,raio:.35,larg:.075,longo:1.5},
  {id:'bolhao',nome:'Bolhão',frase:'Devagar, mas explode em volta',cor:0xff8ad8,ritmo:.62,v:24,dano:3.2,raio:1.1,larg:.42,longo:.46,estoura:3.6},
  {id:'gelo',nome:'Raio de Gelo',frase:'Congela o bicho no lugar',cor:0xc8f4ff,ritmo:.34,v:52,dano:.6,raio:.6,larg:.13,longo:.9,gela:2.6}
]
export const VEICULOS={
  brasa:{nome:'Brasa',frase:'Jipe de resgate que vira robô bombeiro',icone:'carro',top:27,turbo:43,pega:15,robo:true,fechado:true},
  canarinho:{nome:'Canarinho',frase:'Bugue ligeiro que vira robô passarinho',icone:'carro',top:31,turbo:50,pega:19,robo:true},
  // (`sobe`: how much a hill holds it back.)
  calango:{nome:'Calango',frase:'Bugue de duna, com rabo e prancha',icone:'carro',top:34,turbo:54,pega:21,sobe:.35},
  lambari:{nome:'Lambari',frase:'Lancha pra voar por cima da onda',icone:'mergulho',top:30,turbo:48,pega:15,mar:true},
  // Under water: it goes any way its driver looks.
  boto:{nome:'Boto',frase:'Submarino cor-de-rosa que solta torpedo',icone:'mergulho',top:14,turbo:27,pega:9,sub:true},
  // The one for the water that gets up: on its feet it goes over the floor of the sea, and out of it.
  pirarucu:{nome:'Pirarucu',frase:'Submarino que vira robô mergulhador',icone:'robo',top:15,turbo:30,pega:9,sub:true,robo:true,fechado:true}
}
// The first of each kind is everybody's; the others are bought (mundo/tabela.js).
export const DE_TODOS={arma:['laser'],veiculo:['canarinho','lambari','boto']}
export const meu=(tipo,id)=>DE_TODOS[tipo].includes(id)||conta.tem(tipo,id)
