// Those who are not robots: three from another planet, the saucer that
// brings them, and the villains who turn up in town. Put together of the
// same dozen parts as every small figure here (puppets.js), so that a street
// of them costs no more than a street of robots.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const tint=(g,hex,glow=0,kind=0)=>{
  g=g.index?g.toNonIndexed():g
  const c=new T.Color(hex),n=g.attributes.position.count,color=new Float32Array(n*3),surface=new Float32Array(n*3)
  for(let i=0;i<n;i++){color.set([c.r,c.g,c.b],3*i);surface.set([kind,glow,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('surface',new T.BufferAttribute(surface,3))
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color','surface'].includes(k))g.deleteAttribute(k)
  return g
}
const all=l=>mergeGeometries(l.flat(3))
const ball=(rx,ry,rz,x=0,y=0,z=0,n=14)=>new T.SphereGeometry(1,n,Math.round(n*.7)).scale(rx,ry,rz).translate(x,y,z)
const block=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
const rod=(r0,r1,l,n=10)=>new T.CylinderGeometry(r0,r1,l,n)
const ring=(r,t,n=20,k=8)=>new T.TorusGeometry(r,t,k,n)
const limb=(r0,r1,l,n=10)=>mergeGeometries([new T.CylinderGeometry(r0,r1,l,n,1,true).translate(0,-l/2,0).toNonIndexed(),ball(r0,r0*.9,r0,0,0,0,n).toNonIndexed(),ball(r1,r1*.9,r1,0,-l,0,n).toNonIndexed()])
const none=()=>tint(new T.BoxGeometry(.001,.001,.001),0x2a2d31)
const both=f=>[-1,1].map(f)
const U=.27,F=.25,TH=.43,SH=.42
// Round the edge of a shape: a flat piece with some body to it.
const chapa=(pts,d)=>{const s=new T.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:1}).translate(0,0,-d/2)}

// `verde`: Verdinho. All head and eyes, in a silver suit a size too large.
const verde=()=>({
  head:all([tint(ball(.225,.20,.205,0,.24,0,20),0x7bd84f),tint(ball(.262,.215,.24,0,.36,-.02,22),0x7bd84f),tint(ball(.10,.07,.07,0,.115,.10,12),0x7bd84f),
    both(s=>[tint(ball(.088,.118,.045,0,0,0,16).rotateZ(s*-.42).rotateY(s*.36).translate(s*.108,.29,.182),0x11131f,.05),tint(ball(.026,.032,.014,0,0,0,8).translate(s*.128,.335,.232),0xffffff,.9),tint(ball(.012,.014,.008,0,0,0,6).translate(s*.092,.252,.232),0xbfe8ff,.8)]),
    tint(new T.TorusGeometry(.046,.010,6,12,Math.PI).rotateZ(Math.PI).translate(0,.128,.166),0x2c5c1f),both(s=>tint(ball(.020,.012,.012,s*.022,.196,.196,6),0x4f9c31)),
    [[-.13,.50,.10,.030],[.16,.46,.12,.024],[.05,.555,-.02,.034],[-.19,.38,-.12,.028]].map(([x,y,z,r])=>tint(ball(r,r*.6,r,x,y,z,8),0x5cb338)),tint(rod(.045,.055,.08).translate(0,.03,0),0x7bd84f)]),
  hair:all(both(s=>[tint(rod(.011,.014,.20,6).translate(0,.10,0).rotateZ(s*-.34).translate(s*.10,.545,-.02),0x5cb338),tint(ball(.044,.044,.044,s*.170,.752,-.02,12),0xffe35a,1.1)])),
  torso:all([tint(rod(.135,.175,.40,18).scale(1,1,.84).translate(0,.22,0),0xc6d0e4),tint(ball(.150,.07,.125,0,.42,0,16),0xc6d0e4),tint(ring(.105,.034,20).rotateX(Math.PI/2).translate(0,.475,0),0x8450dc),tint(ring(.166,.026,22).rotateX(Math.PI/2).scale(1,1,.86).translate(0,.10,0),0x8450dc),
    tint(rod(.062,.062,.02,18).rotateX(Math.PI/2).translate(0,.285,.128),0x8450dc),tint(ball(.043,.043,.024,0,.285,.140,12),0xff5ad2,1.0),both(s=>tint(ball(.066,.055,.066,s*.165,.415,0,12),0x8450dc)),tint(block(.012,.20,.012,.0,.16,.142),0x93a0ba)]),
  hips:all([tint(ball(.158,.115,.135,0,0,0,16),0xc6d0e4),tint(ball(.03,.03,.02,0,.055,.135,8),0xffe35a,.7)]),
  upper:tint(limb(.052,.048,U),0xc6d0e4),fore:all([tint(limb(.052,.060,F-.04),0xc6d0e4),tint(ring(.055,.017,14).rotateX(Math.PI/2).translate(0,-F+.02,0),0x8450dc)]),
  hand:all([tint(ball(.052,.052,.045,0,-.045,0,12),0x7bd84f),[-.034,0,.034].map(x=>tint(ball(.017,.050,.017,x,-.105,.006,8),0x7bd84f)),tint(ball(.016,.036,.016,.050,-.050,.022,8),0x7bd84f)]),
  thigh:tint(limb(.070,.060,TH),0xc6d0e4),shin:all([tint(limb(.060,.058,SH),0xc6d0e4),tint(ring(.062,.018,14).rotateX(Math.PI/2).translate(0,-.26,0),0x8450dc),tint(rod(.066,.074,.16,14).translate(0,-.35,0),0x8450dc)]),
  shoe:all([tint(ball(.078,.062,.140,0,-.005,.045,14),0x8450dc),tint(ball(.080,.030,.142,0,-.038,.045,14),0xf1ecff)])
})

