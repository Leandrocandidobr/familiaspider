// How each of the family fights: a school of their own, with its colour, two
// runs of blows and what they end with. Keep on tapping and the first run
// sends whoever it is up in the air; the second one ends with the great blow
// of that school. Tap, tap, wait a moment and tap, and it comes at once
// (`pausa`).
export const MODOS={
  jose:{nome:'CAPOEIRA',cor:0xff4a3a,luz:0xffe08a,grito:['IÊÊÊ!','MEIA-LUA!','ZUM ZUM ZUM!'],
    ground:['jab','direto','giratoria','aubatido','rasteira','mortal','chute','giratoria','direto','aubatido','joelho','furacao'],air:['jab','direto','giratoria','slam'],pausa:'compasso'},
  leandro:{nome:'BOXE',cor:0x3f8cff,luz:0xbfe6ff,grito:['NOCAUTE!','TOMA!','NO QUEIXO!'],
    ground:['jab','direto','gancho','cotovelo','direto','upper','jab','metralha','gancho','joelho','direto','cruzadao'],air:['jab','direto','joelho','slam'],pausa:'cruzadao'},
  bruna:{nome:'CHUTE-BOXE',cor:0xff5fae,luz:0xffd6ee,grito:['UAU!','SAI DA FRENTE!','PARAFUSO!'],
    ground:['chute','giratoria','jab','direto','rajada','mortal','jab','chute','machado','giratoria','rajada','sacarolha'],air:['kick','giratoria','jab','slam'],pausa:'sacarolha'},
  miguel:{nome:'JUDÔ',cor:0x3fd873,luz:0xe2ffd0,grito:['IPPON!','HAJIME!','PRO CHÃO!'],
    ground:['direto','jab','joelho','chute','machado','upper','direto','cotovelo','chute','joelho','giratoria','ippon'],air:['direto','kick','jab','slam'],pausa:'ippon'},
  hicaro:{nome:'BREAK',cor:0xb06bff,luz:0x8ff5ff,grito:['SENTE O BREAK!','GIRA, GIRA!','QUE ISSO!'],
    ground:['chute','direto','helice','giratoria','rasteira','mortal','giratoria','aubatido','chute','direto','rasteira','helicona'],air:['kick','direto','giratoria','slam'],pausa:'helicona'},
  rafael:{nome:'PARKOUR',cor:0xff9a2e,luz:0xfff0b0,grito:['DE LADINHO!','VOOU!','OLHA O PULO!'],
    ground:['chute','giratoria','jab','direto','aubatido','mortal','direto','machado','chute','rajada','giratoria','doispes'],air:['giratoria','kick','direto','slam'],pausa:'furacao'},
  valdeir:{nome:'TOURO',cor:0xffcf3a,luz:0xfff6d0,grito:['OLHA O TOURO!','SEGURA, PEÃO!','OLÉ!'],
    ground:['direto','gancho','joelho','ombrada','direto','upper','gancho','cotovelo','joelho','gancho','direto','ombrada'],air:['direto','joelho','gancho','slam'],pausa:'ombrada'},
  // The two cadets of Porto Estrela (cosmos/cadetes.js).
  noah:{nome:'CARATÊ',cor:0x2fe0d0,luz:0xd8fffb,grito:['KIAI!','COMETA!','FAIXA PRETA!'],
    ground:['direto','jab','chute','cotovelo','direto','upper','jab','direto','machado','joelho','giratoria','cometa'],air:['direto','kick','jab','slam'],pausa:'cometa'},
  jeremy:{nome:'FOGUETE',cor:0xb8f03a,luz:0xfff2a8,grito:['3, 2, 1...','DECOLAR!','FOGUETE!'],
    ground:['jab','chute','jab','rasteira','direto','mortal','jab','aubatido','direto','joelho','giratoria','foguete'],air:['jab','giratoria','kick','slam'],pausa:'foguete'},
  juan:{nome:'PISÃO',cor:0x2b7bff,luz:0xa6ecff,grito:['TREMEU TUDO!','PESCOÇADA!','UBERABATITÃ!'],
    ground:['direto','chute','giratoria','cotovelo','rasteira','upper','jab','machado','chute','rajada','giratoria','cometa'],air:['direto','giratoria','kick','slam'],pausa:'cometa'},
  kira:{nome:'RAPTOR',cor:0xffce26,luz:0xfff8b8,grito:['BIP BIP... BUM!','GARRA TURBO!','SANTANARAPTOR!'],
    ground:['jab','chute','giratoria','rajada','aubatido','mortal','chute','metralha','machado','giratoria','rasteira','furacao'],air:['kick','giratoria','direto','slam'],pausa:'furacao'}
}
// What the great powers do; the rope is fought with as above.
export const PODERES={
  forte:{nome:'SHAPE',cor:0x6fe07a,luz:0xe6ffd8,grito:['MONSTRO!','ESMAGOU!'],ground:['swat','swat','clap','ombrada','cruzadao','quake'],air:['swat','slam'],wall:['swat','swat','dive'],pausa:'quake'},
  covid:{nome:'GOSMA',cor:0x9a5cff,luz:0xd8ff7a,grito:['GLUB!','BLÉRG!'],ground:['arranha','swat','bite','burst'],air:['arranha','bite','slam'],wall:['swat','bite','dive'],pausa:'burst'},
  voador:{nome:'CAPITÃO SOL',cor:0xffb52e,luz:0xffffff,grito:['PELA JUSTIÇA!','SOLAR!'],ground:['jab','direto','murro','giratoria','direto','upper','jab','rajada','murro','cotovelo','direto','cruzadao'],air:['murro','jab','direto','murro','slam'],wall:['jab','kick','dive'],pausa:'cruzadao'},
  veloz:{nome:'APRESSADINHO',cor:0xffe23a,luz:0xffffff,grito:['ZUUUM!','NEM VIU!'],ground:['flurry','giratoria','flurry','rasteira','rajada','furacao','flurry','helice','flurry','cyclone'],air:['flurry','kick','slam'],wall:['flurry','kick','dive'],pausa:'furacao'}
}
// How long each takes, how hard it hits, and where it sends them. `times`: so
// many blows in one, the last of them the hard one; `wide`: to all about.
export const GOLPES_NOVOS={
  compasso:{span:.62,hurt:2.1,push:9,lift:3.6,wide:3,derruba:true}, aubatido:{span:.58,hurt:1.9,push:6.5,lift:4.4},
  helice:{span:.86,hurt:.7,push:7,lift:3.4,wide:2.8,times:3,voltas:2,fim:1.3}, helicona:{span:1.25,hurt:.7,push:12,lift:6,wide:3.1,times:5,voltas:3,fim:2.2,derruba:true},
  cruzadao:{span:.62,hurt:3.3,push:18,lift:5.6,derruba:true}, ombrada:{span:.50,hurt:2.5,push:18,lift:4.6,wide:2.1,derruba:true},
  ippon:{span:.80,hurt:3.2,push:7,lift:-6,derruba:true}, furacao:{span:1.05,hurt:.7,push:12,lift:6.5,wide:2.7,times:5,voltas:3,fim:2,derruba:true},
  machado:{span:.54,hurt:2.2,push:2.2,lift:-9,derruba:true}, cotovelo:{span:.42,hurt:1.6,push:5}, sacarolha:{span:.68,hurt:2.7,push:14,lift:5.6,wide:2.8,derruba:true},
  // A fist with the whole of them flying behind it; and straight up, turning, with whoever it is on top.
  cometa:{span:.64,hurt:3.0,push:19,lift:5,wide:2.2,derruba:true}, foguete:{span:.82,hurt:2.8,push:5,lift:12,wide:2.4,derruba:true},
  rajada:{span:.66,hurt:.5,push:6,times:5,fim:1.2}, metralha:{span:.58,hurt:.5,push:4,times:5,fim:1.1}
}
// The ends of a run: they are shown off a little.
export const ARREMATE=new Set(['cometa','foguete','compasso','furacao','helicona','cruzadao','ippon','sacarolha','ombrada','doispes','quake','burst'])
// Which limbs each blow cuts the air with: hands e (left), d (right), feet p (right), q (left).
export const MEMBROS={jab:'e',direto:'d',gancho:'d',cotovelo:'d',cruzadao:'d',murro:'d',swat:'d',arranha:'d',upper:'e',metralha:'ed',flurry:'ed',clap:'ed',quake:'ed',bite:'ed',ombrada:'d',ippon:'ed',cometa:'d',foguete:'ed',
  joelho:'p',chute:'p',kick:'p',giratoria:'p',spin:'p',rasteira:'p',mortal:'pq',compasso:'p',aubatido:'p',helice:'pq',helicona:'pq',furacao:'pq',machado:'p',sacarolha:'pq',rajada:'p',dive:'p',doispes:'pq',zip:'pq',pisada:'p',slam:'pq'}
export const modoDe=(quem,poder)=>PODERES[poder]??MODOS[quem]??MODOS.jose
