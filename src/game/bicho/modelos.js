// The little friends that go along with a hero (index.js), put together of
// the same balls and rods as every small figure here. Each is a few pieces
// that turn on a joint: `pecas` says what each is made of, where its joint is
// and what it hangs from. They face +z, with their feet at 0.
import * as T from 'three'
import {tint,all,ball,block,rod,ring,limb,both,cano} from '../brawl/moldes.js'

const PRETO=0x17131a,BRANCO=0xfff6e6
// An eye with a light in it.
const olho=(x,y,z,r,cor=PRETO)=>[tint(ball(r,r*1.18,r*.62,x,y,z,14),cor),tint(ball(r*.36,r*.36,r*.24,x+r*.28,y+r*.46,z+r*.50,8),0xffffff,.9)]
const cone=(r,h,n=8)=>new T.ConeGeometry(r,h,n)

// The caramel stray of every Brazilian street, with a red scarf.
const PELO=0xd98a3c,PELO2=0xf3c787,ESCURO=0xa85f22
const cachorro=()=>({
  corpo:{em:[0,.30,0],g:all([tint(ball(.120,.118,.215,0,.02,0,18),PELO),tint(ball(.112,.118,.115,0,.045,.125,16),PELO),tint(ball(.086,.082,.150,0,-.028,.075,14),PELO2),
    tint(ring(.098,.030,18).rotateX(1.18).translate(0,.120,.168),0xd8322a),tint(new T.ConeGeometry(.062,.12,4).rotateX(Math.PI).scale(1,1,.35).rotateX(-.25).translate(0,.040,.262),0xd8322a)])},
  cabeca:{de:'corpo',em:[0,.16,.19],g:all([tint(ball(.138,.128,.132,0,.085,.02,20),PELO),tint(ball(.074,.058,.086,0,.045,.135,14),PELO2),tint(ball(.030,.024,.022,0,.078,.214,10),PRETO),
    tint(ball(.040,.010,.030,0,.004,.165,8),0x7a2b2b),tint(ball(.024,.008,.036,0,-.006,.176,8),0xff7f8d),both(s=>olho(s*.060,.112,.122,.024)),both(s=>tint(ball(.026,.010,.010,s*.062,.158,.118,8).rotateZ(0),ESCURO)),tint(ball(.024,.052,.020,0,.155,.121,10),PELO2)])},
  orelhaE:{de:'cabeca',em:[-.105,.165,.005],g:tint(ball(.030,.080,.055,-.022,-.058,.010,12),ESCURO)},
  orelhaD:{de:'cabeca',em:[.105,.165,.005],g:tint(ball(.030,.080,.055,.022,-.058,.010,12),ESCURO)},
  rabo:{de:'corpo',em:[0,.075,-.195],g:all([tint(cano([[0,0,0],[0,.07,-.045],[0,.15,-.045],[0,.195,.005]],k=>.030-.012*k,12,8),PELO),tint(ball(.024,.028,.024,0,.200,.010,10),PELO2)])},
  ...patas(.066,.128,.040,.030,.235,PELO,PELO2)
})
// Four legs: how far out, how far along, how thick above and below, how long.
function patas(x,z,r0,r1,l,cor,pe){
  const g=()=>all([tint(limb(r0,r1,l-.045,10),cor),tint(ball(r1*1.35,r1*.95,r1*1.7,0,-l+.022,r1*.45,12),pe)])
  return Object.fromEntries([['pataFE',-1,1],['pataFD',1,1],['pataTE',-1,-1],['pataTD',1,-1]].map(([n,a,b])=>[n,{de:'corpo',em:[a*x,-.035,b*z],g:g()}]))
}

