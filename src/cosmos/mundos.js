// The worlds there are to fly to. Lengths are metres of the game; the Earth
// stands at the middle of it all, as large as it is drawn from the city
// (game/espaco/planeta.js).
import {dado,semente} from './ruido.js'

export const RT=1.92e6
// Colours as painted: low, middle and high ground of one kind and of the
// other, steep ground, and what glows.
export const MUNDOS={
  lua:{id:'lua',nome:'Lua',cara:'lua',sem:11,tom:.70,R:160e3,pos:[4.6e6,1.9e6,.54e6],g:.30,relevo:1.3,
    pal:[0x666c88,0x969cb4,0xc9ccd9,0x858ba4,0xbfc3d4,0xf4f3f2,0x747a96,0xffffff],lim:[.30,.52,.55,.78],ar:null,chao:'pó da Lua'},
  fuzue:{id:'fuzue',nome:'Fuzuê',cara:'vivo',sem:7,R:210e3,pos:[-9.5e6,2.3e6,-10.5e6],g:.85,relevo:1.2,mar:.40,
    pal:[0x7a2f8f,0xc85aa8,0xffb36b,0x2f7f8f,0x52c7a0,0xf7e07a,0x5a2a72,0xff7ad0],lim:[.40,.54,.60,.80],agua:[0x1fb6c9,0x3a2a86],ar:{cor:0xff9ec4,alto:0x7a4be0,forca:1,espessura:.045},nuvens:{cor:0xffe3d0,q:.52},anel:{de:1.45,ate:2.35,cor:[0xffc98a,0xff7fb0,0x8f6bff]}},
  mil:{id:'mil',nome:'Mil Ilhas',cara:'mar',sem:23,R:190e3,pos:[12.5e6,-1.2e6,-9.8e6],g:.95,relevo:1,mar:.50,
    pal:[0xf4dfa2,0x7fc45a,0x4f9a58,0xf6e7b8,0x9fd46a,0x6fb06a,0x8a7a64,0xffffff],lim:[.50,.535,.62,.80],agua:[0x3fe0d8,0x0d57b8],ar:{cor:0x9fe4ff,alto:0x2f8fff,forca:1,espessura:.05},nuvens:{cor:0xffffff,q:.50}},
  poeirao:{id:'poeirao',nome:'Poeirão',cara:'areia',tempestade:true,sem:41,R:200e3,pos:[-3.5e6,-3.0e6,-16.5e6],g:.80,relevo:1.3,
    pal:[0xb5542c,0xe08a43,0xf6c679,0x9b3f2a,0xd9713a,0xffdf9d,0x7f3524,0xfff0c0],lim:[.34,.50,.56,.78],ar:{cor:0xffc58a,alto:0xc9763f,forca:.8,espessura:.05},nuvens:{cor:0xffd9a8,q:.62}},
  picole:{id:'picole',nome:'Picolé',cara:'gelo',sem:59,R:170e3,pos:[6.5e6,3.9e6,-18.5e6],g:.70,relevo:1.1,
    pal:[0x3f8fd8,0xa9dcf5,0xf4fbff,0x6ab4ea,0xcdeafa,0xffffff,0x5a86c8,0x8ff7ff],lim:[.36,.50,.55,.78],ar:{cor:0xbfe6ff,alto:0x6f7dff,forca:.7,espessura:.04},nuvens:{cor:0xf2fbff,q:.58}}
}
export const ORDEM=['lua','fuzue','mil','poeirao','picole']

