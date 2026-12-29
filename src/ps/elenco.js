// Who is who in President Strike: ten made-up presidents, five to a side.
// Types, not portraits; what they look like is in scripts/ps/elenco.py.
export const TIMES=[
  {id:'comunista',nome:'Comunistas',um:'Comunista',curto:'COM',tinta:'#e5261f',claro:'#ff6a55',escuro:'#5d0f0c',rifle:'aca'},
  {id:'fascista',nome:'Fascistas',um:'Fascista',curto:'FAS',tinta:'#1f74ff',claro:'#6fb0ff',escuro:'#0b2a63',rifle:'emequatro'}
]
// olho: how high the middle of the head is; raio: of the head.
export const GENTE=[
  {id:'molusco',time:0,nome:'Molusco',sobre:'Baixinho, chapéu de mafioso e barba branca.',olho:1.50,raio:.155},
  {id:'bigode',time:0,nome:'Bigode',sobre:'Terno azul, faixa no peito e bigode grisalho.',olho:1.66,raio:.155},
  {id:'sovietico',time:0,nome:'Soviético',sobre:'Casacão, gorro de pelo e zero paciência.',olho:1.63,raio:.155},
  {id:'generico',time:0,nome:'Xing Ling',sobre:'Terno na estica e tudo cem por cento original.',olho:1.56,raio:.15},
  {id:'gang',time:0,nome:'Gang Style',sobre:'Cabelo penteado para trás e corrente de ouro.',olho:1.51,raio:.17},
  {id:'taok',time:1,nome:'Chadnaro',sobre:'Gigante de mandíbula quadrada, camisa apertada e chinelo.',olho:1.74,raio:.165},
  {id:'detonator',time:1,nome:'Detonator',sobre:'Coronel cheio de medalha e um pirulito.',olho:1.68,raio:.155},
  {id:'helio',time:1,nome:'Hélio Rusk',sobre:'Topete escuro, foguete no peito e muita bateria.',olho:1.66,raio:.155},
  {id:'boneca',time:1,nome:'Boneca de Ferro',sobre:'Tailleur, pérolas e um penteado à prova de tinta.',olho:1.55,raio:.16},
  {id:'muralha',time:1,nome:'Muralha',sobre:'Careca, terno cinza e um muro pra cada problema.',olho:1.64,raio:.165}
]
export const porId=Object.fromEntries(GENTE.map(g=>[g.id,g]))
export const doTime=t=>GENTE.filter(g=>g.time===t)