// Grey with darker stripes, white socks and a yellow bow with a bell.
const GATO=0x8d93a6,LISTRA=0x575d73
const gato=()=>({
  corpo:{em:[0,.265,0],g:all([tint(ball(.096,.098,.205,0,.015,0,18),GATO),tint(ball(.070,.070,.140,0,-.030,.055,14),BRANCO),[[-.125,.069],[-.055,.084],[.015,.087]].map(([z,q])=>tint(ring(q,.0125,22,6).scale(1,1.02,1.5).translate(0,.017,z),LISTRA)),
    tint(ring(.078,.016,18).rotateX(1.2).translate(0,.090,.158),0xffc62e),tint(ball(.024,.024,.024,0,.040,.232,10),0xffe27a,.5)])},
  cabeca:{de:'corpo',em:[0,.115,.175],g:all([tint(ball(.132,.112,.112,0,.085,.02,20),GATO),tint(ball(.060,.040,.044,0,.050,.108,12),BRANCO),tint(ball(.014,.011,.010,0,.072,.150,8),0xff8fa3),
    both(s=>[tint(ball(.034,.038,.018,s*.058,.100,.108,14),0x9be15d,.35),tint(ball(.011,.030,.010,s*.056,.100,.122,8),PRETO),tint(ball(.008,.009,.006,s*.050,.116,.130,6),0xffffff,.9)]),
    both(s=>[tint(cone(.050,.095,4).rotateY(Math.PI/4).scale(1,1,.55).rotateZ(-s*.26).translate(s*.082,.205,.005),GATO),tint(cone(.028,.058,4).rotateY(Math.PI/4).scale(1,1,.4).rotateZ(-s*.26).translate(s*.080,.196,.026),0xffb3c0)]),
    both(s=>[-.012,.012].map(y=>tint(block(.085,.004,.004).rotateZ(s*y*9).translate(s*.105,.056+y,.112),BRANCO))),[-.03,0,.03].map(x=>tint(block(.013,.044,.010).rotateX(-.55).translate(x,.180,.082),LISTRA))])},
  rabo:{de:'corpo',em:[0,.050,-.185],g:all([tint(cano([[0,0,0],[0,.05,-.09],[0,.16,-.12],[.02,.26,-.075],[.03,.30,-.02]],k=>.026-.008*k,16,8),GATO),tint(ball(.024,.034,.024,.03,.300,-.018,10),BRANCO)])},
  ...patas(.054,.120,.032,.025,.215,GATO,BRANCO)
})

// A turtle that got tired of being late: a helmet, and wheels.
const CASCO=0x3f9b4a,CASCO2=0x86d15b,PELE=0x9fd97a
const tartaruga=()=>{
  const roda=()=>all([-1,1].map(s=>[tint(rod(.066,.066,.046,18).rotateZ(Math.PI/2).translate(s*.165,0,0),0xff7a2e),tint(rod(.034,.034,.052,12).rotateZ(Math.PI/2).translate(s*.165,0,0),0xffe27a,.25),[0,1,2].map(i=>tint(block(.055,.016,.058).rotateX(i*1.047).translate(s*.165,0,0),0xffb27a))]).concat([tint(rod(.013,.013,.33,8).rotateZ(Math.PI/2),0x8a93a0)]))
  return {
    corpo:{em:[0,.155,0],g:all([tint(new T.SphereGeometry(1,24,12,0,6.2832,0,1.62).scale(.182,.170,.225),CASCO),tint(ring(.186,.026,26).rotateX(Math.PI/2).scale(1,1,1.21).translate(0,.006,0),0xe8c06a),tint(ball(.168,.036,.206,0,-.008,0,18),0xf2dca0),
      [[0,.166,0,.058],[0,.128,.128,.044],[0,.128,-.128,.044],[.112,.118,.058,.040],[-.112,.118,.058,.040],[.112,.118,-.062,.040],[-.112,.118,-.062,.040]].map(([x,y,z,r])=>tint(ball(r,r*.34,r,0,0,0,7).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x/.033,y/.029+.01,z/.05).normalize())).translate(x,y,z),CASCO2)),
      tint(block(.17,.022,.40).translate(0,-.046,0),0x2f6fe0),both(s=>tint(ball(.030,.026,.072,s*.150,.006,.150,10).rotateY(0),PELE)),both(s=>tint(ball(.028,.024,.055,s*.140,.004,-.170,10),PELE)),tint(cone(.022,.075,8).rotateX(-1.75).translate(0,.004,-.262),PELE)])},
    cabeca:{de:'corpo',em:[0,.035,.205],g:all([tint(limb(.044,.040,.10,12).rotateX(-2.15).translate(0,-.012,-.02),PELE),tint(ball(.092,.086,.096,0,.090,.092,18),PELE),both(s=>olho(s*.052,.098,.166,.022)),tint(ball(.034,.007,.010,0,.055,.182,8),0x4b8c3a),both(s=>tint(ball(.016,.010,.008,s*.066,.066,.166,8),0xff9aa5)),
      tint(new T.SphereGeometry(1,20,10,0,6.2832,0,1.45).scale(.104,.098,.108).rotateX(-.18).translate(0,.106,.084),0xd8322a),tint(new T.TorusGeometry(.099,.010,6,18,Math.PI).rotateY(Math.PI/2).scale(1.6,1,1.05).rotateX(-.18).translate(0,.106,.084),BRANCO),tint(ring(.104,.009,24).rotateX(Math.PI/2-.18).translate(0,.112,.084),BRANCO)])},
    rodaF:{de:'corpo',em:[0,-.089,.135],g:roda()},rodaT:{de:'corpo',em:[0,-.089,-.135],g:roda()}
  }
}