// `polvo`: Polvinho, an eye with eight arms, four of them for show. Here and
// gone again, and then behind you.
const POLVO=0xb25be6,PONTA=0xf2a9ff
const braco=(r0,r1,l,cups=3)=>all([tint(limb(r0,r1,l,12),POLVO),Array.from({length:cups},(_,i)=>{const k=(i+.6)/cups;return tint(ball(.021*(1-.3*k),.021,.012,0,-l*k,(r0+(r1-r0)*k)*.96,8),PONTA)})])
const polvo=()=>({
  head:none(),
  hair:all([[-.165,.655,.13],[.185,.625,.09],[.03,.742,-.04],[-.262,.50,-.10],[.262,.44,-.12],[0,.60,-.235],[-.13,.40,-.265],[.15,.34,-.24]].map(([x,y,z],i)=>tint(ball(.046+.012*(i%3),.046+.012*(i%3),.046+.012*(i%3),x,y-.5,z,10),0x7d32b4))),
  torso:all([tint(ball(.305,.335,.290,0,.42,-.01,24),POLVO),tint(ball(.215,.14,.21,0,.11,0,18),POLVO),
    tint(ball(.168,.172,.075,0,.40,.236,22),0xfffbef,.30),tint(ball(.094,.098,.040,0,.395,.296,18),0xffc62e,.55),tint(ball(.046,.066,.026,0,.395,.328,14),0x15101f),tint(ball(.024,.026,.012,.036,.436,.346,8),0xffffff,1),
    tint(new T.SphereGeometry(1,20,10,0,6.283,0,1.15).scale(.186,.17,.10).rotateX(.42).translate(0,.462,.215),0x8f3fc8),
    tint(ball(.075,.032,.03,0,.185,.215,12),0x3b1450),tint(block(.030,.034,.02,-.026,.198,.238),0xffffff),tint(block(.030,.034,.02,.026,.198,.238),0xffffff),
    // The other four, curling out round the skirt.
    [[.8,.9],[-.8,.9],[2.35,.8],[-2.35,.8]].map(([w,k])=>{const g=[tint(limb(.060,.048,.22,10).rotateX(-1.05).translate(0,.02,.12),POLVO),tint(limb(.048,.030,.20,10).rotateX(-1.9).translate(0,-.09,.31),POLVO),tint(ball(.036,.036,.036,0,-.02,.50,10),PONTA)];return g.map(q=>q.scale(k,k,k).rotateY(w))})]),
  hips:tint(ball(.19,.13,.18,0,.05,0,16),POLVO),
  upper:braco(.066,.055,U),fore:braco(.055,.040,F),hand:all([tint(limb(.040,.026,.09,10),POLVO),tint(ball(.034,.034,.034,0,-.10,.01,10),PONTA)]),
  thigh:braco(.082,.068,TH,4),shin:braco(.068,.044,SH,4),shoe:all([tint(limb(.044,.028,.12,10).rotateX(-1.45).translate(0,-.01,0),POLVO),tint(ball(.040,.040,.040,0,.0,.135,10),PONTA)])
})

// `bruto`: Brutão. Four arms, three eyes, one idea.
const BR=0xe8733a,BR2=0x3fb7a8
const bruto=()=>({
  head:all([tint(ball(.165,.135,.155,0,.075,.055,18),BR),tint(ball(.150,.085,.110,0,.005,.130,16),0xf39a63),
    [[-.070,.115,.030],[0,.145,.036],[.070,.115,.030]].map(([x,y,r])=>[tint(ball(r,r*1.05,r*.6,x,y,.190,12),0xfffbe6,.35),tint(ball(r*.45,r*.6,r*.3,x,y-.004,.190+r*.52,8),0x1d1216)]),
    tint(block(.215,.024,.05,0,.176,.170).rotateX(0),0xa9471b),tint(block(.140,.030,.03,0,-.008,.222),0x4a1a12),both(s=>tint(new T.ConeGeometry(.021,.075,8).translate(s*.058,.026,.232),0xfff6da)),
    both(s=>[tint(new T.ConeGeometry(.045,.17,10).rotateZ(s*-1.05).translate(s*.205,.155,.02),0xf5e6c0),tint(ring(.040,.012,12).rotateY(Math.PI/2).rotateZ(s*-1.05+Math.PI/2).translate(s*.150,.120,.02),0xa9471b)])]),
  hair:all([-2,-1,0,1,2].map(i=>tint(new T.ConeGeometry(.028-.004*Math.abs(i),.10-.012*Math.abs(i),7).rotateX(-.5).translate(i*.030,.215-.010*Math.abs(i),-.015),BR2))),
  torso:all([tint(ball(.335,.265,.250,0,.335,-.01,22),BR),tint(ball(.255,.225,.225,0,.10,.03,20),BR),tint(ball(.195,.200,.120,0,.115,.150,18),0xf39a63),both(s=>tint(ball(.120,.090,.060,s*.105,.350,.205,14),0xf08a4e)),
    both(s=>[tint(ball(.130,.105,.140,s*.285,.435,-.01,16),BR2),tint(new T.ConeGeometry(.032,.10,8).rotateZ(s*-.7).translate(s*.355,.530,-.01),0xf5e6c0)]),
    tint(block(.09,.62,.03).rotateZ(.62).translate(0,.24,.262),0x5a3a2a),tint(rod(.052,.052,.03,16).rotateX(Math.PI/2).translate(.03,.265,.290),0xffd23f),
    // The other pair, held out in front.
    both(s=>[tint(limb(.068,.060,.23,12).rotateZ(s*.85).rotateX(-.25).translate(s*.255,.215,.05),BR),tint(limb(.064,.074,.20,12).rotateX(-1.45).translate(s*.425,.065,.11),BR),tint(rod(.080,.080,.06,14).rotateX(Math.PI/2).translate(s*.425,.085,.27),BR2),tint(ball(.088,.080,.092,s*.420,.085,.360,14),BR)])]),
  hips:all([tint(ball(.225,.150,.195,0,0,0,18),0x6b4630),tint(ring(.208,.030,22).rotateX(Math.PI/2).scale(1,1,.88).translate(0,.085,0),0xffd23f),tint(chapa([[-.09,.02],[.09,.02],[.06,-.20],[-.05,-.17]],.02).translate(0,0,.185),0x6b4630)]),
  upper:tint(limb(.098,.086,U,12),BR),fore:all([tint(limb(.090,.112,F,12),BR),tint(rod(.118,.112,.09,16).translate(0,-.15,0),BR2)]),
  hand:all([tint(ball(.128,.118,.122,0,-.07,0,16),BR),both(s=>tint(ball(.036,.036,.030,s*.045,-.115,.092,8),0xf39a63))]),
  thigh:tint(limb(.128,.108,TH,14),0x6b4630),shin:all([tint(limb(.106,.110,SH,14),BR),tint(rod(.116,.126,.10,14).translate(0,-.36,0),BR2)]),
  shoe:all([tint(ball(.120,.070,.165,0,-.005,.045,14),BR),[-1,0,1].map(i=>tint(ball(.034,.030,.034,i*.058,-.018,.190,8),0xf5e6c0))])
})

