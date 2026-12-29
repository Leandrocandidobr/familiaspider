// Those who speak over the radio: the row of each on the sheet of faces
// (scripts/herois/rostos.mjs), which alliance they speak for, and how their
// voice goes: `tom` high or low, `passo` quick or slow.
export const FALANTES=['therezinha','higinex','bruna','rafael','apagao','vespa','magnetao','nevasca']
export const DADOS={
  therezinha:{nome:'TherezinhaX',alianca:'nacao',cargo:'Líder',tom:.78,passo:1.02,bipe:205},
  bruna:{nome:'Bruna',alianca:'nacao',cargo:'Líder',tom:1.12,passo:1.08,bipe:300},
  higinex:{nome:'Higinex',alianca:'vida',cargo:'Líder',tom:1.22,passo:1.06,bipe:330},
  rafael:{nome:'Rafael',alianca:'vida',cargo:'Líder',tom:.70,passo:1.06,bipe:165,homem:true},
  apagao:{nome:'Apagão',alianca:null,cargo:'Sinal invadido!',tom:.35,passo:.92,bipe:92,homem:true},
  vespa:{nome:'Rainha Vespa',alianca:null,cargo:'Sinal invadido!',tom:1.7,passo:1.2,bipe:470},
  magnetao:{nome:'Magnetão',alianca:null,cargo:'Sinal invadido!',tom:.45,passo:.95,bipe:110,homem:true},
  nevasca:{nome:'Dona Nevasca',alianca:null,cargo:'Sinal invadido!',tom:1.45,passo:1.0,bipe:420}
}
export const folhaUrl=new URL('../../../art/aliancas/rostos.webp',import.meta.url).href
// Where on the sheet a face is, for a style: the mouth, and whose it is.
export const LINHAS=FALANTES.length
export const cara=(q,col)=>`${col*25}% ${(FALANTES.indexOf(q)*100/(LINHAS-1)).toFixed(3)}%`
