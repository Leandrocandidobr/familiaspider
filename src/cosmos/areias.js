// The land of the desert of the Earth (deserto.js): white dunes with pools of
// rain between them to the north; to the east a tableland of red rock with a
// gorge that winds into it; golden dunes to the south, as high as houses; the
// plain of the temple to the west; and in the middle of it all an oasis.
//
// Metres of the sheet (carta.js), x to the east, z to the south; nought is the
// top of the water in the pools.
import {n2,fbm2} from './ruido.js'

const {sin,cos,hypot,abs,min,max,floor,sqrt,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t
export const LAGOA={x:16,z:122,r:58},TEMPLO={x:-345,z:20},TOCA={x:-176,z:372},NINHO={x:96,z:330},MIRANTE={x:-20,z:-330}

// Dunes: long backs across the wind, a slow way up and a steep one down, `e`
// metres from one to the next and `a` high, that swell and die along their length.
export function dunas(x,z,e,a,s,giro=.52){
  const X=x*cos(giro)+z*sin(giro),Z=z*cos(giro)-x*sin(giro),w=n2(X/(e*2.6),Z/(e*1.5),s)*.85+n2(X/(e*.9),Z/(e*.7),s+1)*.16,u=X/e+w,k=u-floor(u),f=floor(u)
  const h=k<.70?passo(0,1,k/.70):(1-(k-.70)/.30)**1.25,forca=t=>clamp(.62+.85*n2(Z/(e*1.35),t*7.31,s+2),.08,1)
  // (Each back has a strength of its own, that is lost in the hollow after it.)
  return a*h*forca(f)
}
// Which way the gorge winds.
export const veia=x=>52*sin((x-196)/92)+17*sin((x-196)/34+.7)
export const FUNDO={x:640,z:veia(640),r:54}
// How far a spot is from the middle of the gorge, or of the round hall it ends in.
export function longeDaVeia(x,z){const v=veia(clamp(x,150,FUNDO.x)),i=(veia(clamp(x,150,FUNDO.x)+1)-v),d=abs(z-v)/sqrt(1+i*i);return min(x>FUNDO.x?1e3:d,hypot(x-FUNDO.x,z-FUNDO.z)-(FUNDO.r-17))}
// Up in three shelves, 0 to 1.
const degraus=t=>{t=clamp(t,0,1)*3;const f=min(2,floor(t)),r=t-f;return (f+passo(.12,.80,r)**.8)/3}
export const ALTO=86
// Rocks that stand by themselves: where, how wide, how high.
export const PENEDOS=[[-236,-96,30,44],[-262,-70,15,27],[176,196,24,37],[-452,268,38,56],[-408,300,17,30],[262,-352,26,41],[-120,214,13,22]]

// How high it is. (`longe`: what there is beyond all this: relevo.js, FINO.)
export function areias(x,z,longe=null){
  const d=hypot(x,z),w=fbm2(x/410,z/410,61,3)
  let y=8.5+w*10+fbm2(x/64,z/64,62,3)*1.5
  // Gold: low dunes about, and to the south the great ones.
  const sul=passo(150,330,z+30*n2(x/110,3,63))*passo(1150,760,z),aberto=passo(88,190,d)
  y+=dunas(x,z,74,7.5,64)*aberto*(1-.6*sul)+sul*(dunas(x,z,168,34,65,.40)*passo(.0,1,1)+4)
  // One of them is where everybody goes to see the sun set.
  {const X=(x+30)*cos(.35)+(z-560)*sin(.35),Z=(z-560)*cos(.35)-(x+30)*sin(.35),k=X<0?passo(-150,0,X)**1.15:1-passo(0,74,X);y+=58*k*passo(230,60,abs(Z+20*sin(X/60)))}
  // White, with pools: as low as the water under them.
  const b=passo(-168,-250,z+26*n2(x/70,z/70,66))*passo(-800,-690,z)*passo(470,380,abs(x+20+18*n2(z/60,1,67)))
  if(b>0){const q=-3.1+3.6*n2(x/118,z/118,68)+dunas(x,z,88,15.5,69,.30)+dunas(x,z,37,2.4,70,.55);y=mix(y,q,b)}
  // Red: the table, and the way into it.
  // (Its outline: neither round nor square, and nowhere straight; to the south a way up it.)
  const mX=(x-486)/286,mZ=(z+26)/(z>-26?318:262),mw=Math.atan2(mZ,mX),mr=(mX**4+mZ**4)**.25+.085*n2(x/88,z/88,71)+.040*n2(x/33,z/33,72)+.05*sin(mw*5+1),rampa=passo(.9,1.45,mw)*passo(2.2,1.7,mw),mesa=passo(1.02+.42*rampa,.93-.10*rampa,mr)
  if(mesa>0||x>110&&x<720&&abs(z)<330){
    const D=longeDaVeia(x,z)+6.5*n2(x/27,z/27,75)+2.2*n2(x/9,z/9,76),g=passo(112,186,x),leito=2.7+(x-200)*.002+1.0*fbm2(x/23,z/23,77,2),topo=y*.35+ALTO+5*n2(x/90,z/90,78)+fbm2(x/31,z/31,79,2)*1.8
    // A rim that goes down in shelves, both out to the sand and in to the gorge.
    const fora=mix(degraus(mesa),mesa,rampa),dentro=degraus((D-15)/27);y=mix(y,topo,fora)
    // The stream, down the middle of it, out of a pool before the hall.
    const agua=min(abs(z-veia(max(x,150))-5*sin(x/19))-1.2,hypot(x-546,z-veia(546))-8)+18*passo(534,582,x),rio=passo(4.4,-.6,agua)*passo(196,238,x)*4.7
    // (It only ever takes away: so it opens out onto the sand as wide as it is.)
    if(D<44)y=mix(y,min(y,mix(leito-rio,topo,dentro)),g)
  }
  for(const [X,Z,R,h] of PENEDOS){const r=hypot(x-X,z-Z);if(r<R*2.1){const k=(r+R*.22*n2(x/(R*.55),z/(R*.55),82))/R;y+=h*(.80*degraus((1.30-k)/.62)+.10*passo(2,1.2,k)+.10*passo(.7,.1,k))}}
  // The great pool of the oasis.
  {const l=hypot((x-LAGOA.x)*.92,z-LAGOA.z)+5*n2(x/22,z/22,80);y=mix(-3.4,y,passo(LAGOA.r-16,LAGOA.r+20,l));if(l<LAGOA.r+20)y=min(y,mix(y,3.4,passo(LAGOA.r+20,LAGOA.r,l)))}
  // Where she lives: a bowl, with a rim of sand.
  {const r=hypot(x-TOCA.x,z-TOCA.z);if(r<118){const f=passo(118,84,r);y=mix(y,7+15*passo(50,70,r)*passo(100,72,r)-1.5*passo(20,0,r),f)}}
  // And far off, tables and mountains.
  if(longe){const l=passo(780,1250,d);if(l>0)y+=longe(x,z)*l+dunas(x,z,230,30,81)*l}
  return y
}
void PI