// `apagao`: Apagão, who drinks the light of whole streets. A dark suit with
// the current running in it.
const LUZ=0x59d6ff,ESC=0x1b1f3d
const risca=(pts,w=.016)=>{const l=[];for(let i=1;i<pts.length;i++){const [a,b]=[new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])],d=b.clone().sub(a),g=new T.CylinderGeometry(w,w,d.length()+w,6).translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate(a.x,a.y,a.z);l.push(tint(g,LUZ,1.3))}return l}
const apagao=()=>({
  head:all([tint(ball(.128,.150,.135,0,.16,.005,20),ESC),tint(ball(.100,.105,.075,0,.145,.062,16),0x2a3060),tint(rod(.05,.06,.08).translate(0,.03,0),ESC),
    both(s=>tint(chapa([[0,0],[.066,.024],[.058,-.022],[.012,-.026]],.012).scale(s,1,1).rotateY(s*.34).translate(s*.018,.176,.140),0xf4fdff,1.5)),risca([[-.05,.088,.128],[-.025,.076,.134],[0,.088,.137],[.025,.076,.134],[.05,.088,.128]],.0065)]),
  hair:all([[0,.36,-.02,0,.18],[-.075,.33,-.02,.34,.15],[.075,.33,-.02,-.34,.15],[-.12,.26,-.03,.75,.12],[.12,.26,-.03,-.75,.12],[0,.31,-.10,0,.13]].map(([x,y,z,r,h])=>tint(new T.ConeGeometry(.036,h,6).rotateZ(r).translate(x,y,z),LUZ,1.1))),
  torso:all([tint(ball(.225,.155,.140,0,.385,0,20),ESC),tint(new T.CylinderGeometry(.205,.140,.34,18).scale(1,1,.66).translate(0,.205,0),ESC),both(s=>tint(ball(.095,.070,.055,s*.095,.375,.098,14),0x272d5c)),
    risca([[.02,.44,.150],[-.055,.335,.158],[.035,.315,.156],[-.03,.17,.118]],.017),both(s=>[tint(ball(.088,.080,.088,s*.222,.425,0,14),0x2f387a),tint(new T.ConeGeometry(.030,.12,8).rotateZ(s*-.95).translate(s*.315,.475,0),LUZ,1.0)]),
    tint(rod(.030,.034,.10,8).translate(-.075,.30,-.140),0x3b4588),tint(rod(.030,.034,.10,8).translate(.075,.30,-.140),0x3b4588),both(s=>tint(ball(.030,.030,.030,s*.075,.365,-.140,8),LUZ,1.2))]),
  hips:all([tint(ball(.150,.115,.118,0,0,0,16),ESC),tint(ring(.142,.022,20).rotateX(Math.PI/2).scale(1,1,.80).translate(0,.065,0),0x3b4588),tint(ball(.034,.034,.02,0,.065,.120,10),LUZ,1.2)]),
  upper:tint(limb(.066,.054,U,12),ESC),fore:all([tint(limb(.056,.060,F,12),0x2f387a),both(s=>tint(ring(.060,.011,14).rotateX(Math.PI/2).translate(0,-.11-.05*s,0),LUZ,1.2))]),hand:all([tint(ball(.062,.066,.058,0,-.055,0,14),ESC),tint(ball(.040,.030,.030,0,-.075,.040,10),LUZ,1.4)]),
  thigh:tint(limb(.092,.070,TH,14),ESC),shin:all([tint(limb(.070,.062,SH,14),0x2f387a),tint(ring(.068,.011,14).rotateX(Math.PI/2).translate(0,-.12,0),LUZ,1.2)]),shoe:all([tint(ball(.064,.056,.125,0,-.008,.040,14),ESC),tint(ball(.066,.020,.128,0,-.042,.040,14),LUZ,1.1)])
})

// `vespa`: Rainha Vespa, crowned, winged, and with a sting in her tail.
const AM=0xffc21f,PT=0x241a26
const asa=(w,l)=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(w*.9,l*.25,w*1.15,l*.85,w*.45,l);s.bezierCurveTo(-w*.1,l*1.02,-w*.35,l*.5,0,0);return new T.ExtrudeGeometry(s,{depth:.010,bevelEnabled:false,curveSegments:14}).translate(0,0,-.005)}
const vespa=()=>({
  head:all([tint(ball(.122,.140,.125,0,.16,.005,20),0xe9b08c),tint(ball(.128,.130,.130,0,.185,-.018,18),PT),tint(rod(.042,.05,.08).translate(0,.03,0),0xe9b08c),
    both(s=>[tint(ball(.056,.044,.030,0,0,0,14).rotateZ(s*.30).rotateY(s*.30).translate(s*.056,.180,.110),0xff8a1c,.95),tint(ball(.016,.013,.010,s*.070,.196,.142,8),0xffffff,1)]),tint(ball(.034,.011,.014,0,.088,.118,10),0xb5243c),
    both(s=>[tint(rod(.008,.010,.20,6).translate(0,.10,0).rotateX(.42).rotateZ(s*-.38).translate(s*.050,.285,.03),PT),tint(ball(.022,.022,.022,s*.128,.462,.108,10),AM,.8)])]),
  hair:all([[-2,.10],[-1,.13],[0,.175],[1,.13],[2,.10]].map(([i,h])=>[tint(new T.ConeGeometry(.024,h,6).translate(i*.046,.270+h/2-.020*Math.abs(i),.030-.022*Math.abs(i)),0xffd95a,.35),tint(ball(.014,.014,.014,i*.046,.275+h-.020*Math.abs(i),.030-.022*Math.abs(i),8),0xff4a6a,.9)]).concat([tint(ring(.108,.018,20).rotateX(Math.PI/2).scale(1,1,.9).translate(0,.272,-.004),0xffd95a,.35)])),
  torso:all([tint(ball(.165,.130,.115,0,.39,0,18),AM),tint(new T.CylinderGeometry(.150,.088,.30,16).scale(1,1,.74).translate(0,.22,0),PT),[.13,.20,.27].map(y=>tint(ring(.102+.17*(y-.10),.014,20).rotateX(Math.PI/2).scale(1,1,.76).translate(0,y,0),AM)),
    tint(ball(.125,.060,.110,0,.475,-.01,16),0xfff3d6),both(s=>tint(ball(.070,.060,.066,s*.175,.425,0,12),AM)),
    both(s=>[tint(asa(.24,.86).scale(s,1,1).rotateZ(s*-.95).rotateY(s*.42).translate(s*.05,.36,-.115),0xd8f3ff,.42),tint(asa(.17,.56).scale(s,1,1).rotateZ(s*-1.75).rotateY(s*.42).translate(s*.05,.28,-.115),0xc4e8ff,.42)])]),
  hips:all([tint(ball(.128,.095,.108,0,.02,0,16),PT),[[-.075,-.13,.115,AM],[-.150,-.235,.128,PT],[-.245,-.335,.118,AM],[-.330,-.425,.092,PT],[-.395,-.495,.060,AM]].map(([y,z,r,c])=>tint(ball(r,r*.80,r*.86,0,y+.02,z,16),c)),tint(new T.ConeGeometry(.026,.20,8).rotateX(-2.35).translate(0,-.455,-.600),0xf6f1e4)]),
  upper:tint(limb(.046,.040,U,12),PT),fore:all([tint(limb(.044,.050,F,12),AM),tint(ring(.052,.012,14).rotateX(Math.PI/2).translate(0,-.06,0),PT)]),hand:tint(ball(.044,.058,.040,0,-.05,0,12),PT),
  thigh:all([tint(limb(.076,.058,TH,14),PT),tint(ring(.070,.013,16).rotateX(Math.PI/2).translate(0,-.14,0),AM)]),shin:tint(limb(.058,.046,SH,14),AM),shoe:all([tint(ball(.048,.045,.112,0,-.008,.040,12),PT),tint(rod(.012,.008,.055,6).translate(0,-.03,-.05),PT)])
})

