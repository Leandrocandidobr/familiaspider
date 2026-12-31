// The band of Doutor Sucata: three little monsters he feeds, and two great
// machines he put together, who carry people off and shut them in cages. On
// each world there is somebody to be got back (missao.js, `resgata`), and over
// the base that flies there are pilots who had to jump (`junta`, `gente`).
import {MUNDOS} from './mundos.js'
import './conteudo.js'
import './deserto.js'
import './aerea.js'

const R=(nome,com,de,itens,quem,chefe,falas,fim)=>({id:'resgate',nome,com,icone:'socorro',vale:5,conta:'Solte os '+itens.length+' presos e encare o '+chefe[1]+'.',falas,fim,
  passos:[{tipo:'resgata',de,nome:'Presos',itens,quem},{tipo:'chefe',onde:de,longe:170,quem:chefe[0],nome:chefe[1],ajuda:'roxinho'},{tipo:'volta',a:com,texto:'Volte e conte que tá todo mundo solto'}]})
const M=['marretao','Marretão'],B=['brocao','Brocão']
export const RESGATES={
  lua:R('Resgate na Lua','sapo','base',[[118,40],[-60,-118],[-122,70]],{roxinho:3},M,['O bando do Sucata levou três astronautas da base! Tão presos em gaiola, coitados.','São uns monstrinhos roxos que tomam conta. Bonitinhos, mas mordem. Solta todo mundo!'],['Voltou todo mundo! Um deles disse que a gaiola era mais espaçosa que o quarto dele.']),
  fuzue:R('Resgate no Fuzuê','flamingo','feira',[[120,-30],[-40,122],[-124,-36]],{roxinho:2,morcego:1},B,['Sumiram três feirantes! E foi no meio da promoção.','Os monstrinhos do Sucata prenderam eles ali em volta. Vai lá, antes que a fruta estrague!'],['Todo mundo de volta na feira. Leva um abacaxi. Leva dois!']),
  mil:R('Resgate no Coqueiral','flamingo','vila',[[96,44],[70,-86],[-78,-78]],{roxinho:2,zoiao:1},M,['Levaram os pescadores! Agora quem vai contar mentira de peixe?','Tem um zoiudo grandão com eles. Bate nele quando ele cair do pulo.'],['Os pescadores voltaram e já aumentaram a história. Agora eram dez zoiudos.']),
  poeirao:R('Resgate no Poeirão','abelha','posto',[[122,20],[-20,-124],[-116,58]],{roxinho:2,morcego:2},B,['Três caminhoneiros sumiram na poeira. Achei só o rádio, tocando sozinho.','Foi o bando do Sucata. Segue as gaiolas e traz eles de volta!'],['Chegaram! Já pediram café, pastel e a conta. Nessa ordem.']),
  picole:R('Resgate no Picolé','flamingo','vila',[[116,-44],[24,124],[-118,-52]],{roxinho:3,zoiao:1},M,['Congelaram a tranca da gaiola com os meninos do trenó dentro!','Quebra tudo e traz eles antes do chocolate esfriar.'],['O chocolate esfriou. Mas eles tão aqui, então valeu!']),
  deserto:R('Resgate no Calango','abelha','oasis',[[126,30],[-34,128],[-128,-40]],{roxinho:2,morcego:1,zoiao:1},B,['O bando do Sucata prendeu a banda de forró inteira! A sanfona tá presa junto.','Sem banda não tem festa, e sem festa eu não durmo. Vai lá!'],['Escuta só... é a sanfona! Hoje tem festa até o sol nascer.'])
}
for(const [id,m] of Object.entries(RESGATES))if(MUNDOS[id]&&!MUNDOS[id].missoes.some(x=>x.id==='resgate'))MUNDOS[id].missoes.push(m)
if(!MUNDOS.ninho.missoes.some(x=>x.id==='paraquedas'))MUNDOS.ninho.missoes.push({id:'paraquedas',nome:'Chuva de paraquedas',com:'sapo',icone:'socorro',vale:4,conta:'Pegue os seis pilotos no ar com a nave.',falas:['Seis pilotos tiveram que pular! Tão descendo de paraquedas em volta da base.','Chega pertinho de cada um com a nave que eles agarram. Devagar, hein! São gente.'],
  passos:[{tipo:'junta',de:'ninho',nome:'Pilotos',gente:true,perto:15,itens:[[150,120,70],[230,-90,40],[60,-230,95],[-130,-170,30],[-240,10,80],[-120,190,50]]}],fim:['Os seis inteiros! Um deles quer ir de novo.']})
