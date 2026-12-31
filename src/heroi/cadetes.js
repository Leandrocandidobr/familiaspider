// What the suits of Noah and Jeremy turn into for each prize: the same colours the rest of the family's take, laid
// over their own drawing (`a` the suit, `b` its light parts, `c` what shines, `d` what is dark). It adds to what there
// is for the others and changes nothing of it.
import {CORES} from './trajes.js'

export const TONS={
  noah:{
    noite:{a:0x132236,b:0x274a63,c:0x4fe6ff,d:0x080f1a},natal:{a:0xb3141c,b:0xf6f2ea,c:0xf4c33c,d:0x0e4527},ouro:{a:0xe2a21c,b:0xfff4d6,c:0xffffff,d:0x5b3a14},
    mar:{a:0x0f7f9c,b:0xeafcff,c:0xff7a4a,d:0x0c2433},resgate:{a:0xe0862a,b:0xf4f1e8,c:0xe9f23c,d:0x23252e},nacao:{a:0xb5182a,b:0xfff3dc,c:0xf2c53d,d:0x231d33},vida:{a:0x0f8a5f,b:0xfbfcf6,c:0xf2c53d,d:0x0c4a39}
  },
  jeremy:{
    noite:{a:0x16281f,b:0x2f5a48,c:0xb8ff5a,d:0x08130f},natal:{a:0x146a3a,b:0xf6f2ea,c:0xf4c33c,d:0x8e0f16},ouro:{a:0xf0bc3a,b:0xfff8e0,c:0x20242e,d:0x6b3f10},
    mar:{a:0x16a58c,b:0xf2fff8,c:0xffd23c,d:0x123a63},resgate:{a:0xf4d53a,b:0xf4f1e8,c:0xd8231f,d:0x23252e},nacao:{a:0x231d33,b:0xfff6e6,c:0xf2c53d,d:0xb5182a},vida:{a:0x12a06c,b:0xffffff,c:0x8fe06a,d:0x0c3b30}
  }
}
for(const [nome,f] of Object.entries(CORES))CORES[nome]=quem=>TONS[quem]?.[nome]??f(quem)