// `fantasma`: a cape with a grin over it. Where there is one there are three.
const fantasma=()=>{
  const capa=(()=>{const g=new T.CylinderGeometry(.215,.52,1.06,30,8,true,.62+Math.PI/2*0,6.283-1.24),p=g.attributes.position
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(.53-y)/1.06,a=Math.atan2(x,z),q=1+.10*k*Math.sin(a*9)+.05*k*Math.sin(a*4+1);p.setXYZ(i,x*q,y-.53+(k>.95?.05*Math.sin(a*11):0),z*q*.86-.05*k)}
    g.computeVertexNormals();return g})()
  const dentro=capa.clone().scale(.955,1,.955);{const i=dentro.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}dentro.computeVertexNormals()}
  return {
    head:all([tint(ball(.128,.160,.100,0,.155,.045,22),0xfaf6ec,.10),tint(ball(.150,.175,.150,0,.185,-.035,20),0x3a1d5c),
      both(s=>[tint(ball(.040,.052,.020,0,0,0,14).rotateZ(s*-.35).translate(s*.050,.190,.130),0x17101f),tint(ball(.012,.016,.008,s*.052,.196,.150,8),0xc9ff5a,1.4),tint(chapa([[0,0],[.060,.030],[.058,.018],[.004,-.012]],.008).scale(s,1,1).translate(s*.020,.262,.112),0x17101f)]),
      tint(new T.TorusGeometry(.070,.0125,6,18,2.5).rotateZ(Math.PI+.32).translate(0,.120,.130),0x17101f),both(s=>tint(ball(.024,.020,.010,s*.088,.115,.118,10),0xff9fb4)),tint(rod(.05,.06,.08).translate(0,.02,0),0x17101f)]),
    hair:all([tint(new T.CylinderGeometry(.128,.136,.24,24).translate(0,.44,-.03),0x2a1642),tint(new T.CylinderGeometry(.232,.236,.022,28).translate(0,.322,-.03),0x2a1642),tint(new T.CylinderGeometry(.138,.140,.052,24).translate(0,.358,-.03),0xc9ff5a,.55)]),
    torso:all([tint(ball(.175,.130,.115,0,.39,0,18),0x3a1d5c),tint(new T.CylinderGeometry(.160,.130,.34,16).scale(1,1,.70).translate(0,.20,0),0xf4efe2),both(s=>tint(chapa([[0,0],[.12,0],[.10,-.30],[.02,-.30]],.014).scale(s,1,1).translate(s*.018,.37,.118),0x3a1d5c)),
      both(s=>tint(chapa([[0,0],[.066,.036],[.066,-.036]],.016).scale(s,1,1).translate(0,.405,.132),0xc9ff5a,.55)),tint(capa.clone().translate(0,.475,-.02),0x4c2478),tint(dentro.translate(0,.475,-.02),0xc9ff5a,.20),
      both(s=>tint(chapa([[0,0],[.17,.13],[.19,-.02],[.05,-.05]],.012).scale(s,1,1).rotateY(s*.5).translate(s*.05,.45,.03),0x4c2478))]),
    hips:tint(ball(.135,.105,.110,0,0,0,16),0x2a1642),
    upper:tint(limb(.054,.048,U,12),0x3a1d5c),fore:all([tint(limb(.048,.052,F,12),0x3a1d5c),tint(rod(.056,.056,.04,14).translate(0,-F+.03,0),0xf4efe2)]),hand:all([tint(ball(.048,.054,.040,0,-.05,0,12),0xfaf6ec,.12),[-.026,0,.026].map(x=>tint(ball(.013,.040,.013,x,-.105,.004,8),0xfaf6ec,.12))]),
    thigh:tint(limb(.072,.058,TH,12),0x2a1642),shin:tint(limb(.058,.048,SH,12),0x2a1642),shoe:all([tint(ball(.052,.046,.120,0,-.008,.045,12),0x17101f),tint(new T.ConeGeometry(.022,.07,8).rotateX(.6).translate(0,.018,.160),0x17101f)])
  }
}
// The cow. There is always a cow.
export function vaca(){
  const B=0xfbf8f0,N=0x23202a,R=0xf0a2a8
  const mancha=(x,y,z,r)=>tint(ball(r,r*.82,r*1.1,x,y,z,12),N)
  return all([tint(ball(.36,.34,.62,0,1.02,0,22),B),mancha(.20,1.14,.22,.215),mancha(-.22,1.06,-.12,.225),mancha(.18,.98,-.38,.20),mancha(-.12,1.22,.36,.15),
    tint(limb(.20,.17,.34,14).rotateX(2.35).translate(0,1.16,.48),B),tint(ball(.185,.195,.235,0,1.50,.80,18),B),tint(ball(.150,.120,.140,0,1.41,1.00,16),R),both(q=>[tint(ball(.022,.026,.014,q*.055,1.44,1.130,8),0x7a3a44),tint(ball(.048,.060,.030,q*.105,1.575,.965,12),0x15121a),tint(ball(.016,.018,.010,q*.112,1.595,.993,6),0xffffff,1),
      tint(ball(.115,.050,.030,0,0,0,10).rotateZ(q*-.25).translate(q*.260,1.585,.74),q>0?N:B),tint(new T.ConeGeometry(.036,.16,8).rotateZ(q*-.65).translate(q*.135,1.735,.74),0xe9dcb4)]),tint(ball(.095,.07,.08,0,1.70,.80,10),N),
    [[.19,.36],[-.19,.36],[.19,-.40],[-.19,-.40]].map(([x,z])=>[tint(limb(.095,.070,.74,12).translate(x,.86,z),B),tint(rod(.080,.092,.12,12).translate(x,.08,z),N)]),
    tint(ball(.15,.11,.15,0,.70,-.22,14),R),both(q=>tint(rod(.022,.016,.08,8).translate(q*.05,.60,-.20),R)),tint(limb(.024,.018,.56,8).rotateX(.28).translate(0,1.16,-.60),B),tint(ball(.055,.095,.055,0,.60,-.78,10),N),
    tint(ring(.190,.024,20).rotateX(1.05).translate(0,1.24,.62),0xd8322a),tint(rod(.040,.070,.10,12).translate(0,1.08,.78),0xffc62e,.3)])
}
// `magnetao`: Magnetão, who has all that is made of iron come to him. A great
// red horseshoe over a small head, a moustache of steel, coils round his arms.
const RM=0xd8322a,ACO=0xc4ccd6,FER=0x2c313d,COBRE=0xe0893a
// A horseshoe, its two ends up: red, tipped with bare steel.
const ima=(R,t,h,k=.62)=>[tint(new T.TorusGeometry(R,t,12,20,Math.PI).rotateZ(Math.PI).scale(1,1,k),RM,.10),both(s=>[tint(new T.CylinderGeometry(t,t,h,14).scale(1,1,k).translate(s*R,h/2,0),RM,.10),tint(new T.CylinderGeometry(t*1.03,t*1.03,h*.55,14).scale(1,1,k).translate(s*R,h*1.27,0),ACO,.16)])]
const magnetao=()=>({
  head:all([tint(ball(.135,.140,.135,0,.15,0,20),0xe2a27c),tint(ball(.142,.105,.142,0,.215,-.012,18),FER),tint(rod(.075,.085,.08).translate(0,.02,0),0xe2a27c),tint(ball(.036,.034,.040,0,.140,.138,12),0xf0b48c),
    both(s=>[tint(chapa([[0,0],[.070,.030],[.066,-.018],[.010,-.026]],.014).scale(s,1,1).rotateY(s*.30).translate(s*.020,.180,.128),0xfff2a0,1.3),tint(chapa([[0,0],[.090,.046],[.094,.020],[.006,-.022]],.022).scale(s,1,1).rotateY(s*.32).translate(s*.012,.212,.126),FER),
      // The moustache: two sickles of steel.
      tint(chapa([[0,.012],[.060,.030],[.120,.012],[.165,.066],[.150,-.018],[.085,-.044],[.004,-.030]],.030).scale(s,1,1).rotateY(s*.42).translate(s*.004,.098,.150),ACO,.20),tint(ball(.026,.036,.026,s*.140,.150,.0,10),0xe2a27c)])]),
  hair:all([all(ima(.175,.062,.17)).translate(0,.490,-.02),tint(rod(.060,.085,.07,12).translate(0,.285,-.02),FER),both(s=>tint(ball(.018,.018,.018,s*.175,.795,.0,8),0xfff2a0,1.5))]),
  torso:all([tint(ball(.300,.215,.205,0,.370,0,22),RM),tint(new T.CylinderGeometry(.255,.190,.32,18).scale(1,1,.74).translate(0,.190,0),FER),[.07,.13,.19].map(y=>tint(ring(.200+.10*(y-.05),.022,22).rotateX(Math.PI/2).scale(1,1,.78).translate(0,y,0),COBRE,.14)),
    tint(ball(.120,.120,.040,0,.365,.180,18),FER),tint(chapa([[.026,.092],[-.050,-.006],[-.006,-.006],[-.030,-.092],[.054,.020],[.008,.020]],.020).translate(0,.365,.222),0xffcf2e,.75),
    both(s=>[tint(ball(.135,.118,.130,s*.285,.440,0,16),FER),tint(rod(.052,.052,.10,6).rotateZ(Math.PI/2).translate(s*.405,.455,0),ACO,.1),tint(ring(.108,.018,18).rotateZ(Math.PI/2).translate(s*.320,.440,0),COBRE,.14)]),tint(new T.CylinderGeometry(.12,.15,.30,12).translate(0,.33,-.185),FER),tint(ring(.13,.016,18).rotateX(Math.PI/2).translate(0,.40,-.185),COBRE,.2)]),
  hips:all([tint(ball(.190,.130,.150,0,0,0,18),FER),tint(ring(.182,.028,22).rotateX(Math.PI/2).scale(1,1,.82).translate(0,.070,0),0xffcf2e,.18),tint(ball(.050,.050,.026,0,.070,.150,12),ACO,.2)]),
  upper:tint(limb(.092,.076,U,14),0xe2a27c),fore:all([tint(limb(.082,.092,F,14),FER),[.06,.115,.17].map(y=>tint(ring(.094,.017,16).rotateX(Math.PI/2).translate(0,-y,0),COBRE,.16))]),
  hand:all([tint(ball(.082,.070,.078,0,-.030,0,14),FER),all(ima(.066,.030,.060,.9)).rotateZ(Math.PI).translate(0,-.120,.010)]),
  thigh:tint(limb(.118,.092,TH,14),FER),shin:all([tint(limb(.092,.088,SH,14),RM),tint(ring(.098,.018,16).rotateX(Math.PI/2).translate(0,-.10,0),ACO,.12)]),shoe:all([tint(ball(.090,.068,.150,0,.004,.045,14),FER),tint(ball(.084,.050,.070,0,-.006,.150,12),ACO,.16)])
})