// A rabbit in a space suit: the ears come out through the helmet.
const TRAJE=0xf3f6fb,FAIXA=0xff7a2e,COELHO=0xf6e9da
const coelho=()=>({
  corpo:{em:[0,.215,0],g:all([tint(ball(.112,.128,.106,0,0,0,18),TRAJE),tint(ring(.108,.017,22).rotateX(Math.PI/2).translate(0,-.040,0),FAIXA),tint(block(.092,.060,.022).translate(0,.026,.098),0x2b3350),both(s=>tint(ball(.011,.011,.008,s*.022,.034,.112,8),s>0?0x7fe08a:0xff5a5a,1)),tint(block(.044,.010,.010).translate(0,.012,.112),0x6cc4ff,.8),
      tint(block(.128,.140,.066).translate(0,.018,-.122),0xc9d2e0),both(s=>[tint(rod(.030,.030,.15,12).translate(s*.050,.020,-.156),FAIXA),tint(ball(.030,.022,.030,s*.050,.096,-.156,10),0xffffff),tint(rod(.018,.030,.036,10).translate(s*.050,-.074,-.156),0x4a5266)]),tint(ball(.034,.034,.034,0,-.080,-.112,10),COELHO)])},
  cabeca:{de:'corpo',em:[0,.115,.004],g:all([tint(ring(.090,.020,22).rotateX(Math.PI/2).translate(0,.008,0),FAIXA),tint(ball(.112,.106,.104,0,.105,.018,20),COELHO),
      // The shell of the helmet, open in front.
      tint(new T.SphereGeometry(1,26,18,0,6.2832,0,2.18).rotateX(-Math.PI/2-.12).scale(.150,.142,.142).translate(0,.112,0),TRAJE),tint(ring(.121,.0105,28).rotateX(-.12).translate(0,.126,.080),0x6cc4ff,.35),
      both(s=>olho(s*.046,.118,.106,.024)),tint(ball(.013,.010,.008,0,.090,.122,8),0xff8fa3),both(s=>tint(ball(.026,.020,.016,s*.020,.070,.108,10),0xffffff)),both(s=>tint(block(.012,.022,.006).translate(s*.007,.046,.116),0xffffff,.3)),both(s=>tint(ball(.020,.012,.008,s*.072,.078,.094,8),0xffb3a8))])},
  orelhaE:{de:'cabeca',em:[-.052,.232,-.018],g:all([tint(ball(.031,.108,.021,0,.092,0,12),COELHO),tint(ball(.017,.078,.010,0,.092,.016,10),0xffb3c0),tint(ring(.030,.010,14).rotateX(Math.PI/2).translate(0,.006,0),FAIXA)])},
  orelhaD:{de:'cabeca',em:[.052,.232,-.018],g:all([tint(ball(.031,.108,.021,0,.092,0,12),COELHO),tint(ball(.017,.078,.010,0,.092,.016,10),0xffb3c0),tint(ring(.030,.010,14).rotateX(Math.PI/2).translate(0,.006,0),FAIXA)])},
  bracoE:{de:'corpo',em:[-.098,.062,.012],g:all([tint(limb(.034,.030,.100,10),TRAJE),tint(ball(.036,.034,.036,0,-.112,.004,10),FAIXA)])},
  bracoD:{de:'corpo',em:[.098,.062,.012],g:all([tint(limb(.034,.030,.100,10),TRAJE),tint(ball(.036,.034,.036,0,-.112,.004,10),FAIXA)])},
  pataTE:{de:'corpo',em:[-.058,-.088,0],g:all([tint(limb(.048,.040,.070,10),TRAJE),tint(ball(.044,.030,.090,0,-.098,.036,12),FAIXA)])},
  pataTD:{de:'corpo',em:[.058,-.088,0],g:all([tint(limb(.048,.040,.070,10),TRAJE),tint(ball(.044,.030,.090,0,-.098,.036,12),FAIXA)])}
})

