// Dust, smoke and sparks: round flat puffs, as they are drawn in comics, that
// grow, slow down and are gone.
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),um=v=>({value:v})
export function po(cena,u,{leve}={}){
  const N=leve?48:140,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3])
  const A=new T.InstancedBufferAttribute(new Float32Array(4*N),4),B=new T.InstancedBufferAttribute(new Float32Array(4*N),4),C=new T.InstancedBufferAttribute(new Float32Array(4*N),4);for(const x of [A,B,C])x.setUsage(T.DynamicDrawUsage);g.setAttribute('a',A);g.setAttribute('b',B);g.setAttribute('c',C);g.instanceCount=0
  const m=new T.Mesh(g,new T.ShaderMaterial({name:'Poeira',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{sol:u.sol,luzSol:u.luzSol,luzCeu:u.luzCeu},
    vertexShader:'attribute vec4 a,b,c;varying vec2 q;varying vec4 k,l;void main(){q=position.xy;k=b;l=c;vec4 p=viewMatrix*vec4(a.xyz,1.);float s=sin(b.w),d=cos(b.w);p.xy+=mat2(d,s,-s,d)*position.xy*a.w*smoothstep(.5,3.4,-p.z);p.z+=a.w*.3;gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform vec3 sol,luzSol,luzCeu;varying vec2 q;varying vec4 k,l;
      void main(){float s=sin(k.w),d=cos(k.w),an=atan(q.y,q.x),r=length(q)+.10*sin(an*3.+k.w*7.)+.06*sin(an*7.-k.w*3.),v=l.w;
        // Lit (v over nought): a spark, bright in the middle. Else a puff that comes apart from within.
        // Or a bubble: its rim, and the light in it.
        if(v>2.5){float R=length(q);if(R>1.)discard;float b=smoothstep(.60,.93,R)*(1.-smoothstep(.95,1.,R)),h=1.-smoothstep(.10,.20,length(q-vec2(-.36,.38))),g=1.-smoothstep(.05,.10,length(q-vec2(.42,-.40)));float a=(b*.62+h*.95+g*.6+.10)*(1.-smoothstep(3.75,3.95,v));gl_FragColor=vec4(mix(l.rgb,vec3(1.),h)*(.55+.45*luzCeu),a);return;}
        if(v>1.5){float a=1.-smoothstep(.2,1.,r);if(a*l.a<.01)discard;gl_FragColor=vec4(l.rgb*(1.+a),a*(2.-v)*2.);return;}
        float a=1.-smoothstep(.86,.90,r);a*=smoothstep(v-.05,v+.02,length(q-vec2(.18,.12))*.8+.12);if(a<.02)discard;
        vec2 e=mat2(d,s,-s,d)*q;vec3 n=vec3(e,sqrt(max(0.,1.-dot(q,q))));float t=smoothstep(-.1,.5,n.y+n.x*.4);
        gl_FragColor=vec4(l.rgb*mix(luzCeu*.95,luzSol,t*.8),a*.96);}`}))
  m.frustumCulled=false;m.renderOrder=26;m.name='Poeira';cena.add(m)
  const lista=[]
  return {malha:m,fundo:false,
    // (As with the bolts: tiros.js.)
    origem:null,
    // `p` where, `v` how it goes, `r` how wide at the end, `t` seconds, `cor`
    // a number, `brasa` for a spark, `bolha` for a bubble; `peso`, how it falls.
    solta(p,v,r,t,cor,{brasa=false,bolha=false,peso=0,segura=2.2,de=.25}={}){if(lista.length>=N)lista.shift();const c=new T.Color().setHex(cor,T.LinearSRGBColorSpace);lista.push({p:p.clone(),v:v.clone(),r,t,i:0,c,brasa,bolha,peso,segura,de,w:Math.random()*6.28,g:(Math.random()-.5)*1.4})},
    // A ring of it along the ground, thrown outwards.
    roda(p,n,vel,r,t,cor,sobe=.6){const a=V(),b=V();for(let i=0;i<n;i++){const w=(i+Math.random())/n*6.283,k=.7+.6*Math.random();a.set(Math.cos(w),0,Math.sin(w));b.copy(a).multiplyScalar(vel*k).setY(sobe*(1+Math.random()*2));this.solta(a.multiplyScalar(.6*r).add(p),b,r*(.7+.6*Math.random()),t*(.7+.6*Math.random()),cor)}},
    passo(dt){
      let n=0;for(let k=lista.length-1;k>=0;k--){const o=lista[k];o.i+=dt;if(o.i>=o.t){lista.splice(k,1);continue}o.v.multiplyScalar(Math.exp(-dt*o.segura));o.v.y-=o.peso*dt;o.p.addScaledVector(o.v,dt);o.w+=o.g*dt;if(o.bolha){o.p.x+=Math.sin(o.i*7+o.w)*.35*dt;o.p.z+=Math.cos(o.i*6+o.w)*.35*dt}}
      // Seen from under the water, what is in the air is not there.
      const O=this.origem,ox=O?.x??0,oy=O?.y??0,oz=O?.z??0;for(const o of lista){if(this.fundo&&!o.bolha&&o.p.y>0)continue;const q=o.i/o.t;A.setXYZW(n,o.p.x-ox,o.p.y-oy,o.p.z-oz,o.r*(o.brasa?1-q*.6:o.de+(1-o.de)*(1-(1-q)**2.4)));B.setXYZW(n,0,0,0,o.bolha?0:o.w);C.setXYZW(n,o.c.r,o.c.g,o.c.b,o.bolha?3+q*.95:o.brasa?1.51+.48*q:Math.max(0,q*1.35-.33));n++}
      g.instanceCount=n;m.visible=n>0;if(n)for(const x of [A,B,C]){x.clearUpdateRanges();x.addUpdateRange(0,4*n);x.needsUpdate=true}
    },limpa(){lista.length=0;g.instanceCount=0}}
}