// `nevasca`: Dona Nevasca, who thinks every city is better frozen. Her hair is
// served in a swirl, her skirt ends in icicles, and she never takes her skates off.
const NV=0xeaf6ff,GE=0x7fc8f4,AZ=0x2f6fb8,LL=0x5b3fa0
const nevasca=()=>{
  const saia=(()=>{const g=new T.CylinderGeometry(.120,.40,.60,40,6,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(.30-y)/.60,a=Math.atan2(x,z),q=1+.09*k*Math.sin(a*10);p.setXYZ(i,x*q,y-.30-(k>.98?.085*Math.abs(Math.sin(a*5)):0),z*q*.92)}g.computeVertexNormals();return g})()
  const forro=saia.clone().scale(.965,1,.965);{const i=forro.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}forro.computeVertexNormals()}
  return {
    head:all([tint(ball(.122,.142,.125,0,.16,.005,20),0xcfe6f6),tint(rod(.040,.050,.08).translate(0,.03,0),0xcfe6f6),
      both(s=>[tint(ball(.036,.030,.016,0,0,0,14).rotateZ(s*.22).translate(s*.050,.178,.112),0xffffff,.3),tint(ball(.017,.021,.010,s*.050,.178,.126,10),0x1f8fe0,1.1),tint(chapa([[0,0],[.066,.026],[.070,.012],[.004,-.012]],.010).scale(s,1,1).rotateY(s*.3).translate(s*.020,.206,.122),AZ),tint(ball(.026,.016,.010,s*.068,.118,.108,10),0xe7a8d4)]),
      tint(ball(.030,.014,.014,0,.088,.118,10),LL,.2),both(s=>tint(new T.ConeGeometry(.012,.07,6).rotateX(Math.PI).translate(s*.118,.100,.010),GE,.9)),tint(ball(.016,.016,.018,0,.135,.130,8),0xd9ecf8)]),
    // Three turns of it, each smaller, and a curl on top; five icicles for a crown.
    hair:all([
      [[.262,.150,.085],[.345,.120,.075],[.418,.086,.062],[.478,.052,.048]].map(([y,r,t],i)=>tint(new T.TorusGeometry(r*.72,t*.86,10,24).rotateX(Math.PI/2+.08*(i%2?1:-1)).translate(.006*i,y,-.028),i%2?0xdff1ff:NV,.12)),
      tint(ball(.118,.10,.115,0,.255,-.034,16),NV,.10),tint(new T.ConeGeometry(.034,.12,8).rotateZ(-.5).translate(.030,.552,-.028),NV,.12),both(s=>tint(ball(.050,.090,.050,s*.108,.150,-.045,12),0xdff1ff,.1)),
      [-2,-1,0,1,2].map(i=>{const k=Math.abs(i),h=.175-.045*k;return tint(new T.ConeGeometry(.017,h,6).translate(i*.044,.285+h/2,.092-.018*k),GE,.95)})]),
    torso:all([tint(ball(.155,.125,.112,0,.39,0,18),AZ),tint(new T.CylinderGeometry(.142,.086,.30,16).scale(1,1,.76).translate(0,.22,0),AZ),[.36,.29,.22].map(y=>tint(ball(.016,.016,.010,0,y,.122-.10*(.36-y),8),NV,.6)),
      // The collar: a boa of snow.
      Array.from({length:11},(_,i)=>{const a=i/11*6.283;return tint(ball(.062,.056,.062,.150*Math.sin(a),.478+.012*Math.cos(a*3),.118*Math.cos(a),10),NV,.10)}),both(s=>tint(ball(.070,.062,.066,s*.172,.425,0,12),AZ))]),
    hips:all([tint(ball(.120,.090,.105,0,.02,0,16),AZ),tint(ring(.108,.018,20).rotateX(Math.PI/2).scale(1,1,.86).translate(0,.075,0),NV,.2),tint(saia.clone().translate(0,.070,0),0x4f97d8),tint(forro.translate(0,.070,0),0xbfe4ff,.10),
      Array.from({length:10},(_,i)=>{const a=(i+.5)/10*6.283;return tint(new T.ConeGeometry(.020,.13,6).rotateX(Math.PI).translate(.400*Math.sin(a),-.590,.368*Math.cos(a)),GE,.8)}),Array.from({length:8},(_,i)=>{const a=i/8*6.283+.2,k=.30+.42*((i*3)%5)/5;return tint(ball(.017,.017,.010,(.120+.28*k)*1.04*Math.sin(a),.07-.60*k,(.120+.28*k)*.97*Math.cos(a),6),NV,.7)})]),
    upper:tint(limb(.046,.040,U,12),AZ),fore:all([tint(limb(.044,.040,F,12),NV,.06),tint(ball(.066,.040,.066,0,-.012,0,12),NV,.10)]),hand:tint(ball(.040,.058,.036,0,-.05,0,12),NV,.08),
    thigh:tint(limb(.070,.054,TH,12),0xbfe4ff),shin:tint(limb(.054,.046,SH,12),NV,.05),shoe:all([tint(ball(.050,.050,.108,0,.004,.035,12),NV,.06),tint(block(.012,.030,.250,0,-.062,.040),ACO,.35),tint(block(.010,.034,.014,0,-.042,-.030),ACO,.2),tint(block(.010,.034,.014,0,-.042,.095),ACO,.2)])
  }
}
// `rei`: Rei Sucata, king of all that is thrown away. The front of a car for
// a face, a boiler for a belly with the fire in it, tyres for shoulders, a
// tarpaulin for a robe; and a crown of pipes and tail lights.
const FR=0xa9532f,FR2=0x7b3b26,OU=0xf2b233,LA=0x2a8791,FG=0xff6a22,LO=0xa32031
const rei=()=>{
  const manto=(()=>{const g=new T.CylinderGeometry(.33,.60,1.12,22,5,true,Math.PI*.60,Math.PI*.80),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(.56-y)/1.12,a=Math.atan2(x,z),q=1+.10*k*Math.sin(a*11);p.setXYZ(i,x*q,y-(k>.98?.07*Math.abs(Math.sin(a*7)):0),z*q*.82-.02)}g.computeVertexNormals();return g})()
  const forro=manto.clone().scale(.975,1,.975);{const i=forro.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}forro.computeVertexNormals()}
  const mola=(r,l,n,c)=>Array.from({length:n},(_,i)=>tint(ring(r,.021,16).rotateX(Math.PI/2+.12).translate(0,-l*(i+.5)/n,0),c,.14))
  const parafuso=(x,y,z,r=.020)=>tint(ball(r,r,r*.7,x,y,z,8),ACO,.18)
  return {
    head:all([
      // Bonnet, grille and bumper; the headlights look down at you.
      tint(block(.40,.12,.26,0,.245,-.005).rotateX(-.05),LA),tint(block(.34,.028,.20,0,.312,-.02),LA),tint(block(.40,.12,.20,0,.155,-.02),FER),
      Array.from({length:9},(_,i)=>tint(block(.012,.085,.02,-.128+i*.032,.150,.098),ACO,.22)),tint(block(.32,.016,.03,0,.196,.100),ACO,.25),
      both(s=>[tint(rod(.072,.072,.05,20).rotateX(Math.PI/2).translate(s*.128,.232,.118),ACO,.25),tint(ball(.056,.056,.030,s*.128,.232,.142,16),0xffe9a0,1.25),tint(ball(.021,.021,.014,s*.116,.224,.168,10),0xc2281a,.9),
        tint(chapa([[0,0],[.150,.066],[.158,.026],[.008,-.034]],.030).scale(s,1,1).translate(s*.040,.268,.158),FR)]),
      tint(block(.44,.062,.08,0,.066,.080),ACO,.20),tint(block(.36,.05,.18,0,.060,-.02),FER),
      Array.from({length:6},(_,i)=>tint(new T.ConeGeometry(.020,.062,6).translate(-.150+i*.060,.122,.108),0xf4ead2,.12)),both(s=>parafuso(s*.195,.066,.122)),tint(rod(.075,.095,.09,12).translate(0,.0,-.01),FER)]),
    hair:all([
      tint(rod(.165,.150,.072,22).translate(0,.355,-.02),OU,.30),tint(ring(.158,.020,24).rotateX(Math.PI/2).translate(0,.322,-.02),FR2),
      Array.from({length:7},(_,i)=>{const a=(i-3)*.86,h=[.10,.15,.12,.23,.12,.15,.10][i],x=Math.sin(a)*.145,z=Math.cos(a)*.145-.02;return [tint(rod(.021,.028,h,10).translate(x,.385+h/2,z),OU,.30),tint(ring(.025,.008,12).rotateX(Math.PI/2).translate(x,.385+h*.80,z),ACO,.2),tint(ball(.030,.034,.030,x,.395+h,z,10),i===3?0xff3b30:i%2?0x59d6ff:0xffd23f,1.35)]}),
      Array.from({length:10},(_,i)=>{const a=(i+.5)/10*6.283;return tint(block(.044,.044,.026).rotateY(a).translate(Math.sin(a)*.170,.357,Math.cos(a)*.170-.02),OU,.26)})]),
    torso:all([
      tint(ball(.300,.300,.250,0,.225,0,24),FR),tint(rod(.245,.262,.24,22).scale(1,1,.84).translate(0,.36,0),FR),[.10,.345].map(y=>tint(ring(y<.2?.276:.268,.022,28).rotateX(Math.PI/2).scale(1,1,.85).translate(0,y,0),FR2)),
      Array.from({length:14},(_,i)=>{const a=i/14*6.283;return parafuso(Math.sin(a)*.290,.345,Math.cos(a)*.246,.016)}),
      // The furnace: its door, the fire, and the bars across it.
      tint(ring(.132,.030,26).translate(0,.205,.232),OU,.24),tint(rod(.128,.128,.03,26).rotateX(Math.PI/2).translate(0,.205,.226),FG,1.5),tint(ball(.080,.080,.022,0,.190,.240,18),0xffd45a,1.7),
      [-2,-1,0,1,2].map(i=>tint(block(.015,.25*Math.cos(i*.42),.022,i*.048,.205,.256),FER)),tint(block(.27,.018,.024,0,.205,.258),FER),
      // A gauge, always in the red; a patch riveted on.
      tint(rod(.044,.044,.03,18).rotateX(Math.PI/2).translate(.165,.405,.205),ACO,.3),tint(rod(.036,.036,.034,18).rotateX(Math.PI/2).translate(.165,.405,.206),0xfffbef,.5),tint(block(.006,.034,.006).rotateZ(-.9).translate(.173,.412,.226),0xd8322a,.6),
      tint(block(.13,.09,.02).rotateZ(.12).rotateY(-.42).translate(-.150,.400,.200),LA),
      both(s=>[tint(new T.TorusGeometry(.112,.062,12,22).rotateY(Math.PI/2).rotateZ(s*-.30).translate(s*.300,.440,0),0x1f2126),tint(rod(.074,.074,.10,16).rotateZ(Math.PI/2-s*.30).translate(s*.318,.446,0),ACO,.22),tint(ball(.030,.030,.030,s*.372,.464,0,10),OU,.3),
        tint(rod(.042,.050,.46,12).rotateX(-.22).translate(s*.130,.600,-.205),FER),tint(ring(.046,.012,14).rotateX(Math.PI/2-.22).translate(s*.130,.800,-.250),ACO,.2),tint(ball(.036,.055,.036,s*.130,.845,-.262,10),FG,1.5)]),
      tint(manto.clone().translate(0,-.110,-.055),LO),tint(forro.translate(0,-.110,-.055),0x5e1220),tint(new T.TorusGeometry(.262,.062,8,18,Math.PI*1.15).rotateX(Math.PI/2).rotateY(Math.PI*1.075).translate(0,.478,-.035),0xe9e2d0)]),
    hips:all([tint(rod(.215,.180,.17,18).scale(1,1,.84).translate(0,.0,0),FER),tint(ring(.212,.030,26).rotateX(Math.PI/2).scale(1,1,.86).translate(0,.066,0),0x1f2126),tint(rod(.082,.082,.04,20).rotateX(Math.PI/2).translate(0,.060,.190),ACO,.25),tint(ring(.056,.012,18).translate(0,.060,.214),OU,.3),tint(ball(.024,.024,.018,0,.060,.216,10),OU,.4),
      both(s=>[tint(block(.105,.062,.012).rotateZ(s*.10).translate(s*.125,-.075,.158),s>0?0xf2c21f:0xe9ecef),tint(block(.070,.020,.014).rotateZ(s*.10).translate(s*.125,-.075,.160),FER)])]),
    upper:all([tint(rod(.040,.040,U,12).translate(0,-U/2,0),ACO,.16),mola(.066,U,5,OU),tint(ball(.080,.076,.080,0,0,0,14),FER)]),
    fore:all([tint(rod(.090,.122,F-.01,18).translate(0,-F/2,0),FR),tint(ring(.108,.022,18).rotateX(Math.PI/2).translate(0,-F+.045,0),FER),tint(ring(.096,.016,18).rotateX(Math.PI/2).translate(0,-.055,0),OU,.24),tint(ball(.090,.080,.090,0,0,0,14),FER),Array.from({length:4},(_,i)=>{const a=i*1.571+.785;return tint(rod(.014,.014,.15,6).translate(Math.sin(a)*.118,-F/2,Math.cos(a)*.118),ACO,.2)})]),
    hand:all([tint(block(.235,.150,.215,0,-.085,0),FER),tint(block(.250,.050,.230,0,-.030,0),FR2),[-1,0,1].map(i=>[tint(rod(.034,.034,.05,6).rotateX(Math.PI/2).translate(i*.072,-.100,.120),ACO,.25),tint(new T.ConeGeometry(.026,.060,6).rotateX(Math.PI/2).translate(i*.072,-.100,.165),0xf4ead2,.15)]),tint(block(.250,.026,.230,0,-.160,0),ACO,.12)]),
    thigh:all([tint(limb(.090,.074,TH,14),FER),both(s=>tint(rod(.020,.020,TH-.06,8).translate(s*.082,-TH/2,.02),ACO,.2))]),
    shin:all([tint(rod(.100,.142,SH-.03,18).translate(0,-SH/2+.01,0),LA),[.10,.22,.34].map((y,i)=>tint(ring(.108+.014*i,.018,18).rotateX(Math.PI/2).translate(0,-y,0),i%2?OU:FER,i%2?.2:0)),tint(ball(.102,.086,.106,0,-.01,.02,14),OU,.22)]),
    shoe:all([tint(block(.255,.105,.340,0,.010,.050),FER),tint(block(.262,.066,.130,0,.004,.180),ACO,.18),tint(block(.270,.030,.360,0,-.046,.050),0x1f2126)])
  }
}
// What two of them bring down: a car pressed into a cube, and a tooth of ice.
export const cubo=()=>all([tint(block(1.25,1.15,1.25,0,.575,0),0x9aa3ad),[[0xd8322a,.16],[0xf2c21f,.44],[0x2f7fd8,.72],[0x2f8f55,.98]].map(([c,y],i)=>[tint(block(1.31,.17,1.31,.02*(i%2?1:-1),y,.02*(i%3-1)),c),tint(block(.34,.12,.06,.30*(i%2?1:-1),y+.02,.67),0x23262d),tint(block(.06,.12,.40,.67,y-.02,.22*(i%2?-1:1)),0x23262d)]),
  tint(rod(.17,.17,.12,14).rotateX(Math.PI/2).translate(.34,.80,.66),0x17171a),tint(rod(.08,.08,.14,12).rotateX(Math.PI/2).translate(.34,.80,.66),0xc4ccd6),tint(ball(.10,.10,.05,-.38,.30,.66,10),0xfff1c8,.9)])