// The cockatiel of somebody's shoulder: all crest and cheeks.
const PENA=0x9aa0ad,PENA2=0x6f7686,GEMA=0xffe04a
const calopsita=()=>({
  corpo:{em:[0,.105,0],g:all([tint(ball(.056,.080,.056,0,0,0,16),PENA),tint(ball(.044,.060,.034,0,-.006,.028,14),0xc6cad4),both(s=>[tint(rod(.006,.006,.040,6).translate(s*.022,-.084,.008),0xe79a86),[-.010,0,.010].map(x=>tint(ball(.005,.005,.018,s*.022+x,-.102,.018,6),0xe79a86))]),
      tint(block(.030,.150,.010).rotateX(.62).translate(0,-.112,-.078),PENA2),both(s=>tint(block(.014,.130,.008).rotateX(.62).rotateZ(0).translate(s*.020,-.100,-.070),GEMA))])},
  cabeca:{de:'corpo',em:[0,.068,.010],g:all([tint(ball(.050,.050,.050,0,.030,.004,16),GEMA),both(s=>tint(ball(.014,.018,.018,s*.042,.020,.014,10),0xff6a2e,.25)),both(s=>olho(s*.034,.042,.036,.012)),tint(cone(.014,.034,8).rotateX(2.25).translate(0,.022,.060),0x5a5560),
      [[0,.112,-.020,-.28,.046],[0,.108,-.036,-.62,.040],[0,.092,-.050,-1.0,.034]].map(([x,y,z,w,h])=>tint(ball(.009,h,.012,0,0,0,8).rotateX(w).translate(x,y,z),GEMA))])},
  asaE:{de:'corpo',em:[-.050,.040,0],g:all([tint(ball(.012,.074,.044,-.006,-.056,-.010,12),PENA2),tint(ball(.013,.036,.030,-.007,-.030,.002,10),0xffffff)])},
  asaD:{de:'corpo',em:[.050,.040,0],g:all([tint(ball(.012,.074,.044,.006,-.056,-.010,12),PENA2),tint(ball(.013,.036,.030,.007,-.030,.002,10),0xffffff)])}
})

export const MODELOS={cachorro,gato,tartaruga,coelho,calopsita}
// One of them, its pieces hung from each other: {grupo, p: {name: piece}}.
export function monta(id,material,sombra=true){
  const pecas=MODELOS[id](),grupo=new T.Group(),p={};grupo.name='Bichinho · '+id
  for(const [nome,q] of Object.entries(pecas)){
    const m=p[nome]=new T.Mesh(q.g,material);m.name=nome;m.castShadow=sombra;m.frustumCulled=false;m.userData.dynamic=true;m.position.set(...q.em);m.userData.em=q.em;(q.de?p[q.de]:grupo).add(m)
  }
  return {grupo,p,solta(){grupo.removeFromParent();for(const m of Object.values(p))m.geometry.dispose()}}
}