// Farther out there is always another: number `n`, the same for everyone.
const NOMES=['Pitomba','Umbu','Cupuaçu','Jabuti','Tucupi','Cambuci','Guariroba','Jatobá','Murici','Bacuri','Seriguela','Caju','Mangaba','Taioba','Pequi','Araçá','Cagaita','Buriti','Paçoca','Rapadura','Quindim','Canjica','Cocada','Farofa','Moqueca','Tapioca','Beiju','Açaí','Graviola','Carambola']
const CORES=[
  {cara:'vivo',mar:.40,pal:[0x2f6b4f,0x6fbf4a,0xf0e36b,0x2a5a7a,0x4fb0a0,0xe8f0a0,0x4a3a2a,0xffffa0],agua:[0x3fd0e8,0x1a3a9a],ar:{cor:0xc8f5a8,alto:0x3f9fd0,forca:1,espessura:.05},nuvens:{cor:0xffffff,q:.54}},
  {cara:'vivo',mar:.36,pal:[0x8f2f4a,0xe0564f,0xffc05a,0x5a2f8f,0xb04fc8,0xffa0d0,0x4a1a3a,0xff8060],agua:[0xffd060,0xd0502f],ar:{cor:0xffb0a0,alto:0x9f4fd0,forca:1,espessura:.05},nuvens:{cor:0xffe0c0,q:.56}},
  {cara:'fogo',pal:[0x2a1a22,0x4a2a30,0x7a4a42,0x3a2026,0x5a3436,0x8a5a4c,0x1c1218,0xff6a1f],ar:{cor:0xff8a5a,alto:0x5a2030,forca:.8,espessura:.045},nuvens:{cor:0x6a4a4a,q:.58}},
  {cara:'gelo',pal:[0xd85a9f,0xf5b6dc,0xfff2fb,0xea7ac0,0xfad0ea,0xffffff,0xb04a90,0xffb0f0],ar:{cor:0xffc8ec,alto:0xb06fe0,forca:.8,espessura:.045},nuvens:{cor:0xfff0fa,q:.58}},
  {cara:'areia',pal:[0x3a5a3a,0x7a9a4a,0xd0d07a,0x2f4a4a,0x5f8a6a,0xc0e0a0,0x3a3a2a,0xf0ffb0],ar:{cor:0xe0f0a0,alto:0x5f9f6f,forca:.8,espessura:.05},nuvens:{cor:0xf0f8d0,q:.60}},
  {cara:'mar',mar:.52,pal:[0xffd0e0,0xff9ac0,0xd05aa0,0xffe0c0,0xffb080,0xe07a6a,0x7a4a6a,0xffffff],agua:[0xb08aff,0x3a1a8a],ar:{cor:0xffd0f0,alto:0x8a6aff,forca:1,espessura:.05},nuvens:{cor:0xffffff,q:.52}},
  {cara:'lua',pal:[0x4a3f5a,0x7a6a8a,0xb0a0c0,0x5a4a6a,0x8f7fa0,0xd8c8e8,0x4a3a5a,0xffffff],ar:null}
]
// Far out, where those thin, there is one to a square of the sky, or none: wherever they go there
// is always another world near. Its number says which square it is the world of.
export const QUADRA=3.4e7,ALEM=1.6e8,DA_QUADRA=1e6
const GREGAS=['Alfa','Beta','Gama','Delta','Zeta','Sigma','Ômega']
export const quadraDe=(x,z)=>[Math.round(x/QUADRA),Math.round(z/QUADRA)]
// The number of the world of a square, or null: no world there (or too near home, or off the edge of the sky).
export function naQuadra(ix,iz){
  if(Math.abs(ix)>499||Math.abs(iz)>499||Math.hypot(ix,iz)*QUADRA<ALEM)return null
  return dado(semente('quadra'+ix+','+iz))()<.72?DA_QUADRA+(ix+500)*1000+(iz+500):null
}
export function sorteado(n){
  const r=dado(semente('mundo'+n)),k=CORES[Math.floor(r()*CORES.length)],a=n*2.39996+r()*.5,d=26e6+n*7.5e6,R=(140+110*r())*1e3,q=n>=DA_QUADRA?[Math.floor((n-DA_QUADRA)/1000)-500,(n-DA_QUADRA)%1000-500]:null
  return {...k,id:'n'+n,n,nome:q?NOMES[(n*7+Math.floor(r()*3))%NOMES.length]+' '+GREGAS[Math.abs(q[0]*3+q[1])%GREGAS.length]+' '+(1+Math.abs(q[0]+q[1]*5)%9):NOMES[(n*7+Math.floor(r()*3))%NOMES.length]+(n>=NOMES.length?' '+(2+Math.floor(n/NOMES.length)):''),sem:1000+n*13,R,g:.45+.6*r(),relevo:.9+.5*r(),
    lim:k.mar?[k.mar,k.mar+.05,.60,.80]:[.32,.50,.56,.78],pos:q?[(q[0]+(r()-.5)*.6)*QUADRA,(r()-.5)*9e6,(q[1]+(r()-.5)*.6)*QUADRA]:[Math.cos(a)*d*.62,(r()-.5)*9e6,-9e6+Math.sin(a)*d*.62-d*.35],...(r()<.35&&{anel:{de:1.4+.2*r(),ate:2+.6*r(),cor:[k.pal[2],k.pal[5],k.pal[1]]}})}
}
export const mundo=id=>MUNDOS[id]??(/^n\d+$/.test(id)?sorteado(+id.slice(1)):null)