export const ponta=()=>all([[0,0,.34,1.9,0,0],[.30,.10,.20,1.15,.18,-.30],[-.28,.14,.18,1.0,-.10,.34],[.05,-.30,.17,.85,-.30,-.05]].map(([x,z,r,h,a,b],i)=>tint(new T.ConeGeometry(r,h,5).rotateY(i*1.3).translate(0,h/2-.08,0).rotateX(a).rotateZ(b).translate(x,0,z),i%2?0xbfe6ff:0x8fd0f8,.34)))
export const bichos={verde,polvo,bruto,apagao,vespa,fantasma,magnetao,nevasca,rei}

// The saucer: a hull turned on a lathe, a dome with somebody in it, lamps
// round the rim, and the lens the beam comes out of. About ten metres across.
export function nave(){
  const v=(x,y)=>new T.Vector2(x,y),turn=(pts,n=56)=>new T.LatheGeometry(pts.map(p=>v(...p)),n)
  const casco=all([tint(turn([[0,-.95],[1.35,-.95],[1.55,-.82],[1.75,-.80],[3.1,-.42],[4.55,-.06],[4.80,.06]]),0x8d9bb8),tint(turn([[4.80,.06],[4.92,.16],[4.80,.28],[4.62,.32]]),0xffc62e,.25),tint(turn([[4.62,.32],[3.3,.66],[2.35,.96],[2.10,1.10],[2.02,1.12]]),0xc9d4ea),
    tint(turn([[2.10,1.08],[2.20,1.18],[2.10,1.28],[1.92,1.28]]),0x8450dc),tint(turn([[1.95,1.20],[0,1.20]]),0x3b3566),
    Array.from({length:12},(_,i)=>{const w=i/12*6.283;return tint(block(.10,.04,1.25,0,0,0).rotateX(.262).translate(0,.62,3.45).rotateY(w),0xa4b2cf)}),
    Array.from({length:3},(_,i)=>{const w=i/3*6.283+.5;return [tint(rod(.16,.12,.85,12).rotateX(-.35).translate(0,-.95,2.2).rotateY(w),0x6f7c98),tint(ball(.30,.13,.30,0,-1.36,2.36,14).rotateY(w),0x8450dc)]}),
    tint(turn([[1.32,-.96],[1.20,-1.10],[.95,-1.12],[.90,-1.02]],36),0x8450dc),tint(ball(.92,.16,.92,0,-1.02,0,26),0xc9ff8a,1.2)])
  const piloto=all([tint(ball(.50,.45,.45,0,2.02,.05,20),0x7bd84f),tint(ball(.58,.48,.52,0,2.24,0,20),0x7bd84f),both(s=>[tint(ball(.19,.25,.10,0,0,0,14).rotateZ(s*-.42).rotateY(s*.36).translate(s*.235,2.12,.42),0x11131f),tint(ball(.055,.065,.03,s*.275,2.21,.53,8),0xffffff,1)]),tint(rod(.42,.60,.62,18).translate(0,1.50,0),0xc6d0e4),tint(ring(.40,.09,20).rotateX(Math.PI/2).translate(0,1.72,0),0x8450dc),
    tint(block(1.3,.10,.5,0,1.52,.95),0x5b5490),[-.4,-.13,.14,.41].map((x,i)=>tint(ball(.07,.05,.07,x,1.60,.95,8),[0xff5a5a,0xffe35a,0x5ad2ff,0x9aff6a][i],1.2))])
  const luzes=Array.from({length:12},(_,i)=>{const w=i/12*6.283+.13;return new T.Vector3(Math.sin(w)*4.42,.40,Math.cos(w)*4.42)})
  const vidro=new T.SphereGeometry(1.94,32,18,0,6.283,0,1.52).scale(1,.98,1).translate(0,1.16,0)
  return {casco,piloto,luzes,luz:tint(ball(.19,.15,.19,0,0,0,12),0xffffff,1.0),vidro}
}
