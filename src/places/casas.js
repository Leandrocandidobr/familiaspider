// Places in Goiânia that can be gone into: the family's flat, with a floor of
// its own in the Edifício Big José, four houses and a bakery. They are built
// where they stand, hollow, so that the way in is the door, the balcony or
// any open window. Everything is laid out in the building's own metres:
// x along the front, z out to the street, y up from the pavement.
//
// ctx.casas = {assentos: places to sit or lie, portas: the marks on the
// floor at the doors, two of which are a lift, one to the other}
import {STREET} from './index.js'
import {LOJAS,lojas} from './lojas.js'
import {base} from './base.js'

// x, z, width along the street, depth, turn; what it is, and its colours.
export const LUGARES=[
  {id:'familia',x:39,z:4,w:27,d:24,yaw:-Math.PI/2},
  {id:'casa',x:-34.6,z:27.2,w:13,d:14,yaw:Math.PI/2,cor:0xf3d9a4,tinta:0xf6ead2,porta:0x3f5f7a,telha:0xb5532f},
  {id:'casa',x:104.3,z:84.4,w:13.4,d:14,yaw:.176,cor:0xbfd8d0,tinta:0xe6f0ea,porta:0x8a3b2a,telha:0xa8492a,vira:true},
  {id:'casa',x:-126,z:106,w:13.4,d:14,yaw:.281,cor:0xf0c0a0,tinta:0xfaeade,porta:0x4d6b4a,telha:0xc0603a},
  {id:'casa',x:-33,z:-66,w:13,d:13.4,yaw:Math.PI/2,cor:0xd9c3e0,tinta:0xf0e8f3,porta:0x6b4226,telha:0x9c4a33,vira:true},
  {id:'padaria',x:-34,z:-8.4,w:12.4,d:12.6,yaw:Math.PI/2},
  ...LOJAS
]
const FLOOR=15.25,HIGH=3.75

