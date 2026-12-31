// Near the ground of a world the game is played on a flat sheet laid over it:
// x to the east, y up, z to the south, metres, from one spot of it (the
// anchor). These take a place, and a way of being turned, from the space all
// the worlds are in to that sheet and back. What is drawn bends down with the
// roundness of the world again (tinta.js, CURVA).
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),{cos,sin,acos,atan2,max,min}=Math

export function carta(){
  const A=V(0,1,0),leste=V(1,0,0),sul=V(0,0,1),meio=V(),Q=new T.Quaternion(),Qi=new T.Quaternion(),m=new T.Matrix4(),a=V(),b=V(),q=new T.Quaternion()
  let R=1,Y0=0
  return {
    get R(){return R},get Y0(){return Y0},ancora:A,
    // `dir`: which way the spot is from the middle of the world; `y0`: what height the sheet
    // calls the level of its map.
    poe(centro,raio,dir,y0=0){meio.copy(centro);R=raio;Y0=y0;A.copy(dir).normalize();leste.crossVectors(Y,A);if(leste.lengthSq()<1e-6)leste.set(1,0,0);leste.normalize();sul.crossVectors(leste,A).normalize();m.makeBasis(leste,A,sul);Q.setFromRotationMatrix(m);Qi.copy(Q).invert()},
    // The direction of a spot on the sheet, from the middle of the world.
    dir(x,z,out=V()){const d=Math.hypot(x,z),t=d/R;if(d<1e-6)return out.copy(A);const s=sin(t)/d;return out.copy(A).multiplyScalar(cos(t)).addScaledVector(leste,x*s).addScaledVector(sul,z*s)},
    // The spot under a direction.
    acha(dir,out=V()){const c=max(-1,min(1,dir.dot(A))),t=acos(c),x=dir.dot(leste),z=dir.dot(sul),l=Math.hypot(x,z)||1;return out.set(x/l*t*R,0,z/l*t*R)},
    entra(p,out=V()){a.copy(p).sub(meio);const d=a.length();a.divideScalar(d);const y=d-R+Y0;this.acha(a,out);out.y=y;return out},
    sai(p,out=V()){this.dir(p.x,p.z,out);return out.multiplyScalar(R+p.y-Y0).add(meio)},
    // How to turn what is turned so in space, to be so on the sheet, at that spot of it.
    giroEntra(x,z,out=new T.Quaternion()){this.dir(x,z,b);q.setFromUnitVectors(b,A);return out.copy(Qi).multiply(q)},
    giroSai(x,z,out=new T.Quaternion()){this.dir(x,z,b);q.setFromUnitVectors(A,b);return out.copy(q).multiply(Q)}
  }
}
