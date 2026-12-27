// The people of the street: nine light bodies on a small skeleton of twenty
// bones, each at two finenesses, and what they do, a row of turns for every
// moment (art/herois/povo.bin, made by scripts/herois/py/povo.py). All of it
// goes to the card once; from then on a person is a few numbers.
import * as T from 'three'
const url=new URL('../../art/herois/povo.bin',import.meta.url),NB=20
let pronto=null
export const corpos=()=>pronto??=fetch(url).then(r=>{if(!r.ok)throw Error('Povo '+r.status);return r.arrayBuffer()}).then(le).catch(e=>{pronto=null;throw e})
function le(b){
  const v=new DataView(b),h=v.getUint32(0,true),c=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),base=4+h,L=c.linhas,nomes=Object.keys(c.corpos),PASSO=4*NB+3
  // Where every bone is and how it is turned, for each body at each moment:
  // two texels a bone, its turn and what that leaves to add.
  const M=new Int16Array(b,base,L*PASSO),W=nomes.length*2*NB,tex=new Float32Array(4*W*L),R=new Float32Array(4*NB),X=new Float32Array(3*NB),pai=c.pai
  const lista=nomes.map((nome,k)=>{
    const {juntas:J,niveis}=c.corpos[nome]
    for(let r=0;r<L;r++){
      const m=r*PASSO
      for(let i=0;i<NB;i++){
        let x=M[m+4*i]/32767,y=M[m+4*i+1]/32767,z=M[m+4*i+2]/32767,w=M[m+4*i+3]/32767;const p=pai[i],j=3*i
        if(p<0){for(let a=0;a<3;a++)X[a]=J[a]+M[m+4*NB+a]/16000*J[1]}
        else{
          const a=R[4*p],b=R[4*p+1],c=R[4*p+2],d=R[4*p+3],X_=d*x+a*w+b*z-c*y,Y_=d*y-a*z+b*w+c*x,Z_=d*z+a*y-b*x+c*w,W_=d*w-a*x-b*y-c*z
          const ox=J[j]-J[3*p],oy=J[j+1]-J[3*p+1],oz=J[j+2]-J[3*p+2],tx=2*(b*oz-c*oy),ty=2*(c*ox-a*oz),tz=2*(a*oy-b*ox)
          X[j]=X[3*p]+ox+d*tx+b*tz-c*ty;X[j+1]=X[3*p+1]+oy+d*ty+c*tx-a*tz;X[j+2]=X[3*p+2]+oz+d*tz+a*ty-b*tx;x=X_;y=Y_;z=Z_;w=W_
        }
        const l=1/(Math.hypot(x,y,z,w)||1);x*=l;y*=l;z*=l;w*=l;R[4*i]=x;R[4*i+1]=y;R[4*i+2]=z;R[4*i+3]=w
        const ox=J[j],oy=J[j+1],oz=J[j+2],tx=2*(y*oz-z*oy),ty=2*(z*ox-x*oz),tz=2*(x*oy-y*ox),o=4*(r*W+k*2*NB+2*i)
        tex[o]=x;tex[o+1]=y;tex[o+2]=z;tex[o+3]=w;tex[o+4]=X[j]-(ox+w*tx+y*tz-z*ty);tex[o+5]=X[j+1]-(oy+w*ty+z*tx-x*tz);tex[o+6]=X[j+2]-(oz+w*tz+x*ty-y*tx)
      }
    }
    return {nome,k,coluna:k*2*NB,perna:J[1],cabeca:new T.Vector3(J[15],J[16],J[17]),mao:[J[39],J[40],J[41]],formas:niveis.map(([at,n,m])=>{
      let o=base+at;const pega=(A,q)=>{const a=new A(b,o,q);o+=a.byteLength;return a},g=new T.BufferGeometry(),real=a=>{const q=new Float32Array(3*n);for(let i=0;i<n;i++)for(let e=0;e<3;e++)q[3*i+e]=a[4*i+e]/14000;return q}
      g.setAttribute('position',new T.BufferAttribute(real(pega(Int16Array,4*n)),3));g.setAttribute('medida',new T.BufferAttribute(real(pega(Int16Array,4*n)),3))
      g.setAttribute('normal',new T.BufferAttribute(pega(Int8Array,4*n).slice(),4,true));g.setAttribute('osso',new T.BufferAttribute(pega(Uint8Array,4*n).slice(),4));g.setIndex(new T.BufferAttribute(pega(Uint16Array,3*m).slice(),1));return g
    })}
  })
  const ossos=new T.DataTexture(tex,W,L,T.RGBAFormat,T.FloatType);ossos.name='Povo • movimentos';ossos.needsUpdate=true
  // name: [first row, how many moments, moments a second, whether it goes round]
  const mov={};for(const n in c.movimentos){const [de,q,fps,laco]=c.movimentos[n];mov[n]={de,q,fps,laco:!!laco}}
  return {lista,ossos,mov}
}
