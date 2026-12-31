// The ship going by itself (index.js): what is in the way of a straight line,
// how the stick is to be held for the nose to come round to where it is going,
// and the two presses of Turbo that are the great drive.
import * as T from 'three'
const {abs,atan2,asin,max,min}=Math,clamp=(x,a,b)=>max(a,min(b,x)),Y=new T.Vector3(0,1,0)
const v=new T.Vector3(),q=new T.Quaternion(),d=new T.Vector3(),lado=new T.Vector3()

// Turbo pressed twice and held: told from one press held, and from two slow ones.
// Gives a function of (pressed now, the time in seconds): whether the great drive is asked for.
export function doisToques(janela=.42){
  let antes=false,vez=-9,vale=false
  return (aperta,t)=>{if(aperta&&!antes){vale=t-vez<janela;vez=t}else if(!aperta)vale=false;antes=aperta;return vale}
}

// From `de` to `para` in a straight line, and the balls there are: `cada(f)` calls
// f(middle, how near is too near, how far out to go round) for each. If the way
// goes through one, `para` is moved to a point outside the first of them, on the
// side the way already leans to. Gives whether it had to.
let de_=null,perto=0,O=null,OR=0
function olha(centro,R,fora){
  const ox=centro.x-de_.x,oy=centro.y-de_.y,oz=centro.z-de_.z,s=ox*d.x+oy*d.y+oz*d.z;if(s<=0||s>=perto)return
  const px=d.x*s-ox,py=d.y*s-oy,pz=d.z*s-oz;if(px*px+py*py+pz*pz>=R*R)return
  perto=s;O=centro;OR=fora;lado.set(px,py,pz)
}
export function contorna(de,para,cada){
  d.subVectors(para,de);const far=d.length()||1;d.divideScalar(far);de_=de;perto=far;O=null;cada(olha);de_=null;if(!O)return false
  // (Straight through its middle: any side will do.)
  if(lado.lengthSq()<1)lado.crossVectors(d,Y);if(lado.lengthSq()<1e-6)lado.set(1,0,0)
  para.copy(O).addScaledVector(lado.normalize(),OR);O=null;return true
}

// How the stick is to be held (x: to the right, y: up; each -1 to 1) for a nose
// turned as `giro` to come round to `rumo`, a direction; `erro`: how far off it is, in radians.
export function manche(rumo,giro,out={x:0,y:0,erro:0}){
  v.copy(rumo).normalize().applyQuaternion(q.copy(giro).invert());const ex=atan2(v.x,-v.z),ey=asin(clamp(v.y,-1,1))
  out.x=clamp(ex*1.6,-1,1);out.y=clamp(ey*1.6,-1,1);out.erro=abs(ex)+abs(ey);return out
}
