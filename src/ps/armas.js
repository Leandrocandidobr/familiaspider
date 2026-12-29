// What every weapon of President Strike does, in numbers: seconds, metres,
// radians. All of them shoot paint. No three.js here.
//  dano: at the muzzle; cai: what is left of it 30 m away; cad: between shots;
//  pente, reserva; recarga, saca; anda: how fast one runs with it; abre: spread
//  standing still, [per shot, at most], moving, in the air; coice: [up, aside]
export const ARMAS={
  // forte: the other blow, slower, with the button of the scope
  faquinha:{nome:'Faquinha de Serra',vaga:0,preco:0,dano:38,cad:.42,alcance:1.70,forte:{dano:72,cad:.95,alcance:1.55},anda:5.35,saca:.25,faca:true,sobre:'Da gaveta da cozinha. Pelas costas pinta de uma vez.'},
  rolo:{nome:'Rolo de Pintura',vaga:0,preco:400,dano:58,cad:.68,alcance:2.15,forte:{dano:92,cad:1.25,alcance:2.05},anda:5.15,saca:.40,faca:true,sobre:'Mais lento que a faquinha, mas alcança longe.'},
  bisnaga:{nome:'Bisnaga',vaga:1,preco:200,dano:25,cai:.72,cad:.15,pente:20,reserva:80,recarga:2.0,saca:.40,anda:5.15,abre:.010,sobe:[.0075,.045],move:.022,ar:.09,coice:[.012,.005],capa:.62,sobre:'A do começo: vinte squeezes de mostarda.'},
  trovao:{nome:'Trovão .50',vaga:1,preco:700,dano:54,cai:.80,cad:.27,pente:7,reserva:35,recarga:2.1,saca:.5,anda:4.95,abre:.009,sobe:[.028,.09],move:.034,ar:.13,coice:[.050,.012],capa:.85,sobre:'Poucos tiros, muita tinta.'},
  doze:{nome:'Doze',vaga:2,preco:1700,dano:15,bagos:9,cai:.30,cad:.92,pente:7,reserva:28,recarga:.46,cartucho:true,saca:.65,anda:4.75,abre:.046,sobe:[0,.0],move:.012,ar:.03,coice:[.062,.014],capa:.55,ferrolho:.55,sobre:'De perto resolve qualquer discussão.'},
  metralhinha:{nome:'Metralhinha',vaga:2,preco:1300,dano:23,cai:.62,cad:.078,auto:true,pente:30,reserva:120,recarga:2.3,saca:.55,anda:5.0,abre:.014,sobe:[.0040,.040],move:.012,ar:.06,coice:[.0095,.007],capa:.60,sobre:'Leve e faladeira.'},
  aca:{nome:'A-Cá 47',vaga:2,preco:2600,time:0,dano:35,cai:.86,cad:.105,auto:true,pente:30,reserva:90,recarga:2.45,saca:.7,anda:4.55,abre:.0062,sobe:[.0058,.052],move:.036,ar:.14,coice:[.0170,.0085],capa:.80,sobre:'Forte e teimosa. Só dos comunistas.'},
  emequatro:{nome:'Emequatro',vaga:2,preco:2900,time:1,dano:31,cai:.86,cad:.092,auto:true,pente:30,reserva:90,recarga:2.7,saca:.7,anda:4.65,abre:.0052,sobe:[.0046,.044],move:.032,ar:.13,coice:[.0130,.0070],capa:.78,sobre:'Certinha e comportada. Só dos fascistas.'},
  awpincel:{nome:'AWPincel',vaga:2,preco:4500,dano:115,cai:.98,cad:1.35,pente:5,reserva:20,recarga:3.3,saca:.95,anda:4.15,abre:.055,sobe:[0,0],move:.05,ar:.2,mira:[.0004,.045,.2],zoom:[30,12],coice:[.085,.012],capa:.97,ferrolho:.95,sobre:'Uma pincelada só. Use a luneta.'},
  bexiga:{nome:'Bexiga de Tinta',vaga:3,preco:300,joga:true,max:2,cad:.7,saca:.45,anda:5.15,dano:98,raio:5.4,pavio:1.7,sobre:'Estoura e pinta quem estiver perto.'},
  fumace:{nome:'Fumacê',vaga:3,preco:300,joga:true,max:1,cad:.7,saca:.45,anda:5.15,raio:3.9,pavio:1.5,dura:13,sobre:'Uma nuvem pra passar sem ninguém ver.'},
  bomba:{nome:'Bomba de Tinta',vaga:4,preco:0,saca:.5,anda:5.0,cad:1,sobre:'Vinte litros. Plante no alvo e corra.'}
}
export const ORDEM=['rolo','bisnaga','trovao','doze','metralhinha','aca','emequatro','awpincel','bexiga','fumace','bomba','faquinha']
export const EXTRAS={capa:{nome:'Capa de Chuva',preco:650,sobre:'Segura boa parte da tinta.'},kit:{nome:'Kit Faxina',preco:200,time:'defesa',sobre:'Limpa a bomba na metade do tempo.'}}
// What is on sale, in the order of the shop's keys.
export const LOJA=[
  {nome:'Pistolas',itens:['bisnaga','trovao']},
  {nome:'De perto',itens:['rolo','doze','metralhinha']},
  {nome:'De longe',itens:['aca','emequatro','awpincel']},
  {nome:'Apetrechos',itens:['bexiga','fumace','capa','kit']}
]
export const DIFICULDADES=[
  // erro: how far off they aim (rad); acha: seconds until they notice; vira: how
  // fast they turn; cabeca: how often they aim high; rajada; folga: between bursts
  {id:'cafe',nome:'Café com leite',sobre:'Pra quem tá começando.',erro:.115,acha:.95,vira:2.6,cabeca:.03,rajada:[1,3],folga:[.75,1.6],dano:.45,visao:26,ouve:9,para:.85,esperto:.2},
  {id:'boas',nome:'De boas',sobre:'Dá trabalho, mas deixa jogar.',erro:.055,acha:.52,vira:4.4,cabeca:.15,rajada:[2,5],folga:[.35,.9],dano:.8,visao:40,ouve:16,para:.6,esperto:.6},
  {id:'madeirada',nome:'Madeirada',sobre:'Sem dó. Depois não chora.',erro:.024,acha:.27,vira:7.5,cabeca:.42,rajada:[3,8],folga:[.14,.42],dano:1,visao:70,ouve:26,para:.4,esperto:1}
]
export const dif=id=>DIFICULDADES.find(d=>d.id===id)??DIFICULDADES[0]

// Damage at a distance, by where it lands and what is worn over it.
export const PARTE={cabeca:3.6,corpo:1,perna:.72,costas:6}
export function fere(arma,d,parte,capa=0,forte=false){
  const a=ARMAS[arma];let q=(forte?a.forte.dano:a.dano)*(a.faca?1:Math.pow(a.cai??1,d/30))*(PARTE[parte]??1),gasta=0
  if(capa>0&&parte!=='perna'){const fica=q*(a.capa??.8);gasta=Math.min(capa,(q-fica)*.6);q=fica}
  return {dano:Math.max(1,Math.round(q)),gasta:Math.round(gasta)}
}
// Where the muzzle climbs to, shot after shot: up at first, then from side to side.
export function coice(arma,n,acaso){
  const [c,l]=ARMAS[arma].coice??[0,0],auto=ARMAS[arma].auto
  if(!auto)return [c*(.85+.3*acaso()),l*(acaso()*2-1)]
  const k=n<9?1-.055*n:.42;return [c*k*(.85+.3*acaso()),l*Math.sin(n*.62+1.1)*(n<4?.4:1.25)+l*.5*(acaso()*2-1)]
}
