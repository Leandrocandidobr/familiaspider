// What anybody can put on over whatever they wear, piece by piece: a hat, some
// glasses, a shirt, trousers, shoes, something on the back. Nothing here
// touches the clothes there are: it all goes on top (index.js). Which of them
// is worn, by whom and in what colour, is kept on this phone and goes along
// with the account (mundo/tabela.js, `mochila`).
import {conta} from '../../mundo/conta.js'

export const LUGARES=[['cabeca','Cabeça'],['rosto','Rosto'],['camisa','Camisa'],['calca','Calça'],['pes','Sapatos'],['costas','Costas']]
export const EXTRAS=[
  {id:'bone',lugar:'cabeca',nome:'Boné',cores:true},{id:'couro',lugar:'cabeca',nome:'Chapéu de couro'},{id:'cauboi',lugar:'cabeca',nome:'Chapéu de caubói',cores:true},{id:'palha',lugar:'cabeca',nome:'Chapéu de palha'},{id:'quepe',lugar:'cabeca',nome:'Quepe'},{id:'safari',lugar:'cabeca',nome:'Explorador'},{id:'gorro',lugar:'cabeca',nome:'Gorro de lã',cores:true},{id:'coroa',lugar:'cabeca',nome:'Coroa'},{id:'capacete',lugar:'cabeca',nome:'Capacete espacial',cores:true},{id:'fone',lugar:'cabeca',nome:'Fone de ouvido',cores:true},
  {id:'escuro',lugar:'rosto',nome:'Óculos escuros'},{id:'redondo',lugar:'rosto',nome:'Óculos redondos',cores:true},{id:'estrela',lugar:'rosto',nome:'Óculos de estrela',cores:true},{id:'mergulho',lugar:'rosto',nome:'Máscara de mergulho',cores:true},{id:'bigode',lugar:'rosto',nome:'Bigodão'},
  {id:'lisa',lugar:'camisa',nome:'Camiseta lisa',cores:true},{id:'listrada',lugar:'camisa',nome:'Listrada',cores:true},{id:'xadrez',lugar:'camisa',nome:'Xadrez',cores:true},{id:'time',lugar:'camisa',nome:'Camisa 10',cores:true},{id:'regata',lugar:'camisa',nome:'Regata',cores:true},
  {id:'jeans',lugar:'calca',nome:'Calça comprida',cores:true},{id:'bermuda',lugar:'calca',nome:'Bermuda',cores:true},{id:'faixa',lugar:'calca',nome:'Calça de faixa',cores:true},
  {id:'tenis',lugar:'pes',nome:'Tênis',cores:true},{id:'bota',lugar:'pes',nome:'Bota',cores:true},{id:'galocha',lugar:'pes',nome:'Galocha',cores:true},
  {id:'mochila',lugar:'costas',nome:'Mochila',cores:true},{id:'capa',lugar:'costas',nome:'Capa',cores:true},{id:'asas',lugar:'costas',nome:'Asas',cores:true},{id:'prancha',lugar:'costas',nome:'Prancha',cores:true}
]
export const TONS=[0xe23a34,0xff8a2b,0xffc93f,0x3fb35a,0x1c9aa0,0x2f6fe0,0x8a3fd0,0xff6fae,0x23262f,0xf6f3ea,0x8a5a34,0x9aa3b5]
// The colour each one comes in: that of its picture (art/extras).
const VEM={cauboi:0x8a5a34,redondo:0x23262f,time:0xffc93f,jeans:0x2f6fe0,faixa:0x23262f,bota:0x8a5a34,capacete:0xf6f3ea,capa:0xe23a34,mochila:0x3fb35a,xadrez:0xe23a34,galocha:0xffc93f,asas:0xff6fae},cor0=id=>VEM[id]??TONS[EXTRAS.findIndex(e=>e.id===id)%8]
const CHAVE='familia-extras',ouvem=new Set(),acha=id=>EXTRAS.find(e=>e.id===id)
const le=()=>{try{const o=JSON.parse(localStorage.getItem(CHAVE)??'null');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return {}}}
let S=null;const tudo=()=>S??=le()
// What one of them has on now, of what is theirs: {place:[piece, colour]}.
export function vestido(heroi){const o=tudo()[heroi]??{},r={};for(const [l] of LUGARES){const q=o[l],e=Array.isArray(q)&&acha(q[0]);if(e&&e.lugar===l&&conta.tem('extra',e.id)&&conta.montou)r[l]=[e.id,TONS.includes(q[1])?q[1]:cor0(e.id)]}return r}
export function poe(heroi,id,cor=null){const e=acha(id);if(!e)return;const o=tudo(),d={...(o[heroi]??{})};d[e.lugar]=[id,cor??(d[e.lugar]?.[0]===id?d[e.lugar][1]:cor0(id))];S={...o,[heroi]:d};salva()}
export function tira(heroi,lugar){const o=tudo(),d={...(o[heroi]??{})};delete d[lugar];S={...o,[heroi]:d};salva()}
function salva(){try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{/* This page only. */}for(const f of ouvem)f()}
export const ouve=f=>{ouvem.add(f);return ()=>ouvem.delete(f)}
