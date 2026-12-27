// What they can put on: whose body, in which four colours.
// a, b, c, d: the suit's ground, its second colour, the trims, the marks.
const NOITE={jose:{a:0x1a2140,b:0x0f1430,c:0x57c8ff,d:0xe8f6ff},leandro:{a:0x0e1016,b:0x1f6fb8,c:0x232836,d:0xd9ecff},bruna:{a:0x231a3c,b:0x7d5cff,c:0x120d24,d:0xb9a4ff},miguel:{a:0x0f1a2a,b:0x0b1220,c:0x57f0d0,d:0xdffcf4},hicaro:{a:0x15171f,b:0x0c0e14,c:0xff9d3c,d:0xfff0dc}}
const NATAL={jose:{a:0xc4161e,b:0x8e0f16,c:0xf6f2ea,d:0xf4c33c},leandro:{a:0x146a3a,b:0xc4161e,c:0x0e4527,d:0xf6f2ea},bruna:{a:0xf6f2ea,b:0xc4161e,c:0xa3121a,d:0xf4c33c},miguel:{a:0x146a3a,b:0x0e4527,c:0xf6f2ea,d:0xc4161e},hicaro:{a:0xc4161e,b:0xf6f2ea,c:0x146a3a,d:0xf4c33c}}
const OURO={jose:{a:0xe2a21c,b:0x6b3f10,c:0xfff0b8,d:0xffffff},leandro:{a:0x1d1a18,b:0xe8ab24,c:0x3a3127,d:0xfff2c8},bruna:{a:0xfff4d6,b:0xe0a128,c:0x5b3a14,d:0xffd76a},miguel:{a:0xe2a21c,b:0x20242e,c:0xfff0b8,d:0xffffff},hicaro:{a:0xfff4d6,b:0xe0a128,c:0x2a2118,d:0xe0a128}}
const VELOZ={a:0xb8201f,b:0x2a2c36,c:0xf0d9a8,d:0xffe27a},SOL={a:0xf5efe2,b:0xf2a21e,c:0xd8571a,d:0xfff6da}
export const CORES={noite:q=>NOITE[q],natal:q=>NATAL[q],ouro:q=>OURO[q],veloz:()=>VELOZ,voador:()=>SOL}
// A suit of its own body, or the hero's, or what they wear at home.
export const corpoDe=(quem,forma,roupa)=>forma==='forte'||forma==='covid'?forma:forma==='voador'||forma==='veloz'?quem:roupa.corpo==='casual'?quem+'-casual':quem
