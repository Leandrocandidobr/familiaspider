// The missions of the two headquarters: which alliance gives each, in what
// order, where it lives, and what is said over the radio before and after. A
// villain who was beaten comes back one day, and then other words are said.
// (Those that are spoken by a recorded voice are listed in scripts/vozes/falas.mjs.)
export const DELAS={nacao:['apagao','magnetao'],vida:['sementes','nevasca']}
const VOLTE='Ele está vindo pra cá! Volte pro QG, rápido!'
export const ROTEIROS={
  apagao:{alianca:'nacao',nome:'Operação Apagão',curto:'Apagão',vilao:'Apagão',icon:'raio',traz:()=>import('./apagao.js').then(m=>m.apagao),vozes:['therezinha','bruna','apagao'],grito:'Quebre as 3 antenas!',
    guia:'O Apagão desligou a cidade! Quebre as 3 antenas nos telhados e defenda o QG.',sumiu:'O Apagão voltou! A cidade vai ficar no escuro!',
    abre:({de,novo,ruim})=>[...novo?['Aqui é a TherezinhaX, líder da Aliança Nação Profética!']:[],`${de}, a cidade precisa de você! Tenho uma missão...`,['apagao','HAHAHA! Que missão? Eu sou o Apagão! Vou apagar a cidade TODA!',ruim],['therezinha','Ele desligou tudo! Mas a nossa chama não apagou. A luz vence a escuridão!'],'São 3 antenas nos telhados. Quebre as 3 e a luz volta!'],
    volta:({ruim})=>['Eu sabia que ele ia voltar...',['apagao','HAHAHA! Achou que eu tinha ido embora? Eu sempre volto!',ruim],['therezinha','São 3 antenas nos telhados. Quebre as 3 e a luz volta!']],
    fecha:({vice})=>['Vocês conseguiram! A luz voltou pra cidade inteira!',[vice,'Foi lindo de ver!']]},
  magnetao:{alianca:'nacao',nome:'O Grande Ímã',curto:'O Grande Ímã',vilao:'Magnetão',icon:'ima',traz:()=>import('./magnetao.js').then(m=>m.magnetao),vozes:['therezinha','bruna','magnetao'],grito:'Quebre os 3 ímãs gigantes!',
    guia:'O Magnetão está puxando os carros da rua com ímãs gigantes! Quebre os 3 e derrube ele no QG.',sumiu:'O Magnetão voltou! Os carros estão voando!',
    abre:({novo,ruim})=>[...novo?['Aqui é a TherezinhaX, líder da Aliança Nação Profética!']:[],'Olha pra rua! Os carros estão VOANDO!',['magnetao','HAHAHA! Eu sou o Magnetão! Tudo que é de ferro agora é MEU!',ruim],['therezinha','Ele espalhou 3 ímãs gigantes pela cidade. Quebre os ímãs e solte os carros!']],
    volta:({ruim})=>['Escutou esse barulho de lata?',['magnetao','Voltei! E agora com um ímã MUITO maior!',ruim],['therezinha','Ele espalhou 3 ímãs gigantes pela cidade. Quebre os ímãs e solte os carros!']],
    fecha:({vice})=>['Vocês conseguiram! Cada carro voltou pro seu lugar!',[vice,'Foi lindo de ver!']]},
  sementes:{alianca:'vida',nome:'Sementes de luz',curto:'Sementes de luz',vilao:'Rainha Vespa',icon:'missao',traz:()=>import('./sementes.js').then(m=>m.sementes),vozes:['higinex','rafael','vespa'],grito:'Ache as 4 sementes!',
    guia:'A Rainha Vespa roubou as sementes do jardim! Ache as 4 e plante de novo.',sumiu:'A Rainha Vespa voltou! Ela roubou as sementes!',
    abre:({de,novo,ruim,vice})=>[...novo?['Oi! Aqui é a Higinex, da Aliança Vida Nova!']:[],vice==='rafael'?['rafael',`E aí, ${de}! A gente cuida das sementes de luz. Elas fazem a cidade florescer.`]:`${de}, a gente cuida das sementes de luz. Elas fazem a cidade florescer.`,['vespa','BZZZ! Cuidavam! Agora as 4 sementes são MINHAS!',ruim],['higinex','Ah, não! Ache as 4 sementes de luz e traga pro jardim!']],
    volta:({ruim})=>['Tem alguma coisa zumbindo no jardim...',['vespa','BZZZ! Voltei! E dessa vez eu levo TUDO!',ruim],['higinex','Ah, não! Ache as 4 sementes de luz e traga pro jardim!']],
    fecha:({vice})=>['Olha que lindo! Tudo pode florescer de novo!',[vice,'E foi você que plantou!']]},
  nevasca:{alianca:'vida',nome:'Cidade Congelada',curto:'Cidade Congelada',vilao:'Dona Nevasca',icon:'neve',traz:()=>import('./nevasca.js').then(m=>m.nevasca),vozes:['higinex','rafael','nevasca'],grito:'Quebre o gelo e solte as 4 pessoas!',
    guia:'A Dona Nevasca congelou a cidade! Quebre o gelo, solte as 4 pessoas e traga o sol de volta.',sumiu:'A Dona Nevasca voltou! Está nevando de novo!',
    abre:({novo,ruim})=>[...novo?['Oi! Aqui é a Higinex, da Aliança Vida Nova!']:[],'Que frio é esse? Congelou a cidade toda!',['nevasca','Hihihi! Eu sou a Dona Nevasca! Calor? Nunca mais!',ruim],['higinex','Tem 4 pessoas presas no gelo! Quebre o gelo e solte todo mundo!']],
    volta:({ruim})=>['Que frio é esse? Congelou a cidade toda!',['nevasca','Sentiram saudade do frio? Eu voltei!',ruim],['higinex','Tem 4 pessoas presas no gelo! Quebre o gelo e solte todo mundo!']],
    fecha:({vice})=>['O gelo derreteu! Olha o sol voltando!',[vice,vice==='rafael'?'Agora sim! Bora tomar um sorvete?':'Foi lindo de ver!']]}
}
export const AVISO={corre:VOLTE}
// How much more of a villain there is each time they are met again: a tenth
// more for every time they were beaten, up to half as much.
export const forca=vezes=>1+Math.min(.5,.1*Math.max(0,vezes))
// The one to do next in a headquarters: the first that was never done.
export const nova=(id,feitas)=>DELAS[id].find(m=>!feitas(m))??null
// Who comes back: any that was beaten, less often the one met last.
export function regressa(id,feitas,ultimo='',acaso=Math.random){
  const l=DELAS[id].filter(m=>feitas(m)>0);if(!l.length)return null
  const outros=l.filter(m=>m!==ultimo);return outros.length&&acaso()<.85?outros[Math.floor(acaso()*outros.length)]:l[Math.floor(acaso()*l.length)]
}