// `lugares` and `outras`: another city's own rooms (ny.js).
export function casas(ctx,{cell,sign,facade,lugares=LUGARES,outras}){
  const out=ctx.casas={assentos:[],portas:[],comodos:[]}
  const tinta=(c,glow=.10)=>({color:c,kind:'paint',glow}),madeira=(c=0x9a6a3e,glow=.05)=>({color:c,kind:'wood',glow}),pano=(c,glow=.06)=>({color:c,kind:'cloth',glow}),metal=c=>({color:c,kind:'iron',glow:.03}),vidro={color:0x9cc4d4,kind:'glass',glow:.08},folha={color:0x4f8a3a,kind:'leaf',glow:.05}
  const kit={obra,mobilia,tinta,madeira,pano,metal,vidro,folha,out,cell,sign,ctx},feitas={familia,casa,padaria,...lojas(kit),...outras?.(kit)}
  for(const lugar of lugares)feitas[lugar.id](lugar)
  return out

  // ---- What everything is made with -----------------------------------------
  function obra(lugar,base=.1){
    const {x,z,yaw}=lugar,b=cell(x,z).trim,fino=cell(x,z).fino,co=Math.cos(yaw),si=Math.sin(yaw),Y=(lugar.y??STREET)+base
    const at=(X,Z)=>[x+X*co+Z*si,z-X*si+Z*co]
    const o={b,fino,Y,at,
      begin(){b.push(x,Y,z,yaw);fino.push(x,Y,z,yaw)},end(){b.pop();fino.pop()},
      solid(X,y,Z,w,h,d,opt={}){const p=at(X,Z);ctx.solid(p[0],Y+y,p[1],w,h,d,{yaw:yaw+(opt.turn??0),tag:'movel',grip:false,...opt})},
      // Something with a body, seen and felt.
      bloco(X,y,Z,w,h,d,style,opt={}){b.box(X,y,Z,w,h,d,style,opt.turn??0);if(opt.solid!==false)o.solid(X,y,Z,w,h,d,{camera:false,...opt})},
      luz(X,y,Z,r=8,k=1,c=0xffd9a0){const p=at(X,Z);ctx.light?.(p[0],Y+y,p[1],r,c,k)},
      assento(X,y,Z,turn,tipo='sentar',nome='Sentar'){const p=at(X,Z);out.assentos.push({x:p[0],y:Y+y,z:p[1],yaw:yaw+turn,tipo,nome})},
      porta(X,y,Z,extra={}){const p=at(X,Z);const q={x:p[0],y:Y+y,z:p[1],yaw:yaw+(extra.turn??0),...extra};out.portas.push(q);return q},
      // A straight wall from one point to another, with its openings:
      // [middle, width, foot, head] measured along it. `cores`: the paint on
      // its left side going along, and on its right.
      parede(x0,z0,x1,z1,y0,h,cores,vaos=[],{t=.16,tag='parede',friso=0xf4f0e6,rodape=true}={}){
        const deep=z0!==z1,l=Math.abs(deep?z1-z0:x1-x0),from=deep?Math.min(z0,z1):Math.min(x0,x1),line=deep?x0:z0,[ca,cb]=cores
        const piece=(u0,u1,v0,v1)=>{
          if(u1-u0<.02||v1-v0<.02)return
          const m=from+(u0+u1)/2,len=u1-u0,y=y0+(v0+v1)/2,H=v1-v0
          for(const [s,c] of [[-1,ca],[1,cb]])deep?b.box(line+s*t/4,y,m,t/2,H,len,c):b.box(m,y,line+s*t/4,len,H,t/2,c)
          deep?o.solid(line,y,m,t,H,len,{tag,grip:tag==='bridgewall'}):o.solid(m,y,line,len,H,t,{tag,grip:tag==='bridgewall'})
        }
        let u=0
        for(const [m,w,v0,v1] of [...vaos].sort((a,b)=>a[0]-b[0])){
          piece(u,m-w/2,0,h);piece(m-w/2,m+w/2,0,v0);piece(m-w/2,m+w/2,v1,h);u=m+w/2
          // Its frame.
          const f={color:friso,kind:'paint'},e=t+.08,k=from+m
          const bar=(p,y,W,H)=>deep?b.box(line,y0+y,p,e,H,W,f):b.box(p,y0+y,line,W,H,e,f)
          bar(k-w/2,(v0+v1)/2,.09,v1-v0);bar(k+w/2,(v0+v1)/2,.09,v1-v0);bar(k,v1,w+.09,.09);if(v0>.05)bar(k,v0,w+.2,.09)
        }
        piece(u,l,0,h)
      }}
    return o
  }

  // ---- Furniture. Each at its place on the floor (y), turned by `a`: at 0 it
  // faces +z. ------------------------------------------------------------------
  function mobilia(o,y){
    const b=o.fino,put=(X,Z,a,f)=>{b.push(X,y,Z,a);f(b);b.pop()},seat=(X,Z,a,h,dx=0,dz=0,tipo,nome)=>o.assento(X+dx*Math.cos(a)+dz*Math.sin(a),y+h,Z-dx*Math.sin(a)+dz*Math.cos(a),a,tipo,nome),turn=a=>Math.abs(Math.sin(a))>.5
    const corpo=(X,Z,a,w,h,d,opt)=>turn(a)?o.solid(X,y+h/2,Z,d,h,w,{camera:false,...opt}):o.solid(X,y+h/2,Z,w,h,d,{camera:false,...opt})
    return {
      sofa(X,Z,a,w=2.5,c=0x4a6fa5,almofadas=[0xd8322a,0xf2c21f]){
        const f=pano(c),e=pano(c,.03)
        put(X,Z,a,b=>{b.box(0,.22,0,w,.28,.95,e);const n=Math.round(w/.85);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*(w-.3)/n;b.box(u,.42,.05,(w-.36)/n,.18,.78,f);b.box(u,.72,-.34,(w-.36)/n,.52,.22,f)}
          for(const s of [-1,1])b.box(s*(w/2-.1),.40,0,.22,.50,.95,e)
          almofadas.forEach((k,i)=>b.push((i?1:-1)*(w/2-.42),.68,-.12,(i?-1:1)*.3).box(0,0,0,.40,.38,.13,pano(k)).pop());for(const p of [-1,1])for(const q of [-1,1])b.box(p*(w/2-.12),.05,q*.38,.07,.10,.07,madeira(0x4a2f1c))})
        corpo(X,Z,a,w,.50,.95);const n=Math.round(w/.85);for(let i=0;i<n;i++)seat(X,Z,a,.51,(i-(n-1)/2)*(w-.3)/n,.31)
      },
      cadeira(X,Z,a,c=0x9a6a3e,h=.46){
        put(X,Z,a,b=>{const m=madeira(c);b.box(0,h,0,.46,.06,.46,m).box(0,h+.42,-.21,.46,.20,.05,m).box(0,h+.70,-.21,.46,.10,.05,m);for(const p of [-1,1]){b.box(p*.20,h/2,.19,.05,h,.05,m);b.box(p*.20,(h+.76)/2,-.21,.05,h+.76,.05,m)}b.box(0,h+.045,0,.42,.04,.42,pano(0xe8dcc4))})
        seat(X,Z,a,h+.05,0,.09)
      },
      banqueta(X,Z,a){put(X,Z,a,b=>{b.rod([0,.70,0],[0,.78,0],.19,pano(0xd8322a),14).rod([0,0,0],[0,.70,0],.035,metal(0x9aa0a6),8).rod([0,0,0],[0,.03,0],.2,metal(0x9aa0a6),14)});seat(X,Z,a,.78,0,0,'banco')},
      mesa(X,Z,w=1.8,d=.95,c=0x8a5a33,h=.76){put(X,Z,0,b=>{b.box(0,h-.03,0,w,.06,d,madeira(c));for(const p of [-1,1])for(const q of [-1,1])b.box(p*(w/2-.09),(h-.06)/2,q*(d/2-.09),.07,h-.06,.07,madeira(c))});o.solid(X,y+h/2,Z,w,h,d,{camera:false})},
      centro(X,Z,w=1.1,d=.6){put(X,Z,0,b=>{b.box(0,.36,0,w,.05,d,madeira(0x7a4e2c)).box(0,.12,0,w-.14,.03,d-.12,madeira(0x7a4e2c));for(const p of [-1,1])for(const q of [-1,1])b.box(p*(w/2-.06),.17,q*(d/2-.06),.05,.34,.05,madeira(0x4a2f1c));b.box(-.2,.40,.05,.30,.04,.22,tinta(0xd8322a)).box(-.19,.435,.05,.26,.03,.20,tinta(0x1f6fc4)).rod([.25,.385,0],[.25,.46,0],.11,tinta(0xf4efe4),12,.14)});o.solid(X,y+.2,Z,w,.4,d,{camera:false})},
      tapete(X,Z,w,d,c=0xb8503c,e=0xf0e2c4){b.box(X,y+.012,Z,w,.02,d,pano(e)).box(X,y+.018,Z,w-.24,.02,d-.24,pano(c)).box(X,y+.024,Z,w-.7,.02,d-.7,pano(e)).box(X,y+.030,Z,w-.95,.02,d-.95,pano(c))},
      tv(X,Z,a,w=1.7){put(X,Z,a,b=>{b.box(0,.26,0,w+.5,.5,.42,madeira(0xe8e2d6));for(const p of [-1,0,1])b.box(p*(w+.4)/3,.26,.215,(w+.3)/3,.42,.02,madeira(0xcbb491));const h=w*.56;b.box(0,.62+h/2+.12,-.12,w,h,.06,metal(0x15161a)).box(0,.62+h/2+.12,-.085,w-.08,h-.08,.02,{color:0x2f7fd0,kind:'plain',glow:.85})
          // What is on: a hero over a city.
          b.box(-w*.25,.62+h*.32+.08,-.07,w*.18,h*.40,.01,{color:0x173a70,kind:'plain',glow:.8}).box(w*.02,.62+h*.26+.08,-.07,w*.20,h*.28,.01,{color:0x1f4c8c,kind:'plain',glow:.8}).box(w*.28,.62+h*.36+.08,-.07,w*.16,h*.48,.01,{color:0x143463,kind:'plain',glow:.8}).box(w*.05,.62+h*.72+.08,-.065,w*.07,h*.16,.01,{color:0xe8322a,kind:'plain',glow:.9}).box(w*.05,.62+h*.86+.08,-.065,w*.045,h*.08,.01,{color:0x6b3b22,kind:'plain',glow:.9}).box(w*.33,.62+h*.84+.08,-.068,w*.08,h*.12,.01,{color:0xffe07a,kind:'plain',glow:1})
          b.rod([w*.5,.51,.02],[w*.5,.68,.02],.06,tinta(0xf2c21f),10,.08)});corpo(X,Z,a,w+.5,.5,.42)},
      planta(X,Z,s=1,vaso=0xc0603a){put(X,Z,0,b=>{b.rod([0,0,0],[0,.36*s,0],.15*s,tinta(vaso),12,.21*s);for(let k=0;k<11;k++){const a=k*2.4,q=.30*s+.05*s*(k%3),h=(.75+.09*(k%5))*s,c=Math.cos(a),t=Math.sin(a);b.quad([-.05*t*s,.34*s,.05*c*s],[.05*t*s,.34*s,-.05*c*s],[c*q+.13*t*s,h,t*q-.13*c*s],[c*q-.13*t*s,h,t*q+.13*c*s],folha);b.quad([c*q-.13*t*s,h,t*q+.13*c*s],[c*q+.13*t*s,h,t*q-.13*c*s],[c*q*2.0,h*.86,t*q*2.0],[c*q*2.0,h*.86,t*q*2.0],{color:0x6aa84a,kind:'leaf',glow:.05});b.quad([c*q+.13*t*s,h,t*q-.13*c*s],[c*q-.13*t*s,h,t*q+.13*c*s],[c*q*2.0,h*.86,t*q*2.0],[c*q*2.0,h*.86,t*q*2.0],folha)}});o.solid(X,y+.25*s,Z,.36*s,.5*s,.36*s,{r:.18*s,camera:false})},
      cama(X,Z,a,w=1.0,c=0x1f4fa0,c2=0xd8322a,{cab=0x8a5a33,estrela=false}={}){
        put(X,Z,a,b=>{b.box(0,.18,0,w+.08,.24,2.05,madeira(cab)).box(0,.40,0,w,.22,1.98,pano(0xf6f2ea)).box(0,.47,.28,w+.05,.14,1.45,pano(c)).box(0,.545,-.36,w+.05,.05,.26,pano(c2)).box(0,.62,-1.03,w+.12,1.05,.09,madeira(cab))
          const n=w>1.3?2:1;for(let i=0;i<n;i++)b.box((i-(n-1)/2)*w/2,.57,-.72,w/n-.16,.15,.40,pano(0xffffff,.1))
          if(estrela)astro(b,0,.552,.38,.36,0xffd23a)})
        corpo(X,Z,a,w+.08,.54,2.05);seat(X,Z,a,.56,w/2-.12,.25);out.assentos.at(-1).yaw+=Math.PI/2;seat(X,Z,a,.56,w>1.3?-w/4:0,0,'deitar','Deitar')
      },
      beliche(X,Z,a){put(X,Z,a,b=>{const m=madeira(0xd9b27a);for(const p of [-1,1])for(const q of [-1,1])b.box(p*.52,1.05,q*1.0,.08,2.1,.08,m);for(const [h,c] of [[.36,0x2f8f55],[1.42,0xf0a24a]]){b.box(0,h-.1,0,1.0,.14,2.0,m).box(0,h+.06,0,.94,.18,1.94,pano(0xf6f2ea)).box(0,h+.12,.25,.98,.12,1.4,pano(c)).box(0,h+.20,-.76,.6,.12,.36,pano(0xffffff,.1))}
          b.box(.50,1.75,-.3,.04,.10,1.4,m).box(.50,1.6,-.3,.04,.06,1.4,m);for(let k=0;k<5;k++)b.box(.54,.35+k*.3,.82,.05,.05,.32,m)});corpo(X,Z,a,1.08,.46,2.05);corpo(X,Z,a,.1,.1,.1);seat(X,Z,a,.52,.34,.3);out.assentos.at(-1).yaw+=Math.PI/2;seat(X,Z,a,.50,0,0,'deitar','Deitar')},
      armario(X,Z,a,w=2,c=0xe8dcc8,h=2.35){put(X,Z,a,b=>{b.box(0,h/2,0,w,h,.58,madeira(c));const n=Math.max(2,Math.round(w/.6));for(let i=0;i<n;i++){const u=(i-(n-1)/2)*w/n;b.box(u,h/2+.03,.295,w/n-.03,h-.14,.02,madeira(i%2?c:0xf4ecdc)).box(u+(i%2?-1:1)*(w/n/2-.07),h/2,.32,.025,.22,.03,metal(0x8a8f96))}});corpo(X,Z,a,w,h,.58)},
      criado(X,Z,a,c=0x8a5a33,aceso=0xffe2a8){put(X,Z,a,b=>{b.box(0,.26,0,.46,.5,.38,madeira(c)).box(0,.36,.195,.38,.16,.02,madeira(0xb98a55)).rod([0,.51,0],[0,.66,0],.035,metal(0xb9a26a),8).rod([0,.66,0],[0,.86,0],.15,{color:aceso,kind:'cloth',glow:.7},14,.10)});corpo(X,Z,a,.46,.5,.38)},
      mesinha(X,Z,a,w=1.2,c=0xd9b27a){put(X,Z,a,b=>{b.box(0,.73,0,w,.05,.58,madeira(c));for(const p of [-1,1])b.box(p*(w/2-.04),.36,0,.05,.72,.55,madeira(c));b.box(0,.98,-.2,.56,.36,.03,metal(0x17181c)).box(0,.98,-.182,.52,.32,.01,{color:0x58b0e8,kind:'plain',glow:.7}).box(0,.79,-.2,.1,.08,.1,metal(0x17181c)).box(-.02,.765,.08,.42,.02,.15,metal(0x2a2c32)).box(w/2-.2,.80,-.1,.10,.10,.10,tinta(0xd8322a))});corpo(X,Z,a,w,.75,.58)},
      estante(X,Z,a,w=1.2,h=1.9,brinquedos=false){put(X,Z,a,b=>{const m=madeira(0xf0e6d4),cs=[0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55,0xe2571c,0x7a3f9a,0xf4f1e8];b.box(0,h/2,-.13,w,h,.03,m);for(const s of [-1,1])b.box(s*w/2,h/2,0,.04,h,.30,m);const n=Math.round(h/.42);for(let j=0;j<=n;j++){const y0=.03+j*(h-.06)/n;b.box(0,y0,0,w,.035,.30,m);if(j<n){let u=-w/2+.06,k=j*3;while(u<w/2-.14){const c={color:cs[k%7],kind:'paint',glow:.08};if(brinquedos&&k%3===0){b.sphere(u+.09,y0+.11,.02,.09,.09,.09,c,8,6);u+=.24}else if(brinquedos&&k%3===1){b.box(u+.08,y0+.09,.02,.15,.12,.13,c).box(u+.08,y0+.17,.02,.09,.06,.10,{color:cs[(k+2)%7],kind:'paint',glow:.08});u+=.22}else{const q=.20+.05*(k%4),g=.035+.012*(k%3);b.box(u+g/2,y0+.02+q/2,.0,g,q,.18,c);u+=g+.008}k++;if(k%11===10)u+=.12}}}});corpo(X,Z,a,w,h,.32)},
      vaso(X,Z,a){put(X,Z,a,b=>{const c={color:0xfbfaf6,kind:'paint',glow:.12};b.rod([0,0,.08],[0,.36,.08],.13,c,14,.19).rod([0,.36,.10],[0,.42,.10],.215,c,18).rod([0,.42,.10],[0,.445,.10],.21,{color:0xe9e6de,kind:'paint',glow:.12},18).box(0,.60,-.20,.42,.42,.18,c).box(0,.82,-.20,.44,.03,.20,c).box(0,.845,-.20,.07,.02,.05,metal(0xb8bcc2))});corpo(X,Z,a,.42,.44,.6);seat(X,Z,a,.45,0,.12)},
      pia(X,Z,a,w=1.0){put(X,Z,a,b=>{b.box(0,.40,0,w,.8,.46,madeira(0xf0ebe0)).box(0,.82,0,w+.06,.05,.50,{color:0x3a3d42,kind:'stone',glow:.05}).rod([0,.845,0],[0,.91,0],.17,{color:0xffffff,kind:'paint',glow:.12},16,.21).rod([0,.84,-.18],[0,1.05,-.18],.018,metal(0xc8ccd2),8).box(0,1.05,-.12,.025,.025,.13,metal(0xc8ccd2)).box(0,1.55,-.225,w-.1,.95,.03,metal(0xd9dde2)).box(0,1.55,-.205,w-.18,.87,.01,{color:0xbfe0ea,kind:'glass',glow:.25}).box(0,2.12,-.18,w*.5,.06,.08,{color:0xfff2d0,kind:'plain',glow:1})});corpo(X,Z,a,w,.86,.5)},
      box(X,Z,w=1.2,d=1.2){b.box(X,y+.03,Z,w,.06,d,{color:0xf4f4f0,kind:'stone',glow:.1}).box(X,y+1.05,Z+d/2,w,2.0,.03,vidro);b.rod([X-w/2+.1,y+2.2,Z-d/2+.3],[X-w/2+.1,y+2.14,Z-d/2+.3],.12,metal(0xc8ccd2),12).box(X-w/2+.05,y+2.22,Z-d/2+.15,.03,.03,.3,metal(0xc8ccd2)).box(X-w/2+.04,y+1.1,Z-d/2+.3,.04,.12,.12,metal(0xc8ccd2));o.solid(X,y+1.05,Z+d/2,w,2.1,.04,{camera:false})},
      banheira(X,Z,a){put(X,Z,a,b=>{const c={color:0xfbfaf6,kind:'paint',glow:.12};for(const s of [-1,1]){b.box(s*.86,.29,0,.10,.58,.80,c);b.box(0,.29,s*.36,1.8,.58,.10,c)}b.box(0,.12,0,1.7,.1,.7,c).box(0,.44,0,1.64,.02,.64,{color:0x8fd0e8,kind:'plain',glow:.2}).sphere(.3,.47,.1,.16,.06,.14,tinta(0xffffff,.2),8,5).sphere(.05,.47,-.1,.13,.06,.12,tinta(0xffffff,.2),8,5).sphere(-.5,.50,.05,.06,.05,.08,tinta(0xffd21f,.2),8,6)});corpo(X,Z,a,1.8,.58,.8)},
      quadro(X,h,Z,a,w,H,desenho){put(X,Z,a,b=>{b.box(0,h,0,w+.1,H+.1,.04,madeira(0x5a3a22)).box(0,h,.022,w,H,.012,tinta(0xf6f1e4,.15));desenho?.(b,h,w,H)})},
      astro:(X,h,Z,a,r,c)=>put(X,Z,a,b=>{b.push().pop();const p=[];for(let i=0;i<10;i++){const t=i*Math.PI/5,q=i%2?r*.42:r;p.push([q*Math.sin(t),h+q*Math.cos(t),.03])}for(let i=0;i<10;i++)b.tri([0,h,.045],p[(i+1)%10],p[i],tinta(c,.25))}),
      lustre(X,Z,teto,c=0xffe9bf,k=.9){b.rod([X,y+teto,Z],[X,y+teto-.55,Z],.012,metal(0x2a2c30),5).rod([X,y+teto-.55,Z],[X,y+teto-.80,Z],.10,{color:c,kind:'plain',glow:1},16,.24);o.luz(X,y+teto-.95,Z,8.5,k)},
      plafon(X,Z,teto,k=.7){b.rod([X,y+teto-.07,Z],[X,y+teto,Z],.22,{color:0xfff3d8,kind:'plain',glow:1},18);o.luz(X,y+teto-.4,Z,6.5,k)}
    }
  }
  function astro(b,X,y,Z,r,c){for(let i=0;i<10;i++){const p=j=>{const t=j*Math.PI/5,q=j%2?r*.42:r;return [X+q*Math.sin(t),y,Z-q*Math.cos(t)]};b.tri([X,y+.01,Z],p((i+1)%10),p(i),tinta(c,.2))}}
  function bancada(o,y,X,Z,w,turned=false){
    const {b}=o,W=turned?.6:w,D=turned?w:.6
    b.box(X,y+.43,Z,W,.86,D,madeira(0xf2ece0));const n=Math.round(w/.6)
    b.box(X,y+.885,Z,W+.04,.05,D+.04,{color:0x3c4046,kind:'stone',glow:.05});o.solid(X,y+.45,Z,W,.92,D,{camera:false})
    return n
  }

  // ---- The Edifício Big José --------------------------------------------------
  function familia(lugar){
    const o=obra(lugar),{b}=o,F=FLOOR,H=HIGH,top=F+H+.35,roof=top+24.4,m=mobilia(o,F),CREME=0xf1ece0,AZUL=0x2a5fa8
    // Its walls below and above the flat, with everyone else's windows.
    facade(lugar,26,19,0,F-.25,CREME,.37);facade(lugar,26,19,top,roof,CREME,.37)
    o.solid(0,(F-.25)/2,0,26,F-.25,19,{tag:'building',grip:true});o.solid(0,(top+roof)/2,0,26,roof-top,19,{tag:'building',grip:true})
    o.begin()
    b.box(0,F-.13,0,26.1,.26,19.1,tinta(0xe6dfd0)).box(0,F+H+.18,0,26.1,.36,19.1,tinta(0xe6dfd0))
    b.box(0,roof+.5,9.4,26,1,.2,tinta(CREME)).box(0,roof+.5,-9.4,26,1,.2,tinta(CREME)).box(12.9,roof+.5,0,.2,1,18.8,tinta(CREME)).box(-12.9,roof+.5,0,.2,1,18.8,tinta(CREME)).box(0,roof+.02,0,26,.06,19,{color:0x8d8f92,kind:'tar'}).box(8.8,roof+1.8,-4,6,3.6,6,tinta(CREME)).rod([9.4,roof,4.6],[9.4,roof+2.2,4.6],1.5,{color:0x3f7fb8,kind:'paint'},16,1.3)
    o.solid(8.8,roof+1.8,-4,6,3.6,6,{tag:'building',grip:true})
    for(const X of [-13.02,13.02])b.box(X,roof/2,7.6,.1,roof,3.4,tinta(AZUL,.02));b.box(4.2,(F-.3)/2+2,9.53,.5,F-4.3,.12,tinta(AZUL,.02)).box(4.2,(top+roof)/2,9.53,.5,roof-top,.12,tinta(AZUL,.02))
    // The neighbours' balconies, over and under.
    for(let y=F-6.1;y>3;y-=3.05)varanda(y,.62);for(let y=top+.1;y<roof-2.6;y+=3.05)varanda(y,.62)
    function varanda(y,h){b.box(-5.5,y,10.6,13,.16,2.3,tinta(0xf2efe8,.02)).box(-5.5,y+h,11.7,13,1.05,.06,vidro);for(const s of [-1,1])b.box(-5.5+s*6.47,y+h,10.65,.06,1.05,2.1,vidro);o.solid(-5.5,y,10.6,13,.2,2.3,{tag:'platform',grip:false});o.solid(-5.5,y+h,11.7,13,1.1,.08,{camera:false})}
    // The street door: a marquee, glass, the name, and the mark on the floor.
    b.box(7.5,3.5,10.9,7,.24,2.8,tinta(0xf4f0e6)).box(7.5,3.5,12.32,7.04,.34,.06,tinta(AZUL)).box(7.5,1.55,9.56,3.4,3.0,.08,{color:0x9cc4d4,kind:'glass',glow:.30});for(const s of [-1,0,1])b.box(7.5+s*1.7,1.55,9.62,.08,3.1,.08,metal(0x2a2c30));b.box(7.5,3.08,9.62,3.5,.08,.08,metal(0x2a2c30));for(const s of [-1,1]){b.rod([7.5+s*3.2,0,12],[7.5+s*3.2,3.4,12],.11,tinta(0xf4f0e6),12);b.box(7.5+s*.14,1.35,9.68,.04,.5,.05,metal(0xd9dde2))}
    b.box(7.5,.03,11,6.4,.06,3,{color:0xb8ab98,kind:'stone'});o.solid(7.5,3.5,10.9,7,.24,2.8,{tag:'platform',grip:false})
    m.planta;const rua=mobilia(o,.06);rua.planta(5,10.3,1.3,0x2a5fa8);rua.planta(10,10.3,1.3,0x2a5fa8)
    o.end();sign(cell(lugar.x,lugar.z).signs,'edificio',...(([X,Z])=>[X,STREET+4.45,Z])(o.at(7.5,9.62)),lugar.yaw,6.4,.10);o.begin()
    o.luz(7.5,3.0,11,8,.8)

    // The flat. Floors first: boards, tiles in the wet rooms, the balcony's.
    const taco={color:0xc08a52,kind:'wood',glow:.10},frio={color:0xd8d2c4,kind:'stone',glow:.04},azulejo={color:0xbfe0e8,kind:'stone',glow:.12},forro=tinta(0xfaf7ee,.46)
    b.box(-6,F+.005,4.75,13.9,.02,9.4,taco).box(-2,F+.005,-4.75,5.9,.02,9.4,taco).box(7,F+.005,5.45,12,.02,8.0,taco).box(7,F+.006,.2,12,.02,2.4,taco).box(10.2,F+.005,-5.25,5.6,.02,8.4,taco).box(-9,F+.006,-4.75,8,.02,9.4,frio).box(4.2,F+.006,-5.25,6.4,.02,8.4,azulejo)
    for(let i=0;i<20;i++)b.box(-13+i*1.35,F+.017,4.75,.02,.005,9.4,{color:0x9a6a3a,kind:'wood'})
    b.box(0,F+H-.01,0,25.7,.02,18.7,forro)
    o.solid(0,F-.13,0,26,.26,19,{tag:'piso',grip:false});o.solid(0,F+H+.17,0,26,.34,19,{tag:'building',grip:true})
    for(let i=0;i<9;i++)b.box(-9,F+.019,-9+i*1.05,7.9,.004,.025,{color:0xa8a294,kind:'stone'}).box(-12.6+i*.98,F+.019,-4.75,.025,.004,9.3,{color:0xa8a294,kind:'stone'});for(let i=0;i<8;i++)b.box(4.2,F+.019,-9+i*1.05,6.3,.004,.025,{color:0x8fb8c4,kind:'stone'})
    // Outer walls. [middle, width, foot, head] from the left end.
    const fora=tinta(CREME,.02),sala=tinta(0xf6ecd8,.46),corr=tinta(0xf3efe4,.46),W={t:.24,tag:'bridgewall'}
    o.parede(-13,9.5,13,9.5,F,H,[sala,fora],[[6,7.2,0,2.75],[17,2.4,.55,2.75],[23,2.4,.55,2.75]],W)
    o.parede(-13,-9.5,13,-9.5,F,H,[fora,sala],[[4,2.6,1.15,2.55]],W)
    o.parede(-13,-9.5,-13,9.5,F,H,[fora,sala],[[13.2,2.4,.55,2.75]],W)
    o.parede(13,-9.5,13,9.5,F,H,[sala,fora],[[5,2.4,.55,2.75]],W)
    // Inside: the kitchen's half wall, the hall, the corridor and its doors.
    const D=(m,w=1.25)=>[m,w,0,2.45],jose=tinta(0xa9cdf0,.46),primo=tinta(0xbfe3c4,.46),casal=tinta(0xeed3d6,.46),banho=tinta(0xd4ecf0,.46),coz=tinta(0xf4dfae,.46)
    o.parede(-5,-9.5,-5,-3.2,F,H,[coz,sala])
    o.parede(1,-9.5,1,-1,F,H,[sala,banho]);o.parede(1,1.4,1,9.5,F,H,[sala,jose])
    o.parede(1,1.4,13,1.4,F,H,[corr,jose],[D(4.6),D(8.4)]);o.parede(1,-1,13,-1,F,H,[banho,corr],[D(1.6,1.1),D(8.6)])
    o.parede(7,1.4,7,9.5,F,H,[jose,primo]);o.parede(4.2,-9.5,4.2,-1,F,H,[banho,banho]);o.parede(7.4,-9.5,7.4,-1,F,H,[banho,casal],[D(3.4,1.1)])
    // Skirting, all round the drawing room.
    // --- The drawing room and the table
    m.tapete(-9.1,4.6,4.4,3.4);m.sofa(-7.0,4.6,-Math.PI/2,3.1,0x3f6aa3);m.sofa(-9.3,7.6,Math.PI,1.75,0xb9503c,[0xf2c21f]);m.centro(-9.4,4.6,.75,1.3);m.tv(-12.55,4.6,Math.PI/2,2.3)
    m.planta(-12.3,8.6,1.7);m.planta(.35,6.9,1.3,0x2a5fa8);m.estante(-12.7,1.2,Math.PI/2,1.5,2.0)
    m.mesa(-2.9,4.4,2.3,1.15);for(const s of [-1,1]){m.cadeira(-3.6,4.4+s*.86,s>0?Math.PI:0);m.cadeira(-2.2,4.4+s*.86,s>0?Math.PI:0);m.cadeira(-2.9+s*1.45,4.4,s>0?-Math.PI/2:Math.PI/2)}
    b.rod([-2.9,F+.76,4.4],[-2.9,F+.84,4.4],.16,tinta(0xf4efe4),16,.24);for(const [k,c] of [[0,0xe8322a],[2.1,0xf2a71f],[4.2,0x6aa84a]])b.sphere(-2.9+.10*Math.cos(k),F+.90,4.4+.10*Math.sin(k),.075,.075,.075,tinta(c),8,6)
    m.lustre(-2.9,4.4,H);m.lustre(-9.2,4.6,H)
    // The family on the wall, five of them, each in the hero's colours.
    m.quadro(.86,1.95,5.2,-Math.PI/2,2.2,1.35,(b,h,w,H)=>{b.box(0,h,.03,w-.1,H-.1,.004,tinta(0x9fd0ee,.25)).box(0,h-H*.36,.033,w-.1,H*.20,.004,tinta(0x6aa84a,.2));[[-.78,.86,0xf4f1e8,0xe86fa0,0x2a1a12,0xf0c39c],[-.36,1.0,0x1b1c22,0xc4262b,0x1a1210,0xd9a273],[.02,.56,0xd22f2b,0x2450a8,0x3b2416,0xf0c39c],[.40,.78,0x1d3a78,0x9be02f,0x2a1a12,0xecc09a],[.78,.92,0xf1ede4,0x24262c,0x17110f,0x9a6440]].forEach(([x,k,c,d,hair,skin])=>{const y=h-H*.40;b.box(x,y+.24*k,.036,.14*k,.40*k,.004,tinta(d,.2)).box(x,y+.60*k,.038,.26*k,.36*k,.004,tinta(c,.2));b.push(x,y+.90*k,.040).rod([0,0,0],[0,0,.004],.105*k,tinta(skin,.2),16).pop();b.push(x,y+.96*k,.039).rod([0,0,0],[0,0,.004],.118*k,tinta(hair,.15),16).pop()})})
    m.quadro(.86,1.95,8.1,-Math.PI/2,1.15,1.5,(b,h)=>{b.box(0,h,.03,1.09,1.44,.004,tinta(0x1d3f78,.2)).sphere(-.13,h+.12,.03,.17,.17,.01,tinta(0xd8322a,.3),14,8).sphere(.13,h+.12,.03,.17,.17,.01,tinta(0xd8322a,.3),14,8).tri([-.285,h+.05,.036],[0,h-.32,.036],[.285,h+.05,.036],tinta(0xd8322a,.3))});{const p=o.at(.81,8.1);out.retrato={x:p[0],y:o.Y+F+1.95,z:p[1],yaw:lugar.yaw-Math.PI/2,w:1.15,h:1.5}}
    m.astro(-12.86,2.95,4.6,Math.PI/2,.30,0xf2c21f)
    // --- The balcony: a hammock, two chairs, the grill.
    b.box(-6,F-.12,11,14,.24,3,tinta(0xf2efe8,.03)).box(-6,F+.01,11,13.9,.02,2.9,frio).box(-6,F+.55,12.42,14,1.05,.05,vidro).box(-6,F+1.10,12.42,14,.05,.09,metal(0xd9dde2));for(const s of [-1,1]){b.box(-6+s*6.97,F+.55,11,.05,1.05,2.9,vidro).box(-6+s*6.97,F+1.1,11,.09,.05,2.9,metal(0xd9dde2));o.solid(-6+s*6.97,F+.55,11,.08,1.15,2.9,{camera:false})}
    o.solid(-6,F-.12,11,14,.24,3,{tag:'platform',grip:false});o.solid(-6,F+.55,12.42,14,1.15,.08,{camera:false})
    {const n=12,z=11.2,y=F+.62,c=[pano(0xf2c21f,.1),pano(0x2f8f55,.1),pano(0xf4f1e8,.1),pano(0x1f6fc4,.1)];let p=null;for(let i=0;i<=n;i++){const u=i/n,X=-12.2+3.4*u,h=y+1.0*(2*u-1)**2*.62-.22,w=.10+.48*Math.sin(Math.PI*u);if(p){b.quad([p[0],p[1]+.10,z+p[2]],[X,h+.10,z+w],[X,h,z],[p[0],p[1],z],c[i%4]).quad([p[0],p[1],z],[X,h,z],[X,h+.10,z-w],[p[0],p[1]+.10,z-p[2]],c[i%4]).quad([X,h+.10,z+w],[p[0],p[1]+.10,z+p[2]],[p[0],p[1],z],[X,h,z],c[i%4]).quad([X,h,z],[p[0],p[1],z],[p[0],p[1]+.10,z-p[2]],[X,h+.10,z-w],c[i%4])}p=[X,h,w]}
     b.rod([-12.2,y+.4,z],[-12.95,F+1.9,z],.015,pano(0xf4f1e8),5).rod([-8.8,y+.4,z],[-8.0,F+2.0,z],.015,pano(0xf4f1e8),5).rod([-8.0,F,z],[-8.0,F+2.1,z],.05,madeira(0x6b4226),8);o.assento(-10.5,F+.50,z,Math.PI/2,'deitar','Deitar na rede')}
    m.cadeira(-6.2,11.3,.35,0x3f7f8a);m.cadeira(-4.4,11.3,-.35,0x3f7f8a);m.mesa(-5.3,11.6,.55,.55,0x3f7f8a,.55);m.planta(-3.0,10.2,1.2);m.planta(-6.9,10.1,.9,0xf2c21f)
    b.box(-.9,F+.45,11.4,1.3,.9,.8,{color:0xa8553a,kind:'brick',glow:.03}).box(-.9,F+.93,11.4,1.36,.08,.86,{color:0x3a3d42,kind:'stone'}).box(-.9,F+1.35,11.05,1.3,.8,.12,{color:0xa8553a,kind:'brick',glow:.03}).box(-.9,F+1.80,11.35,1.3,.1,.72,{color:0xa8553a,kind:'brick'}).box(-.9,F+1.0,11.45,.9,.04,.5,{color:0xff6a2a,kind:'plain',glow:.9}).rod([-.9,F+1.85,11.3],[-.9,F+2.7,11.3],.16,metal(0x3a3d42),10);o.solid(-.9,F+.9,11.35,1.3,1.8,.8,{camera:false})
    // --- The kitchen, with its bar
    bancada(o,F,-9.6,-9.05,6.4);bancada(o,F,-12.55,-6.2,4.6,true)
    b.box(-10,F+.95,-9.05,.7,.05,.42,metal(0xb8bdc4)).rod([-10,F+.92,-9.25],[-10,F+1.22,-9.25],.02,metal(0xc8ccd2),8).box(-10,F+1.22,-9.13,.03,.03,.24,metal(0xc8ccd2))
    b.box(-7.6,F+.44,-9.02,.76,.88,.64,metal(0xe4e6ea)).box(-7.6,F+.45,-8.69,.60,.46,.02,metal(0x1b1c20)).box(-7.6,F+.91,-9.02,.76,.03,.62,metal(0x25272c));for(const p of [-1,1])for(const q of [-1,1])b.rod([-7.6+p*.18,F+.925,-9.02+q*.15],[-7.6+p*.18,F+.945,-9.02+q*.15],.09,metal(0x55585e),12);b.rod([-7.42,F+.95,-8.87],[-7.42,F+1.14,-8.87],.13,tinta(0xd8322a),14)
    for(const X of [-12.2,-11.05,-7.0])b.box(X,F+2.35,-9.2,1.1,.75,.36,madeira(0xf2ece0)).box(X,F+2.35,-9.01,1.04,.69,.02,madeira(0xe0564a))
    m.armario;b.box(-5.6,F+.98,-8.9,.82,1.96,.72,metal(0xe9ebee)).box(-5.6,F+1.30,-8.53,.78,1.24,.02,metal(0xd6d9de)).box(-5.6,F+.36,-8.53,.78,.58,.02,metal(0xd6d9de)).box(-5.9,F+1.3,-8.49,.03,.6,.04,metal(0x7a7e86)).box(-5.45,F+1.5,-8.515,.12,.12,.01,tinta(0xf2c21f)).box(-5.6,F+1.3,-8.515,.10,.14,.01,tinta(0x1f6fc4)).box(-5.35,F+1.22,-8.515,.09,.09,.01,tinta(0xd8322a));o.solid(-5.6,F+.98,-8.9,.82,1.96,.72,{camera:false})
    b.box(-10.2,F+.52,-.35,5.4,1.04,.22,tinta(0x3f7f8a,.12)).box(-10.2,F+1.07,-.25,5.5,.06,.62,madeira(0x9a6a3e));o.solid(-10.2,F+.55,-.3,5.4,1.1,.4,{camera:false});for(const X of [-12,-10.6,-9.2,-7.9])m.banqueta(X,.42,Math.PI)
    b.box(-11.9,F+1.2,-.25,.5,.2,.3,madeira(0xc9a25e)).sphere(-11.95,F+1.34,-.25,.08,.07,.08,tinta(0xf2a71f),8,6).sphere(-11.8,F+1.34,-.2,.08,.07,.08,tinta(0x6aa84a),8,6)
    m.lustre(-9,-4.6,H,0xfff4dc)
    // --- The hall
    m.tapete(-2.6,-8.2,1.5,.9,0x2a5fa8);b.box(-4.65,F+.80,-4.2,.4,.05,1.2,madeira(0x7a4e2c)).box(-4.65,F+.4,-4.7,.36,.8,.06,madeira(0x7a4e2c)).box(-4.65,F+.4,-3.7,.36,.8,.06,madeira(0x7a4e2c)).box(-4.89,F+1.75,-4.2,.03,1.0,.8,metal(0xc9a25e)).box(-4.87,F+1.75,-4.2,.01,.9,.7,{color:0xbfe0ea,kind:'glass',glow:.25});m.planta(.4,-8.9,1.1);m.lustre(-2,-4.6,H,0xffe9bf,.7)
    b.box(-2.6,F+1.22,-9.34,1.1,2.4,.08,madeira(0x6b4226)).box(-2.6,F+1.6,-9.29,.8,1.2,.03,madeira(0x8a5a33)).box(-2.6,F+.55,-9.29,.8,.6,.03,madeira(0x8a5a33)).sphere(-2.18,F+1.1,-9.26,.05,.05,.05,metal(0xe0b44a),8,6)
    for(const [k,c] of [[0,0xd22f2b],[1,0xf4f1e8],[2,0x1b1c22]])b.box(.84,F+1.35,-6.6+k*.42,.10,.62,.34,pano(c)).box(.88,F+1.72,-6.6+k*.42,.06,.06,.10,madeira(0x5a3a22))
    // --- José's room
    m.cama(2.0,7.5,Math.PI,1.05,0x1f4fa0,0xd8322a,{cab:0xd8322a,estrela:true});m.tapete(4.3,5.2,2.0,2.0,0x1f4fa0,0xf2c21f);astro(b,4.3,F+.045,5.2,.62,0xffd23a);m.estante(6.72,3.4,-Math.PI/2,1.6,1.7,true);m.mesinha(6.6,6.6,-Math.PI/2,1.2,0xf2c21f);m.cadeira(5.9,6.6,Math.PI/2,0xd8322a,.42);m.criado(3.1,9.0,Math.PI,0xf4f1e8)
    m.quadro(1.12,1.9,4.2,Math.PI/2,.95,1.25,(b,h,w,H)=>{b.box(0,h,.03,w-.06,H-.06,.004,tinta(0x1f4fa0,.2)).box(0,h-.12,.034,.30,.44,.004,tinta(0xd22f2b,.25)).box(0,h-.45,.034,.22,.26,.004,tinta(0x17357a,.25));b.push(0,h+.22,.036).rod([0,0,0],[0,0,.004],.14,tinta(0xd22f2b,.25),18).pop();for(const s of [-1,1])b.push(s*.055,h+.23,.042).rod([0,0,0],[0,0,.003],.038,tinta(0xffffff,.4),12).pop()})
    b.sphere(3.4,F+.14,3.0,.14,.14,.14,tinta(0xf4f1e8,.12),12,9);for(const [X,Z,c] of [[5.3,3.2,0xd8322a],[5.5,3.35,0x2f8f55],[5.36,3.28,0xf2c21f]])b.box(X,F+(c===0xf2c21f?.27:.09),Z,.17,.17,.17,tinta(c,.12),.4);m.plafon(4,5.4,H)
    // --- The cousins' room: J. Miguel's and Hicaro's
    m.beliche(12.3,7.9,Math.PI);m.mesinha(7.4,6.6,Math.PI/2,1.5);m.cadeira(8.2,6.6,-Math.PI/2,0x2f8f55);m.tapete(9.9,5.0,2.2,1.8,0x2f8f55);m.estante(10.6,1.72,0,1.6,1.7);m.armario(12.65,3.0,-Math.PI/2,1.7);m.plafon(10,5.4,H)
    m.quadro(7.12,1.95,3.6,Math.PI/2,1.1,.75,(b,h)=>{b.box(0,h,.03,1.04,.69,.004,tinta(0x24262c,.1)).box(-.2,h,.034,.12,.42,.004,tinta(0x9be02f,.4)).box(.1,h+.05,.034,.30,.12,.004,tinta(0xf4f1e8,.3)).box(.1,h-.13,.034,.30,.12,.004,tinta(0xe2571c,.35))})
    // --- The couple's room and their bathroom
    m.cama(10.4,-8.2,0,1.75,0xe9e2d6,0xc4262b,{cab:0x6b4226});m.criado(9.1,-9.1,0);m.criado(11.7,-9.1,0);m.tapete(10.3,-5.6,2.8,1.7,0xc98a94);m.armario(12.65,-1.95,-Math.PI/2,1.7,0x9a6a3e);m.tv(8.0,-1.45,Math.PI,1.1);m.sofa(12.3,-7.2,-Math.PI/2,.95,0xb98a94,[]);m.planta(7.9,-9.0,1.0);m.plafon(10.2,-5.2,H,.8)
    m.quadro(10.4,2.2,-9.36,0,1.5,.8,(b,h)=>{b.box(0,h,.03,1.44,.74,.004,tinta(0xf0a24a,.25)).box(0,h-.2,.032,1.44,.34,.004,tinta(0x5a3a6a,.2));b.push(.3,h+.05,.034).rod([0,0,0],[0,0,.004],.16,tinta(0xffe07a,.5),20).pop();for(const [x,k] of [[-.4,.34],[-.2,.24],[.0,.30],[.55,.26]])b.box(x,h-.12+k/2,.036,.12,k,.004,tinta(0x2a1c3a,.1))})
    m.vaso(6.9,-1.55,Math.PI);m.pia(5.7,-9.1,0,1.3);m.banheira(5.35,-3.2,Math.PI/2);b.box(5.8,F+.02,-6.6,1.2,.03,.7,pano(0xf4f1e8));m.plafon(5.8,-5.2,H)
    // --- The bathroom off the corridor
    m.vaso(1.5,-5.2,Math.PI/2);m.pia(1.45,-3.2,Math.PI/2,1.1);m.box(2.6,-8.6,3.0,1.6);b.box(2.7,F+.02,-5.0,.7,.03,1.1,pano(0x3f7f8a));m.plafon(2.6,-5,H)
    for(const [X,Z,w,d] of [[2.6,-9.36,3.0,.02],[5.8,-9.36,3.0,.02]])b.box(X,F+1.1,Z,w,2.2,d,azulejo)
    m.plafon(4,.2,H,.6);m.plafon(10,.2,H,.6)
    o.end()
    // The lift: from the street door to the hall, and back.
    const rua0=o.porta(7.5,.08,11.2,{nome:'Casa da família',casa:'familia',feixe:true}),alto=o.porta(-2.6,F+.02,-8.3,{nome:'Descer para a rua',casa:'familia'})
    const p0=o.at(-2.4,-5.6),p1=o.at(7.5,14.2)
    rua0.leva={x:p0[0],y:o.Y+F+.05,z:p0[1],yaw:lugar.yaw,dentro:true};alto.leva={x:p1[0],y:STREET+.2,z:p1[1],yaw:lugar.yaw}
    out.comodos.push({x:lugar.x,z:lugar.z,yaw:lugar.yaw,w:26,d:19,y0:o.Y+F-.6,y1:o.Y+F+H})
    // The base on the roof, and the lift from the flat to it.
    {
      const [bx,bz]=o.at(-6.2,-.6),alto=base(kit,(x,y,z,yaw,w)=>sign(cell(bx,bz).signs,'base',x,y,z,yaw,w,.06))({id:'base',x:bx,z:bz,y:o.Y+roof-.06,w:13,d:11,yaw:lugar.yaw}),B=alto.o
      const pa=o.at(-.2,-8.4),pb=B.at(4.6,-1.7),sobe=o.at(-1.2,-6.0),chega=B.at(2.6,1.6)
      alto.porta.feixe=false
      out.portas.push({x:pa[0],y:o.Y+F+.02,z:pa[1],yaw:lugar.yaw,nome:'Subir para a base secreta',casa:'familia',leva:{x:chega[0],y:B.Y+.2,z:chega[1],yaw:lugar.yaw+Math.PI,dentro:true}})
      out.portas.push({x:pb[0],y:B.Y+.13,z:pb[1],yaw:lugar.yaw,nome:'Descer para casa',casa:'familia',leva:{x:sobe[0],y:o.Y+F+.05,z:sobe[1],yaw:lugar.yaw,dentro:true}})
    }
    out.familia={x:lugar.x,z:lugar.z,y:o.Y+F,yaw:lugar.yaw}
  }

  // ---- A house, to be walked into ---------------------------------------------
  function casa(lugar){
    const o=obra(lugar),{b}=o,{w,d,cor,porta,telha,vira}=lugar,H=3.15,X1=w/2-.7,Z0=-d/2+.4,Z1=d/2-4.2,m=mobilia(o,.12),V=vira?-1:1,c=tinta(cor,.02),i=tinta(lugar.tinta,.46),friso=0xf6f2e8
    // `vira`: the same house the other way round.
    o.begin()
    const L=Z1-Z0,meio=Z0+L*.46,div=X1*.12*V
    b.box(0,.05,(Z0+Z1)/2,2*X1+.3,.14,L+.3,{color:0xb8ab98,kind:'stone'}).box(0,.125,(Z0+Z1)/2,2*X1,.02,L,{color:0xd9b98a,kind:'stone',glow:.10}).box(0,H+.12,(Z0+Z1)/2,2*X1,.03,L,tinta(0xfaf7ee,.46))
    o.solid(0,.06,(Z0+Z1)/2,2*X1+.3,.12,L+.3,{tag:'kerb'})
    const at=X=>X1+X,W={t:.2,tag:'casa'}
    o.parede(-X1,Z1,X1,Z1,.12,H,[i,c],[[at(-V*X1*.45),1.4,0,2.45],[at(V*X1*.52),1.9,.75,2.35],[at(-V*X1*.88),.7,.95,2.2]],W)
    o.parede(-X1,Z0,X1,Z0,.12,H,[c,i],[[at(-V*X1*.5),1.5,1.05,2.2]],W)
    o.parede(-X1,Z0,-X1,Z1,.12,H,[c,i],[[L*.75,1.7,.75,2.35]],W);o.parede(X1,Z0,X1,Z1,.12,H,[i,c],[[L*.72,1.7,.75,2.35]],W)
    const quarto=tinta(vira?0xd6c8ee:0xbcd8f0,.46),banho=tinta(0xcdeaf0,.46),coz=tinta(0xf6e0a8,.46)
    // The drawing room in front, the bedroom beside it; the kitchen and the
    // bathroom behind.
    o.parede(div,meio,div,Z1,.12,H,V>0?[i,quarto]:[quarto,i],[[(Z1-meio)*.32,1.15,0,2.4]])
    o.parede(-X1,meio,X1,meio,.12,H,[coz,i],[[at(-V*X1*.42),1.9,0,2.5],[at(V*X1*.86),1.05,0,2.4]])
    o.parede(V*X1*.38,Z0,V*X1*.38,meio,.12,H,V>0?[coz,banho]:[banho,coz])
    // The roof, the door open on its hinges, the bars, the lamp.
    const e=.75,a=X1+e,q=L/2+e,rh=1.9,zc=(Z0+Z1)/2,y=H+.13,r0=Math.max(.5,a-q),R={color:telha,kind:'stone'},A=[-a,y,zc+q],B=[a,y,zc+q],C=[a,y,zc-q],E=[-a,y,zc-q],P=[-r0,y+rh,zc],Q=[r0,y+rh,zc]
    b.quad(A,B,Q,P,R).quad(C,E,P,Q,R).tri(B,C,Q,R).tri(E,A,P,R).quad(E,C,B,A,tinta(friso,.06)).box(0,y+rh+.05,zc,2*r0+.2,.18,.28,{color:0x8c3f26,kind:'stone'})
    for(let k=1;k<9;k++){const t=k/9,h=y+rh*t+.02;b.box(0,h,zc+q*(1-t),2*(a-(a-r0)*t),.045,.09,{color:0x9c4a2c,kind:'stone'}).box(0,h,zc-q*(1-t),2*(a-(a-r0)*t),.045,.09,{color:0x9c4a2c,kind:'stone'})}
    o.solid(0,y+.35,zc,2*a,.7,2*q,{tag:'building',grip:true,camera:true});o.solid(0,y+1.1,zc,2*a*.62,.9,2*q*.45,{tag:'building',grip:true})
    const px=-V*X1*.45;b.push(px-.7,.12,Z1+.05,-1.9).box(.55,1.2,0,1.1,2.38,.06,madeira(porta)).box(.55,1.7,.04,.7,.9,.02,madeira(0xe8dcc4)).sphere(1.0,1.1,.06,.045,.045,.045,metal(0xe0b44a),8,6).pop()
    b.rod([px+1.15,2.35,Z1+.16],[px+1.15,2.62,Z1+.16],.07,{color:0xffe9bf,kind:'plain',glow:1},10,.11)
    // Inside.
    const sx=-V*X1*.48,qx=V*X1*.58,mz=(meio+Z1)/2
    m.sofa(sx-V*X1*.36,mz,V*Math.PI/2,2.1,vira?0x7a5a8a:0x5a7f5a,[0xf2c21f]);m.tapete(sx,mz,1.9,1.7,vira?0x7a3f9a:0x3f7f8a);m.tv(div-V*.35,mz+.7,-V*Math.PI/2,1.1);m.planta(-V*(X1-.45),Z1-.5,1.1);m.lustre(sx,mz,H+.12)
    m.cama(qx+V*.35,meio+1.35,0,1.4,vira?0x7a3f9a:0x2a5fa8,0xf4f1e8);m.criado(qx-V*.85,meio+.4,0);m.armario(div+V*.42,Z1-.95,V*Math.PI/2,1.2);m.plafon(qx,mz,H+.12)
    bancada(o,.12,-V*X1*.42,Z0+.42,X1*.95);const kx=-V*X1*.42
    b.box(kx,1.07,Z0+.42,.6,.05,.4,metal(0xb8bdc4)).box(kx+V*X1*.36,.56,Z0+.46,.7,.88,.62,metal(0xe4e6ea)).box(kx+V*X1*.36,1.02,Z0+.46,.7,.03,.6,metal(0x25272c)).box(-V*(X1-.55),1.02,Z0+1.3,.7,1.8,.7,metal(0xe9ebee));o.solid(-V*(X1-.55),1,Z0+1.3,.7,1.8,.7,{camera:false})
    m.mesa(kx+V*.6,Z0+2.35,1.3,.85);m.cadeira(kx+V*.6,Z0+3.05,Math.PI);m.cadeira(kx+V*.6,Z0+1.62,0);m.lustre(kx,Z0+2.2,H+.12,0xfff4dc,.7)
    const bx=V*X1*.69;m.vaso(V*(X1-.55),Z0+1.9,-V*Math.PI/2);m.pia(V*X1*.38+V*.42,Z0+2.2,V*Math.PI/2,.8);m.box(bx,Z0+.8,X1*.56,1.1);m.plafon(bx,Z0+1.9,H+.12,.6)
    // The yard, its wall, and the gate standing open.
    const f=d/2-.15,muro=tinta(friso,.02),hy=1.25
    b.box(0,.05,(Z1+f)/2,w-.3,.1,f-Z1-.2,{color:0x5f8a40,kind:'leaf'}).box(px,.09,(Z1+f)/2,1.7,.08,f-Z1+.2,{color:0xc9b89a,kind:'stone'})
    for(const [p,k] of [[-w/2,px-1],[px+1,w/2]]){b.box((p+k)/2,hy/2,f,k-p,hy,.18,muro).box((p+k)/2,hy+.04,f,k-p+.08,.09,.28,R);o.solid((p+k)/2,hy/2,f,k-p,hy,.2,{tag:'prop'})}
    for(const s of [-1,1]){b.box(s*w/2,hy/2,(Z1+f)/2,.18,hy,f-Z1,muro);o.solid(s*w/2,hy/2,(Z1+f)/2,.2,hy,f-Z1,{tag:'prop'});b.push(px+s*1,0,f+.04,s>0?-2.2:-.94);for(let k=0;k<6;k++)b.box(.08+k*.17,.62,0,.04,1.15,.04,metal(0x24262b));b.box(.5,1.14,0,.98,.05,.05,metal(0x24262b)).box(.5,.16,0,.98,.05,.05,metal(0x24262b)).pop()}
    for(const [X,Z,k] of [[V*X1*.55,f-.8,0xd84f88],[V*X1*.85,f-1.0,0xf2c21f],[-V*X1*.92,f-.8,0xe2571c]]){b.sphere(X,.42,Z,.55,.42,.5,folha,9,6);for(let j=0;j<6;j++)b.sphere(X+.42*Math.cos(j),.55+.18*Math.sin(j*2.1),Z+.36*Math.sin(j),.08,.08,.08,{color:k,kind:'leaf',glow:.08},6,4)}
    const rx=V*X1*.52;m.cadeira(rx,Z1+.7,0,porta)
    o.end()
    {const p=o.at(0,(Z0+Z1)/2);out.comodos.push({x:p[0],z:p[1],yaw:lugar.yaw,w:2*X1,d:L,y0:o.Y-.6,y1:o.Y+H})}
    o.porta(px,.14,Z1+1.1,{nome:'Entre, a casa é sua',casa:'casa'})
  }

  // ---- The bakery on Avenida Goiás ----------------------------------------------
  function padaria(lugar){
    const o=obra(lugar),{b}=o,{w,d}=lugar,H=3.9,X=w/2-.15,Z=d/2-.3,m=mobilia(o,.12),fora=tinta(0x7a3f1c,.03),dentro=tinta(0xffe9c4,.46),B=tinta(0xf3e2bf,.02)
    o.begin()
    b.box(0,.05,0,2*X+.2,.14,2*Z+.2,{color:0xb8ab98,kind:'stone'});for(let i=0;i<12;i++)for(let j=0;j<12;j++)b.box(-X+(i+.5)*X/6,.125,-Z+(j+.5)*Z/6,X/6-.01,.02,Z/6-.01,{color:(i+j)%2?0xf4ecd8:0xb5643a,kind:'stone',glow:.10})
    b.box(0,H+.12,0,2*X,.03,2*Z,tinta(0xfaf7ee,.46));o.solid(0,.06,0,2*X+.2,.12,2*Z+.2,{tag:'kerb'})
    o.parede(-X,Z,X,Z,.12,H,[dentro,fora],[[X*.72,3.6,0,2.9],[X*1.62,2.6,.6,2.9]],{t:.24,tag:'casa'});o.parede(-X,-Z,X,-Z,.12,H,[B,dentro],[],{t:.2,tag:'casa'});o.parede(-X,-Z,-X,Z,.12,H,[B,dentro],[],{t:.2,tag:'casa'});o.parede(X,-Z,X,Z,.12,H,[dentro,B],[],{t:.2,tag:'casa'})
    b.box(0,H+.35,0,2*X+.3,.4,2*Z+.3,B).box(0,H+.95,Z+.02,2*X+.3,1.2,.22,fora);for(const s of [-1,1])b.box(s*X,H+.8,0,.2,.9,2*Z,B);b.box(0,H+.8,-Z,2*X,.9,.2,B);o.solid(0,H+.35,0,2*X+.3,.4,2*Z+.3,{tag:'building',grip:true});o.solid(0,H+1,Z,2*X+.3,1,.3,{tag:'parapet',grip:false})
    for(let k=0;k<14;k++){const a=-X+k*2*X/14,c=a+2*X/14,q=pano(k%2?0xf4f0e6:0xe0a040);b.quad([a,2.75,Z+1.7],[c,2.75,Z+1.7],[c,3.25,Z+.12],[a,3.25,Z+.12],q).quad([c,2.74,Z+1.7],[a,2.74,Z+1.7],[a,3.24,Z+.12],[c,3.24,Z+.12],q).quad([a,2.5,Z+1.71],[c,2.5,Z+1.71],[c,2.76,Z+1.71],[a,2.76,Z+1.71],q)}
    // The counter, with the day's baking under glass, and shelves of bread.
    const pao={color:0xd9954a,kind:'paint',glow:.12},cz=-Z+2.3
    b.box(-.6,.62,cz,7.4,1.0,.8,madeira(0x8a5a33)).box(-.6,1.15,cz,7.5,.06,.9,{color:0xf4efe4,kind:'stone',glow:.08}).box(-.6,1.48,cz+.36,7.4,.6,.03,vidro).box(-.6,1.80,cz+.1,7.4,.04,.55,vidro);o.solid(-.6,.95,cz,7.4,1.7,.85,{camera:false})
    for(let k=0;k<22;k++){const u=-4.1+k*.33;if(k%5===4)b.rod([u,1.18,cz+.1],[u,1.32,cz+.1],.14,tinta([0xf4f1e8,0xe86fa0,0x6b3b22,0xf2c21f][k%4]),12);else if(k%2)b.sphere(u,1.25,cz+.12,.13,.08,.10,pao,8,5);else b.push(u,1.24,cz+.1,.5).sphere(0,0,0,.20,.07,.07,pao,8,5).pop()}
    b.box(2.4,1.42,cz-.1,.5,.42,.4,metal(0x2a2c32)).box(2.4,1.50,cz+.11,.4,.22,.01,{color:0x7ff0a0,kind:'plain',glow:.6})
    for(let j=0;j<4;j++){b.box(-.8,1.1+j*.62,-Z+.35,8.4,.05,.45,madeira(0xb98a55));for(let k=0;k<19;k++)b.sphere(-4.7+k*.44,1.22+j*.62,-Z+.36,.17,.10+.02*(k%2),.12,(k+j)%3?pao:{color:0xb8742e,kind:'paint',glow:.12},8,5)}
    b.box(4.7,1.1,-Z+.5,1.5,2.0,.8,metal(0xd9dde2)).box(4.7,1.4,-Z+.91,1.1,.7,.02,{color:0xff9a3a,kind:'plain',glow:.6});o.solid(4.7,1.1,-Z+.5,1.5,2,.8,{camera:false})
    // Four tables, and their chairs.
    for(const [x,z] of [[-3.9,1.0],[.2,1.0],[4.3,1.0],[4.3,3.6]]){m.mesa(x,z,.85,.85,0xc9864a);m.cadeira(x-.85,z,Math.PI/2,0xb5643a);m.cadeira(x+.85,z,-Math.PI/2,0xb5643a);b.rod([x+.12,.89,z],[x+.12,.99,z],.045,tinta(0xf4f1e8),10,.055).rod([x-.16,.88,z+.1],[x-.16,.90,z+.1],.13,tinta(0xf4f1e8),14).sphere(x-.16,.94,z+.1,.09,.05,.07,pao,8,5)}
    m.planta(-5.4,5.2,1.3);m.planta(5.4,-1.2,1.1);for(const x of [-3.6,.2,4])m.lustre(x,1.2,H+.12);m.lustre(-.6,cz+.4,H+.12,0xfff4dc)
    o.end();sign(cell(lugar.x,lugar.z).signs,7,...(([x,z])=>[x,STREET+H+1.05,z])(o.at(0,Z+.16)),lugar.yaw,4.6,.10)
    out.comodos.push({x:lugar.x,z:lugar.z,yaw:lugar.yaw,w:2*X,d:2*Z,y0:o.Y-.6,y1:o.Y+H})
    o.porta(-X*.28,.14,Z+1.2,{nome:'Padaria: pode entrar',casa:'padaria'})
  }
}
